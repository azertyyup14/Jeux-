// INTRUS : jeu d'ambiance à un seul téléphone qu'on se passe.
(() => {
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = { get(k, d){ try{ const v = localStorage.getItem(k); return v==null ? d : JSON.parse(v); }catch{ return d; } }, set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{} } };
const PAL = ['#ff3d6e','#3d8bff','#3df5c4','#ffd23d','#a45cff','#ff8a3d','#2fd2ff','#ff5cd1','#7ee05a','#ff6b5c','#5c7cff','#e0a03d'];
const color = name => { let h=0; for (const c of name) h = (h*31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const av = (name, cls='') => `<div class="av ${cls}" style="background:${color(name)}">${esc((name[0]||'?').toUpperCase())}</div>`;
const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^(le|la|les|l|un|une|des|du|de) /,'').replace(/s$/,'');
const vib = ms => { try{ navigator.vibrate?.(ms); }catch{} };
function toast(m){ const t=document.createElement('div'); t.className='toast'; t.textContent=m; document.body.append(t); setTimeout(()=>t.remove(), 2200); }

const MASK = `<svg class="mask" viewBox="0 0 120 120"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8db0"/><stop offset="1" stop-color="#e0245a"/></linearGradient><linearGradient id="sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2470"/><stop offset="1" stop-color="#0d0622"/></linearGradient></defs><path d="M33 50 C31 30 36 15 48 14 C54 13.5 57 19 60 19 C63 19 66 13.5 72 14 C84 15 89 30 87 50 Z" fill="url(#sg)"/><path d="M32.5 40 Q60 46 87.5 40 L87 50 Q60 55 33 50 Z" fill="#14092e"/><path d="M6 54 C14 44 34 47 60 48 C86 47 106 44 114 54 C104 60 84 58 60 58 C36 58 16 60 6 54 Z" fill="url(#sg)"/><path d="M44 22 C40 28 39 34 39 40" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M22 68 H56 C56 82 50 88 40 88 C29 88 22 80 22 68 Z" fill="url(#sl)" stroke="#ff8db0" stroke-width="4" stroke-linejoin="round"/><path d="M64 68 H98 C98 80 91 88 80 88 C70 88 64 82 64 68 Z" fill="url(#sl)" stroke="#ff8db0" stroke-width="4" stroke-linejoin="round"/><path d="M56 71 Q60 67 64 71" stroke="#ff8db0" stroke-width="4" fill="none"/><path d="M28 74 L36 74 M70 74 L78 74" stroke="#fff" stroke-opacity=".7" stroke-width="3.5" stroke-linecap="round"/><path d="M50 102 Q62 106 72 98" stroke="#ff8db0" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
const ICON = {
 civ:`<div class="ic" style="background:#3d8bff33"><svg width="26" height="26" viewBox="0 0 24 24" fill="#9cc4ff"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z"/></svg></div>`,
 imp:`<div class="ic" style="background:#ff3d6e33">${MASK.replace('class="mask"','width="32" height="32"')}</div>`,
 gh:`<div class="ic" style="background:#e9e4ff22"><svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M12 2a8 8 0 0 0-8 8v12l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V10a8 8 0 0 0-8-8z"/><circle cx="9" cy="10" r="1.6" fill="#14092e"/><circle cx="15" cy="10" r="1.6" fill="#14092e"/></svg></div>`
};
const ROLE = { civil:{n:'Civil', c:'civ'}, intrus:{n:'Intrus', c:'imp'}, fantome:{n:'Fantôme', c:'gh'} };

// ---------- réglages
let S = { players: ls.get('in_players', []), nImp: ls.get('in_imp', 1), nGh: ls.get('in_gh', 0), scores: ls.get('in_scores', {}), used: ls.get('in_used', []) };
const save = () => { ls.set('in_players', S.players); ls.set('in_imp', S.nImp); ls.set('in_gh', S.nGh); ls.set('in_scores', S.scores); ls.set('in_used', S.used); };
const maxBad = n => Math.max(1, Math.floor((n-1)/2));
function clampRoles(){ const n=S.players.length, m=maxBad(n); S.nImp=Math.max(1, Math.min(S.nImp, m)); S.nGh=Math.max(0, Math.min(S.nGh, m-S.nImp)); }
function suggest(){ const n=S.players.length; S.nImp = n<7?1:n<11?2:3; S.nGh = n>=5?1:0; clampRoles(); }

let G = null; // partie en cours

function home(){
 clampRoles(); const n=S.players.length, ok=n>=3;
 app.innerHTML = `<div class="scr">
  <div class="logo">${MASK}INTRUS</div><div class="tag">Qui n'a pas le même mot que les autres ?</div>
  <div class="panel"><div class="lbl"><span>Joueurs</span><span>${n}/20</span></div>
   <form class="add" id="f"><input id="nm" maxlength="14" placeholder="Prénom du joueur" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Ajouter">+</button></form>
   <div class="chips">${S.players.map((p,i)=>`<div class="chip">${av(p)}${esc(p)}<button class="x" data-rm="${i}" aria-label="Retirer">✕</button></div>`).join('')}</div>
   ${n<3?`<p class="muted" style="margin:12px 0 0">Ajoute au moins 3 joueurs.</p>`:''}
  </div>
  <div class="panel"><div class="lbl"><span>Rôles</span><span>${ok?`${n-S.nImp-S.nGh} civils`:''}</span></div><div class="roles">
   <div class="rl">${ICON.imp}<div class="tx"><b>Intrus</b><small>Ont un mot proche, sans le savoir</small></div><div class="step"><button data-st="imp,-1">−</button><span>${S.nImp}</span><button data-st="imp,1">+</button></div></div>
   <div class="rl">${ICON.gh}<div class="tx"><b>Fantôme</b><small>N'a aucun mot, doit bluffer</small></div><div class="step"><button data-st="gh,-1">−</button><span>${S.nGh}</span><button data-st="gh,1">+</button></div></div>
  </div></div>
  <div class="grow"></div>
  <button class="big" id="go" ${ok?'':'disabled'}>Lancer la partie</button>
  <div class="row2" style="margin-top:10px"><button class="ghost" id="rules">Règles</button><button class="ghost" id="sc">Scores</button></div>
  <div class="foot">${PAIRS.length} paires de mots · ${PAIRS.length - S.used.length} jamais jouées</div>
 </div>`;
 $('#f').onsubmit = e => { e.preventDefault(); const v=$('#nm').value.trim().replace(/\s+/g,' ');
  if (!v) return; if (S.players.length>=20) return toast('20 joueurs maximum.');
  if (S.players.some(p=>p.toLowerCase()===v.toLowerCase())) return toast('Ce prénom est déjà pris.');
  S.players.push(v); suggest(); save(); home(); setTimeout(()=>$('#nm').focus(), 30); };
 app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ S.players.splice(+b.dataset.rm,1); suggest(); save(); home(); });
 app.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ const [k,d]=b.dataset.st.split(','); const m=maxBad(n);
  if (k==='imp') S.nImp=Math.max(1,Math.min(m-S.nGh, S.nImp+ +d)); else S.nGh=Math.max(0,Math.min(m-S.nImp, S.nGh+ +d));
  save(); home(); });
 $('#go').onclick = start; $('#rules').onclick = rules; $('#sc').onclick = scores;
}

function pickPair(){
 let free = PAIRS.map((_,i)=>i).filter(i=>!S.used.includes(i));
 if (!free.length){ S.used=[]; free=PAIRS.map((_,i)=>i); }
 const i = free[Math.floor(Math.random()*free.length)]; S.used.push(i); save();
 const p = PAIRS[i].slice(); if (Math.random()<.5) p.reverse(); return p;
}
function start(){
 const n=S.players.length; clampRoles();
 const [civ, imp] = pickPair();
 const roles = shuffle([...Array(S.nImp).fill('intrus'), ...Array(S.nGh).fill('fantome'), ...Array(n-S.nImp-S.nGh).fill('civil')]);
 G = { civ, imp, round:1, deal:0, players: S.players.map((name,i)=>({name, role:roles[i], word: roles[i]==='civil'?civ: roles[i]==='intrus'?imp: null, alive:true})) };
 // le premier à parler n'est jamais le Fantôme
 const cand = G.players.map((p,i)=>i).filter(i=>G.players[i].role!=='fantome');
 G.first = cand[Math.floor(Math.random()*cand.length)];
 passTo();
}

// ---------- distribution des mots
function passTo(again){
 const p = G.players[G.deal];
 app.innerHTML = `<div class="scr">
  ${again?'':`<div class="prog">${G.players.map((_,i)=>`<i class="${i<=G.deal?'on':''}"></i>`).join('')}</div>`}
  <div class="pass"><div class="kick">Passe le téléphone à</div>${av(p.name,'lg')}<div class="who">${esc(p.name)}</div>
  <p class="muted">Les autres, ne regardez pas l'écran !</p></div>
  <button class="big mint" id="me">C'est moi, voir mon mot</button>
  ${again?'<button class="ghost" id="back">Retour</button>':''}
 </div>`;
 $('#me').onclick = () => card(again);
 if (again) $('#back').onclick = discuss;
}
function card(again){
 const p = G.players[G.deal], gh = p.role==='fantome';
 app.innerHTML = `<div class="scr"><div class="pass">
  <div class="kick">${esc(p.name)}</div>
  <div class="flip" id="fl"><div class="fin">
   <div class="face back">${MASK}<small>TOUCHE POUR RETOURNER</small></div>
   <div class="face front ${gh?'ghostc':''}">${gh
    ? `<div class="k">TU ES LE</div><div class="w">FANTÔME</div><p>Tu n'as pas de mot. Écoute les autres et fais semblant de le connaître !</p>`
    : `${ICON.civ.replace('class="ic"','class="ic" style="background:#3d8bff1f;margin-bottom:8px"')}<div class="k">TON MOT</div><div class="w">${esc(p.word)}</div><p>Retiens-le bien. Tu ne sais pas si tu es civil ou intrus…</p>`}</div>
  </div></div></div>
  <button class="big" id="ok" style="visibility:hidden">J'ai retenu, cacher</button></div>`;
 const fl=$('#fl'); fl.onclick=()=>{ fl.classList.add('on'); vib(20); setTimeout(()=>$('#ok').style.visibility='visible', 450); };
 $('#ok').onclick = () => { if (again) return discuss(); G.deal++; if (G.deal < G.players.length) passTo(); else discuss(); };
}

// ---------- discussion
function speakOrder(){
 // ordre tiré au hasard à chaque tour (gardé tant que le tour dure)
 G.orders = G.orders || {};
 if (!G.orders[G.round]) {
  const o = G.players.map((p,i)=>i).filter(i=>G.players[i].alive);
  for (let i=o.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [o[i],o[j]]=[o[j],o[i]]; }
  // le Fantôme ne commence jamais au premier tour
  if (G.round===1 && o.length>1 && G.players[o[0]].role==='fantome'){ const k=o.findIndex(i=>G.players[i].role!=='fantome'); if (k>0) [o[0],o[k]]=[o[k],o[0]]; }
  G.orders[G.round] = o;
 }
 return G.orders[G.round].filter(i=>G.players[i].alive);
}
function discuss(){
 const o = speakOrder();
 app.innerHTML = `<div class="scr">
  <div class="top"><span class="round">TOUR ${G.round}</span><button id="quit">Quitter</button></div>
  <h2>Décrivez votre mot</h2>
  <p class="sub">Chacun son tour, dites <b>un mot ou une courte phrase</b> qui décrit votre mot, sans le dire. Trop précis, l'intrus devine ; trop vague, on vous soupçonne !</p>
  <div class="order">${o.map((i,k)=>`<div class="op ${k===0?'first':''}"><span class="n">${k+1}</span>${av(G.players[i].name)}${esc(G.players[i].name)}${k===0?' <span class="muted" style="margin-left:auto;font-size:12px">commence</span>':''}</div>`).join('')}</div>
  <div class="grow"></div>
  <button class="big" id="vote">Passer au vote</button>
  <button class="ghost" id="see">Quelqu'un a oublié son mot</button>
 </div>`;
 $('#vote').onclick = vote; $('#see').onclick = forgot;
 $('#quit').onclick = () => confirmBox('Quitter la partie ?', 'La partie en cours sera perdue.', 'Quitter', home);
}
function forgot(){
 sheet(`<h3>Qui veut revoir son mot ?</h3><div class="grid">${G.players.map((p,i)=>p.alive?`<button class="vp" data-i="${i}">${av(p.name)}${esc(p.name)}</button>`:'').join('')}</div><button class="ghost" data-close>Annuler</button>`,
  box => box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ closeSheet(); G.deal=+b.dataset.i; passTo(true); }));
}

// ---------- vote
function vote(){
 let sel=null;
 const draw = () => {
  app.innerHTML = `<div class="scr">
   <div class="top"><span class="round">TOUR ${G.round} · VOTE</span><button id="back">Retour</button></div>
   <h2>Qui est l'intrus&nbsp;?</h2><p class="sub">Comptez jusqu'à 3 et pointez tous du doigt en même temps. Touchez le joueur qui a le plus de voix. En cas d'égalité, les joueurs à égalité reparlent puis on revote.</p>
   <div class="grid">${G.players.map((p,i)=>`<button class="vp ${p.alive?'':'dead'} ${sel===i?'sel':''}" data-i="${i}">${av(p.name)}${esc(p.name)}${p.alive?'':`<em>${ROLE[p.role].n}</em>`}</button>`).join('')}</div>
   <div class="grow"></div>
   <button class="big" id="out" ${sel==null?'disabled':''}>${sel==null?'Choisis un joueur':'Éliminer '+esc(G.players[sel].name)}</button></div>`;
  app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ sel=+b.dataset.i; vib(10); draw(); });
  $('#back').onclick = discuss;
  $('#out').onclick = () => eliminate(sel);
 };
 draw();
}
function eliminate(i){
 const p = G.players[i]; p.alive=false; vib([30,60,30]);
 const r = ROLE[p.role];
 app.innerHTML = `<div class="scr"><div class="reveal">
  ${av(p.name,'lg')}<div class="who" style="font:30px/1.1 T">${esc(p.name)}</div><div class="muted">était…</div>
  <div class="c-${r.c}"><span class="stamp">${r.n.toUpperCase()}</span></div>
  ${p.role==='fantome' ? `<p class="muted">Dernière chance pour le Fantôme : s'il devine le mot des civils, il gagne la partie !</p>
   <form class="guess" id="gf"><input id="gw" placeholder="Le mot des civils" autocomplete="off" autocapitalize="off"><button class="big mint" type="submit">Valider</button></form>`
  : `<p class="muted">${p.role==='civil'?'Aïe, un innocent est éliminé…':'Bien joué, un intrus démasqué !'}</p>`}
 </div>${p.role==='fantome'?'':'<button class="big" id="nx">Continuer</button>'}</div>`;
 if (p.role==='fantome'){ $('#gf').onsubmit = e => { e.preventDefault(); const g=$('#gw').value; if (!g.trim()) return;
   if (norm(g)===norm(G.civ)) return end('fantome', p);
   toast('Raté ! Ce n\'était pas ça.'); after(); }; }
 else $('#nx').onclick = after;
}
function after(){
 const alive=G.players.filter(p=>p.alive), civ=alive.filter(p=>p.role==='civil').length, bad=alive.length-civ;
 if (bad===0) return end('civil');
 if (civ<=1) return end('intrus');
 G.round++; discuss();
}

// ---------- fin
function end(team, guesser){
 const P = {civil:2, intrus:10, fantome:6};
 G.players.forEach(p=>{ p.pts = 0;
  if (team==='civil' && p.role==='civil') p.pts=P.civil;
  if (team==='intrus' && p.role!=='civil') p.pts = p.role==='intrus' ? P.intrus : (p.alive ? P.fantome : 0);
  if (team==='fantome' && p===guesser) p.pts=P.fantome;
  S.scores[p.name] = (S.scores[p.name]||0) + p.pts; });
 save(); vib([40,80,40,80,120]);
 const title = team==='civil' ? ['Les civils gagnent','c-civ'] : team==='intrus' ? ['Les intrus gagnent','c-imp'] : [`${guesser.name} a deviné le mot`,'c-gh'];
 app.innerHTML = `<div class="scr">
  <div class="kick center" style="margin-top:20px">FIN DE LA PARTIE</div><div class="win ${title[1]}">${esc(title[0])}</div>
  <div class="words"><div class="wd"><small class="c-civ">MOT DES CIVILS</small><b>${esc(G.civ)}</b></div><div class="wd"><small class="c-imp">MOT DES INTRUS</small><b>${esc(G.imp)}</b></div></div>
  <div class="res">${G.players.map(p=>`<div class="rp ${p.alive?'':'out'}">${av(p.name)}<span class="nm">${esc(p.name)}</span><span class="tagr t-${ROLE[p.role].c}">${ROLE[p.role].n.toUpperCase()}</span><span class="pts">${p.pts?'+'+p.pts:''}</span></div>`).join('')}</div>
  <div class="grow"></div>
  <button class="big mint" id="again">Rejouer (nouveau mot)</button>
  <div class="row2" style="margin-top:10px"><button class="ghost" id="sc">Scores</button><button class="ghost" id="menu">Joueurs</button></div>
 </div>`;
 $('#again').onclick=start; $('#sc').onclick=scores; $('#menu').onclick=home;
}

// ---------- fenêtres
function sheet(html, bind){ closeSheet(); const d=document.createElement('div'); d.className='sheet'; d.innerHTML=`<div class="box">${html}</div>`;
 d.onclick = e => { if (e.target===d || e.target.closest('[data-close]')) closeSheet(); }; document.body.append(d); bind?.(d); }
function closeSheet(){ document.querySelector('.sheet')?.remove(); }
function confirmBox(t, txt, ok, fn){ sheet(`<h3>${esc(t)}</h3><p>${esc(txt)}</p><div class="row2"><button class="ghost" data-close>Annuler</button><button class="ghost" id="cOk" style="background:#ff3d6e;border:0">${esc(ok)}</button></div>`,
 b => b.querySelector('#cOk').onclick = () => { closeSheet(); fn(); }); }
function scores(){ const e=Object.entries(S.scores).sort((a,b)=>b[1]-a[1]);
 sheet(`<h3>Scores</h3>${e.length?`<div class="res">${e.map(([n,v],i)=>`<div class="rp">${av(n)}<span class="nm">${i===0?'👑 ':''}${esc(n)}</span><span class="pts">${v}</span></div>`).join('')}</div>`:'<p>Pas encore de partie jouée.</p>'}
  <p style="font-size:13px">Civils gagnants : +2 · Intrus gagnants : +10 · Fantôme : +6</p>
  <div class="row2"><button class="ghost" id="rz">Remettre à zéro</button><button class="ghost" data-close>Fermer</button></div>`,
  b => b.querySelector('#rz').onclick = () => confirmBox('Remettre les scores à zéro ?', 'Tous les points seront effacés.', 'Effacer', () => { S.scores={}; save(); toast('Scores effacés'); }));
}
function rules(){ sheet(`<h3>Règles</h3>
 <ul>
  <li>Chaque joueur découvre son mot en secret. Presque tout le monde a le <b>même mot</b> : ce sont les <b>civils</b>.</li>
  <li>Les <b>intrus</b> ont un mot proche (ex. <i>Café</i> au lieu de <i>Thé</i>) et <b>ne savent pas</b> qu'ils sont intrus.</li>
  <li>Le <b>Fantôme</b> n'a aucun mot : il le sait et doit bluffer.</li>
  <li>À tour de rôle, chacun dit un mot ou une phrase sur son mot. Puis tout le monde vote pour éliminer un joueur, dont le rôle est révélé.</li>
  <li>Si le Fantôme est éliminé, il peut deviner le mot des civils : s'il trouve, il gagne.</li>
  <li><b>Les civils gagnent</b> quand tous les intrus et fantômes sont éliminés. <b>Les intrus gagnent</b> s'il ne reste plus qu'un civil.</li>
 </ul><button class="ghost" data-close>Compris</button>`); }

window.__intrus = { get G(){ return G; }, S };
home();
})();
