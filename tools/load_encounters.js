#!/usr/bin/env node
// load_encounters.js — read the encounter-card block format and emit deck entries.
//
// Input format (one block per card, blank line between):
//   CARD 1
//   VISITOR: Helios
//   ASK: The crew of a black ship have slaughtered your sacred cattle.
//   YES: faith -10, favor.Helios -15
//   NO: people -10, food -10, favor.Helios -20
//   OVERRIDE Zeus: YES faith -20, favor.Helios -30 | NO people -15, food -15
//
// Output: JSON array on stdout, errors on stderr, exit 1 if any card is bad.
// YES maps to `left`, NO maps to `right`. The loader prints that mapping so the
// renderer never has to guess which side is which.

const fs = require("fs");

const RESOURCES = new Set(["people", "food", "faith", "money"]);
const GODS = ["Zeus", "Hera", "Poseidon", "Demeter", "Athena", "Apollo", "Artemis",
  "Ares", "Aphrodite", "Hephaestus", "Hermes", "Hestia", "Hades", "Dionysus"];
const GODSET = new Set(GODS.map(g => g.toLowerCase()));
// Non-Olympians the myths put at the door. A favor track for these is legitimate.
const MINORS = new Set(["helios", "persephone", "iris", "eos", "selene", "nyx",
  "thanatos", "charon", "pan", "hypnos", "nemesis", "hebe", "iris"]);

function parseDeltaList(s, warn) {
  const out = { fx: {}, coins: 0, favor: {} };
  const bad = [];
  for (const raw of s.split(",")) {
    const bit = raw.trim();
    if (!bit) continue;
    // accept "food +10", "+10 food", and the unsigned "food 10" with a warning
    let m = bit.match(/^([A-Za-z][A-Za-z.]*)\s*([+-]?\d+)$/);
    if (!m) {
      const m2 = bit.match(/^([+-]?\d+)\s+([A-Za-z][A-Za-z.]*)$/);
      if (m2) m = [null, m2[2], m2[1]];
    }
    if (!m) { bad.push(bit); continue; }
    const name = m[1].toLowerCase();
    let sign = m[2].trim();
    if (!/^[+-]/.test(sign)) { if (warn) warn.push(`unsigned "${bit}" read as +${sign}`); sign = "+" + sign; }
    const num = parseInt(sign, 10);
    if (name.startsWith("favor.")) {
      const god = name.slice(6);
      const cap = god[0].toUpperCase() + god.slice(1);
      if (!GODSET.has(god) && !MINORS.has(god) && warn)
        warn.push(`favor.${cap} is not a name the engine knows`);
      out.favor[cap] = num;
    } else if (name === "money") {
      out.coins += num;
    } else if (RESOURCES.has(name)) {
      out.fx[name] = (out.fx[name] || 0) + num;
    } else {
      bad.push(bit + " (unknown resource)");
    }
  }
  return { deltas: out, bad };
}

function net(d) {
  return Object.values(d.fx).reduce((a, b) => a + b, 0) + d.coins / 50 +
    Object.values(d.favor).reduce((a, b) => a + b, 0);
}

function parseFile(text) {
  const cards = [];
  const errors = [];
  const warnings = [];
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  const seenAsk = new Map();
  for (const block of blocks) {
    const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
    const card = { overrides: {} };
    const errs = [];
    const warn = [];
    let seenOverride = false;
    for (const line of lines) {
      const cm = line.match(/^CARD\s+(\d+)\s*$/i);
      if (cm) { card.id = cm[1]; continue; }
      const [k, ...restRaw] = line.split(":");
      const rest = restRaw.join(":").trim();
      const key = k.trim();
      const K = key.toUpperCase();
      if (K === "VISITOR") { card.visitor = rest; continue; }
      if (K === "ASK") { card.text = rest; continue; }
      if (K === "YES" || K === "NO") {
        if (seenOverride) { errs.push(`${key} after an OVERRIDE line`); continue; }
        const { deltas, bad } = parseDeltaList(rest, warn);
        if (bad.length) errs.push(`${key} unparsable: ${bad.join("; ")}`);
        card[K === "YES" ? "yes" : "no"] = deltas;
        continue;
      }
      const ov = key.match(/^OVERRIDE\s+(\S+)$/i);
      if (ov) {
        seenOverride = true;
        const god = ov[1][0].toUpperCase() + ov[1].slice(1).toLowerCase();
        if (!GODSET.has(god.toLowerCase())) errs.push(`OVERRIDE unknown god ${god}`);
        const parts = rest.split("|");
        if (parts.length !== 2) { errs.push(`OVERRIDE ${god} needs one |`); continue; }
        const side = {};
        for (const [tag, half] of [["yes", parts[0]], ["no", parts[1]]]) {
          const m = half.trim().match(/^(YES|NO)\s*(.*)$/i);
          if (!m || m[1].toUpperCase() !== tag.toUpperCase()) {
            errs.push(`OVERRIDE ${god} ${tag} half must start with ${tag.toUpperCase()}`);
            continue;
          }
          const { deltas, bad } = parseDeltaList(m[2], warn);
          if (bad.length) errs.push(`OVERRIDE ${god} ${tag} unparsable: ${bad.join("; ")}`);
          side[tag] = deltas;
        }
        card.overrides[god] = side;
        continue;
      }
      errs.push(`unrecognised line: ${line.slice(0, 40)}`);
    }
    // checks that must be able to fail
    if (!card.id) errs.push("no CARD number");
    if (!card.visitor) errs.push("no VISITOR");
    if (!card.text) errs.push("no ASK");
    if (!card.yes || !card.no) errs.push("needs both YES and NO");
    for (const side of ["yes", "no"]) {
      const d = card[side];
      if (!d) continue;
      for (const v of Object.values(d.fx)) if (Math.abs(v) < 5 || Math.abs(v) > 25)
        errs.push(`${side.toUpperCase()} delta ${v} outside 5..25`);
    }
    // A free click is a non-choice: one option costs nothing and nothing
    // punishes taking it. Allowed only when an OVERRIDE carries the cost,
    // because that is where the player's own god reacts.
    if (card.yes && card.no) {
      const ovCosts = Object.values(card.overrides).some(s =>
        (s.yes && net(s.yes) < 0) || (s.no && net(s.no) < 0));
      if (net(card.yes) >= 0 && net(card.no) >= 0 && !ovCosts)
        errs.push(`both sides are free (yes ${net(card.yes).toFixed(1)}, no ${net(card.no).toFixed(1)})`);
      else if (net(card.yes) >= 0 && !ovCosts)
        warnings.push(`card ${card.id}: YES is pure gain with no override cost, so it is a free click`);
    }
    if (Object.keys(card.overrides).length > 3) errs.push("more than 3 overrides");
    if (card.visitor && card.overrides[card.visitor])
      errs.push(`OVERRIDE names the visitor (${card.visitor})`);
    if (card.text) {
      const key = card.text.toLowerCase().replace(/[^a-z ]/g, "");
      if (seenAsk.has(key)) errs.push(`same ASK as card ${seenAsk.get(key)}`);
      else seenAsk.set(key, card.id);
    }
    for (const w of warn) warnings.push(`card ${card.id || "?"}: ${w}`);
    if (errs.length) errors.push({ card: card.id || "(no id)", errs });
    else cards.push(card);
  }
  return { cards, errors, warnings };
}

function toDeck(cards) {
  return cards.map(c => {
    const entry = {
      id: `e${c.id}`,
      kind: "encounter",
      visitor: c.visitor,
      text: c.text,
      left: { t: "Help", fx: c.yes.fx, tags: [c.visitor.toLowerCase()] },
      right: { t: "Refuse", fx: c.no.fx, tags: [c.visitor.toLowerCase()] }
    };
    if (c.yes.coins) entry.left.coins = c.yes.coins;
    if (c.no.coins) entry.right.coins = c.no.coins;
    if (Object.keys(c.yes.favor).length) entry.left.favor = c.yes.favor;
    if (Object.keys(c.no.favor).length) entry.right.favor = c.no.favor;
    if (Object.keys(c.overrides).length) {
      entry.overrides = {};
      for (const [god, s] of Object.entries(c.overrides)) {
        entry.overrides[god] = {
          left: { fx: s.yes.fx, coins: s.yes.coins || 0, favor: s.yes.favor },
          right: { fx: s.no.fx, coins: s.no.coins || 0, favor: s.no.favor }
        };
      }
    }
    return entry;
  });
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error("usage: load_encounters.js <cards.txt> [--json]"); process.exit(2); }
  const { cards, errors, warnings } = parseFile(fs.readFileSync(file, "utf8"));
  console.error(`parsed ${cards.length} card(s), rejected ${errors.length}`);
  console.error("mapping: YES -> left (help), NO -> right (refuse)");
  for (const w of [...new Set(warnings)]) console.error(`WARN ${w}`);
  for (const e of errors) console.error(`REJECT ${e.card}: ${e.errs.join(" / ")}`);
  if (errors.length) process.exit(1);
  const deck = toDeck(cards);
  console.log(JSON.stringify(deck, null, 2));
}

module.exports = { parseFile, toDeck, parseDeltaList };
