/* Ewig Kölle – Client: Hauptschleife und Start. */
import {$,C,VIEW,fxStep} from './common.js';
import {BIRDS} from '../bird.js';
import {GFX} from '../gfx.js';
import {adaptRes,applySize,draw} from './view.js';
import {connect,showStart} from './screens.js';
import {edgePan} from './dnd.js';
import {flyStep} from './fly.js';
import {music} from '../music.js';
import {snd} from '../sfx.js';
import {ui} from './panel.js';
import {startSzene} from './szene.js';
import {view} from './sync.js';
import {weltBild} from './weltkarte.js';
/* ---------- Hauptschleife ---------- */
C.last=0;C.last0=0;C.uiT=0;
export function loop(t){
 const dt=Math.min(.1,(t-C.last)/1000||0);C.last=t;
 {const f=(t-C.last0)/1000;if(f>0&&f<.5)C.fps+=(1/f-C.fps)*.05}
 adaptRes((t-C.last0)/1000);C.last0=t;
 if(C.sizeDirty)applySize();
 C.R=view(dt);fxStep(dt);flyStep(dt);edgePan(dt);C.wOpen?weltBild():draw(); /* Weltkarte offen: die Stadt darunter muss nicht gezeichnet werden */
 if((C.uiT+=dt)>.25||!C.lastUI){C.uiT=0;ui()}
 requestAnimationFrame(loop);
}
applySize();
setTimeout(()=>{document.body.classList.toggle('fly',C.fly);$('flyBtn').textContent=C.fly?'🗺️':'🐦';$('birdBtn').textContent=(BIRDS[localStorage.ek_bird]||BIRDS.taubos).i});
$('compass').onclick=()=>{VIEW.a=0;VIEW.k=GFX.tilt};
export const r0=new URLSearchParams(location.search).get('r');
const sz=new URLSearchParams(location.search).get('szene');
if(sz)startSzene(sz);
else if(r0&&/^[A-Z0-9]{4,8}$/.test(r0)&&(C.name||sessionStorage.ek_up)){delete sessionStorage.ek_up;connect(r0)}else showStart();
requestAnimationFrame(loop);

addEventListener('pointerdown',()=>{snd.unlock();music.start()},{once:true,capture:true});
addEventListener('keydown',()=>{snd.unlock();music.start()},{once:true,capture:true});
