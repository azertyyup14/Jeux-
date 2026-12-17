// Réseau : relais MQTT public (WebSocket sécurisé). Le code de partie indique le relais utilisé.
import mqtt from 'mqtt/dist/mqtt.esm';
export const BROKERS = (window.TDM_BROKERS) || ['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
const L1='ABCDEFGHJK', L2='MNPQRSTUVWXYZ';
export function makeCode(broker){ const set = broker===0?L1:L2, all='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c=set[Math.floor(Math.random()*set.length)]; for(let i=0;i<4;i++) c+=all[Math.floor(Math.random()*all.length)]; return c; }
export const brokerOf = code => L1.includes(code[0]) ? 0 : 1;
const PFX = 'tourdumonde-v1/';

export function connect(url, timeout=7000){
 return new Promise((res, rej)=>{
  const c = mqtt.connect(url, {clientId:'tdm_'+Math.random().toString(36).slice(2,10), clean:true, connectTimeout:timeout, reconnectPeriod:2000, keepalive:20});
  const t = setTimeout(()=>{ c.end(true); rej(new Error('timeout')); }, timeout+500);
  c.once('connect', ()=>{ clearTimeout(t); res(c); });
  c.once('error', e=>{ clearTimeout(t); c.end(true); rej(e); });
 });
}

export class Room {
 constructor(client, code, me, h){ this.c=client; this.code=code; this.me=me; this.h=h; this.state=null; this.lastHb=0; this.q=[]; this.busy=false;
  const b=PFX+code+'/';
  this.T={s:b+'s', a:b+'a', hb:b+'hb', e:b+'e/'+me};
  client.subscribe([this.T.s,this.T.a,this.T.hb,this.T.e], {qos:1});
  client.on('message', (topic, buf)=>{ let m; try{ m=JSON.parse(buf.toString()); }catch{ return; }
   if (topic===this.T.s){ if (!this.state || m.seq>=this.state.seq || m.v!==this.state.v){ this.state=m; h.onState(m); } }
   else if (topic===this.T.hb){ this.lastHb=Date.now(); this.hbFrom=m.id; }
   else if (topic===this.T.e) h.onError?.(m.msg);
   else if (topic===this.T.a && this.isHost()) { this.q.push(m); this.pump(); }
  });
  client.on('reconnect', ()=>h.onNet?.('reconnect')); client.on('connect', ()=>h.onNet?.('ok')); client.on('offline', ()=>h.onNet?.('offline'));
  this.hbTimer = setInterval(()=>{ if (this.isHost()) client.publish(this.T.hb, JSON.stringify({id:me,t:Date.now()})); }, 4000);
 }
 isHost(){ return this.state && this.state.host===this.me; }
 publish(state){ this.state=state; this.c.publish(this.T.s, JSON.stringify(state), {qos:1, retain:true}); this.h.onState(state); }
 send(a){ a.id=this.me; if (this.isHost()){ this.q.push(a); this.pump(); } else this.c.publish(this.T.a, JSON.stringify(a), {qos:1}); }
 pump(){ if (this.busy) return; this.busy=true;
  while (this.q.length){ const a=this.q.shift();
   try { const ns=this.h.reduce(this.state, a); this.publish(ns); }
   catch(e){ if (a.id===this.me) this.h.onError?.(e.message); else this.c.publish(PFX+this.code+'/e/'+a.id, JSON.stringify({msg:e.message})); }
  } this.busy=false; }
 hostAlive(){ return this.isHost() || Date.now()-this.lastHb < 15000; }
 close(){ clearInterval(this.hbTimer); this.c.end(true); }
}
