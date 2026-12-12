// Per-god opening-state check: N reigns each, random policy, seeded.
// Purpose: a printed win rate per god, so "fair" is a number and not a vibe.
const E = require('./engine.js');
const DECK = require('./deck.json');

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}}

const GODS = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(E.GODS);
const N = 400;

for (const g of GODS) {
  if (!E.GODS[g]) { console.log(g, 'MISSING'); continue; }
  let wins = 0, stuck = 0; const walls = { people:0, food:0, faith:0 }; const at = {0:0,100:0};
  let deadOnDraw0 = 0, stuckAll = 0;
  for (let s = 1; s <= N; s++) {
    const rnd = mulberry32(s * 7919);
    let st = E.fresh(g, rnd);
    if (E.dead(st)) { deadOnDraw0++; continue; }
    const deck = E.buildDeck(DECK, rnd);
    let played = 0, i = 0;
    while (played < E.RUN && !st.over && i < deck.length) {
      const card = deck[i++];
      const sides = ['left','right'].filter(sd => E.affordable(st, card[sd]));
      if (!sides.length) { stuck++; continue; }   // no legal move on this card
      const pick = sides[Math.floor(rnd()*sides.length)];
      st = E.play(st, card, pick).state;
      played++;
    }
    const end = E.ending(st);
    if (end && end.title === 'The four measures hold.') wins++;
    else if (end) {
      const b = ['people','food','faith'].find(b => st.bars[b] <= 0 || st.bars[b] >= 100);
      walls[b]++; at[st.bars[b] <= 0 ? 0 : 100]++;
    }
  }

  console.log(
    g.padEnd(11),
    'seed1', JSON.stringify(E.fresh(g, mulberry32(1)).bars), 'coin', E.fresh(g, mulberry32(1)).coin,
    '| win', (100*wins/N).toFixed(1)+'%',
    '| walls P/F/Fa', walls.people, walls.food, walls.faith, '| 0/100', at[0]+'/'+at[100],
    '| no-legal-move cards', stuck,
    deadOnDraw0 ? '| DEAD AT START '+deadOnDraw0 : ''
  );
}
