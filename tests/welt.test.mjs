/* Welt um Köln (public/sim/welt.js): Orte, Weltuhr, Züge, Speichern neben dem alten Spielstand */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as SIM from '../public/sim.js';
import {seed,loadSave,hash} from './run.mjs';
const roh=f=>JSON.parse(readFileSync(new URL('../saves/'+f+'.json',import.meta.url))).G;
const lauf=(w,s)=>{for(let i=0;i<Math.round(s/SIM.DT);i++)SIM.weltTick(w)};
const klar=o=>JSON.parse(JSON.stringify(o));
/* leere Stadt: Züge testen, ohne minutenlang Köln zu rechnen */
const leer=()=>{seed(1);const w=SIM.newWelt(SIM.newGame());w.staedte={koeln:Object.assign(w.staedte.koeln,{blds:[],evT:1e9})};return w};

test('Orte liegen auf der Karte, keine zwei am selben Platz',()=>{
 const o=Object.values(SIM.ORTE);
 for(const p of o)assert.ok(p.x>=0&&p.y>=0&&p.x<SIM.WELT&&p.y<SIM.WELT,p.n);
 assert.equal(new Set(o.map(p=>p.x+'|'+p.y)).size,o.length);
});
test('Laufzeiten bleiben im vereinbarten Rahmen (Minuten, höchstens 8)',()=>{
 const naechstes=Math.min(...Object.keys(SIM.ORTE).filter(k=>SIM.ORTE[k].art==='lager').map(k=>SIM.laufzeit('koeln',k,['fuss'])));
 assert.ok(naechstes>=45&&naechstes<=90,`nächstes Lager: ${naechstes} s`);
 for(const k in SIM.ORTE)if(k!=='koeln')assert.ok(SIM.laufzeit('koeln',k,['karren'])<=480,k);
 assert.equal(SIM.laufzeit('koeln','bonn',['reiter','fuss']),SIM.laufzeit('koeln','bonn',['fuss']),'der Langsamste zählt');
});
test('Köln in der Welt läuft genau wie Köln allein',()=>{
 seed(5);const a=loadSave();for(let i=0;i<1200;i++)SIM.tick(a);
 seed(5);const w=SIM.newWelt(loadSave());lauf(w,60);
 assert.equal(hash(SIM.pack(w.staedte.koeln)),hash(SIM.pack(a)));
});
test('Weltuhr: Zeitlupe bremst sie nicht, Pause hält sie an',()=>{
 const w=leer();w.staedte.koeln.sp=.5;lauf(w,10);
 assert.ok(Math.abs(w.time-10)<1e-6&&w.staedte.koeln.time<9.9);
 w.staedte.koeln.paused=1;lauf(w,10);assert.ok(Math.abs(w.time-10)<1e-6);
});
test('Zug kommt einmal an, in der Reihenfolge der Ankunft',()=>{
 const w=leer(),da=[];SIM.ANKUNFT.test=(w,z)=>da.push([z.last.n,Math.round(w.time)]);
 try{
  const a=SIM.losschicken(w,'test','koeln','bonn',['fuss'],{n:'fuss'}),b=SIM.losschicken(w,'test','koeln','bonn',['reiter'],{n:'reiter'});
  lauf(w,a.dur+5);assert.deepEqual(da,[['reiter',b.dur],['fuss',a.dur]]);assert.equal(w.zuege.length,0);
 }finally{delete SIM.ANKUNFT.test}
 for(const f of [['koeln','koeln',['fuss']],['koeln','atlantis',['fuss']],['koeln','toString',['fuss']],['koeln','bonn',['kuh']],['koeln','bonn',[]]])assert.equal(SIM.losschicken(w,'test',...f),null);
});
test('Umkehren: gleicher Ort, Rückweg so lang wie der Hinweg bisher, nur einmal',()=>{
 const w=leer(),z=SIM.losschicken(w,'test','koeln','xanten',['fuss']);lauf(w,40);
 const p=SIM.wo(z,w.time);assert.ok(SIM.umkehren(w,z.id));const q=SIM.wo(z,w.time);
 assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6,'springt nicht');assert.ok(Math.abs(z.dur-40)<1e-6);assert.equal(z.nach,'koeln');
 assert.deepEqual(SIM.wo(z,z.t0+z.dur),[50,50]);assert.equal(SIM.umkehren(w,z.id),false);
});
test('Alte Spielstände laden ohne Umzug, das Format von Köln bleibt gleich',()=>{
 for(const f of ['CCAA-2026-12-16','episode-1-ende']){
  const w=SIM.weltUnpack({G:roh(f)}),alt=SIM.unpack(roh(f));alt.v=SIM.VERSION;
  assert.deepEqual(SIM.weltPack(w).G,SIM.pack(alt),f);assert.equal(w.time,0);
 }
 assert.equal(SIM.weltUnpack({}),null);assert.equal(SIM.weltUnpack({G:{v:4}}),null);
});
test('Speichern und Laden: Züge und mehrere Städte bleiben erhalten',()=>{
 const w=leer();w.staedte.bonn=SIM.newGame();for(const k in w.staedte)w.staedte[k].evs.flood=0; /* Laden beendet Hochwasser */
 SIM.losschicken(w,'test','koeln','bonn',['karren'],{wood:20});lauf(w,3);
 const a=klar(SIM.weltPack(w));assert.deepEqual(Object.keys(a).sort(),['G','G:bonn','W']);
 const b=SIM.weltUnpack(klar(a));assert.deepEqual(klar(SIM.weltPack(b)),a);
 assert.ok(b.staedte.bonn.time>2.9,'zweite Stadt läuft mit');
});
test('Rheinland: neutrale Orte links des Rheins, Lager rechts, keiner im Wasser',async()=>{
 const {FLUESSE,RHEIN,STRASSEN,abstand,land,rechts}=await import('../public/draw/rheinland.js');
 for(const p of Object.values(SIM.ORTE)){
  assert.equal(rechts(p.x,p.y),p.art==='lager',p.n);assert.ok(abstand(RHEIN,p.x,p.y)>1,p.n+' liegt im Rhein');
  assert.ok(p.art==='stadt'||p.d||SIM.STAMM[p.stamm],p.n+' ohne Text');}
 for(const s of STRASSEN)for(const o of s)assert.ok(SIM.ORTE[o],o);
 for(const o of land())if(o.a!=='acker')assert.ok(abstand(RHEIN,o.x,o.y)>.7,`${o.a} steht im Rhein (${o.x}|${o.y})`);
 assert.ok(FLUESSE.length>5);
});
