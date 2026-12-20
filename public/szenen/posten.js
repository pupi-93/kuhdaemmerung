/* Türme schießen Pfeile, Regimenter halten ihren Posten: Sugambrer greifen stehen schon nah, ein Regiment steht am Wachposten. */
import {use} from '../sim/state.js';
import {addReg} from '../sim/combat.js';
export default {titel:'Pfeile und Posten',stand:'CCAA-2026-12-16',rolle:'feld',
 vorher(G){use(G);const w=G.blds.find(b=>b.k==='watch'&&b.wk)||G.blds.find(b=>b.k==='watch');
  const r=addReg(0,0,w.x+.5,w.y+3,12,0,1);r.tx=r.x;r.ty=r.y;G.evs.raid=G.time+160;for(const dy of [-2,2])addReg(1,-1,w.x+9,w.y+3+dy,10,-1,0)},
 async los(a){await a.warte(900);const m=[...a.C.S.regs.values()].find(r=>r.side===0);if(m){a.C.sel={t:'r',id:m.id};a.C.menuOpen=false;a.C.lastUI='';a.focus(m.x,m.y)}}};
