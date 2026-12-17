import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
{
const $=id=>document.getElementById(id);
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const DPR=Math.min(devicePixelRatio||1,2);renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.45;
const cam=new THREE.PerspectiveCamera(36,1,.1,200);

// ---------- background
{const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#3aa8ff');gr.addColorStop(.6,'#9fe3ff');gr.addColorStop(1,'#fff3c9');g.fillStyle=gr;g.fillRect(0,0,512,1024);
 g.fillStyle='rgba(255,255,255,.85)';[[90,250,60],[150,230,75],[210,260,50],[380,380,45],[430,365,60],[470,390,40]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;}

const M=(color,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:o.r??.45,metalness:o.m??0,clearcoat:o.cc??.3,clearcoatRoughness:.3});
function add(parent,geo,mat,{pos=[0,0,0],rot=[0,0,0],scale=[1,1,1],shadow=true}={}){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scale);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;}
const box=(w,h,d,r=.12)=>new RoundedBoxGeometry(w,h,d,4,r);

// ---------- lights
scene.add(new THREE.HemisphereLight('#ffffff','#6a7a9a',.7));
const sun=new THREE.DirectionalLight('#fff4e0',2.0);sun.position.set(-8,14,14);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-10});sun.shadow.radius=4;sun.shadow.bias=-.0005;scene.add(sun);
const rim=new THREE.DirectionalLight('#bfe6ff',.6);rim.position.set(8,4,-6);scene.add(rim);

// ---------- scenery
add(scene,box(30,1.6,10,.5),M('#5fd35a'),{pos:[0,-8.1,-1]});
add(scene,box(30,3,9.6,.4),M('#9a6338'),{pos:[0,-10,-1]});
[[-9,-6.5,-14,7,'#2f9e45'],[8,-7,-12,6,'#5fd35a'],[0,-8,-18,9,'#2f9e45']].forEach(([x,y,z,r,c])=>add(scene,new THREE.SphereGeometry(r,32,24),M(c),{pos:[x,y,z],shadow:false}));
const tree=(x,z,s)=>{add(scene,new THREE.CylinderGeometry(.18*s,.24*s,1.6*s,12),M('#7a4a24'),{pos:[x,-7.3+.8*s,z]});
 add(scene,new THREE.SphereGeometry(1.1*s,24,18),M('#3dbb55'),{pos:[x,-7.3+2.2*s,z]});add(scene,new THREE.SphereGeometry(.8*s,24,18),M('#57d36a'),{pos:[x+.5*s,-7.3+2.9*s,z+.2]});};
tree(-4.6,-2.5,1.1);tree(4.7,-3,1.25);tree(-5.6,-6,1.4);tree(5.8,-7,1.2);

// ---------- tower (visual + colliders)
const stone=M('#8a93b8',{r:.8,cc:0}),stoneD=M('#5b6390',{r:.9,cc:0});
{const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.fillStyle='#3d4470';g.fillRect(0,0,256,512);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=4;
 for(let y=0;y<512;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();for(let x=(y/32)%2*32;x<256;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;add(scene,box(5.6,12.2,.3,.1),new THREE.MeshStandardMaterial({map:t,roughness:.9}),{pos:[0,-.9,-.75]});}
const rects=[]; // static colliders [x0,y0,x1,y1]
const wall=(x,y,w,h)=>{add(scene,box(w,h,1.7,.14),stone,{pos:[x,y,0]});rects.push([x-w/2,y-h/2,x+w/2,y+h/2]);};
wall(-3.0,-.9,.55,12.6);wall(3.0,-.9,.55,12.6);wall(0,-7.25,6.5,.5);wall(0,-.2,.28,3.6);
[-3,3].forEach(x=>add(scene,box(.75,.6,1.8,.12),stoneD,{pos:[x,5.65,0]}));

// ---------- pins
const pinMat=new THREE.MeshPhysicalMaterial({color:'#ffd35a',metalness:1,roughness:.18,clearcoat:1});
const PINS=[];
function pin(x1,x2,y,side){const L=x2-x1,cx=(x1+x2)/2,g=new THREE.Group();scene.add(g);
 add(g,new THREE.CylinderGeometry(.13,.13,L,24),pinMat,{pos:[cx,y,.25],rot:[0,0,Math.PI/2]});
 const hx=side>0?x2+.5:x1-.5;add(g,new THREE.TorusGeometry(.42,.13,16,40),pinMat,{pos:[hx,y,.25]});
 const p={g,x1,x2,y,side,hx,off:0,state:'in',L};PINS.push(p);return p;}
pin(-2.75,2.75,1.75,1);   // 0 : or
pin(-2.75,-.15,-2.15,-1); // 1 : lave
pin(.15,2.75,-2.15,1);    // 2 : eau
const SOLUTION=[2,1,0];
const pinRect=p=>[p.x1+p.off,p.y-.13,p.x2+p.off,p.y+.13];

// ---------- hero
const hero=new THREE.Group();scene.add(hero);
const HX=1.2,HY=-7.0;hero.position.set(HX,HY,.1);
const heroMats=[];const hm=c=>{const m=M(c,{r:.6,cc:.1});heroMats.push(m);return m};
const skin=hm('#ffc9a3'),shirt=hm('#ff7a2f'),pants=hm('#2f5fd6'),shoe=hm('#ffffff'),hair=hm('#6b3a1e'),capM=hm('#2fb0ff');
[-.26,.26].forEach(x=>{add(hero,new THREE.CapsuleGeometry(.17,.35,6,16),pants,{pos:[x,.42,0]});add(hero,new THREE.SphereGeometry(.25,20,14),shoe,{pos:[x,.14,.08],scale:[1,.65,1.35]})});
const body=add(hero,new THREE.CapsuleGeometry(.48,.45,8,24),shirt,{pos:[0,1.12,0],scale:[1,1,.85]});
const arms=[-1,1].map(sx=>{const a=new THREE.Group();a.position.set(sx*.45,1.35,0);a.rotation.z=sx*-2.35;hero.add(a);
 add(a,new THREE.CapsuleGeometry(.13,.45,6,12),shirt,{pos:[0,.32,0]});add(a,new THREE.SphereGeometry(.17,16,12),skin,{pos:[0,.7,0]});a.userData.sx=sx;return a});
const head=new THREE.Group();head.position.set(0,2.35,0);hero.add(head);
add(head,new THREE.SphereGeometry(.92,40,32),skin,{scale:[1,.95,.92]});
[-1,1].forEach(sx=>add(head,new THREE.SphereGeometry(.2,16,12),skin,{pos:[sx*.9,-.05,0],scale:[.6,1,1]}));
[[0,.5,-.1,.9,[1.02,.72,1]],[-.45,.55,.45,.36,[1.2,.6,1]],[.2,.62,.5,.34,[1.3,.55,1]]].forEach(([x,y,z,r,sc])=>add(head,new THREE.SphereGeometry(r,24,18),hair,{pos:[x,y,z],scale:sc}));
add(head,new THREE.SphereGeometry(.95,32,24,0,Math.PI*2,0,Math.PI/2.3),capM,{pos:[0,.18,0]});
add(head,new THREE.CylinderGeometry(.55,.55,.07,32,1,false,0,Math.PI),capM,{pos:[0,.5,.45],rot:[.35,0,0],scale:[1,1,1.1]});
const white=new THREE.MeshBasicMaterial({color:'#fff'}),iris=new THREE.MeshBasicMaterial({color:'#2b5fd9'}),pupil=new THREE.MeshBasicMaterial({color:'#0a0a14'});
const eyes=[-1,1].map(sx=>{const e=new THREE.Group();e.position.set(sx*.34,-.02,.8);head.add(e);
 add(e,new THREE.SphereGeometry(1,24,16),white,{scale:[.24,.28,.12],shadow:false});
 add(e,new THREE.SphereGeometry(1,24,16),iris,{pos:[0,-.02,.07],scale:[.16,.21,.08],shadow:false});
 add(e,new THREE.SphereGeometry(1,16,12),pupil,{pos:[0,-.03,.12],scale:[.085,.11,.05],shadow:false});
 add(e,new THREE.SphereGeometry(1,12,8),white,{pos:[-.06,.08,.16],scale:[.065,.075,.03],shadow:false});
 const brow=add(e,new THREE.CapsuleGeometry(.035,.2,4,8),new THREE.MeshBasicMaterial({color:'#3a2214'}),{pos:[0,.38,.08],rot:[0,0,sx*(Math.PI/2-.35)],shadow:false});
 e.userData={sx,brow};return e});
[-1,1].forEach(sx=>add(head,new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:'#ff7f9a',transparent:true,opacity:.45}),{pos:[sx*.55,-.35,.68],scale:[.17,.09,.05],shadow:false}));
const mouthO=add(head,new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:'#5a0f1c'}),{pos:[0,-.45,.84],scale:[.15,.17,.06],shadow:false});
const smile=add(head,new THREE.TorusGeometry(.17,.045,8,24,Math.PI),new THREE.MeshBasicMaterial({color:'#5a0f1c'}),{pos:[0,-.38,.86],rot:[0,0,Math.PI],shadow:false});smile.visible=false;
const sweat=add(head,new THREE.SphereGeometry(.11,16,12),new THREE.MeshStandardMaterial({color:'#9fe3ff',emissive:'#4fc3ff',emissiveIntensity:.4}),{pos:[.85,.35,.45],scale:[1,1.4,1],shadow:false});
head.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
hero.rotation.y=-.18;
const heroCircles=[[HX,HY+2.35,.88],[HX,HY+1.12,.55],[HX,HY+.4,.42]];
const heroBase=heroMats.map(m=>m.color.clone());

// ---------- particles
const R=.16,D=2*R,N=400;
const px=new Float32Array(N),py=new Float32Array(N),ox=new Float32Array(N),oy=new Float32Array(N),pz=new Float32Array(N),ra=new Float32Array(N),rb=new Float32Array(N);
const ty=new Int8Array(N);let n=0;
const GOLD=0,WATER=1,LAVA=2,ROCK=3,DEAD=-1;
const damp=[.996,.999,.975,.99];const FR=[.92,.995,.9,.85];
const meshes=[];
const coinGeo=new THREE.CylinderGeometry(.24,.24,.08,24);
meshes[GOLD]=new THREE.InstancedMesh(coinGeo,new THREE.MeshPhysicalMaterial({color:'#ffc21a',metalness:1,roughness:.22,clearcoat:.6}),N);meshes[GOLD].castShadow=true;
meshes[WATER]=new THREE.InstancedMesh(new THREE.SphereGeometry(R*1.7,14,10),new THREE.MeshPhysicalMaterial({color:'#2bb3ff',roughness:.05,clearcoat:1,transparent:true,opacity:.7,depthWrite:false}),N);
meshes[LAVA]=new THREE.InstancedMesh(new THREE.SphereGeometry(R*1.6,14,10),new THREE.MeshStandardMaterial({color:'#ff5a14',emissive:'#ff3a00',emissiveIntensity:.9,roughness:.4}),N);
meshes[ROCK]=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(R*1.25,0),new THREE.MeshStandardMaterial({color:'#6d6f80',roughness:.95,flatShading:true}),N);meshes[ROCK].castShadow=true;
meshes.forEach(m=>{m.frustumCulled=false;m.receiveShadow=true;scene.add(m)});
const lavaLight=new THREE.PointLight('#ff6a1a',10,7);scene.add(lavaLight);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function fill(t,x0,x1,y0,rows){const cols=Math.floor((x1-x0)/D);for(let j=0;j<rows;j++)for(let i=0;i<cols-(j%2);i++){
 const x=x0+R+i*D+(j%2)*R+(rnd()-.5)*.02,y=y0+R+j*D*.9;px[n]=ox[n]=x;py[n]=oy[n]=y;ty[n]=t;pz[n]=(rnd()-.5)*.9;ra[n]=rnd()*6.3;rb[n]=rnd()*6.3;n++;}}
let goldTotal=0,need=0;
function setupParticles(){n=0;seed=7;
 fill(GOLD,-2.72,2.72,1.9,6);goldTotal=n;
 fill(WATER,.15,2.72,-2.0,10);
 fill(LAVA,-2.72,-.15,-2.0,6);
 need=Math.round(goldTotal*.45);}

// spatial grid
const GX0=-3.2,GY0=-7.6,CS=D,GW=Math.ceil(6.4/CS),GH=Math.ceil(14/CS);
const headA=new Int32Array(GW*GH),nextA=new Int32Array(N);
function collideRect(i,r){const cx=Math.min(Math.max(px[i],r[0]),r[2]),cy=Math.min(Math.max(py[i],r[1]),r[3]);
 let dx=px[i]-cx,dy=py[i]-cy,d2=dx*dx+dy*dy;
 if(d2>=R*R)return;
 if(d2>1e-10){const d=Math.sqrt(d2),k=(R-d)/d;px[i]+=dx*k;py[i]+=dy*k;
  // friction: kill tangential velocity a little
  const nx=dx/d,ny=dy/d,vx=px[i]-ox[i],vy=py[i]-oy[i],vn=vx*nx+vy*ny,tx=vx-vn*nx,ty2=vy-vn*ny;const fr=FR[ty[i]];ox[i]=px[i]-(tx*fr+(vn>0?vn*nx:0));oy[i]=py[i]-(ty2*fr+(vn>0?vn*ny:0));}
 else{const l=px[i]-r[0],rr=r[2]-px[i],b=py[i]-r[1],t=r[3]-py[i],m=Math.min(l,rr,b,t);
  if(m===t)py[i]=r[3]+R;else if(m===b)py[i]=r[1]-R;else if(m===l)px[i]=r[0]-R;else px[i]=r[2]+R;}}
let collected=0,state='play',events=[];
function step(dt){
 const g=26*dt*dt;
 for(let i=0;i<n;i++){if(ty[i]<0)continue;const t=ty[i];let vx=(px[i]-ox[i])*damp[t],vy=(py[i]-oy[i])*damp[t];
  const sp=Math.hypot(vx,vy);if(sp>R*.9){vx*=R*.9/sp;vy*=R*.9/sp}
  ox[i]=px[i];oy[i]=py[i];px[i]+=vx;py[i]+=vy-g;
  if(t===GOLD&&py[i]<-2.4&&state!=='lose'){px[i]+=Math.sign(HX-px[i])*.0022}}
 for(let it=0;it<2;it++){
  headA.fill(-1);
  for(let i=0;i<n;i++){if(ty[i]<0)continue;const cx=Math.floor((px[i]-GX0)/CS),cy=Math.floor((py[i]-GY0)/CS);if(cx<0||cy<0||cx>=GW||cy>=GH)continue;const c=cy*GW+cx;nextA[i]=headA[c];headA[c]=i;}
  for(let i=0;i<n;i++){if(ty[i]<0)continue;const cx=Math.floor((px[i]-GX0)/CS),cy=Math.floor((py[i]-GY0)/CS);
   for(let yy=cy-1;yy<=cy+1;yy++){if(yy<0||yy>=GH)continue;for(let xx=cx-1;xx<=cx+1;xx++){if(xx<0||xx>=GW)continue;
    for(let j=headA[yy*GW+xx];j>=0;j=nextA[j]){if(j<=i||ty[j]<0)continue;
     const dx=px[j]-px[i],dy=py[j]-py[i],d2=dx*dx+dy*dy;if(d2>=D*D*1.02||d2<1e-12)continue;
     const a=ty[i],b=ty[j];
     if((a===LAVA&&b===WATER)||(a===WATER&&b===LAVA)){const li=a===LAVA?i:j,wi=li===i?j:i;ty[li]=ROCK;if(rnd()<.3)ty[wi]=DEAD;events.push(['hiss',px[li],py[li]]);continue}
     if((a===LAVA&&b===GOLD)||(a===GOLD&&b===LAVA)){const gi=a===GOLD?i:j;ty[gi]=ROCK;events.push(['hiss',px[gi],py[gi]]);continue}
     if(d2>=D*D)continue;
     const d=Math.sqrt(d2),k=(D-d)/d*.5;px[i]-=dx*k;py[i]-=dy*k;px[j]+=dx*k;py[j]+=dy*k;
     if((a===WATER)!==(b===WATER)){const w=a===WATER?i:j,h=w===i?j:i;if(py[h]>py[w]-R*.5){py[h]-=.006;py[w]+=.006;const sx=px[h]<px[w]?-.003:.003;px[w]-=sx;px[h]+=sx}}}}}}
  for(let i=0;i<n;i++){if(ty[i]<0)continue;
   for(const r of rects)collideRect(i,r);
   for(const p of PINS)if(p.state!=='gone')collideRect(i,pinRect(p));
   for(const [hx,hy,hr] of heroCircles){const dx=px[i]-hx,dy=py[i]-hy,d2=dx*dx+dy*dy,rr=hr+R;
    if(d2<rr*rr){
     if(ty[i]===LAVA&&state==='play'){lose();}
     if(ty[i]===GOLD&&state!=='lose'){ty[i]=DEAD;collected++;events.push(['coin',px[i],py[i]]);break}
     const d=Math.sqrt(d2)||1e-6,k=(rr-d)/d;px[i]+=dx*k;py[i]+=dy*k;}}}
 }
}

// ---------- sparkles + smoke
const fx=[];const sparkMat=new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const gr=g.createRadialGradient(32,32,0,32,32,30);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#fff3a0');gr.addColorStop(1,'rgba(255,200,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
 return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const smokeMat=new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const gr=g.createRadialGradient(32,32,0,32,32,30);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false});
function spawn(mat,x,y,z,s,vy,life,tint){const sp=new THREE.Sprite(tint?mat.clone():mat);if(tint)sp.material.color.set(tint);sp.position.set(x,y,z);sp.scale.setScalar(s);scene.add(sp);fx.push({sp,vy,life,max:life,s});}

// ---------- audio
let ac=null;
function tone(f,d,type='sine',v=.15,slide=0,when=0){if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02);}
function noise(d,v=.1,f=2000){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type='bandpass';fl.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(fl).connect(g).connect(ac.destination);s.start();}
let lastCoin=0,lastHiss=0;
const sfx={pull(){noise(.18,.25,3000);tone(520,.12,'triangle',.08,260)},coin(){const t=performance.now();if(t-lastCoin<45)return;lastCoin=t;tone(1250+Math.random()*300,.12,'square',.035);tone(1900,.1,'sine',.04)},
 hiss(){const t=performance.now();if(t-lastHiss<90)return;lastHiss=t;noise(.25,.07,5000)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.12,0,i*.12));tone(1568,.5,'sine',.08,0,.5)},
 lose(){tone(400,.6,'sawtooth',.08,90);noise(.5,.15,800)}};

// ---------- camera fit
const BOUNDS={x0:-3.9,x1:3.9,y0:-7.7,y1:6.1};
function fit(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
 const top=175,bot=110,avail=1-(top+bot)/h;const bw=BOUNDS.x1-BOUNDS.x0,bh=BOUNDS.y1-BOUNDS.y0;
 const visH=Math.max(bh/avail,bw/cam.aspect/.96);const dist=visH/2/Math.tan(THREE.MathUtils.degToRad(cam.fov/2));
 const cy=(BOUNDS.y0+BOUNDS.y1)/2+((top-bot)/2/h)*visH;
 cam.position.set(0,cy+1,dist);cam.lookAt(0,cy,0);cam.updateProjectionMatrix();
 if(composer){composer.setSize(w,h);bloom.setSize(w*DPR/2,h*DPR/2)}}
const composer=new EffectComposer(renderer);composer.setPixelRatio(DPR);composer.addPass(new RenderPass(scene,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.3,.3,.9);composer.addPass(bloom);composer.addPass(new OutputPass());
addEventListener('resize',fit);fit();

// ---------- input
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),-.25),v2=new THREE.Vector2(),hit=new THREE.Vector3();
function worldAt(cx,cy){v2.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(v2,cam);return ray.ray.intersectPlane(plane,hit)?hit.clone():null}
function screenOf(x,y,z=.25){const v=new THREE.Vector3(x,y,z).project(cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}
canvas.addEventListener('pointerdown',e=>{
 if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(_){}}else if(ac.state==='suspended')ac.resume();
 if(state!=='play')return;const w=worldAt(e.clientX,e.clientY);if(!w)return;
 let best=null,bd=.75;
 for(const p of PINS){if(p.state!=='in')continue;
  const dh=Math.hypot(w.x-p.hx,w.y-p.y);
  const onRod=w.x>=p.x1-.3&&w.x<=p.x2+.3?Math.abs(w.y-p.y):99;
  const d=Math.min(dh,onRod+.15);if(d<bd){bd=d;best=p}}
 if(best)pull(best);});
function pull(p){p.state='out';p.t=0;sfx.pull();hideHint();pulled.push(PINS.indexOf(p));lastPull=clock;}

// ---------- hint
let hintPin=null;
function showHint(){const next=SOLUTION.find(i=>PINS[i].state==='in');
 const ok=pulled.every((v,i)=>v===SOLUTION[i]);if(!ok||next===undefined){flashRestart();return}
 hintPin=PINS[next];$('hand').classList.add('on');$('ring').classList.add('on');placeHint();}
function placeHint(){if(!hintPin)return;const [sx,sy]=screenOf(hintPin.hx+hintPin.off,hintPin.y);$('ring').style.left=sx+'px';$('ring').style.top=sy+'px';
 $('hand').style.transform=`translate(${sx-12}px,${sy-6}px) rotate(${hintPin.side>0?-24:24}deg)${hintPin.side>0?'':' scaleX(-1)'}`;}
function hideHint(){hintPin=null;$('hand').classList.remove('on');$('ring').classList.remove('on')}
function flashRestart(){const b=$('bRestart');b.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:400,iterations:3})}
$('bHint').onclick=()=>{hintPin?hideHint():showHint()};
$('bRestart').onclick=()=>reset();

// ---------- game flow
let pulled=[],clock=0,lastPull=-1,winAt=-1,endShown=false;
function reset(){setupParticles();collected=0;state='play';pulled=[];winAt=-1;endShown=false;events=[];
 PINS.forEach(p=>{p.state='in';p.off=0;p.g.position.x=0;p.g.visible=true});
 heroMats.forEach((m,i)=>m.color.copy(heroBase[i]));hero.position.set(HX,HY,.1);hero.rotation.set(0,-.18,0);mouthO.visible=true;smile.visible=false;sweat.visible=true;
 $('ov').classList.remove('on');hideHint();updHud();}
function lose(){if(state!=='play')return;state='lose';sfx.lose();
 heroMats.forEach(m=>m.color.lerp(new THREE.Color('#2a2220'),.85));mouthO.visible=true;smile.visible=false;sweat.visible=false;
 for(let i=0;i<14;i++)setTimeout(()=>spawn(smokeMat,HX+(Math.random()-.5)*1.4,HY+1+Math.random()*2,.8,.8+Math.random()*.8,.03,1.4,'#555'),i*70);
 setTimeout(()=>showEnd(false,'Max a été brûlé par la lave…'),1300);}
function starsFor(){const r=collected/goldTotal;return r>=.85?3:r>=.6?2:1}
const star=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7L2 9.3l7-.8z" fill="${on?'#ffc21a':'#cfd8ea'}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
function showEnd(win,msg){if(endShown)return;endShown=true;const s=win?starsFor():0;
 $('card').innerHTML=win?`<h2>Bravo !</h2><div class="stars">${[1,2,3].map(i=>star(i<=s)).join('')}</div><p><b>${collected}</b> pièces récupérées sur ${goldTotal}</p><button class="go" id="again">Rejouer</button>`
  :`<h2>Oh non !</h2><p>${msg}</p><button class="go" id="again">Réessayer</button>`;
 [...document.querySelectorAll('.stars svg.on')].forEach((e,i)=>e.style.animationDelay=(.2+i*.25)+'s');
 $('ov').classList.add('on');$('again').onclick=reset;}
function updHud(){$('cnt').textContent=collected;$('fill').style.width=Math.min(100,collected/goldTotal*100)+'%';}

// ---------- loop
const dummy=new THREE.Object3D();let last=performance.now(),acc=0,prevCollected=0;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;
 // pins slide
 for(const p of PINS){if(p.state!=='out')continue;p.t+=dt;p.off=p.side*Math.min(1,p.t/.45)**2*(p.L+1.6);p.g.position.x=p.off;if(p.t>.45){p.state='gone';p.g.visible=false}}
 acc+=dt;const H=1/240;let k=0;while(acc>=H&&k<16){step(H);acc-=H;k++;clock+=H}if(k===16)acc=0;
 // events
 for(const [e,x,y] of events){if(e==='coin'){sfx.coin();if(Math.random()<.6)spawn(sparkMat,x,y,.6,.7,.02,.5)}else{sfx.hiss();spawn(smokeMat,x,y,.6,.6,.025,.9,'#e8e8f0')}}events.length=0;
 if(collected!==prevCollected){prevCollected=collected;updHud()}
 // win check
 if(state==='play'&&collected>=need&&winAt<0)winAt=clock;
 if(state==='play'&&winAt>=0&&clock-winAt>2.2){state='win';sfx.win();for(let i=0;i<20;i++)setTimeout(()=>spawn(sparkMat,HX+(Math.random()-.5)*2.5,HY+1+Math.random()*3,.9,1,.03,.8),i*40);setTimeout(()=>showEnd(true),900)}
 // fail: all pins out, things settled, not enough gold
 if(state==='play'&&PINS.every(p=>p.state==='gone')&&clock-lastPull>5&&collected<need){let gl=0;for(let i=0;i<n;i++)if(ty[i]===GOLD)gl++;
  if(collected+gl<need||clock-lastPull>9){state='fail';showEnd(false,'Pas assez d\'or pour Max…')}}
 // render particles
 const cnts=[0,0,0,0];let lx=0,ly=0,ln=0;
 for(let i=0;i<n;i++){const t=ty[i];if(t<0)continue;dummy.position.set(px[i],py[i],pz[i]);
  if(t===GOLD){dummy.rotation.set(ra[i]+px[i]*1.3,rb[i],py[i]*.9);dummy.scale.setScalar(.85)}
  else if(t===ROCK){dummy.rotation.set(ra[i],rb[i],0);dummy.scale.setScalar(1)}
  else{dummy.rotation.set(0,0,0);const vx=px[i]-ox[i],vy=py[i]-oy[i],s=Math.min(.5,Math.hypot(vx,vy)*8);dummy.scale.set(1-s*.3,1+s,1-s*.3);if(t===LAVA){lx+=px[i];ly+=py[i];ln++}}
  dummy.updateMatrix();meshes[t].setMatrixAt(cnts[t]++,dummy.matrix);}
 meshes.forEach((m,t)=>{m.count=cnts[t];m.instanceMatrix.needsUpdate=true});
 if(ln){lavaLight.position.set(lx/ln,ly/ln,1.8);lavaLight.intensity=10*Math.min(1,ln/30)}else lavaLight.intensity=0;
 // fx
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;f.sp.position.y+=f.vy;f.sp.material.opacity=Math.max(0,f.life/f.max);f.sp.scale.setScalar(f.s*(1+(1-f.life/f.max)*.8));if(f.life<=0){scene.remove(f.sp);fx.splice(i,1)}}
 // hero anim
 const T=now/1000;
 if(state==='win'||(state==='play'&&winAt>=0)){hero.position.y=HY+Math.abs(Math.sin(T*7))*.45;arms.forEach(a=>a.rotation.z=a.userData.sx*(-2.6+Math.sin(T*12+a.userData.sx)*.35));mouthO.visible=false;smile.visible=true;sweat.visible=false;eyes.forEach(e=>e.userData.brow.rotation.z=e.userData.sx*(Math.PI/2+.25))}
 else if(state==='lose'){hero.position.x=HX+Math.sin(T*40)*.03}
 else{hero.position.y=HY+Math.sin(T*3)*.04;arms.forEach(a=>a.rotation.z=a.userData.sx*(-2.35+Math.sin(T*9)*.12));head.rotation.z=Math.sin(T*2.2)*.06;sweat.position.y=.35-((T*.6)%1)*.5;eyes.forEach(e=>e.userData.brow.rotation.z=e.userData.sx*(Math.PI/2-.35))}
 if(hintPin)placeHint();
 composer.render();}
reset();$('load').remove();requestAnimationFrame(frame);
window.__game={PINS,pull,get state(){return state},get collected(){return collected},get goldTotal(){return goldTotal},get need(){return need},screenOf};
}
