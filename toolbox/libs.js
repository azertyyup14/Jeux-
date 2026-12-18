// ToolBox — moteurs locaux : GIF (encodeur + décodeur), ZIP, PDF, WAV.
(function(){
'use strict';
const L={};

/* ---------- CRC32 ---------- */
const CRCT=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRCT[n]=c>>>0}
L.crc32=u8=>{let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRCT[(c^u8[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};

/* ---------- utilitaires octets ---------- */
class Bytes{constructor(){this.parts=[];this.len=0}
 u8(a){const b=a instanceof Uint8Array?a:new Uint8Array(a);this.parts.push(b);this.len+=b.length}
 str(s){const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;this.u8(b)}
 w8(v){this.u8([v&255])}w16(v){this.u8([v&255,(v>>8)&255])}w32(v){this.u8([v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255])}
 blob(type){return new Blob(this.parts,{type})}}
L.Bytes=Bytes;

/* ---------- GIF : encodeur ---------- */
function medianCut(px,n,maxColors){
 // px: Uint8 RGB échantillons (3 octets/px)
 let boxes=[{s:0,e:n,idx:null}];const ids=new Uint32Array(n);for(let i=0;i<n;i++)ids[i]=i;
 const range=b=>{let mn=[255,255,255],mx=[0,0,0];for(let i=b.s;i<b.e;i++){const p=ids[i]*3;for(let c=0;c<3;c++){const v=px[p+c];if(v<mn[c])mn[c]=v;if(v>mx[c])mx[c]=v}}const r=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];const ch=r[0]>=r[1]&&r[0]>=r[2]?0:r[1]>=r[2]?1:2;return [r[ch],ch]};
 while(boxes.length<maxColors){let best=-1,bv=-1,bch=0;boxes.forEach((b,i)=>{if(b.e-b.s<2)return;const [r,ch]=range(b);const score=r*(b.e-b.s);if(score>bv){bv=score;best=i;bch=ch}});if(best<0||bv<=0)break;
  const b=boxes[best];const sub=Array.from(ids.subarray(b.s,b.e)).sort((x,y)=>px[x*3+bch]-px[y*3+bch]);ids.set(sub,b.s);const m=(b.s+b.e)>>1;boxes.splice(best,1,{s:b.s,e:m},{s:m,e:b.e})}
 return boxes.map(b=>{let r=0,g=0,bl=0;const c=b.e-b.s;for(let i=b.s;i<b.e;i++){const p=ids[i]*3;r+=px[p];g+=px[p+1];bl+=px[p+2]}return [Math.round(r/c),Math.round(g/c),Math.round(bl/c)]});
}
function buildPalette(rgba,maxColors){
 const total=rgba.length/4;const step=Math.max(1,Math.floor(total/20000));const n=Math.ceil(total/step);const px=new Uint8Array(n*3);let j=0;
 for(let i=0;i<total;i+=step){px[j*3]=rgba[i*4];px[j*3+1]=rgba[i*4+1];px[j*3+2]=rgba[i*4+2];j++}
 return medianCut(px,j,maxColors);
}
function mapPixels(rgba,pal){
 const total=rgba.length/4;const out=new Uint8Array(total);const cache=new Int16Array(32768).fill(-1);
 for(let i=0;i<total;i++){const r=rgba[i*4],g=rgba[i*4+1],b=rgba[i*4+2];const key=((r>>3)<<10)|((g>>3)<<5)|(b>>3);let c=cache[key];
  if(c<0){let bd=1e9;for(let k=0;k<pal.length;k++){const p=pal[k];const d=(p[0]-r)*(p[0]-r)*2+(p[1]-g)*(p[1]-g)*4+(p[2]-b)*(p[2]-b)*3;if(d<bd){bd=d;c=k}}cache[key]=c}
  out[i]=c}
 return out;
}
function lzw(indices,minCode,out){
 out.w8(minCode);const clear=1<<minCode,eoi=clear+1;let codeSize=minCode+1,next=eoi+1;let dict=new Map();
 let cur=0,bits=0;const buf=[];const flushByte=b=>{buf.push(b);if(buf.length===255){out.w8(255);out.u8(buf);buf.length=0}};
 const emit=c=>{cur|=c<<bits;bits+=codeSize;while(bits>=8){flushByte(cur&255);cur>>>=8;bits-=8}};
 emit(clear);let prefix=indices[0];
 for(let i=1;i<indices.length;i++){const k=indices[i];const key=prefix*4096+k;const v=dict.get(key);
  if(v!==undefined){prefix=v;continue}
  emit(prefix);
  if(next<4096){dict.set(key,next++);if(next>(1<<codeSize)&&codeSize<12)codeSize++}
  else{emit(clear);dict=new Map();codeSize=minCode+1;next=eoi+1}
  prefix=k}
 emit(prefix);emit(eoi);if(bits>0)flushByte(cur&255);
 if(buf.length){out.w8(buf.length);out.u8(buf)}out.w8(0);
}
class GifEncoder{
 constructor(w,h,loop=0){this.w=w;this.h=h;this.o=new Bytes();const o=this.o;o.str('GIF89a');o.w16(w);o.w16(h);o.w8(0x70);o.w8(0);o.w8(0);
  o.u8([0x21,0xFF,0x0B]);o.str('NETSCAPE2.0');o.u8([3,1]);o.w16(loop);o.w8(0)}
 addFrame(rgba,delayMs){const o=this.o;const pal=buildPalette(rgba,256);while(pal.length<2)pal.push([0,0,0]);let bitsN=1;while((1<<bitsN)<pal.length)bitsN++;const size=1<<bitsN;
  const idx=mapPixels(rgba,pal);
  o.u8([0x21,0xF9,4,0x04]);o.w16(Math.round(delayMs/10));o.w8(0);o.w8(0);
  o.w8(0x2C);o.w16(0);o.w16(0);o.w16(this.w);o.w16(this.h);o.w8(0x80|(bitsN-1));
  const ct=new Uint8Array(size*3);pal.forEach((p,i)=>{ct[i*3]=p[0];ct[i*3+1]=p[1];ct[i*3+2]=p[2]});o.u8(ct);
  lzw(idx,Math.max(2,bitsN),o)}
 finish(){this.o.w8(0x3B);return this.o.blob('image/gif')}
}
L.GifEncoder=GifEncoder;

/* ---------- GIF : décodeur ---------- */
L.decodeGif=function(buf){
 const d=new Uint8Array(buf);let p=0;const r8=()=>d[p++],r16=()=>{const v=d[p]|(d[p+1]<<8);p+=2;return v};
 const sig=String.fromCharCode(...d.subarray(0,6));if(!sig.startsWith('GIF'))throw new Error('Ce fichier n’est pas un GIF');p=6;
 const W=r16(),H=r16(),f=r8();r8();r8();let gct=null;if(f&0x80){const n=2<<(f&7);gct=d.subarray(p,p+n*3);p+=n*3}
 const frames=[];let gce={delay:100,disp:0,trans:-1};const canvas=new Uint8ClampedArray(W*H*4);let prev=null;
 while(p<d.length){const b=r8();
  if(b===0x3B)break;
  if(b===0x21){const label=r8();if(label===0xF9){r8();const pf=r8();const dl=r16();const ti=r8();r8();gce={delay:(dl||10)*10,disp:(pf>>2)&7,trans:pf&1?ti:-1}}else{let s;while((s=r8())){p+=s}}continue}
  if(b===0x2C){const x=r16(),y=r16(),w=r16(),h=r16(),lf=r8();let ct=gct;if(lf&0x80){const n=2<<(lf&7);ct=d.subarray(p,p+n*3);p+=n*3}const inter=!!(lf&0x40);
   const minCode=r8();const chunks=[];let s,tot=0;while((s=r8())){chunks.push(d.subarray(p,p+s));tot+=s;p+=s}const data=new Uint8Array(tot);let o=0;chunks.forEach(c=>{data.set(c,o);o+=c.length});
   const idx=lzwDecode(data,minCode,w*h);
   if(gce.disp===3)prev=canvas.slice();
   const rows=[];if(inter){for(const [st,stp] of [[0,8],[4,8],[2,4],[1,2]])for(let r=st;r<h;r+=stp)rows.push(r)}else for(let r=0;r<h;r++)rows.push(r);
   for(let ri=0;ri<h;ri++){const ry=rows[ri]+y;if(ry>=H)continue;for(let cx=0;cx<w;cx++){const ci=idx[ri*w+cx];if(ci===gce.trans||ci===undefined)continue;const px=cx+x;if(px>=W)continue;const q=(ry*W+px)*4;canvas[q]=ct[ci*3];canvas[q+1]=ct[ci*3+1];canvas[q+2]=ct[ci*3+2];canvas[q+3]=255}}
   frames.push({data:new ImageData(canvas.slice(),W,H),delay:Math.max(20,gce.delay)});
   if(gce.disp===2){for(let ry=y;ry<y+h&&ry<H;ry++)for(let px=x;px<x+w&&px<W;px++){const q=(ry*W+px)*4;canvas[q+3]=0}}
   else if(gce.disp===3&&prev)canvas.set(prev);
   gce={delay:100,disp:0,trans:-1};continue}
  break}
 if(!frames.length)throw new Error('GIF vide ou illisible');
 return {width:W,height:H,frames};
};
function lzwDecode(data,minCode,npix){
 const out=new Uint8Array(npix);let op=0;const clear=1<<minCode,eoi=clear+1;let size=minCode+1,mask=(1<<size)-1,next=eoi+1;
 const pre=new Int16Array(4096),suf=new Uint8Array(4096),len=new Uint16Array(4096);for(let i=0;i<clear;i++){pre[i]=-1;suf[i]=i;len[i]=1}
 let old=-1,first=0,bits=0,cur=0,dp=0;const stack=new Uint8Array(4097);
 while(op<npix){while(bits<size&&dp<data.length){cur|=data[dp++]<<bits;bits+=8}if(bits<size)break;const code=cur&mask;cur>>>=size;bits-=size;
  if(code===clear){size=minCode+1;mask=(1<<size)-1;next=eoi+1;old=-1;continue}
  if(code===eoi)break;
  let c=code,sp=0;
  if(old===-1){out[op++]=suf[code];old=code;first=code;continue}
  if(code>=next){stack[sp++]=first;c=old}
  while(c>=clear){stack[sp++]=suf[c];c=pre[c]}
  stack[sp++]=suf[c];first=suf[c];
  while(sp>0&&op<npix)out[op++]=stack[--sp];
  if(next<4096){pre[next]=old;suf[next]=first;next++;if(next>mask&&size<12){size++;mask=(1<<size)-1}}
  old=code}
 return out;
}

/* ---------- ZIP ---------- */
async function deflateRaw(u8){if(typeof CompressionStream==='undefined')return null;try{const cs=new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'));return new Uint8Array(await new Response(cs).arrayBuffer())}catch(e){return null}}
async function inflateRaw(u8){const ds=new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(ds).arrayBuffer())}
const enc=new TextEncoder();
function dosTime(dt){return {t:(dt.getHours()<<11)|(dt.getMinutes()<<5)|(dt.getSeconds()>>1),d:((dt.getFullYear()-1980)<<9)|((dt.getMonth()+1)<<5)|dt.getDate()}}
L.zip=async function(files,onProg){
 // files: [{name, blob}]
 const o=new Bytes();const cd=new Bytes();let off=0;const {t,d}=dosTime(new Date());const used=new Set();
 for(let i=0;i<files.length;i++){const f=files[i];let name=f.name;let n=1;while(used.has(name)){const m=f.name.match(/^(.*?)(\.[^.]*)?$/);name=`${m[1]} (${n++})${m[2]||''}`}used.add(name);
  const raw=new Uint8Array(await f.blob.arrayBuffer());const crc=L.crc32(raw);let data=raw,method=0;const z=raw.length>64?await deflateRaw(raw):null;if(z&&z.length<raw.length){data=z;method=8}
  const nb=enc.encode(name);
  const hdr=new Bytes();hdr.w32(0x04034b50);hdr.w16(20);hdr.w16(0x0800);hdr.w16(method);hdr.w16(t);hdr.w16(d);hdr.w32(crc);hdr.w32(data.length);hdr.w32(raw.length);hdr.w16(nb.length);hdr.w16(0);hdr.u8(nb);
  o.parts.push(...hdr.parts);o.len+=hdr.len;o.u8(data);
  cd.w32(0x02014b50);cd.w16(20);cd.w16(20);cd.w16(0x0800);cd.w16(method);cd.w16(t);cd.w16(d);cd.w32(crc);cd.w32(data.length);cd.w32(raw.length);cd.w16(nb.length);cd.w16(0);cd.w16(0);cd.w16(0);cd.w16(0);cd.w32(0);cd.w32(off);cd.u8(nb);
  off+=hdr.len+data.length;onProg&&onProg((i+1)/files.length)}
 const cdOff=off,cdLen=cd.len;o.parts.push(...cd.parts);o.len+=cd.len;
 o.w32(0x06054b50);o.w16(0);o.w16(0);o.w16(files.length);o.w16(files.length);o.w32(cdLen);o.w32(cdOff);o.w16(0);
 return o.blob('application/zip');
};
L.unzip=async function(blob,onProg){
 const d=new Uint8Array(await blob.arrayBuffer());const dv=new DataView(d.buffer);let e=-1;
 for(let i=d.length-22;i>=Math.max(0,d.length-66000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('Ce fichier n’est pas un ZIP valide');
 const count=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];const dec8=new TextDecoder('utf-8'),dec4=new TextDecoder('ibm866');
 for(let i=0;i<count;i++){if(dv.getUint32(p,true)!==0x02014b50)break;const flags=dv.getUint16(p+8,true),method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),usize=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  let name;try{name=(flags&0x800?dec8:new TextDecoder('utf-8',{fatal:true})).decode(d.subarray(p+46,p+46+nl))}catch(_){name=dec4.decode(d.subarray(p+46,p+46+nl))}
  p+=46+nl+xl+cl;
  if(name.endsWith('/')||name.startsWith('__MACOSX/')||/(^|\/)\.DS_Store$/.test(name))continue;
  if(flags&1){out.push({name,error:'protégé par mot de passe'});continue}
  const lnl=dv.getUint16(lo+26,true),lxl=dv.getUint16(lo+28,true);const st=lo+30+lnl+lxl;const raw=d.subarray(st,st+csize);
  let data;try{if(method===0)data=raw.slice();else if(method===8)data=await inflateRaw(raw);else{out.push({name,error:'compression non gérée'});continue}}catch(err){out.push({name,error:'illisible'});continue}
  out.push({name,blob:new Blob([data],{type:L.mime(name)}),size:usize});onProg&&onProg((i+1)/count)}
 return out;
};
L.mime=n=>{const e=(n.split('.').pop()||'').toLowerCase();return ({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',heic:'image/heic',mp4:'video/mp4',mov:'video/quicktime',m4a:'audio/mp4',mp3:'audio/mpeg',wav:'audio/wav',pdf:'application/pdf',txt:'text/plain',json:'application/json',html:'text/html',csv:'text/csv',zip:'application/zip'})[e]||'application/octet-stream'};

/* ---------- PDF (images JPEG) ---------- */
L.pdfFromJpegs=function(pages){
 // pages: [{jpeg:Uint8Array, w, h, pw, ph}] (pw/ph = taille de page en points)
 const o=new Bytes();const offs=[];const obj=(n,fn)=>{offs[n]=o.len;o.str(n+' 0 obj\n');fn();o.str('\nendobj\n')};
 o.str('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
 const N=pages.length;const kids=pages.map((_,i)=>(3+i*3)+' 0 R').join(' ');
 obj(1,()=>o.str('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>o.str(`<< /Type /Pages /Kids [${kids}] /Count ${N} >>`));
 pages.forEach((pg,i)=>{const pn=3+i*3,im=pn+1,ct=pn+2;
  const sc=Math.min(pg.pw/pg.w,pg.ph/pg.h);const dw=pg.w*sc,dh=pg.h*sc;const dx=(pg.pw-dw)/2,dy=(pg.ph-dh)/2;
  obj(pn,()=>o.str(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pg.pw.toFixed(2)} ${pg.ph.toFixed(2)}] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
  obj(im,()=>{o.str(`<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>\nstream\n`);o.u8(pg.jpeg);o.str('\nendstream')});
  const cs=`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im${i} Do Q`;
  obj(ct,()=>o.str(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`))});
 const total=3+N*3;const xref=o.len;o.str(`xref\n0 ${total}\n0000000000 65535 f \n`);for(let i=1;i<total;i++)o.str(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 o.str(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
 return o.blob('application/pdf');
};

/* ---------- WAV ---------- */
L.wav=function(buf,from=0,to){
 // buf: AudioBuffer (ou {numberOfChannels,sampleRate,getChannelData,length})
 const ch=Math.min(2,buf.numberOfChannels),sr=buf.sampleRate;const s0=Math.floor(from*sr),s1=Math.min(buf.length,to==null?buf.length:Math.floor(to*sr));const n=Math.max(0,s1-s0);
 const data=new Int16Array(n*ch);const cd=[];for(let c=0;c<ch;c++)cd.push(buf.getChannelData(c));
 for(let i=0;i<n;i++)for(let c=0;c<ch;c++){let v=cd[c][s0+i];v=v<-1?-1:v>1?1:v;data[i*ch+c]=v<0?v*0x8000:v*0x7FFF}
 const o=new Bytes();o.str('RIFF');o.w32(36+data.byteLength);o.str('WAVEfmt ');o.w32(16);o.w16(1);o.w16(ch);o.w32(sr);o.w32(sr*ch*2);o.w16(ch*2);o.w16(16);o.str('data');o.w32(data.byteLength);o.u8(new Uint8Array(data.buffer));
 return o.blob('audio/wav');
};

window.TBL=L;
})();
