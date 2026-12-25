/* Weltkarte, Teil 3a: Karren und Späher sind unterwegs, das Blatt zum Tauschen in Andernach ist offen */
import {weltBefehl,weltTick} from '../sim.js';
import {openWelt} from '../client/weltkarte.js';
export default {titel:'Weltkarte: Handel und Späher',stand:'episode-1-ende',rolle:'handel',vorher(G){G.evT=G.time+600},async los(a){
 const w=a.C.net.W,G=w.staedte.koeln,als=(r,m)=>{G.roles[0]=r;weltBefehl(w,0,m,[true])},vor=s=>{for(let i=0;i<s*20;i++)weltTick(w)};
 als('feld',{c:'spaeh',o:'andernach'});als('handel',{c:'handel',o:'bonn',i:0,n:1});vor(80);
 als('feld',{c:'spaeh',o:'l_wupper'});als('handel',{c:'handel',o:'neuss',i:0,n:2});vor(25);
 openWelt('andernach');await a.warte(500)}};
