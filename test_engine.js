const E = require('./engine.js');
const DECK = require('./deck.json');

function card(id){ return DECK.find(c => c.id === id); }
function assert(cond, msg){ if(!cond) throw new Error(msg); }

// fresh state
let s = E.fresh('zeus');
assert(s.bars.people === 60 && s.bars.food === 50 && s.bars.faith === 40, 'bars start 60/50/40');
assert(s.coin === 500, 'coin starts 500');

// boon and curse are opening state, applied once in fresh(): Poseidon -100 coins, +10 food
let p = E.fresh('poseidon');
assert(p.bars.food === 60 && p.coin === 400, 'Poseidon starts 60 food / 400 coins: ' + JSON.stringify(p.bars) + ' ' + p.coin);
let h = E.fresh('hades');
assert(h.bars.faith === 60 && h.bars.people === 40, 'Hades starts 60 faith / 40 people: ' + JSON.stringify(h.bars));

// 1 point = 1 percentage point (Xenia 12-06), and the deck is written in points:
// n01 right from Zeus start (60/50/40): people 60-12=48, food 50+6=56, faith 40-6=34
let r = E.play(s, card('n01'), 'right');
assert(r.state.bars.people === 48 && r.state.bars.food === 56 && r.state.bars.faith === 34, 'n01 right deltas: ' + JSON.stringify(r.state.bars));
assert(!r.state.over, 'n01 right is alive');

// n03 left: people 60+6=66; faith 40+12=52; food 50-6=44
let r2 = E.play(s, card('n03'), 'left');
assert(r2.state.bars.people === 66 && r2.state.bars.faith === 52 && r2.state.bars.food === 44, 'n03 left deltas: ' + JSON.stringify(r2.state.bars));

// coin gate: n09 left costs 200
let poor = E.fresh('zeus'); poor.coin = 100;
assert(E.affordable(poor, card('n09').left) === false, '100 coins cannot pay 200');
let rich = E.fresh('zeus'); rich.coin = 500;
assert(E.affordable(rich, card('n09').left) === true, '500 coins can pay 200');
let pay = E.play(rich, card('n09'), 'left');
assert(pay.state.coin === 300, 'coin after paying 200: ' + pay.state.coin);

// edge: 95 + 12 = 107 is over, and dead
let edge = E.fresh('zeus'); edge.bars.people = 95;
let over = E.play(edge, card('n01'), 'left');
assert(over.state.bars.people >= 100, 'over 100 prints the value');
assert(over.state.over, 'over 100 is dead');

// both walls end the run, and each prints its own ending text
let hi = E.fresh('zeus'); hi.bars.people = 95;
let hiR = E.play(hi, card('n01'), 'left');          // people 95+12 = 107
assert(hiR.state.over && hiR.state.bars.people >= 100, "people at 100 ends the run: " + hiR.state.bars.people);
const hiEnd = E.ending(hiR.state);
assert(/Overcrowded/.test(hiEnd.body), '100 ending prints its own line: ' + hiEnd.body);

let lo = E.fresh('zeus'); lo.bars.people = 12;
let loR = E.play(lo, card('n01'), 'right');         // people 12-12 = 0
assert(loR.state.over && loR.state.bars.people === 0, 'people at 0 ends the run');
const loEnd = E.ending(loR.state);
assert(loEnd.body !== hiEnd.body, 'a full meter and an empty meter print different endings');

E.BARS.forEach(function (b) {
  [0, 100].forEach(function (at) {
    assert(E.ENDINGS[b][at] && E.ENDINGS[b][at].length > 40, 'ending text for ' + b + ' at ' + at);
  });
});

// seasons advance every two draws, and the season deck has one card per season
assert(E.seasonOf(E.fresh('zeus')) === 'spring', 'draw 0 is spring');
const seen = [];
for (let i = 0; i <= 8; i++) { seen.push(E.seasonOf({ draws: i })); }
assert(seen[0] === 'spring' && seen[1] === 'spring' && seen[2] === 'summer' && seen[4] === 'autumn' && seen[6] === 'winter', 'season ladder: ' + seen.join(','));
const seasonCards = DECK.filter(function (c) { return c.season; });
assert(seasonCards.length === 4, 'four season cards, got ' + seasonCards.length);
E.SEASONS.forEach(function (name) {
  assert(seasonCards.filter(function (c) { return c.season === name; }).length === 1, 'one card per season: ' + name);
});

// one deck per reign: 8 cards, each season card lands inside its own two-draw window
const built = E.buildDeck(DECK);
assert(built.length === E.RUN, 'built deck length ' + built.length);
E.SEASONS.forEach(function (name, si) {
  const idx = built.findIndex(function (c) { return c.season === name; });
  assert(idx >= si * E.SEASON_DRAWS && idx < (si + 1) * E.SEASON_DRAWS, name + ' card at slot ' + idx);
});
assert(built.every(function (c) { return c; }), 'no empty slots');
const plain = built.filter(function (c) { return !c.season; });
assert(plain.every(function (c) { return !c.season; }) && plain.length === E.RUN - 4, 'normal cards fill the rest');

// run length
let s2 = E.fresh('zeus');
for (let i=0;i<8;i++){ s2 = E.play(s2, DECK[i], 'right').state; if(s2.over) break; }
assert(s2.draws > 0 && s2.draws <= 8, 'draw count');
console.log('ENGINE CHECKS PASS');

// a literal "-50%" on a meter halves it; it does not subtract fifty points
const winter = card('n34');
function halvedFrom(food){
  const st = E.fresh('hades'); st.bars.food = food; st.draws = 7;
  const out = E.play(st, winter, 'left');
  assert(out.state.bars.food === Math.floor(food * 0.5), 'food ' + food + ' halved to ' + out.state.bars.food);
  assert(out.state.bars.people === 34, 'say no costs 6 people: ' + out.state.bars.people);
  return out.state;
}
halvedFrom(50);
halvedFrom(90);
assert(halvedFrom(1).over === true, 'a 1% granary halved is empty');
assert(halvedFrom(60).over === false, 'a 60% granary halved survives');
console.log('ZERO CHECKS PASS');

// Thirteen gods (Xenia, 2026-12-12): the Twelve plus Hades. Each one needs a
// name, a domain for its card, one boon and one curse, and an opening state that
// is not already dead. art:false means the carousel prints a name tile.
assert(E.GOD_IDS.length === 13, 'thirteen gods, got ' + E.GOD_IDS.length);
assert(E.GOD_IDS.join(',') === Object.keys(E.GODS).join(','), 'GOD_IDS matches GODS keys');
const BARS3 = ['people', 'food', 'faith'];
E.GOD_IDS.forEach(function (id) {
  const g = E.GODS[id];
  assert(g && g.id === id, 'god id matches its key: ' + id);
  assert(g.name && g.domain, 'name and domain: ' + id);
  assert(typeof g.art === 'boolean', 'art flag is a boolean: ' + id);
  [['boon', g.boon], ['curse', g.curse]].forEach(function (pair) {
    const kind = pair[0], b = pair[1];
    assert(b && b.name && b.text, id + ' ' + kind + ' has name and text');
    const keys = Object.keys(b.add || {});
    assert(keys.length > 0, id + ' ' + kind + ' moves something');
    keys.forEach(function (k) {
      assert(BARS3.indexOf(k) >= 0 || k === 'coin', id + ' ' + kind + ' targets a real meter: ' + k);
      assert(typeof b.add[k] === 'number' && b.add[k] !== 0, id + ' ' + kind + ' ' + k + ' is a nonzero number');
    });
  });
  assert(!E.dead(E.fresh(id)), id + ' does not open on a wall: ' + JSON.stringify(E.fresh(id).bars));
  assert(E.fresh(id).coin >= 0, id + ' does not open in debt: ' + E.fresh(id).coin);
});
console.log('THIRTEEN GOD CHECKS PASS');

// The opening table, printed so the numbers above have a page.
E.GOD_IDS.forEach(function (id) {
  const st = E.fresh(id), g = E.GODS[id];
  console.log('  ' + g.name.padEnd(11) + ' P ' + st.bars.people + '  F ' + st.bars.food + '  Fa ' + st.bars.faith +
              '  coin ' + st.coin + '  | ' + g.boon.name + ' / ' + g.curse.name + (g.art ? '' : '  [art pending]'));
});
