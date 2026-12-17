import * as R from './src/rules.js';
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function pick(a){return a[Math.floor(rnd()*a.length)]}
const stats={games:0,turns:0,wins:0,errors:0,ends:0,bankrupt:0,trades:0,auctions:0,builds:0};
for(let g=0;g<400;g++){
 seed=g+11;let s=R.newGame('TEST','p0');const n=2+g%9;
 for(let i=0;i<n;i++)s=R.apply(s,{type:'join',id:'p'+i,name:'J'+i},rnd);
 s=R.apply(s,{type:'start',id:'p0'},rnd);let steps=0;
 while(s.phase==='play'&&steps<20000){steps++;
  const cur=s.players[s.cur];let acts=[];
  if(s.auction){const id=pick(s.auction.active);const p=s.players.find(q=>q.id===id);acts=[{type:'pass',id}];if(p.cash>s.auction.bid+40&&rnd()<.6)acts.push({type:"bid",id,amount:s.auction.bid+10+Math.floor(rnd()*30)});}
  else if(s.trade){acts=[{type:rnd()<.5?'tradeYes':'tradeNo',id:s.trade.to}]}
  else{const ph=s.turn.phase,id=cur.id;
   // random management
   const mine=Object.keys(s.own).map(Number).filter(i=>s.own[i].o===id);
   if(rnd()<.3)for(const i of mine){if(R.canBuild(s,id,i))acts.push({type:'build',id,tile:i});}
   if(ph==='debt'){for(const i of mine){if(R.canSell(s,id,i))acts.push({type:'sell',id,tile:i});if(R.canMortgage(s,id,i))acts.push({type:'mortgage',id,tile:i});}
     const owe=s.turn.debts.reduce((a,d)=>a+d.amount,0);if(cur.cash>=owe)acts=[{type:'payDebt',id}];if(!acts.length)acts=[{type:'bankrupt',id}];}
   else if(ph==='roll'){acts.push({type:'roll',id});if(cur.jail&&cur.cash>=50)acts.push({type:'jailPay',id});if(cur.jail&&cur.jf.length)acts.push({type:'jailCard',id});}
   else if(ph==='buy'){acts.push({type:'decline',id});if(cur.cash>=R.price(s.turn.tile))acts.push({type:'buy',id},{type:'buy',id});}
   else if(ph==='card')acts=[{type:'cardOk',id}];
   else if(ph==='end'){acts.push({type:'endTurn',id});if(rnd()<.05){const q=pick(s.players.filter(x=>!x.out&&x.id!==id));if(q){const theirs=Object.keys(s.own).map(Number).filter(i=>s.own[i].o===q.id&&R.tradable(s,i));const my=mine.filter(i=>R.tradable(s,i));acts.push({type:'propose',id,to:q.id,give:{cash:Math.floor(rnd()*Math.min(100,cur.cash)),props:my.slice(0,1)},get:{cash:0,props:theirs.slice(0,1)}})}}
     for(const i of mine){if(R.canUnmortgage(s,id,i)&&rnd()<.2)acts.push({type:'unmortgage',id,tile:i})}}
   else throw new Error('phase bloquée '+ph);}
  const a=pick(acts);
  try{const ns=R.apply(s,a,rnd);if(a.type==='endTurn')stats.turns++;if(a.type==='tradeYes')stats.trades++;if(a.type==='decline')stats.auctions++;if(a.type==='build')stats.builds++;if(a.type==='bankrupt')stats.bankrupt++;s=ns;}
  catch(e){stats.errors++;if(stats.errors<6)console.log('ERR',a.type,e.message,s.turn?.phase);}
  // invariants
  for(const p of s.players){if(p.cash<0&&!(s.turn.phase==='debt'))throw new Error('cash negatif hors dette '+p.cash+' '+JSON.stringify(s.turn)+s.log.slice(-4));}
  let hs=0,Hs=0;for(const o of Object.values(s.own)){if(o.h===5)Hs++;else hs+=o.h;}
  if(hs+s.bank.houses!==32||Hs+s.bank.hotels!==12)throw new Error('stock batiments faux');
 }
 stats.games++;if(s.phase==='over')stats.wins++;else stats.ends++;
}
console.log(stats);
