/* Reiterei + Bataveraufstand: Stall mit Pferden, eigenes Reiter-Regiment, Bataver greifen in 2 Sekunden an (statt 2 Minuten). */
import {use,addB} from '../sim/state.js';
import {addReg} from '../sim/combat.js';
import {BUILD,buildable,id} from '../sim/data.js';
const weiter=async()=>{for(let i=0;i<30;i++){const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Weiter');if(b){b.click();return}await new Promise(r=>setTimeout(r,150))}};
export default {titel:'Reiterei und Bataveraufstand',stand:'CCAA-2026-12-16',rolle:'feld',
 vorher(G){
  use(G);G.era=1;G.e2={bat:-1,fr:0,fire:G.time+99999};
  const w=G.blds.find(b=>b.k==='watch'&&b.wk)||G.blds.find(b=>b.k==='watch');
  let sp=null;
  for(let r=2;r<14&&!sp;r++)for(let j=-r;j<=r&&!sp;j++)for(let i=-r;i<=r&&!sp;i++){
   const x=w.x+i,y=w.y+j;if([0,1].every(a=>[0,1].every(c=>{const k=id(x+a,y+c);return buildable(G.tt[k])&&!G.tb[k]})))sp={x,y}}
  if(sp){const s=addB('pferdestall',sp.x,sp.y);s.wk=2;s.ho=6}
  const own=addReg(0,0,w.x+.5,w.y+3,10,0,1,1);own.tx=w.x+3;own.ty=w.y+4;
  addReg(0,0,w.x-1,w.y+3,12,0,1,0);
  G.evs.kind='batav';G.evs.raidAt=G.time+2;
 },
 async los(a){await weiter();await a.warte(1500);const g=[...a.C.S.regs.values()].find(r=>r.side===1);if(g)a.focus(g.x,g.y)}};
