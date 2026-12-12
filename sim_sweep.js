// How gentle is the deck? Random policy, 400 reigns per god per scale.
// A game whose random-policy win rate is ~100% has no tension: skill cannot matter.
const E = require('./engine.js');
const DECK0 = require('./deck.json');
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}}
function scale(c,k){const o=JSON.parse(JSON.stringify(c));for(const s of ['left','right']){if(o[s].fx)for(const b in o[s].fx)o[s].fx[b]=o[s].fx[b]*k;}if(o.mul){ /* ratios unchanged */ }return o;}
const N=400, GODS=Object.keys(E.GODS);
for (const k of [1,2,3,4,5]) {
  const DECK = DECK0.map(c=>scale(c,k));
  const row=[];
  let allW=0, allN=0;
  for (const g of GODS){
    let w=0;
    for(let s=1;s<=N;s++){
      const rnd=mulberry32(s*7919);
      let st=E.fresh(g,rnd);
      const deck=E.buildDeck(DECK,rnd);
      let played=0,i=0;
      while(played<E.RUN&&!st.over&&i<deck.length){
        const card=deck[i++];
        const sides=['left','right'].filter(sd=>E.affordable(st,card[sd]));
        if(!sides.length) continue;
        st=E.play(st,card,sides[Math.floor(rnd()*sides.length)]).state;
        played++;
      }
      const end=E.ending(st);
      if(end&&end.title==='The four measures hold.')w++;
    }
    row.push(g.slice(0,4)+' '+(100*w/N).toFixed(1)+'%');
    allW+=w; allN+=N;
  }
  console.log('scale x'+k, '| overall', (100*allW/allN).toFixed(1)+'%', '|', row.join('  '));
}
