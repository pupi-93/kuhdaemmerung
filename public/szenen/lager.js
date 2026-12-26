/* Weltkarte, Teil 3b: ein Überfall zieht heran, ein eigenes Heer kehrt mit Beute heim, das Lager an der Ruhr ist ausgespäht */
import {weltBefehl,weltTick} from '../sim.js';
import {openWelt} from '../client/weltkarte.js';
export default {titel:'Weltkarte: Lager und Überfall',stand:'episode-1-ende',rolle:'feld',vorher(G){G.evT=1e9;G.e2={bat:G.time+1e6,fr:0,fire:G.time+1e6}},async los(a){
 const w=a.C.net.W,G=w.staedte.koeln,vor=s=>{for(let i=0;i<s*20;i++)weltTick(w)},ids=n=>G.regs.filter(r=>r.side===0).slice(0,n).map(r=>r.id);
 weltBefehl(w,0,{c:'spaeh',o:'l_ruhr'},[true]);weltBefehl(w,0,{c:'angriff',o:'l_wupper',r:ids(27)},[true]);vor(76);
 G.evs.zieht=1;G.evs.raidAt=G.time+600;vor(12);
 await a.warte(300);openWelt('l_ruhr');await a.warte(500)}};
