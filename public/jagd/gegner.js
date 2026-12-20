/* Ewig Kölle – Jagd: Gegner. Wilderer schießen aus der Distanz zurück (rote Linie warnt), Räuber kommen mit der Keule.
   Sie laufen über die Tier-Liste (Pfeile treffen sie gleich), geben kein Wild, aber Pfeile und Ruhm. Eigene Pfeile fliegen in W.feind. */
import {frei,schieb,tiefe} from './welt.js';
import {neu} from './tiere.js';
export const GEGNER={
 wilderer:{n:'Wilderer',i:'🏹',hp:2,wild:0,fell:0,stock:0,w:0,d:1,gefahr:1,mensch:1,beute:3},
 raeuber:{n:'Räuber',i:'🪓',hp:3,wild:0,fell:0,stock:0,w:0,d:2,gefahr:1,mensch:1,beute:2}
};
const laufe=(a,vx,vy,dt)=>{const o={x:a.x+vx*dt,y:a.y+vy*dt};schieb(o,3);a.x=o.x;a.y=o.y;const s=Math.hypot(vx,vy);a.lauf=s;a.ph+=s*dt*.3;if(Math.abs(vx)>2)a.f=vx>0?1:-1};
/* ein Schritt für einen Gegner (aus tiereSchritt) */
export function gegnerSchritt(W,a,dt){
 const P=W.P,dx=P.x-a.x,dy=P.y-a.y,l=Math.hypot(dx,dy)||1;a.t-=dt;a.aw=1.2;
 if(a.k==='wilderer'){
  if(a.st==='ziel'){laufe(a,0,0,dt);a.f=dx>0?1:-1;a.zx=P.x;a.zy=P.y-6;if(a.t<0){const an=Math.atan2(P.y-6-(a.y-8)+P.vy*.4,P.x-a.x+P.vx*.4);
   W.feind.push({x:a.x,y:a.y-8,vx:Math.cos(an)*150,vy:Math.sin(an)*150,a:an,w:0});W.laut('schuss');a.st='geh';a.t=1.6+Math.random()*1.2}return}
  /* Abstand 60–95 halten, seitlich laufen */
  const soll=l<60?-1:l>95?1:0,qx=-dy/l*(a.wink||1),qy=dx/l*(a.wink||1);laufe(a,(dx/l*soll*30+qx*18),(dy/l*soll*30+qy*18),dt);
  if(Math.random()<dt*.4)a.wink=-(a.wink||1);
  if(a.t<0&&l<130){a.st='ziel';a.t=.75;a.zx=P.x;a.zy=P.y-6}
 }else{
  if(a.st==='hol'){laufe(a,0,0,dt);a.kopf=0;if(a.t<0){a.kopf=1;W.staub(a.x+a.f*7,a.y,4);if(l<20)W.treffeJaeger(a,1);a.st='geh';a.t=.7}return}
  a.kopf=0;if(a.t>0&&a.st==='geh'){laufe(a,0,0,dt);return}
  laufe(a,dx/l*44,dy/l*44,dt);if(l<17){a.st='hol';a.t=.5;a.f=dx>0?1:-1}
 }
}
/* Pfeile der Wilderer: treffen den Jäger, sonst liegen sie zum Aufsammeln */
export function feindSchritt(W,dt){
 const P=W.P;W.feind=W.feind.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.w+=150*dt;
  if(Math.hypot(p.x-P.x,p.y-(P.y-6))<6){W.treffeJaeger({x:p.x-p.vx,y:p.y-p.vy},1);return false}
  if(frei(p.x,p.y+8,0)||p.w>170){W.boden.push({x:p.x,y:p.y+8,a:p.a,t:0,fund:1});return false}return true});
}
/* Gegner tauchen ab Tiefe 1 auf, mehr je tiefer */
export function gegnerSpawn(W,dt){
 W.gT=(W.gT??6)-dt;if(W.gT>0)return;const d=tiefe(W.P.y);W.gT=Math.max(5,12-d*1.3);if(d<1)return;
 const n=W.tiere.filter(a=>a.T.mensch&&!a.tot).length;if(n>=1+(d>>1))return;
 const k=d>=2&&Math.random()<.45?'raeuber':'wilderer';
 for(let i=0;i<10;i++){const an=Math.random()*6.28,x=W.P.x+Math.cos(an)*120,y=W.P.y+Math.sin(an)*170-40;if(frei(x,y,4))continue;
  const a=neu(W,k,x,y);a.st='geh';a.t=1.5;W.tiere.push(a);if(!W.gegnerGesehen){W.gegnerGesehen=1;W.meld(k==='wilderer'?'⚠️ Wilderer! Sie schießen zurück.':'⚠️ Räuber im Wald!','#ff9070')}return}
}
