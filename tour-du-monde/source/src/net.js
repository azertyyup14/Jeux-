// Réseau : plusieurs relais MQTT publics (WebSocket sécurisé) utilisés EN MÊME TEMPS.
// Chaque appareil se connecte à tous ceux qu'il peut joindre ; l'état et les actions passent par tous.
// Si un réseau bloque un relais (ports 8084/8884 souvent bloqués en 4G), un autre fait le lien.
import mqtt from 'mqtt/dist/mqtt.esm';
export const BROKERS = (window.TDM_BROKERS) || [
 {url:'wss://public.cloud.shiftr.io', username:'public', password:'public'},
 {url:'wss://broker.hivemq.com:8884/mqtt'},
 {url:'wss://broker.emqx.io:8084/mqtt'},
 {url:'wss://test.mosquitto.org:8081/'},
];
const ALL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function makeCode(){ let c=''; for(let i=0;i<5;i++) c+=ALL[Math.floor(Math.random()*ALL.length)]; return c; }
const PFX = 'tourdumonde-v2/';
const norm = b => typeof b==='string' ? {url:b} : b;

function connectOne(b, timeout){
 return new Promise((res, rej)=>{
  const {url, ...auth} = norm(b);
  let c; try { c = mqtt.connect(url, {clientId:'tdm_'+Math.random().toString(36).slice(2,10), clean:true, connectTimeout:timeout, reconnectPeriod:3000, keepalive:20, ...auth}); } catch(e){ return rej(e); }
  const t = setTimeout(()=>{ c.end(true); rej(new Error('timeout')); }, timeout+500);
  c.once('connect', ()=>{ clearTimeout(t); res(c); });
  c.once('error', e=>{ clearTimeout(t); c.end(true); rej(e); });
 });
}

// Connexion à tous les relais en parallèle : résout dès le premier, les suivants arrivent par mesh.onAdd.
export function connect(timeout=8000){
 const mesh = {clients:[], onAdd:null};
 return new Promise((res, rej)=>{
  let pending = BROKERS.length, done=false;
  BROKERS.forEach(b => connectOne(b, timeout).then(c=>{
   mesh.clients.push(c); mesh.onAdd?.(c);
   if (!done){ done=true; res(mesh); }
  }).catch(()=>{}).finally(()=>{ if (--pending===0 && !done) rej(new Error('Aucun relais joignable')); }));
 });
}

export class Room {
 constructor(mesh, code, me, h){ this.mesh=mesh; this.code=code; this.me=me; this.h=h; this.state=null; this.lastHb=0; this.q=[]; this.busy=false; this.seen=new Map();
  const b=PFX+code+'/';
  this.T={s:b+'s', a:b+'a', hb:b+'hb', e:b+'e/'+me};
  mesh.clients.forEach(c=>this.attach(c));
  mesh.onAdd = c => { this.attach(c); if (this.isHost()) c.publish(this.T.s, JSON.stringify(this.state), {qos:1, retain:true}); };
  this.hbTimer = setInterval(()=>{ if (this.isHost()) this.pubAll(this.T.hb, JSON.stringify({id:me,t:Date.now()})); }, 4000);
 }
 attach(client){
  client.subscribe([this.T.s,this.T.a,this.T.hb,this.T.e], {qos:1});
  client.on('message', (topic, buf)=>{ let m; try{ m=JSON.parse(buf.toString()); }catch{ return; }
   if (topic===this.T.s){ if (!this.state || m.seq>this.state.seq || m.v!==this.state.v){ this.state=m; this.h.onState(m); } }
   else if (topic===this.T.hb){ this.lastHb=Date.now(); }
   else if (topic===this.T.e){ if (this.dup(m.n)) return; this.h.onError?.(m.msg); }
   else if (topic===this.T.a && this.isHost()) { if (this.dup(m.n)) return; this.q.push(m); this.pump(); }
  });
  client.on('connect', ()=>this.net()); client.on('offline', ()=>this.net()); client.on('close', ()=>this.net());
 }
 net(){ this.h.onNet?.(this.mesh.clients.some(c=>c.connected) ? 'ok' : 'offline'); }
 dup(n){ if (!n) return false; if (this.seen.has(n)) return true; this.seen.set(n,1); if (this.seen.size>500) this.seen.delete(this.seen.keys().next().value); return false; }
 pubAll(topic, msg, opts={qos:1}){ this.mesh.clients.forEach(c=>{ try{ c.publish(topic, msg, opts); }catch{} }); }
 isHost(){ return this.state && this.state.host===this.me; }
 publish(state){ this.state=state; this.pubAll(this.T.s, JSON.stringify(state), {qos:1, retain:true}); this.h.onState(state); }
 send(a){ a.id=this.me; a.n=this.me+'.'+Date.now().toString(36)+'.'+Math.random().toString(36).slice(2,7);
  if (this.isHost()){ this.dup(a.n); this.q.push(a); this.pump(); } else this.pubAll(this.T.a, JSON.stringify(a)); }
 pump(){ if (this.busy) return; this.busy=true;
  while (this.q.length){ const a=this.q.shift();
   try { const ns=this.h.reduce(this.state, a); this.publish(ns); }
   catch(e){ if (a.id===this.me) this.h.onError?.(e.message); else this.pubAll(PFX+this.code+'/e/'+a.id, JSON.stringify({msg:e.message, n:a.n+'e'})); }
  } this.busy=false; }
 hostAlive(){ return this.isHost() || Date.now()-this.lastHb < 15000; }
 close(){ clearInterval(this.hbTimer); this.mesh.clients.forEach(c=>c.end(true)); }
}
