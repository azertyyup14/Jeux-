// Dessins : plateau (canvas) et affiches de villes (SVG)
import {BOARD, G} from './rules.js';
import GLOBE from './globe.json';
export const IC={
eiffel:'M11.4 1h1.2l.6 5h-2.4zM10.6 6h2.8l.9 5h-4.6zM9.3 11h5.4l3.3 11h-3.6l-2.4-5.5-2.4 5.5H6z',
liberty:'M13.5 1l1.3 1.6-1 .9.2 2.6 1.6.9-1 2.9h1v1.6h-1.8V17h2.6v2H15v3H9v-3H7.6v-2h2.6v-6.5H8.4V8.9h1l-.8-2.9 1.6-.9V4.2l2-1.1z',
pag:'M12 1l2.2 2.2H9.8zM6 5h12l-2.4 2.2H8.4zM9 7.2h6v2H9zM4.5 10.4h15l-2.6 2.2H7.1zM8 12.6h8v3H8zM3.5 16.4h17l-2.6 2.2H6.1zM7 18.6h10V23H7z',
ben:'M11 1h2l1.2 4h-4.4zM10 5h4v4.5h-4zM9.4 9.5h5.2V23H9.4zM12 6.2a1.3 1.3 0 1 0 .01 0z',
col:'M2 9q10-5.5 20 0v13H2zM4 12h2.2v3.2H4zM8 12h2.2v3.2H8zM12 12h2.2v3.2H12zM16 12h2.2v3.2H16zM4 17.5h2.2v3.2H4zM8 17.5h2.2v3.2H8zM12 17.5h2.2v3.2H12zM16 17.5h2.2v3.2H16z',
pyr:'M12 4l10 17H2zM15.5 9.6L22 21h-4.6z',
opera:'M1 20h22v2.5H1zM3 20q1.6-11 9-13.5Q8.6 13 9.8 20zM9 20q1.6-11 9-13.5-3.4 6.5-2.2 13.5zM14.8 20q1.4-8 7-9.6-2.4 4.6-1.6 9.6z',
christ:'M11 2.5h2v3h7v2h-7v11h-2v-11H4v-2h7zM2 23l5-4h10l5 4z',
dome:'M12 5.5q6.2 1.8 6.2 8.5H5.8q0-6.7 6.2-8.5zM5 14h14v8H5zM2.6 7.5h1.3V22H2.6zM20.1 7.5h1.3V22h-1.3zM11.4 2h1.2v3.5h-1.2zM10 16h4v6h-4z',
palm:'M11 23l.8-11.5h1.4L14 23zM12.4 11.5Q6.5 6.5 1.5 9.5q5.6-.6 10.9 2zM12.4 11.5q5.9-5 10.9-2-5.6-.6-10.9 2zM12.4 11.5Q9.8 4.8 4 4.2q5.4 2.2 8.4 7.3zM12.4 11.5Q15 4.8 20.8 4.2q-5.4 2.2-8.4 7.3z',
temple:'M1.5 8.2L12 2.5l10.5 5.7zM3.5 9.2h17v1.5h-17zM4.5 11.5h2.2v8H4.5zM8.7 11.5h2.2v8H8.7zM13.1 11.5h2.2v8h-2.2zM17.3 11.5h2.2v8h-2.2zM2.5 20.3h19V23h-19z',
sky:'M1.5 12h4.2v11H1.5zM6.6 6h4.2v17H6.6zM11.7 9h3.4v14h-3.4zM16 2.5h3.4V23H16zM20.3 14h2.4v9h-2.4z',
plane:'M21.5 16.2v-2l-8.3-5.2V3.3a1.6 1.6 0 0 0-3.2 0V9l-8.3 5.2v2l8.3-2.6v5.6L7.8 20.8v1.6l3.8-1.1 3.8 1.1v-1.6L13.2 19.2v-5.6z',
case:'M8 6.5V4h8v2.5h5v15H3v-15zM9.8 6.5h4.4V5.6H9.8zM3 12.5h18v1.4H3z',
pass:'M12 1.5a10.5 10.5 0 1 0 .01 0zM10.4 6h3.2l-.5 8.5h-2.2zM12 16.4a1.8 1.8 0 1 0 .01 0z',
ship:'M2 14.5h20l-3.6 6.5H5.6zM5.5 9h13v4.5h-13zM8 5h3v4H8zM13 5h3v4h-3z',
sat:'M3.5 3.5l5 5-2.4 2.4-5-5zM15.5 15.5l5 5-2.4 2.4-5-5zM8.5 8.5l7 7-2.6 2.6-7-7zM17 3a4 4 0 0 1 4 4h-1.5A2.5 2.5 0 0 0 17 4.5z',
coin:'M12 2.5a9.5 9.5 0 1 0 .01 0zM12 5a7 7 0 1 1-.01 0z',
go:'M2 10h13V5l8 7-8 7v-5H2z',
jail:'M3 3h18v18H3zM5.5 5.5v13h1.8v-13zM9.5 5.5v13h1.8v-13zM13.5 5.5v13h1.8v-13zM17.5 5.5v13h1.8v-13z',
free:'M21.5 16.2v-2l-8.3-5.2V3.3a1.6 1.6 0 0 0-3.2 0V9l-8.3 5.2v2l8.3-2.6v5.6L7.8 20.8v1.6l3.8-1.1 3.8 1.1v-1.6L13.2 19.2v-5.6z',
stop:'M8 1.5h8l6.5 6.5v8L16 22.5H8L1.5 16V8zM5 10.5h14v3H5z'};
const ink='#1d2236',paper='#f6efdd',paper2='#ebe1c6',goldC='#c9952a';
export const svgIcon=(n,color,size)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path d="${IC[n]}" fill="${color}" fill-rule="evenodd"/></svg>`;
function icon(g,name,x,y,s,color){g.save();g.translate(x-s/2,y-s/2);g.scale(s/24,s/24);g.fillStyle=color;g.fill(new Path2D(IC[name]),'evenodd');g.restore();}
export const BOARD_GEO={C:.135};
export function drawBoard(cv,SZ){const g=cv.getContext('2d');cv.width=cv.height=SZ;
 const C=SZ*BOARD_GEO.C,W=(SZ-2*C)/9;
 g.fillStyle=paper;g.fillRect(0,0,SZ,SZ);
 const cg=g.createRadialGradient(SZ/2,SZ/2,SZ*.05,SZ/2,SZ/2,SZ*.5);cg.addColorStop(0,'#1f5a6e');cg.addColorStop(1,'#0c2236');g.fillStyle=cg;g.fillRect(C,C,SZ-2*C,SZ-2*C);
 g.save();g.translate(SZ/2,SZ/2);g.strokeStyle='rgba(217,180,90,.18)';g.lineWidth=SZ*.002;for(let i=0;i<48;i++){g.rotate(Math.PI/24);g.beginPath();g.moveTo(SZ*.16,0);g.lineTo(SZ*.5,0);g.stroke()}g.restore();
 const R=SZ*.17,gx=SZ/2,gy=SZ*.47;
 const og=g.createRadialGradient(gx-R*.4,gy-R*.4,R*.1,gx,gy,R);og.addColorStop(0,'#5fc6d8');og.addColorStop(1,'#0f4a63');g.fillStyle=og;g.beginPath();g.arc(gx,gy,R,0,7);g.fill();
 g.save();g.beginPath();g.arc(gx,gy,R,0,7);g.clip();g.translate(gx-R,gy-R);g.scale(R/100,R/100);
 g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.5;g.stroke(new Path2D(GLOBE.grat));
 g.fillStyle='#e8d9ab';g.fill(new Path2D(GLOBE.land));g.strokeStyle='#b89a55';g.lineWidth=.4;g.stroke(new Path2D(GLOBE.land));g.restore();
 const sh=g.createRadialGradient(gx-R*.35,gy-R*.4,R*.1,gx,gy,R);sh.addColorStop(0,'rgba(255,255,255,.25)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,10,30,.45)');g.fillStyle=sh;g.beginPath();g.arc(gx,gy,R,0,7);g.fill();
 g.strokeStyle=goldC;g.lineWidth=SZ*.006;g.beginPath();g.arc(gx,gy,R,0,7);g.stroke();
 g.setLineDash([SZ*.008,SZ*.008]);g.strokeStyle='#ffd77a';g.lineWidth=SZ*.0028;
 [[-.9,.2,.8,-.5],[-.6,-.7,.9,.4],[-.8,.7,.6,.8]].forEach(([a,b,c,d])=>{g.beginPath();g.moveTo(gx+a*R,gy+b*R);g.quadraticCurveTo(gx,gy-R*1.6,gx+c*R,gy+d*R);g.stroke()});g.setLineDash([]);
 g.fillStyle='#ffd77a';g.textAlign='center';g.font=`${SZ*.062}px Limelight`;g.fillText('TOUR DU',SZ/2,SZ*.73);g.fillText('MONDE',SZ/2,SZ*.795);
 g.font=`700 ${SZ*.016}px Montserrat`;g.fillStyle='#d9c9a0';g.fillText('✦  LE JEU DES GRANDES VILLES  ✦',SZ/2,SZ*.83);
 const deck=(x,y,rot,col,l1,l2,ic)=>{g.save();g.translate(x,y);g.rotate(rot);for(let k=2;k>=0;k--){g.fillStyle=k?'#00000044':col;g.beginPath();g.roundRect(-SZ*.075+k*3,-SZ*.045+k*3,SZ*.15,SZ*.09,SZ*.008);g.fill()}
  g.strokeStyle='#ffd77a';g.lineWidth=SZ*.0025;g.beginPath();g.roundRect(-SZ*.068,-SZ*.038,SZ*.136,SZ*.076,SZ*.006);g.stroke();icon(g,ic,0,-SZ*.012,SZ*.03,'#ffd77a');
  g.fillStyle='#ffd77a';g.font=`800 ${SZ*.0125}px Montserrat`;g.fillText(l1,0,SZ*.019);if(l2)g.fillText(l2,0,SZ*.033);g.restore()};
 deck(SZ*.3,SZ*.27,-.5,'#b0303a','CHANCE','','pass');deck(SZ*.7,SZ*.27,.5,'#1f4f8a','CAISSE DE','COMMUNAUTÉ','case');
 for(let i=0;i<40;i++){const s=BOARD[i];g.save();let x,y;
  if(i===0){x=SZ-C;y=SZ-C;}else if(i<10){x=SZ-C-i*W;y=SZ-C;}else if(i===10){x=0;y=SZ-C}else if(i<20){x=0;y=SZ-C-(i-10)*W}else if(i===20){x=0;y=0}else if(i<30){x=C+(i-21)*W;y=0}else if(i===30){x=SZ-C;y=0}else{x=SZ-C;y=C+(i-31)*W}
  if(i%10===0){g.translate(x,y);drawCorner(g,s,C,i);g.restore();continue}
  if(i<10)g.translate(x,y);else if(i<20){g.translate(x+C,y);g.rotate(Math.PI/2);}else if(i<30){g.translate(x+W,y+C);g.rotate(Math.PI);}else{g.translate(x,y+W);g.rotate(-Math.PI/2);}
  drawTile(g,s,W,C);g.restore();}
 g.strokeStyle=ink;g.lineWidth=SZ*.0018;g.strokeRect(1,1,SZ-2,SZ-2);g.strokeRect(C,C,SZ-2*C,SZ-2*C);}
function drawTile(g,s,w,h){const [t,name,ic,grp,price]=s;
 g.fillStyle=paper;g.fillRect(0,0,w,h);g.strokeStyle=ink;g.lineWidth=w*.02;g.strokeRect(0,0,w,h);
 const band=h*.22;
 if(t==='city'){g.fillStyle=G[grp];g.fillRect(0,0,w,band);g.strokeRect(0,0,w,band);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,0,w,band*.35);}
 g.fillStyle=ink;g.textAlign='center';
 let lines=name.split(' ');if(name==='CAISSE DE COMMUNAUTÉ')lines=['CAISSE DE','COMMU-','NAUTÉ'];else if(lines.length>1&&name.length<=9)lines=[name];
 const fs=w*(lines.some(l=>l.length>9)?.105:.13);g.font=`800 ${fs}px Montserrat`;
 const ty=(t==='city'?band:0)+h*.14;lines.forEach((l,k)=>g.fillText(l,w/2,ty+k*fs*1.05));
 const iy=Math.max(h*.6,ty+(lines.length-1)*fs*1.05+w*.3);
 icon(g,ic,w/2,iy,w*(lines.length>2?.36:.48),t==='city'?ink:t==='air'?'#2b59c9':t==='chance'?'#b0303a':t==='comm'?'#1f4f8a':t==='tax'?goldC:'#3a6f8a');
 if(price){g.font=`700 ${w*.12}px Montserrat`;g.fillStyle='#5a4a2a';g.fillText(price+' $',w/2,h*.93)}}
function drawCorner(g,s,C,i){g.fillStyle=i===0?'#e8d9ab':paper2;g.fillRect(0,0,C,C);g.strokeStyle=ink;g.lineWidth=C*.012;g.strokeRect(0,0,C,C);
 g.save();g.translate(C/2,C/2);g.rotate([-.785,.785,2.356,-2.356][i/10]);g.textAlign='center';g.fillStyle=ink;
 const lbl=i===30?['ALLEZ EN','DOUANE']:[s[1]];g.font=`800 ${C*.11}px Montserrat`;lbl.forEach((l,k)=>g.fillText(l,0,-C*.24+k*C*.12));
 icon(g,s[2],0,C*.1,C*.34,i===0||i===30?'#c43a2a':ink);
 if(i===10){g.font=`700 ${C*.07}px Montserrat`;g.fillText('SIMPLE VISITE',0,C*.38)}
 g.restore();}

// ---------- affiches de villes (SVG)
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));const A=p(a),B=p(b);return '#'+A.map((v,k)=>Math.round(v+(B[k]-v)*t).toString(16).padStart(2,'0')).join('')};
export function poster(i, w=340, h=230){
 const s=BOARD[i], t=s[0], col=t==='city'?G[s[3]]:t==='air'?'#2b59c9':'#1d9d9d';
 const top=mix(col,'#ffffff',.55), mid=mix(col,'#ffb38a',.35), bot=mix(col,'#1b1533',.55), ic=s[2];
 let seed=i*97+13;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const sky=Array.from({length:9},(_,k)=>{const x=r()*w,bw=14+r()*26,bh=30+r()*70;return `<rect x="${x}" y="${h*.86-bh}" width="${bw}" height="${bh}" fill="${mix(bot,'#000000',.3)}"/>`}).join('');
 return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="sk${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
 <rect width="${w}" height="${h}" fill="url(#sk${i})"/>
 <g stroke="#fff3d6" stroke-width="2" opacity=".3">${Array.from({length:16},(_,k)=>`<line x1="${w/2}" y1="${h*.62}" x2="${w/2+Math.cos(Math.PI+k*Math.PI/15)*500}" y2="${h*.62+Math.sin(Math.PI+k*Math.PI/15)*500}"/>`).join('')}</g>
 <circle cx="${w/2}" cy="${h*.62}" r="${h*.25}" fill="#fff1d0" opacity=".95"/><circle cx="${w/2}" cy="${h*.62}" r="${h*.25}" fill="none" stroke="#c9952a" stroke-width="3"/>
 ${sky}
 <rect y="${h*.86}" width="${w}" height="${h*.14}" fill="${mix(bot,'#000000',.45)}"/>
 <g transform="translate(${w/2-h*.33},${h*.2}) scale(${h*.66/24})"><path d="${IC[ic]}" fill="${mix(bot,'#000000',.6)}" fill-rule="evenodd"/></g>
 <rect x="5" y="5" width="${w-10}" height="${h-10}" fill="none" stroke="#f6efdd" stroke-width="6"/></svg>`;}
