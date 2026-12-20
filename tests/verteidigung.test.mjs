/* Verteidigung an der Mauer: Mauerturm (nur an Mauer oder Tor, schießt nur verbunden), Baumstamm-Falle (auslösen, dann nachladen). Eigene Tests, berühren den Fingerabdruck in golden.json nicht. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../public/sim.js';
import {use,addB,G as _G} from '../public/sim/state.js';
import {addReg,towers} from '../public/sim/combat.js';
import {TRAP,WALL,buildable,id,siteErr} from '../public/sim/data.js';
import {seed,loadSave} from './run.mjs';

/* freier Platz für ein 1×1-Gebäude, direkt neben einer Mauerzelle; liefert die Mauerzelle mit */
const nahMauer=G=>{for(let r=3;r<40;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
 const x=G.bx+i,y=G.by+j,c=id(x,y);
 if(!buildable(G.tt[c])||G.tb[c]||G.fl[c])continue;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,m=id(X,Y);
  if(!G.tb[m]&&!G.fl[m]&&buildable(G.tt[m])){G.tt[m]=WALL;return{x,y,m}}}}};

test('Mauerturm: nur an der Mauer baubar',()=>{
 seed(3);const G=loadSave();use(G);
 const c=nahMauer({...G,bx:G.blds[0].x,by:G.blds[0].y});assert.ok(c,'kein Platz gefunden');
 const fern={x:c.x-6,y:c.y-6};
 assert.match(siteErr(G.tt,G.tb,G.fl,'mauerturm',fern.x,fern.y)||'',/nur an der Mauer/);
 assert.equal(siteErr(G.tt,G.tb,G.fl,'mauerturm',c.x,c.y)||'','');
});

test('Mauerturm schießt nur, wenn er an der Mauer steht',()=>{
 seed(4);const G=loadSave();use(G);
 const c=nahMauer({...G,bx:G.blds[0].x,by:G.blds[0].y});
 const t=addB('mauerturm',c.x,c.y);
 const e=addReg(1,-1,c.x+3.5,c.y+.5,10,-1,0);
 towers(1,G.regs.filter(r=>r.side===1));
 assert.ok(e.loss>0||e.men<10||G._ar&&G._ar.length,'Turm an der Mauer schießt nicht');
 /* Mauer abreißen: der Turm ist nicht mehr verbunden und schießt nicht */
 G._ar=[];G.tt[c.m]=0;t.ca=0;e.loss=0;e.men=10;
 towers(1,G.regs.filter(r=>r.side===1));
 assert.equal((G._ar||[]).length,0,'Turm ohne Mauer schießt trotzdem');
});

test('Baumstamm-Falle: löst aus, trifft Germanen in Reichweite, lädt dann nach',()=>{
 seed(6);const G=loadSave();use(G);
 const c=nahMauer({...G,bx:G.blds[0].x,by:G.blds[0].y});
 const f=addB('falle',c.x,c.y);f.wk=0;
 SIM.command(G,0,{c:'role',r:'feld'},[true]);
 const e=addReg(1,-1,c.x+.5+1,c.y+.5,12,-1,0);
 const m0=e.men;
 SIM.command(G,0,{c:'falle',b:f.id},[true]);
 assert.equal(e.men,Math.max(0,m0-TRAP.men),'Falle trifft nicht');
 assert.ok(f.fc>G.time,'keine Nachladezeit');
 const m1=e.men;SIM.command(G,0,{c:'falle',b:f.id},[true]);
 assert.equal(e.men,m1,'Falle löst während des Nachladens erneut aus');
});

test('Baumstamm-Falle: ohne Germanen in Reichweite passiert nichts',()=>{
 seed(7);const G=loadSave();use(G);
 const c=nahMauer({...G,bx:G.blds[0].x,by:G.blds[0].y});
 const f=addB('falle',c.x,c.y);
 SIM.command(G,0,{c:'role',r:'feld'},[true]);
 SIM.command(G,0,{c:'falle',b:f.id},[true]);
 assert.ok(!f.fc,'Falle lädt ohne Ziel nach');
});
