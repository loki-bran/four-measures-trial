// Shared reign runner for the measurements. The reign has no draw cap: it ends
// when a bar reaches 0% or 100%, so every number here is "how long until a
// wall", with a safety cap so a single stubborn seed cannot hang the run.
const E = require('./engine.js');

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const WALLS = ['people', 'food', 'faith'];
const CAP = 400;

function scaleDeck(deck, k) {
  return deck.map(function (c) {
    const o = JSON.parse(JSON.stringify(c));
    ['left', 'right'].forEach(function (s) {
      if (o[s].fx) Object.keys(o[s].fx).forEach(function (b) { o[s].fx[b] = o[s].fx[b] * k; });
    });
    return o;
  });
}

const REACTIONS = { list: null };
function reactions(deck) {
  if (!REACTIONS.list || REACTIONS.list._deck !== deck) {
    REACTIONS.list = deck.filter(function (c) { return c.when; });
    REACTIONS.list._deck = deck;
  }
  return REACTIONS.list;
}

function scoreOption(opt) {
  const fx = opt.fx || {};
  let s = 0;
  WALLS.forEach(function (b) { s += fx[b] || 0; });
  s += Math.min(0, opt.coins || 0) / 50;
  return s;
}

// policy: 'random' | 'worst' | 'best'
function runReign(god, seed, policy, deck, cap) {
  const limit = cap || CAP;
  const rnd = mulberry32(seed * 7919);
  let st = E.fresh(god, rnd);
  const rx = reactions(deck);
  let pack = E.buildDeck(deck, rnd), idx = 0, passed = 0;
  while (!st.over && st.draws < limit) {
    let card = E.reactionFor(st, rx);
    if (!card) {
      if (idx >= pack.length) { pack = E.buildDeck(deck, rnd); idx = 0; }
      card = pack[idx++];
    }
    const sides = E.sidesFor(st, card);
    if (!sides.any) { passed++; continue; }
    let pick;
    if (policy === 'worst') {
      const sorted = sides.sides.slice().sort(function (a, b) { return scoreOption(card[a]) - scoreOption(card[b]); });
      pick = sorted[0];
    } else if (policy === 'best') {
      const sorted = sides.sides.slice().sort(function (a, b) { return scoreOption(card[b]) - scoreOption(card[a]); });
      pick = sorted[0];
    } else {
      pick = sides.sides[Math.floor(rnd() * sides.sides.length)];
    }
    const res = E.play(st, card, pick, rnd);
    if (res.error) throw new Error('engine refused an affordable side: ' + res.error);
    st = res.state;
  }
  const wall = st.over ? WALLS.find(function (b) { return st.bars[b] <= 0 || st.bars[b] >= 100; }) : null;
  return { state: st, draws: st.draws, over: st.over, wall: wall, at: wall ? (st.bars[wall] <= 0 ? 0 : 100) : null, passed: passed };
}

function summarize(rows) {
  const ended = rows.filter(function (r) { return r.over; });
  const lens = ended.map(function (r) { return r.draws; });
  const mean = lens.length ? lens.reduce(function (a, b) { return a + b; }, 0) / lens.length : 0;
  const sorted = lens.slice().sort(function (a, b) { return a - b; });
  const walls = {}; WALLS.forEach(function (b) { walls[b] = rows.filter(function (r) { return r.wall === b; }).length; });
  const at = {}; [0, 100].forEach(function (n) { at[n] = rows.filter(function (r) { return r.at === n; }).length; });
  const by = {};
  [8, 12, 16, 20].forEach(function (n) { by[n] = Math.round(100 * rows.filter(function (r) { return r.draws <= n; }).length / rows.length); });
  return {
    n: rows.length, ended: ended.length, mean: mean,
    median: sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0,
    min: sorted.length ? sorted[0] : 0, max: sorted.length ? sorted[sorted.length - 1] : 0,
    walls: walls, at: at, by: by,
    passed: rows.reduce(function (a, r) { return a + r.passed; }, 0)
  };
}

module.exports = { mulberry32: mulberry32, WALLS: WALLS, CAP: CAP, scaleDeck: scaleDeck, runReign: runReign, summarize: summarize, scoreOption: scoreOption };
