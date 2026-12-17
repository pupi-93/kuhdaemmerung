/* WebGL-Boden: CCAA aus der Ferne, Karte dreht sich 8 s lang langsam. Oben steht die Bildrate (Bilder pro Sekunde). */
import {cam} from '../client/view.js';
import {VIEW} from '../render.js';
export default {titel:'Grafik: drehen und zoomen',stand:'CCAA-2026-12-16',rolle:'bau',
 los(a){
  cam.z=.45;const t0=performance.now(),el=document.getElementById('szene'),txt=el.textContent;let n=0,t1=t0;
  const f=t=>{n++;if(t-t1>1000){el.textContent=`${txt} · ${Math.round(n*1000/(t-t1))} Bilder/s${a.C.gl?' · WebGL':' · ohne WebGL'}`;n=0;t1=t}
   if(t-t0<8000)VIEW.a+=.004;requestAnimationFrame(f)};
  requestAnimationFrame(f);
 }};
