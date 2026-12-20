// PILE POIL : le plus proche gagne. Un seul téléphone qu'on se passe.
(() => {
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = { get(k, d){ try{ const v = localStorage.getItem(k); return v==null ? d : JSON.parse(v); }catch{ return d; } }, set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{} } };
const PAL = ['#ff4f81','#3d8bff','#2ee6c5','#ffb21f','#a45cff','#ff7a2b','#2fd2ff','#ff5cd1','#6fd84a','#ff5c5c','#5c7cff','#e0a03d'];
const color = n => { let h=0; for (const c of n) h=(h*31+c.charCodeAt(0))>>>0; return PAL[h%PAL.length]; };
const av = (n, cls='') => `<div class="av ${cls}" style="background:${color(n)}">${esc((n[0]||'?').toUpperCase())}</div>`;
const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const fmt = n => (n<0?'−':'') + Math.abs(n).toLocaleString('fr-FR');
const vib = ms => { try{ navigator.vibrate?.(ms); }catch{} };
const wait = ms => new Promise(r => setTimeout(r, ms));
function toast(m){ const t=document.createElement('div'); t.className='toast'; t.textContent=m; document.body.append(t); setTimeout(()=>t.remove(), 2200); }

const TARGET = (w=116) => `<svg width="${w}" height="${w}" viewBox="0 0 120 120"><defs><radialGradient id="tg" cx=".4" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <circle cx="56" cy="64" r="50" fill="#ff4f81"/><circle cx="56" cy="64" r="50" fill="none" stroke="#9c1a3d" stroke-width="3"/>
 <circle cx="56" cy="64" r="38" fill="#fff7e8"/><circle cx="56" cy="64" r="26" fill="#ff4f81"/><circle cx="56" cy="64" r="14" fill="#ffd23d"/>
 <circle cx="56" cy="64" r="50" fill="url(#tg)"/>
 <path d="M56 64 L104 16" stroke="#3a1f0a" stroke-width="5" stroke-linecap="round"/>
 <path d="M96 24 L104 6 L108 20 Z M100 28 L118 22 L106 14 Z" fill="#2ee6c5" stroke="#137a68" stroke-width="2" stroke-linejoin="round"/>
 <path d="M50 70 L60 60" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`;
const FLAG = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ff4f81" stroke="#fff" stroke-width="3"/><circle cx="20" cy="20" r="11" fill="#fff7e8"/><circle cx="20" cy="20" r="5" fill="#ffd23d"/></svg>`;

// ---------- réglages
const qid = q => { let h=2166136261; const t=q[1]; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); };
const IDS = QUESTIONS.map(qid);
let S = { players: ls.get('pp_players', []), n: ls.get('pp_n', 10), mode: ls.get('pp_mode', 'classic'), cats: ls.get('pp_cats', Object.keys(CATS)), seen: ls.get('pp_seen', null) };
if (!S.seen){ const old = ls.get('pp_used', []); S.seen = old.filter(i=>Number.isInteger(i) && i<IDS.length).map(i=>IDS[i]); }
if (ls.get('pp_catsv', 0) < 2){ ['fun','nourri','calc','france','mental'].forEach(k=>{ if(!S.cats.includes(k)) S.cats.push(k); }); ls.set('pp_catsv', 2); }
S.cats = S.cats.filter(k=>CATS[k]);
let SEEN = new Set(S.seen);
const save = () => { S.seen=[...SEEN]; Object.entries({players:S.players, n:S.n, mode:S.mode, cats:S.cats, seen:S.seen}).forEach(([k,v])=>ls.set('pp_'+k, v)); };
let G = null;

function home(){
 const n=S.players.length, avail=QUESTIONS.filter(q=>S.cats.includes(q[0])).length, ok=n>=2 && S.cats.length>0;
 app.innerHTML = `<div class="scr">
  <div class="logo">${TARGET()}<h1>PILE POIL</h1></div><div class="tag">✦ Le plus proche gagne ✦</div>
  <div class="panel"><div class="lbl"><span>Joueurs</span><span>${n}/12</span></div>
   <form class="add" id="f"><input id="nm" maxlength="14" placeholder="Prénom du joueur" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Ajouter">+</button></form>
   <div class="chips">${S.players.map((p,i)=>`<div class="chip">${av(p)}${esc(p)}<button class="x" data-rm="${i}" aria-label="Retirer">✕</button></div>`).join('')}</div>
   ${n<2?'<p class="muted" style="margin:12px 0 0">Ajoute au moins 2 joueurs.</p>':''}
  </div>
  <div class="panel"><div class="lbl"><span>Nombre de questions</span></div>
   <div class="seg">${[5,10,15,20].map(v=>`<button class="${S.n===v?'on':''}" data-n="${v}">${v}</button>`).join('')}</div>
   <div class="lbl" style="margin-top:14px"><span>Règle</span></div>
   <div class="seg two"><button class="${S.mode==='classic'?'on':''}" data-m="classic">Le plus proche<small>au-dessus ou en dessous</small></button><button class="${S.mode==='under'?'on':''}" data-m="under">Sans dépasser<small>trop haut = 0 point</small></button></div>
  </div>
  <div class="panel"><div class="lbl"><span>Thèmes</span><span>${avail} questions</span></div>
   <div class="cats">${Object.entries(CATS).map(([k,v])=>`<button class="${S.cats.includes(k)?'on':''}" data-c="${k}">${v}</button>`).join('')}</div>
  </div>
  <div class="grow"></div>
  <button class="big" id="go" ${ok?'':'disabled'}>C'est parti !</button>
  <button class="ghost" id="rules">Comment on joue ?</button>
  <div class="foot">${QUESTIONS.length} questions · ${IDS.filter(id=>!SEEN.has(id)).length} jamais posées</div>
 </div>`;
 $('#f').onsubmit = e => { e.preventDefault(); const v=$('#nm').value.trim().replace(/\s+/g,' ');
  if (!v) return; if (S.players.length>=12) return toast('12 joueurs maximum.');
  if (S.players.some(p=>p.toLowerCase()===v.toLowerCase())) return toast('Ce prénom est déjà pris.');
  S.players.push(v); save(); home(); setTimeout(()=>$('#nm').focus(), 30); };
 app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ S.players.splice(+b.dataset.rm,1); save(); home(); });
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ S.n=+b.dataset.n; save(); home(); });
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ S.mode=b.dataset.m; save(); home(); });
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ const k=b.dataset.c; S.cats = S.cats.includes(k) ? S.cats.filter(x=>x!==k) : [...S.cats, k]; save(); home(); });
 $('#go').onclick = start; $('#rules').onclick = rules;
}

function pick(n){
 // Jamais deux fois la même question tant qu'une catégorie n'est pas épuisée ; catégories mélangées.
 const by = {};
 S.cats.forEach(c=>by[c]=[]);
 QUESTIONS.forEach((q,i)=>{ if(by[q[0]]) by[q[0]].push(i); });
 const free = {};
 Object.keys(by).forEach(c=>{ let f = by[c].filter(i=>!SEEN.has(IDS[i])); if(!f.length){ by[c].forEach(i=>SEEN.delete(IDS[i])); f = by[c].slice(); } free[c]=shuffle(f); });
 const out=[]; let last=null;
 const total = Object.values(by).reduce((s,a)=>s+a.length,0);
 while(out.length < Math.min(n,total)){
  let cs = Object.keys(free).filter(c=>free[c].length);
  if(!cs.length){ Object.keys(by).forEach(c=>{ by[c].forEach(i=>SEEN.delete(IDS[i])); free[c]=shuffle(by[c].filter(i=>!out.includes(i))); }); out.forEach(i=>SEEN.add(IDS[i])); cs = Object.keys(free).filter(c=>free[c].length); if(!cs.length) break; }
  if(cs.length>1) cs = cs.filter(c=>c!==last);
  const w = cs.map(c=>Math.sqrt(free[c].length)); let r = Math.random()*w.reduce((s,x)=>s+x,0), k=0;
  while(r>w[k] && k<cs.length-1){ r-=w[k]; k++; }
  const c = cs[k], i = free[c].pop(); out.push(i); SEEN.add(IDS[i]); last=c;
 }
 save(); return out;
}
function start(){
 G = { qs: pick(S.n), qi: 0, mode: S.mode, players: S.players.map(name=>({name, score:0, exact:0})) };
 question();
}

// ---------- question
const Q = () => QUESTIONS[G.qs[G.qi]];
function qcard(sm){ const q=Q(); return `<div class="qcard ${sm?'sm':''}"><span class="cat">${esc(CATS[q[0]])}</span><p class="q">${esc(q[1])}</p>${q[3]?`<div class="unit">Réponse en ${esc(q[3])}</div>`:''}</div>`; }
function head(label){ return `<div class="top"><div><div class="qn">${label}</div><div class="dots">${G.qs.map((_,i)=>`<i class="${i<G.qi?'on':i===G.qi?'cur':''}"></i>`).join('')}</div></div><button id="quit">Quitter</button></div>`; }
function bindQuit(){ $('#quit').onclick = () => confirmBox('Quitter la partie ?', 'Les points de cette partie seront perdus.', 'Quitter', home); }
function question(){
 const n=G.players.length; G.answers={}; G.order=[...Array(n).keys()].map(k=>(k+G.qi)%n); G.step=0;
 app.innerHTML = `<div class="scr">${head(`QUESTION ${G.qi+1} / ${G.qs.length}`)}
  ${qcard()}
  <p class="muted center" style="margin:20px 0 0">Lisez la question à voix haute. Ensuite, chacun tape sa réponse en secret.</p>
  <div class="grow logo" style="display:flex;align-items:center;justify-content:center">${TARGET(150)}</div>
  <button class="big" id="go">Aux réponses !</button></div>`;
 bindQuit(); $('#go').onclick = passTo;
}
function passTo(){
 const p = G.players[G.order[G.step]];
 app.innerHTML = `<div class="scr">${head(`QUESTION ${G.qi+1} / ${G.qs.length}`)}
  <div class="pass"><div class="kick">Passe le téléphone à</div>${av(p.name,'lg')}<div class="who">${esc(p.name)}</div>
  <p class="muted">${G.step+1} / ${G.players.length} · les autres, on ne regarde pas !</p></div>
  <button class="big pink" id="me">C'est moi !</button></div>`;
 bindQuit(); $('#me').onclick = entry;
}
function entry(){
 const p = G.players[G.order[G.step]], q = Q(); let v = '', neg = false;
 app.innerHTML = `<div class="scr">
  <div class="top"><div class="qn">${esc(p.name.toUpperCase())}</div><button id="back">Retour</button></div>
  ${qcard(true)}
  <div class="disp"><b id="val" class="ph">?</b><span>${esc(q[3]||'')}</span></div>
  <div class="pad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button class="fn" data-d="neg">+/−</button><button data-d="0">0</button><button class="fn" data-d="del">⌫</button></div>
  <button class="big" id="ok" disabled>Valider</button></div>`;
 const draw = () => { const e=$('#val'); if (!v){ e.textContent = neg ? '−' : '?'; e.classList.add('ph'); } else { e.textContent = fmt((neg?-1:1)*+v); e.classList.remove('ph'); } $('#ok').disabled = !v; };
 app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ const d=b.dataset.d; vib(8);
  if (d==='del') v=v.slice(0,-1); else if (d==='neg') neg=!neg; else if (v.length<10) v = (v==='0' ? '' : v) + d;
  draw(); });
 $('#back').onclick = passTo;
 $('#ok').onclick = () => { G.answers[G.order[G.step]] = (neg?-1:1)*+v; G.step++; vib(20);
  if (G.step < G.players.length) passTo(); else reveal(); };
}

// ---------- révélation
function score(){
 const real = Q()[2], R = G.players.map((p,i)=>({i, g:G.answers[i], d:Math.abs(G.answers[i]-real), over: G.mode==='under' && G.answers[i]>real}));
 const valid = R.filter(r=>!r.over).sort((a,b)=>a.d-b.d);
 let rank=0, prev=null; valid.forEach((r,k)=>{ if (r.d!==prev){ rank=k+1; prev=r.d; } r.rank=rank; r.pts = rank<=3 ? 4-rank : 0; if (r.d===0) r.pts += 2; });
 R.filter(r=>r.over).forEach(r=>{ r.rank=99; r.pts=0; });
 R.forEach(r=>{ G.players[r.i].score += r.pts; if (r.d===0 && !r.over) G.players[r.i].exact++; });
 return R;
}
async function reveal(){
 const q = Q(), real = q[2], R = score();
 const vals = [real, ...R.map(r=>r.g)]; let lo=Math.min(...vals), hi=Math.max(...vals); if (lo===hi){ lo-=1; hi+=1; }
 const pad=(hi-lo)*.06; lo-=pad; hi+=pad; const X = v => (v-lo)/(hi-lo)*100;
 const worst = R.slice().sort((a,b)=>(b.over-a.over)||(b.d-a.d)); // du plus loin au plus proche
 // empilement des pions proches
 const placed=[]; const lvl={}; worst.slice().sort((a,b)=>a.g-b.g).forEach(r=>{ let L=0; while (placed.some(o=>o.L===L && Math.abs(X(o.g)-X(r.g))<9)) L++; placed.push({g:r.g,L}); lvl[r.i]=L; });
 app.innerHTML = `<div class="scr">${head(`QUESTION ${G.qi+1} / ${G.qs.length}`)}
  ${qcard(true)}
  <div class="track">
   <div class="line"></div>
   <div class="tick l" style="left:0">${fmt(Math.round(lo+pad))}</div><div class="tick r" style="left:100%">${fmt(Math.round(hi-pad))}</div>
   ${R.map(r=>`<div class="pin ${r.over?'out':''}" id="pin${r.i}" style="left:${X(r.g)}%;--h:${10+lvl[r.i]*40}px">${av(G.players[r.i].name)}</div>`).join('')}
   <div class="flag" id="flag" style="left:${X(real)}%">${FLAG}</div>
  </div>
  <div class="answer" id="ans" style="visibility:hidden"><small>LA BONNE RÉPONSE</small><b id="num">0</b><span>${esc(q[3]||'')}</span></div>
  ${q[4]?`<div class="fact" id="fact" style="display:none">💡 ${esc(q[4])}</div>`:''}
  <div class="res">${R.slice().sort((a,b)=>a.rank-b.rank||a.d-b.d).map(r=>{ const p=G.players[r.i];
   return `<div class="rr ${r.over?'out':''}" id="rr${r.i}">${av(p.name)}<div class="nm">${esc(p.name)}<small>${r.over?'Trop haut !':r.d===0?'Pile poil !':'à '+fmt(r.d)+' près'}</small></div><span class="g">${fmt(r.g)}</span><span class="pt ${r.pts>=3?'p3':r.pts===2?'p2':r.pts===1?'p1':''}">${r.pts?'+'+r.pts:'0'}</span></div>`; }).join('')}</div>
  <div class="grow"></div>
  <button class="big" id="nx" style="visibility:hidden">${G.qi+1<G.qs.length?'Question suivante':'Voir le classement'}</button></div>`;
 bindQuit();
 let fast=false; app.onclick = () => { fast=true; };
 for (const r of worst.slice().sort((a,b)=>(a.g>b.g)-(a.g<b.g))){ $('#pin'+r.i)?.classList.add('on'); await wait(fast?40:280); }
 await wait(fast?100:600);
 // compte à rebours vers la vraie réponse
 $('#ans').style.visibility='visible'; const el=$('#num'), t0=performance.now(), dur=fast?300:1300;
 await new Promise(res=>{ const step=t=>{ const k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3); el.textContent=fmt(Math.round(real*e)); if (k<1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
 $('#flag').classList.add('on'); vib([30,40,30]);
 if ($('#fact')) $('#fact').style.display='';
 await wait(fast?60:400);
 for (const r of worst){ $('#rr'+r.i)?.classList.add('on'); await wait(fast?40:260); }
 if (R.some(r=>r.d===0 && !r.over)) confetti();
 app.onclick = null; $('#nx').style.visibility='visible';
 $('#nx').onclick = () => { G.qi++; if (G.qi<G.qs.length) question(); else end(); };
}

// ---------- fin
function end(){
 const P = G.players.slice().sort((a,b)=>b.score-a.score||b.exact-a.exact);
 const top = [P[1],P[0],P[2]];
 app.innerHTML = `<div class="scr">
  <div class="kick center" style="margin-top:14px">FIN DE LA PARTIE</div><div class="win">${esc(P[0].name)} gagne !</div>
  <div class="podium">${top.map((p,k)=>p?`<div class="pod g${[2,1,3][k]}">${av(p.name)}<div class="nm">${esc(p.name)}</div><div class="sc">${p.score} pts</div><div class="blk">${[2,1,3][k]}</div></div>`:'<div class="pod"></div>').join('')}</div>
  <div class="res rank">${P.map((p,i)=>`<div class="rr">${av(p.name)}<div class="nm">${i+1}. ${esc(p.name)}${p.exact?`<small>${p.exact} réponse${p.exact>1?'s':''} pile poil</small>`:''}</div><span class="pt p3">${p.score}</span></div>`).join('')}</div>
  <div class="grow"></div>
  <button class="big" id="again">Rejouer</button><button class="ghost" id="menu">Changer les réglages</button></div>`;
 $('#again').onclick = start; $('#menu').onclick = home; confetti(); vib([40,80,40,80,140]);
}

// ---------- confettis
function confetti(){ const c=document.createElement('canvas'); c.className='boom'; const d=devicePixelRatio||1; c.width=innerWidth*d; c.height=innerHeight*d; c.style.width='100%'; c.style.height='100%'; document.body.append(c);
 const x=c.getContext('2d'), cols=['#ffd23d','#ff4f81','#2ee6c5','#fff','#ff8a2b','#a45cff'];
 const P=[...Array(140)].map(()=>({x:c.width/2+(Math.random()-.5)*c.width*.3, y:c.height*.35, vx:(Math.random()-.5)*16*d, vy:(-Math.random()*16-6)*d, s:(5+Math.random()*7)*d, r:Math.random()*6, vr:(Math.random()-.5)*.4, c:cols[Math.floor(Math.random()*cols.length)]}));
 const t0=performance.now(); const f=t=>{ x.clearRect(0,0,c.width,c.height); P.forEach(p=>{ p.vy+=.45*d; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); x.restore(); });
  if (t-t0<2600) requestAnimationFrame(f); else c.remove(); }; requestAnimationFrame(f); }

// ---------- fenêtres
function sheet(html, bind){ document.querySelector('.sheet')?.remove(); const d=document.createElement('div'); d.className='sheet'; d.innerHTML=`<div class="box">${html}</div>`;
 d.onclick = e => { if (e.target===d || e.target.closest('[data-close]')) d.remove(); }; document.body.append(d); bind?.(d); }
function confirmBox(t, txt, ok, fn){ sheet(`<h3>${esc(t)}</h3><p>${esc(txt)}</p><div class="row2"><button class="ghost" data-close>Annuler</button><button class="ghost" id="cOk" style="background:#ff4f81;border:0">${esc(ok)}</button></div>`,
 b => b.querySelector('#cOk').onclick = () => { b.remove(); fn(); }); }
function rules(){ sheet(`<h3>Comment on joue ?</h3><ul>
 <li>Une question s'affiche : la réponse est toujours un <b>nombre</b> (« Combien pèse une baleine bleue ? »).</li>
 <li>Le téléphone passe de main en main : chacun tape sa réponse <b>en secret</b>.</li>
 <li>Les réponses apparaissent sur la règle, puis la vraie réponse tombe !</li>
 <li>Le plus proche gagne <b>3 points</b>, le 2ᵉ <b>2 points</b>, le 3ᵉ <b>1 point</b>. Réponse exacte : <b>+2 bonus</b>.</li>
 <li>Règle « Sans dépasser » : une réponse plus haute que la vraie ne rapporte rien.</li>
 </ul><button class="ghost" data-close>Compris</button>`); }

window.__pp = { get G(){ return G; }, S };
home();
})();
