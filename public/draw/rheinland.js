/* Ewig Kölle – Weltkarte: Geografie des Rheinlands (Flüsse, Wälder, Berge, Straßen) und ihre Zeichnung von oben.
   Koordinaten wie ORTE in sim/welt-data.js: Gitter 100×100, Norden oben, 1 Feld ≈ 2,5 km. Flüsse nach den echten Koordinaten, der Rhein
   neben den Orten ein Stück nach Osten gerückt, damit sie erkennbar am linken Ufer liegen. Ohne DOM beim Laden (Tests). */
import {ORTE,WELT,hs} from '../sim.js';

/* so viele Felder Landschaft gibt es noch südlich der Karte (sichtbar, wenn ein Info-Blatt offen ist) */
export const RAND_S=38;
export const RHEIN=[[101,87],[90,92],[77,92.5],[72.5,87],[69.3,81.5],[69.9,76],[67.4,72.2],[63.8,70.2],[61.2,67.8],[59.8,64.8],[57.4,61.6],[56,58.6],[54,55.5],[52.4,52.6],[51.9,50],[51.9,47.4],[50.4,44.8],[48,43.2],[47.2,41],[44.6,39.6],[45,36.4],[44,34.6],[44,32],[43.4,28.5],[43,24],[41.4,20.5],[39.4,18.2],[37.6,15.8],[33.6,13],[29.6,10.6],[24.5,8.4],[20.5,4.6],[12,3.6],[-1,3]];
/* b = Breite in Feldern, n = Name mit Platz und Drehung */
export const FLUESSE=[
 {n:'Waal',b:.9,p:[[24.5,8.4],[19.5,8.2],[12,9.5],[-1,11]]},
 {n:'Mosel',b:.75,p:[[69.7,76.8],[66.6,78],[63,81.5],[60.5,84],[57,86.5],[55.5,90.5],[52,94],[48,101],[42,108],[38,118],[30,126],[27,141]],t:[59.4,87.6,-.75]},
 {n:'Lahn',b:.4,p:[[69.6,78.3],[73,77.5],[77,76.2],[82,74.8],[88,70],[93,68],[101,64]],t:[81,73.4,-.3]},
 {n:'Ahr',b:.3,p:[[60.6,66.6],[57,68.2],[53,68.6],[49.5,71.2],[46,72]],t:[52,70.6,0]},
 {n:'Sieg',b:.4,p:[[55.7,57.8],[58.5,55.2],[63,57.2],[67,56.4],[73,57],[79,53.2],[85,51]],t:[69.5,55.3,0]},
 {n:'Wupper',b:.3,p:[[51.2,45.8],[53.6,43.6],[54.4,38.6],[58,35.8],[63,36.8],[68,38.6]],t:[61.5,35,.1]},
 {n:'Ruhr',b:.4,p:[[43.5,27.6],[48.5,27.6],[53,29.6],[58,28.4],[64,30.2],[72,29.6],[80,29],[88,31]],t:[66,28.8,0]},
 {n:'Lippe',b:.4,p:[[39.9,18.6],[45,15.8],[50,15.4],[56,14.6],[63,16],[72,16.6],[84,15],[101,13]],t:[60,13.9,.1]},
 {n:'Erft',b:.3,p:[[44.7,39.3],[42.8,40.6],[39.5,43.2],[40.5,47],[43,51.4],[43.4,56],[44.6,61.6],[43,66]],t:[41,45,1.2]},
 {n:'Rur',b:.35,p:[[22.5,38.9],[27,43.4],[31.6,48.4],[34.4,52],[36.4,56.4],[34,61.4],[30,67.4]],t:[28,42.5,.85]},
 {n:'Maas',b:.7,p:[[-1,69],[6,65.5],[11.5,62],[14,54],[16.5,48],[22.5,38.9],[25.4,34],[27.9,30.6],[24.8,24],[21.5,17],[18.5,14.4],[9,15.4],[-1,17]],t:[26,20,1.2]}
];
/* Straßen: bei den Ubiern Pfade, ab der Colonia gepflastert */
export const STRASSEN=[['xanten','gellep','neuss','koeln','bonn','remagen','andernach','koblenz'],['koeln','juelich'],['koeln','zuelpich']];
/* Gegenden: Mitte, Halbmesser, Wald 0–1, Berge 0–1, Name */
const GEGEND=[[42,83,27,17,.8,.8,'Eifel'],[23,72,10,12,.85,.5,'Hohes Venn'],[45.6,55,1.9,8,.8,.15],[50,63,4,3.4,.7,.1],[59.8,61.6,2,1.8,.6,1],[70,45,16,15,.8,.5,'Bergisches Land'],[86,40,16,16,.9,.9,'Sauerland'],
 [80,64,16,9,.75,.6,'Westerwald'],[62,100,24,10,.85,.7,'Hunsrück'],[50,124,60,18,.6,.45],[92,82,12,8,.8,.6,'Taunus'],[33,16,2.6,2,.7,0],[62,22,20,7,.4,0],[29,27,3,9,.4,0]];
const NAMEN=[...GEGEND.filter(q=>q[6]).map(q=>[q[6],q[0],q[1]]),['Niederrhein',30,36]];

/* ---------- Rechnen ---------- */
const dSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
export const abstand=(p,x,y)=>{let d=1e9;for(let i=1;i<p.length;i++)d=Math.min(d,dSeg(x,y,p[i-1],p[i]));return d};
/* rechts des Rheins = freies Germanien */
const RECHTS=[...RHEIN,[-1,-1],[101,-1]];
export function rechts(x,y){let r=false;for(let i=0,j=RECHTS.length-1;i<RECHTS.length;j=i++){const [a,b]=RECHTS[i],[c,d]=RECHTS[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r}
const rausch=(x,y,n)=>{const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(i,j)=>hs(ix+i,iy+j,n);return(h(0,0)*(1-s)+h(1,0)*s)*(1-t)+(h(0,1)*(1-s)+h(1,1)*s)*t};
/* Landschaft einmal ausrechnen: Bäume, Hügel, Äcker, sortiert von Norden nach Süden */
let LAND=null;
export function land(){
 if(LAND)return LAND;
 const o=[],orte=Object.values(ORTE);
 for(let y=0;y<WELT+RAND_S;y++)for(let x=0;x<WELT;x++){
  const cx=x+.5,cy=y+.5,n=rausch(x/6,y/6,3);let w=rechts(cx,cy)?.24:.06,b=0;
  for(const [gx,gy,rx,ry,gw,gb] of GEGEND){const d=Math.hypot((cx-gx)/rx,(cy-gy)/ry);if(d<1){const f=Math.min(1,(1-d)*2.5);w=Math.max(w,gw*f);b=Math.max(b,gb*f)}}
  w*=.55+.9*n;
  const ort=Math.min(...orte.map(p=>Math.hypot(p.x-cx,p.y-cy)));if(ort<2.6)continue;
  let fl=abstand(RHEIN,cx,cy)-.75;for(const f of FLUESSE)fl=Math.min(fl,abstand(f.p,cx,cy)-f.b/2);if(fl<.8)continue;
  if(hs(x,y,21)<b*.3){o.push({a:'berg',x:cx,y:cy+.4,s:.8+.6*hs(x,y,22)*(.5+b),v:hs(x,y,23)});continue}
  for(let i=0;i<3;i++)if(hs(x,y,30+i)<w*.62)o.push({a:hs(x,y,40+i)<.35+b*.4?'nadel':'laub',x:x+hs(x,y,50+i),y:y+hs(x,y,60+i),s:.75+.5*hs(x,y,70+i)});
  if(ort<5.5&&!rechts(cx,cy)&&hs(x,y,80)<.4)o.push({a:'acker',x,y,v:hs(x,y,81)});
 }
 return LAND=o.sort((p,q)=>(p.a==='acker'?0:p.y)-(q.a==='acker'?0:q.y));
}

/* ---------- Zeichnen ----------
   g: 2D-Kontext in CSS-Pixeln. V={k,x,y,w,h}: k Pixel je Feld, x|y = Feld in der Bildmitte. pal: Farben der Jahreszeit {gras,laub,nadel,schnee} */
export const nachBild=(V,x,y)=>[(x-V.x)*V.k+V.w/2,(y-V.y)*V.k+V.h/2];
export const nachFeld=(V,px,py)=>[(px-V.w/2)/V.k+V.x,(py-V.h/2)/V.k+V.y];
function zug(g,V,p){ /* weiche Linie durch die Punkte */
 const q=p.map(([x,y])=>nachBild(V,x,y));g.beginPath();g.moveTo(...q[0]);
 for(let i=1;i<q.length-1;i++)g.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);
 g.lineTo(...q.at(-1));
}
export function malLand(g,V,{pal,era=0}){
 const k=V.k,x0=V.x-V.w/2/k-2,x1=V.x+V.w/2/k+2,y0=V.y-V.h/2/k-2,y1=V.y+V.h/2/k+2,sicht=o=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1+1;
 g.lineCap=g.lineJoin='round';
 g.fillStyle=pal.gras;g.fillRect(0,0,V.w,V.h);
 /* leichte Flecken wie auf der Stadtkarte */
 for(let y=Math.max(0,y0|0);y<Math.min(WELT+RAND_S,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(WELT,x1);x++){const h=hs(x,y,5);if(h>.62)continue;const [a,b]=nachBild(V,x,y);g.fillStyle=h<.3?'#0000000a':'#ffffff0c';g.fillRect(a,b,k+.5,k+.5)}
 /* freies Germanien: etwas dunkler */
 g.beginPath();RECHTS.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](...nachBild(V,x,y)));g.closePath();g.fillStyle='#0a30182c';g.fill();
 const L=land().filter(sicht);
 for(const o of L)if(o.a==='acker'){const [a,b]=nachBild(V,o.x,o.y);g.fillStyle=pal.schnee?'#d8d4c4':o.v<.5?'#e0c35a':'#b8954e';g.globalAlpha=.75;g.fillRect(a+k*.08,b+k*.12,k*.84,k*.76);g.globalAlpha=.25;g.fillStyle='#5a3a12';for(let i=0;i<3;i++)g.fillRect(a+k*.08,b+k*(.26+i*.22),k*.84,Math.max(.6,k*.05));g.globalAlpha=1}
 /* Straßen unter den Flüssen */
 for(const s of STRASSEN){zug(g,V,s.map(o=>[ORTE[o].x,ORTE[o].y]));
  if(era){g.strokeStyle='#5a5446aa';g.lineWidth=k*.3+1;g.stroke();g.strokeStyle='#cfc6ae';g.lineWidth=k*.2+.4;g.stroke()}
  else{g.strokeStyle='#a87a48';g.lineWidth=k*.14+.6;g.setLineDash([k*.5,k*.45]);g.stroke();g.setLineDash([])}}
 /* Flüsse: Uferstreifen, Wasser, Glanz */
 const alle=[...FLUESSE,{b:1.5,p:RHEIN}];
 for(const [c,f] of [['#cfe08a',1.35],['#1f6fb0',1.08],['#3489cf',.9]]){g.strokeStyle=pal.schnee&&f>1.3?'#f4fafc':c;for(const r of alle){zug(g,V,r.p);g.lineWidth=Math.max(1,r.b*k*f);g.stroke()}}
 g.strokeStyle='#ffffff40';g.lineWidth=Math.max(.6,k*.07);g.setLineDash([k*.5,k*1.7]);zug(g,V,RHEIN);g.stroke();g.setLineDash([]);
 /* Bäume und Berge; weit weg reicht jeder zweite Baum */
 const weit=k<8;
 L.forEach((o,i)=>{if(o.a==='acker'||weit&&o.a!=='berg'&&i&1)return;const [x,y]=nachBild(V,o.x,o.y),r=k*.5*o.s*(weit?1.25:1);
  if(o.a==='berg'){const w=k*1.05*o.s,h=k*1.1*o.s;g.fillStyle='#0002';g.beginPath();g.ellipse(x+w*.15,y,w*1.05,h*.22,0,0,7);g.fill();
   g.fillStyle=pal.schnee?'#b4bfbc':o.v<.5?'#7f9a56':'#8c9a66';g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.35,y-h*1.25,x,y-h);g.quadraticCurveTo(x+w*.5,y-h*.85,x+w,y);g.closePath();g.fill();
   g.fillStyle='#0000002e';g.beginPath();g.moveTo(x,y-h);g.quadraticCurveTo(x+w*.5,y-h*.85,x+w,y);g.lineTo(x+w*.1,y);g.quadraticCurveTo(x+w*.3,y-h*.5,x,y-h);g.fill();
   if(pal.schnee){g.fillStyle='#fff';g.beginPath();g.moveTo(x-w*.3,y-h*.86);g.quadraticCurveTo(x,y-h*1.15,x+w*.3,y-h*.86);g.quadraticCurveTo(x,y-h*.6,x-w*.3,y-h*.86);g.fill()}
   return}
  g.fillStyle='#0003';g.beginPath();g.ellipse(x+r*.25,y,r*.8,r*.3,0,0,7);g.fill();
  if(o.a==='nadel'){g.fillStyle=pal.nadel;g.beginPath();g.moveTo(x-r*.7,y);g.lineTo(x,y-r*2.1);g.lineTo(x+r*.7,y);g.fill();g.fillStyle='#0002';g.beginPath();g.moveTo(x,y-r*2.1);g.lineTo(x+r*.7,y);g.lineTo(x,y);g.fill()}
  else{g.fillStyle='#7a5230';g.fillRect(x-r*.12,y-r*.6,r*.24,r*.6);g.fillStyle=pal.nadel;g.beginPath();g.arc(x,y-r*1.05,r*.82,0,7);g.fill();g.fillStyle=pal.laub;g.beginPath();g.arc(x-r*.12,y-r*1.18,r*.62,0,7);g.fill()}
 });
}
/* Namen von Flüssen und Gegenden, dezent */
export function malNamen(g,V){
 const k=V.k,s=(t,x,y,px,a,f)=>{const [X,Y]=nachBild(V,x,y);if(X<-90||Y<-20||X>V.w+90||Y>V.h+20)return;g.save();g.translate(X,Y);g.rotate(a);g.font=`italic 600 ${px}px system-ui`;g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#0003';g.strokeText(t,0,0);g.fillStyle=f;g.fillText(t,0,0);g.restore()};
 for(const [n,x,y] of NAMEN)s(n,x,y,Math.max(11,Math.min(20,k*1.15)),0,'#ffffffb0');
 if(k>=9)for(const f of FLUESSE)if(f.t)s(f.n,f.t[0],f.t[1],Math.max(9,Math.min(14,k*.75)),f.t[2],'#d6ecff');
 s('Rhein',47,26,Math.max(10,Math.min(16,k)),1.45,'#d6ecff');s('Rhein',63.8,67.4,Math.max(10,Math.min(16,k)),.75,'#d6ecff');
}
/* Gitter: Linie alle 10 Felder, Zahlen am Rand (links y, oben x) */
export function malGitter(g,V){
 g.strokeStyle='#ffffff2e';g.lineWidth=1;g.beginPath();
 for(let i=0;i<=WELT;i+=10){const [x,y]=nachBild(V,i,i);g.moveTo(x,0);g.lineTo(x,V.h);g.moveTo(0,y);g.lineTo(V.w,y)}g.stroke();
 g.font='700 10px system-ui';g.textAlign='center';g.textBaseline='middle';
 const z=(t,x,y)=>{g.fillStyle='#0008';g.fillRect(x-11,y-7,22,14);g.fillStyle='#ffe9a8';g.fillText(t,x,y)};
 for(let i=0;i<=WELT;i+=10){const [x,y]=nachBild(V,i,i);if(x>30&&x<V.w-8)z(i,x,V.oben+7);if(y>V.oben+22&&y<V.h-60)z(i,11,y)}
 g.textBaseline='alphabetic';
}
