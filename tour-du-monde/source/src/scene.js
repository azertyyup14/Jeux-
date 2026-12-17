// Scène 3D : table, plateau, pions, dés, maisons, hôtels
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {drawBoard, BOARD_GEO} from './art.js';
import {BOARD, T, groupOf} from './rules.js';

const C=10*BOARD_GEO.C, TW=(10-2*C)/9, TOP=.14;
export function tilePos(i){if(i===0)return[5-C/2,5-C/2];if(i<10)return[5-C-(i-.5)*TW,5-C/2];if(i===10)return[-5+C/2,5-C/2];if(i<20)return[-5+C/2,5-C-(i-10.5)*TW];if(i===20)return[-5+C/2,-5+C/2];if(i<30)return[-5+C+(i-20.5)*TW,-5+C/2];if(i===30)return[5-C/2,-5+C/2];return[5-C/2,-5+C+(i-30.5)*TW]}
function tileAt(x,z){
 if(Math.abs(x)>5||Math.abs(z)>5)return -1;
 if(z>5-C){if(x>5-C)return 0;if(x<-5+C)return 10;return 1+Math.floor((5-C-x)/TW)}
 if(z<-5+C){if(x<-5+C)return 20;if(x>5-C)return 30;return 21+Math.floor((x+5-C)/TW)}
 if(x<-5+C)return 11+Math.floor((5-C-z)/TW);
 if(x>5-C)return 31+Math.floor((z+5-C)/TW);
 return -1;}
// bande de couleur (bord intérieur) et bord extérieur, + direction le long de la rangée
function tileFrame(i){const [x,z]=tilePos(i);
 if(i<10)return{band:[x,5-C+.17],out:[x,5-.05],along:[1,0]};
 if(i<20)return{band:[-5+C-.17,z],out:[-5+.05,z],along:[0,1]};
 if(i<30)return{band:[x,-5+C-.17],out:[x,-5+.05],along:[1,0]};
 return{band:[5-C+.17,z],out:[5-.05,z],along:[0,1]};}

export function createScene(canvas){
 const r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const DPR=Math.min(devicePixelRatio||1,2);r.setPixelRatio(DPR);
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;
 const sc=new THREE.Scene();sc.background=new THREE.Color('#120c08');
 const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.35;
 const cam=new THREE.PerspectiveCamera(38,1,.1,120);
 // table
 const wc=document.createElement('canvas');wc.width=1024;wc.height=1024;const wg=wc.getContext('2d');wg.fillStyle='#5a3418';wg.fillRect(0,0,1024,1024);
 let sd=3;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<600;i++){const y=rr()*1024;wg.strokeStyle=`rgba(${30+rr()*40},${15+rr()*20},5,${.15+rr()*.25})`;wg.lineWidth=1+rr()*3;wg.beginPath();wg.moveTo(0,y);for(let x=0;x<=1024;x+=64)wg.lineTo(x,y+Math.sin(x*.01+i)*6);wg.stroke()}
 const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(2,2);
 const table=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshPhysicalMaterial({map:wt,roughness:.45,clearcoat:.6,clearcoatRoughness:.25}));table.rotation.x=-Math.PI/2;table.receiveShadow=true;sc.add(table);
 // plateau
 const bc=document.createElement('canvas');drawBoard(bc,2048);const bt=new THREE.CanvasTexture(bc);bt.colorSpace=THREE.SRGBColorSpace;bt.anisotropy=r.capabilities.getMaxAnisotropy();
 const side=new THREE.MeshStandardMaterial({color:'#1a1510',roughness:.6});
 const board=new THREE.Mesh(new THREE.BoxGeometry(10,TOP,10),[side,side,new THREE.MeshPhysicalMaterial({map:bt,roughness:.4,clearcoat:.45,clearcoatRoughness:.3}),side,side,side]);
 board.position.y=TOP/2;board.receiveShadow=true;board.castShadow=true;sc.add(board);
 // lumières
 sc.add(new THREE.HemisphereLight('#ffe8c8','#2a1a10',.55));
 const key=new THREE.SpotLight('#ffe1b5',300,45,.6,.6,1.5);key.position.set(-3,14,5);key.target.position.set(0,0,.5);sc.add(key.target);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.bias=-.0003;sc.add(key);
 const fill=new THREE.DirectionalLight('#8fb8ff',.45);fill.position.set(8,6,-4);sc.add(fill);
 // groupes
 const pawnsG=new THREE.Group(),bldG=new THREE.Group(),markG=new THREE.Group();sc.add(pawnsG,bldG,markG);
 const prof=[[0,0],[.26,0],[.27,.05],[.2,.09],[.13,.2],[.09,.42],[.14,.46],[.08,.5],[.15,.62],[.17,.72],[.13,.83],[0,.86]].map(([x,y])=>new THREE.Vector2(x,y));
 const pawnGeo=new THREE.LatheGeometry(prof,40);
 const houseMat=new THREE.MeshPhysicalMaterial({color:'#26a866',roughness:.3,clearcoat:.8}),hotelMat=new THREE.MeshPhysicalMaterial({color:'#e0443a',roughness:.3,clearcoat:.8});
 const hBody=new RoundedBoxGeometry(.2,.16,.2,2,.02),hRoof=new THREE.ConeGeometry(.16,.12,4);
 const HBody=new RoundedBoxGeometry(.34,.24,.22,2,.02),HRoof=new THREE.ConeGeometry(.26,.14,4);
 function building(hotel){const g=new THREE.Group();const b=new THREE.Mesh(hotel?HBody:hBody,hotel?hotelMat:houseMat);b.position.y=(hotel?.24:.16)/2;
  const rf=new THREE.Mesh(hotel?HRoof:hRoof,hotel?hotelMat:houseMat);rf.rotation.y=Math.PI/4;rf.position.y=(hotel?.24:.16)+.06;if(hotel)rf.scale.set(1.3,1,.85);g.add(b,rf);g.traverse(o=>o.castShadow=true);return g;}
 // dés
 function pipsMat(n){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#f7f3ea';g.fillRect(0,0,256,256);g.fillStyle='#16161f';
  ({1:[[128,128]],2:[[68,68],[188,188]],3:[[64,64],[128,128],[192,192]],4:[[68,68],[188,68],[68,188],[188,188]],5:[[64,64],[192,64],[128,128],[64,192],[192,192]],6:[[70,60],[186,60],[70,128],[186,128],[70,196],[186,196]]})[n].forEach(([x,y])=>{g.beginPath();g.arc(x,y,24,0,7);g.fill()});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshPhysicalMaterial({map:t,roughness:.2,clearcoat:1});}
 const FACES=[2,5,1,6,3,4];const mats=FACES.map(pipsMat);const dg=new RoundedBoxGeometry(.6,.6,.6,5,.1);
 const dice=[0,1].map(k=>{const d=new THREE.Mesh(dg,mats);d.castShadow=true;d.position.set(-.6+k*1.2,TOP+.3,1.9);sc.add(d);return d});
 const faceQ={1:new THREE.Euler(0,0,0),6:new THREE.Euler(Math.PI,0,0),2:new THREE.Euler(0,0,Math.PI/2),5:new THREE.Euler(0,0,-Math.PI/2),3:new THREE.Euler(-Math.PI/2,0,0),4:new THREE.Euler(Math.PI/2,0,0)};
 function diceQuat(n,yaw){const q=new THREE.Quaternion().setFromEuler(faceQ[n]);return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw).multiply(q);}
 dice[0].quaternion.copy(diceQuat(5,.3));dice[1].quaternion.copy(diceQuat(3,-.4));

 // caméra : vue d'ensemble ajustée à la zone libre de l'écran
 const view={top:130,bottom:240,zoom:1,pan:new THREE.Vector3(),focus:null};
 const base={d:30};
 function fit(){const w=innerWidth,h=innerHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();cam.updateProjectionMatrix();
  const availH=h-view.top-view.bottom;const el=THREE.MathUtils.degToRad(58);
  let d=10;for(;d<80;d+=.5){cam.position.set(0,Math.sin(el)*d,Math.cos(el)*d);cam.lookAt(0,0,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,z] of [[-5.2,-5.2],[5.2,-5.2],[-5.2,5.2],[5.2,5.2]]){const v=new THREE.Vector3(x,TOP,z).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
   if((x1-x0)/2*w<=w*.98&&(y1-y0)/2*h<=availH)break;}
  base.d=d;const desired=(view.top+h-view.bottom)/2;cam.setViewOffset(w,h,0,(h/2-desired),w,h);need();}
 let tgt=new THREE.Vector3(),cur=new THREE.Vector3(),curD=30;
 function camUpdate(dt){const el=THREE.MathUtils.degToRad(58);
  const goal=view.focus?view.focus.clone():view.pan.clone();const gd=view.focus?base.d*.55:base.d/view.zoom;
  const k=1-Math.exp(-dt*5);cur.lerp(goal,k);curD+=(gd-curD)*k;
  cam.position.set(cur.x,Math.sin(el)*curD,cur.z+Math.cos(el)*curD);cam.lookAt(cur.x,0,cur.z);
  return cur.distanceTo(goal)>.01||Math.abs(curD-gd)>.01;}

 // état visuel
 const pawns=new Map();let anims=[];let dirty=true;const need=()=>dirty=true;
 function slot(i,idx,n){const [x,z]=tilePos(i);const cols=n>4?3:2;const row=Math.floor(idx/cols),col=idx%cols;const sp=.26;
  const ox=(col-(Math.min(n,cols)-1)/2)*sp,oz=(row-(Math.ceil(n/cols)-1)/2)*sp;return new THREE.Vector3(x+ox,TOP,z+oz);}
 function layoutTargets(state,skip){const by={};state.players.filter(p=>!p.out).forEach(p=>(by[p.pos]=by[p.pos]||[]).push(p.id));
  const out={};for(const [pos,ids] of Object.entries(by))ids.forEach((id,k)=>out[id]=slot(+pos,k,ids.length));return out;}
 let last=null;
 function sync(state){
  // pions
  const alive=new Set(state.players.filter(p=>!p.out).map(p=>p.id));
  for(const [id,m] of pawns)if(!alive.has(id)){pawnsG.remove(m);pawns.delete(id)}
  state.players.forEach(p=>{if(p.out||pawns.has(p.id))return;const m=new THREE.Mesh(pawnGeo,new THREE.MeshPhysicalMaterial({color:p.color,metalness:.25,roughness:.18,clearcoat:1,clearcoatRoughness:.05}));
   m.scale.setScalar(.62);m.castShadow=true;pawnsG.add(m);pawns.set(p.id,m);const t=layoutTargets(state)[p.id];m.position.copy(t);});
  const tg=layoutTargets(state);const a=state.anim;
  if(a&&(!last||a.k!==last.anim?.k)&&pawns.has(a.id)){const m=pawns.get(a.id);
   const steps=[];if(a.jail||a.back||a.to===a.from){steps.push(tg[a.id])}else{let i=a.from;while(i!==a.to){i=(i+1)%40;steps.push(i===a.to?tg[a.id]:slot(i,0,1))}}
   anims.push({kind:'walk',m,steps,id:a.id,t:0,from:m.position.clone()});}
  for(const [id,m] of pawns){if(anims.some(x=>x.id===id))continue;if(tg[id])m.position.copy(tg[id]);}
  // dés
  if(state.turn?.rollK&&(!last||state.turn.rollK!==last.turn?.rollK)){const [d1,d2]=state.turn.dice;anims.push({kind:'dice',t:0,vals:[d1,d2],q0:dice.map(d=>d.quaternion.clone()),spin:dice.map(()=>new THREE.Vector3(Math.random()*20-10,Math.random()*20-10,Math.random()*20-10)),yaw:[Math.random()*6,Math.random()*6]});}
  // bâtiments + marques de propriétaire
  bldG.clear();markG.clear();
  for(const [k,o] of Object.entries(state.own)){const i=+k,f=tileFrame(i),col=state.players.find(p=>p.id===o.o)?.color||'#888';
   const vertical=f.along[1]===1;
   const mk=new THREE.Mesh(new THREE.BoxGeometry(vertical?.08:TW*.86,.03,vertical?TW*.86:.08),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.35}));
   mk.position.set(f.out[0]+(vertical?(i>30?-.05:.05):0)*0,TOP+.015,f.out[1]);markG.add(mk);
   if(o.m){const sh=new THREE.Mesh(new THREE.PlaneGeometry(vertical?C*.96:TW*.96,vertical?TW*.96:C*.96),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.45}));sh.rotation.x=-Math.PI/2;const [x,z]=tilePos(i);sh.position.set(x,TOP+.004,z);markG.add(sh);}
   if(o.h===5){const b=building(true);b.position.set(f.band[0],TOP,f.band[1]);if(vertical)b.rotation.y=Math.PI/2;bldG.add(b);}
   else for(let h=0;h<o.h;h++){const b=building(false);const off=(h-(o.h-1)/2)*.19;b.position.set(f.band[0]+f.along[0]*off,TOP,f.band[1]+f.along[1]*off);bldG.add(b);}
  }
  last=JSON.parse(JSON.stringify(state));need();}
 function busy(){return anims.length>0}
 // boucle
 let lt=performance.now();
 function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-lt)/1000);lt=now;let moving=camUpdate(dt);
  for(let k=anims.length-1;k>=0;k--){const A=anims[k];A.t+=dt;moving=true;
   if(A.kind==='walk'){const per=.22,idx=Math.floor(A.t/per);if(idx>=A.steps.length){A.m.position.copy(A.steps.at(-1));anims.splice(k,1);view.focus=null;continue}
    const p0=idx===0?A.from:A.steps[idx-1],p1=A.steps[idx],u=(A.t%per)/per;A.m.position.lerpVectors(p0,p1,u);A.m.position.y=TOP+Math.sin(u*Math.PI)*.35;view.focus=A.m.position.clone().setY(0);if(idx===0&&u<.05)sfx('step');}
   else if(A.kind==='dice'){const D=.9,u=Math.min(1,A.t/D);
    dice.forEach((d,j)=>{const target=diceQuat(A.vals[j],A.yaw[j]);if(u<1){const e=new THREE.Euler(A.spin[j].x*(1-u)*dt*3,A.spin[j].y*(1-u)*dt*3,A.spin[j].z*(1-u)*dt*3);d.quaternion.multiply(new THREE.Quaternion().setFromEuler(e));if(u>.55)d.quaternion.slerp(target,(u-.55)/.45);}else d.quaternion.copy(target);
     d.position.y=TOP+.3+Math.abs(Math.sin(u*Math.PI*3))*(1-u)*1.2;});if(u>=1)anims.splice(k,1);}}
  if(moving||dirty){r.render(sc,cam);dirty=false;}}
 requestAnimationFrame(frame);
 addEventListener('resize',fit);
 // interactions : tap = case, glisser = déplacer, pincer = zoom
 const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),-TOP),v2=new THREE.Vector2();
 function worldAt(cx,cy){const rc=canvas.getBoundingClientRect();v2.set((cx-rc.left)/rc.width*2-1,-((cy-rc.top)/rc.height)*2+1);ray.setFromCamera(v2,cam);const h=new THREE.Vector3();return ray.ray.intersectPlane(pl,h)?h:null}
 const pts=new Map();let moved=false,pinch0=0,zoom0=1,lastTap=0,onTap=null;
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});moved=false;if(pts.size===2){const [a,b]=[...pts.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);zoom0=view.zoom}});
 canvas.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(Math.hypot(p.x-p.x0,p.y-p.y0)>8)moved=true;
  if(pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);view.zoom=Math.min(3,Math.max(1,zoom0*d/pinch0));}
  else if(moved&&view.zoom>1.01){const s=curD/innerHeight*1.2;view.pan.x=Math.max(-5,Math.min(5,view.pan.x-dx*s));view.pan.z=Math.max(-5,Math.min(5,view.pan.z-dy*s));}
  if(view.zoom<=1.01)view.pan.set(0,0,0);need();});
 const up=e=>{const p=pts.get(e.pointerId);pts.delete(e.pointerId);if(!p||moved)return;const now=performance.now();
  if(now-lastTap<300){view.zoom=view.zoom>1.2?1:2;view.pan.set(0,0,0);lastTap=0;return}lastTap=now;
  const w=worldAt(e.clientX,e.clientY);if(w){const i=tileAt(w.x,w.z);if(i>=0)setTimeout(()=>{if(lastTap===now)onTap?.(i)},300)}};
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
 let sfx=()=>{};
 fit();
 return {sync,busy,fit,view,set onTap(f){onTap=f},set sfx(f){sfx=f},render:need};
}
