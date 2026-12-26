/* Germanenlager (public/sim/lager.js): Überfälle auf der Karte, angreifen, plündern, erholen */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../public/sim.js';
import {FORDS} from '../public/sim/map.js';
import {addReg} from '../public/sim/combat.js';
import {seed,loadSave} from './run.mjs';
const lauf=(w,s)=>{for(let i=0;i<Math.round(s/SIM.DT);i++)SIM.weltTick(w)};
/* kleine Stadt mit Wachposten und n Regimentern, ohne Zufallsereignisse */
const stadt=(n=0,reit=0)=>{seed(21);const G=SIM.newGame(),w=SIM.newWelt(G);G.st.wood=500;G.roles=['feld'];SIM.command(G,0,{c:'build',k:'watch',x:88,y:84},[true]);assert.ok(G.blds.some(b=>b.k==='watch'));
 Object.assign(G,{evT:1e9,cowT:1e9,t1:-1e9});G.zn.fill(0);for(let i=0;i<n;i++)addReg(0,0,90+i,90,12,0,1,reit);return[w,G]};
const tu=(w,m)=>SIM.weltBefehl(w,0,m,[true]),ids=G=>G.regs.filter(r=>r.side===0).map(r=>r.id),mann=G=>G.regs.reduce((n,r)=>n+(r.side===0?r.men:0),0);
const ueberfall=G=>{G.evs.zieht=1;G.evs.raidAt=G.time+600};
const germanen=G=>G.regs.filter(r=>r.side===1);

test('Das Ereignis „Überfall“ schickt in der Welt einen Zug los, ohne Welt bleibt es bei 30 Sekunden',()=>{
 for(let i=0,ok=0;ok<3&&i<60;i++){seed(i);const G=loadSave(),w=SIM.newWelt(G);G.evs={};G.evLast='flood';G.e2={bat:1e9,fr:0,fire:1e9};G.evT=G.time;SIM.weltTick(w);
  if(G.evLast!=='raid')continue;ok++;assert.equal(w.zuege.length,1);assert.equal(w.zuege[0].art,'raid');assert.ok(!germanen(G).length);
  seed(i);const H=loadSave();H.evs={};H.evLast='flood';H.e2={bat:1e9,fr:0,fire:1e9};H.evT=H.time;SIM.tick(H);assert.equal(H.evLast,'raid');assert.ok(Math.abs(H.evs.raidAt-H.time-30)<.1);
  assert.ok(ok);}
});
test('Überfall: kommt bei der Ankunft über die Furt seines Lagers, unberührt so stark wie immer',()=>{
 const furt=new Set;for(let i=0;i<12;i++){seed(i);const G=loadSave(),w=SIM.newWelt(G);G.evs={};G.evT=1e9;G.e2={bat:1e9,fr:0,fire:1e9};ueberfall(G);SIM.weltTick(w);
  const z=w.zuege[0],{n,men}=(P=>({n:Math.min(6,1+Math.floor(P/150)+Math.floor((G.wave+1)/2)),men:Math.min(16,9+G.wave)}))(816);assert.ok(z.dur>=60&&z.dur<=240,`${z.dur} s`);
  G.time+=0;lauf(w,z.dur-1);assert.equal(germanen(G).length,0);lauf(w,1.2);const g=germanen(G);assert.ok(g.length>=n&&g.length<=6);assert.equal(g[0].max,men);
  const f=FORDS[z.von==='l_sieg'?1:0];assert.ok(Math.abs(g[0].y-f)<6);furt.add(f);assert.equal(G.evs.zieht,undefined);assert.equal(w.zuege.length,0)}
 assert.equal(furt.size,2);
});
test('Angriff: Regimenter fehlen in Köln, Sieg zerstört das Lager, Überlebende kommen mit Beute heim',()=>{
 const [w,G]=stadt(5),wood=G.st.wood;tu(w,{c:'angriff',o:'l_sieg',r:ids(G)});assert.equal(mann(G),0);const z=w.zuege[0];assert.equal(z.dur,SIM.laufzeit('koeln','l_sieg',['fuss']));
 lauf(w,z.dur+.1);assert.match(w.ber[0].text,/Sieg/);assert.equal(w.ziel.l_sieg,1);assert.equal(w.wissen.l_sieg.m,0);assert.ok(w.wissen.l_sieg.leer>w.time+500);
 const n=w.zuege[0].last.regs.reduce((a,r)=>a+r.men,0);assert.ok(n>45&&n<60,`${n} übrig`);lauf(w,z.dur+.1);assert.equal(mann(G),n);assert.ok(G.st.wood>wood);assert.equal(w.zuege.length,0);
 for(const r of G.regs)assert.ok(r.max===12&&Number.isFinite(r.x+r.tx));
});
test('Zu kleines Heer verliert, das Lager bleibt',()=>{
 const [w,G]=stadt(1);tu(w,{c:'angriff',o:'l_lippe',r:ids(G)});lauf(w,w.zuege[0].dur+.1);assert.match(w.ber[0].text,/Niederlage/);assert.ok(w.wissen.l_lippe.m>50);assert.deepEqual(w.ziel,{});
 lauf(w,240);assert.ok(mann(G)<=5);
});
test('Plündern: weniger Verluste und Beute, das Lager wird schwächer, aber nicht zerstört',()=>{
 const lauf1=art=>{const [w,G]=stadt(4);tu(w,{c:art,o:'l_wupper',r:ids(G)});lauf(w,w.zuege[0].dur+.1);const L=w.zuege[0].last;return{n:L.regs.reduce((a,r)=>a+r.men,0),g:Object.values(L.g).reduce((a,b)=>a+b,0),s:w.lager.l_wupper.s}};
 const a=lauf1('angriff'),p=lauf1('pluendern');assert.ok(p.n>=a.n&&p.g<a.g&&p.g>0,JSON.stringify([a,p]));assert.equal(a.s,0);assert.ok(p.s>=.5&&p.s<1);
});
test('Zerstörtes Lager: kein Überfall von dort, geschwächtes schickt weniger, nach 30 Minuten ist es wieder voll',()=>{
 const G=loadSave(),w=SIM.newWelt(G),z=()=>{G.evs={};G.evT=1e9;G.e2={bat:1e9,fr:0,fire:1e9};G.regs=[];G.wave=6;ueberfall(G);seed(1);SIM.weltTick(w);return w.zuege.pop()};
 for(const k of SIM.LK)w.lager[k]={s:0,b:0,t:w.time};assert.equal(z(),undefined);assert.ok(!G.evs.raidAt,'Ereignis ist vorbei');
 for(const k of SIM.LK)w.lager[k].s=.5;const q=z();assert.ok(q);w.zuege.push(q);w.time=q.t0+q.dur;SIM.weltTick(w);SIM.weltTick(w);assert.equal(germanen(G).length,3,'halb so viele Haufen');
 w.time+=1800;z();assert.equal(G.evs.rs,undefined,'erholt');
});
test('Umkehren: das Heer kommt vollzählig zurück; Köln ohne Wachposten zieht nicht los',()=>{
 const [w,G]=stadt(3,1);const vor=mann(G);G.regs[0].st='hold';G.regs[1].form='wedge';tu(w,{c:'pluendern',o:'l_lippe',r:ids(G)});assert.equal(w.zuege[0].dur,SIM.laufzeit('koeln','l_lippe',['reiter']));
 lauf(w,10);tu(w,{c:'umkehr',z:w.zuege[0].id});lauf(w,10.2);assert.equal(mann(G),vor);assert.deepEqual([G.regs[0].st,G.regs[1].form,G.regs[2].reit],['hold','wedge',1]);
 G.blds=G.blds.filter(b=>b.k!=='watch');tu(w,{c:'angriff',o:'l_sieg',r:ids(G)});assert.equal(w.zuege.length,0);
});
test('Unsinn und Fremdes: keine Germanen, Doppelte, unbekannte oder kämpfende Regimenter',()=>{
 const [w,G]=stadt(2),g=addReg(1,-1,150,60,9,-1,0),[a,b]=ids(G);G.regs[1].eng=5;
 for(const m of [{o:'bonn',r:[a]},{o:'l_sieg'},{o:'l_sieg',r:[]},{o:'l_sieg',r:'x'},{o:'l_sieg',r:[g.id,b,999,null,{}]},{o:'__proto__',r:[a]}])for(const c of ['angriff','pluendern'])tu(w,{c,...m});
 assert.equal(w.zuege.length,0);assert.equal(G.regs.length,3);tu(w,{c:'angriff',o:'l_sieg',r:[a,a,a]});assert.equal(w.zuege[0].last.regs.length,1);assert.equal(G.regs.length,2);
});
test('Rheinland-Ziel: alle vier Lager einmal besiegt, Belohnung nur einmal',()=>{
 const [w,G]=stadt(30),r0=G.st.roman||0;let ev='';for(const k of [...SIM.LK,'l_sieg']){tu(w,{c:'angriff',o:k,r:ids(G)});lauf(w,2*SIM.laufzeit('koeln',k,['fuss'])+1)}
 ev=JSON.stringify(G.ev);assert.equal(Object.keys(w.ziel).length,4);assert.equal(ev.split('Rheinland-Ziel erreicht').length,2);assert.ok(ev.includes('"rheinland"'));assert.ok(SIM.HIST.rheinland);assert.ok(G.st.roman>=r0+20);
});
test('Bataver behalten ihren Zeitplan, der Zug zeigt ihn nur; ein verlorener Zug hält den Überfall nicht auf',()=>{
 seed(5);const G=loadSave(),w=SIM.newWelt(G);G.evs={kind:'batav',raidAt:G.time+20};G.evT=1e9;G.e2={bat:-1,fr:0,fire:1e9,w:2};lauf(w,1);assert.equal(w.zuege[0].last.k,'batav');lauf(w,19.3);assert.ok(germanen(G).length>=4);
 const [v,H]=stadt();ueberfall(H);SIM.weltTick(v);v.zuege=[];lauf(v,380);assert.ok(H.evs.raid||germanen(H).length||H.wave===1);
});
