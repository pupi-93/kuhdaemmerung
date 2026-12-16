/* Ewig Kölle – Karte: Köln um 38 v. Chr. (Rhein, Insel, Furten, Duffesbach, Wälder, Lehm, Tuff). */
import {AUE,BACH,CLAY,FORD,FOREST,GRASS,H,STONE,W,WATER,hs,id,inb} from './data.js';

/* ---------- Karte: Köln um 38 v. Chr. (Norden oben, Rhein im Osten) ---------- */
export const riverX=y=>62+y*.08+2.5*Math.sin(y/13);
export const ISLE=[34,54]; /* Rheininsel vor der Siedlung (y-Bereich) */
export const FORDS=[12,84];
export function genMap(){
 const tt=new Array(W*H).fill(GRASS),ta=new Array(W*H).fill(0);
 const set=(x,y,t,a=0)=>{if(inb(x,y)){tt[id(x,y)]=t;ta[id(x,y)]=a}};
 for(let y=0;y<H;y++){
  const cx=riverX(y),isle=y>=ISLE[0]&&y<=ISLE[1];
  const west=Math.round(cx-4-(isle?3:0)),east=Math.round(cx+4);
  /* Aue: breit im Norden und Süden, schmal vor der Terrasse der Siedlung */
  const terrace=y>=28&&y<=64,aw=terrace?1:Math.round(5+3*Math.sin(y/9)+(y<28?(28-y)*.12:(y-64)*.1));
  for(let x=0;x<W;x++){
   if(x>=west&&x<=east)set(x,y,WATER);
   else if(x<west&&x>=west-aw)set(x,y,AUE);
   else if(x>east&&x<=east+4+Math.round(2*hs(0,y,3)))set(x,y,AUE);
  }
  if(isle)for(let x=west+2;x<=west+4;x++)if(!(y===ISLE[0]||y===ISLE[1])||x===west+3)set(x,y,AUE);
  if(FORDS.includes(y)||FORDS.includes(y-1))for(let x=west;x<=east;x++)set(x,y,FORD);
 }
 /* Duffesbach: kommt von Westen und mündet südlich der Siedlung in den Rhein */
 let py=null;
 for(let x=0;x<W;x++){
  const y=Math.round(70-x*.13+1.5*Math.sin(x/7));
  if(tt[id(x,y)]===WATER)break;
  if(py!==null)for(let j=Math.min(py,y);j<=Math.max(py,y);j++)if(tt[id(x,j)]!==WATER)set(x,j,BACH);
  set(x,y,BACH);py=y;
 }
 const blob=(cx,cy,r,t,a,only=[GRASS,AUE])=>{for(let y=cy-r-1;y<=cy+r+1;y++)for(let x=cx-r-1;x<=cx+r+1;x++)if(inb(x,y)&&only.includes(tt[id(x,y)])&&Math.hypot(x-cx,y-cy)<=r+(hs(x,y,5)-.5)*1.6)set(x,y,t,a)};
 /* Wälder: Ville im Westen, Bergisches Land rechtsrheinisch, Haine nahe der Siedlung */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const c=id(x,y);if(tt[c]!==GRASS&&tt[c]!==AUE)continue;
  const westF=x<10+5*Math.sin(y/8)+4*hs(1,y,2),eastF=x>riverX(y)+11+3*Math.sin(y/6)&&hs(x,y,9)>.18;
  if(westF||eastF){tt[c]=FOREST;ta[c]=50}
 }
 for(const [x,y,r] of [[38,34,2],[34,52,2],[24,14,3],[18,30,2],[30,86,3],[44,80,2],[26,62,2],[46,10,2]])blob(x,y,r,FOREST,50);
 /* Lehm (Lössboden) im Westen, Tuffstein im Südwesten (Richtung Eifel) */
 for(const [x,y,r] of [[26,24,2],[20,44,2],[34,74,2]])blob(x,y,r,CLAY,400);
 for(const [x,y,r] of [[8,86,2],[16,92,1],[4,76,1]])blob(x,y,r,STONE,300,[GRASS,AUE,FOREST]);
 return{tt,ta};
}
