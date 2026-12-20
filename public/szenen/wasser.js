/* Wassernetz, Jagd, Seuche: Endstand Episode 1 in der CCAA. Eifelwasserleitung mit Leitung zu einem Brunnen (sauber),
   ein Brunnen ohne Anschluss (schlechtes Wasser, kranke Häuser daneben), Jägerhütte am Wald. Öffnet das Wassernetz zum Weiterziehen. */
import {use,addB} from '../sim/state.js';
import {siteErr} from '../sim/data.js';
export default {titel:'Wassernetz, Jagd, Seuche',stand:'episode-1-ende',rolle:'bau',
 vorher(G){
  use(G);G.era=1;Object.assign(G.st,{stone:2000,clay:400,wood:1500,glass:40,fell:6});
  const L=G.blds.find(b=>b.k==='lager'),ok=(k,x,y)=>!siteErr(G.tt,G.tb,G.fl,k,x,y);
  const near=(k,x0,y0,f=()=>true)=>{for(let r=2;r<60;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=x0+i,y=y0+j;if(ok(k,x,y)&&f(x,y))return addB(k,x,y)}};
  /* Wasserturm der Eifelwasserleitung, daran eine Leitung nach Osten bis zu einem neuen Brunnen */
  const free=(x,y,n)=>{for(let i=0;i<n;i++)if(!ok('leitung',x+i,y))return false;return true};
  const aq=near('aqua',L.x-8,L.y,(x,y)=>free(x+2,y,7));G.ms.aqua=1;
  for(let i=2;i<8;i++)addB('leitung',aq.x+i,aq.y);addB('well',aq.x+8,aq.y);
  near('thermen',aq.x,aq.y+4); /* noch ohne Anschluss: hier eine Leitung ziehen */
  /* Häuser an alten Brunnen ohne Anschluss: einige sind krank */
  let n=0;for(const b of G.blds)if(b.k==='hut'&&n<12&&Math.abs(b.x-L.x)+Math.abs(b.y-L.y)<14){b.sick=G.time+50;n++}
  near('jaeger',L.x-24,L.y,(x,y)=>{let f=0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(G.tt[(y+j)*192+x+i]===2)f++;return f>30});
  near('schneider',L.x+3,L.y+3);
 },
 async los(a){await a.warte(400);a.waehle('aqua');a.C.mode='leitung';a.C.lastUI=''}};
