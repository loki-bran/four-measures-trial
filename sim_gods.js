// Per-god opening-state check, 200 reigns each, random policy, current dial.
const E = require('./engine.js');
const DECK = require('./deck.json');
const L = require('./sim_lib.js');

const GODS = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(E.GODS);
const N = 200;
for (const g of GODS) {
  if (!E.GODS[g]) { console.log(g, 'MISSING'); continue; }
  const rows = [];
  for (let s = 1; s <= N; s++) rows.push(L.runReign(g, s, 'random', DECK));
  const m = L.summarize(rows);
  const open = E.fresh(g, L.mulberry32(1));
  console.log(g.padEnd(11),
    'open', JSON.stringify(open.bars), 'coin', open.coin,
    '| mean ' + m.mean.toFixed(1) + ' draws',
    '| median ' + m.median, 'range ' + m.min + '-' + m.max,
    '| by 12 ' + m.by[12] + '%',
    '| walls P/F/Fa ' + m.walls.people + '/' + m.walls.food + '/' + m.walls.faith,
    '| 0/100 ' + m.at[0] + '/' + m.at[100],
    '| coin-locked ' + m.passed);
}
