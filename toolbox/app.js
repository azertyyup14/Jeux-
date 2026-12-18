(()=>{
'use strict';
const L=window.TBL;
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const once=(el,ev)=>new Promise((res,rej)=>{const ok=()=>{cl();res()},ko=()=>{cl();rej(new Error('Fichier illisible sur cet appareil'))};const cl=()=>{el.removeEventListener(ev,ok);el.removeEventListener('error',ko)};el.addEventListener(ev,ok);el.addEventListener('error',ko)});
const fmtSize=b=>b<1024?b+' o':b<1048576?(b/1024).toFixed(b<10240?1:0)+' Ko':(b/1048576).toFixed(b<10485760?2:1)+' Mo';
const fmtT=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1)};
const base=n=>(n||'fichier').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]+/g,'_').slice(0,60)||'fichier';
const even=n=>Math.max(2,Math.round(n/2)*2);

/* ---------- capacités ---------- */
const canEnc=t=>{try{const c=document.createElement('canvas');c.width=c.height=2;return c.toDataURL(t).startsWith('data:'+t)}catch(e){return false}};
const HAS_WEBP=canEnc('image/webp');
const pickMime=list=>{if(typeof MediaRecorder==='undefined')return null;for(const m of list)try{if(MediaRecorder.isTypeSupported(m))return m}catch(e){}return null};
const VMIME=()=>pickMime(['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']);
const AMIME=()=>pickMime(['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm']);
const extOf=m=>m&&m.includes('mp4')?(m.startsWith('audio')?'m4a':'mp4'):'webm';
let AC=null;const getAC=()=>{if(!AC){const C=window.AudioContext||window.webkitAudioContext;AC=new C()}if(AC.state==='suspended')AC.resume();return AC};

/* ---------- médias ---------- */
const urls=new Set();const mkURL=b=>{const u=URL.createObjectURL(b);urls.add(u);return u};
async function loadImage(file){const img=new Image();img.decoding='async';img.src=mkURL(file);await once(img,'load');return img}
async function loadVideo(file){const v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=mkURL(file);v.className='hiddenmedia';document.body.appendChild(v);await once(v,'loadedmetadata');
 if(!isFinite(v.duration)){v.currentTime=1e7;await once(v,'seeked').catch(()=>{});v.currentTime=0}
 if(v.readyState<2){v.currentTime=Math.min(0.01,v.duration||0);await Promise.race([once(v,'loadeddata'),sleep(1500)]).catch(()=>{})}return v}
async function seek(v,t){if(Math.abs(v.currentTime-t)<0.001&&v.readyState>=2)return;const p=once(v,'seeked');v.currentTime=t;await Promise.race([p,sleep(4000)])}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const toBlob=(c,t,q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('Encodage impossible')),t,q));
function fitSize(w,h,max){const s=Math.min(1,max/Math.max(w,h));return [even(w*s),even(h*s)]}
function drawCover(ctx,src,sw,sh,W,H){const s=Math.max(W/sw,H/sh);const w=sw*s,h=sh*s;ctx.drawImage(src,(W-w)/2,(H-h)/2,w,h)}
function drawContain(ctx,src,sw,sh,W,H,z=1){const s=Math.min(W/sw,H/sh)*z;const w=sw*s,h=sh*s;ctx.drawImage(src,(W-w)/2,(H-h)/2,w,h)}
const tiny=canvas(18,32);
function drawBlurBg(ctx,src,sw,sh,W,H){const t=tiny.getContext('2d');t.clearRect(0,0,18,32);drawCover(t,src,sw,sh,18,32);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(tiny,0,0,W,H);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(0,0,W,H)}
function drawShorts(ctx,src,sw,sh,W,H,bg){if(bg==='blur')drawBlurBg(ctx,src,sw,sh,W,H);else{ctx.fillStyle=bg==='white'?'#fff':'#000';ctx.fillRect(0,0,W,H)}drawContain(ctx,src,sw,sh,W,H)}

/* enregistrement d’un canvas (+ son) en temps réel */
function recorder(cv,fps,audioTracks,vbps){
 const mime=VMIME();if(!mime||!cv.captureStream)throw new Error('L’enregistrement vidéo n’est pas pris en charge sur ce navigateur.');
 const st=cv.captureStream(fps);(audioTracks||[]).forEach(t=>st.addTrack(t));
 const rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:vbps||4e6,audioBitsPerSecond:160000});const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 return {rec,mime,start(){rec.start(250)},stop(){return new Promise(r=>{rec.onstop=()=>r(new Blob(chunks,{type:mime.split(';')[0]}));rec.stop()})}};
}
async function processVideo(file,o,prog){
 const ac=getAC();const v=await loadVideo(file);
 const dur=v.duration||0;const t0=Math.max(0,o.start||0),t1=Math.min(dur,o.end==null?dur:o.end);if(t1-t0<0.2)throw new Error('La durée choisie est trop courte.');
 let W,H;if(o.shorts){[W,H]=o.max>=1080?[1080,1920]:[720,1280]}else[W,H]=fitSize(v.videoWidth||1280,v.videoHeight||720,o.max||1920);
 const cv=canvas(W,H);const ctx=cv.getContext('2d');
 let tracks=[];if(o.audio!==false){try{const src=ac.createMediaElementSource(v);const dest=ac.createMediaStreamDestination();src.connect(dest);tracks=dest.stream.getAudioTracks()}catch(e){}}
 else v.muted=true;
 const R=recorder(cv,30,tracks,o.vbps);
 await seek(v,t0);
 const draw=()=>{if(o.shorts)drawShorts(ctx,v,v.videoWidth,v.videoHeight,W,H,o.bg||'blur');else ctx.drawImage(v,0,0,W,H)};
 draw();R.start();
 try{await v.play()}catch(e){v.muted=true;await v.play()}
 await new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};v.addEventListener('ended',fin);
  let last=-1,stall=0;const iv=setInterval(()=>{if(done){clearInterval(iv);return}if(v.currentTime===last){if(++stall>40)fin()}else{stall=0;last=v.currentTime}},250);
  const tick=()=>{if(done)return;draw();prog((v.currentTime-t0)/(t1-t0),'Enregistrement… '+fmtT(v.currentTime-t0)+' / '+fmtT(t1-t0));if(v.currentTime>=t1-0.03||v.ended)fin();else if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(tick);else requestAnimationFrame(tick)};
  if(v.requestVideoFrameCallback){const bg=()=>{if(done)return;if(v.currentTime>=t1-0.03||v.ended)fin();else setTimeout(bg,100)};bg()}tick()});
 v.pause();const blob=await R.stop();v.remove();
 return {blob,name:base(file.name)+(o.suffix||'')+'.'+extOf(R.mime)};
}
async function decodeAudio(file){const ac=getAC();const buf=await file.arrayBuffer();return await new Promise((res,rej)=>{const p=ac.decodeAudioData(buf,res,()=>rej(new Error('Impossible de lire le son de ce fichier.')));if(p&&p.catch)p.catch(()=>{})})}
async function recordBuffer(ab,from,to,prog){
 const mime=AMIME();if(!mime)throw new Error('L’enregistrement audio n’est pas pris en charge ici.');
 const ac=getAC();const src=ac.createBufferSource();src.buffer=ab;const dest=ac.createMediaStreamDestination();src.connect(dest);
 const rec=new MediaRecorder(dest.stream,{mimeType:mime,audioBitsPerSecond:192000});const ch=[];rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
 const len=(to==null?ab.duration:to)-(from||0);rec.start(250);const st=ac.currentTime;src.start(0,from||0,len);
 await new Promise(r=>{const t=()=>{const e=ac.currentTime-st;prog(e/len,'Encodage en temps réel… '+fmtT(e)+' / '+fmtT(len));if(e>=len+0.15)r();else setTimeout(t,100)};t()});
 return await new Promise(r=>{rec.onstop=()=>r({blob:new Blob(ch,{type:mime.split(';')[0]}),ext:extOf(mime)});rec.stop()});
}
async function audioOut(ab,fmt,from,to,name,prog){
 if(fmt==='wav'){prog(.5,'Encodage WAV…');await sleep(30);return {blob:L.wav(ab,from||0,to),name:name+'.wav'}}
 const r=await recordBuffer(ab,from,to,prog);return {blob:r.blob,name:name+'.'+r.ext};
}
async function recordElementAudio(file,prog){
 // secours : capter le son d’une vidéo en la lisant
 const ac=getAC();const v=await loadVideo(file);const src=ac.createMediaElementSource(v);const dest=ac.createMediaStreamDestination();src.connect(dest);
 const mime=AMIME();const rec=new MediaRecorder(dest.stream,{mimeType:mime});const ch=[];rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};rec.start(250);await v.play();
 await new Promise(r=>{const t=()=>{prog(v.currentTime/v.duration,'Extraction en temps réel… '+fmtT(v.currentTime));if(v.ended||v.currentTime>=v.duration-0.05)r();else setTimeout(t,120)};t()});
 v.pause();v.remove();return await new Promise(r=>{rec.onstop=()=>r({blob:new Blob(ch,{type:mime.split(';')[0]}),name:base(file.name)+'.'+extOf(mime)});rec.stop()});
}
async function imgToJpegBytes(file,max,q){const img=await loadImage(file);const [w,h]=fitSize(img.naturalWidth,img.naturalHeight,max||3000);const c=canvas(w,h);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);const b=await toBlob(c,'image/jpeg',q||.88);return {bytes:new Uint8Array(await b.arrayBuffer()),w,h}}
async function encodeImage(img,w,h,type,q,bgWhite){const c=canvas(w,h);const x=c.getContext('2d');if(type==='image/jpeg'||bgWhite){x.fillStyle='#fff';x.fillRect(0,0,w,h)}x.imageSmoothingQuality='high';x.drawImage(img,0,0,w,h);return toBlob(c,type,q)}
const EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const typeOfFile=f=>f.type==='image/png'?'image/png':f.type==='image/webp'&&HAS_WEBP?'image/webp':'image/jpeg';

/* ---------- catégories & outils ---------- */
const CATS=[
 {k:'photo',n:'Photo',g:['#ff5f9e','#ff9a3c']},
 {k:'gif',n:'GIF',g:['#b65cff','#ff5fd2']},
 {k:'video',n:'Vidéo',g:['#22d3ee','#3b82f6']},
 {k:'audio',n:'Audio',g:['#34d399','#a3e635']},
 {k:'pdf',n:'PDF',g:['#ff5757','#ffb347']},
 {k:'zip',n:'Archives',g:['#fcd34d','#f97316']},
];
const IC={
 convert:'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4',
 resize:'M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6M14 4h6v6M10 20H4v-6',
 target:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2',
 photovid:'M3 7h12v10H3zM15 11l6-3v8l-6-3M6 14l2.5-3 2 2 1.5-1.5',
 shorts:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10.5 9l4 3-4 3z',
 meta:'M4 4l16 16M9 4h9a2 2 0 0 1 2 2v9M20 20H6a2 2 0 0 1-2-2V8M8 14l2-2',
 vidgif:'M3 5h18v14H3zM10 9H7v6h3v-2.5H8.5M13 9v6M16 15V9h3M16 12h2',
 photosgif:'M4 4h10v10H4zM10 10h10v10H10zM13 15l2-2 3 3',
 gifvid:'M3 6h13v12H3zM16 10.5l5-3v9l-5-3M7.5 9.5l4 2.5-4 2.5z',
 frames:'M4 3h16v18H4zM8 3v18M16 3v18M4 7.5h4M4 12h4M4 16.5h4M16 7.5h4M16 12h4M16 16.5h4',
 video:'M4 5h16v14H4zM10 9l5 3-5 3z',
 squeeze:'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
 cut:'M3 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0M8.1 7.9L20 19M8.1 16.1L20 5',
 camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
 note:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 mute:'M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5',
 wave:'M3 12h2M7 8v8M11 4v16M15 8v8M19 10.5v3M21 12h1',
 wavecut:'M3 12h1.5M6.5 9v6M10 6v12M13.5 9v6M17 11v2M14 3l7 7M21 3l-7 7',
 link:'M9 15l6-6M10 6.5l1.2-1.2a4 4 0 0 1 5.6 5.6L15.6 12M14 17.5l-1.2 1.2a4 4 0 0 1-5.6-5.6L8.4 12',
 pdf:'M6 2h9l5 5v15H6zM15 2v5h5M9 13h6M9 17h6M9 9h2',
 unzip:'M3 8l9-5 9 5-9 5zM3 8v9l9 5 9-5V8M12 13v9M7.5 5.5l9 5',
 zip:'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
 search:'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4',
 back:'M15 5l-7 7 7 7',
 share:'M12 3v12M7 8l5-5 5 5M5 13v7h14v-7',
 down:'M12 3v12M7 10l5 5 5-5M5 20h14',
 plus:'M12 5v14M5 12h14',
 file:'M6 2h9l5 5v15H6zM15 2v5h5',
 x:'M6 6l12 12M18 6L6 18',
 check:'M5 12l5 5 9-10',
};
const icon=(k,sz,stroke)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true"><path d="${IC[k]}" fill="none" stroke="${stroke||'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const segQ=[[.92,'Haute'],[.8,'Moyenne'],[.6,'Légère']];
const T=[
 // PHOTO
 {id:'img-convert',cat:'photo',n:'Convertir',d:'JPG, PNG'+(HAS_WEBP?', WebP':'')+'… y compris les photos HEIC de l’iPhone.',ic:'convert',kind:'image',accept:'image/*',multi:true,
  opts:()=>[{id:'fmt',l:'Format',t:'seg',c:[['image/jpeg','JPG'],['image/png','PNG']].concat(HAS_WEBP?[['image/webp','WebP']]:[]),v:'image/jpeg'},{id:'q',l:'Qualité',t:'seg',c:segQ,v:.92,if:o=>o.fmt!=='image/png'}],
  async run(files,o,ui){const outs=[];for(let i=0;i<files.length;i++){ui.prog(i/files.length,'Photo '+(i+1)+'/'+files.length);const img=await loadImage(files[i]);outs.push({blob:await encodeImage(img,img.naturalWidth,img.naturalHeight,o.fmt,o.q),name:base(files[i].name)+'.'+EXT[o.fmt]})}return outs}},
 {id:'img-resize',cat:'photo',n:'Redimensionner & compresser',d:'Réduis la taille et le poids de tes photos.',ic:'resize',kind:'image',accept:'image/*',multi:true,
  opts:m=>[{id:'s',l:'Taille',t:'seg',c:[[1,'100 %'],[.75,'75 %'],[.5,'50 %'],[.25,'25 %']],v:.5,hint:v=>m&&m.w?Math.round(m.w*v)+' × '+Math.round(m.h*v)+' px':''},{id:'q',l:'Qualité',t:'range',min:10,max:100,step:5,v:80,f:v=>v+' %'},{id:'fmt',l:'Format',t:'seg',c:[['keep','Garder'],['image/jpeg','JPG'],['image/png','PNG']],v:'keep'}],
  async run(files,o,ui){const outs=[];for(let i=0;i<files.length;i++){ui.prog(i/files.length,'Photo '+(i+1)+'/'+files.length);const img=await loadImage(files[i]);const t=o.fmt==='keep'?typeOfFile(files[i]):o.fmt;outs.push({blob:await encodeImage(img,even(img.naturalWidth*o.s),even(img.naturalHeight*o.s),t,o.q/100),name:base(files[i].name)+'_'+Math.round(o.s*100)+'.'+EXT[t]})}return outs}},
 {id:'img-target',cat:'photo',n:'Compresser à une taille précise',d:'Choisis le poids maximum : la photo est ajustée automatiquement.',ic:'target',kind:'image',accept:'image/*',multi:true,
  opts:()=>[{id:'kb',l:'Poids maximum',t:'seg',c:[[100,'100 Ko'],[200,'200 Ko'],[500,'500 Ko'],[1024,'1 Mo'],[2048,'2 Mo']],v:500}],
  async run(files,o,ui){const outs=[];const lim=o.kb*1024;for(let i=0;i<files.length;i++){const img=await loadImage(files[i]);let w=img.naturalWidth,h=img.naturalHeight,best=null;
   for(let pass=0;pass<8&&!best;pass++){let lo=.05,hi=.95,ok=null;for(let k=0;k<7;k++){const q=(lo+hi)/2;ui.prog((i+(pass*7+k)/56)/files.length,'Recherche du bon réglage…');const b=await encodeImage(img,even(w),even(h),'image/jpeg',q);if(b.size<=lim){ok=b;lo=q}else hi=q}
    if(ok)best=ok;else{w*=.75;h*=.75}}
   if(!best)throw new Error('Impossible d’atteindre ce poids.');outs.push({blob:best,name:base(files[i].name)+'_'+o.kb+'ko.jpg'})}return outs}},
 {id:'img-shorts',cat:'photo',n:'Format Shorts 9:16',d:'Met ta photo en vertical 1080×1920 avec un fond flou, prête pour Shorts, TikTok et Reels.',ic:'shorts',kind:'image',accept:'image/*',multi:true,
  opts:()=>[{id:'bg',l:'Fond',t:'seg',c:[['blur','Flou'],['black','Noir'],['white','Blanc']],v:'blur'}],
  async run(files,o,ui){const outs=[];for(let i=0;i<files.length;i++){ui.prog(i/files.length,'Photo '+(i+1)+'/'+files.length);const img=await loadImage(files[i]);const c=canvas(1080,1920);drawShorts(c.getContext('2d'),img,img.naturalWidth,img.naturalHeight,1080,1920,o.bg);outs.push({blob:await toBlob(c,'image/jpeg',.92),name:base(files[i].name)+'_9x16.jpg'})}return outs}},
 {id:'img-video',cat:'photo',n:'Photo → Vidéo MP4',d:'Transforme une photo en petite vidéo, avec un zoom lent façon diaporama.',ic:'photovid',kind:'image',accept:'image/*',rt:true,
  opts:()=>[{id:'dur',l:'Durée',t:'range',min:2,max:20,step:1,v:5,f:v=>v+' s'},{id:'fx',l:'Effet',t:'seg',c:[['zoom','Zoom lent'],['none','Aucun']],v:'zoom'},{id:'fmt',l:'Format',t:'seg',c:[['orig','Original'],['916','9:16'],['11','Carré']],v:'orig'}],
  async run(files,o,ui){getAC();const img=await loadImage(files[0]);let [W,H]=o.fmt==='916'?[1080,1920]:o.fmt==='11'?[1080,1080]:fitSize(img.naturalWidth,img.naturalHeight,1920);
   const c=canvas(W,H);const x=c.getContext('2d');const R=recorder(c,30,[],6e6);const t0=performance.now();const D=o.dur*1000;
   const draw=p=>{const z=o.fx==='zoom'?1+p*.12:1;if(o.fmt==='orig'){x.fillStyle='#000';x.fillRect(0,0,W,H);drawContain(x,img,img.naturalWidth,img.naturalHeight,W,H,z*1)}else{drawBlurBg(x,img,img.naturalWidth,img.naturalHeight,W,H);drawContain(x,img,img.naturalWidth,img.naturalHeight,W,H,z)}};
   draw(0);R.start();await new Promise(r=>{const tk=()=>{const p=(performance.now()-t0)/D;draw(Math.min(1,p));ui.prog(p,'Création… '+fmtT(p*o.dur)+' / '+fmtT(o.dur));if(p>=1)r();else requestAnimationFrame(tk)};tk()});
   const b=await R.stop();return [{blob:b,name:base(files[0].name)+'.'+extOf(R.mime)}]}},
 {id:'img-meta',cat:'photo',n:'Effacer les infos cachées',d:'Supprime la position GPS, la date et le modèle du téléphone avant de partager.',ic:'meta',kind:'image',accept:'image/*',multi:true,opts:()=>[],
  async run(files,o,ui){const outs=[];for(let i=0;i<files.length;i++){ui.prog(i/files.length,'Photo '+(i+1)+'/'+files.length);const img=await loadImage(files[i]);const t=typeOfFile(files[i]);outs.push({blob:await encodeImage(img,img.naturalWidth,img.naturalHeight,t,.95),name:base(files[i].name)+'_propre.'+EXT[t]})}return outs}},
 // GIF
 {id:'vid-gif',cat:'gif',n:'Vidéo → GIF',d:'Choisis un passage de ta vidéo et fais-en un GIF animé.',ic:'vidgif',kind:'video',accept:'video/*',
  opts:m=>{const D=m&&m.dur||10;return [{id:'start',l:'Début',t:'range',min:0,max:Math.max(0,+(D-.5).toFixed(1)),step:.1,v:0,f:fmtT,seek:true},{id:'len',l:'Durée du GIF',t:'range',min:1,max:Math.min(15,Math.max(1,Math.ceil(D))),step:.5,v:Math.min(3,Math.max(1,Math.floor(D))),f:v=>v+' s'},{id:'fps',l:'Fluidité',t:'seg',c:[[8,'8 i/s'],[12,'12 i/s'],[15,'15 i/s']],v:12},{id:'w',l:'Largeur',t:'seg',c:[[240,'240'],[360,'360'],[480,'480']],v:360}]},
  async run(files,o,ui){const v=await loadVideo(files[0]);v.muted=true;const w=v.videoWidth>=v.videoHeight?o.w:even(o.w*v.videoWidth/v.videoHeight);const h=even(w*v.videoHeight/v.videoWidth);
   const c=canvas(w,h);const x=c.getContext('2d',{willReadFrequently:true});const enc=new L.GifEncoder(w,h);const n=Math.max(1,Math.round(Math.min(o.len,v.duration-o.start)*o.fps));
   for(let i=0;i<n;i++){await seek(v,o.start+i/o.fps);x.drawImage(v,0,0,w,h);enc.addFrame(x.getImageData(0,0,w,h).data,1000/o.fps);ui.prog((i+1)/n,'Image '+(i+1)+'/'+n);if(i%3===0)await sleep(0)}
   v.remove();return [{blob:enc.finish(),name:base(files[0].name)+'.gif'}]}},
 {id:'photos-gif',cat:'gif',n:'Photos → GIF',d:'Assemble plusieurs photos en GIF animé, comme un mini diaporama.',ic:'photosgif',kind:'image',accept:'image/*',multi:true,
  opts:()=>[{id:'ms',l:'Temps par photo',t:'range',min:.1,max:3,step:.1,v:.6,f:v=>v.toFixed(1)+' s'},{id:'w',l:'Taille',t:'seg',c:[[320,'320'],[480,'480'],[640,'640']],v:480}],
  async run(files,o,ui){const imgs=[];for(const f of files)imgs.push(await loadImage(f));const f0=imgs[0];const [w,h]=fitSize(f0.naturalWidth,f0.naturalHeight,o.w);const c=canvas(w,h);const x=c.getContext('2d',{willReadFrequently:true});const enc=new L.GifEncoder(w,h);
   for(let i=0;i<imgs.length;i++){x.fillStyle='#000';x.fillRect(0,0,w,h);drawContain(x,imgs[i],imgs[i].naturalWidth,imgs[i].naturalHeight,w,h);enc.addFrame(x.getImageData(0,0,w,h).data,o.ms*1000);ui.prog((i+1)/imgs.length,'Photo '+(i+1)+'/'+imgs.length);await sleep(0)}
   return [{blob:enc.finish(),name:'diaporama.gif'}]}},
 {id:'gif-video',cat:'gif',n:'GIF → MP4',d:'Transforme un GIF en vraie vidéo, plus légère et partageable partout.',ic:'gifvid',kind:'gif',accept:'image/gif',rt:true,
  opts:()=>[{id:'loops',l:'Répétitions',t:'seg',c:[[1,'1 fois'],[2,'2 fois'],[3,'3 fois'],[5,'5 fois']],v:2}],
  async run(files,o,ui){ui.prog(0,'Lecture du GIF…');const g=L.decodeGif(await files[0].arrayBuffer());const [W,H]=[even(g.width),even(g.height)];const c=canvas(W,H);const x=c.getContext('2d');const fc=canvas(g.width,g.height);const fx=fc.getContext('2d');
   const R=recorder(c,30,[],4e6);const total=g.frames.reduce((a,f)=>a+f.delay,0)*o.loops;let el=0;
   const show=f=>{fx.putImageData(f.data,0,0);x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(fc,0,0,W,H)};show(g.frames[0]);R.start();
   for(let l=0;l<o.loops;l++)for(const f of g.frames){show(f);await sleep(f.delay);el+=f.delay;ui.prog(el/total,'Enregistrement… '+fmtT(el/1000)+' / '+fmtT(total/1000))}
   return [{blob:await R.stop(),name:base(files[0].name)+'.'+extOf(R.mime)}]}},
 {id:'gif-frames',cat:'gif',n:'Extraire les images d’un GIF',d:'Récupère chaque image du GIF en PNG.',ic:'frames',kind:'gif',accept:'image/gif',opts:()=>[],
  async run(files,o,ui){ui.prog(0,'Lecture du GIF…');const g=L.decodeGif(await files[0].arrayBuffer());const c=canvas(g.width,g.height);const x=c.getContext('2d');const outs=[];const n=g.frames.length;const pad=String(n).length;
   for(let i=0;i<n;i++){x.putImageData(g.frames[i].data,0,0);outs.push({blob:await toBlob(c,'image/png'),name:base(files[0].name)+'_'+String(i+1).padStart(pad,'0')+'.png'});ui.prog((i+1)/n,'Image '+(i+1)+'/'+n)}return outs}},
 // VIDÉO
 {id:'vid-convert',cat:'video',n:'Convertir en MP4',d:'Convertit tes vidéos (MOV, WebM…) en MP4 compatible partout.',ic:'video',kind:'video',accept:'video/*',rt:true,
  opts:()=>[{id:'q',l:'Qualité',t:'seg',c:[[8e6,'Haute'],[4e6,'Moyenne'],[2e6,'Légère']],v:8e6}],
  async run(files,o,ui){return [await processVideo(files[0],{vbps:o.q,max:1920},ui.prog)]}},
 {id:'vid-compress',cat:'video',n:'Compresser une vidéo',d:'Réduis le poids d’une vidéo pour l’envoyer facilement.',ic:'squeeze',kind:'video',accept:'video/*',rt:true,
  opts:m=>[{id:'max',l:'Résolution',t:'seg',c:[[1920,'1080p'],[1280,'720p'],[854,'480p']],v:1280},{id:'q',l:'Poids',t:'seg',c:[[1,'Normal'],[.6,'Léger'],[.35,'Très léger']],v:.6}],
  async run(files,o,ui){const bp={1920:6e6,1280:3e6,854:1.4e6}[o.max]*o.q;return [await processVideo(files[0],{vbps:bp,max:o.max,suffix:'_compressee'},ui.prog)]}},
 {id:'vid-trim',cat:'video',n:'Couper une vidéo',d:'Garde seulement le passage que tu veux.',ic:'cut',kind:'video',accept:'video/*',rt:true,
  opts:m=>{const D=m&&m.dur||10;return [{id:'start',l:'Début',t:'range',min:0,max:+D.toFixed(1),step:.1,v:0,f:fmtT,seek:true},{id:'end',l:'Fin',t:'range',min:0,max:+D.toFixed(1),step:.1,v:+D.toFixed(1),f:fmtT,seek:true}]},
  check:o=>o.end-o.start<.3?'La fin doit être après le début.':'',
  async run(files,o,ui){return [await processVideo(files[0],{start:o.start,end:o.end,vbps:8e6,suffix:'_coupee'},ui.prog)]}},
 {id:'vid-shorts',cat:'video',n:'Vidéo au format Shorts',d:'Passe une vidéo horizontale en 9:16 avec fond flou, prête pour Shorts et TikTok.',ic:'shorts',kind:'video',accept:'video/*',rt:true,
  opts:()=>[{id:'bg',l:'Fond',t:'seg',c:[['blur','Flou'],['black','Noir']],v:'blur'},{id:'max',l:'Qualité',t:'seg',c:[[1080,'1080×1920'],[720,'720×1280']],v:1080}],
  async run(files,o,ui){return [await processVideo(files[0],{shorts:true,bg:o.bg,max:o.max,vbps:o.max>=1080?8e6:4e6,suffix:'_shorts'},ui.prog)]}},
 {id:'vid-frame',cat:'video',n:'Capturer une image',d:'Choisis le moment exact et récupère l’image en pleine qualité.',ic:'camera',kind:'video',accept:'video/*',
  opts:m=>{const D=m&&m.dur||10;return [{id:'t',l:'Moment',t:'range',min:0,max:Math.max(0,+(D-.05).toFixed(2)),step:.05,v:0,f:fmtT,seek:true},{id:'fmt',l:'Format',t:'seg',c:[['image/jpeg','JPG'],['image/png','PNG']],v:'image/jpeg'}]},
  async run(files,o,ui){const v=await loadVideo(files[0]);v.muted=true;await seek(v,o.t);const c=canvas(v.videoWidth,v.videoHeight);c.getContext('2d').drawImage(v,0,0);v.remove();return [{blob:await toBlob(c,o.fmt,.95),name:base(files[0].name)+'_'+o.t.toFixed(1).replace('.','-')+'s.'+EXT[o.fmt]}]}},
 {id:'vid-audio',cat:'video',n:'Extraire l’audio',d:'Récupère le son d’une vidéo (musique, voix…).',ic:'note',kind:'video',accept:'video/*',
  opts:()=>[{id:'fmt',l:'Format',t:'seg',c:[['m4a','M4A (léger)'],['wav','WAV (qualité max)']],v:'m4a'}],
  async run(files,o,ui){ui.prog(.1,'Lecture du son…');let ab;try{ab=await decodeAudio(files[0])}catch(e){return [await recordElementAudio(files[0],ui.prog)]}return [await audioOut(ab,o.fmt,0,null,base(files[0].name),ui.prog)]}},
 {id:'vid-mute',cat:'video',n:'Enlever le son',d:'Garde l’image et retire complètement le son de la vidéo.',ic:'mute',kind:'video',accept:'video/*',rt:true,opts:()=>[],
  async run(files,o,ui){return [await processVideo(files[0],{audio:false,vbps:8e6,suffix:'_sans_son'},ui.prog)]}},
 // AUDIO
 {id:'aud-convert',cat:'audio',n:'Convertir un audio',d:'MP3, M4A, WAV… vers WAV ou M4A.',ic:'convert',kind:'audio',accept:'audio/*,video/*',
  opts:()=>[{id:'fmt',l:'Format',t:'seg',c:[['m4a','M4A'],['wav','WAV']],v:'m4a'}],
  async run(files,o,ui){ui.prog(.1,'Lecture…');const ab=await decodeAudio(files[0]);return [await audioOut(ab,o.fmt,0,null,base(files[0].name),ui.prog)]}},
 {id:'aud-trim',cat:'audio',n:'Couper un audio',d:'Garde juste le passage voulu, idéal pour une sonnerie ou un son de Short.',ic:'wavecut',kind:'audio',accept:'audio/*,video/*',
  opts:m=>{const D=m&&m.dur||10;return [{id:'start',l:'Début',t:'range',min:0,max:+D.toFixed(1),step:.1,v:0,f:fmtT,seek:true},{id:'end',l:'Fin',t:'range',min:0,max:+D.toFixed(1),step:.1,v:+D.toFixed(1),f:fmtT,seek:true},{id:'fade',l:'Fondu',t:'seg',c:[[0,'Aucun'],[1,'Entrée + sortie']],v:0},{id:'fmt',l:'Format',t:'seg',c:[['m4a','M4A'],['wav','WAV']],v:'m4a'}]},
  check:o=>o.end-o.start<.2?'La fin doit être après le début.':'',
  async run(files,o,ui){ui.prog(.1,'Lecture…');let ab=await decodeAudio(files[0]);if(o.fade){ab=fadeCopy(ab,o.start,o.end);return [await audioOut(ab,o.fmt,0,null,base(files[0].name)+'_extrait',ui.prog)]}return [await audioOut(ab,o.fmt,o.start,o.end,base(files[0].name)+'_extrait',ui.prog)]}},
 {id:'aud-concat',cat:'audio',n:'Fusionner des audios',d:'Mets plusieurs sons bout à bout dans un seul fichier.',ic:'link',kind:'audio',accept:'audio/*,video/*',multi:true,min:2,order:true,
  opts:()=>[{id:'gap',l:'Pause entre les sons',t:'seg',c:[[0,'Aucune'],[.5,'0,5 s'],[1,'1 s']],v:0},{id:'fmt',l:'Format',t:'seg',c:[['m4a','M4A'],['wav','WAV']],v:'m4a'}],
  async run(files,o,ui){const bufs=[];for(let i=0;i<files.length;i++){ui.prog(i/files.length*.5,'Lecture '+(i+1)+'/'+files.length);bufs.push(await decodeAudio(files[i]))}
   const ac=getAC();const sr=ac.sampleRate,ch=Math.min(2,Math.max(...bufs.map(b=>b.numberOfChannels)));const gap=Math.round(o.gap*sr);const len=bufs.reduce((a,b)=>a+b.length,0)+gap*(bufs.length-1);
   const out=ac.createBuffer(ch,len,sr);let off=0;bufs.forEach(b=>{for(let c=0;c<ch;c++)out.getChannelData(c).set(b.getChannelData(Math.min(c,b.numberOfChannels-1)),off);off+=b.length+gap});
   return [await audioOut(out,o.fmt,0,null,'fusion',ui.prog)]}},
 // PDF
 {id:'img-pdf',cat:'pdf',n:'Photos → PDF',d:'Rassemble tes photos ou scans dans un seul PDF, dans l’ordre choisi.',ic:'pdf',kind:'image',accept:'image/*',multi:true,order:true,
  opts:()=>[{id:'page',l:'Pages',t:'seg',c:[['a4','A4'],['img','Taille photo']],v:'a4'},{id:'q',l:'Qualité',t:'seg',c:[[.9,'Haute'],[.75,'Moyenne'],[.55,'Légère']],v:.75}],
  async run(files,o,ui){const pages=[];for(let i=0;i<files.length;i++){ui.prog(i/files.length,'Page '+(i+1)+'/'+files.length);const j=await imgToJpegBytes(files[i],o.q>=.9?3000:2000,o.q);const land=j.w>j.h;const [pw,ph]=o.page==='a4'?(land?[841.89,595.28]:[595.28,841.89]):[j.w*.75,j.h*.75];pages.push({jpeg:j.bytes,w:j.w,h:j.h,pw,ph})}
   ui.prog(1,'Création du PDF…');return [{blob:L.pdfFromJpegs(pages),name:'document.pdf'}]}},
 // ARCHIVES
 {id:'unzip',cat:'zip',n:'Décompresser un ZIP',d:'Ouvre un fichier ZIP et récupère ce qu’il contient.',ic:'unzip',kind:'any',accept:'.zip,application/zip,application/x-zip-compressed',opts:()=>[],
  async run(files,o,ui){const r=await L.unzip(files[0],p=>ui.prog(p,'Extraction…'));if(!r.length)throw new Error('Le ZIP est vide.');const bad=r.filter(x=>x.error);if(bad.length)ui.note(bad.length+' fichier(s) ignoré(s) : '+bad.map(b=>b.name+' ('+b.error+')').join(', '));return r.filter(x=>x.blob).map(x=>({blob:x.blob,name:x.name.split('/').pop(),path:x.name}))}},
 {id:'zip',cat:'zip',n:'Créer un ZIP',d:'Regroupe plusieurs fichiers dans une seule archive.',ic:'zip',kind:'any',accept:'*/*',multi:true,
  opts:()=>[{id:'name',l:'Nom de l’archive',t:'text',v:'archive'}],
  async run(files,o,ui){return [{blob:await L.zip(files.map(f=>({name:f.name,blob:f})),p=>ui.prog(p,'Compression…')),name:base(o.name||'archive')+'.zip'}]}},
];
function fadeCopy(ab,from,to){const ac=getAC();const sr=ab.sampleRate;const s0=Math.floor(from*sr),s1=Math.min(ab.length,Math.floor(to*sr));const n=s1-s0;const out=ac.createBuffer(ab.numberOfChannels,n,sr);const f=Math.min(Math.floor(sr*1.5),Math.floor(n/3));
 for(let c=0;c<ab.numberOfChannels;c++){const src=ab.getChannelData(c).subarray(s0,s1);const d=out.getChannelData(c);d.set(src);for(let i=0;i<f;i++){const g=i/f;d[i]*=g;d[n-1-i]*=g}}return out}

/* ---------- interface ---------- */
const catOf=k=>CATS.find(c=>c.k===k);
let state=null;
function home(){
 state=null;cleanup();
 const q=(home.q||'').trim().toLowerCase();
 const list=T.filter(t=>!q||(t.n+' '+t.d+' '+catOf(t.cat).n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
 app.innerHTML=`<div class="scr home"><header class="hero"><div class="logo">${LOGO}</div><div><h1>ToolBox</h1><p>${T.length} outils · tout se fait sur ton téléphone</p></div></header>
 <label class="search">${icon('search',20)}<input id="q" placeholder="Rechercher un outil…" value="${esc(home.q||'')}" autocomplete="off" enterkeyhint="search"></label>
 ${CATS.map(c=>{const ts=list.filter(t=>t.cat===c.k);if(!ts.length)return'';return `<section><h2><i style="background:linear-gradient(135deg,${c.g[0]},${c.g[1]})"></i>${c.n}</h2><div class="grid">${ts.map(t=>`<button class="tile" data-t="${t.id}" style="--a:${c.g[0]};--b:${c.g[1]}"><span class="ti">${icon(t.ic,28,`url(#g-${c.k})`)}</span><span class="tn">${esc(t.n)}</span></button>`).join('')}</div></section>`}).join('')}
 ${list.length?'':'<p class="empty">Aucun outil trouvé.</p>'}
 <p class="foot">Tes fichiers ne quittent jamais ton téléphone.<br>Aucun envoi sur internet.</p></div>`;
 const qi=$('#q');qi.oninput=()=>{home.q=qi.value;const pos=qi.selectionStart;home();const n=$('#q');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
 app.querySelectorAll('.tile').forEach(b=>b.onclick=()=>openTool(b.dataset.t));
 app.scrollTop=home.scroll||0;
}
function cleanup(){urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();document.querySelectorAll('.hiddenmedia').forEach(v=>v.remove())}
function openTool(id){home.scroll=app.scrollTop;const t=T.find(x=>x.id===id);state={t,files:[],meta:null,o:{},busy:false,outs:null};initOpts();render();app.scrollTop=0;history.pushState({t:id},'')}
window.addEventListener('popstate',()=>{if(state&&!state.busy)home();else if(state&&state.busy)history.pushState({},'')});
function initOpts(){const o={};state.t.opts(state.meta).forEach(op=>{o[op.id]=op.v});state.o=o}
const kindWord={image:'photo',video:'vidéo',audio:'audio',gif:'GIF',any:'fichier'};
function render(){
 const {t}=state;const c=catOf(t.cat);
 document.documentElement.style.setProperty('--a',c.g[0]);document.documentElement.style.setProperty('--b',c.g[1]);
 const word=kindWord[t.kind];const plural=t.multi?(t.kind==='image'?'des photos':t.kind==='audio'?'des audios':'des fichiers'):(t.kind==='image'?'une photo':t.kind==='video'?'une vidéo':t.kind==='audio'?'un audio':t.kind==='gif'?'un GIF':'un fichier');
 app.innerHTML=`<div class="scr tool"><div class="bar"><button class="back" id="back">${icon('back',24)}</button><span>${c.n}</span></div>
 <div class="thead"><div class="big-ic">${icon(t.ic,34,'#fff')}</div><h1>${esc(t.n)}</h1><p>${esc(t.d)}</p></div>
 <div id="files"></div><div id="opts"></div><div id="act"></div><div id="res"></div></div>`;
 $('#back').onclick=()=>{if(state.busy)return;history.back()};
 renderFiles(plural);renderOpts();renderAct();
}
function pick(add){const inp=document.createElement('input');inp.type='file';inp.accept=state.t.accept;if(state.t.multi)inp.multiple=true;inp.onchange=async()=>{const fs=[...inp.files];if(!fs.length)return;state.files=add?state.files.concat(fs):fs;state.outs=null;await probe();render();};inp.click()}
async function probe(){
 const f=state.files[0];state.meta=null;if(!f)return;
 try{if(state.t.kind==='video'){const v=await loadVideo(f);state.meta={dur:v.duration,w:v.videoWidth,h:v.videoHeight};v.remove()}
  else if(state.t.kind==='audio'){const a=document.createElement(f.type.startsWith('video')?'video':'audio');a.preload='metadata';a.src=mkURL(f);await once(a,'loadedmetadata');state.meta={dur:isFinite(a.duration)?a.duration:60}}
  else if(state.t.kind==='image'){const img=await loadImage(f);state.meta={w:img.naturalWidth,h:img.naturalHeight}}}
 catch(e){toast('Ce fichier ne peut pas être lu sur cet appareil.')}
 initOpts();
}
function renderFiles(plural){
 const {t,files}=state;const el=$('#files');
 if(!files.length){el.innerHTML=`<button class="drop" id="pick"><span class="plus">${icon('plus',30,'#fff')}</span><b>Choisir ${plural}</b><small>${t.multi?'Tu peux en sélectionner plusieurs':'Depuis Photos ou Fichiers'}</small></button>`;$('#pick').onclick=()=>pick(false);return}
 const f=files[0];let prev='';
 if(!t.multi){const u=mkURL(f);
  if(t.kind==='image'||t.kind==='gif')prev=`<img src="${u}" alt="">`;
  else if(t.kind==='video')prev=`<video id="pv" src="${u}" playsinline controls preload="metadata"></video>`;
  else if(t.kind==='audio')prev=`<${f.type.startsWith('video')?'video class="aud"':'audio'} id="pv" src="${u}" controls preload="metadata"></${f.type.startsWith('video')?'video':'audio'}>`}
 el.innerHTML=`<div class="card fcard">${prev?`<div class="prev">${prev}</div>`:''}
 ${t.multi?`<div class="flist">${files.map((f,i)=>`<div class="frow">${f.type.startsWith('image/')?`<img src="${mkURL(f)}" alt="">`:`<span class="fi">${icon('file',20)}</span>`}<span class="fn">${esc(f.name)}<small>${fmtSize(f.size)}</small></span>${t.order&&files.length>1?`<button class="mini" data-up="${i}" ${i?'':'disabled'}>↑</button>`:''}<button class="mini" data-rm="${i}">${icon('x',16)}</button></div>`).join('')}</div>`:
 `<div class="finfo"><b>${esc(f.name)}</b><small>${fmtSize(f.size)}${state.meta&&state.meta.w?' · '+state.meta.w+'×'+state.meta.h:''}${state.meta&&state.meta.dur?' · '+fmtT(state.meta.dur):''}</small></div>`}
 <div class="frow2"><button class="ghost" id="chg">${t.multi?'Tout remplacer':'Changer de fichier'}</button>${t.multi?`<button class="ghost" id="add">${icon('plus',18)} Ajouter</button>`:''}</div></div>`;
 $('#chg').onclick=()=>pick(false);const a=$('#add');if(a)a.onclick=()=>pick(true);
 el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{state.files.splice(+b.dataset.rm,1);state.outs=null;render()});
 el.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const i=+b.dataset.up;const f=state.files;[f[i-1],f[i]]=[f[i],f[i-1]];render()});
}
function renderOpts(){
 const el=$('#opts');if(!state.files.length){el.innerHTML='';return}
 const ops=state.t.opts(state.meta).filter(op=>!op.if||op.if(state.o));if(!ops.length){el.innerHTML='';return}
 el.innerHTML=`<div class="card opts">${ops.map(op=>{const v=state.o[op.id];
  if(op.t==='seg')return `<div class="op"><div class="ol">${op.l}${op.hint?`<em>${esc(op.hint(v))}</em>`:''}</div><div class="seg">${op.c.map(([cv,cl])=>`<button data-o="${op.id}" data-v="${cv}" class="${String(cv)===String(v)?'on':''}">${cl}</button>`).join('')}</div></div>`;
  if(op.t==='range')return `<div class="op"><div class="ol">${op.l}<em id="rv-${op.id}">${op.f?op.f(v):v}</em></div><input type="range" data-r="${op.id}" min="${op.min}" max="${op.max}" step="${op.step}" value="${v}"></div>`;
  if(op.t==='text')return `<div class="op"><div class="ol">${op.l}</div><input class="txt" data-x="${op.id}" value="${esc(v)}" maxlength="60"></div>`;}).join('')}</div>`;
 el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const op=ops.find(x=>x.id===b.dataset.o);const raw=b.dataset.v;const val=op.c.find(c=>String(c[0])===raw)[0];state.o[op.id]=val;renderOpts()});
 el.querySelectorAll('[data-r]').forEach(r=>r.oninput=()=>{const op=ops.find(x=>x.id===r.dataset.r);const v=+r.value;state.o[op.id]=v;$('#rv-'+op.id).textContent=op.f?op.f(v):v;if(op.seek){const pv=$('#pv');if(pv&&pv.readyState>=1){try{pv.pause();pv.currentTime=v}catch(e){}}}const ch=state.t.check&&state.t.check(state.o);const w=$('#warn');if(w)w.textContent=ch||''});
 el.querySelectorAll('[data-x]').forEach(r=>r.oninput=()=>{state.o[r.dataset.x]=r.value});
}
function renderAct(){
 const el=$('#act');const {t,files}=state;if(!files.length){el.innerHTML='';return}
 const need=t.min||1;
 el.innerHTML=`<div id="warn" class="warn"></div><button class="go" id="go" ${files.length<need?'disabled':''}>${files.length<need?`Ajoute au moins ${need} fichiers`:'Lancer'}</button>${t.rt?'<p class="rt">⏱ Traitement en temps réel : garde l’appli ouverte et l’écran allumé.</p>':''}`;
 $('#go').onclick=run;
}
async function run(){
 const {t}=state;if(state.busy)return;const ch=t.check&&t.check(state.o);if(ch){$('#warn').textContent=ch;return}
 try{getAC()}catch(e){}
 state.busy=true;const pv=$('#pv');if(pv)pv.pause();
 const el=$('#act');el.innerHTML=`<div class="card prog"><div class="pl"><span id="pl">Préparation…</span><b id="pp">0 %</b></div><div class="pb"><i id="pbi"></i></div>${t.rt?'<p class="rt">⏱ Garde l’appli ouverte pendant le traitement.</p>':''}</div>`;
 $('#res').innerHTML='';document.querySelectorAll('#opts button,#opts input,#files button').forEach(b=>b.disabled=true);
 let wake=null;try{wake=await navigator.wakeLock.request('screen')}catch(e){}
 const notes=[];const ui={prog:(p,l)=>{p=Math.max(0,Math.min(1,p||0));const i=$('#pbi');if(i)i.style.width=(p*100).toFixed(1)+'%';const pp=$('#pp');if(pp)pp.textContent=Math.round(p*100)+' %';if(l){const pl=$('#pl');if(pl)pl.textContent=l}},note:m=>notes.push(m)};
 const t0=performance.now();
 try{const outs=await t.run(state.files,state.o,ui);state.outs=outs;state.busy=false;showResults(outs,notes,(performance.now()-t0)/1000)}
 catch(e){state.busy=false;console.error(e);render();$('#res').innerHTML=`<div class="card err"><b>Oups…</b><p>${esc(e.message||'Une erreur est survenue.')}</p></div>`}
 finally{state.busy=false;try{wake&&wake.release()}catch(e){}}
}
function showResults(outs,notes,secs){
 render();const res=$('#res');const inSize=state.files.reduce((a,f)=>a+f.size,0),outSize=outs.reduce((a,o)=>a+o.blob.size,0);
 const pct=Math.round((1-outSize/inSize)*100);
 const one=outs.length===1?outs[0]:null;let prev='';
 if(one){const u=mkURL(one.blob);const ty=one.blob.type;
  if(ty.startsWith('image/'))prev=`<img src="${u}" alt="">`;else if(ty.startsWith('video/'))prev=`<video src="${u}" playsinline controls></video>`;else if(ty.startsWith('audio/'))prev=`<audio src="${u}" controls></audio>`;
  else prev=`<div class="docic">${icon(ty.includes('pdf')?'pdf':'zip',54,'#fff')}</div>`}
 res.innerHTML=`<div class="card done"><div class="dh"><span class="ok">${icon('check',22,'#fff')}</span><div><b>C’est prêt !</b><small>${outs.length>1?outs.length+' fichiers · ':''}${fmtSize(outSize)}${inSize&&state.files.length?` · avant ${fmtSize(inSize)}${pct>0?` <em class="gain">−${pct} %</em>`:''}`:''}</small></div></div>
 ${notes.map(n=>`<p class="note">${esc(n)}</p>`).join('')}
 ${one?`<div class="prev">${prev}</div><div class="fname">${esc(one.name)}</div><div class="frow2"><button class="go sm" data-s="0">${icon('share',20,'#fff')} Enregistrer</button><button class="ghost" data-d="0">${icon('down',18)} Télécharger</button></div>`:
 `<div class="flist">${outs.map((o,i)=>`<div class="frow">${o.blob.type.startsWith('image/')?`<img src="${mkURL(o.blob)}" alt="">`:`<span class="fi">${icon('file',20)}</span>`}<span class="fn">${esc(o.path||o.name)}<small>${fmtSize(o.blob.size)}</small></span><button class="mini" data-s="${i}">${icon('share',16)}</button></div>`).join('')}</div>
 <div class="frow2">${outs.length<=10&&outs.every(o=>/^(image|video)\//.test(o.blob.type))?`<button class="go sm" id="all">${icon('share',20,'#fff')} Tout enregistrer</button>`:''}<button class="ghost" id="allzip">${icon('zip',18)} Tout en ZIP</button></div>`}
 <button class="ghost again" id="again">Recommencer</button></div>`;
 res.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>save([outs[+b.dataset.s]]));
 res.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>download(outs[+b.dataset.d]));
 const all=$('#all');if(all)all.onclick=()=>save(outs);
 const az=$('#allzip');if(az)az.onclick=async()=>{az.disabled=true;az.textContent='Compression…';const z=await L.zip(outs.map(o=>({name:o.name,blob:o.blob})));az.disabled=false;az.innerHTML=icon('zip',18)+' Tout en ZIP';download({blob:z,name:'toolbox.zip'})};
 $('#again').onclick=()=>{state.files=[];state.meta=null;state.outs=null;initOpts();render();app.scrollTop=0};
 setTimeout(()=>res.scrollIntoView({behavior:'smooth',block:'start'}),50);
}
async function save(list){
 const files=list.map(o=>new File([o.blob],o.name,{type:o.blob.type||'application/octet-stream'}));
 if(navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files});return}catch(e){if(e&&e.name==='AbortError')return}}
 list.forEach(download);
}
function download(o){const a=document.createElement('a');a.href=mkURL(o.blob);a.download=o.name;document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),100);toast('Téléchargé : '+o.name)}
let tt;function toast(m){document.querySelectorAll('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),2800)}

const LOGO=`<svg viewBox="0 0 64 64" width="56" height="56"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5f9e"/><stop offset=".5" stop-color="#b65cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="18" fill="url(#lg1)"/><path d="M14 27h36v21a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="#fff" opacity=".95"/><path d="M24 27v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5" fill="none" stroke="#fff" stroke-width="4"/><rect x="12" y="25" width="40" height="9" rx="3" fill="#fff"/><rect x="28" y="31" width="8" height="7" rx="2" fill="#b65cff"/></svg>`;

window.__tb={T,L,state:()=>state,openTool,home};
home();
})();
