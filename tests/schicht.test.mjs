/* Schicht im Brauhaus: Schwierigkeit nach Spielerzahl, Netzprotokoll mit Verzögerung und Verlust (ohne Browser). */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed,loadSave} from './run.mjs';
import * as SIM from '../public/sim.js';
import {TS,DAUER,neueSchicht,schritt,zapfApi,grenzen,grenzenVon,stufe,raus,richte,ORT,TISCHE,frei} from '../public/schaenke/kneipe.js';
import {gastgeber,gast,packe} from '../public/schaenke/netz.js';
import {stelleBrauhaus} from '../public/szenen/schicht.js';
import {SPRUCH} from '../public/schaenke/sprueche.js';
import {reihe} from '../tools/testspieler.mjs';
import {PLAN} from '../public/schaenke/grundrisse.js';
const dt=1/30;
/* Gläser im Spiel: Regal, Spüle, Tische, Hände, Kränze, beim Gast */
const glaeser=S=>S.R+S.spuele+S.tische.reduce((a,t)=>a+t.dreck,0)+S.gaeste.filter(g=>g.ph==='trinkt').length
 +S.pl.reduce((a,p)=>a+(p.zg||0)+(p.item?.k==='dreck'?p.item.n:0)+(p.item?.k==='kranz'?p.item.g.length+(p.item.d||0):0),0)
 +Object.values(S.st).reduce((a,s)=>a+(s.kranz?.length||0)+(s.item?.k==='kranz'?s.item.g.length+(s.item.d||0):0),0);

test('mehr Spieler = mehr Gäste und höhere Sterne-Grenzen',()=>{
 const zahl=n=>{let sum=0;for(let k=0;k<8;k++){seed(50+k);const S=neueSchicht({beer:9,bread:9,fish:9},n);while(!S.ende)schritt(S,dt,[]);sum+=S.gid}return sum/8};
 const g=[1,2,3,4].map(zahl);console.log('Gäste je Schicht (1–4 Spieler, niemand bedient):',g.map(Math.round).join(' '));
 assert.ok(g[0]<g[1]&&g[1]<g[2]&&g[2]<=g[3]);assert.deepEqual(grenzen(1),[90,200,330]);assert.ok(grenzen(4)[0]>grenzen(2)[0]);
});
test('zweite Zapfstelle erst ab 3 Spielern, je Zapfstelle nur einer',()=>{
 assert.equal(neueSchicht({beer:9},2).st['9,1'].c,'T');const S=neueSchicht({beer:9},3);assert.equal(S.st['9,1'].c,'Z');assert.equal(S.fass,2);
 for(const p of S.pl)Object.assign(p,{x:7.5*TS,y:2.5*TS,dx:0,dy:-1});
 schritt(S,dt,[{useP:true},{useP:true},{}]);assert.equal(S.pl[0].zapf,true);assert.equal(S.pl[1].zapf,false);
});
test('Gast zapft über eine schlechte Leitung: kein Glas geht verloren, nichts zählt doppelt',()=>{
 seed(7);const S=neueSchicht({beer:9,bread:9,fish:9},2),leitung=[],zeit={t:0};S.spawn=1e9;
 const ab=(fn,m)=>{if(Math.random()<.25)return;const s=JSON.stringify(m);leitung.push([zeit.t+.15,()=>fn(JSON.parse(s))])};
 let J;const H=gastgeber(S,[0,3],(to,m)=>{assert.deepEqual(to,[3]);ab(x=>J.von(x),m)});
 const G=neueSchicht({},2);J=gast(G,1,m=>ab(x=>H.von(3,x),m));
 const lauf=(sek,e={})=>{for(let k=0;k<sek/dt;k++){zeit.t+=dt;while(leitung.length&&leitung[0][0]<=zeit.t)leitung.shift()[1]();J.schritt(dt,{...e});e={...e,grab:false,useP:false};schritt(S,dt,H.eingaben({},dt));H.senden(dt,S.fx.splice(0))}};
 const vor=glaeser(S);
 lauf(.4,{my:1});lauf(.3);lauf(.4,{mx:1});
 /* zur Zapfstelle (7,1) */
 for(let k=0;k<200&&Math.abs(G.pl[1].x-7.5*TS)>2;k++)lauf(dt,{mx:Math.sign(7.5*TS-G.pl[1].x)*.5});lauf(1.5,{my:-1});
 lauf(2,{useP:true});assert.ok(S.pl[1].zapf&&J.darfZapfen(),'Zapfstelle geht nicht auf');
 const z=J.zapf();for(let k=0;k<4;k++)assert.ok(z.glas());z.fluss(3);lauf(2);assert.equal(S.pl[1].zg,4);assert.equal(glaeser(S),vor);
 z.dreckig();z.zu([{q:1,L:.8,F:.15},{q:.9,L:.8,F:.15}],1,0);lauf(3);
 assert.equal(S.pl[1].zapf,false);assert.equal(J.darfZapfen(),false);assert.equal(S.st['7,1'].kranz.length,2);assert.equal(S.spuele,1);assert.equal(S.st['7,1'].fass.rest,57);assert.equal(glaeser(S),vor);
 lauf(2,{grab:true});assert.equal(S.pl[1].item?.k,'kranz','Kranz nicht genommen');
 assert.ok(Math.hypot(S.pl[1].x-G.pl[1].x,S.pl[1].y-G.pl[1].y)<3,'Plätze laufen auseinander');
 /* Verbindung weg: Kranz landet auf einer Ablage */
 for(let k=0;k<10/dt;k++)schritt(S,dt,H.eingaben({},dt));assert.equal(S.pl[1].off,true);assert.equal(glaeser(S),vor);
});
test('Zapfer fällt aus: Zapfstelle wieder frei, Gläser zurück',()=>{
 const S=neueSchicht({beer:9},2),vor=glaeser(S);Object.assign(S.pl[1],{x:7.5*TS,y:2.5*TS,dx:0,dy:-1});schritt(S,dt,[{},{useP:true}]);
 const a=zapfApi(S,1);a.glas();a.glas();raus(S,1);assert.equal(S.st['7,1'].wer,null);assert.equal(glaeser(S),vor);
});
test('ein Bild passt in eine Nachricht (Grenze 16000 Zeichen)',()=>{
 let max=0;for(let k=0;k<5;k++){seed(k);const S=neueSchicht({beer:9},4);while(!S.ende){schritt(S,.1,[]);max=Math.max(max,JSON.stringify(packe(S)).length)}}
 console.log('größtes Bild:',max,'Zeichen');assert.ok(max<9000);
});
test('Schicht zählt nur im Brauhaus',()=>{
 seed(4);const G=SIM.newGame();G.roles[0]='koebes';G.st.beer=9;
 const t={id:901,k:'tavern',s:1,wk:2,mood:50},b={id:902,k:'brauhaus',s:2,wk:5,mood:50};G.blds.push(t,b);
 for(const q of[t,b])SIM.command(G,0,{c:'schicht',b:q.id,sterne:3,koelsch:50,fass:2,spieler:4},[true]);
 assert.equal(t.sc,undefined);assert.equal(b.mood,90);assert.equal(G.st.beer,7);
});
test('jedes weitere Brauhaus ist schwerer und hat einen eigenen Namen',()=>{
 seed(5);const G=SIM.unpack(SIM.pack(loadSave()));G.roles=['koebes'];const b=[1,2,3].map(()=>stelleBrauhaus(G));
 assert.deepEqual(b.map(q=>q.nr),[1,2,3]);assert.equal(new Set(b.map(q=>SIM.brau(q.nr).n)).size,3);
 assert.deepEqual(SIM.snapshot(G,true).tv.filter(t=>t.length>7).map(t=>t[7]),[1,2,3]);
 assert.deepEqual(SIM.unpack(JSON.parse(JSON.stringify(SIM.pack(G)))).blds.filter(q=>q.nr).map(q=>q.nr),[1,2,3]);
 for(const n of[1,2,3,4])for(let nr=1;nr<6;nr++){const a=stufe(n,nr),c=stufe(n,nr+1);assert.ok(c.gast>a.gast&&c.pat<a.pat&&c.st>a.st)}
 assert.deepEqual(grenzen(1,1),[90,200,330]);
});
test('Sprüche kommen, aber nicht zu dicht, und passen in die Blase',()=>{
 seed(9);const S=neueSchicht({beer:9,bread:9,fish:9},1),z=[];while(!S.ende){schritt(S,dt,[]);for(const f of S.fx.splice(0))if(f.t==='sag')z.push(S.t)}
 console.log('Sprüche je Schicht:',z.length);assert.ok(z.length>15);for(let i=1;i<z.length;i++)assert.ok(z[i]-z[i-1]>=.99);
 for(const l of Object.values(SPRUCH))for(const t of l)assert.ok(t.length<=52,t);
});
test('Ziel der Balance: Haus 1 allein leicht, zu viert klar schwerer (Testspieler)',()=>{
 seed(21);const a=reihe(1,1,'Gelegentlich',12),v=reihe(4,1,'Gelegentlich',12),d=reihe(1,6,'Gelegentlich',12);
 assert.ok(a.st>=2.5&&a.sauer<2,`allein Haus 1: ${a.st} Sterne, ${a.sauer} sauer`);assert.ok(v.st<a.st-.4&&v.st>=1);assert.ok(d.st<a.st-.4&&d.st>=1);
});
test('Einstieg in die laufende Schicht: allein → zu viert, zweite Zapfstelle, nichts geht verloren',()=>{
 seed(3);const S=neueSchicht({beer:9,bread:9,fish:9},1),H=gastgeber(S,[2],()=>assert.fail('allein wird nichts gesendet'));
 while(S.t<DAUER/2)schritt(S,dt,H.eingaben({},dt));H.senden(1,[]);S.st['9,1'].item={k:'kaese'};let vor=glaeser(S);
 assert.equal(H.dazu(2),-1,'Köbes selbst');assert.equal(H.dazu(0),1);assert.equal(H.dazu(4),2);assert.equal(H.dazu(1),3);assert.equal(H.dazu(3),-1,'voll');
 assert.equal(S.n,4);assert.deepEqual(H.sitze(),[2,0,4,1]);assert.equal(glaeser(S),vor+12);assert.equal(S.st['9,1'].c,'Z');assert.ok(S.st['9,1'].fass.an);
 assert.equal(Object.values(S.st).filter(s=>s.item?.k==='kaese').length+S.pl.filter(p=>p.item?.k==='kaese').length,1);
 /* halbe Zeit um: Grenze liegt zwischen allein und zu viert */
 const g=grenzenVon(S);for(let i=0;i<3;i++)assert.ok(g[i]>grenzen(1)[i]&&g[i]<grenzen(4)[i]);
 while(!S.ende)schritt(S,dt,H.eingaben({},dt));
});
test('Wiederkommen: alter Platz, Handlungen zählen wieder ab 1; freier Platz geht an andere',()=>{
 const S=neueSchicht({beer:9},2),H=gastgeber(S,[0,3],()=>{}),e=(i,k)=>({a:'e',x:120,y:40,dx:0,dy:-1,ops:[{i,k,x:120,y:40,dx:0,dy:-1}]});
 S.spawn=1e9;H.von(3,e(7,'g'));schritt(S,dt,H.eingaben({},dt));assert.equal(S.pl[1].op,7);const vor=glaeser(S);
 assert.equal(H.dazu(3),1);assert.equal(S.n,2);H.von(3,e(1,'u'));schritt(S,dt,H.eingaben({},dt));assert.equal(S.pl[1].op,1);assert.equal(glaeser(S),vor);
 H.von(3,{a:'weg'});assert.equal(H.frei(),3);assert.equal(H.dazu(4),1);assert.deepEqual(H.sitze(),[0,4]);assert.equal(S.n,2);
});
test('Grundrisse: jeder anders, vollständig, alles erreichbar',()=>{
 assert.equal(new Set(PLAN.map(p=>p.k.join())).size,6);
 PLAN.forEach((p,i)=>{const nr=i+1;assert.ok(p.k.length===15&&p.k.every(z=>z.length===20),`Maße ${nr}`);
  for(const c of'ZYkqFDRK')assert.equal([...p.k.join('')].filter(x=>x===c).length,1,`${c} in ${nr}`);
  for(const n of[1,4]){const S=neueSchicht({beer:9},n,nr);assert.equal(TISCHE.length,5);assert.equal(ORT.Z.length,n>2?2:1);assert.equal(S.pl.length,n);
   /* alles von der Tür aus begehbar: Plätze, Startplätze und ein Feld neben jeder Station */
   const da=new Set([ORT.D[0].join()]),q=[ORT.D[0]],nb=([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]];while(q.length)for(const m of nb(q.pop()))if(!da.has(m.join())&&m[1]<15&&m[1]>=0&&frei(...m)){da.add(m.join());q.push(m)}
   for(const t of TISCHE){for(const s of t.seats){assert.ok(p.k[s[1]][s[0]]==='h'&&da.has(s.join()),`Platz ${s} in ${nr}`)}}
   for(const c of'ZSRTBCHFLWXK')for(const o of ORT[c])assert.ok(nb(o).some(m=>da.has(m.join())),`${c} ${o} in ${nr}`);
   for(const l of S.pl)assert.ok(da.has([l.x/16|0,l.y/16|0].join()))}});
 richte(1,1);
});
test('Einstieg geht in jedem Grundriss: Startplatz passt bei Köbes und Gast, zweite Zapfstelle am richtigen Ort',()=>{
 for(let nr=1;nr<=6;nr++){const S=neueSchicht({beer:9},1,nr),H=gastgeber(S,[0],()=>{});
  for(let i=1;i<4;i++){assert.equal(H.dazu(i),i);const p=S.pl[i],q=neueSchicht({},i+1,nr).pl[i];assert.deepEqual([p.x,p.y],[q.x,q.y]);assert.ok(frei(p.x/TS|0,p.y/TS|0))}
  assert.deepEqual(Object.entries(S.st).filter(([,s])=>s.c==='Z').map(([k])=>k).sort(),ORT.Z.map(o=>o.join()).sort());assert.deepEqual(grenzenVon(S),grenzen(4,nr))}
});
