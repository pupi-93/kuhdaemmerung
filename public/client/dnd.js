/* Ewig Kölle – Client: Gebäude per Drag & Drop aus dem Baumenü. */
import {$,C,say} from './common.js';
import {BUILD,can,costStr} from '../sim.js';
import {LIFT,cam,cv,ghostAt,placeErr} from './view.js';
import {placeGhost} from './input.js';
import {ui} from './panel.js';
/* ---------- Gebäude per Drag & Drop aus dem Baumenü ---------- */
C.dnd=null;C.dndDone=false;C.edge=null;C.edgeT=0;
export function dndStart(e,k,fn){
 if(!C.S)return;
 C.dnd={k,fn,id:e.pointerId,x0:e.clientX,y0:e.clientY,on:false,touch:e.pointerType!=='mouse'};
 try{e.target.releasePointerCapture(e.pointerId)}catch{}
}
export function dndInfo(){
 const d=BUILD[C.dnd.k];
 if(!C.dnd.on)return`${d.i} ${d.n} auf die Karte ziehen · ${costStr(d.cost)}`;
 if(!C.gh)return`${d.i} ${d.n}: hier nicht`;
 const err=placeErr(C.gh.k,C.gh.x,C.gh.y);return err?`❌ ${err}`:`✓ ${d.n} hier loslassen${d.d?' · '+d.d:''}`;
}
addEventListener('pointermove',e=>{
 if(!C.dnd||e.pointerId!==C.dnd.id)return;
 /* Touch: der Finger wandert beim Antippen oft mehr als 12 px – sonst wird jeder Tipp zum leeren Ziehen */
 if(!C.dnd.on&&Math.hypot(e.clientX-C.dnd.x0,e.clientY-C.dnd.y0)<(C.dnd.touch?24:12))return;
 if(!C.dnd.on){C.dnd.on=true;C.mode=C.dnd.k;C.menu='build';C.sel=null}
 const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
 if(px>=0&&py>=0&&px<=r.width&&py<=r.height){C.gh=ghostAt(px,py,C.dnd.k,C.dnd.touch?LIFT:0);C.edge=[px,py]}else{C.gh=null;C.finger=null;C.edge=null}
 $('info').textContent=dndInfo();
},true);
export const dndEnd=e=>{
 if(!C.dnd||e.pointerId!==C.dnd.id)return;
 const was=C.dnd;C.dnd=null;C.edge=null;
 if(was.on){C.dndDone=true;setTimeout(()=>C.dndDone=false,400);
  if(C.gh&&e.type==='pointerup'){const k=C.gh.k;placeGhost();if(!C.mode)C.menu=can(C.S.st,BUILD[k].cost)?'build':null}
  else{C.gh=null;C.finger=null;C.mode=null;say('Abgebrochen: zum Bauen auf der Karte loslassen.')}}
 else if(e.type==='pointerup'){
  /* Antippen: hier auswählen, den nachfolgenden Klick schlucken –
     sonst trifft er nach dem Neuaufbau des Menüs evtl. den Nachbarknopf */
  C.dndDone=true;setTimeout(()=>C.dndDone=false,400);was.fn()}
 C.lastUI='';ui();
};
addEventListener('pointerup',dndEnd,true);addEventListener('pointercancel',dndEnd,true);
/* am Rand der Karte schiebt sich die Ansicht mit, solange eine Vorschau gezogen wird */
export function edgePan(dt){
 if(!C.gh||!C.edge){C.edgeT=0;return}const m=30,sp=380*dt/cam.z;
 const dx=C.edge[0]<m?-1:C.edge[0]>C.vw-m?1:0,dy=C.edge[1]<m?-1:C.edge[1]>C.vh-m?1:0;
 if(!dx&&!dy){C.edgeT=0;return}
 if((C.edgeT+=dt)<.5)return;   /* erst nach kurzem Verweilen am Rand */
 cam.x+=dx*sp;cam.y+=dy*sp;C.gh=ghostAt(C.edge[0],C.edge[1],C.gh.k,C.finger?LIFT:0);
}
