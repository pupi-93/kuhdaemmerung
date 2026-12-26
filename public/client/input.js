/* Ewig Kölle – Client: Eingabe: Antippen, Ziehen, Zwei-Finger-Gesten, Mausrad, Hotkeys. */
import {$,C,RL,VIEW,buildingAt,canCmdReg,fxAt,fxText,iso,say,selObj,toWorld} from './common.js';
import {BUILD,PAINT,id,inb} from '../sim.js';
import {FP,flyDown,flyMove,flyUp,flying,keys,stkShow} from './fly.js';
import {GFX} from '../gfx.js';
import {LIFT,cam,cellsOf,cv,ghostAt,iso2scr,paintOk,placeErr,scr2iso,scrToWorld} from './view.js';
import {TGT,showTmp} from './sync.js';
import {ZMIN} from '../bird.js';
import {closeTheke} from './theke.js';
import {closeJagd} from './jagd.js';
import {Online,cmd} from './net.js';
import {music} from '../music.js';
import {ov} from './screens.js';
import {snd} from '../sfx.js';
import {modeEnd,pressAt,ui} from './panel.js';
import {closeWelt,openWelt} from './weltkarte.js';
/* Antippen im Bildraum */
export function regAt(px,py){let r=null,bd=26+14/cam.z;for(const u of C.R.regs){const [ux,uy]=iso(u.x,u.y),d=Math.hypot(px-ux,py-(uy-10));if(d<bd){bd=d;r=u}}return r}
export function tap(px,py){
 if(!C.S||!C.R)return;
 const [fx,fy]=toWorld(px,py),x=Math.floor(fx),y=Math.floor(fy);if(!inb(x,y))return;
 const r=regAt(px,py),cur=selObj();
 if(C.R.pr){const [qx,qy]=iso(C.R.pr.x,C.R.pr.y);if(Math.hypot(px-qx,py-(qy-12))<22){C.sel={t:'p',id:'pr'};C.menu=null;return}}
 if(C.sel&&C.sel.t==='p'){if(RL('priester')){say(RL('priester'));C.sel=null;return}cmd({c:'pgo',x:fx,y:fy});fxText(fx,fy,10,'🔥','#ffe066');return}
 if(r&&!(cur&&C.sel.t==='r'&&r.side===1&&canCmdReg(cur))){C.sel={t:'r',id:r.id};C.menu=null;return}
 if(cur&&C.sel.t==='r'&&canCmdReg(cur)){
  const tx=r?r.x:fx,ty=r?r.y:fy,dx=tx-cur.x,dy=ty-cur.y,l=Math.hypot(dx,dy)||1;
  cmd({c:'reg',id:cur.id,x:tx,y:ty,fx:dx/l,fy:dy/l});TGT.set(cur.id,[tx,ty]);fxText(tx,ty,10,r?'⚔️':'🚩','#ffe066');return;
 }
 const b=C.TB[id(x,y)]?C.BL.get(C.TB[id(x,y)]):buildingAt([...C.BL.values()],px,py);
 if(b){C.sel={t:'b',id:b.id};C.menu=null}else C.sel=null;
}
export const ptr=new Map();C.moved=0;C.pinch=0;C.ang=null;C.mid=null;C.down=null;
/* Zwei Finger: Drehen und Kippen erst ab klarer Absicht (7° bzw. 30 px). Fingerzittern beim Zoomen
   hat sonst jedes Mal den vorgerenderten Boden ungültig gemacht – danach hing das Bild (und der Ping) kurz. */
C.gA=0;C.gT=0;C.gZ=0;C.rotOn=false;C.tiltOn=false;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function zoomAt(px,py,f){const nz=clamp(cam.z*f,ZMIN,GFX.zoomMax),cx=px-C.vw/2,cy=py-C.vh/2;cam.x+=cx/cam.z-cx/nz;cam.y+=cy/cam.z-cy/nz;cam.z=nz}
export function placeGhost(weiter=true){const q=C.gh;C.gh=null;C.finger=null;const e=placeErr(q.k,q.x,q.y);if(e){say(e);snd.play('fail')}else{cmd({c:'build',k:q.k,x:q.x,y:q.y});if(C.net instanceof Online)showTmp(q.k,q.x,q.y);const s=BUILD[q.k].s;fxAt(q.x+s/2,q.y+s/2,4,16,{c:'#c8a070',s:1.3,up:1.4,g:4,l:.7,r:2.5});
  /* gleiches Gebäude bleibt gewählt; Einzelstücke, Ziehen aus der Liste oder leeres Lager (C.S kennt die Kosten noch nicht) → Gebäude-Liste */
  const d=BUILD[q.k];if(!weiter||d.ms||Object.entries(d.cost).some(([g,v])=>C.S.st[g]<2*v))modeEnd()}C.lastUI='';ui()}
export const cellAt=(px,py)=>{const [wx,wy]=scrToWorld(px,py);return[Math.floor(wx),Math.floor(wy)]};
cv.addEventListener('pointerdown',e=>{if(flyDown(e))return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.offsetX,e.offsetY]);clearTimeout(C.holdT);C.held=false;C.gh=null;
 if(ptr.size===1){C.moved=0;C.down=[e.offsetX,e.offsetY];
  if(C.mode&&(PAINT[C.mode]||BUILD[C.mode]?.line)){const [x,y]=cellAt(e.offsetX,e.offsetY);C.paint={k:C.mode,x0:x,y0:y,cells:cellsOf(C.mode,x,y,x,y)}}
  else if(C.mode&&C.S)C.gh=ghostAt(e.offsetX,e.offsetY,C.mode,0);
  else{const ox=e.offsetX,oy=e.offsetY;C.holdT=setTimeout(()=>{if(C.moved>8||ptr.size!==1||!C.S||regAt(ox,oy))return;C.held=true;pressAt(ox,oy)},450);
   const o=selObj();if(o&&C.sel.t==='r'&&canCmdReg(o)){const [sx,sy]=iso2scr(...iso(o.x,o.y));if(Math.hypot(sx-e.offsetX,sy-e.offsetY)<50)C.drag={sx,sy,to:null}}}
 }else{C.moved=99;C.paint=null;C.drag=null}C.pinch=0;C.ang=null;C.mid=null;C.gA=0;C.gT=0;C.gZ=0;C.rotOn=C.tiltOn=false});
cv.addEventListener('pointermove',e=>{if(flyMove(e))return;
 const p=ptr.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];ptr.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(ptr.size===1){C.moved+=Math.abs(dx)+Math.abs(dy);
  if(C.paint){const [x,y]=cellAt(e.offsetX,e.offsetY);C.paint.cells=cellsOf(C.paint.k,C.paint.x0,C.paint.y0,x,y);return}
  if(C.drag){if(C.moved>10)C.drag.to=[e.offsetX,e.offsetY];return}
  if(C.gh){C.gh=ghostAt(e.offsetX,e.offsetY,C.gh.k,e.pointerType!=='mouse'?Math.min(LIFT,C.moved*5):0);C.edge=[e.offsetX,e.offsetY];return}
  if(C.moved>8&&!C.gh){clearTimeout(C.holdT);cam.x-=dx/cam.z*GFX.pan;cam.y-=dy/cam.z*GFX.pan}return}
 C.gh=null;
 const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 if(C.pinch&&d>0){zoomAt(m[0],m[1],d/C.pinch);C.gZ+=Math.abs(Math.log(d/C.pinch))}
 if(C.ang!==null&&!flying()){let da=an-C.ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;
  if(!C.rotOn){C.gA+=da;C.rotOn=Math.abs(C.gA)>.12;da=0}
  if(da){  /* um die Fingermitte drehen: der Punkt darunter bleibt liegen */
  const [wx,wy]=scrToWorld(m[0],m[1]);VIEW.a+=da;const [ix,iy]=iso(wx,wy);cam.x=ix-(m[0]-C.vw/2)/cam.z;cam.y=iy-(m[1]-C.vh/2)/cam.z}}
 /* zwei Finger gemeinsam: im Malmodus verschieben, sonst neigen */
 if(C.mid){if(C.mode){cam.x-=(m[0]-C.mid[0])/cam.z;cam.y-=(m[1]-C.mid[1])/cam.z}else if(!C.tiltOn){C.gT+=m[1]-C.mid[1];C.tiltOn=Math.abs(C.gT)>30&&!C.rotOn&&C.gZ<.2}else{const [wx,wy]=scrToWorld(m[0],m[1]);VIEW.k=clamp(VIEW.k+(m[1]-C.mid[1])*.005,.4,1.3);const [ix,iy]=iso(wx,wy);cam.x=ix-(m[0]-C.vw/2)/cam.z;cam.y=iy-(m[1]-C.vh/2)/cam.z}}
 C.pinch=d;C.ang=an;C.mid=m;
});
cv.addEventListener('pointerup',e=>{if(flyUp(e))return;
 clearTimeout(C.holdT);
 if(ptr.size===1&&C.paint){const cells=C.paint.cells.filter(c=>paintOk(C.paint.k,c));if(cells.length){if(!C.plan||C.plan.k!==C.paint.k)C.plan={k:C.paint.k,segs:[]};C.plan.segs.push(cells)}else{say('Hier geht das nicht.');snd.play('fail')}C.paint=null;C.lastUI='';ui()}
 else if(ptr.size===1&&C.drag&&C.drag.to){const o=selObj();if(o){const [tx,ty]=scrToWorld(C.drag.to[0],C.drag.to[1]),dx=tx-o.x,dy=ty-o.y,l=Math.hypot(dx,dy)||1;cmd({c:'reg',id:o.id,x:tx,y:ty,fx:dx/l,fy:dy/l});TGT.set(o.id,[tx,ty])}}
 else if(ptr.size===1&&C.gh){placeGhost()}
 else if(ptr.size===1&&C.moved<=8&&!C.tipShown&&!C.held){C.radAt=[e.offsetX,e.offsetY];tap(...scr2iso(e.offsetX,e.offsetY));C.lastUI='';ui()}
 C.drag=null;C.gh=null;C.finger=null;C.edge=null;ptr.delete(e.pointerId)});
cv.addEventListener('wheel',e=>{e.preventDefault();if(flying()){const dy=e.deltaY*(e.deltaMode===1?33:1);C.bird.altShare=C.bird.altShare+dy*.0012;return}const dy=e.deltaY*(e.deltaMode===1?33:1);zoomAt(e.offsetX,e.offsetY,Math.exp(-dy*.0015))},{passive:false});
cv.addEventListener('pointercancel',e=>{FP.delete(e.pointerId);stkShow();clearTimeout(C.holdT);C.paint=null;C.drag=null;C.gh=null;ptr.delete(e.pointerId)});
/* Android schickt den Klick nach dem Loslassen an das, was dann unter dem Finger liegt – also an das ✕ (oder einen Bauknopf)
   des Kreises, der gerade erst aufgegangen ist. Ein Klick, der auf der Karte begann, drückt deshalb keinen Knopf. detail 0 = Tastatur. */
C.downCv=false;
addEventListener('pointerdown',e=>{C.downCv=e.target===cv},true);
addEventListener('click',e=>{if(C.downCv&&e.detail&&e.target!==cv){e.stopPropagation();e.preventDefault()}},true);
/* Leertaste an der Theke = Zapfhahn gedrückt halten */
addEventListener('keydown',e=>{if(C.kOpen&&C.zapf&&e.code==='Space'){e.preventDefault();if(!e.repeat)C.zapf.press(true)}});
addEventListener('keyup',e=>{if(C.zapf&&e.code==='Space'){e.preventDefault();C.zapf.press(false)}});
/* Hotkeys für die Knöpfe unten (Tastennamen stehen auf den Knöpfen) */
export function hotkey(e){
 if(e.ctrlKey||e.metaKey||e.altKey||ov.style.display==='flex')return false;
 const c=e.code,k=c==='Escape'?'Esc':c==='Enter'||c==='NumpadEnter'?'↵':/^(Digit|Numpad)\d$/.test(c)?c.slice(-1):/^Key[A-Z]$/.test(c)?c[3]:'';
 if(C.jOpen&&k==='Esc'){closeJagd();return true}
 if(C.jOpen)return !!k; /* Jagd offen: WASD gehören dem Minispiel */
 if(C.kOpen&&k){if(k==='Esc'){closeTheke();return true}const gs=[...document.querySelectorAll('#theke .tk-g:not(:disabled)')],a={K:'k',V:'v',L:'l'}[k];
  const pd=e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(/\d/.test(k)&&gs[+k-1]){pd(gs[+k-1]);return true}if(a){const b=document.querySelector(`#theke button[data-a=${a}]:not(:disabled)`);if(b)pd(b);return true}}
 if(k==='K'||C.wOpen&&k==='Esc'){C.wOpen?closeWelt():openWelt();return true} /* Weltkarte */
 if(C.wOpen&&k!=='P'&&k!=='T'&&k!=='U')return !!k;
 if(k==='M'){$('flyBtn').click();return true}
 if(!document.querySelector('#btns button[data-hk="'+k+'"]:not(:disabled)')){if(k==='P'&&C.S){cmd({c:'pause'});return true}if(k==='T'){snd.on=!snd.on;C.lastUI='';return true}if(k==='U'){music.on=!music.on;C.lastUI='';return true}if(k==='Q'||k==='Esc'){C.menuOpen=k==='Q'&&!C.menuOpen;C.lastUI='';return true}}
 if(!k)return false;
 const b=[...document.querySelectorAll('#btns button')].find(x=>x.dataset.hk===k&&!x.disabled);
 if(!b)return false;b.click();return true;
}
/* Schicht oder Kranz-Probe offen: Tasten gehören dem Minispiel, die Stadt dahinter hört weg */
const minispiel=()=>!!document.querySelector('#schicht,#probe');
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||minispiel())return;if(!e.repeat&&hotkey(e)){e.preventDefault();return}keys.add(e.code);if(flying()&&/^(Arrow|Space)/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
