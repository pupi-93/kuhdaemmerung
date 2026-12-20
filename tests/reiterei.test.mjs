/* Reiterei, Bataveraufstand, Frankeneinfälle, Brand (Epoche 2). Eigene Tests, berühren den Fingerabdruck in golden.json nicht. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../public/sim.js';
import {use,addB,delB,G as _G} from '../public/sim/state.js';
import {addReg,combat,horsesOf} from '../public/sim/combat.js';
import {startFire,fireStep} from '../public/sim/events.js';
import {REITER,WARN2,buildable,id} from '../public/sim/data.js';
import {seed,loadSave} from './run.mjs';

const frei=(G,x0,y0,s=2)=>{for(let r=1;r<20;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=x0+i,y=y0+j;
 let ok=1;for(let a=0;a<s;a++)for(let c=0;c<s;c++){const k=id(x+a,y+c);if(!buildable(G.tt[k])||G.tb[k])ok=0}if(ok)return{x,y}}};

test('Stall: Pferde wachsen, Wachposten stellt Reiter-Regiment auf',()=>{
 seed(5);const G=loadSave();G.era=1;use(G);
 const w=G.blds.find(b=>b.k==='watch'&&b.wk),p=frei(G,w.x,w.y),s=addB('pferdestall',p.x,p.y);s.wk=2;
 G.st.grain=100;G.st.wood=500;G.st.fish=500;
 for(let i=0;i<60*20*4&&horsesOf()<REITER.horses;i++)SIM.tick(G);
 assert.ok(horsesOf()>=REITER.horses,`zu wenige Pferde: ${horsesOf()}`);
 const g0=G.st.grain;assert.ok(g0<100,'Pferde kosten Getreide');
 const n0=G.regs.length;SIM.command(G,0,{c:'role',r:'feld'},[true]);SIM.command(G,0,{c:'recruit',b:w.id},[true]);
 const r=G.regs[G.regs.length-1];assert.equal(G.regs.length,n0+1);
 assert.equal(r.reit,1);assert.equal(r.men,REITER.men);assert.equal(horsesOf(),0,'Pferde verbraucht');
 /* ohne Pferde bleibt es Fußvolk */
 SIM.command(G,0,{c:'recruit',b:w.id},[true]);assert.ok(!G.regs[G.regs.length-1].reit);
});

test('Reiter schlagen Fußvolk, aber nicht die Linie so leicht wie Keil',()=>{
 const duell=(form)=>{seed(7);const G=loadSave();use(G);G.regs=[];
  const a=addReg(0,0,100,100,12,1,0,1),b=addReg(1,-1,100.8,100,12,-1,0,0);b.form=form;a.charge=3;
  for(let i=0;i<60;i++)combat(.05)
  return[a.men,b.men]};
 const [rl,fl]=duell('line'),[rw,fw]=duell('wedge');
 assert.ok(rl>=10&&fl<12,`Reiter gegen Linie: ${rl}:${fl}`);
 assert.ok(rw>=rl-1);
 assert.ok(fl>fw,`Linie hält besser als Keil: ${fl} statt ${fw}`);
});

test('Bataveraufstand: 2 Minuten Vorwarnung, dann Reiterei',()=>{
 seed(11);const G=loadSave();G.era=1;use(G);G.e2={bat:G.time+1,fr:0,fire:G.time+1e6};
 for(let i=0;i<60;i++)SIM.tick(G);
 assert.equal(G.evs.kind,'batav');assert.ok(G.evs.raidAt>G.time,'Angriff liegt in der Zukunft');
 assert.ok(Math.abs(G.evs.raidAt-G.time-WARN2)<8,`Vorwarnung ${G.evs.raidAt-G.time}s`);
 assert.ok(!G.regs.some(r=>r.side===1),'noch kein Feind vor Ablauf');
 G.evs.raidAt=G.time+.1;for(let i=0;i<5;i++)SIM.tick(G);
 const foe=G.regs.filter(r=>r.side===1);assert.ok(foe.length>=4);assert.ok(foe.some(r=>r.reit)&&foe.some(r=>!r.reit),'Reiter und Fußvolk');
 assert.ok(G.evs.raid);
 for(let i=0;i<20*400&&G.evs.raid;i++)SIM.tick(G);
 assert.ok(!G.evs.raid&&!G.evs.kind,'Überfall endet, Art wird zurückgesetzt');
});

test('Frankeneinfälle kehren wieder und werden stärker',()=>{
 seed(13);const G=loadSave();G.era=1;use(G);G.e2={bat:-1,fr:G.time+1,fire:G.time+1e6};
 const stärke=[];
 for(let k=0;k<3;k++){
  for(let i=0;i<20*120&&!(G.evs.kind==='franken'&&G.evs.raidAt);i++){SIM.tick(G);if(G.evs.kind==='franken'&&G.evs.raidAt)break}
  assert.equal(G.evs.kind,'franken',`Einfall ${k+1}`);
  G.evs.raidAt=G.time+.1;SIM.tick(G);SIM.tick(G);
  stärke.push(G.regs.filter(r=>r.side===1).reduce((n,r)=>n+r.men,0));
  G.regs=G.regs.filter(r=>r.side!==1);G.evs.raid=0;G.evs.kind=0;G.e2.fr=G.time+1;
 }
 assert.ok(stärke[2]>stärke[0],`Stärke ${stärke}`);
});

test('Brand: Brunnen und Wachposten schützen',()=>{
 const lauf=(schutz,s)=>{seed(s);const G=loadSave();G.era=1;use(G);
  const h=G.blds.filter(b=>b.k==='hut'),c=h[0];
  for(const b of [...G.blds])if(b.k==='well'||b.k==='watch')delB(b);
  for(const b of G.blds.filter(b=>b.k==='hut'))if(Math.hypot(b.x-c.x,b.y-c.y)<=4)b.lv=3;
  if(schutz)for(const b of G.blds.filter(b=>b.k==='hut'&&b.lv===3).slice(0,3)){const p=frei(G,b.x,b.y,1);const w=addB('well',p.x,p.y);const q=frei(G,b.x,b.y,1);const x=addB('watch',q.x,q.y);x.wk=3}
  const n0=G.blds.filter(b=>b.k==='hut').length;
  assert.ok(startFire(),'es gibt eine dichte Insula');
  for(let t=0;t<90&&G.fire;t++){G.time+=1;fireStep()}
  return n0-G.blds.filter(b=>b.k==='hut').length};
 let ohne=0,mit=0;for(let s=1;s<=8;s++){ohne+=lauf(false,s);mit+=lauf(true,s)}
 assert.ok(ohne>=8,`ungeschützt brennt es: ${ohne}`);
 assert.ok(mit<ohne*.5,`Schutz hilft: ${mit} statt ${ohne}`);
});

test('Brand und Reiter überstehen Speichern und Laden',()=>{
 seed(17);const G=loadSave();G.era=1;use(G);
 const c=G.blds.find(b=>b.k==='hut');for(const b of G.blds.filter(b=>b.k==='hut'&&Math.hypot(b.x-c.x,b.y-c.y)<=4))b.lv=3;
 startFire();addReg(0,0,50,50,10,0,1,1);
 const a=SIM.pack(G),b=SIM.pack(SIM.unpack(JSON.parse(JSON.stringify(a))));assert.deepEqual(b,a);
 assert.ok(a.fire&&a.regs.some(r=>r.reit));
});
