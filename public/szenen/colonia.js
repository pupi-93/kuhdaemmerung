/* Epoche 2 (CCAA): Endstand Episode 1, Neubauten der Colonia neben dem Speicher, einige Häuser als Domus und Insula. */
import {use,addB} from '../sim/state.js';
import {siteErr,SITES} from '../sim/data.js';
const NEU=['praet','kapitol','thermen','aqua','nordtor','glass','weinhandel','oelhandel'];
export default {titel:'Colonia: Domus, Insula, Meilensteine',stand:'episode-1-ende',rolle:'bau',
 vorher(G){
  use(G);Object.assign(G.ms,{aqua:1,praet:1,kapitol:1});Object.assign(G.st,{wine:200,oil:200,glass:100,stone:3000,roman:100,pottery:200});
  const L=G.blds.find(b=>b.k==='lager');
  for(const k of NEU){const st=SITES[k];if(st){addB(k,st.x,st.y);continue}let ok=0;for(let r=3;r<40&&!ok;r++)for(let j=-r;j<=r&&!ok;j++)for(let i=-r;i<=r&&!ok;i++){const x=L.x+i,y=L.y+j;if(!siteErr(G.tt,G.tb,G.fl,k,x,y)){addB(k,x,y);ok=1}}}
  G.blds.filter(b=>b.k==='hut').forEach((b,i)=>{b.lv=i%3?4:3;b.res=i%3?90:36});
 },
 async los(a){await a.warte(300);a.waehle('praet')}};
