// Control: if random play wins 98.5%, a policy that always picks the WORST side
// must still be able to lose. If it cannot, the deck cannot kill anyone.
const E=require('./engine.js'); const DECK=require('./deck.json');
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}}
const N=400; const k=Number(process.argv[2]||1);
function score(opt){const fx=opt.fx||{};let s=0;for(const b of ['people','food','faith'])s+=fx[b]||0;s+=Math.min(0,opt.coins||0)/50;return s;}
for(const g of Object.keys(E.GODS)){
  let w=0,stuck=0;
  for(let s=1;s<=N;s++){
    const rnd=mulberry32(s*7919);let st=E.fresh(g,rnd);
    const deck=E.buildDeck(DECK.map(c=>{const o=JSON.parse(JSON.stringify(c));for(const sd of ['left','right'])if(o[sd].fx)for(const b in o[sd].fx)o[sd].fx[b]*=k;return o;}),rnd);
    let played=0,i=0;
    while(played<E.RUN&&!st.over&&i<deck.length){
      const card=deck[i++];
      const sides=['left','right'].filter(sd=>E.affordable(st,card[sd]));
      if(!sides.length){stuck++;continue;}
      sides.sort((a,b)=>score(card[a])-score(card[b]));   // worst first
      st=E.play(st,card,sides[0]).state; played++;
    }
    const end=E.ending(st);
    if(end&&end.title==='The four measures hold.')w++;
  }
  console.log('worst-policy k='+k, g.padEnd(9), 'wins', (100*w/N).toFixed(1)+'%', 'stuck', stuck);
}
