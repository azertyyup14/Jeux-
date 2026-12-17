// Tour du Monde — moteur de règles (exécuté par l'hôte). Pur JS, sans DOM.
export const G = { br:'#8b5a3c', lb:'#3fb6e8', pk:'#e0569c', or:'#f5852e', rd:'#e0443a', yl:'#f2c230', gr:'#26a866', db:'#2b59c9' };
// [type, nom, icône, groupe, prix, loyers[nu,1m,2m,3m,4m,hôtel], coût maison, pays]
export const BOARD = [
 ['go','DÉPART','go'],
 ['city','LE CAIRE','pyr','br',60,[2,10,30,90,160,250],50,'Égypte'],
 ['comm','CAISSE DE COMMUNAUTÉ','case'],
 ['city','MARRAKECH','dome','br',60,[4,20,60,180,320,450],50,'Maroc'],
 ['tax','FRAIS DE VISA','coin',null,200],
 ['air','HUB AFRIQUE','plane',null,200],
 ['city','BANGKOK','pag','lb',100,[6,30,90,270,400,550],50,'Thaïlande'],
 ['chance','CHANCE','pass'],
 ['city','HANOÏ','pag','lb',100,[6,30,90,270,400,550],50,'Viêt Nam'],
 ['city','BALI','palm','lb',120,[8,40,100,300,450,600],50,'Indonésie'],
 ['jail','DOUANE','jail'],
 ['city','ISTANBUL','dome','pk',140,[10,50,150,450,625,750],100,'Turquie'],
 ['util','CIE MARITIME','ship',null,150],
 ['city','ATHÈNES','temple','pk',140,[10,50,150,450,625,750],100,'Grèce'],
 ['city','LISBONNE','sky','pk',160,[12,60,180,500,700,900],100,'Portugal'],
 ['air','HUB EUROPE','plane',null,200],
 ['city','RIO','christ','or',180,[14,70,200,550,750,950],100,'Brésil'],
 ['comm','CAISSE DE COMMUNAUTÉ','case'],
 ['city','BUENOS AIRES','sky','or',180,[14,70,200,550,750,950],100,'Argentine'],
 ['city','MEXICO','pyr','or',200,[16,80,220,600,800,1000],100,'Mexique'],
 ['free','ESCALE LIBRE','free'],
 ['city','MUMBAI','dome','rd',220,[18,90,250,700,875,1050],150,'Inde'],
 ['chance','CHANCE','pass'],
 ['city','LE CAP','sky','rd',220,[18,90,250,700,875,1050],150,'Afrique du Sud'],
 ['city','SYDNEY','opera','rd',240,[20,100,300,750,925,1100],150,'Australie'],
 ['air','HUB ASIE','plane',null,200],
 ['city','ROME','col','yl',260,[22,110,330,800,975,1150],150,'Italie'],
 ['city','BARCELONE','sky','yl',260,[22,110,330,800,975,1150],150,'Espagne'],
 ['util','SATELLITE','sat',null,150],
 ['city','AMSTERDAM','sky','yl',280,[24,120,360,850,1025,1200],150,'Pays-Bas'],
 ['gojail','ALLEZ EN DOUANE','stop'],
 ['city','LONDRES','ben','gr',300,[26,130,390,900,1100,1275],200,'Royaume-Uni'],
 ['city','SÉOUL','sky','gr',300,[26,130,390,900,1100,1275],200,'Corée du Sud'],
 ['comm','CAISSE DE COMMUNAUTÉ','case'],
 ['city','TOKYO','pag','gr',320,[28,150,450,1000,1200,1400],200,'Japon'],
 ['air','HUB AMÉRIQUES','plane',null,200],
 ['chance','CHANCE','pass'],
 ['city','NEW YORK','liberty','db',350,[35,175,500,1100,1300,1500],200,'États-Unis'],
 ['tax','TAXE DE LUXE','coin',null,100],
 ['city','PARIS','eiffel','db',400,[50,200,600,1400,1700,2000],200,'France'],
];
export const T = i => BOARD[i][0];
export const isProp = i => ['city','air','util'].includes(T(i));
export const price = i => BOARD[i][4];
export const groupOf = i => T(i)==='city' ? BOARD[i][3] : T(i);
export const groupTiles = g => BOARD.map((_,i)=>i).filter(i=>isProp(i)&&groupOf(i)===g);
export const houseCost = i => BOARD[i][6];

export const CHANCE = [
 {t:"Embarquement immédiat ! Avance jusqu'au Départ et reçois 200 $.", go:0},
 {t:"Vol pour Sydney. Si tu passes par le Départ, reçois 200 $.", go:24},
 {t:"Escale à Istanbul. Si tu passes par le Départ, reçois 200 $.", go:11},
 {t:"Avance jusqu'à la compagnie la plus proche. Si elle appartient à un joueur, lance les dés et paie-lui 10 fois le résultat.", near:'util'},
 {t:"Avance jusqu'à l'aéroport le plus proche. S'il appartient à un joueur, paie-lui le double du loyer.", near:'air'},
 {t:"Avance jusqu'à l'aéroport le plus proche. S'il appartient à un joueur, paie-lui le double du loyer.", near:'air'},
 {t:"Ta banque te verse un dividende de 50 $.", money:50},
 {t:"Sortie de douane. Garde cette carte jusqu'à ce que tu en aies besoin.", jailFree:1},
 {t:"Tu as raté ta correspondance : recule de 3 cases.", back:3},
 {t:"Contrôle surprise ! Va directement en douane sans passer par le Départ.", jail:1},
 {t:"Réparations de tes biens : paie 25 $ par maison et 100 $ par hôtel.", repairs:[25,100]},
 {t:"Excès de vitesse en taxi : amende de 15 $.", money:-15},
 {t:"Vol pour le Hub Afrique. Si tu passes par le Départ, reçois 200 $.", go:5},
 {t:"Vol en première classe pour Paris.", go:39},
 {t:"Tu es élu guide du groupe : paie 50 $ à chaque joueur.", payEach:50},
 {t:"Ton prêt immobilier arrive à échéance : reçois 150 $.", money:150},
];
export const COMM = [
 {t:"Avance jusqu'au Départ et reçois 200 $.", go:0},
 {t:"Erreur de la banque en ta faveur : reçois 200 $.", money:200},
 {t:"Visite chez le médecin : paie 50 $.", money:-50},
 {t:"Vente de tes actions : reçois 50 $.", money:50},
 {t:"Sortie de douane. Garde cette carte jusqu'à ce que tu en aies besoin.", jailFree:1},
 {t:"Passeport expiré ! Va directement en douane sans passer par le Départ.", jail:1},
 {t:"Ton fonds de vacances arrive à échéance : reçois 100 $.", money:100},
 {t:"Remboursement d'impôts : reçois 20 $.", money:20},
 {t:"C'est ton anniversaire : chaque joueur te donne 10 $.", collectEach:10},
 {t:"Ton assurance vie arrive à échéance : reçois 100 $.", money:100},
 {t:"Frais d'hôpital : paie 100 $.", money:-100},
 {t:"Frais de scolarité : paie 50 $.", money:-50},
 {t:"Honoraires de conseil : reçois 25 $.", money:25},
 {t:"Réparations de voirie : paie 40 $ par maison et 115 $ par hôtel.", repairs:[40,115]},
 {t:"Concours de photo de voyage, 2e prix : reçois 10 $.", money:10},
 {t:"Tu hérites de 100 $.", money:100},
];
export const COLORS = ['#e0443a','#2b59c9','#26a866','#e0569c','#f5852e','#8a5ad6','#3fb6e8','#f2c230','#1d9d9d','#a0522d'];
export const MAXP = 10;

const shuffle = (a, rnd) => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a; };
const clone = o => JSON.parse(JSON.stringify(o));

export function newGame(code, hostId){
 return {v:1, code, host:hostId, phase:'lobby', players:[], cur:0, own:{}, bank:{houses:32,hotels:12},
  decks:{chance:[],comm:[]}, turn:null, auction:null, trade:null, log:[], seq:0, anim:null, winner:null};
}
const P = (s,id) => s.players.find(p=>p.id===id);
const curP = s => s.players[s.cur];
const name = (s,id) => id==='bank' ? 'la banque' : (P(s,id)?.name||'?');
const log = (s,msg) => { s.log.push(msg); if (s.log.length>40) s.log.shift(); };
const alive = s => s.players.filter(p=>!p.out);

export function rentOf(s, i, dice, mult=1){
 const o = s.own[i]; if (!o || o.m) return 0;
 const t = T(i);
 if (t==='city'){ const r = BOARD[i][5];
  if (o.h>0) return r[o.h]*mult;
  const full = groupTiles(groupOf(i)).every(j=>s.own[j]?.o===o.o);
  return (full ? r[0]*2 : r[0])*mult; }
 const n = groupTiles(t).filter(j=>s.own[j]?.o===o.o).length;
 if (t==='air') return 25*2**(n-1)*mult;
 if (t==='util') return (mult>1 ? 10 : (n===2?10:4))*dice;
 return 0;
}
export function netWorth(s, id){
 const p = P(s,id); let w = p.cash;
 for (const [i,o] of Object.entries(s.own)) if (o.o===id){ w += o.m ? price(+i)/2 : price(+i); if (o.h) w += o.h*houseCost(+i); }
 return w;
}

// ---- argent
function pay(s, from, to, amount, why){
 if (amount<=0) return true;
 const p = P(s,from);
 if (p.cash >= amount){ p.cash -= amount; if (to!=='bank') P(s,to).cash += amount; log(s, `${p.name} paie ${amount} $ à ${name(s,to)}${why?' ('+why+')':''}.`); return true; }
 s.turn.debts = s.turn.debts || []; s.turn.debts.push({to, amount, why});
 s.turn.phase = 'debt';
 log(s, `${p.name} doit ${amount} $ à ${name(s,to)} mais n'a que ${p.cash} $ : il faut vendre, hypothéquer ou faire faillite.`);
 return false;
}
function gain(s, id, amount, why){ P(s,id).cash += amount; log(s, `${P(s,id).name} reçoit ${amount} $${why?' ('+why+')':''}.`); }

// ---- mouvements
function moveTo(s, id, to, {passGo=true, back=false}={}){
 const p = P(s,id), from = p.pos;
 if (!back && passGo && to < from) gain(s, id, 200, 'passage par le Départ');
 if (!back && passGo && to===0 && from===0) {}
 p.pos = to; s.anim = {id, from, to, back, k:++s.seq};
}
function toJail(s, id){
 const p = P(s,id); s.anim = {id, from:p.pos, to:10, jail:true, k:++s.seq};
 p.pos = 10; p.jail = 1; p.jailTries = 0; s.turn.doubles = 0; s.turn.again = false;
 log(s, `${p.name} part en douane !`);
}

function land(s, id, {dice, mult=1, near}={}){
 const p = P(s,id), i = p.pos, t = T(i);
 if (isProp(i)){
  const o = s.own[i];
  if (!o){ s.turn.phase = 'buy'; s.turn.tile = i; return; }
  if (o.o===id) return;
  if (o.m){ log(s, `${BOARD[i][1]} est hypothéquée : pas de loyer.`); return; }
  let rent;
  if (near==='util'){ const a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6); s.turn.extraDice=[a,b]; rent = 10*(a+b); log(s, `${p.name} relance les dés : ${a}+${b}.`); }
  else rent = rentOf(s, i, dice, near==='air'?2:1);
  pay(s, id, o.o, rent, 'loyer '+BOARD[i][1]);
  return;
 }
 if (t==='tax') return void pay(s, id, 'bank', BOARD[i][4], BOARD[i][1].toLowerCase());
 if (t==='gojail') return toJail(s, id);
 if (t==='chance' || t==='comm'){
  const d = t==='chance' ? 'chance' : 'comm';
  let k = s.decks[d].shift();
  s.decks[d].push(k);
  s.turn.phase = 'card'; s.turn.card = {d, k};
  log(s, `${p.name} tire une carte ${d==='chance'?'Chance':'Caisse de communauté'}.`);
 }
}

function applyCard(s, id){
 const {d,k} = s.turn.card; const c = (d==='chance'?CHANCE:COMM)[k], p = P(s,id);
 s.turn.card = null; s.turn.phase = 'act';
 if (c.jailFree){ s.decks[d] = s.decks[d].filter(x=>x!==k); p.jf = (p.jf||[]).concat([{d,k}]); log(s, `${p.name} garde une carte Sortie de douane.`); }
 else if (c.jail) toJail(s, id);
 else if (c.money>0) gain(s, id, c.money);
 else if (c.money<0) pay(s, id, 'bank', -c.money);
 else if (c.go!==undefined){ moveTo(s, id, c.go); land(s, id, {dice:s.turn.dice[0]+s.turn.dice[1]}); }
 else if (c.back){ moveTo(s, id, (p.pos+37)%40, {back:true}); land(s, id, {dice:s.turn.dice[0]+s.turn.dice[1]}); }
 else if (c.near){ const list = groupTiles(c.near); let to = list.find(j=>j>p.pos); if (to===undefined) to = list[0]; moveTo(s, id, to); land(s, id, {near:c.near}); }
 else if (c.repairs){ let h=0,H=0; for (const o of Object.values(s.own)) if (o.o===id){ if (o.h===5) H++; else h+=o.h; }
  pay(s, id, 'bank', h*c.repairs[0]+H*c.repairs[1], 'réparations'); }
 else if (c.payEach){ const others = alive(s).filter(q=>q.id!==id); const tot = others.length*c.payEach;
  if (p.cash >= tot) others.forEach(q=>pay(s,id,q.id,c.payEach)); else { s.turn.debts=[]; others.forEach(q=>s.turn.debts.push({to:q.id,amount:c.payEach})); s.turn.phase='debt'; log(s,`${p.name} doit ${tot} $ au total et n'a que ${p.cash} $.`); } }
 else if (c.collectEach){ alive(s).filter(q=>q.id!==id).forEach(q=>{ const a=Math.min(q.cash,c.collectEach); q.cash-=a; p.cash+=a; }); log(s, `Tout le monde donne ${c.collectEach} $ à ${p.name}.`); }
}

function finishStep(s){
 if (['buy','auction','card','debt'].includes(s.turn.phase)) return;
 s.turn.phase = s.turn.again ? 'roll' : 'end';
}
function nextTurn(s){
 const n = s.players.length; let c = s.cur;
 for (let k=0;k<n;k++){ c=(c+1)%n; if (!s.players[c].out) break; }
 s.cur = c; s.turn = {phase:'roll', dice:s.turn?.dice||[1,1], doubles:0, again:false};
 const p = curP(s); log(s, `C'est au tour de ${p.name}.`);
}
function checkWin(s){
 const a = alive(s);
 if (a.length===1){ s.phase='over'; s.winner=a[0].id; log(s, `🏆 ${a[0].name} remporte la partie !`); return true; }
 return false;
}

// ---- validation pour l'UI
export function canBuild(s, id, i){
 const o = s.own[i]; if (!o || o.o!==id || T(i)!=='city' || o.h>=5) return false;
 const g = groupTiles(groupOf(i)); if (!g.every(j=>s.own[j]?.o===id && !s.own[j].m)) return false;
 if (o.h > Math.min(...g.map(j=>s.own[j].h))) return false;
 if (P(s,id).cash < houseCost(i)) return false;
 if (o.h===4 ? s.bank.hotels<1 : s.bank.houses<1) return false;
 return true;
}
export function canSell(s, id, i){
 const o = s.own[i]; if (!o || o.o!==id || !o.h) return false;
 const g = groupTiles(groupOf(i)); if (o.h < Math.max(...g.map(j=>s.own[j]?.h||0))) return false;
 if (o.h===5 && s.bank.houses<4) return false;
 return true;
}
export function canMortgage(s, id, i){
 const o = s.own[i]; if (!o || o.o!==id || o.m) return false;
 if (T(i)==='city' && groupTiles(groupOf(i)).some(j=>s.own[j]?.h>0)) return false;
 return true;
}
export const unmortgageCost = i => Math.ceil(price(i)/2*1.1);
export function canUnmortgage(s, id, i){ const o=s.own[i]; return !!(o && o.o===id && o.m && P(s,id).cash>=unmortgageCost(i)); }
export const tradable = (s, i) => { const o=s.own[i]; if(!o) return false; if (T(i)!=='city') return true; return groupTiles(groupOf(i)).every(j=>!(s.own[j]?.h>0)); };

// ---- réducteur principal : retourne un nouvel état ou lève une erreur (message affichable)
export function apply(state, a, rnd=Math.random){
 const s = clone(state); const p = P(s, a.id); s.anim = null;
 const isCur = p && curP(s)?.id===p.id && s.phase==='play';
 const need = (c,m) => { if (!c) throw new Error(m||'Action impossible maintenant.'); };
 switch (a.type){
 case 'join': {
  need(s.phase==='lobby', 'La partie a déjà commencé.');
  if (p){ p.name=a.name; if (a.color && !s.players.some(q=>q.color===a.color&&q.id!==a.id)) p.color=a.color; break; }
  need(s.players.length<MAXP, 'La partie est complète (10 joueurs).');
  const color = (a.color && !s.players.some(q=>q.color===a.color)) ? a.color : COLORS.find(c=>!s.players.some(q=>q.color===c));
  s.players.push({id:a.id, name:(a.name||'Joueur').slice(0,14), color, cash:1500, pos:0, jail:0, jailTries:0, jf:[], out:false});
  log(s, `${s.players.at(-1).name} rejoint la partie.`); break; }
 case 'leave': need(s.phase==='lobby'); s.players = s.players.filter(q=>q.id!==a.id); break;
 case 'start': {
  need(a.id===s.host && s.phase==='lobby', "Seul l'hôte peut lancer."); need(s.players.length>=2, 'Il faut au moins 2 joueurs.');
  s.players = shuffle(s.players, rnd); s.decks.chance = shuffle(CHANCE.map((_,i)=>i), rnd); s.decks.comm = shuffle(COMM.map((_,i)=>i), rnd);
  s.phase='play'; s.cur=0; s.turn={phase:'roll',dice:[1,1],doubles:0,again:false};
  log(s, `La partie commence ! ${curP(s).name} ouvre le bal.`); break; }
 case 'roll': {
  need(isCur && s.turn.phase==='roll');
  const d1=1+Math.floor(rnd()*6), d2=1+Math.floor(rnd()*6), dbl=d1===d2, tot=d1+d2;
  s.turn.dice=[d1,d2]; s.turn.extraDice=null; s.turn.rollK=++s.seq;
  log(s, `${p.name} lance ${d1} + ${d2}${dbl?' (double !)':''}.`);
  if (p.jail){
   if (dbl){ p.jail=0; log(s, `${p.name} sort de la douane grâce au double.`); s.turn.again=false; moveTo(s,p.id,(p.pos+tot)%40); s.turn.phase='act'; land(s,p.id,{dice:tot}); finishStep(s); break; }
   p.jailTries++;
   if (p.jailTries<3){ s.turn.phase='end'; s.turn.again=false; log(s, `${p.name} reste en douane (essai ${p.jailTries}/3).`); break; }
   p.jail=0; s.turn.again=false; s.turn.phase='act';
   log(s, `3e essai raté : ${p.name} paie 50 $ pour sortir.`);
   const ok = pay(s,p.id,'bank',50,'sortie de douane');
   moveTo(s,p.id,(p.pos+tot)%40); if (ok){ land(s,p.id,{dice:tot}); } else { s.turn.pendingLand = {dice:tot}; }
   finishStep(s); break;
  }
  s.turn.doubles = dbl ? (s.turn.doubles||0)+1 : 0;
  if (s.turn.doubles===3){ log(s, '3 doubles de suite !'); toJail(s,p.id); s.turn.phase='end'; break; }
  s.turn.again = dbl; s.turn.phase='act';
  moveTo(s,p.id,(p.pos+tot)%40); land(s,p.id,{dice:tot}); finishStep(s); break; }
 case 'jailPay': need(isCur && s.turn.phase==='roll' && p.jail && p.cash>=50, 'Pas assez d\'argent.'); p.cash-=50; p.jail=0; log(s,`${p.name} paie 50 $ et sort de la douane.`); break;
 case 'jailCard': { need(isCur && s.turn.phase==='roll' && p.jail && p.jf.length); const c=p.jf.shift(); s.decks[c.d].push(c.k); p.jail=0; log(s,`${p.name} utilise sa carte Sortie de douane.`); break; }
 case 'buy': { need(isCur && s.turn.phase==='buy'); const i=s.turn.tile; need(p.cash>=price(i), "Pas assez d'argent pour acheter."); p.cash-=price(i); s.own[i]={o:p.id,h:0,m:false}; log(s,`${p.name} achète ${BOARD[i][1]} pour ${price(i)} $.`); s.turn.phase='act'; finishStep(s); break; }
 case 'decline': { need(isCur && s.turn.phase==='buy'); const i=s.turn.tile; s.auction={tile:i,bid:0,lead:null,active:alive(s).map(q=>q.id),k:++s.seq}; s.turn.phase='auction'; log(s,`${BOARD[i][1]} est mise aux enchères !`); break; }
 case 'bid': { const A=s.auction; need(A && A.active.includes(a.id), 'Tu ne participes plus à cette enchère.'); const v=Math.floor(a.amount); need(v>A.bid, 'Il faut proposer plus.'); need(v<=p.cash, "Tu n'as pas assez d'argent."); A.bid=v; A.lead=a.id; A.k=++s.seq; log(s,`${p.name} propose ${v} $.`); closeAuction(s); break; }
 case 'pass': { const A=s.auction; need(A && A.active.includes(a.id)); A.active=A.active.filter(x=>x!==a.id); A.k=++s.seq; log(s,`${p.name} passe.`); closeAuction(s); break; }
 case 'cardOk': need(isCur && s.turn.phase==='card'); applyCard(s,p.id); finishStep(s); break;
 case 'build': { need(p && s.phase==='play' && !s.auction); const i=a.tile; need(canBuild(s,p.id,i), 'Construction impossible ici.'); const o=s.own[i]; p.cash-=houseCost(i);
  if (o.h===4){ s.bank.hotels--; s.bank.houses+=4; } else s.bank.houses--; o.h++; log(s,`${p.name} construit ${o.h===5?'un hôtel':'une maison'} à ${BOARD[i][1]}.`); break; }
 case 'sell': { need(p && s.phase==='play' && !s.auction); const i=a.tile; need(canSell(s,p.id,i), 'Vente impossible (il faut vendre de façon égale).'); const o=s.own[i];
  if (o.h===5){ s.bank.hotels++; s.bank.houses-=4; } else s.bank.houses++; o.h--; p.cash+=houseCost(i)/2; log(s,`${p.name} revend un bâtiment à ${BOARD[i][1]} (+${houseCost(i)/2} $).`); break; }
 case 'mortgage': { need(p && s.phase==='play' && !s.auction); const i=a.tile; need(canMortgage(s,p.id,i), 'Vends d\'abord les maisons du groupe.'); s.own[i].m=true; p.cash+=price(i)/2; log(s,`${p.name} hypothèque ${BOARD[i][1]} (+${price(i)/2} $).`); break; }
 case 'unmortgage': { need(p && s.phase==='play' && !s.auction); const i=a.tile; need(canUnmortgage(s,p.id,i), "Pas assez d'argent."); s.own[i].m=false; p.cash-=unmortgageCost(i); log(s,`${p.name} lève l'hypothèque de ${BOARD[i][1]}.`); break; }
 case 'payDebt': { need(isCur && s.turn.phase==='debt');
  while (s.turn.debts.length){ const d=s.turn.debts[0]; if (p.cash<d.amount) break; p.cash-=d.amount; if (d.to!=='bank') P(s,d.to).cash+=d.amount; log(s,`${p.name} règle ${d.amount} $ à ${name(s,d.to)}.`); s.turn.debts.shift(); }
  need(!s.turn.debts.length || true);
  if (!s.turn.debts.length){ s.turn.phase='act'; if (s.turn.pendingLand){ const pl=s.turn.pendingLand; s.turn.pendingLand=null; land(s,p.id,pl); } finishStep(s); }
  else throw new Error("Il te manque encore de l'argent."); break; }
 case 'bankrupt': { need(isCur && s.turn.phase==='debt'); bankrupt(s,p.id); if (!checkWin(s)) nextTurn(s); break; }
 case 'endTurn': need(isCur && s.turn.phase==='end'); nextTurn(s); break;
 case 'propose': {
  need(p && s.phase==='play' && !s.trade && !s.auction, 'Un échange est déjà en cours.');
  const q=P(s,a.to); need(q && !q.out && q.id!==p.id);
  const g={cash:Math.max(0,a.give.cash|0),props:a.give.props||[]}, r={cash:Math.max(0,a.get.cash|0),props:a.get.props||[]};
  need(g.props.every(i=>s.own[i]?.o===p.id&&tradable(s,i)) && r.props.every(i=>s.own[i]?.o===q.id&&tradable(s,i)), 'Les villes avec des maisons ne peuvent pas être échangées.');
  need(g.cash<=p.cash, "Tu n'as pas assez d'argent."); need(g.props.length||r.props.length||g.cash||r.cash, 'Échange vide.');
  s.trade={from:p.id,to:q.id,give:g,get:r,k:++s.seq}; log(s,`${p.name} propose un échange à ${q.name}.`); break; }
 case 'tradeNo': need(s.trade && (a.id===s.trade.to||a.id===s.trade.from)); log(s, a.id===s.trade.to?`${p.name} refuse l'échange.`:`${p.name} annule l'échange.`); s.trade=null; break;
 case 'tradeYes': { const t=s.trade; need(t && a.id===t.to); const A=P(s,t.from), B=P(s,t.to);
  const feeOf=list=>list.reduce((x,i)=>x+(s.own[i]?.m?Math.ceil(price(i)/2*.1):0),0);
  need(A.cash-t.give.cash+t.get.cash>=feeOf(t.get.props) && B.cash-t.get.cash+t.give.cash>=feeOf(t.give.props) && A.cash>=t.give.cash && B.cash>=t.get.cash, "Pas assez d'argent pour cet échange (frais d'hypothèque compris).");
  need(t.give.props.every(i=>s.own[i]?.o===A.id&&tradable(s,i)) && t.get.props.every(i=>s.own[i]?.o===B.id&&tradable(s,i)), "L'échange n'est plus valable.");
  A.cash+=t.get.cash-t.give.cash; B.cash+=t.give.cash-t.get.cash;
  const fee=(list,to)=>list.forEach(i=>{ if (s.own[i].m){ const f=Math.ceil(price(i)/2*.1); to.cash-=f; } });
  t.give.props.forEach(i=>s.own[i].o=B.id); t.get.props.forEach(i=>s.own[i].o=A.id);
  fee(t.give.props,B); fee(t.get.props,A);
  log(s,`Échange conclu entre ${A.name} et ${B.name} !`); s.trade=null; break; }
 case 'endGame': { need(a.id===s.host && s.phase==='play'); const best=alive(s).sort((x,y)=>netWorth(s,y.id)-netWorth(s,x.id))[0]; s.phase='over'; s.winner=best.id; log(s,`Partie terminée : ${best.name} est le plus riche (${netWorth(s,best.id)} $) !`); break; }
 case 'takeHost': s.host=a.id; log(s,`${p?.name||'Un joueur'} devient l'hôte.`); break;
 default: throw new Error('Action inconnue');
 }
 s.seq++;
 return s;
}
function closeAuction(s){
 const A=s.auction;
 if (A.lead && A.active.every(x=>x===A.lead)){ const w=P(s,A.lead); w.cash-=A.bid; s.own[A.tile]={o:w.id,h:0,m:false}; log(s,`${w.name} remporte ${BOARD[A.tile][1]} pour ${A.bid} $.`); s.auction=null; s.turn.phase='act'; finishStep(s); }
 else if (!A.active.length){ log(s,`Personne n'achète ${BOARD[A.tile][1]}.`); s.auction=null; s.turn.phase='act'; finishStep(s); }
}
function bankrupt(s, id){
 const p=P(s,id); const d=s.turn.debts||[]; const to = d.length===1 && d[0].to!=='bank' ? d[0].to : 'bank';
 // vendre les bâtiments
 for (const [i,o] of Object.entries(s.own)) if (o.o===id && o.h){ p.cash += o.h*houseCost(+i)/2; if (o.h===5) s.bank.hotels++; else s.bank.houses+=o.h; o.h=0; }
 if (to!=='bank'){ const q=P(s,to); q.cash+=p.cash; for (const o of Object.values(s.own)) if (o.o===id) o.o=to; q.jf=(q.jf||[]).concat(p.jf); }
 else { for (const [i,o] of Object.entries(s.own)) if (o.o===id) delete s.own[i]; p.jf.forEach(c=>s.decks[c.d].push(c.k)); }
 p.cash=0; p.jf=[]; p.out=true; s.turn.debts=[];
 log(s, `💥 ${p.name} fait faillite${to!=='bank'?' : tout revient à '+name(s,to):''}.`);
}
