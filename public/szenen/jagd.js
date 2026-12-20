/* Jagd-Minigame: Jägerhütte tief im Wald, Rolle Jäger, ein Jagdgang läuft schon (Action-Jagd von oben).
   Die Szene stellt einen Hirsch vor den Jäger, ein goldenes Reh daneben, einen zielenden Wilderer und hält den rechten Stick im goldenen Fenster. */
import {use,addB} from '../sim/state.js';
import {siteErr} from '../sim/data.js';
import {jagdStart} from '../sim/jagdgang.js';
import {openJagd} from '../client/jagd.js';
import {neu} from '../jagd/tiere.js';
let hut=0;
export default {titel:'Jagd: Action-Jagd im Wald',stand:'episode-1-ende',rolle:'jaeger',
 vorher(G){
  use(G);Object.assign(G.st,{wood:200,fell:12});
  let best=null,bv=-1;for(let y=20;y<172;y+=3)for(let x=20;x<172;x+=3){if(siteErr(G.tt,G.tb,G.fl,'jaeger',x,y))continue;let f=0;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(G.tt[(y+j)*192+x+i]===2)f++;if(f>bv){bv=f;best=[x,y]}}
  const b=addB('jaeger',...best);b.wk=2;hut=b.id;jagdStart(0,b);
 },
 async los(a){
  openJagd(hut);await a.warte(1200);const J=a.C.jg;if(!J)return;const W=J.W,P=W.P;
  P.y=-300;P.x=0;W.cam.x=P.x-W.Wd/2;W.cam.y=P.y-W.Hd*.6;W.tiere=[];W.spT=99;
  const h=neu(W,'hirsch',P.x+10,P.y-46),r=neu(W,'reh',P.x-30,P.y-30,1),w=neu(W,'wolf',P.x+130,P.y-20),wi=neu(W,'wilderer',P.x+50,P.y-80);wi.st='ziel';wi.t=99;
  h.h=-Math.PI/2;r.h=Math.PI;w.aw=1.1;w.st='kreis';w.t=99;W.tiere.push(h,r,w,wi);
  W.combo=6;W.comboT=4.5;W.best=6;W.wild=23;W.fell=2;W.lvl=3;W.xp=12;W.upg.brand=1;
  W.loot.push({k:'fleisch',v:2,x:P.x-14,y:P.y-20,z:8,vz:0,vx:0,vy:0,t:.2},{k:'fell',v:1,x:P.x-22,y:P.y-26,z:4,vz:0,vx:0,vy:0,t:.2});
  W.boden.push({x:P.x+20,y:P.y+14,a:-.4,t:0});
  await a.warte(400);W.pop(r.x,r.y-12,'VOLLTREFFER!','#ffd030',1.4);
  /* Bogen im goldenen Fenster halten (fürs Bild) */
  /* bis zur ersten echten Berührung */
  const iv=setInterval(()=>{if(a.C.jg&&!a.C.jBot){P.zug=.8;P.ziel=h;h.st='idle';h.t=9;wi.t=9;Object.assign(W.B,{on:1,id:99,ox:300,oy:560,x:296,y:600,l:40})}},20);
  addEventListener('pointerdown',()=>{clearInterval(iv);if(W.B.id===99)Object.assign(W.B,{on:0,id:-1});P.zug=0},{capture:true,once:true});
 }};
