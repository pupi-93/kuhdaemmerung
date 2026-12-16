/* Ein Durable Object = ein dauerhaftes Köln. Autoritative Simulation mit 20 Ticks/s,
   Schnappschüsse mit 10 Hz an alle Handys. Bis zu 5 Spieler, Einstieg jederzeit per Code.
   Die Stadt läuft, sobald einer online ist, und pausiert, wenn niemand da ist. Sie wird nie gelöscht. */
import {DurableObject} from 'cloudflare:workers';
import {BUILD} from './static.js';
import {newGame,tick,command,snapshot,flush,pack,unpack,VERSION} from '../public/sim.js';

const TICK_MS=50,SEND_EVERY=2,SAVE_EVERY=300,MAX_SEATS=5;

export class Room extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);
  this.conns=new Set();this.meta={seats:[],started:false};this.G=null;this.iv=null;this.n=0;
  ctx.blockConcurrencyWhile(async()=>{
   const m=await ctx.storage.get('meta');if(m)this.meta=m;
   const g=await ctx.storage.get('G');if(g&&g.v>=5&&g.v<=VERSION){this.G=unpack(g);this.G.v=VERSION} /* Kölle-Stände werden übernommen; nur alte Frostnest-Stände (v<5) passen nicht mehr */
   if(this.meta.started&&!this.G)this.meta.started=false;
  });
 }
 async fetch(req){
  /* Umzug einer Stadt vom alten Worker (nur intern über worker.js): nie über ein schon gegründetes Köln schreiben */
  if(new URL(req.url).pathname==='/import'){
   if(this.meta.started&&this.G)return Response.json({ok:false,m:'Unter diesem Code gibt es hier schon ein Köln.'},{status:409});
   const d=await req.json(),g=d&&d.G;
   if(!g||!(g.v>=5&&g.v<=VERSION))return Response.json({ok:false,m:g?`Kein Ewig-Kölle-Stand (Version ${g.v}).`:'Kein Spielstand gefunden.'},{status:422});
   g.roles=[];this.G=unpack(g);this.G.v=VERSION;this.meta={seats:[],started:true};this.save();
   return Response.json({ok:true,pop:this.G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0),buildings:this.G.blds.length,time:Math.round(this.G.time)});
  }
  /* Sicherung: gespeicherten Stand als JSON herausgeben (nur lesen) */
  if(new URL(req.url).pathname==='/export'){if(this.G)await this.ctx.storage.put('G',pack(this.G));const g=await this.ctx.storage.get('G');
   return g?Response.json({G:g,meta:this.meta},{headers:{'cache-control':'no-store'}}):Response.json({ok:false,m:'Kein Spielstand.'},{status:404})}
  /* nur lesen: ist die Stadt gespeichert? (tritt nicht als Spieler bei) */
  if(new URL(req.url).pathname==='/info'){const G=this.G;
   return Response.json({started:this.meta.started,players:this.meta.seats.map(s=>s.name),online:this.conns.size,
    saved:!!G,time:G?Math.round(G.time):0,pop:G?G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0):0,buildings:G?G.blds.length:0},{headers:{'cache-control':'no-store'}})}
  if(req.headers.get('Upgrade')!=='websocket')return new Response('WebSocket erwartet',{status:426});
  /* Nach einem Deploy läuft dieser Raum noch mit altem Code: sichern, alle trennen, neu starten.
     Die Spieler verbinden sich sofort wieder und landen im Raum mit dem neuen Code. */
  const wb=req.headers.get('x-build');
  if(wb&&wb!==BUILD){
   clearInterval(this.iv);this.iv=null;
   if(this.G)await this.ctx.storage.put('G',pack(this.G));await this.ctx.storage.put('meta',this.meta);
   for(const c of this.conns){try{c.ws.close(1012,'update')}catch{}}this.conns.clear();
   this.ctx.abort('neue Version');
  }
  const u=new URL(req.url),token=(u.searchParams.get('t')||'').slice(0,40),name=(u.searchParams.get('n')||'').trim().slice(0,16);
  const pair=new WebSocketPair(),client=pair[0],ws=pair[1];ws.accept();
  let seat=token?this.meta.seats.findIndex(s=>s.token===token):-1;
  if(seat<0){
   if(token&&this.meta.seats.length<MAX_SEATS){
    this.meta.seats.push({token,name:name||`Spieler ${this.meta.seats.length+1}`});seat=this.meta.seats.length-1;
   }else{
    /* Voll: den Sitz übernehmen, der am längsten offline ist (alte Handys, gelöschter Browser-Speicher).
       Nur wenn wirklich alle 5 gerade online sind, ist das Köln voll. */
    let old=-1;if(token)this.meta.seats.forEach((s,i)=>{if(!this.online(i)&&(old<0||(s.seen||0)<(this.meta.seats[old].seen||0)))old=i});
    if(old<0){
     ws.send(JSON.stringify({t:'err',m:'Dieses Köln ist voll (5 Spieler online).'}));ws.close(4000,'full');
     return new Response(null,{status:101,webSocket:client});
    }
    seat=old;this.meta.seats[seat]={token,name:name||`Spieler ${seat+1}`};
   }
  }else if(name)this.meta.seats[seat].name=name;
  this.meta.seats[seat].seen=Date.now();
  const c={ws,seat};this.conns.add(c);
  ws.addEventListener('message',e=>this.onMsg(c,e.data));
  ws.addEventListener('close',()=>this.drop(c));
  ws.addEventListener('error',()=>this.drop(c));
  await this.ctx.storage.deleteAlarm();
  await this.ctx.storage.put('meta',this.meta);
  ws.send(JSON.stringify({t:'hello',seat,b:BUILD}));
  /* Fehlersuche bei hohem Ping: Rechenzentrum des Raums und Einstiegspunkt des Spielers */
  const ec=(req.headers.get('x-colo')||'').slice(0,8);
  this.colo??=fetch('https://www.cloudflare.com/cdn-cgi/trace').then(r=>r.text()).then(t=>(t.match(/colo=(\w+)/)||[])[1]||'?').catch(()=>'?');
  this.colo.then(sc=>{try{ws.send(JSON.stringify({t:'where',sc,ec}))}catch{}});
  this.bcast(this.lobby());
  if(this.meta.started&&this.G)ws.send(JSON.stringify(snapshot(this.G,true)));
  this.loop();
  return new Response(null,{status:101,webSocket:client});
 }
 online(i){for(const c of this.conns)if(c.seat===i)return true;return false}
 lobby(){return{t:'lobby',seats:this.meta.seats.map((s,i)=>({name:s.name,on:this.online(i)})),started:this.meta.started}}
 bcast(o){const s=typeof o==='string'?o:JSON.stringify(o);for(const c of this.conns){try{c.ws.send(s)}catch{}}}
 running(){return this.meta.started&&this.G&&!this.G.paused&&this.conns.size>0}
 loop(){if(this.iv)return;this.last=Date.now();this.acc=0;this.iv=setInterval(()=>this.frame(),TICK_MS)}
 frame(){
  const now=Date.now();this.acc+=Math.min(250,now-this.last);this.last=now;
  while(this.acc>=TICK_MS){
   this.acc-=TICK_MS;this.n++;
   const run=this.running();if(run)tick(this.G);
   if(this.G&&this.meta.started&&this.n%(run?SEND_EVERY:10)===0)this.send();
   if(this.n%SAVE_EVERY===0||(this.dirty&&this.n%20===0)){this.dirty=false;this.save()}
  }
 }
 send(){this.bcast(snapshot(this.G,false));flush(this.G)}
 save(){if(this.G)this.ctx.storage.put('G',pack(this.G));this.ctx.storage.put('meta',this.meta)}
 start(){
  this.G=newGame();this.meta.started=true;this.save();
  this.bcast(this.lobby());this.bcast(snapshot(this.G,true));
 }
 onMsg(c,data){
  if(typeof data!=='string'||data.length>16000)return;
  let m;try{m=JSON.parse(data)}catch{return}
  if(m.t==='ping'){try{c.ws.send(JSON.stringify({t:'pong',c:m.c}))}catch{}return}
  /* Vögel der Mitspieler: nur weiterreichen, nicht speichern */
  if(m.t==='bird'&&Array.isArray(m.b)&&m.b.length===6&&m.b.every(Number.isFinite)){
   const s=JSON.stringify({t:'bird',s:c.seat,b:m.b});for(const o of this.conns)if(o!==c){try{o.ws.send(s)}catch{}}return}
  if(m.t==='start'&&!this.meta.started)this.start();
  if(m.t==='cmd'&&this.G&&this.meta.started){
   command(this.G,c.seat,m,this.meta.seats.map((_,i)=>this.online(i)));this.dirty=true; /* Bauten binnen 1 s sichern */
   if(!this.running())this.send();
  }
 }
 drop(c){
  if(!this.conns.delete(c))return;
  if(this.meta.seats[c.seat])this.meta.seats[c.seat].seen=Date.now();
  this.bcast(this.lobby());
  if(!this.conns.size){
   clearInterval(this.iv);this.iv=null;this.save();
   /* Nur nie gestartete Räume räumen sich nach 3 Tagen auf. Ein gegründetes Köln bleibt für immer. */
   if(!this.meta.started)this.ctx.storage.setAlarm(Date.now()+3*864e5);
  }
 }
 async alarm(){if(!this.conns.size&&!this.meta.started){await this.ctx.storage.deleteAll();this.meta={seats:[],started:false};this.G=null}}
}
