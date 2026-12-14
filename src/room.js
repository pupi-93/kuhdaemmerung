/* Ein Durable Object = ein Spielraum. Autoritative Simulation mit 20 Ticks/s,
   Schnappschüsse mit 10 Hz an beide Handys. Fehlt ein Spieler, hält das Spiel an. */
import {DurableObject} from 'cloudflare:workers';
import {newGame,tick,command,snapshot,flush,pack,VERSION} from '../public/sim.js';

const TICK_MS=50,SEND_EVERY=2,SAVE_EVERY=300,MAX_SEATS=2;

export class Room extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);
  this.conns=new Set();this.meta={seats:[],started:false};this.G=null;this.iv=null;this.n=0;
  ctx.blockConcurrencyWhile(async()=>{
   const m=await ctx.storage.get('meta');if(m)this.meta=m;
   const g=await ctx.storage.get('G');if(g&&g.v===VERSION)this.G=g; /* alter Spielstand passt nicht mehr zur Karte */
  });
 }
 async fetch(req){
  if(req.headers.get('Upgrade')!=='websocket')return new Response('WebSocket erwartet',{status:426});
  const u=new URL(req.url),token=(u.searchParams.get('t')||'').slice(0,40),name=(u.searchParams.get('n')||'').trim().slice(0,16);
  const pair=new WebSocketPair(),client=pair[0],ws=pair[1];ws.accept();
  let seat=token?this.meta.seats.findIndex(s=>s.token===token):-1;
  if(seat<0){
   if(!token||this.meta.started||this.meta.seats.length>=MAX_SEATS){
    ws.send(JSON.stringify({t:'err',m:this.meta.started?'Das Spiel läuft bereits ohne dich.':'Der Raum ist voll.'}));ws.close(4000,'full');
    return new Response(null,{status:101,webSocket:client});
   }
   this.meta.seats.push({token,name:name||`Spieler ${this.meta.seats.length+1}`});seat=this.meta.seats.length-1;
  }else if(name)this.meta.seats[seat].name=name;
  const c={ws,seat};this.conns.add(c);
  ws.addEventListener('message',e=>this.onMsg(c,e.data));
  ws.addEventListener('close',()=>this.drop(c));
  ws.addEventListener('error',()=>this.drop(c));
  await this.ctx.storage.deleteAlarm();
  await this.ctx.storage.put('meta',this.meta);
  ws.send(JSON.stringify({t:'hello',seat}));
  this.bcast(this.lobby());
  if(this.meta.started&&this.G)ws.send(JSON.stringify(snapshot(this.G,true)));
  this.loop();
  return new Response(null,{status:101,webSocket:client});
 }
 online(i){for(const c of this.conns)if(c.seat===i)return true;return false}
 lobby(){return{t:'lobby',seats:this.meta.seats.map((s,i)=>({name:s.name,on:this.online(i)})),started:this.meta.started}}
 bcast(o){const s=typeof o==='string'?o:JSON.stringify(o);for(const c of this.conns){try{c.ws.send(s)}catch{}}}
 running(){return this.meta.started&&this.G&&!this.G.over&&!this.G.paused&&this.meta.seats.every((_,i)=>this.online(i))}
 loop(){if(this.iv)return;this.last=Date.now();this.acc=0;this.iv=setInterval(()=>this.frame(),TICK_MS)}
 frame(){
  const now=Date.now();this.acc+=Math.min(250,now-this.last);this.last=now;
  while(this.acc>=TICK_MS){
   this.acc-=TICK_MS;this.n++;
   const run=this.running();if(run)tick(this.G);
   if(this.G&&this.meta.started&&this.n%(run?SEND_EVERY:10)===0)this.send();
   if(this.n%SAVE_EVERY===0)this.save();
  }
 }
 send(){const s=snapshot(this.G,false);s.hold=!this.running()&&!this.G.paused&&!this.G.over?1:0;this.bcast(s);flush(this.G)}
 save(){if(this.G)this.ctx.storage.put('G',pack(this.G));this.ctx.storage.put('meta',this.meta)}
 start(){
  this.G=newGame(this.meta.seats.length);this.meta.started=true;this.save();
  this.bcast(this.lobby());this.bcast(snapshot(this.G,true));
 }
 onMsg(c,data){
  if(typeof data!=='string'||data.length>8000)return;
  let m;try{m=JSON.parse(data)}catch{return}
  if(m.t==='ping'){try{c.ws.send(JSON.stringify({t:'pong',c:m.c}))}catch{}return}
  if(m.t==='start'&&!this.meta.started)this.start();
  if(m.t==='restart'&&this.G&&this.G.over)this.start();
  if(m.t==='cmd'&&this.G&&this.meta.started){command(this.G,c.seat,m);if(!this.running())this.send()}
 }
 drop(c){
  if(!this.conns.delete(c))return;
  this.bcast(this.lobby());
  if(!this.conns.size){
   clearInterval(this.iv);this.iv=null;this.save();
   this.ctx.storage.setAlarm(Date.now()+3*864e5); // verwaiste Räume nach 3 Tagen löschen
  }
 }
 async alarm(){if(!this.conns.size){await this.ctx.storage.deleteAll();this.meta={seats:[],started:false};this.G=null}}
}
