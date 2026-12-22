/* Baustil je Epoche: alle Betriebe und Stadtgebäude nebeneinander. Oben auf das Schild tippen wechselt Ubier ↔ Colonia. */
import {use,addB} from '../sim/state.js';
import {BUILD,GRASS,ROAD,H,W,id} from '../sim/data.js';
import {cam} from '../client/view.js';
const ALLE=[['market','lager','harbor','altar'],['brauhaus','farm','pferdestall','well','watch'],['tavern','fisher','wood','bakery','clay','potter'],['quarry','stall','wagner','jaeger','schneider']];
const X=W/2-6,Y=H/2-6;let K;
export default {titel:'Baustil je Epoche',rolle:'bau',
 vorher(G){
  use(G);G.era=1;K=G;for(const b of G.blds)for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)G.tb[id(b.x+i,b.y+j)]=0;G.blds.length=0;
  for(let y=Y-4;y<Y+18;y++)for(let x=X-4;x<X+18;x++)G.tt[id(x,y)]=GRASS;
  let y=Y;for(const r of ALLE){let x=X;for(const k of r){addB(k,x,y);x+=BUILD[k].s+1}for(let i=X-1;i<X+13;i++)G.tt[id(i,y+2)]=ROAD;y+=3}
  for(let i=0;i<13;i++){const h=addB('hut',X+i,y);if(h){h.lv=2;h.res=8}}
  for(const g in G.st)G.st[g]=200;
  G.ms.altar=G.ms.harbor=1; /* sonst springt die Geschichte auf */
 },
 async los(a){await a.warte(300);a.focus(X+5.5,Y+5.5);cam.z=.55;
  const el=document.getElementById('szene'),um=()=>{el.textContent=`🎬 ${K.era?'Epoche 2: Colonia':'Epoche 1: Ubier'} · hier tippen zum Wechseln`};
  el.style.pointerEvents='auto';el.style.cursor='pointer';el.onclick=()=>{K.era=K.era?0:1;um()};um()}};
