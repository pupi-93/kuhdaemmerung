/* Ewig Kölle – Jagd: Tiere von oben. Sehen in einem Kegel nach vorn, hören Lärm. Unbemerkt getroffen = Volltreffer.
   Beute flieht, Wildschwein und Auerochse stürmen, Wölfe kreisen und springen, der Bär schlägt zu. Spawner hält die Zahl nach Tiefe. */
import {frei,schieb,tiefe} from './welt.js';
import {gegnerSchritt} from './gegner.js';
const GROSS={wilderer:5,raeuber:5,hase:4,reh:6,hirsch:7,schwein:6,wolf:6,baer:8,ur:9,weiss:7};
const TEMPO={hase:[14,105],reh:[12,90],hirsch:[12,84],schwein:[14,60],wolf:[18,80],baer:[10,34],ur:[9,40],weiss:[14,120]};
export const radius=a=>GROSS[a.k];
let nid=1;
export function neu(W,k,x,y,gold){
 const T=W.TIER[k];return{id:nid++,k,T,x,y,vx:0,vy:0,f:Math.random()<.5?1:-1,h:Math.random()*6.28,hp:T.hp,st:'idle',t:1+Math.random()*2,aw:0,gold:!!gold,flash:0,ph:Math.random()*6,pf:0,brennt:0,lauf:0,tot:0}
}
const ang=(a,b)=>{let d=b-a;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return d};
/* bemerkt das Tier den Jäger? Sichtkegel 60° nach vorn, 75 px; Hören nach Lärm des Jägers */
function wahrnehmen(W,a,dt){
 const P=W.P,dx=P.x-a.x,dy=P.y-a.y,dist=Math.hypot(dx,dy),sicht=Math.abs(ang(a.h,Math.atan2(dy,dx)))<1.05&&dist<92;
 let z=0;if(sicht)z+=(P.lauf>.6?2.2:P.lauf>0?1:.5)*(1-dist/105);if(dist<W.laerm)z+=2*(1-dist/W.laerm);
 a.aw=Math.max(0,Math.min(1.2,a.aw+(z>0?z*dt*2.1:-dt*.18)));return dist;
}
function laufe(a,vx,vy,dt){a.vx=vx;a.vy=vy;const o={x:a.x+vx*dt,y:a.y+vy*dt};schieb(o,2);a.x=o.x;a.y=o.y;const s=Math.hypot(vx,vy);a.lauf=s;a.ph+=s*dt*.35;if(Math.abs(vx)>2)a.f=vx>0?1:-1;if(s>1)a.h=Math.atan2(vy,vx)}
export function tiereSchritt(W,dt){
 const P=W.P;
 for(const a of W.tiere){
  if(a.flash>0)a.flash-=dt;
  if(a.tot){a.tot+=dt;continue}
  if(a.brennt>0){a.brennt-=dt;a.bt=(a.bt||0)+dt;if(a.bt>.8){a.bt=0;W.schaden(a,1,{feuer:1})}if(a.tot)continue}
  if(a.kbx){a.x+=a.kbx*dt*10;a.y+=a.kby*dt*10;a.kbx*=.8;a.kby*=.8;if(Math.abs(a.kbx)<.05)a.kbx=a.kby=0}
  if(a.T.mensch){gegnerSchritt(W,a,dt);continue}
  const dist=a.st==='weg'?999:wahrnehmen(W,a,dt),[sl,sf]=TEMPO[a.k],dx=P.x-a.x,dy=P.y-a.y,l=Math.hypot(dx,dy)||1;
  a.t-=dt;const T=a.T;
  if(a.aw>=1&&(a.st==='idle'||a.st==='geh'||a.st==='?')){
   if(T.gefahr){a.st=a.k==='wolf'?'kreis':'nah';a.t=1+Math.random();W.laut(a.k==='wolf'?'knurr':'roar',a);a.wink=Math.random()<.5?1:-1}
   else if(a.k==='schwein'){a.st='droh';a.t=.7;W.laut('knurr',a)}
   else{a.st='flieh';a.t=3}
  }
  else if(a.aw>.35&&(a.st==='idle'||a.st==='geh')){a.st='?';a.t=1.2;a.h=Math.atan2(dy,dx);a.f=dx>0?1:-1}
  switch(a.st){
   case 'idle':laufe(a,0,0,dt);if(a.t<0){a.st='geh';a.t=1+Math.random()*2.5;a.h=Math.random()*6.28}break;
   case '?':laufe(a,0,0,dt);if(a.t<0&&a.aw<1){a.st='idle';a.t=1}break;
   case 'geh':laufe(a,Math.cos(a.h)*sl,Math.sin(a.h)*sl,dt);if(a.t<0){a.st='idle';a.t=1+Math.random()*3}break;
   case 'flieh':{let h=Math.atan2(-dy,-dx);if(a.k==='hase')h+=Math.sin(W.zeit*9+a.id)*.9;laufe(a,Math.cos(h)*sf,Math.sin(h)*sf,dt);if(dist>220)a.st='weg';break}
   case 'droh':laufe(a,0,0,dt);a.f=dx>0?1:-1;a.zit=1;if(a.t<0){a.zit=0;a.st='sturm';a.t=a.k==='ur'?1.4:1.1;a.sx=dx/l;a.sy=dy/l;W.laut('sturm',a)}break;
   case 'sturm':{const v=a.k==='ur'?130:128;laufe(a,a.sx*v,a.sy*v,dt);if(dist<radius(a)+4){W.treffeJaeger(a,1);a.st='benommen';a.t=1}
    else if(frei(a.x+a.sx*4,a.y+a.sy*4,2)){a.st='benommen';a.t=1.4;W.staub(a.x,a.y,8);W.wackel(2)}else if(a.t<0){a.st='benommen';a.t=.6}break}
   case 'benommen':laufe(a,0,0,dt);if(a.t<0){a.st=a.T.wut?'droh':'flieh';a.t=.8}break;
   case 'kreis':{const h=Math.atan2(-dy,-dx)+a.wink*dt*3.6,tx=P.x+Math.cos(h)*42,ty=P.y+Math.sin(h)*42;laufe(a,(tx-a.x)*2.5,(ty-a.y)*2.5,dt);a.f=dx>0?1:-1;
    if(a.t<0){a.st='lauer';a.t=.38;W.laut('knurr',a)}break}
   case 'lauer':laufe(a,0,0,dt);a.f=dx>0?1:-1;a.zit=1;if(a.t<0){a.zit=0;a.st='sprung';a.t=.55;a.sx=dx/l;a.sy=dy/l}break;
   case 'sprung':laufe(a,a.sx*170,a.sy*170,dt);if(dist<radius(a)+3){W.treffeJaeger(a,1);a.st='rueck';a.t=.8}else if(a.t<0){a.st='rueck';a.t=.6}break;
   case 'rueck':laufe(a,-dx/l*50,-dy/l*50,dt);if(a.t<0){a.st='kreis';a.t=.8+Math.random()*.8}break;
   case 'nah':laufe(a,dx/l*sl*3.6,dy/l*sl*3.6,dt);if(dist<22){a.st='hol';a.t=.45;a.zit=1}break;
   case 'hol':laufe(a,0,0,dt);a.f=dx>0?1:-1;if(a.t<0){a.zit=0;W.staub(a.x+a.f*8,a.y,5);if(dist<26)W.treffeJaeger(a,a.k==='baer'?2:1);a.st='nah';a.t=.4}break;
  }
 }
 W.tiere=W.tiere.filter(a=>{const d=Math.hypot(a.x-P.x,a.y-P.y);return!(a.st==='weg'&&d>200)&&d<320&&!(a.tot>7)});
}
/* getroffen: Beute flieht, wütende Tiere stürmen */
export function aufgeschreckt(a){if(a.T.mensch)return;if(a.T.gefahr){if(a.st==='idle'||a.st==='geh'||a.st==='?'){a.st=a.k==='wolf'?'kreis':'nah';a.t=.6;a.wink=1}}
 else if(a.T.wut){if(a.st!=='sturm'){a.st='droh';a.t=.5}}else{a.st='flieh'}a.aw=1.2}
/* Spawner: genug Tiere rund um den Jäger, außerhalb des Bildes, nach Tiefe und Revierbestand */
export function spawner(W,dt){
 W.spT=(W.spT||0)-dt;if(W.spT>0)return;W.spT=.7;
 const d=tiefe(W.P.y),lebend=W.tiere.filter(a=>!a.tot&&a.st!=='weg').length,soll=3+Math.min(6,d)+(W.P.y<-60?1:0);
 if(lebend>=soll)return;
 const rest=W.bestand-W.genutzt,gw=k=>W.TIER[k].w*(W.TIER[k].gefahr?1.3+d*.35:1);
 const ok=W.TK.filter(k=>{const T=W.TIER[k];return T.w>0&&T.d<=d&&(T.stock===0||T.stock<=rest)});if(!ok.length)return;
 let r=Math.random()*ok.reduce((n,k)=>n+gw(k),0),k=ok[0];for(const x of ok){r-=gw(x);if(r<=0){k=x;break}}
 if(d>=5&&!W.weissDa&&Math.random()<.05&&rest>=2){k='weiss';W.weissDa=1;W.meld('✨ Ein weißer Hirsch ist im Wald!','#fff');W.laut('horn')}
 for(let n=0;n<10;n++){
  const a=Math.random()*6.28,R=150+Math.random()*50,x=W.P.x+Math.cos(a)*R*.6,y=W.P.y+Math.sin(a)*R-30;
  if(frei(x,y,4)||(y>-30&&Math.abs(x)<70))continue;
  const anz=k==='wolf'?(d>=3?3:2)+(d>=5?1:0):1;
  for(let i=0;i<anz;i++)W.tiere.push(neu(W,k,x+i*9,y+i*5,!W.TIER[k].gefahr&&k!=='weiss'&&Math.random()<.045));
  if(rest<1.5&&!W.leerGemeldet){W.leerGemeldet=1;W.meld('Das Revier ist fast leergejagt','#e0b080')}
  return;
 }
}
