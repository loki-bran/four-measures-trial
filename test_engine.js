const E = require('./engine.js');
const DECK = require('./deck.json');

function card(id){ return DECK.find(c => c.id === id); }
function assert(cond, msg){ if(!cond) throw new Error(msg); }
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// A neutral priest: the deck's own arithmetic, with no boon or curse in the way.
// The trait tests further down put them back.
function neutral(){
  const s = E.fresh('zeus', mulberry32(1));
  s.bars = { people: 50, food: 50, faith: 50 };
  s.coin = 500;
  s.mod = { gain: {}, loss: {}, lossFlat: {}, ticks: [] };
  return s;
}

// --- the board ---------------------------------------------------------------
let s = neutral();
assert(s.bars.people === 50 && s.bars.food === 50 && s.bars.faith === 50, 'bars start 50/50/50');
assert(s.coin === 500, 'coin starts 500');

// 1 point = 1 percentage point: n01 right (people -12, food +6, faith -6)
let r = E.play(s, card('n01'), 'right');
assert(r.state.bars.people === 38 && r.state.bars.food === 56 && r.state.bars.faith === 44, 'n01 right deltas: ' + JSON.stringify(r.state.bars));
assert(!r.state.over, 'n01 right is alive');

// n03 left: people +6, faith +12, food -6
let r2 = E.play(s, card('n03'), 'left');
assert(r2.state.bars.people === 56 && r2.state.bars.faith === 62 && r2.state.bars.food === 44, 'n03 left deltas: ' + JSON.stringify(r2.state.bars));

// coin gate: n09 left costs 200
let poor = neutral(); poor.coin = 100;
assert(E.affordable(poor, card('n09').left) === false, '100 coins cannot pay 200');
assert(E.affordable(s, card('n09').left) === true, '500 coins can pay 200');
assert(E.play(s, card('n09'), 'left').state.coin === 300, 'coin after paying 200');

// edge: 95 + 12 is over, and dead
let edge = neutral(); edge.bars.people = 95;
const over = E.play(edge, card('n01'), 'left');
assert(over.state.bars.people >= 100, 'over 100 prints the value');
assert(over.state.over, 'over 100 is dead');

// both walls end the run, and each prints its own ending text
let lo = neutral(); lo.bars.people = 12;
const loR = E.play(lo, card('n01'), 'right');
assert(loR.state.over && loR.state.bars.people === 0, 'people at 0 ends the run');
const loEnd = E.ending(loR.state);
const hiEnd = E.ending(over.state);
assert(loEnd.body !== hiEnd.body, 'a full meter and an empty meter print different endings');

E.BARS.forEach(function (b) {
  [0, 100].forEach(function (at) {
    assert(E.ENDINGS[b][at] && E.ENDINGS[b][at].length > 40, 'ending text for ' + b + ' at ' + at);
  });
});

// seasons advance every two draws, one season card per window
const seen = [];
for (let i = 0; i <= 8; i++) { seen.push(E.seasonOf({ draws: i })); }
assert(seen[0] === 'spring' && seen[1] === 'spring' && seen[2] === 'summer' && seen[4] === 'autumn' && seen[6] === 'winter', 'season ladder: ' + seen.join(','));
const seasonCards = DECK.filter(function (c) { return c.season; });
assert(seasonCards.length === 4, 'four season cards, got ' + seasonCards.length);

const built = E.buildDeck(DECK);
assert(built.length === E.RUN, 'built deck length ' + built.length);
E.SEASONS.forEach(function (name, si) {
  const idx = built.findIndex(function (c) { return c.season === name; });
  assert(idx >= si * E.SEASON_DRAWS && idx < (si + 1) * E.SEASON_DRAWS, name + ' card at slot ' + idx);
});
assert(built.every(function (c) { return c; }), 'no empty slots');

// a literal "-50%" halves the meter; it does not subtract fifty points
const winter = card('n34');
function halvedFrom(food){
  const st = neutral(); st.bars.food = food; st.draws = 7;
  const out = E.play(st, winter, 'left');
  assert(out.state.bars.food === Math.floor(food * 0.5), 'food ' + food + ' halved to ' + out.state.bars.food);
  assert(out.state.bars.people === 44, 'say no costs 6 people: ' + out.state.bars.people);
  return out.state;
}
halvedFrom(50); halvedFrom(90);
assert(halvedFrom(1).over === true, 'a 1% granary halved is empty');
assert(halvedFrom(60).over === false, 'a 60% granary halved survives');
console.log('BOARD CHECKS PASS');

// --- thirteen gods -----------------------------------------------------------
assert(E.GOD_IDS.length === 13, 'thirteen gods, got ' + E.GOD_IDS.length);
assert(E.GOD_IDS.join(',') === Object.keys(E.GODS).join(','), 'GOD_IDS matches GODS keys');
const BARS3 = ['people', 'food', 'faith'];
E.GOD_IDS.forEach(function (id) {
  const g = E.GODS[id];
  assert(g && g.id === id, 'god id matches its key: ' + id);
  assert(g.name && g.domain, 'name and domain: ' + id);
  assert(typeof g.art === 'boolean', 'art flag is a boolean: ' + id);
  assert(E.BOONS[id] && E.BOONS[id].length === 4, id + ' has four boons');
  assert(E.CURSES[id] && E.CURSES[id].length === 4, id + ' has four curses');
  ['boon', 'curse'].forEach(function (kind) {
    const pool = kind === 'boon' ? E.BOONS[id] : E.CURSES[id];
    pool.forEach(function (t) {
      assert(t.name && t.text, id + ' ' + kind + ' has name and text: ' + JSON.stringify(t.name));
      assert(!!t.fx !== !!t.needs, id + ' ' + t.name + ' is either live or parked, not both');
      if (t.needs) return;
      const keys = Object.keys(t.fx);
      assert(keys.length > 0, t.name + ' moves something');
      if (t.fx.add) Object.keys(t.fx.add).forEach(function (k) {
        assert(BARS3.indexOf(k) >= 0 || k === 'coin', t.name + ' add targets a real meter: ' + k);
        assert(t.fx.add[k] !== 0, t.name + ' add is nonzero');
      });
      if (t.fx.tick) {
        assert(t.fx.tick.every > 0 && t.fx.tick.add, t.name + ' tick has an interval and a delta');
      }
      if (t.fx.lossFlat) Object.keys(t.fx.lossFlat).forEach(function (k) {
        assert(t.fx.lossFlat[k] > 0, t.name + ' flat reduction is positive');
      });
    });
  });
  assert(!E.dead(E.fresh(id, mulberry32(7))), id + ' does not open on a wall');
});
console.log('THIRTEEN GOD CHECKS PASS');

// --- the draw ----------------------------------------------------------------
// Every live trait is reachable, and the draw is deterministic under a seed.
E.GOD_IDS.forEach(function (id) {
  const boons = new Set(), curses = new Set();
  for (let k = 1; k <= 200; k++) {
    const st = E.fresh(id, mulberry32(k));
    if (st.boon) boons.add(st.boon.name);
    if (st.curse) curses.add(st.curse.name);
  }
  const liveB = E.liveTraits(E.BOONS[id]).length;
  const liveC = E.liveTraits(E.CURSES[id]).length;
  assert(boons.size === liveB, id + ' reaches every live boon: ' + boons.size + ' of ' + liveB);
  assert(curses.size === liveC, id + ' reaches every live curse: ' + curses.size + ' of ' + liveC);
});
const za = E.fresh('zeus', mulberry32(424242));
const zb = E.fresh('zeus', mulberry32(424242));
assert(za.boon.name === zb.boon.name && za.curse.name === zb.curse.name &&
       JSON.stringify(za.bars) === JSON.stringify(zb.bars), 'same seed, same draw');
console.log('DRAW CHECKS PASS');

// --- live and parked, counted -------------------------------------------------
let liveB = 0, liveC = 0, allT = 0;
const empty = [];
E.GOD_IDS.forEach(function (id) {
  const lb = E.liveTraits(E.BOONS[id]).length;
  const lc = E.liveTraits(E.CURSES[id]).length;
  liveB += lb; liveC += lc; allT += 8;
  if (!lc) empty.push(id + ' (no live curse)');
  if (!lb) empty.push(id + ' (no live boon)');
  const st = E.fresh(id, mulberry32(7));
  console.log('  ' + E.GODS[id].name.padEnd(11) + ' live boons ' + lb + '/4, curses ' + lc + '/4' +
              '  | seed 7: ' + (st.boon ? st.boon.name : '-') + ' / ' + (st.curse ? st.curse.name : 'none drawn'));
});
console.log('  pools: ' + liveB + ' of ' + (allT / 2) + ' boons live, ' + liveC + ' of ' + (allT / 2) + ' curses live' +
            (empty.length ? ' | EMPTY: ' + empty.join(', ') : ''));
assert(liveB > 0 && liveC > 0, 'the pools are not empty overall');

// --- reaction cards: the gate, not the deal ----------------------------------
// r01 is gated on faith <= 15, so it is never part of the eight dealt slots.
const RC = DECK.filter(function (c) { return c.when; });
assert(RC.length === 1 && RC[0].id === 'r01', 'one reaction card in the authored deck');
const dealt = E.buildDeck(DECK);
assert(dealt.length === E.RUN, 'still eight slots');
assert(dealt.every(function (c) { return c && !c.when; }), 'no reaction card inside the deal');
assert(E.reactionFor(neutral(), RC) === null, 'faith 50: gate shut');
let low = neutral(); low.bars.faith = 15;
assert(E.reactionFor(low, RC) === RC[0], 'faith 15: gate open at the printed line');
low.bars.faith = 16;
assert(E.reactionFor(low, RC) === null, 'faith 16: one point over, shut');
low.bars.faith = 9;
const rescued = E.play(low, RC[0], 'left');
assert(rescued.state.bars.faith === 59 && rescued.state.coin === 200, 'pay 300: faith 9 -> 59, coins 200');
assert(E.reactionFor(rescued.state, RC) === null, 'fires once a reign');
let broke = neutral(); broke.bars.faith = 15; broke.coin = 250;
assert(E.affordable(broke, RC[0].left) === false, '250 coins cannot pay 300');
assert(E.affordable(broke, RC[0].right) === true, 'the decline is always open');
console.log('REACTION CHECKS PASS');

