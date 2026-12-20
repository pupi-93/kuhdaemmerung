/* Brand: eine dichte Domus brennt, Funken springen auf die Nachbarn. Brunnen und besetzte Wachposten löschen. */
import {use,delB} from '../sim/state.js';
import {startFire} from '../sim/events.js';
const weiter=async()=>{for(let i=0;i<30;i++){const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Weiter');if(b){b.click();return}await new Promise(r=>setTimeout(r,150))}};
export default {titel:'Brand in der Colonia',stand:'CCAA-2026-12-16',rolle:'bau',
 vorher(G){use(G);G.era=1;G.e2={bat:-1,fr:0,fire:G.time+99999};
  const c=G.blds.find(b=>b.k==='hut');for(const b of G.blds)if(b.k==='hut'&&Math.hypot(b.x-c.x,b.y-c.y)<=5)b.lv=3; /* Domus-Block */
  for(const b of G.blds.filter(b=>(b.k==='well'||b.k==='watch')&&Math.hypot(b.x-c.x,b.y-c.y)<14))delB(b); /* ohne Brunnen und Wachposten */
  startFire()},
 async los(a){await weiter();await a.warte(1500);const b=a.C.S&&[...a.C.BL.values()].find(b=>b.k==='hut'&&b.hp<b.max);if(b)a.focus(b.x,b.y)}};
