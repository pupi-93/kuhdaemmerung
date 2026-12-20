/* Ewig Kölle – Wassernetz (Eifelwasserleitung → Leitungen → Brunnen/Thermen) und Seuche. Nur ab Epoche CCAA (G.era≥1). */
import {BRIDGE,BUILD,GATE,H,ROAD,W,id} from './data.js';
import {E,G,say} from './state.js';

/* Status am Gebäude (b.st, geht im Schnappschuss mit): 0 = Wasser, 7 = kein Anschluss */
export const DRY=7;
const UNDER=t=>t===ROAD||t===BRIDGE||t===GATE; /* Leitungen laufen unter Wegen hindurch */
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
/* Netz neu berechnen, wenn sich die Karte geändert hat (mapV). Ruft economy.staff() jede Sekunde. */
export function netz(){
 if(G._wnV===G.mapV&&G._wnE===G.era)return;G._wnV=G.mapV;G._wnE=G.era;
 const on=new Set(),q=[];
 const aq=G.blds.find(b=>b.k==='aqua');
 if(aq&&G.era)for(let j=0;j<aq.s;j++)for(let i=0;i<aq.s;i++)q.push(id(aq.x+i,aq.y+j));
 const seen=new Uint8Array(W*H);for(const c of q)seen[c]=1;
 while(q.length){
  const c=q.pop(),x=c%W,y=c/W|0;
  for(const [dx,dy] of D4)for(let s=1;s<=4;s++){
   const X=x+dx*s,Y=y+dy*s;if(X<0||Y<0||X>=W||Y>=H)break;const n=id(X,Y),b=G.tb[n]&&E(G.tb[n]);
   if(b){if(b.k==='leitung'&&!seen[n]){seen[n]=1;q.push(n)}else if(BUILD[b.k].netz)on.add(b.id);break}
   if(!UNDER(G.tt[n]))break;
  }
 }
 for(const b of G.blds){
  const d=BUILD[b.k];if(b.k!=='leitung'&&!d.netz)continue;
  const st=!G.era?0:b.k==='leitung'?(seen[id(b.x,b.y)]?0:DRY):on.has(b.id)?0:DRY;
  if(b.st!==st){b.st=st;G.bch.add(b.id);G._cov=null}
 }
}
/* sauberes Wasser: Abdeckung durch angeschlossene Brunnen, Thermen und die Eifelwasserleitung */
export function cleanCov(cov){
 if(G._cw&&G._cwOf===cov)return G._cw;
 const a=new Uint8Array(W*H);
 for(const b of G.blds){const d=BUILD[b.k];if(d.cov!=='health'||b.st===DRY||(d.jobs&&!b.wk))continue;
  const cx=b.x+d.s/2,cy=b.y+d.s/2,r=d.r;
  for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(H-1,Math.ceil(cy+r));y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(W-1,Math.ceil(cx+r));x++)if((x+.5-cx)**2+(y+.5-cy)**2<=r*r)a[y*W+x]=1}
 G._cw=a;G._cwOf=cov;return a;
}
/* Wasser am Haus: 2 = sauber, 1 = schlechtes Grundwasser, 0 = keins */
export const wasserAt=(b,cov)=>{const c=id(b.x,b.y);return cleanCov(cov)[c]?2:cov.health[c]?1:0};
export const SEUCHE={dur:60,imm:150,loss:5,pBad:.0003,pNone:.0012,spread:.03};
/* Seuche: schlechtes oder fehlendes Wasser macht Häuser krank, dichte Häuser eher. Kranke stecken Nachbarn ohne sauberes Wasser an.
   Aufruf jede Sekunde aus houses(). Gibt zurück, wie viele Häuser krank sind. */
export function seuche(dt,cov){
 if(!G.era)return 0;
 const S=SEUCHE,t=G.time,sick=[];let neu=0;
 for(const b of G.blds){if(b.k!=='hut')continue;
  if(b.sick>t){sick.push(b);if((b.sickL=(b.sickL||0)+dt)>=S.loss){b.sickL=0;if(b.res>1){b.res--;G.bch.add(b.id)}}continue}
  if(b.sick&&b.sick+S.imm>t)continue; /* gerade genesen: eine Weile immun */
  const w=wasserAt(b,cov);if(w===2)continue;
  const p=(w?S.pBad:S.pNone)*(1+b.lv)*Math.min(4,b.res/20+.25)*dt;
  if(Math.random()<p){b.sick=t+S.dur;b.sickL=0;G.bch.add(b.id);neu++}
 }
 /* Ansteckung im Umkreis 2 */
 if(sick.length){const ill=new Set(sick.map(b=>b.id));
  for(const b of G.blds){if(b.k!=='hut'||b.sick>t||b.sick&&b.sick+S.imm>t||wasserAt(b,cov)===2)continue;
   let nb=0;for(let j=-2;j<=2&&!nb;j++)for(let i=-2;i<=2;i++){const x=b.x+i,y=b.y+j;if(x>=0&&y>=0&&x<W&&y<H&&ill.has(G.tb[id(x,y)])){nb=1;break}}
   if(nb&&Math.random()<S.spread*dt){b.sick=t+S.dur;b.sickL=0;G.bch.add(b.id);neu++}}}
 if(neu&&!(G.evs.seucheSaid>t)){G.evs.seucheSaid=t+120;say('🦠 Seuche! Schlechtes Brunnenwasser macht die Leute krank. Lege Leitungen von der Eifelwasserleitung zu Brunnen und Thermen.')}
 G.sickN=sick.length+neu;return G.sickN;
}
