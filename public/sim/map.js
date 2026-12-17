/* Ewig Kölle – Karte: Köln um 38 v. Chr. (Rhein, Insel, Furten, Duffesbach, Wälder, Lehm, Tuff). */
import {AUE,BACH,CLAY,FORD,FOREST,GRASS,H,STONE,W,WATER,hs,id,inb} from './data.js';

/* ---------- Karte: Köln um 38 v. Chr. (Norden oben, Rhein im Osten) ----------
   Seit Episode 2 ist die Karte 192×192. Das Köln von Episode 1 (96×96) liegt unverändert in der Mitte (OFF Felder Rand);
   alle Formeln rechnen in alten Koordinaten (lx,ly = x-OFF,y-OFF), damit die Mitte Feld für Feld gleich bleibt. */
export const OFF=48,OLD=96;
const R0=y=>62+y*.08+2.5*Math.sin(y/13);
export const riverX=y=>OFF+R0(y-OFF);
export const ISLE=[34+OFF,54+OFF]; /* Rheininsel vor der Siedlung (y-Bereich) */
export const FORDS=[12+OFF,84+OFF];
const inOld=(lx,ly)=>lx>=0&&ly>=0&&lx<OLD&&ly<OLD;
/* weiches Rauschen für Wälder im neuen Umland */
function vn(x,y){const ix=Math.floor(x),iy=Math.floor(y),tx=x-ix,ty=y-iy,u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
 const a=hs(ix,iy,61),b=hs(ix+1,iy,61),c=hs(ix,iy+1,61),d=hs(ix+1,iy+1,61);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export function genMap(){
 const tt=new Array(W*H).fill(GRASS),ta=new Array(W*H).fill(0);
 const set=(x,y,t,a=0)=>{if(inb(x,y)){tt[id(x,y)]=t;ta[id(x,y)]=a}};
 for(let y=0;y<H;y++){
  const ly=y-OFF,cx=riverX(y),isle=ly>=34&&ly<=54;
  const west=Math.round(cx-4-(isle?3:0)),east=Math.round(cx+4);
  /* Aue: breit im Norden und Süden, schmal vor der Terrasse der Siedlung */
  const terrace=ly>=28&&ly<=64,aw=terrace?1:Math.min(12,Math.round(5+3*Math.sin(ly/9)+(ly<28?(28-ly)*.12:(ly-64)*.1)));
  for(let x=0;x<W;x++){
   if(x>=west&&x<=east)set(x,y,WATER);
   else if(x<west&&x>=west-aw)set(x,y,AUE);
   else if(x>east&&x<=east+4+Math.round(2*hs(0,ly,3)))set(x,y,AUE);
  }
  if(isle)for(let x=west+2;x<=west+4;x++)if(!(ly===34||ly===54)||x===west+3)set(x,y,AUE);
  if([12,84].includes(ly)||[12,84].includes(ly-1))for(let x=west;x<=east;x++)set(x,y,FORD);
 }
 /* Duffesbach: kommt von Westen und mündet südlich der Siedlung in den Rhein */
 let py=null;
 for(let x=0;x<W;x++){
  const lx=x-OFF,y=OFF+Math.round(70-lx*.13+1.5*Math.sin(lx/7));
  if(tt[id(x,y)]===WATER)break;
  if(py!==null&&lx!==0)for(let j=Math.min(py,y);j<=Math.max(py,y);j++)if(tt[id(x,j)]!==WATER)set(x,j,BACH);
  set(x,y,BACH);py=y;
 }
 const blob=(cx,cy,r,t,a,only=[GRASS,AUE])=>{cx+=OFF;cy+=OFF;for(let y=cy-r-1;y<=cy+r+1;y++)for(let x=cx-r-1;x<=cx+r+1;x++)if(inb(x,y)&&only.includes(tt[id(x,y)])&&Math.hypot(x-cx,y-cy)<=r+(hs(x-OFF,y-OFF,5)-.5)*1.6)set(x,y,t,a)};
 /* Wälder: Ville im Westen, Bergisches Land rechtsrheinisch, Haine nahe der Siedlung; im neuen Umland lockere Wälder */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const c=id(x,y);if(tt[c]!==GRASS&&tt[c]!==AUE)continue;
  const lx=x-OFF,ly=y-OFF,eastF=x>riverX(y)+11+3*Math.sin(ly/6)&&hs(lx,ly,9)>.18;
  const westF=lx>=0?lx<10+5*Math.sin(ly/8)+4*hs(1,ly,2):lx<-34+6*Math.sin(ly/8)||vn(lx/9,ly/9)>.62;
  if(!inOld(lx,ly)&&lx>=10&&!eastF&&vn(lx/8+40,ly/8)>.7){tt[c]=FOREST;ta[c]=50;continue}
  if(westF||eastF){tt[c]=FOREST;ta[c]=50}
 }
 for(const [x,y,r] of [[38,34,2],[34,52,2],[24,14,3],[18,30,2],[30,86,3],[44,80,2],[26,62,2],[46,10,2]])blob(x,y,r,FOREST,50);
 /* Lehm (Lössboden) im Westen, Tuffstein im Südwesten (Richtung Eifel) */
 for(const [x,y,r] of [[26,24,2],[20,44,2],[34,74,2]])blob(x,y,r,CLAY,400);
 for(const [x,y,r] of [[8,86,2],[16,92,1],[4,76,1]])blob(x,y,r,STONE,300,[GRASS,AUE,FOREST]);
 /* neues Umland (Episode 2): mehr Lehm, die Eifel mit Tuff im Südwesten */
 for(const [x,y,r] of [[-24,40,3],[20,-24,2],[30,118,2],[-14,8,2],[50,-30,2]])blob(x,y,r,CLAY,400);
 for(const [x,y,r] of [[-30,120,3],[-20,132,2],[-38,104,2],[-10,138,2]])blob(x,y,r,STONE,300,[GRASS,AUE,FOREST]);
 return{tt,ta};
}
