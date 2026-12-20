/* Türme schießen Pfeile, Regimenter halten ihren Posten und ziehen Aggro. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../public/sim.js';
import {use} from '../public/sim/state.js';
import {addReg,combat,towers,aggro,regTarget} from '../public/sim/combat.js';
import {TURM,AGGRO,STANCE} from '../public/sim/data.js';
import {seed,loadSave} from './run.mjs';

const leer=G=>{G.regs=[];G._ar=[]};
test('Wachposten schießt nur besetzt und nur in Reichweite',()=>{
 seed(1);const G=loadSave();use(G);leer(G);
 const w=G.blds.find(b=>b.k==='watch'&&b.wk);const cx=w.x+w.s/2,cy=w.y+w.s/2;
 const nah=addReg(1,-1,cx+4,cy,12,-1,0),fern=addReg(1,-1,cx+TURM.watch.r+3,cy,12,-1,0);
 for(let i=0;i<100;i++)towers(.05,[nah,fern]);
 assert.ok(nah.men<12,'Treffer in Reichweite');assert.equal(fern.men,12);assert.ok(G._ar.length>=3);
 assert.deepEqual(G._ar[0].slice(2),[+nah.x.toFixed(2),+nah.y.toFixed(2)]);
 const s=SIM.snapshot(G,false);assert.ok(s.ar&&s.ar.length);assert.equal(G._ar.length,0,'nach dem Schnappschuss leer');
 w.wk=0;nah.men=12;nah.loss=0;for(let i=0;i<100;i++)towers(.05,[nah]);assert.equal(nah.men,12,'unbesetzt');
});
test('Römerturm und Nordtor schießen ohne Besatzung',()=>{
 seed(2);const G=loadSave();use(G);leer(G);
 const b={id:9999,k:'roemerturm',x:100,y:100,s:1,wk:0};G.blds.push(b);
 const f=addReg(1,-1,105,100,12,-1,0);for(let i=0;i<100;i++)towers(.05,[f]);
 assert.ok(f.men<12);G.blds.pop();
});
test('Regiment hält den Posten: greift nahe Feinde an, folgt nicht über die Leine, kehrt zurück',()=>{
 seed(3);const G=loadSave();use(G);leer(G);G.evs.raid=G.time+100;
 const r=addReg(0,0,100,100,12,1,0);r.tx=100;r.ty=100;
 const f=addReg(1,-1,104,100,12,-1,0);
 aggro([f]);assert.equal(r.at,f.id,'Feind in Aggro-Reichweite');
 assert.deepEqual(regTarget(r),[f.x,f.y]);
 f.x=100+AGGRO.leash+2;aggro([f]);assert.equal(r.at,0,'zu weit vom Posten: ablassen');
 assert.deepEqual(regTarget(r),[100,100],'zurück zum Posten');
 f.x=100+AGGRO.r+2;aggro([f]);assert.equal(r.at,0,'außerhalb der Reichweite: kein Angriff');
 r.rout=1;f.x=102;aggro([f]);assert.equal(r.at,0,'fliehende Regimenter greifen nicht an');
});
test('Befehl des Spielers verschiebt den Posten',()=>{
 seed(4);const G=loadSave();use(G);leer(G);G.evs.raid=G.time+100;
 SIM.command(G,0,{c:'role',r:'feld'},[true]);
 const r=addReg(0,0,100,100,12,1,0);r.tx=100;r.ty=100;
 SIM.command(G,0,{c:'reg',id:r.id,x:120,y:110},[true]);assert.deepEqual([r.tx,r.ty],[120,110]);
 const f=addReg(1,-1,100,101,12,-1,0);aggro([f]);assert.ok(!r.at,'alter Posten zählt nicht mehr');
});
test('Feinde lassen sich von nahen Regimentern anziehen',()=>{
 seed(5);const G=loadSave();use(G);leer(G);G.evs.raid=G.time+100;
 const f=addReg(1,-1,140,100,12,-1,0),r=addReg(0,0,140+AGGRO.pull-1,100,12,1,0);
 assert.deepEqual(regTarget(f),[r.x,r.y]);
 r.x=140+AGGRO.pull+5;assert.notDeepEqual(regTarget(f),[r.x,r.y]);
});
test('Posten im Gefecht: Regiment schlägt den Angreifer ohne Befehl',()=>{
 seed(6);const G=loadSave();use(G);leer(G);G.evs.raid=G.time+100;
 const r=addReg(0,0,100,100,12,1,0);r.tx=100;r.ty=100;const f=addReg(1,-1,104,100,6,-1,0);
 for(let i=0;i<400&&f.men>0;i++){SIM.tick(G)}
 assert.ok(G.regs.every(x=>x.side!==1||x.men<=0)||f.men<6,'Feind wurde bekämpft');
});

test('Haltungen: Angreifen jagt weit, Stellung halten bleibt stehen',()=>{
 seed(7);const G=loadSave();use(G);leer(G);G.evs.raid=G.time+100;SIM.command(G,0,{c:'role',r:'feld'},[true]);
 const r=addReg(0,0,100,100,12,1,0);r.tx=100;r.ty=100;const f=addReg(1,-1,109,100,12,-1,0);
 aggro([f]);assert.ok(!r.at,'Verteidigen: 9 Felder sind zu weit');
 SIM.command(G,0,{c:'stance',id:r.id,s:'agg'},[true]);assert.equal(r.st,'agg');aggro([f]);assert.equal(r.at,f.id,'Angreifen: greift an');
 f.x=100+STANCE.agg.leash+1;aggro([f]);assert.equal(r.at,0);
 SIM.command(G,0,{c:'stance',id:r.id,s:'hold'},[true]);f.x=102;aggro([f]);assert.ok(!r.at,'Halten: rührt sich nicht');
 SIM.command(G,0,{c:'stance',id:r.id,s:'def'},[true]);assert.equal(r.st,undefined);
 SIM.command(G,0,{c:'stance',id:r.id,s:'quatsch'},[true]);assert.equal(r.st,undefined);
 SIM.command(G,0,{c:'stance',id:r.id,s:'hold'},[true]);const u=SIM.snapshot(G,false).u.find(a=>a[0]===r.id);assert.equal(u[9]>>1,2);
});
