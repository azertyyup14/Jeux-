(()=>{
'use strict';
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS=window.CATS;
const Q={};CATS.forEach(c=>{Q[c.k]=window.QTEXT[c.k].trim().split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(x=>x.length===2&&x[0]&&x[1])});
const PCOL=['#e11d48','#2563eb','#16a34a','#f59e0b','#9333ea','#0891b2'];
const LS={get(k,d){try{const v=localStorage.getItem('qr-'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('qr-'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('qr-'+k)}catch(e){}}};

/* ---------- icônes ---------- */
const rad=d=>d*Math.PI/180;
let gid=0;
function gem(c,d,sz){const id='g'+(++gid);return `<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><path d="M22 34L36 16H64L78 34L50 88Z" fill="url(#${id})" stroke="#fff" stroke-opacity=".9" stroke-width="3" stroke-linejoin="round"/><path d="M22 34H78M36 16L43 34L50 88L57 34L64 16M43 34L50 16L57 34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linejoin="round"/></svg>`}
function pieP(gems,r,cx,cy,empty){let o='';for(let k=0;k<6;k++){const a0=rad(k*60-120+2),a1=rad(k*60-60-2);const x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);o+=`<path d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z" fill="${gems[k]?CATS[k].c:(empty||'#2a2250')}"/>`}return o}
const pie=(gems,sz)=>`<svg viewBox="-30 -30 60 60" width="${sz}" height="${sz}"><circle r="29" fill="#fff8e6"/>${pieP(gems,26,0,0)}</svg>`;
const SWORD='M4 4L15 15M12 17L17 12M16 16L20 20M20 4L9 15M7 12L12 17M8 16L4 20';
const ICP={
 geo:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3.5 3 3.5 15 0 18M12 3c-3.5 3-3.5 15 0 18',
 div:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z',
 hist:'M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9',
 art:'M12 3a9 9 0 0 0 0 18c1.6 0 2.2-1.1 1.6-2.2s0-2.3 1.6-2.3H18a3 3 0 0 0 3-3C21 7.4 17 3 12 3zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01',
 sci:'M5 19C5 10 11 5 20 5c0 9-5 14-14 14M5 19l8-8',
 sport:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M5.6 5.6c3 3.2 3 9.6 0 12.8M18.4 5.6c-3 3.2-3 9.6 0 12.8'
};
const ic2=(d,sz)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><path d="${d}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const ic=(k,sz,col)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><path d="${ICP[k]}" fill="none" stroke="${col||'#fff'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CROWN=`<path d="M-46 22L-56-26L-26 -2L0-40L26-2L56-26L46 22Z" fill="url(#gold)" stroke="#7a5400" stroke-width="4" stroke-linejoin="round"/><rect x="-48" y="24" width="96" height="14" rx="5" fill="url(#gold)" stroke="#7a5400" stroke-width="4"/><circle cx="0" cy="6" r="7" fill="#ff3b6b"/><circle cx="-26" cy="12" r="5" fill="#2f7bff"/><circle cx="26" cy="12" r="5" fill="#22c55e"/><circle cx="0" cy="-42" r="6" fill="#fff3c4" stroke="#7a5400" stroke-width="3"/><circle cx="-56" cy="-28" r="5" fill="#fff3c4" stroke="#7a5400" stroke-width="3"/><circle cx="56" cy="-28" r="5" fill="#fff3c4" stroke="#7a5400" stroke-width="3"/>`;
const LOGO=`<svg viewBox="-130 -110 260 220"><defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffd66b"/><stop offset="1" stop-color="#b88412"/></linearGradient></defs><circle cx="0" cy="34" r="74" fill="url(#gold)"/><circle cx="0" cy="34" r="66" fill="#fff8e6"/>${pieP([1,1,1,1,1,1],60,0,34)}<g transform="translate(0 -48) scale(1.05)">${CROWN}</g></svg>`;

/* ---------- plateau ---------- */
const N=36, STEP=360/N, RO=486, RI=372, RM=429, HUB=122, NSP=4;
const SP0=364, SPL=(SP0-(HUB+6))/NSP;
const nodes={};
const pol=(r,a)=>[500+r*Math.cos(rad(a)),500+r*Math.sin(rad(a))];
for(let j=0;j<N;j++){const k=Math.floor(j/6),m=j%6;let t,cat;if(m===0){t=k%2?'again':'duel';cat=-1}else{t='cat';cat=(k+m)%6}
 const [x,y]=pol(RM,j*STEP-90);nodes['r'+j]={id:'r'+j,t,cat,x,y,adj:['r'+((j+1)%N),'r'+((j+N-1)%N)]}}
for(let k=0;k<6;k++)for(let i=1;i<=NSP;i++){const [x,y]=pol(SP0-SPL*(i-.5),k*60-90);nodes[`s${k}_${i}`]={id:`s${k}_${i}`,t:'cat',cat:(k+i)%6,x,y,adj:[]}}
nodes.h={id:'h',t:'hub',cat:-1,x:500,y:500,adj:[]};
for(let k=0;k<6;k++){const hq='r'+(6*k);nodes[hq].adj.push(`s${k}_1`);for(let i=1;i<=NSP;i++){const n=nodes[`s${k}_${i}`];n.adj.push(i===1?hq:`s${k}_${i-1}`);n.adj.push(i===NSP?'h':`s${k}_${i+1}`)}nodes.h.adj.push(`s${k}_${NSP}`)}
const icoTile=(k,x,y,sc)=>`<g transform="translate(${x-12*sc} ${y-12*sc}) scale(${sc})" pointer-events="none"><path d="${ICP[k]}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 .8)"/><path d="${ICP[k]}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
function boardSVG(){
 let s=`<defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffd66b"/><stop offset="1" stop-color="#b88412"/></linearGradient>
 <radialGradient id="velvet" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#3b2b8f"/><stop offset="1" stop-color="#17114c"/></radialGradient>
 <linearGradient id="table" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#241a5e"/><stop offset="1" stop-color="#120d3a"/></linearGradient>
 <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#eadcb8"/></linearGradient>
 <linearGradient id="duelg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d6d"/><stop offset="1" stop-color="#7a0b2a"/></linearGradient>
 ${CATS.map((c,i)=>`<radialGradient id="c${i}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="${c.c}"/><stop offset="1" stop-color="${c.d}"/></radialGradient>`).join('')}
 <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".55"/></filter>
 <filter id="ts" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".45"/></filter></defs>`;
 // le plateau carré, comme un vrai jeu de société
 s+=`<rect x="6" y="20" width="988" height="976" rx="46" fill="#5c3d00"/><rect x="6" y="4" width="988" height="978" rx="46" fill="url(#gold)"/><rect x="16" y="14" width="968" height="958" rx="38" fill="url(#table)"/>`;
 [[60,60],[940,60],[60,940],[940,940]].forEach(([x,y],i)=>{s+=`<g transform="translate(${x} ${y}) scale(.5)" opacity=".9">${CROWN}</g>`});
 s+=`<circle cx="500" cy="500" r="${RO+8}" fill="#0c0828" filter="url(#sh)"/><circle cx="500" cy="500" r="${RI-6}" fill="url(#velvet)"/>`;
 s+=`<circle cx="500" cy="500" r="${RI-22}" fill="none" stroke="#ffd66b" stroke-opacity=".25" stroke-width="2" stroke-dasharray="3 9"/>`;
 // anneau : cases séparées et bordées
 for(let j=0;j<N;j++){const n=nodes['r'+j];if(n.cat<0)continue;const g=1.1;const a0=j*STEP-90-STEP/2+g,a1=j*STEP-90+STEP/2-g;const ro=RO-4,ri=RI+4;const [x0,y0]=pol(ro,a0),[x1,y1]=pol(ro,a1),[x2,y2]=pol(ri,a1),[x3,y3]=pol(ri,a0);
  const P=`M${x0} ${y0}A${ro} ${ro} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${ri} ${ri} 0 0 0 ${x3} ${y3}Z`;
  s+=`<path d="${P}" transform="translate(0 7)" fill="${CATS[n.cat].d}" stroke="${CATS[n.cat].d}" stroke-width="4" stroke-linejoin="round" filter="url(#ts)"/><path d="${P}" fill="url(#c${n.cat})" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`;
  const [h0,k0]=pol(ro-9,a0+1.2),[h1,k1]=pol(ro-9,a1-1.2);s+=`<path d="M${h0} ${k0}A${ro-9} ${ro-9} 0 0 1 ${h1} ${k1}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>`;
  s+=icoTile(CATS[n.cat].k,n.x,n.y,1.75)}
 // rayons
 for(let k=0;k<6;k++){const a=k*60-90;
  for(let i=1;i<=NSP;i++){const n=nodes[`s${k}_${i}`];const w=78,h=SPL-9;s+=`<g transform="rotate(${a+90} ${n.x} ${n.y})"><rect x="${n.x-w/2}" y="${n.y-h/2}" width="${w}" height="${h}" rx="12" fill="${CATS[n.cat].d}" transform="translate(${7*Math.cos(rad(-(a+90)+90))} ${7*Math.sin(rad(-(a+90)+90))})" filter="url(#ts)"/><rect x="${n.x-w/2}" y="${n.y-h/2}" width="${w}" height="${h}" rx="12" fill="url(#c${n.cat})" stroke="#fff" stroke-width="4"/><rect x="${n.x-w/2+8}" y="${n.y-h/2+6}" width="${w-16}" height="5" rx="2.5" fill="#fff" opacity=".3"/></g>`+icoTile(CATS[n.cat].k,n.x,n.y,1.55)}}
 // cases spéciales
 for(let k=0;k<6;k++){const n=nodes['r'+6*k];const duel=n.t==='duel';s+=`<g filter="url(#sh)"><circle cx="${n.x}" cy="${n.y+8}" r="64" fill="#7a5400"/><circle cx="${n.x}" cy="${n.y}" r="64" fill="url(#gold)"/><circle cx="${n.x}" cy="${n.y}" r="55" fill="${duel?'url(#duelg)':'url(#cream)'}" stroke="#7a5400" stroke-width="2"/>`+(duel?`<g transform="translate(${n.x-24} ${n.y-34}) scale(2)"><path d="${SWORD}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g><text x="${n.x}" y="${n.y+38}" text-anchor="middle" font-family="M" font-weight="900" font-size="17" fill="#fff" letter-spacing="1">DUEL</text>`:`<g transform="translate(${n.x} ${n.y-9})"><rect x="-23" y="-23" width="46" height="46" rx="10" fill="#fff" stroke="#1a1433" stroke-width="3.5"/><circle cx="-11" cy="-11" r="5" fill="#1a1433"/><circle cx="11" cy="11" r="5" fill="#1a1433"/><circle r="5" fill="#1a1433"/></g><text x="${n.x}" y="${n.y+38}" text-anchor="middle" font-family="M" font-weight="900" font-size="14" fill="#1a1433">RELANCE</text>`)+`</g>`}
 // centre
 s+=`<g filter="url(#sh)"><circle cx="500" cy="510" r="${HUB}" fill="#7a5400"/><circle cx="500" cy="500" r="${HUB}" fill="url(#gold)"/><circle cx="500" cy="500" r="${HUB-10}" fill="#1a1238"/>`;
 CATS.forEach((c,i)=>{const a0=i*60-90-30+2.5,a1=i*60-90+30-2.5;const ro=HUB-16,ri=HUB-36;const [x0,y0]=pol(ro,a0),[x1,y1]=pol(ro,a1),[x2,y2]=pol(ri,a1),[x3,y3]=pol(ri,a0);s+=`<path d="M${x0} ${y0}A${ro} ${ro} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${ri} ${ri} 0 0 0 ${x3} ${y3}Z" fill="${c.c}"/>`});
 s+=`<g transform="translate(500 506) scale(1.05)">${CROWN}</g></g>`;
 s+=`<g id="tg"></g><g id="pawns"></g>`;
 return s;
}

/* ---------- état ---------- */
let G=LS.get('game',null);
let settings=LS.get('set',{players:[],need:6});
const save=()=>LS.set('game',G);
const cur=()=>G.players[G.cur];
const gemsOf=p=>p.gems.filter(Boolean).length;
const canFinal=p=>gemsOf(p)>=G.need;

function pickQ(k){let used=LS.get('used',{});let u=used[k]||[];if(u.length>=Q[k].length)u=[];const free=[];for(let i=0;i<Q[k].length;i++)if(!u.includes(i))free.push(i);const i=free[Math.floor(Math.random()*free.length)];u.push(i);used[k]=u;LS.set('used',used);return Q[k][i]}

/* ---------- accueil ---------- */
function home(){
 const can=G&&!G.winner;
 app.innerHTML=`<div class="scr"><div class="logo">${LOGO}<h1>QUIZ ROYAL</h1></div>
 <div class="tag">Le quiz des six couleurs</div>
 <div class="gemsrow" style="margin-bottom:16px">${CATS.map(c=>`<span><i style="width:20px;height:20px;border-radius:6px;display:grid;place-items:center;background:linear-gradient(${c.c},${c.d})">${ic(c.k,13)}</i>${esc(c.n)}</span>`).join('')}</div>
 <div class="grow"></div>
 ${can?`<button class="big" id="resume">Reprendre</button><button class="ghost" id="new">Nouvelle partie</button>`:`<button class="big" id="new">Jouer</button>`}
 <div class="row2" style="margin-top:10px"><button class="ghost" id="rules">Règles</button><button class="ghost" id="info">${Object.values(Q).reduce((a,b)=>a+b.length,0)} questions</button></div>
 <div class="foot">Un seul téléphone · hors ligne · 2 à 6 joueurs ou équipes</div></div>`;
 if(can)$('#resume').onclick=game;
 $('#new').onclick=setup;$('#rules').onclick=rules;
 $('#info').onclick=()=>toast(CATS.map(c=>c.n+' : '+Q[c.k].length).join(' · '));
}
function setup(){
 const P=settings.players;
 app.innerHTML=`<div class="scr"><div class="logo" style="margin:0"><h1 style="font-size:32px">QUIZ ROYAL</h1></div><div class="tag" style="margin-bottom:12px">Préparez la partie</div>
 <div class="panel"><div class="lbl"><span>Joueurs ou équipes</span><span>${P.length}/6</span></div>
 <div class="add"><input id="nm" maxlength="14" placeholder="Prénom ou équipe" autocomplete="off" enterkeyhint="done"><button id="addb">+</button></div>
 <div class="chips">${P.map((n,i)=>`<div class="chip"><div class="pawn" style="background:${PCOL[i]}">${esc(n[0].toUpperCase())}</div>${esc(n)}<button class="x" data-i="${i}">✕</button></div>`).join('')}</div>
 ${P.length<2?'<div class="muted" style="margin-top:10px">Ajoute au moins 2 joueurs.</div>':''}</div>
 <div class="panel"><div class="lbl"><span>Durée</span></div><div class="seg">
 <button data-n="6" class="${settings.need===6?'on':''}">Classique<small>Les 6 parts · ~45 min</small></button>
 <button data-n="3" class="${settings.need===3?'on':''}">Rapide<small>3 parts · ~20 min</small></button></div></div>
 <div class="grow"></div>
 <button class="big" id="go" ${P.length<2?'disabled':''}>Commencer</button><button class="ghost" id="back">Retour</button></div>`;
 const inp=$('#nm');
 const add=()=>{const v=inp.value.trim();if(!v)return;if(P.length>=6){toast('6 joueurs maximum');return}if(P.some(p=>p.toLowerCase()===v.toLowerCase())){toast('Ce nom existe déjà');return}P.push(v);LS.set('set',settings);setup();setTimeout(()=>$('#nm').focus(),30)};
 $('#addb').onclick=add;inp.onkeydown=e=>{if(e.key==='Enter')add()};
 app.querySelectorAll('.x').forEach(b=>b.onclick=()=>{P.splice(+b.dataset.i,1);LS.set('set',settings);setup()});
 app.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{settings.need=+b.dataset.n;LS.set('set',settings);setup()});
 $('#back').onclick=home;
 $('#go').onclick=()=>{G={players:P.map((n,i)=>({n,c:PCOL[i],pos:'h',gems:[0,0,0,0,0,0]})),cur:Math.floor(Math.random()*P.length),need:settings.need,phase:'roll',die:0,winner:null,turns:0};save();game();setTimeout(()=>banner(cur().n+' commence !'),300)};
}

/* ---------- jeu ---------- */
let busy=false, targets=null;
function game(){
 busy=false;targets=null;
 app.innerHTML=`<div class="game"><div class="pbar" id="pbar"></div><div class="boardwrap"><div class="bscroll" id="bsc"><svg id="board" viewBox="0 0 1000 1000">${boardSVG()}</svg></div><div class="legend">${CATS.map(c=>`<span><i style="background:linear-gradient(${c.c},${c.d})">${ic(c.k,14)}</i>${esc(c.n)}</span>`).join('')}<span><i style="background:#fff8e6;color:#1a1433;font-weight:900">⚄</i>Relance</span><span><i style="background:linear-gradient(#ff4d6d,#7a0b2a)">${ic2(SWORD,14)}</i>Duel</span></div></div><div class="dock" id="dock"></div></div>`;
 $('#board').addEventListener('click',onBoard);applyZoom();
 renderAll();
 if(G.phase==='question'&&G.q)showQ();
 else if(G.phase==='next')nextPlayer();
 else if(G.phase==='move'||G.phase==='pick'){G.phase='roll';save();renderAll()}
}
let zoom=LS.get('zoom',false);
function applyZoom(){const sc=$('#bsc'),b=$('#board');if(!sc||!b)return;if(zoom){b.style.width=Math.round(sc.clientWidth*1.85)+'px';b.style.maxWidth='none';focusPawn(false)}else{b.style.width='';b.style.maxWidth=''}}
function focusPawn(smooth){if(!zoom)return;const sc=$('#bsc'),b=$('#board');if(!sc||!G)return;const n=nodes[cur().pos];const w=b.clientWidth;sc.scrollTo({left:n.x/1000*w-sc.clientWidth/2,top:n.y/1000*w-sc.clientHeight/2,behavior:smooth?'smooth':'auto'})}
function renderAll(){renderBar();renderPawns();renderDock();focusPawn(true)}
function renderBar(){
 $('#pbar').innerHTML=G.players.map((p,i)=>`<div class="pc ${i===G.cur?'on':''}"><div class="pawn" style="background:${p.c}">${esc(p.n[0].toUpperCase())}</div><div><b>${esc(p.n)}</b><div class="gs">${pie(p.gems,18)}<span>${gemsOf(p)}/${G.need}</span></div></div></div>`).join('');
 const on=$('#pbar .on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'});
}
const OFF=[[0,0],[-16,-12],[16,12],[16,-12],[-16,12],[0,18]];
function pawnXY(i,pos){const P=pos||G.players[i].pos;const n=nodes[P];const same=G.players.map((p,j)=>j).filter(j=>j===i||G.players[j].pos===P);const o=same.length>1?OFF[same.indexOf(i)%6]:[0,0];return [n.x+o[0],n.y+o[1]]}
function renderPawns(){
 const g=$('#pawns');
 // le joueur actif est dessiné en dernier (au-dessus)
 const order=G.players.map((p,i)=>i).filter(i=>i!==G.cur).concat([G.cur]);
 g.innerHTML=order.map(i=>{const p=G.players[i];const [x,y]=pawnXY(i);return `<g class="pw" id="pw${i}" style="transform:translate(${x}px,${y}px);transition:transform .17s ease-out">
 <defs><radialGradient id="pg${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="${p.c}"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>
 <ellipse cx="3" cy="16" rx="34" ry="22" fill="#000" opacity=".4"/>
 <circle cy="9" r="29" fill="${p.c}"/><circle cy="9" r="29" fill="#000" opacity=".45"/>
 <circle r="29" fill="${p.c}"/><circle r="29" fill="url(#pg${i})" stroke="${i===G.cur?'#ffd66b':'#fff'}" stroke-width="${i===G.cur?6:4}"/><circle r="20" fill="#fff8e6"/>${pieP(p.gems,18,0,0,'#d9cfb8')}
 <circle cx="21" cy="-21" r="12" fill="${p.c}" stroke="#fff" stroke-width="3"/><text x="21" y="-16.5" text-anchor="middle" font-family="M" font-weight="900" font-size="13" fill="#fff">${esc(p.n[0].toUpperCase())}</text></g>`}).join('');
}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const face=v=>v===6?`<svg viewBox="0 0 40 40" style="grid-area:1/1/4/4;width:100%;height:100%"><path d="M20 5L36 34H4Z" fill="#ffd66b" stroke="#1a1433" stroke-width="3.5" stroke-linejoin="round"/></svg>`:[0,1,2,3,4,5,6,7,8].map(i=>`<i class="${(PIPS[v]||[]).includes(i)?'v':''}"></i>`).join('');
const dieHTML=v=>`<div class="die" id="die">${face(v)}</div>`;
function renderDock(){
 const p=cur();const d=$('#dock');
 let main,hint;
 if(G.phase==='roll'){main=dieHTML(G.die||5)+`<button class="big" id="roll" style="width:auto;flex:none;padding:0 20px;height:56px">Lancer</button>`;hint=canFinal(p)?'👑 Camembert complet : rejoins le centre pour la question finale !':(p.pos==='h'&&G.turns<G.players.length?'Tout le monde part du centre.':'Lance le dé et choisis ta case.')}
 else if(G.phase==='pick'){main=dieHTML(G.die);hint=G.die===6?'Triangle ! Touche la case de ton choix, n’importe où.':'Touche une case dorée pour avancer de '+G.die+'.'}
 else {main=dieHTML(G.die);hint='…'}
 d.innerHTML=`<div class="row"><div class="pawn" style="background:${p.c};width:44px;height:44px;font-size:18px">${esc(p.n[0].toUpperCase())}</div><div class="who"><small>À toi de jouer</small><b>${esc(p.n)}</b></div>${main}</div>
 <div class="hint">${hint}</div>
 <div class="tools"><button id="tmenu">Accueil</button><button id="trules">Règles</button><button id="tzoom">${zoom?'Vue entière':'🔍 Zoom'}</button><button id="tskip">Passer</button></div>`;
 const r=$('#roll');if(r)r.onclick=roll;
 $('#tzoom').onclick=()=>{zoom=!zoom;LS.set('zoom',zoom);applyZoom();renderDock()};
 $('#tmenu').onclick=()=>{save();home()};$('#trules').onclick=rules;
 $('#tskip').onclick=()=>{if(busy)return;if(confirm('Passer le tour de '+p.n+' ?'))nextPlayer()};
}
function roll(){
 if(busy)return;busy=true;
 const v=1+Math.floor(Math.random()*6); // 6 = triangle
 let t=0;const d=$('#die');d.classList.add('roll');
 const iv=setInterval(()=>{d.innerHTML=face(1+Math.floor(Math.random()*6));if(++t>7){clearInterval(iv);G.die=v;d.innerHTML=face(v);if(v===6)banner('Triangle : où tu veux !');setTimeout(()=>{busy=false;G.phase='pick';save();computeTargets();renderDock()},250)}},60);
}
function paths(start,len){const res={};const walk=(id,path)=>{if(path.length===len+1){if(!res[id])res[id]=path.slice();return}for(const nb of nodes[id].adj){if(path.includes(nb))continue;path.push(nb);walk(nb,path);path.pop()}};walk(start,[start]);return res}
function computeTargets(){
 if(G.die===6){targets={};for(const id in nodes)if(id!==cur().pos)targets[id]=[cur().pos,id];$('#tg').innerHTML='';return}
 targets=paths(cur().pos,G.die);
 const tg=$('#tg');
 tg.innerHTML=`<circle cx="500" cy="500" r="${RO+12}" fill="#05061a" opacity=".55" pointer-events="none"/>`+Object.keys(targets).map(id=>{const n=nodes[id];const r=n.t==='hub'?96:(n.cat<0?62:36);return `<circle cx="${n.x}" cy="${n.y}" r="${r+6}" fill="none" stroke="#fff" stroke-width="5" pointer-events="none"/><circle class="tgt" cx="${n.x}" cy="${n.y}" r="${r}" fill="#ffd66b" fill-opacity=".55" stroke="#ffd66b" stroke-width="8" pointer-events="none"/><circle data-t="${id}" cx="${n.x}" cy="${n.y}" r="${Math.max(r,40)}" fill="transparent"/>`}).join('');
 if(!Object.keys(targets).length){toast('Aucun déplacement possible, relance !');G.phase='roll';save();renderDock()}
}
function onBoard(e){
 if(busy||G.phase!=='pick'||!targets)return;
 // touche : case cible la plus proche du doigt
 const svg=$('#board');const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();if(!m)return;const p=pt.matrixTransform(m.inverse());
 let best=null,bd=1e9;for(const id in targets){const n=nodes[id];const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){bd=d;best=id}}
 const lim=nodes[best]&&nodes[best].t==='hub'?120:(G.die===6?50:70);
 if(best&&bd<lim)move(targets[best]);
}
function move(path){
 busy=true;G.phase='move';$('#tg').innerHTML='';renderDock();
 const i=G.cur;let s=1;
 const step=()=>{const id=path[s];const [x,y]=pawnXY(i,id);const el=$('#pw'+i);if(el)el.style.transform=`translate(${x}px,${y-14}px)`;setTimeout(()=>{if(el)el.style.transform=`translate(${x}px,${y}px)`},90);
  if(++s<path.length)setTimeout(step,200);else setTimeout(()=>{G.players[i].pos=id;save();renderPawns();focusPawn(true);busy=false;land()},320)};
 step();
}
function land(){
 const p=cur();const n=nodes[p.pos];
 if(n.t==='again'){banner('Relance !');G.phase='roll';save();renderDock();return}
 if(n.t==='duel'){duelPick();return}
 if(n.t==='hub'){
  if(canFinal(p)){chooseCat(true);return}
  chooseCat(false);return}
 ask(n.cat,'');
}
function chooseCat(final){
 const p=cur();
 const others=G.players.filter((x,i)=>i!==G.cur).map(x=>x.n);
 const ov=document.createElement('div');ov.className='ov';
 ov.innerHTML=`<div class="qc" style="background:linear-gradient(#2b1d6e,#141546);color:#fff"><div class="qb center">
 <svg viewBox="-70 -60 140 110" width="90" height="70"><defs><linearGradient id="gold2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffd66b"/><stop offset="1" stop-color="#b88412"/></linearGradient></defs>${CROWN.replace(/url\(#gold\)/g,'url(#gold2)')}</svg>
 <div style="font:22px R;color:#ffd66b;margin:6px 0">${final?'Question finale':'Le Trône'}</div>
 <div class="muted">${final?`${esc(p.n)} a ${G.need===6?'toutes les':G.need} parts !<br><b>${esc(others.join(', '))}</b> choisissent la catégorie. Bonne réponse = victoire.`:`${esc(p.n)}, choisis ta catégorie.`}</div>
 <div class="cats6">${CATS.map((c,i)=>`<button data-k="${i}" style="background:linear-gradient(${c.c},${c.d})">${ic(c.k,20)}${esc(c.n)}</button>`).join('')}</div></div></div>`;
 document.body.appendChild(ov);
 ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ov.remove();ask(+b.dataset.k,final?'final':'')});
}
function ask(cat,kind){
 const q=pickQ(CATS[cat].k);
 G.phase='question';G.q={cat,kind,q,shown:false};save();showQ();
}
function readerName(){const n=G.players.length;if(G.q&&G.q.duel){const o=G.players.map((x,i)=>i).filter(i=>i!==G.cur&&i!==G.q.duel.opp);return o.length?G.players[o[0]].n:''}return G.players[(G.cur+1)%n].n}
function showQ(){
 const {cat,kind,q}=G.q;const c=CATS[cat];const p=cur();
 document.querySelectorAll('.ov').forEach(o=>o.remove());
 const ov=document.createElement('div');ov.className='ov';
 const du=G.q.duel;const has=p.gems[cat];
 const tag=du?`⚔ Duel : ${p.n} contre ${G.players[du.opp].n}`:kind==='final'?'👑 Question finale':(has?'Part déjà obtenue':'Part en jeu : '+c.n);
 ov.innerHTML=`<div class="qc"><div class="qh" style="background:linear-gradient(135deg,${c.c},${c.d})">${ic(c.k,38)}<div><b>${esc(c.n)}</b><small>${esc(tag)}</small></div></div>
 <div class="qb"><div class="rd">${du?(readerName()?`Lu par <b>${esc(readerName())}</b> · `:'Lisez la question à voix haute · ')+'le premier qui donne la bonne réponse gagne !':`Lu à voix haute par <b>${esc(readerName())}</b> · ${esc(p.n)} répond`}</div>
 <p class="q">${esc(q[0])}</p><div id="qa"></div></div></div>`;
 document.body.appendChild(ov);
 const qa=ov.querySelector('#qa');
 const reveal=()=>{G.q.shown=true;save();qa.innerHTML=`<div class="ans"><small>RÉPONSE</small>${esc(q[1])}</div>`+(du?`<div class="okno"><button class="ok" data-w="${G.cur}" style="background:${p.c}">${esc(p.n)} gagne</button><button class="ok" data-w="${du.opp}" style="background:${G.players[du.opp].c}">${esc(G.players[du.opp].n)} gagne</button></div><button class="ghost" data-w="-1" style="background:#1a14330d;color:#1a1433;border-color:#1a143322">Personne</button>`:`<div class="okno"><button class="no" id="no">✗ Mauvaise</button><button class="ok" id="ok">✓ Bonne</button></div>`);
  if(du)qa.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ov.remove();duelEnd(+b.dataset.w)});
  else{qa.querySelector('#ok').onclick=()=>{ov.remove();answer(true)};qa.querySelector('#no').onclick=()=>{ov.remove();answer(false)}}};
 if(G.q.shown)reveal();
 else{qa.innerHTML=`<button class="see" id="see">Voir la réponse</button><button class="ghost" id="other" style="background:#1a14330d;color:#6b5f8a;border-color:#1a143322;height:42px;font-size:13px">Question déjà connue ? En tirer une autre</button>`;
  qa.querySelector('#see').onclick=reveal;qa.querySelector('#other').onclick=()=>{G.q.q=pickQ(c.k);save();showQ()}}
}
function gain(p,cat,txt){p.gems[cat]=1;save();renderBar();renderPawns();burst(CATS[cat].c);banner(txt||('Part '+CATS[cat].n+' !'));
 if(canFinal(p))setTimeout(()=>toast('👑 '+p.n+' peut aller au centre pour la question finale !'),1500)}
function answer(ok){
 const p=cur();const {cat,kind}=G.q;G.q=null;
 if(ok){
  if(kind==='final'){G.winner=G.cur;G.phase='end';save();return win()}
  if(!p.gems[cat])gain(p,cat);else banner('Bonne réponse !');
 }else banner(kind==='final'?'Raté… au prochain tour !':'Dommage !');
 G.phase='next';save();setTimeout(nextPlayer,1500);
}
function duelPick(){
 const opps=G.players.map((x,i)=>i).filter(i=>i!==G.cur);
 if(opps.length===1)return duelStart(opps[0]);
 const ov=document.createElement('div');ov.className='ov';
 ov.innerHTML=`<div class="qc" style="background:linear-gradient(#5a0f2a,#1a1238);color:#fff"><div class="qb center"><svg viewBox="0 0 24 24" width="64" height="64"><path d="${SWORD}" fill="none" stroke="#ffd66b" stroke-width="2.4" stroke-linecap="round"/></svg>
 <div style="font:24px R;color:#ffd66b;margin:6px 0">Duel !</div><div class="muted">${esc(cur().n)}, choisis ton adversaire.<br>Le gagnant vole une part à l’autre.</div>
 <div class="cats6">${opps.map(i=>`<button data-o="${i}" style="background:${G.players[i].c}">${pie(G.players[i].gems,22)}${esc(G.players[i].n)}</button>`).join('')}</div></div></div>`;
 document.body.appendChild(ov);
 ov.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ov.remove();duelStart(+b.dataset.o)});
}
function duelStart(opp){const cat=Math.floor(Math.random()*6);G.phase='question';G.q={cat,kind:'duel',q:pickQ(CATS[cat].k),shown:false,duel:{opp}};save();showQ()}
function duelEnd(w){
 const {cat,duel}=G.q;G.q=null;
 if(w<0)banner('Égalité, personne ne gagne');
 else{const W=G.players[w],L=G.players[w===G.cur?duel.opp:G.cur];
  let st=[...Array(6).keys()].filter(k=>L.gems[k]&&!W.gems[k]);
  if(st.length){const k=st.includes(cat)?cat:st[Math.floor(Math.random()*st.length)];L.gems[k]=0;gain(W,k,W.n+' vole '+CATS[k].n+' !')}
  else if(!W.gems[cat])gain(W,cat,W.n+' gagne '+CATS[cat].n+' !');
  else banner(W.n+' gagne le duel !')}
 G.phase='next';save();setTimeout(nextPlayer,1600);
}
function nextPlayer(){G.cur=(G.cur+1)%G.players.length;G.turns++;G.phase='roll';G.q=null;save();renderAll();setTimeout(()=>banner('À '+cur().n+' !'),150)}
function win(){
 const w=G.players[G.winner];
 const rank=G.players.slice().sort((a,b)=>gemsOf(b)-gemsOf(a));
 app.innerHTML=`<div class="scr win"><div class="logo">${LOGO}</div><div class="tag" style="margin:4px 0">Victoire royale</div><h2>${esc(w.n)}</h2>
 <div class="muted">remporte la couronne !</div>
 <div class="panel" style="margin-top:18px;text-align:left">${rank.map(p=>`<div style="display:flex;align-items:center;gap:10px;padding:6px 0"><div class="pawn" style="background:${p.c}">${esc(p.n[0].toUpperCase())}</div><b style="flex:1">${esc(p.n)}</b>${pie(p.gems,34)}</div>`).join('')}</div>
 <div class="grow"></div><button class="big" id="again">Rejouer</button><button class="ghost" id="hm">Accueil</button></div>`;
 $('#again').onclick=()=>{settings.players=G.players.map(p=>p.n);LS.set('set',settings);setup()};
 $('#hm').onclick=home;
 confetti();
}

/* ---------- divers ---------- */
function rules(){
 const sh=document.createElement('div');sh.className='sheet';
 sh.innerHTML=`<div class="box"><h3>Règles</h3><ul>
 <li>Chacun part du <b>Trône</b> (le centre). À ton tour, lance le dé et avance <b>exactement</b> du nombre de cases, dans la direction de ton choix (sans revenir sur tes pas).</li>
 <li>Le dé va de <b>1 à 5</b>. Face <b>triangle</b> : tu vas sur la case de ton choix, n’importe où.</li>
 <li>La couleur de la case donne la catégorie. Le joueur suivant <b>lit la question à voix haute</b>, tu réponds, puis il affiche la réponse et juge.</li>
 <li><b>Bonne réponse → tu gagnes la part de cette couleur</b> (si tu ne l’as pas déjà). Ensuite, c’est au joueur suivant.</li>
 <li>Case <b>Relance</b> : tu relances le dé.</li>
 <li>Case <b>Duel</b> : choisis un adversaire. Une question est lue, le premier qui donne la bonne réponse gagne et <b>vole une part</b> à l’autre.</li>
 <li>Au Trône sans toutes tes parts : tu choisis la catégorie.</li>
 <li>Quand ton camembert est complet (6 parts en Classique, 3 en Rapide), retourne au Trône : <b>les autres choisissent la catégorie</b> de la question finale. Bonne réponse = <b>victoire</b> !</li></ul>
 <p class="muted">Catégories : ${CATS.map(c=>c.n).join(', ')}.</p>
 <button class="big" id="ok">Compris</button></div>`;
 document.body.appendChild(sh);sh.querySelector('#ok').onclick=()=>sh.remove();sh.onclick=e=>{if(e.target===sh)sh.remove()};
}
let tt;function toast(m){document.querySelectorAll('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),2600)}
function banner(m){document.querySelectorAll('.banner').forEach(t=>t.remove());const b=document.createElement('div');b.className='banner';b.textContent=m;document.body.appendChild(b);setTimeout(()=>b.remove(),1500)}
function confetti(col){
 const cv=document.createElement('canvas');cv.className='boom';document.body.appendChild(cv);const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const cs=col?[col,'#fff','#ffd66b']:CATS.map(c=>c.c).concat(['#ffd66b','#fff']);
 const P=Array.from({length:col?70:160},()=>({x:innerWidth/2,y:innerHeight*.4,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,r:Math.random()*6+4,c:cs[Math.floor(Math.random()*cs.length)],a:Math.random()*6,va:(Math.random()-.5)*.4}));
 let f=0;(function tick(){x.clearRect(0,0,innerWidth,innerHeight);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.beginPath();x.moveTo(0,-p.r);x.lineTo(p.r*.7,0);x.lineTo(0,p.r);x.lineTo(-p.r*.7,0);x.fill();x.restore()});if(++f<110)requestAnimationFrame(tick);else cv.remove()})();
}
const burst=c=>confetti(c);

window.__qr={get G(){return G},nodes,paths,Q};
home();
})();
