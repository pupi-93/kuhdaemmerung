/* Ewig Kölle – Jagd: Jäger im Wald liefern Wild (Nahrung), selten Felle. Das Wild lebt in Waldstücken (8×8 Felder) und wächst langsam nach. */
import {BUILD,FOREST,H,W,id} from './data.js';
import {G} from './state.js';
import {lagers,nearestOf,trip} from './path.js';
import {jagdZeit} from './jagdgang.js';

export const JAGD={ch:8,r:6,per:.25,grow:.0015,fell:1/6}; /* Stückgröße, Jagdradius, Tiere je Waldfeld, Nachwuchs je s (Anteil vom Höchststand), Fell-Chance */
const CW=W/JAGD.ch;
/* Höchststand eines Waldstücks: je Waldfeld ein Viertel Tier. Wer den Wald rodet, verliert das Wild */
function cap(k){const x0=(k%CW)*JAGD.ch,y0=(k/CW|0)*JAGD.ch;let n=0;for(let y=y0;y<y0+JAGD.ch;y++)for(let x=x0;x<x0+JAGD.ch;x++)if(G.tt[id(x,y)]===FOREST)n++;return n*JAGD.per}
/* Bestand eines Stücks, mit Nachwuchs seit dem letzten Blick (spart einen eigenen Schritt je Tick) */
export function wild(k){
 const w=G.wild||(G.wild={}),c=cap(k),o=w[k];
 if(!o){w[k]=[c,G.time];return c}
 o[0]=Math.min(c,o[0]+(G.time-o[1])*JAGD.grow*c);o[1]=G.time;return o[0];
}
/* Waldstücke im Jagdgebiet eines Jägers */
export function reviere(b){const r=JAGD.r,o=new Set();
 for(let y=Math.max(0,b.y-r);y<=Math.min(H-1,b.y+r);y+=2)for(let x=Math.max(0,b.x-r);x<=Math.min(W-1,b.x+r);x+=2)o.add((y/JAGD.ch|0)*CW+(x/JAGD.ch|0));return[...o]}
/* Wild im ganzen Jagdgebiet (für die Anzeige) */
export const wildNear=b=>reviere(b).reduce((n,k)=>n+wild(k),0);
/* ein Jagdgang. Aufruf aus economy.produce statt der normalen Herstellung. st 8 = kein Wild mehr */
export function jagd(b,dt,st){
 const d=BUILD[b.k];jagdZeit(b);
 if(!st){
  let best=-1,bv=1;for(const k of reviere(b)){const v=wild(k);if(v>=bv){bv=v;best=k}}
  if(best<0)st=8;
  else{
   b.prog+=dt/d.t*(b.wk/d.jobs);
   if(b.prog>=1){b.prog=0;G.wild[best][0]-=1;const l=nearestOf(b,lagers());
    trip(b,l,d.out,d.amt,'out');if(Math.random()<JAGD.fell)trip(b,l,'fell',1,'out')}
  }
 }
 if(b.st!==st){b.st=st;G.bch.add(b.id)}
}
