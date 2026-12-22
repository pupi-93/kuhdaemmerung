/* Ewig Kölle – Client: Kamera, Zeichnen der Karte, Bau-Vorschau, Planung von Wegen/Zonen, Auflösung. */
import {$,BT,C,bounds,iso,render,ssn,toWorld} from './common.js';
import {BACH,BRIDGE,BRUECKE,BUILD,DIKE,FORD,GATE,H,PAINT,PAVE,ROAD,SITES,W,WALL,buildable,can,coverage,id,inb,siteErr} from '../sim.js';
import {GFX} from '../gfx.js';
import {drawBirds} from './fly.js';
import {makeGround} from '../gl/ground.js';
import {groundVer} from '../render.js';
/* ---------- Darstellung ---------- */
export const cv=$('c'),ctx=cv.getContext('2d');
export const cam={x:0,y:0,z:GFX.zoom};C.vw=0;C.vh=0;
C.gh=null;C.holdT=0;C.paint=null;C.drag=null;C.plan=null; /* plan: geplante Felder {k,segs:[[c…]]} */
/* Bildschirm ↔ Iso */
export const scr2iso=(px,py)=>[(px-C.vw/2)/cam.z+cam.x,(py-C.vh/2)/cam.z+cam.y];
export const iso2scr=(ix,iy)=>[(ix-cam.x)*cam.z+C.vw/2,(iy-cam.y)*cam.z+C.vh/2];
export const scrToWorld=(px,py)=>toWorld(...scr2iso(px,py));
/* Bau-Vorschau: mit dem Finger liegt sie ein Stück über dem Finger, damit man sie sieht */
export const LIFT=110; /* Vorschau schwebt so weit über dem Finger, dass man sie sieht */C.finger=null;
export const ghostAt=(px,py,k,lift=0)=>{const [wx,wy]=scrToWorld(px,py-lift),s=BUILD[k].s;C.finger=lift?[px,py]:null;
 /* Wahrzeichen rasten auf ihrem festen Bauplatz ein, wenn der Finger in der Nähe ist */
 const st=SITES[k];if(st&&Math.hypot(wx-st.x-s/2,wy-st.y-s/2)<8)return{k,x:st.x,y:st.y};
 return{k,x:Math.round(wx-s/2),y:Math.round(wy-s/2)}};
export function placeErr(k,x,y){
 const d=BUILD[k];
 const e=siteErr(C.TT,C.TB,C.FL,k,x,y);if(e)return e;
 if(d.ms&&[...C.BL.values()].some(b=>b.k===k))return`${d.n} gibt es nur einmal.`;
 if(!can(C.S.st,d.cost))return'Nicht genug Rohstoffe.';
 return'';
}
/* Felder eines Zugs: Wege/Wall/Damm als L-Linie, Zonen und Abriss als Rechteck */
export function cellsOf(k,x0,y0,x1,y1){
 const o=[];
 if(k==='zone'||k==='clear'){for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)if(inb(x,y))o.push(id(x,y));return o.slice(0,600)}
 const hz=Math.abs(x1-x0)>=Math.abs(y1-y0),sx=Math.sign(x1-x0),sy=Math.sign(y1-y0);
 let x=x0,y=y0;o.push(id(x,y));
 if(hz){while(x!==x1){x+=sx;o.push(id(x,y))}while(y!==y1){y+=sy;o.push(id(x,y))}}
 else{while(y!==y1){y+=sy;o.push(id(x,y))}while(x!==x1){x+=sx;o.push(id(x,y))}}
 return o.filter(c=>c>=0&&c<W*H).slice(0,600);
}
/* Planung: gezogene Felder sammeln, erst „Bauen“ schickt sie los */
export function planCells(){if(!C.plan||C.plan.k!==C.mode)return[];const o=new Set();for(const sg of C.plan.segs)for(const c of sg)if(paintOk(C.plan.k,c))o.add(c);return[...o]}
export function planCost(){const n=planCells().length,c={};for(const [g,v] of Object.entries((PAINT[C.mode]||BUILD[C.mode]).cost))c[g]=v*n;
 /* Brücken: Aufpreis über Bach und Rheinfurt; Pflaster auf fertigem Weg kostet nur den Stein */
 if(C.mode==='road'||C.mode==='pave')for(const x of planCells()){const e=C.TT[x]===BACH?BRUECKE.bach:C.TT[x]===FORD?BRUECKE.furt:null;if(e)for(const g in e)c[g]=(c[g]||0)+e[g]}return c}
export function paintShow(){const o=[];if(C.plan&&C.plan.k===C.mode)for(const c of planCells())o.push([c,true,1]);if(C.paint)for(const c of C.paint.cells)o.push([c,paintOk(C.paint.k,c)]);return o.length?o:null}
export function paintOk(k,c){
 const t=C.TT[c];
 if(k==='zone')return buildable(t)&&!C.TB[c];
 if(k==='clear')return!!C.TB[c]||!!C.ZN[c]||[ROAD,PAVE,WALL,DIKE,BRIDGE,GATE].includes(t);
 if(C.TB[c])return false;
 if(k==='road')return buildable(t)||t===BACH||t===FORD;
 if(k==='pave')return buildable(t)||t===BACH||t===FORD||t===ROAD||t===BRIDGE;
 if(k==='wall')return buildable(t)||t===ROAD||t===PAVE||t===DIKE;
 if(k==='dike')return buildable(t);
 if(BUILD[k]?.line)return buildable(t)&&!C.FL[c]; /* Leitung: Wege überspringt sie (läuft darunter) */
 return false;
}
/* Auflösung der Karte: höchstens 2× (3× Handy-Displays kosten das 2,25-fache an Pixeln, der Boden ist ohnehin nur 1× vorgerendert).
   Ruckelt es, sinkt sie stufenweise bis 1×; läuft es lange flüssig, steigt sie wieder – aber nie über eine Stufe, die schon zu langsam war. */
export const RMAX=()=>Math.min(2,devicePixelRatio||1);
C.RES=RMAX();C.resCap=RMAX();C.fAcc=0;C.fN=0;C.fGood=0;
/* Größe nur direkt vor dem Zeichnen setzen und nur bei echter Änderung: jedes cv.width= leert die Leinwand,
   außerhalb der Hauptschleife (Resize-Events, Handy-Adressleiste) blieb sie bis zum nächsten Frame schwarz. */
C.sizeDirty=true;
export function resize(){C.sizeDirty=true}
export function applySize(){
 C.sizeDirty=false;const r=cv.getBoundingClientRect(),d=C.RES;C.vw=r.width;C.vh=r.height;
 const w=Math.round(C.vw*d),h=Math.round(C.vh*d);if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;
}
export function adaptRes(dt){
 if(document.hidden||dt<=0||dt>.5)return;C.fAcc+=dt;C.fN++;if(C.fAcc<1.5)return;
 const avg=C.fAcc/C.fN;C.fAcc=0;C.fN=0;
 if(avg>.024&&C.RES>1){C.resCap=C.RES-.25;C.RES=Math.max(1,C.RES-.25);C.fGood=0;resize()}
 else if(avg<.0185&&C.RES<Math.min(C.resCap,RMAX())){if((C.fGood+=1.5)>=9){C.RES=Math.min(C.resCap,RMAX(),C.RES+.25);C.fGood=0;resize()}}
 else C.fGood=0;
}
addEventListener('resize',resize);
new ResizeObserver(resize).observe($('wrap'));
/* --ph = echte Höhe des Menüs unten: ☰, 🏛️ und Hinweis liegen direkt darauf */
new ResizeObserver(()=>document.body.style.setProperty('--ph',$('panel').offsetHeight+'px')).observe($('panel'));
export function focus(x,y){[cam.x,cam.y]=iso(x,y)}
/* Boden per WebGL2 auf eigener Leinwand unter #c (beim ersten Bild angelegt). ?gl=0 oder kein WebGL2: alter Canvas-Boden. */
function initGL(){
 C.gl=null;if(new URLSearchParams(location.search).get('gl')==='0')return;
 const c=document.createElement('canvas');c.id='gl';c.style.background='linear-gradient(#1b4a6e,#123552)';c.style.pointerEvents='none';
 try{const g=makeGround(c);if(!g)return;cv.before(c);C.gl=g;
  c.addEventListener('webglcontextlost',()=>{C.gl=null;c.remove()})}catch(e){console.warn('WebGL-Boden aus:',e.message)}
}
export function draw(){
 if(C.gl===undefined)initGL();
 const B=bounds();cam.x=Math.max(B[0],Math.min(B[1],cam.x));cam.y=Math.max(B[2],Math.min(B[3],cam.y));
 const dpr=C.RES;
 if(C.covDirty&&C.S){C.COV=coverage([...C.BL.values()]);C.covDirty=false}
 const ghost=C.gh&&C.mode&&BUILD[C.mode]?{...C.gh,ok:!placeErr(C.gh.k,C.gh.x,C.gh.y)}:null;
 const sb=C.sel&&C.sel.t==='b'&&C.BL.get(C.sel.id),sov=sb&&BUILD[sb.k]&&BUILD[sb.k].cov;
 /* gewähltes Gebäude mit Umkreis (Brunnen, Schänke, Wachposten …) zeigt seine Ansicht von selbst */
 const ov=(C.mode&&BUILD[C.mode]&&BUILD[C.mode].cov)||(C.mode==='dike'?'flood':null)||sov||C.overlay;
 const st={gl:!!C.gl,vw:C.vw,vh:C.vh,cam,TT:C.TT,ZN:C.ZN,FL:C.FL,TB:C.TB,BT,R:C.R,S:C.S,time:C.rt,sel:C.sel?[C.sel.id]:[],season:ssn(),dpr,BORN:C.BORN,ghost,overlay:ov,COV:C.COV,paint:paintShow(),mode:C.mode};
 if(C.gl)C.gl.draw(st,groundVer);
 render(ctx,st);
 drawBirds(dpr);
 if(C.gh&&C.finger){const s=BUILD[C.gh.k].s,[cx,cy]=iso2scr(...iso(C.gh.x+s/2,C.gh.y+s/2));ctx.setTransform(dpr,0,0,dpr,0,0);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(C.finger[0],C.finger[1]);ctx.lineTo(cx,cy);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(C.finger[0],C.finger[1],5,0,7);ctx.fill()}
 if(C.drag&&C.drag.to){ /* Regiment: Ziel und Blickrichtung ziehen */
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.strokeStyle='#ffe066';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(C.drag.sx,C.drag.sy);ctx.lineTo(C.drag.to[0],C.drag.to[1]);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(C.drag.to[0],C.drag.to[1],6,0,7);ctx.fill();
 }
}
