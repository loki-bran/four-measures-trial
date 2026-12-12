// How hard is the deck at each dial? Random policy, 200 reigns per god per scale.
// The reign has no draw cap now (Xenia, 2026-12-12: the deck cycles until a bar
// hits 0% or 100%), so the dial is judged by how long a reign lasts and where it ends.
const E = require('./engine.js');
const DECK0 = require('./deck.json');
const L = require('./sim_lib.js');

const N = 200, GODS = Object.keys(E.GODS);
console.log('scale | mean draws | median | ended by draw 8 / 12 / 16 / 20 | walls P/F/Fa | coin-locked cards');
for (const k of [1, 2, 3]) {
  const DECK = L.scaleDeck(DECK0, k);
  const rows = [];
  for (const g of GODS) for (let s = 1; s <= N; s++) rows.push(L.runReign(g, s, 'random', DECK));
  const m = L.summarize(rows);
  console.log('x' + k + '    | ' + m.mean.toFixed(1) + '       | ' + m.median + '      | ' +
    m.by[8] + '% / ' + m.by[12] + '% / ' + m.by[16] + '% / ' + m.by[20] + '%          | ' +
    m.walls.people + '/' + m.walls.food + '/' + m.walls.faith + '        | ' + m.passed);
}
