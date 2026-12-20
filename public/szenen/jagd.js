/* Jagd-Minigame: Jägerhütte tief im Wald, Rolle Jäger, ein Jagdgang mit festen Tieren (Hirsch, Reh, Auerochse, Wolf …) läuft schon.
   Die Szene stellt den Hirsch in die Mitte und hält den Finger: Zielfernrohr mit gespanntem Bogen. */
import {use,addB} from '../sim/state.js';
import {siteErr} from '../sim/data.js';
import {jagdStart,TK} from '../sim/jagdgang.js';
import {openJagd} from '../client/jagd.js';
let hut=0;
export default {titel:'Jagd: Pirsch am Waldrand',stand:'episode-1-ende',rolle:'jaeger',
 vorher(G){
  use(G);Object.assign(G.st,{wood:200});
  let best=null,bv=-1;for(let y=20;y<172;y+=3)for(let x=20;x<172;x+=3){if(siteErr(G.tt,G.tb,G.fl,'jaeger',x,y))continue;let f=0;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(G.tt[(y+j)*192+x+i]===2)f++;if(f>bv){bv=f;best=[x,y]}}
  const b=addB('jaeger',...best);b.wk=2;hut=b.id;
  const g=jagdStart(0,b),k=n=>TK.indexOf(n);
  g.a=[[k('hirsch'),.3,1,1,.8],[k('reh'),1.2,2,-1,.7],[k('hase'),2.5,2,1,.2],[k('ur'),4,0,-1,.5],[k('schwein'),6,1,1,.3],[k('wolf'),8,0,1,.6],[k('reh'),10,1,-1,.9],[k('baer'),13,0,-1,.4]];
  g.hp=g.a.map(x=>[1,1,2,2,3,1,3][x[0]]);
 },
 async los(a){
  /* Hirsch in die Bildmitte, dann halten (Zielfernrohr), kurz ruhig zielen und loslassen */
  openJagd(hut);await a.warte(1600);const J=a.C.jg;if(!J)return;
  const h=J.tiere.find(t=>t.k==='hirsch');if(h&&h.st!=='wait'){h.st='graze';h.t=6;h.neck=-1;h.X=(J.cam.x*(810-360))+180+20}
  const cv=document.querySelector('.jg-cv'),r=cv.getBoundingClientRect(),ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:r.left+x*r.width,clientY:r.top+y*r.height,pointerId:1}));
  ev('pointerdown',.5,.5);await a.warte(900);
 }};
