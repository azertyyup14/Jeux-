import * as R from './rules.js';
import {BOARD, G, COLORS, CHANCE, COMM} from './rules.js';
import {poster, svgIcon} from './art.js';
import {createScene} from './scene.js';
import {connect, Room, BROKERS, makeCode, brokerOf} from './net.js';
{
const $=s=>document.querySelector(s), esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
let ME=ls.get('tdm_id');if(!ME){ME='p'+Math.random().toString(36).slice(2,10);ls.set('tdm_id',ME)}
const money=n=>(n<0?'−':'')+Math.abs(n).toLocaleString('fr-FR')+' $';
const scene=createScene($('#c'));
let S=null, room=null, ui={sheet:null,modal:null,trade:null,info:null,log:false};

// ---------- sons
let ac=null;const tone=(f,d,type='sine',v=.12,sl=0,w=0)=>{if(!ac)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)};
const noise=(d,v,f)=>{if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type='bandpass';fl.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(fl).connect(g).connect(ac.destination);s.start()};
const sfx={dice(){for(let i=0;i<6;i++)setTimeout(()=>noise(.05,.25,1800+Math.random()*1500),i*70)},step(){tone(660,.06,'triangle',.05)},coin(){tone(1320,.1,'square',.04);tone(1980,.12,'sine',.05,0,.06)},card(){noise(.2,.15,4000)},turn(){tone(784,.12,'triangle',.1);tone(1047,.2,'triangle',.1,0,.12)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.12,0,i*.13))}};
scene.sfx=k=>sfx[k]?.();
addEventListener('pointerdown',()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{}}else if(ac.state==='suspended')ac.resume()},{capture:true});

// ---------- toasts
const setH=(el,h)=>{if(el._h===h)return false;el._h=h;el.innerHTML=h;return true};
function toast(msg,kind=''){const t=document.createElement('div');t.className='toast '+kind;t.textContent=msg;$('#toasts').append(t);setTimeout(()=>t.classList.add('out'),2600);setTimeout(()=>t.remove(),3100)}

// ---------- accueil
const savedName=ls.get('tdm_name')||'', savedColor=ls.get('tdm_color')||COLORS[Math.floor(Math.random()*10)], lastCode=ls.get('tdm_code');
let pickColor=savedColor;
function home(){scene.view.top=0;scene.view.bottom=0;scene.fit();
 $('#home').innerHTML=`<div class="logo"><small>✦ LE JEU DES GRANDES VILLES ✦</small>TOUR DU<br>MONDE</div>
 <div class="card glass">
  <label for="nm">Ton prénom</label><input id="nm" maxlength="14" value="${esc(savedName)}" placeholder="Ex. Lucas" autocomplete="off">
  <label>Ta couleur</label><div class="colors">${COLORS.map(c=>`<button class="sw ${c===pickColor?'on':''}" data-c="${c}" style="background:${c}" aria-label="couleur"></button>`).join('')}</div>
  <button class="gold" id="bCreate">CRÉER UNE PARTIE</button>
  <div class="or"><span>ou rejoindre avec un code</span></div>
  <div class="join"><input id="code" maxlength="5" placeholder="CODE" autocomplete="off" autocapitalize="characters" value=""><button class="ghost" id="bJoin">REJOINDRE</button></div>
  ${lastCode?`<button class="link" id="bResume">Reprendre la partie ${esc(lastCode)}</button>`:''}
 </div><div class="foot">2 à 10 joueurs · chacun sur son téléphone</div>`;
 $('#home').hidden=false;
 document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{pickColor=b.dataset.c;document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===b))});
 $('#bCreate').onclick=()=>start(null);$('#bJoin').onclick=()=>{const c=$('#code').value.trim().toUpperCase();if(c.length!==5)return toast('Le code fait 5 caractères.','err');start(c)};
 if(lastCode)$('#bResume').onclick=()=>start(lastCode);
}
async function start(code){
 const nm=$('#nm').value.trim();if(!nm)return toast('Écris ton prénom.','err');ls.set('tdm_name',nm);ls.set('tdm_color',pickColor);
 $('#home').querySelector('.card').classList.add('wait');toast('Connexion…');
 let client=null,bi;
 const order=code?[brokerOf(code)]:[0,1];
 for(const b of order){try{client=await connect(BROKERS[b]);bi=b;break}catch(e){}}
 if(!client){$('#home').querySelector('.card').classList.remove('wait');return toast('Connexion impossible. Vérifie internet et réessaie.','err')}
 const creating=!code;if(creating)code=makeCode(bi);
 room=new Room(client,code,ME,{reduce:(s,a)=>R.apply(s,a),onState,onError:m=>toast(m,'err'),onNet:k=>{$('#net').hidden=k==='ok';}});
 ls.set('tdm_code',code);
 if(creating){room.publish(R.newGame(code,ME));room.send({type:'join',name:nm,color:pickColor})}
 else{let tries=0;const w=setInterval(()=>{tries++;if(room.state){clearInterval(w);if(!room.state.players.some(p=>p.id===ME)){if(room.state.phase!=='lobby'){toast('Cette partie a déjà commencé sans toi.','err');}else room.send({type:'join',name:nm,color:pickColor})}}else if(tries>16){clearInterval(w);toast('Partie introuvable. Vérifie le code.','err');$('#home').querySelector('.card').classList.remove('wait');room.close();room=null}},500)}
}

// ---------- rendu principal
let prevMe=null,prevCur=null,prevCard=null;
function onState(s){S=s;scene.sync(s);
 const me=s.players.find(p=>p.id===ME);
 if(me&&prevMe&&me.cash!==prevMe.cash)sfx.coin();
 if(s.turn?.rollK&&s.turn.rollK!==prevMe?._rk)sfx.dice();
 if(s.phase==='play'&&s.players[s.cur]?.id===ME&&prevCur!==ME)sfx.turn();
 prevCur=s.players[s.cur]?.id;prevMe=me?{...me,_rk:s.turn?.rollK}:null;
 render();}
setInterval(()=>{if(S&&waitingAnim&&!scene.busy()){waitingAnim=false;render()} if(S&&room)renderHost()},150);
let waitingAnim=false;
function render(){if(!S)return;$('#home').hidden=true;
 if(S.phase==='lobby')return lobby();
 $('#lobby').hidden=true;$('#hud').hidden=false;scene.view.top=126;scene.view.bottom=parseInt(getComputedStyle($('#panel')).height)+40||230;
 players();panel();modals();if(ui.sheet)sheet();if(ui.log)logView();}
function lobby(){$('#hud').hidden=true;scene.view.top=0;scene.view.bottom=0;const host=S.host===ME;
 $('#lobby').hidden=false;$('#lobby').innerHTML=`<div class="card glass"><div class="kicker">CODE DE LA PARTIE</div><div class="code">${esc(S.code)}</div>
 <button class="ghost sm" id="bCopy">Copier le code</button><p class="muted">Envoie ce code à ta famille : ils ouvrent le jeu et touchent « Rejoindre ».</p>
 <div class="plist">${S.players.map(p=>`<div class="pchip"><span class="dot" style="background:${p.color}">${esc(p.name[0]||'?')}</span>${esc(p.name)}${p.id===S.host?' <em>hôte</em>':''}</div>`).join('')}</div>
 <div class="muted">${S.players.length}/10 joueurs</div>
 ${host?`<button class="gold" id="bStart" ${S.players.length<2?'disabled':''}>LANCER LA PARTIE</button>`:`<p class="muted">En attente du lancement par l'hôte…</p>`}
 <button class="link" id="bQuit">Quitter</button></div>`;
 $('#bCopy').onclick=()=>{navigator.clipboard?.writeText(S.code).then(()=>toast('Code copié !'),()=>toast(S.code))};
 if(host)$('#bStart').onclick=()=>room.send({type:'start'});
 $('#bQuit').onclick=()=>{room.send({type:'leave'});ls.set('tdm_code','');setTimeout(()=>location.reload(),300)};}
function players(){const cur=S.players[S.cur]?.id;
 setH($('#players'),S.players.map(p=>`<div class="pl ${p.id===cur?'on':''} ${p.out?'out':''}"><div class="av" style="background:${p.color}">${esc(p.name[0]||'?')}${p.jail?'<i class="jl">⛓</i>':''}</div><span>${esc(p.name)}${p.id===ME?' (toi)':''}</span><b>${p.out?'faillite':money(p.cash)}</b></div>`).join(''));}
const ownedBy=id=>Object.keys(S.own).map(Number).filter(i=>S.own[i].o===id).sort((a,b)=>a-b);
function panel(){const p=S.players[S.cur],mine=p.id===ME,t=S.turn,me=S.players.find(q=>q.id===ME);let h='';
 const last=esc(S.log.at(-1)||'');
 if(S.phase==='over'){const w=S.players.find(q=>q.id===S.winner);h=`<div class="turn">Partie terminée<b>🏆 ${esc(w?.name)} gagne !</b></div><button class="gold" id="bNew">NOUVELLE PARTIE</button>`;}
 else if(!mine){h=`<div class="row"><div class="turn">Au tour de<b><span class="dot sm" style="background:${p.color}"></span>${esc(p.name)}</b></div>${diceHtml()}</div><div class="last">${last}</div>`;}
 else if(t.phase==='roll'&&p.jail){h=`<div class="row"><div class="turn">Tu es en douane<b>Essai ${p.jailTries+1}/3</b></div>${diceHtml()}</div>
  <div class="btns3"><button class="ghost" id="bJpay" ${p.cash<50?'disabled':''}>Payer 50 $</button>${p.jf.length?'<button class="ghost" id="bJcard">Utiliser ma carte</button>':''}<button class="gold" id="bRoll">TENTER UN DOUBLE</button></div>`;}
 else if(t.phase==='roll'){h=`<div class="row"><div class="turn">${t.again?'Double ! Rejoue':"C'est ton tour"}<b>${esc(p.name)}</b></div>${diceHtml()}</div><div class="last">${last}</div><button class="gold" id="bRoll">LANCER LES DÉS</button>`;}
 else if(t.phase==='debt'){const owe=t.debts.reduce((a,d)=>a+d.amount,0);h=`<div class="turn">Tu dois payer<b class="red">${money(owe)}</b></div><div class="last">Tu as ${money(p.cash)}. Vends des maisons ou hypothèque des villes pour payer.</div>
  <div class="btns3"><button class="ghost" id="bBk">Faillite</button><button class="ghost" id="bMine2">Mes villes</button><button class="gold" id="bPay" ${p.cash<owe?'disabled':''}>PAYER</button></div>`;}
 else if(t.phase==='end'){h=`<div class="row"><div class="turn">Ton tour<b>${esc(p.name)}</b></div>${diceHtml()}</div><div class="last">${last}</div><button class="gold" id="bEnd">FIN DU TOUR</button>`;}
 else h=`<div class="row"><div class="turn">C'est ton tour<b>${esc(p.name)}</b></div>${diceHtml()}</div><div class="last">${last}</div>`;
 const tools=me&&!me.out&&S.phase==='play'?`<div class="tools"><button id="bMine">🏙 Mes villes</button><button id="bTrade">🤝 Échanger</button><button id="bLog">📜 Journal</button>${S.host===ME?'<button id="bStop">Terminer</button>':''}</div>`:'';
 if(!setH($('#panel'),h+tools))return;
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('#bRoll',()=>room.send({type:'roll'}));on('#bJpay',()=>room.send({type:'jailPay'}));on('#bJcard',()=>room.send({type:'jailCard'}));
 on('#bEnd',()=>room.send({type:'endTurn'}));on('#bPay',()=>room.send({type:'payDebt'}));
 on('#bBk',()=>confirmBox('Faire faillite ?','Tu quittes la partie et tes biens sont donnés à ton créancier.','Faillite',()=>room.send({type:'bankrupt'})));
 on('#bMine',()=>{ui.sheet='mine';sheet()});on('#bMine2',()=>{ui.sheet='mine';sheet()});on('#bTrade',()=>{ui.trade={to:null,give:[],get:[],gc:0,rc:0};tradeBuilder()});on('#bLog',()=>{ui.log=true;logView()});
 on('#bStop',()=>confirmBox('Terminer la partie ?','Le joueur le plus riche (argent + villes + maisons) gagne.','Terminer',()=>room.send({type:'endGame'})));
 on('#bNew',()=>{ls.set('tdm_code','');location.reload()});}
function diceHtml(){const [a,b]=S.turn?.dice||[1,1];return `<div class="dice">${pip(a)}${pip(b)}</div>`}
function pip(n){const P={1:[[50,50]],2:[[27,27],[73,73]],3:[[25,25],[50,50],[75,75]],4:[[27,27],[73,27],[27,73],[73,73]],5:[[25,25],[75,25],[50,50],[25,75],[75,75]],6:[[27,22],[73,22],[27,50],[73,50],[27,78],[73,78]]}[n]||[];return `<svg class="die" viewBox="0 0 100 100"><rect x="3" y="3" width="94" height="94" rx="20" fill="#f7f3ea"/>${P.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#16161f"/>`).join('')}</svg>`}

// ---------- fenêtres
function modals(){const t=S.turn,cur=S.players[S.cur],mine=cur?.id===ME;let html='';
 if(scene.busy()&&(t?.phase==='buy'||t?.phase==='card'||(S.anim&&t?.phase==='debt'))){waitingAnim=true;setH($('#modal'),'');return}
 if(S.phase==='over'){const rank=S.players.slice().sort((a,b)=>(b.id===S.winner)-(a.id===S.winner)||R.netWorth(S,b.id)-R.netWorth(S,a.id));
  html=`<div class="sheetbg"></div><div class="mcard center"><div class="kicker">FIN DU VOYAGE</div><h2>🏆 ${esc(S.players.find(p=>p.id===S.winner)?.name)}</h2>
  <div class="rank">${rank.map((p,i)=>`<div><span>${i+1}. <span class="dot sm" style="background:${p.color}"></span>${esc(p.name)}</span><b>${p.out?'faillite':money(R.netWorth(S,p.id))}</b></div>`).join('')}</div><button class="gold" id="mNew">NOUVELLE PARTIE</button></div>`;
  if(ui.modal!=='over')sfx.win();ui.modal='over';}
 else if(S.auction){const A=S.auction,i=A.tile,lead=S.players.find(p=>p.id===A.lead),me=S.players.find(p=>p.id===ME),inA=A.active.includes(ME);
  html=`<div class="sheetbg"></div><div class="mcard"><div class="band" style="background:${col(i)}"></div><div class="art sm">${poster(i)}</div><div class="pad">
  <div class="kicker">ENCHÈRES</div><h2>${esc(BOARD[i][1])}</h2><div class="muted">Prix normal : ${money(R.price(i))}</div>
  <div class="bid"><span>Meilleure offre</span><b>${A.bid?money(A.bid):'—'}</b><small>${lead?esc(lead.name):'Personne pour l’instant'}</small></div>
  ${inA?`<div class="btns3">${[10,50,100].map(v=>`<button class="ghost" data-bid="${A.bid+v}" ${A.bid+v>me.cash?'disabled':''}>+${v}</button>`).join('')}</div>
   <div class="btns2"><button class="ghost" id="aPass" ${A.lead===ME?'disabled':''}>Je passe</button><button class="gold" data-bid="${A.bid+1}" ${A.bid+1>me.cash?'disabled':''}>${money(A.bid+1)}</button></div>`
   :`<p class="muted">${me&&!me.out?'Tu ne participes plus.':''} Encore en lice : ${A.active.map(id=>esc(S.players.find(p=>p.id===id)?.name)).join(', ')||'personne'}</p>`}</div></div>`;}
 else if(S.trade&&(S.trade.to===ME||S.trade.from===ME)){const tr=S.trade,A=S.players.find(p=>p.id===tr.from),B=S.players.find(p=>p.id===tr.to),inc=tr.to===ME;
  const lst=(props,cash)=>`${props.map(i=>`<div class="tprop"><span class="chip" style="background:${col(i)}"></span>${esc(BOARD[i][1])}${S.own[i]?.m?' <em>(hyp.)</em>':''}</div>`).join('')}${cash?`<div class="tprop">💵 ${money(cash)}</div>`:''}${!props.length&&!cash?'<div class="muted">Rien</div>':''}`;
  html=`<div class="sheetbg"></div><div class="mcard center"><div class="kicker">PROPOSITION D'ÉCHANGE</div><h2 class="sm">${esc(A.name)} → ${esc(B.name)}</h2>
  <div class="tcols"><div><div class="th">${esc(A.name)} donne</div>${lst(tr.give.props,tr.give.cash)}</div><div><div class="th">${esc(B.name)} donne</div>${lst(tr.get.props,tr.get.cash)}</div></div>
  ${inc?'<div class="btns2"><button class="ghost" id="tNo">Refuser</button><button class="gold" id="tYes">ACCEPTER</button></div>':'<p class="muted">En attente de la réponse…</p><button class="ghost" id="tNo">Annuler l’échange</button>'}</div>`;}
 else if(t?.phase==='buy'){const i=t.tile;
  html=`${mine?'<div class="sheetbg"></div>':''}${propCard(i,mine?`<div class="btns2"><button class="ghost" id="bDecl">Enchères</button><button class="gold" id="bBuy" ${cur.cash<R.price(i)?'disabled':''}>ACHETER ${money(R.price(i))}</button></div>`:`<p class="muted center">${esc(cur.name)} réfléchit…</p>`,mine?'':'mini')}`;}
 else if(t?.phase==='card'){const c=(t.card.d==='chance'?CHANCE:COMM)[t.card.k],ch=t.card.d==='chance';
  html=`<div class="sheetbg"></div><div class="mcard deck ${ch?'chance':'comm'}"><div class="dk">${svgIcon(ch?'pass':'case','#ffd77a',42)}<div>${ch?'CHANCE':'CAISSE DE COMMUNAUTÉ'}</div></div><p class="ctext">${esc(c.t)}</p>
  ${mine?'<button class="gold" id="cOk">OK</button>':`<p class="muted center">Carte tirée par ${esc(cur.name)}</p>`}</div>`;
  if(prevCard!==t.card.d+t.card.k+S.seq){prevCard=t.card.d+t.card.k+S.seq;sfx.card()}}
 else if(ui.info!=null){html=`<div class="sheetbg" id="infoBg"></div>${propCard(ui.info,'<button class="ghost" id="iClose">Fermer</button>')}`;}
 if(!setH($('#modal'),html))return;
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('#bBuy',()=>room.send({type:'buy'}));on('#bDecl',()=>room.send({type:'decline'}));on('#cOk',()=>room.send({type:'cardOk'}));
 on('#aPass',()=>room.send({type:'pass'}));document.querySelectorAll('[data-bid]').forEach(b=>b.onclick=()=>room.send({type:'bid',amount:+b.dataset.bid}));
 on('#tYes',()=>room.send({type:'tradeYes'}));on('#tNo',()=>room.send({type:'tradeNo'}));
 on('#iClose',()=>{ui.info=null;modals()});on('#infoBg',()=>{ui.info=null;modals()});on('#mNew',()=>{ls.set('tdm_code','');location.reload()});}
const col=i=>BOARD[i][0]==='city'?G[BOARD[i][3]]:BOARD[i][0]==='air'?'#2b59c9':'#1d9d9d';
function propCard(i,foot,cls=''){const b=BOARD[i],t=b[0],o=S.own[i],owner=o&&S.players.find(p=>p.id===o.o);
 let rows='';
 if(t==='city'){const r=b[5];rows=[['Loyer',r[0]],['Groupe complet',r[0]*2],['Avec 1 maison',r[1]],['Avec 2 maisons',r[2]],['Avec 3 maisons',r[3]],['Avec 4 maisons',r[4]],['Avec un hôtel',r[5]]].map(([a,v])=>`<div><span>${a}</span><b>${money(v)}</b></div>`).join('')+`<div class="sub"><span>Maison / hôtel</span><b>${money(b[6])} chacun</b></div>`;}
 else if(t==='air')rows=[[1,25],[2,50],[3,100],[4,200]].map(([n,v])=>`<div><span>${n} aéroport${n>1?'s':''}</span><b>${money(v)}</b></div>`).join('');
 else if(t==='util')rows='<div><span>1 compagnie</span><b>4 × les dés</b></div><div><span>2 compagnies</span><b>10 × les dés</b></div>';
 else if(t==='tax')rows=`<div><span>À payer</span><b>${money(b[4])}</b></div>`;
 else rows=`<div><span>${{go:'Reçois 200 $ à chaque passage.',jail:'Simple visite, ou douane si tu y es envoyé.',free:'Aucun effet : profite de l’escale !',gojail:'Va directement en douane.',chance:'Tire une carte Chance.',comm:'Tire une carte Caisse de communauté.'}[t]}</span></div>`;
 if(R.isProp(i))rows+=`<div class="sub"><span>Hypothèque</span><b>${money(R.price(i)/2)}</b></div>`;
 return `<div class="mcard ${cls}"><div class="band" style="background:${R.isProp(i)?col(i):'#c9952a'}"></div><div class="art">${poster(i)}</div><div class="pad">
 <div class="row"><div><h2>${esc(b[1])}</h2><div class="kicker">${esc(b[7]||({air:'AÉROPORT',util:'COMPAGNIE'}[t]||''))}</div></div>${R.isProp(i)?`<div class="price"><small>PRIX</small>${money(R.price(i))}</div>`:''}</div>
 ${owner?`<div class="owner"><span class="dot sm" style="background:${owner.color}"></span>À ${esc(owner.name)}${o.m?' · hypothéquée':''}${o.h===5?' · 🏨 hôtel':o.h?` · ${'🏠'.repeat(o.h)}`:''}</div>`:''}
 <div class="rents">${rows}</div>${foot}</div></div>`;}
scene.onTap=i=>{if(!S||S.phase!=='play')return;ui.info=i;modals()};

// ---------- mes villes
function sheet(){if(!ui.sheet){$('#sheet')._h=null;$('#sheet').innerHTML='';return}const me=S.players.find(p=>p.id===ME);const list=ownedBy(ME);
 const groups={};list.forEach(i=>(groups[R.groupOf(i)]=groups[R.groupOf(i)]||[]).push(i));
 $('#sheet')._h=null;$('#sheet').innerHTML=`<div class="sheetbg" id="shBg"></div><div class="sheet"><div class="grab"></div><div class="row"><h3>Mes villes</h3><b class="cash">${money(me.cash)}</b></div>
 ${!list.length?'<p class="muted">Tu ne possèdes encore aucune ville.</p>':''}
 ${Object.entries(groups).map(([g,ids])=>`<div class="grp">${ids.map(i=>{const o=S.own[i];return `<div class="prow"><span class="chip" style="background:${col(i)}"></span><div class="pn">${esc(BOARD[i][1])}<small>${o.m?'Hypothéquée':o.h===5?'🏨 Hôtel':o.h?'🏠'.repeat(o.h):'Loyer '+money(R.rentOf(S,i,7))}</small></div>
  ${BOARD[i][0]==='city'?`<button class="mini" data-a="build" data-t="${i}" ${R.canBuild(S,ME,i)?'':'disabled'}>+${o.h===4?'🏨':'🏠'}<small>${money(R.houseCost(i))}</small></button><button class="mini" data-a="sell" data-t="${i}" ${R.canSell(S,ME,i)?'':'disabled'}>−<small>+${money(R.houseCost(i)/2)}</small></button>`:''}
  ${o.m?`<button class="mini" data-a="unmortgage" data-t="${i}" ${R.canUnmortgage(S,ME,i)?'':'disabled'}>Lever<small>${money(R.unmortgageCost(i))}</small></button>`:`<button class="mini" data-a="mortgage" data-t="${i}" ${R.canMortgage(S,ME,i)?'':'disabled'}>Hypo.<small>+${money(R.price(i)/2)}</small></button>`}</div>`}).join('')}</div>`).join('')}
 <p class="muted small">Pour construire, il faut toutes les villes d'une couleur, sans hypothèque, et construire de façon égale. Banque : ${S.bank.houses} maisons, ${S.bank.hotels} hôtels.</p>
 <button class="ghost" id="shClose">Fermer</button></div>`;
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>room.send({type:b.dataset.a,tile:+b.dataset.t}));
 $('#shClose').onclick=$('#shBg').onclick=()=>{ui.sheet=null;sheet()};}

// ---------- échange
function tradeBuilder(){const T=ui.trade;if(!T){$('#sheet')._h=null;$('#sheet').innerHTML='';return}
 const others=S.players.filter(p=>!p.out&&p.id!==ME),me=S.players.find(p=>p.id===ME),q=others.find(p=>p.id===T.to);
 const pl=(ids,sel,key)=>ids.filter(i=>R.tradable(S,i)).map(i=>`<label class="tsel"><input type="checkbox" data-k="${key}" value="${i}" ${sel.includes(i)?'checked':''}><span class="chip" style="background:${col(i)}"></span>${esc(BOARD[i][1])}${S.own[i].m?' <em>(hyp.)</em>':''}</label>`).join('')||'<div class="muted small">Aucune ville échangeable</div>';
 $('#sheet')._h=null;$('#sheet').innerHTML=`<div class="sheetbg" id="shBg"></div><div class="sheet"><div class="grab"></div><h3>Proposer un échange</h3>
 <div class="kicker">AVEC</div><div class="plist">${others.map(p=>`<button class="pchip ${p.id===T.to?'on':''}" data-to="${p.id}"><span class="dot" style="background:${p.color}">${esc(p.name[0])}</span>${esc(p.name)}</button>`).join('')}</div>
 ${q?`<div class="tcols"><div><div class="th">Tu donnes</div>${pl(ownedBy(ME),T.give,'give')}<label class="cashin">💵 <input type="number" inputmode="numeric" min="0" max="${me.cash}" id="gc" value="${T.gc||''}" placeholder="0"> $</label></div>
 <div><div class="th">${esc(q.name)} donne</div>${pl(ownedBy(q.id),T.get,'get')}<label class="cashin">💵 <input type="number" inputmode="numeric" min="0" max="${q.cash}" id="rc" value="${T.rc||''}" placeholder="0"> $</label></div></div>
 <p class="muted small">Les villes avec des maisons (dans leur groupe) ne s'échangent pas. Une ville hypothéquée reçue coûte 10 % de frais.</p>
 <button class="gold" id="tSend">PROPOSER À ${esc(q.name.toUpperCase())}</button>`:'<p class="muted">Choisis un joueur.</p>'}
 <button class="ghost" id="shClose">Fermer</button></div>`;
 document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{T.to=b.dataset.to;T.give=[];T.get=[];tradeBuilder()});
 document.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{const a=T[c.dataset.k],v=+c.value;if(c.checked)a.push(v);else a.splice(a.indexOf(v),1)});
 const gc=$('#gc'),rc=$('#rc');if(gc)gc.oninput=()=>T.gc=+gc.value||0;if(rc)rc.oninput=()=>T.rc=+rc.value||0;
 const sb=$('#tSend');if(sb)sb.onclick=()=>{room.send({type:'propose',to:T.to,give:{cash:T.gc,props:T.give},get:{cash:T.rc,props:T.get}});ui.trade=null;tradeBuilder()};
 $('#shClose').onclick=$('#shBg').onclick=()=>{ui.trade=null;tradeBuilder()};}

function logView(){if(!ui.log){$('#sheet')._h=null;$('#sheet').innerHTML='';return}
 $('#sheet')._h=null;$('#sheet').innerHTML=`<div class="sheetbg" id="shBg"></div><div class="sheet"><div class="grab"></div><h3>Journal</h3><div class="log">${S.log.slice().reverse().map(l=>`<div>${esc(l)}</div>`).join('')}</div><button class="ghost" id="shClose">Fermer</button></div>`;
 $('#shClose').onclick=$('#shBg').onclick=()=>{ui.log=false;logView()};}
function confirmBox(title,txt,ok,fn){const d=document.createElement('div');d.className='confirm';d.innerHTML=`<div class="sheetbg"></div><div class="mcard center"><h2 class="sm">${esc(title)}</h2><p class="muted">${esc(txt)}</p><div class="btns2"><button class="ghost" data-x>Annuler</button><button class="gold red" data-ok>${esc(ok)}</button></div></div>`;
 document.body.append(d);d.querySelector('[data-x]').onclick=()=>d.remove();d.querySelector('[data-ok]').onclick=()=>{d.remove();fn()};}
let lostShown=false;function renderHost(){const el=$('#hostlost');const lost=S.phase==='play'&&!room.hostAlive();el.hidden=!lost;
 if(lost===lostShown)return;lostShown=lost;
 if(lost){const h=S.players.find(p=>p.id===S.host);el.innerHTML=`L'hôte (${esc(h?.name||'?')}) semble déconnecté. <button id="bTake">Devenir l'hôte</button>`;$('#bTake').onclick=()=>{room.publish(R.apply(room.state,{type:'takeHost',id:ME}))}}}

home();
}
