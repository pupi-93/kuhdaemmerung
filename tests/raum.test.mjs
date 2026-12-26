/* Online-Raum (src/room.js) mit mehreren Spielern: der echte Server-Code, nur Cloudflare ist nachgestellt */
import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import * as SIM from '../public/sim.js';
import {seed,popOf} from './run.mjs';

/* ---------- Cloudflare nachgestellt ---------- */
const js=s=>'data:text/javascript,'+encodeURIComponent(s);
registerHooks({resolve(s,c,n){
 if(s==='cloudflare:workers')return{url:js('export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}'),shortCircuit:true};
 if(s==='./static.js')return{url:js('export const BUILD="test";export default {}'),shortCircuit:true};
 return n(s,c)}});
class WS{constructor(){this.readyState=1;this.got=[]}
 send(s){if(this.readyState!==1)throw Error('zu');this.got.push(JSON.parse(s))}
 close(){this.readyState=3}serializeAttachment(a){this.att=a}deserializeAttachment(){return this.att}accept(){}
 letzte(t,f=()=>true){return this.got.filter(m=>m.t===t&&f(m)).at(-1)}}
globalThis.WebSocketPair=class{constructor(){this[0]={};this[1]=new WS()}};
globalThis.WebSocketRequestResponsePair=class{};
const R=globalThis.Response;
globalThis.Response=class extends R{constructor(b,o={}){super(b,o.status===101?{...o,status:200}:o);this.ws=o.webSocket}};
globalThis.fetch=async()=>new R('colo=CGN');
const {Room}=await import('../src/room.js');
mock.timers.enable({apis:['setInterval','Date']});

/* Speicher wie beim Durable Object: kopiert Werte, überlebt den Raum */
class Speicher{constructor(o={}){this.m=new Map(Object.entries(structuredClone(o)))}
 async get(k){return structuredClone(this.m.get(k))}
 async list(){return structuredClone(this.m)}
 put(k,v){for(const[a,b]of typeof k==='string'?[[k,v]]:Object.entries(k))this.m.set(a,structuredClone(b));return Promise.resolve()}
 async deleteAlarm(){}setAlarm(){}async deleteAll(){this.m.clear()}}
async function raum(sp){
 const socks=[];let fertig;
 const ctx={storage:sp,setWebSocketAutoResponse(){},blockConcurrencyWhile(f){fertig=f()},getWebSockets:()=>socks,acceptWebSocket:w=>socks.push(w),abort(){}};
 const r=new Room(ctx,{});await fertig;
 r.rein=async(t,n=t)=>{const v=socks.length;await r.fetch(new Request(`https://x/ws/TEST?t=${t}&n=${n}`,{headers:{Upgrade:'websocket'}}));return socks[v]};
 r.sagt=(w,m)=>r.webSocketMessage(w,JSON.stringify(m));
 r.lies=async p=>(await r.fetch(new Request('https://x'+p))).json();
 return r;
}
const s=n=>{for(let i=0;i<n*20;i++)mock.timers.tick(50)}; /* in Schritten, sonst springt die Uhr */
const save=f=>JSON.parse(readFileSync(new URL('../saves/'+f+'.json',import.meta.url))).G;

test('drei Spieler: gründen, bauen, später dazukommen – alle sehen dasselbe Köln',async()=>{
 seed(7);const sp=new Speicher(),r=await raum(sp),a=await r.rein('anna'),b=await r.rein('ben');
 assert.deepEqual([a,b].map(w=>w.letzte('hello').seat),[0,1]);assert.equal(b.letzte('s'),undefined);
 r.sagt(a,{t:'start'});assert.equal(a.letzte('s').full,1);assert.deepEqual(a.letzte('s'),b.letzte('s'));
 r.sagt(b,{t:'cmd',c:'role',r:'feld'});
 r.sagt(b,{t:'cmd',c:'build',k:'wood',x:88,y:84});s(1);assert.ok(!r.G.blds.some(q=>q.k==='wood'),'Feldherr baut keinen Holzfäller');
 r.sagt(a,{t:'cmd',c:'build',k:'wood',x:88,y:84});s(1);
 const k=SIM.BK.indexOf('wood');for(const w of [a,b])assert.ok(w.got.some(m=>m.t==='s'&&!m.full&&m.b.some(q=>q[1]===k)),'Bau kommt an');
 assert.deepEqual(a.letzte('s'),b.letzte('s'));
 const c=await r.rein('cem');assert.equal(c.letzte('s').full,1);assert.ok(c.letzte('s').b.some(q=>q[1]===k));
 assert.deepEqual(a.letzte('lobby').seats.map(q=>q.on),[true,true,true]);
 assert.ok(Math.abs(r.W.time-2)<.2,'Weltuhr läuft mit');
 /* alle weg: gespeichert, neuer Raum aus demselben Speicher macht weiter */
 for(const w of [a,b,c])r.drop(w);const t=r.W.time,g=r.G.time;s(60);assert.equal(r.W.time,t,'ohne Spieler steht die Zeit');
 const r2=await raum(sp),b2=await r2.rein('ben');
 assert.equal(b2.letzte('hello').seat,1);assert.equal(b2.letzte('s').full,1);assert.ok(r2.G.blds.some(q=>q.k==='wood'));
 assert.equal(r2.W.time,t);assert.equal(r2.G.time,g);r2.drop(b2);
});
test('Weltkarte online: Handel und Späher, alle sehen dieselben Züge, Nachrichten nur bei Änderung',async()=>{
 seed(11);const sp=new Speicher(),r=await raum(sp),a=await r.rein('anna'),b=await r.rein('ben');r.sagt(a,{t:'start'});
 assert.deepEqual(b.letzte('w').zuege,[]);r.sagt(a,{t:'cmd',c:'role',r:'handel'});r.sagt(b,{t:'cmd',c:'role',r:'feld'});
 r.sagt(b,{t:'cmd',c:'handel',o:'juelich',i:0,n:1});s(1);assert.equal(r.W.zuege.length,0,'Feldherr handelt nicht');
 r.sagt(a,{t:'cmd',c:'handel',o:'juelich',i:0,n:2});r.sagt(b,{t:'cmd',c:'spaeh',o:'juelich'});s(1);
 assert.equal(a.letzte('w').zuege.length,2);assert.deepEqual(a.letzte('w'),b.letzte('w'));
 const n=a.got.filter(m=>m.t==='w').length;s(20);assert.equal(a.got.filter(m=>m.t==='w').length,n,'keine Nachricht, solange nichts passiert');
 const c=await r.rein('cem');assert.equal(c.letzte('w').zuege.length,2,'wer später kommt, sieht die Züge');
 s(35);assert.equal(b.letzte('w').ber.length,1);assert.ok(a.letzte('w').wissen.juelich.k);assert.equal(a.letzte('w').orte,undefined,'Kurse bleiben auf dem Server');
 r.sagt(a,{t:'cmd',c:'pause'});s(1);assert.equal(b.letzte('w').paused,1);const t=r.W.time;s(5);assert.equal(r.W.time,t);r.sagt(a,{t:'cmd',c:'pause'});s(1);assert.equal(b.letzte('w').paused,0);
 /* alle gehen, später geht es genau dort weiter */
 for(const w of [a,b,c])r.drop(w);const z=r.W.zuege.length;const r2=await raum(sp),a2=await r2.rein('anna');assert.equal(a2.letzte('w').zuege.length,z);assert.equal(a2.letzte('w').ber.length,1);r2.drop(a2);
});
test('Feldzug online: nur der Feldherr, nicht mit fremden Regimentern, Überfall sehen alle',async()=>{
 seed(12);const G={...save('episode-1-ende'),paused:0,evT:1e9},sp=new Speicher({G,meta:{seats:[{token:'anna',name:'Anna'},{token:'ben',name:'Ben'}],started:true}});
 const r=await raum(sp),a=await r.rein('anna'),b=await r.rein('ben');r.G.roles=['feld','bau'];const L=r.G.regs.filter(q=>q.side===0);L.forEach((q,i)=>q.owner=i%2);const n=L.length,ids=L.map(q=>q.id);
 r.sagt(b,{t:'cmd',c:'angriff',o:'l_sieg',r:ids});s(1);assert.equal(r.W.zuege.length,0,'der Baumeister nicht');
 r.sagt(a,{t:'cmd',c:'angriff',o:'l_sieg',r:ids});s(1);const z=a.letzte('w').zuege[0];assert.equal(z.last.regs.length,L.filter(q=>q.owner===0).length);assert.deepEqual(a.letzte('w'),b.letzte('w'));
 assert.equal(b.letzte('s').u.filter(q=>q[1]===0).length,n-z.last.regs.length,'fehlen in der Stadt');
 r.G.evT=r.G.time;r.G.evs.kind=0;r.G.evs.zieht=1;r.G.evs.raidAt=r.G.time+600;s(1);for(const w of [a,b])assert.ok(w.letzte('w').zuege.some(q=>q.art==='raid'));
 r.drop(a);r.drop(b);const r2=await raum(sp);assert.equal(r2.W.zuege.length,2,'nach dem Laden noch unterwegs');
});
test('bestehendes Köln (nur G und meta gespeichert) läuft weiter',async()=>{
 seed(8);const G={...save('episode-1-ende'),paused:0},sp=new Speicher({G,meta:{seats:[{token:'anna',name:'Anna'}],started:true}});
 const r=await raum(sp),pop=popOf(r.G),a=await r.rein('anna');
 assert.equal(a.letzte('s').pop,pop);assert.ok(pop>1000);
 SIM.losschicken(r.W,'test','koeln','xanten',['fuss']);s(6);assert.ok(r.W.time>5);r.drop(a);
 assert.deepEqual([...sp.m.keys()].sort(),['G','W','meta']);assert.equal(typeof sp.m.get('G').tt,'string','altes Format');
 assert.equal((await raum(sp)).W.zuege.length,1);
 const e=await r.lies('/export');assert.equal(e.G.v,SIM.VERSION);assert.equal(e.W.zuege.length,1);
 assert.equal((await r.lies('/info')).saved,true);
});
test('Pause, Schlaf nach 10 Minuten und Wecken',async()=>{
 seed(9);const r=await raum(new Speicher()),a=await r.rein('anna'),b=await r.rein('ben');r.sagt(a,{t:'start'});s(1);
 r.sagt(b,{t:'cmd',c:'pause'});const t=r.W.time;s(5);assert.equal(r.W.time,t);r.sagt(a,{t:'cmd',c:'pause'});s(1);assert.ok(r.W.time>t);
 r.act=Date.now()-11*60e3;s(1);assert.ok(a.letzte('sleep')&&b.letzte('sleep'));const u=r.W.time;s(30);assert.equal(r.W.time,u);
 r.sagt(b,{t:'act'});s(1);assert.ok(r.W.time>u);for(const w of [a,b])r.drop(w);
});
test('Umzug hinein: Import nur in leere Räume, unbenutzte Codes speichern nichts',async()=>{
 const sp=new Speicher(),r=await raum(sp),rein=()=>r.fetch(new Request('https://x/import',{method:'POST',body:JSON.stringify({G:save('CCAA-2026-12-16')})}));
 assert.equal((await r.lies('/export')).ok,false);assert.equal(sp.m.size,0);
 assert.equal((await (await rein()).json()).ok,true);assert.equal(popOf(r.G),816);assert.equal((await rein()).status,409);
});
