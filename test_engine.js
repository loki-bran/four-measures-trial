const E = require('./engine.js');
const DECK = require('./deck.json');

function card(id) { return DECK.find(c => c.id === id); }
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seq() { const v = Array.prototype.slice.call(arguments); let i = 0; return function () { return v[Math.min(i++, v.length - 1)]; }; }

// A neutral priest: the deck's own arithmetic, with no boon or curse in the way.
// The trait tests apply exactly one trait on top.
function neutral() {
  const s = E.fresh('zeus', mulberry32(1));
  s.bars = { people: 50, food: 50, faith: 50 };
  s.coin = 500;
  s.mod = { gain: {}, loss: {}, lossFlat: {}, ticks: [],
            tagGain: [], tagLoss: [], tagPlay: [], playEvery: [], preventLoss: [],
            coinTax: [], rollPlay: [], reverseEvery: null, once: [], trigger: [], condition: [] };
  s.notes = [];
  s.history = [];
  return s;
}
function withTrait(list, name) {
  const t = list.find(function (x) { return x.name === name; });
  if (!t) throw new Error('no trait named ' + name);
  const s = neutral();
  E.applyTrait(s, t);
  return s;
}
function show(label, st) {
  console.log('  ' + label.padEnd(46) + ' people ' + st.bars.people + ', food ' + st.bars.food +
              ', faith ' + st.bars.faith + ', coin ' + st.coin);
}

// --- the board ---------------------------------------------------------------
let s = neutral();
assert(s.bars.people === 50 && s.bars.food === 50 && s.bars.faith === 50, 'bars start 50/50/50');
assert(s.coin === 500, 'coin starts 500');

// n01 left: people +12, food -12
let r = E.play(s, card('n01'), 'left');
assert(r.state.bars.people === 62 && r.state.bars.food === 38, 'n01 left: ' + JSON.stringify(r.state.bars));

// coin gate
let poor = neutral(); poor.coin = 100;
assert(E.affordable(poor, card('n09').left) === false, '100 coins cannot pay 200');
assert(E.affordable(s, card('n09').left) === true, '500 coins can pay 200');
assert(E.play(s, card('n09'), 'left').state.coin === 300, 'coin after paying 200');

// a right answer that carries no move at all is still a legal play
const still = E.play(neutral(), card('r01'), 'right');
assert(still.state.bars.faith === 47, 'r01 right now costs 3 faith: ' + still.state.bars.faith);

// a wall ends the run, and each wall prints its own line
let edge = neutral(); edge.bars.people = 95;
const over = E.play(edge, card('n01'), 'left');
assert(over.state.over, 'over 100 is dead');
let lo = neutral(); lo.bars.people = 12;
const loR = E.play(lo, card('n01'), 'right');
assert(loR.state.bars.people === 0, 'people at 0 ends the run');
assert(E.ending(loR.state).body !== E.ending(over.state).body, 'a full meter and an empty meter print different endings');
assert(E.ending(neutral()) === null, 'no wall, no ending: the reign keeps going');
E.BARS.forEach(function (b) {
  [0, 100].forEach(function (at) {
    assert(E.ENDINGS[b][at] && E.ENDINGS[b][at].length > 40, 'ending text for ' + b + ' at ' + at);
  });
});
console.log('BOARD CHECKS PASS');

// --- seasons cycle with the packs -------------------------------------------
const ladder = [];
for (let i = 0; i <= 9; i++) ladder.push(E.seasonOf({ draws: i }));
assert(ladder.slice(0, 8).join(',') === 'spring,spring,summer,summer,autumn,autumn,winter,winter',
       'season ladder: ' + ladder.join(','));
assert(ladder[8] === 'spring', 'draw 9 opens spring again: ' + ladder.join(','));
const built = E.buildDeck(DECK);
assert(built.length === E.PACK, 'pack length ' + built.length);
E.SEASONS.forEach(function (name, si) {
  const idx = built.findIndex(function (c) { return c.season === name; });
  assert(idx >= si * E.SEASON_DRAWS && idx < (si + 1) * E.SEASON_DRAWS, name + ' card at slot ' + idx);
});
assert(built.every(function (c) { return c; }), 'no empty slots');
console.log('SEASON CHECKS PASS');

// --- the tag layer -----------------------------------------------------------
// Every tagged rule below is run on a real card and the before/after printed.
console.log('\nTAG CHECKS (one trait, one card, printed before -> after)');
let t1 = withTrait(E.BOONS.poseidon, "Merchant's Tide");
let r1 = E.play(t1, card('n05'), 'left');           // trade card, coin +200
show("Merchant's Tide, n05 left (coin +200 x2)", r1.state);
assert(r1.state.coin === 900, 'trade money doubled: ' + r1.state.coin);

let t2 = withTrait(E.BOONS.poseidon, 'Calm Waters');
let r2 = E.play(t2, card('n28'), 'left');           // sea card, food -6
show('Calm Waters, n28 left (sea, food -6 -> 0)', r2.state);
assert(r2.state.bars.food === 50, 'sea food loss cancelled: ' + r2.state.bars.food);

let t3 = withTrait(E.BOONS.ares, 'Unbreakable Army');
let r3 = E.play(t3, card('n20'), 'right');          // military card, people -6
show('Unbreakable Army, n20 right (military, people -6 -> -3)', r3.state);
assert(r3.state.bars.people === 47, 'military population loss halved: ' + r3.state.bars.people);

let t4 = withTrait(E.BOONS.ares, 'War Fever');
let r4 = E.play(t4, card('n04'), 'left');           // military option
show('War Fever, n04 left (military option, faith +1)', r4.state);
assert(r4.state.bars.faith === 51, 'military solution grants faith: ' + r4.state.bars.faith);

let t5 = withTrait(E.CURSES.hera, 'Broken Vows');
let r5 = E.play(t5, card('n27'), 'left');           // marriage card, faith -6
show('Broken Vows, n27 left (marriage, faith -6 -> -7)', r5.state);
assert(r5.state.bars.faith === 43, 'marriage costs an extra faith: ' + r5.state.bars.faith);

let t6 = withTrait(E.CURSES.demeter, 'Forgotten Harvest');
let r6 = E.play(t6, card('n34'), 'left');           // harvest card, ignore option
show('Forgotten Harvest, n34 left (harvest + ignore, food -1)', r6.state);
assert(r6.state.bars.food === Math.floor(50 * 0.5) - 1, 'ignoring the crisis costs food: ' + r6.state.bars.food);
let r6b = E.play(t6, card('n34'), 'right');         // same card, buying grain
assert(r6b.state.bars.food === 65, 'buying grain is not ignoring it: ' + r6b.state.bars.food);

let t7 = withTrait(E.BOONS.dionysus, 'Wine of the Gods');
let r7 = E.play(t7, card('n08'), 'left');           // festival, faith +12
show('Wine of the Gods, n08 left (festival rewards x2)', r7.state);
assert(r7.state.bars.faith === 74, 'festival faith doubled: ' + r7.state.bars.faith);

let t8 = withTrait(E.CURSES.hera, 'Barren Harvest of the Cradle');
let r8 = E.play(t8, card('n07'), 'left');           // birth card, people +6
show('Barren Harvest of the Cradle, n07 left (birth rewards x0.5)', r8.state);
assert(r8.state.bars.people === 53, 'birth reward halved: ' + r8.state.bars.people);

let t9 = withTrait(E.BOONS.artemis, 'Protector of the Young');
let r9 = E.play(t9, card('n15'), 'right');          // children, people -12
show('Protector of the Young, n15 right (children, once)', r9.state);
assert(r9.state.bars.people === 50, 'first child loss prevented: ' + r9.state.bars.people);
let r9b = E.play(r9.state, card('n15'), 'right');
assert(r9b.state.bars.people === 38, 'second child loss lands: ' + r9b.state.bars.people);

let t10 = withTrait(E.CURSES.hades, "Charon's Toll");
let r10 = E.play(t10, card('n15'), 'right');        // people -12
show("Charon's Toll, n15 right (people lost -> coin -1)", r10.state);
assert(r10.state.coin === 499, 'population loss costs a coin: ' + r10.state.coin);

let t11 = withTrait(E.CURSES.demeter, "Demeter's Mourning");
let low = neutral(); low.bars.people = 20;
E.applyTrait(low, E.CURSES.demeter.find(function (x) { return x.name === "Demeter's Mourning"; }));
let r11 = E.play(low, card('n05'), 'left');         // faith -6, coin +200
show("Demeter's Mourning, people 20, n05 left (faith -1)", r11.state);
assert(r11.state.bars.faith === 43, 'below 25 costs faith every draw: ' + r11.state.bars.faith);
let ok = neutral(); ok.bars.people = 25;
E.applyTrait(ok, E.CURSES.demeter.find(function (x) { return x.name === "Demeter's Mourning"; }));
assert(E.play(ok, card('n05'), 'left').state.bars.faith === 44, 'at 25 exactly, the line is shut');

let t12 = withTrait(E.BOONS.zeus, 'Stormbringer');
let hit = E.play(t12, card('n28'), 'left', seq(0.1));   // food -6, roll under 30%
show('Stormbringer, n28 left, roll 0.10 (loss prevented)', hit.state);
assert(hit.state.bars.food === 50, 'roll 0.10 prevents the food loss');
let miss = E.play(t12, card('n28'), 'left', seq(0.9));
assert(miss.state.bars.food === 44, 'roll 0.90 lets it land: ' + miss.state.bars.food);

let t13 = withTrait(E.CURSES.hermes, "Trickster's Debt");
let taxed = E.play(t13, card('n05'), 'left', seq(0.1));  // coin +200, roll under 20%
show("Trickster's Debt, n05 left, roll 0.10 (coin -1)", taxed.state);
assert(taxed.state.coin === 699, 'gain tax takes one coin: ' + taxed.state.coin);

let t14 = withTrait(E.CURSES.poseidon, 'Earthshaker');
const shaken = E.play(t14, card('n23'), 'left', seq(0.1));  // people -6, then roll < 1/3
show('Earthshaker, n23 left, roll 0.10 (people -1 more)', shaken.state);
assert(shaken.state.bars.people === 43, 'roll adds an extra population loss: ' + shaken.state.bars.people);

let t15 = withTrait(E.CURSES.dionysus, 'Madness of Dionysus');
let near = neutral(); near.draws = 9;                  // the tenth draw reverses
E.applyTrait(near, E.CURSES.dionysus.find(function (x) { return x.name === 'Madness of Dionysus'; }));
const rev = E.play(near, card('n01'), 'left');
show('Madness of Dionysus, 10th draw, n01 left (+12/-12 -> reversed)', rev.state);
assert(rev.state.bars.people === 38 && rev.state.bars.food === 62, 'the tenth decision is reversed');

let t16 = withTrait(E.BOONS.athena, 'Strategic Mind');
let counted = neutral();
E.applyTrait(counted, E.BOONS.athena.find(function (x) { return x.name === 'Strategic Mind'; }));
for (let i = 0; i < 3; i++) counted = E.play(counted, card('n23'), 'right').state; // faith -6 each
show('Strategic Mind, three decisions (faith +1 on the third)', counted);
assert(counted.bars.faith === 50 - 18 + 1, 'third decision grants faith: ' + counted.bars.faith);

let t17 = withTrait(E.CURSES.ares, 'Bloodlust');
let peace = E.play(t17, card('n25'), 'left');           // peaceful option
show('Bloodlust, n25 left (peaceful, faith +6 -> +5)', peace.state);
assert(peace.state.bars.faith === 55, 'peaceful solution costs faith: ' + peace.state.bars.faith);

let t18 = withTrait(E.CURSES.ares, "Ares' Pride");
let ref = E.play(t18, card('n16'), 'right');            // refusing a military blessing
show("Ares' Pride, n16 right (military refusal, faith -2)", ref.state);
assert(ref.state.bars.faith === 54, 'refusal costs two faith: ' + ref.state.bars.faith);

let t19 = withTrait(E.CURSES.zeus, 'Pride of the King');
let dis = E.play(t19, card('n11'), 'right');            // disrespect option
show('Pride of the King, n11 right (disrespect, faith -1)', dis.state);
assert(dis.state.bars.faith === 43, 'disrespect costs faith: ' + dis.state.bars.faith);

let t20 = withTrait(E.CURSES.hephaestus, "The Lame Smith's Burden");
let build = E.play(t20, card('n17'), 'left');           // building option, coin -200
show("The Lame Smith's Burden, n17 left (building, coin -1 more)", build.state);
assert(build.state.coin === 299, 'building costs one more coin: ' + build.state.coin);

let t21 = withTrait(E.CURSES.hephaestus, 'Smoldering Fields');
let fire = E.play(t21, card('n21'), 'left');            // fire card, people +12
show('Smoldering Fields, n21 left (fire, food -2)', fire.state);
assert(fire.state.bars.food === 48, 'fire takes food: ' + fire.state.bars.food);

let t22 = withTrait(E.CURSES.dionysus, 'Divine Frenzy');
let fren = E.play(t22, card('n08'), 'right');           // refusing the festival
show('Divine Frenzy, n08 right (festival refusal, faith -2)', fren.state);
assert(fren.state.bars.faith === Math.floor(50 * 1) - 12 - 2 + 0 * 1 || fren.state.bars.faith === 50 - 12 - 2, 'refusing a festival costs two faith: ' + fren.state.bars.faith);
console.log('TAG CHECKS PASS');

// --- her two Artemis curses, as she wrote them -----------------------------
let art = E.fresh('artemis', mulberry32(1)); // boon index and curse index from the same roll
function artWith(curseName) {
  const s2 = neutral();
  E.applyTrait(s2, E.CURSES.artemis.find(function (x) { return x.name === curseName; }));
  return s2;
}
const hunt = artWith('Her Huntresses');
show("Her Huntresses (opening state)", hunt);
assert(hunt.bars.people === 30, 'people open at 30: ' + hunt.bars.people);
const cel = artWith('Curse of Celibacy');
const celPlay = E.play(cel, card('n13'), 'left');   // people +12
show('Curse of Celibacy, n13 left (people +12 -> +6)', celPlay.state);
assert(celPlay.state.bars.people === 56, 'population gains halved: ' + celPlay.state.bars.people);
// both curses are in the draw now, and the board can reach each one
const artCurses = new Set();
for (let k = 1; k <= 400; k++) {
  const st = E.fresh('artemis', mulberry32(k));
  if (st.curse) artCurses.add(st.curse.name);
}
assert(artCurses.has('Her Huntresses') && artCurses.has('Curse of Celibacy'), 'both new curses are reachable');
console.log('ARTEMIS CHECKS PASS (5 live curses, one of six not drawn: ' +
            E.CURSES.artemis.filter(c => !c.fx).map(c => c.name).join(',') + ')');

// --- thirteen gods, four boons and four curses (Artemis six) ------------------
assert(E.GOD_IDS.length === 13, 'thirteen gods, got ' + E.GOD_IDS.length);
E.GOD_IDS.forEach(function (id) {
  const g = E.GODS[id];
  assert(g && g.id === id, 'god id matches its key: ' + id);
  assert(g.name && g.domain, 'name and domain: ' + id);
  assert(typeof g.art === 'boolean', 'art flag is a boolean: ' + id);
  assert(E.BOONS[id] && E.BOONS[id].length === 4, id + ' has four boons');
  assert(E.CURSES[id] && E.CURSES[id].length === (id === 'artemis' ? 6 : 4), id + ' has its curse count');
  ['boon', 'curse'].forEach(function (kind) {
    const pool = kind === 'boon' ? E.BOONS[id] : E.CURSES[id];
    pool.forEach(function (t) {
      assert(t.name && t.text, id + ' ' + kind + ' has name and text: ' + JSON.stringify(t.name));
      assert(!!t.fx !== !!t.needs, id + ' ' + t.name + ' is either live or parked, not both');
    });
  });
  assert(!E.dead(E.fresh(id, mulberry32(7))), id + ' does not open on a wall');
});
console.log('THIRTEEN GOD CHECKS PASS');

// --- live and parked, counted -------------------------------------------------
console.log('');
let liveB = 0, liveC = 0, allB = 0, allC = 0;
E.GOD_IDS.forEach(function (id) {
  const lb = E.liveTraits(E.BOONS[id]).length;
  const lc = E.liveTraits(E.CURSES[id]).length;
  liveB += lb; liveC += lc; allB += E.BOONS[id].length; allC += E.CURSES[id].length;
  const st = E.fresh(id, mulberry32(7));
  console.log('  ' + E.GODS[id].name.padEnd(11) + ' live boons ' + lb + '/' + E.BOONS[id].length +
              ', curses ' + lc + '/' + E.CURSES[id].length +
              '  | seed 7: ' + (st.boon ? st.boon.name : '-') + ' / ' + (st.curse ? st.curse.name : 'none drawn'));
});
console.log('  pools: ' + liveB + ' of ' + allB + ' boons, ' + liveC + ' of ' + allC + ' curses live');
const parked = [];
E.GOD_IDS.forEach(function (id) {
  ['BOONS', 'CURSES'].forEach(function (P) {
    E[P][id].filter(function (t) { return !t.fx; }).forEach(function (t) {
      parked.push(E.GODS[id].name + ' / ' + t.name + ' (' + t.needs + ')');
    });
  });
});
console.log('  parked ' + parked.length + ':'); parked.forEach(function (p) { console.log('    - ' + p); });

const cover = E.tagCoverage(DECK);
const tags = Object.keys(cover).sort();
console.log('  tagged cards: ' + DECK.filter(c => c.tags && c.tags.length).length + ' of ' + DECK.length);
console.log('  tags on the deck: ' + tags.join(', '));
const missing = ['earthquake', 'sacred'].filter(t => !cover[t]);
assert(missing.join(',') === 'earthquake,sacred', 'the two themes with no card are named, not assumed: ' + missing);
console.log('  themes with no card (their traits stay parked): ' + missing.join(', '));

// every live trait whose effect is tag-driven points at a tag the deck carries
E.GOD_IDS.forEach(function (id) {
  ['BOONS', 'CURSES'].forEach(function (P) {
    E[P][id].forEach(function (t) {
      if (!t.fx) return;
      ['tagGain', 'tagLoss', 'tagPlay'].forEach(function (k) {
        (t.fx[k] || []).forEach(function (rule) {
          rule.tags.forEach(function (tg) {
            assert(cover[tg] > 0, t.name + ' points at a tag no card carries: ' + tg);
          });
        });
      });
    });
  });
});
console.log('EVERY TAG RULE HAS A CARD TO LAND ON');

// --- the draw -----------------------------------------------------------------
E.GOD_IDS.forEach(function (id) {
  const boons = new Set(), curses = new Set();
  for (let k = 1; k <= 400; k++) {
    const st = E.fresh(id, mulberry32(k));
    if (st.boon) boons.add(st.boon.name);
    if (st.curse) curses.add(st.curse.name);
  }
  assert(boons.size === E.liveTraits(E.BOONS[id]).length, id + ' reaches every live boon');
  assert(curses.size === E.liveTraits(E.CURSES[id]).length, id + ' reaches every live curse');
});
const za = E.fresh('zeus', mulberry32(424242));
const zb = E.fresh('zeus', mulberry32(424242));
assert(za.boon.name === zb.boon.name && za.curse.name === zb.curse.name &&
       JSON.stringify(za.bars) === JSON.stringify(zb.bars), 'same seed, same draw');
console.log('DRAW CHECKS PASS');

// --- reaction cards -----------------------------------------------------------
const RC = DECK.filter(function (c) { return c.when; });
assert(RC.length === 1 && RC[0].id === 'r01', 'one reaction card in the authored deck');
assert(E.buildDeck(DECK).every(function (c) { return c && !c.when; }), 'no reaction card inside the deal');
assert(E.reactionFor(neutral(), RC) === null, 'faith 50: gate shut');
let lowF = neutral(); lowF.bars.faith = 15;
assert(E.reactionFor(lowF, RC) === RC[0], 'faith 15: gate open at the printed line');
lowF.bars.faith = 16;
assert(E.reactionFor(lowF, RC) === null, 'faith 16: one point over, shut');
lowF.bars.faith = 9;
const rescued = E.play(lowF, RC[0], 'left');
assert(rescued.state.bars.faith === 59 && rescued.state.coin === 200, 'pay 300: faith 9 -> 59, coins 200');
assert(E.reactionFor(rescued.state, RC) === null, 'fires once a reign');
let broke = neutral(); broke.bars.faith = 15; broke.coin = 250;
assert(E.affordable(broke, RC[0].left) === false, '250 coins cannot pay 300');
assert(E.affordable(broke, RC[0].right) === true, 'the decline is always open');
console.log('REACTION CHECKS PASS');

// --- the purse cannot freeze a card ------------------------------------------
let dry = neutral(); dry.coin = 0;
const n04 = card('n04');
assert(E.sidesFor(dry, n04).any === false, 'n04 at 0 coins has no side: both cost money');
assert(E.sidesFor(dry, card('n01')).any === true, 'n01 at 0 coins still has two doors');
console.log('PURSE CHECK PASS (a card with no affordable side is named: ' + dry.coin + ' coins, n04)');
