/* Jägerhütte in der Stadt: Trophäen an der Front (Geweih, Hörner, Felle) und ein Wolfsrudel umkreist sie, weil das Revier leer ist.
   Mit #huette öffnet die Szene danach die Hütte: Trophäenwand, Rudel-Warnung, Ausrüstung. */
import {use,addB} from '../sim/state.js';
import {siteErr} from '../sim/data.js';
import {openJagd} from '../client/jagd.js';
import {cam} from '../client/view.js';
let hut=0,pos=[0,0];
export default {titel:'Jägerhütte: Trophäen und Wolfsrudel',stand:'episode-1-ende',rolle:'jaeger',
 vorher(G){
  use(G);Object.assign(G.st,{wood:200,fell:9});
  let best=null,bv=-1;for(let y=20;y<172;y+=3)for(let x=20;x<172;x+=3){if(siteErr(G.tt,G.tb,G.fl,'jaeger',x,y))continue;let f=0;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(G.tt[(y+j)*192+x+i]===2)f++;if(f>bv){bv=f;best=[x,y]}}
  const b=addB('jaeger',...best);b.wk=2;hut=b.id;pos=best;
  G.jtro={[b.id]:{hirsch:3,ur:1,baer:1,gold:1,wolf:2}};G.wolf={b:b.id,n:3,t:G.time,nb:G.time+12};G.wolfT=G.time+600;
  G.jrek={serie:[9,0],beute:[48,0],tiefe:[4,0]};
 },
 async los(a){cam.z=3.2;a.focus(pos[0]+.5,pos[1]+.5);await a.warte(2500);if(location.hash==='#huette'){openJagd(hut);await a.warte(600)}}};
