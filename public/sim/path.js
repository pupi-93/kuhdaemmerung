/* Ewig Kölle – Wegsuche (A*) und Träger, die Waren über die Wege bringen. */
import {BACH,BRIDGE,BUILD,CLAY,FORD,FOREST,GATE,MAUER,N4,PFL,RASTER,ROAD,STONE,VEH,W,WALL,WATER,id,inb} from './data.js';
import {G,pop} from './state.js';

/* ---------- Wegsuche (A*) über das Gitter; Wege sind schnell ---------- */
export function cost(c,raider){
 const t=G.tt[c];
 if(t===WATER||t===BACH)return 0;
 if(t===WALL)return raider?14:0;
 if(t===GATE)return raider?14:1;
 if(t===ROAD)return G.ta[c]===PFL?.55:1; /* Pflaster: fast doppelt so schnell */
 if(t===BRIDGE)return 1;
 if(t===FOREST||t===CLAY||t===STONE)return 4;
 if(t===FORD)return 3;
 if(G.tb[c])return 3;
 return 2.4;
}
export function astar(from,goals,raider,max=6000){
 const goal=new Set(goals);if(!goal.size)return null;
 const gx=goals.reduce((s,c)=>s+c%W,0)/goals.length,gy=goals.reduce((s,c)=>s+(c/W|0),0)/goals.length;
 const D=new Map([[from,0]]),P=new Map(),h=[[0,from]];
 const push=(v,c)=>{h.push([v,c]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
 const pop=()=>{const top=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top};
 let n=0;
 while(h.length&&n++<max){
  const [,c]=pop();
  if(goal.has(c)){const p=[c];let k=c;while(P.has(k)){k=P.get(k);p.unshift(k)}return{path:p,cost:D.get(c)}}
  const cx=c%W,cy=c/W|0,dc=D.get(c);
  for(const [dx,dy] of N4){
   const x=cx+dx,y=cy+dy;if(!inb(x,y))continue;const nc=id(x,y),k=goal.has(nc)?1:cost(nc,raider);if(!k)continue;
   const v=dc+k;if(v<(D.get(nc)??1e9)){D.set(nc,v);P.set(nc,c);push(v+Math.hypot(x-gx,y-gy),nc)}
  }
 }
 return null;
}
export const ring=b=>{const o=[];for(let j=-1;j<=b.s;j++)for(let i=-1;i<=b.s;i++){if(i>=0&&j>=0&&i<b.s&&j<b.s)continue;const x=b.x+i,y=b.y+j;if(inb(x,y))o.push(id(x,y))}return o};
export const door=b=>{let best=id(b.x,b.y),bv=1e9;for(const c of ring(b)){const k=cost(c);if(k&&k<bv){bv=k;best=c}}return best};
export function route(a,b){
 if(!G._pc||G._pcV!==G.mapV){G._pc=new Map();G._pcV=G.mapV}
 const key=a.id+'>'+b.id;let r=G._pc.get(key);
 if(r===undefined){r=astar(door(a),ring(b).filter(c=>cost(c)),false);G._pc.set(key,r)}
 if(r)return r;
 const d=Math.hypot(a.x-b.x,a.y-b.y);return{path:[door(a),door(b)],cost:d*2.4}; /* kein Weg: querfeldein */
}
/* ---------- Träger (Siedler): Waren laufen sichtbar über die Wege ---------- */
export const CARRY=2.2; /* Kosteneinheiten pro Sekunde */
export function trip(from,to,g,a,kind){
 const r=route(from,to),v=vehicle(from,r.path),t={id:G.nid++,g,a,to:to.id,kind,path:r.path,t0:G.time,dur:Math.max(1,r.cost/CARRY/(v?VEH[v.k].spd:1))};
 if(v){t.v=VEH[v.k].v;t.vb=v.id}
 G.trips.push(t);G.newTrips.push(t);return t;
}
export const lagers=()=>G.blds.filter(b=>b.k==='lager'&&b.wk>0);
export function nearestOf(b,list){let r=null,bd=1e9;for(const o of list){const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<bd){bd=d;r=o}}return r}
/* ---------- Esel und Karren: schnellere Träger aus Eselstall und Wagnerei in der Nähe ---------- */
const paved=c=>G.tt[c]===BRIDGE||G.tt[c]===GATE||G.tt[c]===ROAD&&G.ta[c]===PFL;
/* Karren nur, wenn der Weg fast ganz gepflastert ist (Anfang und Ende dürfen neben der Straße liegen) */
const cartOk=p=>p.length>=4&&p.slice(1,-1).filter(paved).length>=(p.length-2)*.8;
function vehicle(from,path){
 let best=null;
 for(const b of G.blds){const d=VEH[b.k];if(!d||!b.wk||b.hungry)continue;
  if(Math.hypot(b.x-from.x,b.y-from.y)>BUILD[b.k].r)continue;
  if(d.v===2&&!cartOk(path))continue;
  if(best&&VEH[best.k].spd>=d.spd)continue;
  if(G.trips.filter(t=>t.vb===b.id).length>=d.n)continue;
  best=b}
 return best;
}
/* ---------- Straßenraster: Cardo und Decumanus (überall), Raster alle n Felder innerhalb der Mauer ---------- */
const inM=(x,y)=>x>=MAUER.x0&&x<=MAUER.x1&&y>=MAUER.y0&&y<=MAUER.y1;
/* 2 = Hauptachse, 1 = Rasterlinie, 0 = nichts; vx/hy: liegt auf senkrechter/waagerechter Linie */
export function onRaster(x,y){const R=RASTER,vx=x===R.cx,hy=y===R.cy;if(vx||hy)return{l:2,vx,hy};
 if(!inM(x,y))return{l:0};const a=(x-R.cx)%R.n===0,b=(y-R.cy)%R.n===0;return{l:a||b?1:0,vx:a,hy:b}}
/* Bonus eines Hauses auf (x,y): grenzt an eine Rasterstraße, die entlang ihrer Linie weiterläuft. rd/pv = Weg/Pflaster auf Feld c */
export function gridBonus(x,y,rd,pv){
 let best=0;
 for(const [dx,dy] of N4){const X=x+dx,Y=y+dy;if(!inb(X,Y)||!rd(id(X,Y)))continue;const o=onRaster(X,Y);if(!o.l)continue;
  const along=(o.vx&&(inb(X,Y-1)&&rd(id(X,Y-1))||inb(X,Y+1)&&rd(id(X,Y+1))))||(o.hy&&(inb(X-1,Y)&&rd(id(X-1,Y))||inb(X+1,Y)&&rd(id(X+1,Y))));
  if(!along)continue;const v=(o.l===2?RASTER.axis:RASTER.grid)+(pv(id(X,Y))?RASTER.pave:0);if(v>best)best=v}
 return best;
}
const isRd=c=>G.tt[c]===ROAD||G.tt[c]===BRIDGE||G.tt[c]===GATE;
/* jede Sekunde nach houses(): Raster-Bonus auf die Zufriedenheit (ab der Römerzeit), Futter und Holz für Esel und Karren */
export function strassen(dt){
 const vb=G.blds.filter(b=>VEH[b.k]&&b.wk);
 if(vb.length&&(G.strT=(G.strT||0)+dt)>=30){G.strT=0;
  for(const b of vb){const g=VEH[b.k].eat;if(G.st[g]>=1){G.st[g]--;b.hungry=0}else b.hungry=1}}
 if(!G.era)return;
 let hp=0,n=0;
 for(const b of G.blds){if(b.k!=='hut')continue;n++;
  if(b.hap>0){const k=gridBonus(b.x,b.y,isRd,paved);if(k)b.hap=Math.min(1,b.hap+k)}hp+=b.hap||0}
 if(n)G.val.happy=Math.round(hp/n*100)/100;
}
