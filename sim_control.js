// Control: a policy that always picks the worst side must lose faster and die
// at the low walls, or the deck cannot kill anyone and the choice is decoration.
const E = require('./engine.js');
const DECK = require('./deck.json');
const L = require('./sim_lib.js');

const N = 200, GODS = Object.keys(E.GODS), k = Number(process.argv[2] || 1);
const deck = L.scaleDeck(DECK, k);
console.log('k=' + k + ' | policy, 200 reigns per god');
for (const policy of ['random', 'worst', 'best']) {
  const rows = [];
  for (const g of GODS) for (let s = 1; s <= N; s++) rows.push(L.runReign(g, s, policy, deck));
  const m = L.summarize(rows);
  console.log(('  ' + policy).padEnd(10) + ' mean ' + m.mean.toFixed(1) + ' draws, median ' + m.median +
    ', by draw 12 ' + m.by[12] + '%, walls P/F/Fa ' + m.walls.people + '/' + m.walls.food + '/' + m.walls.faith +
    ', 0-wall ' + m.at[0] + ' / 100-wall ' + m.at[100] + ', coin-locked ' + m.passed);
}
