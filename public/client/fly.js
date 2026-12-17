/* Ewig Kölle – Client: Vogelflug: Steuerung, Kamera, Mitspieler-Vögel. */
import {$,C,PCOL,canCmdReg,iso,selObj,toWorld} from './common.js';
import {BIRDS,BIRD_KEYS,Bird,STEERS,drawBird,tiltDir,wheelTurn} from '../bird.js';
import {GFX} from '../gfx.js';
import {Gyro} from '../gyro.js';
import {H,W} from '../sim.js';
import {Online} from './net.js';
import {cam,ctx,cv,iso2scr,scr2iso} from './view.js';
import {explainAt,showTip} from './explain.js';
import {hideOv,ov} from './screens.js';
import {showRoles} from './roles.js';
import {tap} from './input.js';
import {ui} from './panel.js';
/* ---------- Vogelflug ---------- */
export const gyro=new Gyro();if(location.hash==='#debug')window.__gy=gyro; /* nur zum Testen */
C.fly=localStorage.ek_fly!=='0';C.bird=null;C.birdSent=0;
C.steer=STEERS[localStorage.ek_steer]?localStorage.ek_steer:'daumen';
C.wende=localStorage.ek_wende==='1';   /* Wendekreis: standardmäßig aus */
export const OB=new Map();   /* Vögel der Mitspieler: Platz → {b,t} */
export const FP=new Map();   /* Finger im Flug: id → {side,ox,oy,x,y,t0,moved} */
export const keys=new Set();
export const KMH=5.4;        /* 1 Feld/s ≈ 5,4 km/h (1 Feld ≈ 1,5 m) */
export const flying=()=>C.fly&&!!C.S&&!!C.bird;
export const frozen=()=>!!C.mode||ov.style.display==='flex'||ov.style.display==='block';
export const needGyro=()=>C.steer!=='daumen';
export function ensureBird(){
 if(C.bird||!C.S)return;
 const k=BIRDS[localStorage.ek_bird]?localStorage.ek_bird:'taubos',[x,y]=toWorld(cam.x,cam.y);
 C.bird=new Bird(k,x,y);if(location.hash==='#debug')window.__bird=C.bird;
}
export function setFly(on){
 C.fly=on;localStorage.ek_fly=on?'1':'0';document.body.classList.toggle('fly',on);$('flyBtn').textContent=on?'🗺️':'🐦';
 if(on){C.bird=null;ensureBird();if(needGyro())gyro.enable()}else{FP.clear();stkShow()}
}
$('flyBtn').onclick=()=>setFly(!C.fly);
$('birdBtn').onclick=()=>showBirds();
export function showBirds(){
 const help={daumen:'👈 Linker Daumen zeigt, wohin es geht. Weit raus = schnell.<br>👉 Rechts: Flughöhe (oben = Überblick).',
  neigen:'📱 Handy kippen wie eine Murmel: dahin fliegt der Vogel.<br>👉 Rechts: Flughöhe. Der Daumen geht auch.',
  lenkrad:'📱 Handy wie ein Lenkrad drehen = Kurve (wie im Köln-Heli).<br>👉 Rechts: Tempo. 👈 Daumen hoch/runter = Höhe.'};
 ov.innerHTML=`<div><h1>Welcher Vogel bist du?</h1>
 <div class="row">${Object.entries(STEERS).map(([k,n])=>`<button class="${C.steer===k?'':'alt'}" data-s="${k}" style="font-size:13px;padding:6px 4px">${n}</button>`).join('')}</div>
 ${C.steer!=='lenkrad'?`<button id="wende" class="${C.wende?'':'alt'}" style="font-size:13px;padding:6px">🔄 Wendekreis: ${C.wende?'an (Kurven mit Schwung)':'aus (sofort in Daumenrichtung)'}</button>`:''}
 <p style="margin-top:8px">${help[C.steer]}<br>👆 Kurz tippen = auswählen. Loslassen = der Vogel macht sein Ding.</p>
 ${BIRD_KEYS.map(k=>`<button class="${C.bird&&C.bird.kind===k?'':'alt'}" data-b="${k}">${BIRDS[k].i} ${BIRDS[k].n}<small>${BIRDS[k].d}</small></button>`).join('')}</div>`;
 ov.style.display='flex';
 if($('wende'))$('wende').onclick=()=>{C.wende=!C.wende;localStorage.ek_wende=C.wende?'1':'0';showBirds()};
 ov.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{C.steer=b.dataset.s;localStorage.ek_steer=C.steer;if(needGyro()){gyro.enable();gyro.calibrate(true)}showBirds()});
 ov.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{localStorage.ek_bird=b.dataset.b;if(C.bird)C.bird.set(b.dataset.b);$('birdBtn').textContent=BIRDS[b.dataset.b].i;if(needGyro()){gyro.enable();gyro.calibrate(true)}hideOv()});
}
$('top').addEventListener('click',e=>{if(e.target.closest('[data-act=roles]'))showRoles()});
export const STK=$('stk'),SPD=$('spd'),SR=55;
export function stkShow(){let st=null;for(const f of FP.values())if(f.side==='L')st=f;
 /* Joystick steht fest links unten; nur beim Drücken voll sichtbar, sonst transparent */
 let dx=0,dy=0;if(st){dx=st.x-st.ox;dy=st.y-st.oy;const m=Math.hypot(dx,dy);if(m>SR-20){dx*=(SR-20)/m;dy*=(SR-20)/m}}
 STK.classList.toggle('on',!!st);STK.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`}
/* rechter Schieber: Daumenhöhe auf der Leiste = Wert (Höhe, im Lenkrad-Modus Tempo) */
export function sliderY(y){const r=SPD.getBoundingClientRect(),c=cv.getBoundingClientRect(),f=Math.max(0,Math.min(1,1-(y+c.top-r.top)/Math.max(1,r.height)));
 if(C.steer==='lenkrad')C.bird.lever=f;else C.bird.altShare=f}
export const sliderVal=()=>C.steer==='lenkrad'?C.bird.lever:C.bird.altShare;
export function flyDown(e){
 if(!flying()||frozen())return false;
 const o=selObj();if(o&&C.sel.t==='r'&&canCmdReg(o)){const [sx,sy]=iso2scr(...iso(o.x,o.y));if(Math.hypot(sx-e.offsetX,sy-e.offsetY)<50)return false}
 cv.setPointerCapture(e.pointerId);
 const side=e.offsetX<C.vw*.62?'L':'R';for(const [k,f] of FP)if(f.side===side)FP.delete(k);
 FP.set(e.pointerId,{side,ox:e.offsetX,oy:e.offsetY,x:e.offsetX,y:e.offsetY,t0:performance.now(),moved:0,val:sliderVal()});
 {const pid=e.pointerId,ox=e.offsetX,oy=e.offsetY,cx=e.clientX,cy=e.clientY;clearTimeout(C.holdT);C.holdT=setTimeout(()=>{const f=FP.get(pid);if(f&&f.moved<=10){const h=explainAt(ox,oy);if(h)showTip(h,cx,cy)}},450)}
 stkShow();return true;
}
export function flyMove(e){
 const f=FP.get(e.pointerId);if(!f)return false;
 f.moved+=Math.abs(e.offsetX-f.x)+Math.abs(e.offsetY-f.y);f.x=e.offsetX;f.y=e.offsetY;
 if(f.side==='R'&&f.moved>10)sliderY(e.offsetY);
 stkShow();return true;
}
export function flyUp(e){
 const f=FP.get(e.pointerId);if(!f)return false;FP.delete(e.pointerId);stkShow();
 if(f.moved<=10&&performance.now()-f.t0<350){tap(...scr2iso(e.offsetX,e.offsetY));C.lastUI='';ui()}   /* kurz getippt: auswählen */
 return true;
}
/* Bildschirmrichtung → Weltrichtung (gleiche Länge) */
export function scrDir(sx,sy){const m=Math.hypot(sx,sy);if(m<1e-3)return null;const a=toWorld(cam.x,cam.y),b=toWorld(cam.x+sx/m*40,cam.y+sy/m*40),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dx/l*Math.min(1,m),dy/l*Math.min(1,m)]}
C.camV=null;
export function flyStep(dt){
 document.body.classList.toggle('fly',C.fly&&!!C.S);
 if(!C.fly||!C.S)return;
 ensureBird();
 const k=c=>keys.has(c)?1:0,c={mode:C.steer,brake:k('Space')};
 let sx=0,sy=0,turn=0,climb=0;
 if(C.steer==='lenkrad'){turn=k('ArrowRight')+k('KeyD')-k('ArrowLeft')-k('KeyA');climb=k('KeyW')-k('KeyS');
  const dl=k('ArrowUp')-k('ArrowDown');if(dl)C.bird.lever=Math.max(0,Math.min(1,C.bird.lever+dl*.6*dt))}
 else{sx=k('ArrowRight')+k('KeyD')-k('ArrowLeft')-k('KeyA');sy=k('ArrowDown')+k('KeyS')-k('ArrowUp')-k('KeyW');
  const n=Math.hypot(sx,sy);if(n){sx/=n;sy/=n}
  if(k('KeyR')||k('KeyF'))C.bird.altShare=C.bird.altShare+(k('KeyR')-k('KeyF'))*.5*dt}
 for(const f of FP.values())if(f.side==='L'){
  const dx=(f.x-f.ox)/(SR-15),dy=(f.y-f.oy)/(SR-15);
  if(C.steer==='lenkrad'){climb=-Math.max(-1,Math.min(1,dy));if(Math.abs(climb)<.15)climb=0;if(!gyro.live)turn=Math.max(-1,Math.min(1,dx))}
  else{sx=dx;sy=dy}
 }
 const g=frozen()?null:needGyro()?gyro.read(dt):null;
 if(C.steer==='neigen'&&!FP.size&&!sx&&!sy&&g){const d=tiltDir(g);sx=d[0];sy=d[1]}
 if(C.steer==='lenkrad'&&g)turn=Math.max(-1,Math.min(1,turn+wheelTurn(g)));
 c.dir=scrDir(sx,sy);c.turn=turn;c.climb=climb;c.free=!C.wende;
 if(!frozen())C.bird.step(dt,c,W,H);
 /* Kamera: weich hinterher, schaut etwas voraus; die Karte dreht sich nie */
 const la=C.bird.v*.45,[tx,ty]=iso(C.bird.x+Math.cos(C.bird.h)*la,C.bird.y+Math.sin(C.bird.h)*la);
 if(!C.camV){cam.x=tx;cam.y=ty;C.camV=1}
 const f=Math.min(1,dt*3.5);cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f;
 const zt=C.bird.zoom(GFX.zoomMax);cam.z+=(zt-cam.z)*Math.min(1,dt*2);
 /* Anzeige */
 SPD.style.setProperty('--v',sliderVal().toFixed(3));
 SPD.lastElementChild.textContent=C.steer==='lenkrad'?Math.round(C.bird.v*KMH)+' km/h':'↕ '+Math.round(C.bird.altC)+' m';
 $('hud').textContent=`${C.bird.p.i} ${Math.round(C.bird.v*KMH)} km/h · ${Math.round(C.bird.alt)} m${C.bird.sit?' · sitzt':C.bird.p.idle==='hover'&&C.bird.v<1?' · rüttelt':''}${needGyro()&&gyro.state==='denied'?' · 📱 gesperrt, Daumen geht':needGyro()&&gyro.state==='on'&&!gyro.live?' · 📱 kein Sensor, Daumen geht':''}`;
 /* Vogel an Mitspieler: 2×/s, nur wenn er sich bewegt (sonst alle 3 s) – jede Nachricht zählt im Gratisplan */
 if(C.net instanceof Online&&(C.birdSent-=dt)<=0){const b=C.bird.pack(),k=b.map(v=>Math.round(v*10)).join();C.birdSent=.5;
  if(k!==C.birdK||(C.birdQ=(C.birdQ||0)+1)>=6){C.birdK=k;C.birdQ=0;C.net.send({t:'bird',b})}}
}
export function drawBirds(dpr){
 if(!flying()&&!OB.size)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const one=(b,col,bank,spd)=>{
  const [x,y,h,alt,ki,wg]=b,kind=BIRD_KEYS[ki]||'taubos',z=alt*.7;
  const s0=iso2scr(...iso(x,y)),s1=iso2scr(...iso(x,y,z)),s2=iso2scr(...iso(x+Math.cos(h),y+Math.sin(h),z));
  drawBird(ctx,kind,s1[0],s1[1],Math.atan2(s2[1]-s1[1],s2[0]-s1[0]),wg,Math.max(1.5,Math.min(3,cam.z*2)),s0,col,bank,spd);
 };
 const now=performance.now();
 for(const [s,o] of OB){if(now-o.t>5000){OB.delete(s);continue}if(s===C.me)continue;
  const f=Math.min(1,(now-o.t)/500),L=(i)=>o.a[i]+(o.b[i]-o.a[i])*f;let dh=o.b[2]-o.a[2];while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
  one([L(0),L(1),o.a[2]+dh*f,L(3),o.b[4],o.b[5]],PCOL[s],0,0)}
 if(flying())one(C.bird.pack(),null,C.bird.bank,C.bird.v/C.bird.p.vMax);
}
