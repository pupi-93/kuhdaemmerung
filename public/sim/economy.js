/* Ewig Kölle – Arbeit und Produktion der Betriebe. */
import {AUE,BUILD,CLAY,FOREST,GOODS,GRASS,STONE,can,id,inb,season} from './data.js';
import {G,pay,pop,setT} from './state.js';
import {lagers,nearestOf,trip} from './path.js';
import {floodedB} from './houses.js';
import {netz} from './wasser.js';
import {jagd} from './jagd.js';

/* ---------- Arbeit ---------- */
export function staff(){
 for(const g of GOODS)G.st[g]??=0; /* neue Waren (Epoche 2) in alten Ständen */
 const P=pop(),force=Math.floor(P*.55);let left=force,jobs=0;
 for(const b of G.blds){const j=BUILD[b.k].jobs||0;if(!j)continue;jobs+=j;const w=Math.min(j,left);left-=w;if(b.wk!==w){b.wk=w;G._cov=null;G.bch.add(b.id)}}
 G.jobs=jobs;G.force=force;G.val.work=jobs?Math.min(1,(force-left)/jobs):1;
 netz(); /* Wassernetz: Anschluss von Leitungen, Brunnen, Thermen */
}
export function resNear(b,t,r){for(let rr=1;rr<=r;rr++){let best=-1;for(let j=-rr;j<b.s+rr;j++)for(let i=-rr;i<b.s+rr;i++){const x=b.x+i,y=b.y+j;if(inb(x,y)&&G.tt[id(x,y)]===t){best=id(x,y);break}}if(best>=0)return best}return-1}
export function produce(b,dt){
 const d=BUILD[b.k];if(!d.out)return;
 const flooded=floodedB(b);
 let st=0;
 if(flooded)st=4;else if(!b.wk)st=1;else if(!lagers().length)st=5;
 if(d.jagd)return jagd(b,dt,st); /* Jäger: Wild statt Rodung */
 if(!st&&d.need&&d.need!=='water'&&d.need!=='shore'&&resNear(b,{forest:FOREST,clay:CLAY,stone:STONE}[d.need],d.need==='forest'?4:3)<0)st=2;
 if(!st&&d.inp){
  if(!can(b.inp,d.inp)){
   st=3;
   if(!b.fetch&&can(G.st,d.inp)){const l=nearestOf(b,lagers());pay(d.inp);for(const g in d.inp)trip(l,b,g,d.inp[g],'in');b.fetch=Object.keys(d.inp).length}
  }
 }
 if(!st){
  let m=b.wk/d.jobs;
  if(b.k==='farm'){
   const s=season(G.time);m*=s===3?0:s===1?1.2:1;if(s===3)st=6;
   let aue=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++)if(G.bt[id(b.x+i,b.y+j)]===AUE)aue++;
   if(aue>=2)m*=1.5*(G.evs.fert>G.time?1.3:1);
   if(G.evs.blight>G.time)m*=.3;
  }
  b.prog+=dt/d.t*m;
  if(b.prog>=1){
   b.prog=0;
   if(d.inp)for(const g in d.inp)b.inp[g]-=d.inp[g];
   if(d.need==='forest'||d.need==='clay'||d.need==='stone'){const c=resNear(b,{forest:FOREST,clay:CLAY,stone:STONE}[d.need],4);if(c>=0&&(G.ta[c]-=d.amt)<=0){setT(c,GRASS);G.bt[c]=GRASS}}
   trip(b,nearestOf(b,lagers()),d.out,d.amt,'out');
  }
 }
 if(b.st!==st){b.st=st;G.bch.add(b.id)}
}
export const STN=['','keine Arbeiter','Rohstoff fehlt in der Nähe','wartet auf Zutaten','überflutet','kein besetzter Speicher','Winterpause','kein Anschluss an die Wasserleitung','kein Wild mehr im Jagdgebiet'];
