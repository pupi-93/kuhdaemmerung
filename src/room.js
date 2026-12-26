/* Ein Durable Object = ein dauerhaftes Köln. Autoritative Simulation mit 20 Ticks/s,
   Schnappschüsse mit 10 Hz an alle Handys. Bis zu 5 Spieler, Einstieg jederzeit per Code.
   Die Stadt läuft, sobald einer online ist, und pausiert, wenn niemand da ist. Sie wird nie gelöscht.
   Sparsam (Gratisplan): Hibernation-WebSockets. Tut IDLE_MS lang niemand etwas, schläft das Köln (Pause, kein Timer),
   der Durable Object darf aus dem Speicher – die Verbindungen bleiben offen, eine Eingabe weckt es wieder.
   Ping beantwortet Cloudflare selbst ('p' → 'q'), ohne das Objekt zu wecken. */
import {DurableObject} from 'cloudflare:workers';
import {BUILD} from './static.js';
import {HEIM,VERSION,flush,newGame,newWelt,snapshot,unpack,weltBefehl,weltPack,weltSnap,weltTick,weltUnpack} from '../public/sim.js';

const TICK_MS=50,SEND_EVERY=2,SAVE_EVERY=300,SAVE_DIRTY=100,MAX_SEATS=5,IDLE_MS=10*60e3;

export class Room extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);
  this.meta={seats:[],started:false};this.W=null;this.iv=null;this.n=0;this.act=Date.now();
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','q'));
  ctx.blockConcurrencyWhile(async()=>{
   const o=Object.fromEntries(await ctx.storage.list());if(o.meta)this.meta=o.meta;
   this.W=weltUnpack(o); /* alle Städte und die Welt drumherum, siehe public/sim/welt.js */
   if(this.meta.started&&!this.G)this.meta.started=false;
  });
 }
 /* Köln: die Stadt, in der alle spielen */
 get G(){return this.W&&this.W.staedte[HEIM]}
 async fetch(req){
  /* Umzug einer Stadt vom alten Worker (nur intern über worker.js): nie über ein schon gegründetes Köln schreiben */
  if(new URL(req.url).pathname==='/import'){
   if(this.meta.started&&this.G)return Response.json({ok:false,m:'Unter diesem Code gibt es hier schon ein Köln.'},{status:409});
   const d=await req.json(),g=d&&d.G;
   if(!g||!(g.v>=5&&g.v<=VERSION))return Response.json({ok:false,m:g?`Kein Ewig-Kölle-Stand (Version ${g.v}).`:'Kein Spielstand gefunden.'},{status:422});
   g.roles=[];this.W=newWelt(unpack(g));this.G.v=VERSION;this.meta={seats:[],started:true};this.save();
   return Response.json({ok:true,pop:this.G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0),buildings:this.G.blds.length,time:Math.round(this.G.time)});
  }
  /* Sicherung: gespeicherten Stand als JSON herausgeben (nur lesen) */
  if(new URL(req.url).pathname==='/export'){if(this.W)await this.save();const g=await this.ctx.storage.get('G'),W=await this.ctx.storage.get('W');
   return g?Response.json({G:g,W,meta:this.meta},{headers:{'cache-control':'no-store'}}):Response.json({ok:false,m:'Kein Spielstand.'},{status:404})}
  /* nur lesen: ist die Stadt gespeichert? (tritt nicht als Spieler bei) */
  if(new URL(req.url).pathname==='/info'){const G=this.G;
   return Response.json({started:this.meta.started,players:this.meta.seats.map(s=>s.name),online:this.socks().length,
    saved:!!G,time:G?Math.round(G.time):0,pop:G?G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0):0,buildings:G?G.blds.length:0},{headers:{'cache-control':'no-store'}})}
  if(req.headers.get('Upgrade')!=='websocket')return new Response('WebSocket erwartet',{status:426});
  /* Nach einem Deploy läuft dieser Raum noch mit altem Code: sichern, alle trennen, neu starten.
     Die Spieler verbinden sich sofort wieder und landen im Raum mit dem neuen Code. */
  const wb=req.headers.get('x-build');
  if(wb&&wb!==BUILD){
   clearInterval(this.iv);this.iv=null;
   await this.save();
   for(const w of this.socks()){try{w.close(1012,'update')}catch{}}
   this.ctx.abort('neue Version');
  }
  const u=new URL(req.url),token=(u.searchParams.get('t')||'').slice(0,40),name=(u.searchParams.get('n')||'').trim().slice(0,16);
  const pair=new WebSocketPair(),client=pair[0],ws=pair[1];
  let seat=token?this.meta.seats.findIndex(s=>s.token===token):-1;
  if(seat<0){
   if(token&&this.meta.seats.length<MAX_SEATS){
    this.meta.seats.push({token,name:name||`Spieler ${this.meta.seats.length+1}`});seat=this.meta.seats.length-1;
   }else{
    /* Voll: den Sitz übernehmen, der am längsten offline ist (alte Handys, gelöschter Browser-Speicher).
       Nur wenn wirklich alle 5 gerade online sind, ist das Köln voll. */
    let old=-1;if(token)this.meta.seats.forEach((s,i)=>{if(!this.online(i)&&(old<0||(s.seen||0)<(this.meta.seats[old].seen||0)))old=i});
    if(old<0){
     ws.accept();ws.send(JSON.stringify({t:'err',m:'Dieses Köln ist voll (5 Spieler online).'}));ws.close(4000,'full');
     return new Response(null,{status:101,webSocket:client});
    }
    seat=old;this.meta.seats[seat]={token,name:name||`Spieler ${seat+1}`};
   }
  }else if(name)this.meta.seats[seat].name=name;
  this.meta.seats[seat].seen=Date.now();
  this.ctx.acceptWebSocket(ws);ws.serializeAttachment({seat});this.act=Date.now();
  await this.ctx.storage.deleteAlarm();
  await this.ctx.storage.put('meta',this.meta);
  ws.send(JSON.stringify({t:'hello',seat,b:BUILD}));
  /* Fehlersuche bei hohem Ping: Rechenzentrum des Raums und Einstiegspunkt des Spielers */
  const ec=(req.headers.get('x-colo')||'').slice(0,8);
  this.colo??=fetch('https://www.cloudflare.com/cdn-cgi/trace').then(r=>r.text()).then(t=>(t.match(/colo=(\w+)/)||[])[1]||'?').catch(()=>'?');
  this.colo.then(sc=>{try{ws.send(JSON.stringify({t:'where',sc,ec}))}catch{}});
  this.bcast(this.lobby());
  if(this.meta.started&&this.G)this.voll(m=>ws.send(JSON.stringify(m)));
  this.loop();
  return new Response(null,{status:101,webSocket:client});
 }
 /* offene Verbindungen (überleben den Schlaf), Platz steht im Anhang */
 socks(skip){return this.ctx.getWebSockets().filter(w=>w!==skip&&w.readyState===1)}
 seatOf(w){try{return w.deserializeAttachment().seat}catch{return-1}}
 online(i){return this.socks().some(w=>this.seatOf(w)===i)}
 lobby(){return{t:'lobby',seats:this.meta.seats.map((s,i)=>({name:s.name,on:this.online(i)})),started:this.meta.started}}
 bcast(o,skip){const s=typeof o==='string'?o:JSON.stringify(o);for(const w of this.socks(skip)){try{w.send(s)}catch{}}}
 running(){return this.meta.started&&this.G&&!this.G.paused&&this.socks().length>0}
 loop(){if(this.iv)return;this.last=Date.now();this.acc=0;this.iv=setInterval(()=>this.frame(),TICK_MS)}
 frame(){
  const now=Date.now();this.acc+=Math.min(250,now-this.last);this.last=now;
  while(this.acc>=TICK_MS){
   this.acc-=TICK_MS;this.n++;
   const run=this.running();if(run)weltTick(this.W);
   if(this.G&&this.meta.started&&this.n%(run?SEND_EVERY:10)===0)this.send();
   if(this.n%SAVE_EVERY===0||(this.dirty&&this.n%SAVE_DIRTY===0)){this.dirty=false;this.save()}
  }
  if(this.W&&this.W._neu){this.W._neu=0;this.bcast(weltSnap(this.W))}
  /* niemand tut etwas: schlafen, damit der Durable Object keine Laufzeit verbraucht */
  if(now-this.act>IDLE_MS&&this.meta.started)this.sleep();
 }
 sleep(){
  clearInterval(this.iv);this.iv=null;this.save();
  this.bcast({t:'sleep',m:'💤 Köln schläft, weil 10 Minuten niemand etwas getan hat. Antippen weckt es.'});
 }
 /* voller Stand für Neue und nach dem Aufwachen: Stadt und Weltkarte */
 voll(an=m=>this.bcast(m)){an(snapshot(this.G,true));an(weltSnap(this.W))}
 send(){this.bcast(snapshot(this.G,false));flush(this.G)}
 save(){return this.ctx.storage.put({...(this.W?weltPack(this.W):{}),meta:this.meta})} /* alles in einem Schritt, damit Stadt und Welt zusammenpassen */
 start(){
  this.W=newWelt(newGame());this.meta.started=true;this.save();
  this.bcast(this.lobby());this.voll();
 }
 /* Hibernation: Cloudflare ruft diese Methoden, auch nach dem Aufwachen */
 webSocketMessage(ws,data){
  if(typeof data!=='string'||data.length>16000)return;
  let m;try{m=JSON.parse(data)}catch{return}
  const seat=this.seatOf(ws);if(seat<0)return;
  this.act=Date.now();if(!this.iv&&this.meta.started){this.loop();if(this.G)this.voll()} /* aufgewacht: alle bekommen den vollen Stand */
  if(m.t==='act')return; /* nur „ich bin da“: hält wach bzw. weckt */
  /* Vögel der Mitspieler: nur weiterreichen, nicht speichern */
  if(m.t==='bird'&&Array.isArray(m.b)&&m.b.length===6&&m.b.every(Number.isFinite)){
   this.bcast({t:'bird',s:seat,b:m.b},ws);return}
  /* Schicht im Brauhaus (Minispiel): das Handy des Köbes rechnet, der Raum reicht nur weiter – an alle oder an die Mitspieler */
  if(m.t==='kn'&&m.d&&typeof m.d==='object'){const s=JSON.stringify({t:'kn',s:seat,d:m.d});
   for(const w of this.socks(ws))if(!Array.isArray(m.to)||m.to.includes(this.seatOf(w)))try{w.send(s)}catch{}
   return}
  if(m.t==='start'&&!this.meta.started)this.start();
  if(m.t==='cmd'&&this.G&&this.meta.started){
   weltBefehl(this.W,seat,m,this.meta.seats.map((_,i)=>this.online(i)));this.dirty=true; /* Bauten binnen 1 s sichern */
   if(!this.running())this.send();
  }
 }
 webSocketClose(ws){this.drop(ws)}
 webSocketError(ws){this.drop(ws)}
 drop(ws){
  const seat=this.seatOf(ws);try{ws.close(1000,'tschüss')}catch{}
  if(this.meta.seats[seat])this.meta.seats[seat].seen=Date.now();
  this.bcast(this.lobby(),ws);
  if(!this.socks(ws).length){
   clearInterval(this.iv);this.iv=null;this.save();
   /* Nur nie gestartete Räume räumen sich nach 3 Tagen auf. Ein gegründetes Köln bleibt für immer. */
   if(!this.meta.started)this.ctx.storage.setAlarm(Date.now()+3*864e5);
  }
 }
 async alarm(){if(!this.socks().length&&!this.meta.started){await this.ctx.storage.deleteAll();this.meta={seats:[],started:false};this.W=null}}
}
