/* Reisen auf der Weltkarte (public/sim/reisen.js): Handel, Spähen, Umkehren, Berichte */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../public/sim.js';
import {seed,loadSave} from './run.mjs';
const lauf=(w,s)=>{for(let i=0;i<Math.round(s/SIM.DT);i++)SIM.weltTick(w)};
/* Stadt ohne Betriebe: das Lager ändert sich nur durch den Handel */
const leer=(rollen=['handel','feld'])=>{seed(3);const w=SIM.newWelt(SIM.newGame()),G=w.staedte.koeln;Object.assign(G,{blds:[],evT:1e9,roles:rollen,cowT:1e9,t1:-1e9});G.zn.fill(0); /* keine Belohnungen für Aufgaben, kein Zuzug */return[w,G]};
const tu=(w,p,m)=>SIM.weltBefehl(w,p,m,[true,true]);

test('Angebote: bekannte Waren, höchstens eine Runde von 11 Minuten, weite Wege lohnen mehr',()=>{
 for(const [k,o] of Object.entries(SIM.ORTE)){
  if(o.art!=='dorf'){assert.equal(o.tausch,undefined,k);continue}
  assert.ok(o.tausch.length>=2,k);for(const t of o.tausch)for(const g of [...Object.keys(t.gib),...Object.keys(t.nimm)])assert.ok(SIM.GOODS.includes(g),k+' '+g);
  assert.ok(2*SIM.laufzeit('koeln',k,['karren'])<=660,k);assert.ok(o.tausch.some(t=>!t.era),k+' hat in Epoche 1 nichts');
 }
 const stein=k=>SIM.ORTE[k].tausch[0].nimm.stone;assert.ok(stein('remagen')<stein('andernach')&&stein('andernach')<stein('koblenz'));
});
test('Handel: Waren gehen sofort weg, Tausch bei Ankunft zum Kurs, Ertrag kommt mit den Karren heim',()=>{
 const [w,G]=leer();G.st.fish=100;const holz=G.st.wood;
 tu(w,0,{c:'handel',o:'bonn',i:0,n:2});assert.equal(G.st.fish,60);const z=w.zuege[0],hin=z.dur;
 lauf(w,hin+1);assert.equal(w.ber.length,1);const k=w.wissen.bonn.k;assert.ok(k>=.75&&k<=1.4);assert.equal(w.zuege[0].heim,1);assert.equal(G.st.wood,holz,'noch unterwegs');
 lauf(w,hin+1);assert.equal(G.st.wood,holz+Math.round(52*k));assert.equal(w.zuege.length,0);
});
test('Karren: 2 von Anfang an, Markt und Hafen bringen mehr, alle zusammen begrenzt',()=>{
 const [w,G]=leer();G.st.fish=1000;tu(w,0,{c:'handel',o:'bonn',i:0,n:3});assert.equal(w.zuege.length,0);
 tu(w,0,{c:'handel',o:'bonn',i:0,n:2});tu(w,0,{c:'handel',o:'bonn',i:0,n:1});assert.equal(w.zuege.length,1);assert.equal(G.st.fish,960);
 assert.equal(SIM.karrenZahl([{k:'market'},{k:'market'},{k:'harbor'}]),6);
});
test('Spähen: Kurs eines Ortes ist danach bekannt und gilt für den Händler, solange er läuft',()=>{
 const [w,G]=leer();tu(w,1,{c:'spaeh',o:'neuss'});assert.equal(G.st.fish,35);lauf(w,w.zuege[0].dur+1);
 const q=w.wissen.neuss;assert.ok(q.k&&q.bis>w.time+600);G.st.grain=20;tu(w,0,{c:'handel',o:'neuss',i:0,n:1});
 lauf(w,w.zuege.find(z=>z.art==='handel').dur+1);assert.equal(w.zuege.at(-1).last.g.clay,Math.round(22*q.k));
 for(let i=0;i<4;i++)tu(w,1,{c:'spaeh',o:'xanten'});assert.equal(SIM.spaeherWeg(w.zuege),2,'höchstens zwei');
});
test('Lager ausspähen: die gemeldete Stärke ist die des nächsten Überfalls',()=>{
 seed(4);const G=loadSave(),w=SIM.newWelt(G);G.evs.kind=undefined;G.evT=1e9;G.roles=['feld'];
 tu(w,0,{c:'spaeh',o:'l_sieg'});lauf(w,w.zuege[0].dur+.1);const q=w.wissen.l_sieg;assert.ok(q.n>0);
 G.evs.raidAt=G.time;lauf(w,.1);const r=G.regs.filter(r=>r.side===1);assert.equal(r.length,q.n);assert.equal(r[0].max,q.men);
 const [w2]=leer();tu(w2,1,{c:'spaeh',o:'l_sieg'});lauf(w2,60);assert.equal(w2.wissen.l_sieg.still,1,'am Anfang keine Gefahr');
});
test('Umkehren bringt die Waren zurück, auf dem Rückweg geht es nicht',()=>{
 const [w,G]=leer();G.st.fish=40;tu(w,0,{c:'handel',o:'bonn',i:0,n:1});lauf(w,20);const i=w.zuege[0].id;
 tu(w,1,{c:'umkehr',z:i});assert.ok(!w.zuege[0].heim,'nur der Händler');tu(w,0,{c:'umkehr',z:i});assert.equal(w.zuege[0].heim,1);
 lauf(w,21);assert.equal(G.st.fish,40);assert.equal(w.ber.length,0);assert.equal(w.zuege.length,0);
});
test('Unsinnige Befehle ändern nichts',()=>{
 const [w,G]=leer();G.st.fish=G.st.glass=G.st.pottery=500;const a=JSON.stringify(SIM.weltPack(w).W),st=JSON.stringify(G.st);
 for(const m of [{o:'koeln'},{o:'toString'},{o:'__proto__'},{},{o:'l_sieg',i:0,n:1},{o:'bonn',i:9,n:1},{o:'bonn',i:'length',n:1},{o:'bonn',i:0,n:0},{o:'bonn',i:0,n:-2},{o:'bonn',i:0,n:1.5},{o:'bonn',i:0,n:'2'},{o:'koblenz',i:1,n:1}])tu(w,0,{c:'handel',...m});
 for(const m of [{o:'koeln'},{o:'atlantis'},{}])tu(w,1,{c:'spaeh',...m});tu(w,0,{c:'umkehr',z:99});tu(w,0,{c:'umkehr'});
 assert.equal(JSON.stringify(SIM.weltPack(w).W),a);assert.equal(JSON.stringify(G.st),st);
});
test('Speichern: Reisen laufen nach dem Laden weiter, Welt aus Etappe 1 bekommt die neuen Felder',()=>{
 const [w,G]=leer();G.st.fish=40;tu(w,0,{c:'handel',o:'bonn',i:0,n:1});lauf(w,5);
 const o=JSON.parse(JSON.stringify(SIM.weltPack(w)));assert.equal(o.W._neu,undefined);const x=SIM.weltUnpack(o),h=x.staedte.koeln.st.wood;lauf(x,190);assert.ok(x.staedte.koeln.st.wood>h);
 const alt=SIM.weltUnpack({G:o.G,W:{v:1,time:9,nid:3,zuege:[]}});assert.deepEqual([alt.ber,alt.wissen,alt.orte,alt.time],[[],{},{},9]);
 alt.staedte.koeln.roles=['handel','feld'];tu(alt,1,{c:'spaeh',o:'bonn'});lauf(alt,40);assert.equal(alt.ber.length,1);
});
test('Es bleiben nur die letzten 20 Berichte',()=>{
 const [w,G]=leer();G.st.fish=1e4;for(let i=0;i<13;i++){tu(w,1,{c:'spaeh',o:'bonn'});tu(w,1,{c:'spaeh',o:'neuss'});lauf(w,90)}
 assert.equal(w.ber.length,20);assert.ok(w.ber[0].i>w.ber[19].i);
});
