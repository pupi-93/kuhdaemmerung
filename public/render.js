/* Ewig Kölle – Iso-Renderer im Low-Poly-Stil (45°-Kamera, 2:1-Rauten, drehbar und neigbar).
   Boden wird in Kacheln vorgerendert, Objekte (Bäume, Gebäude, Träger, Regimenter)
   werden jedes Bild nach Tiefe sortiert gezeichnet. */
import {W,H,GRASS,AUE,FOREST,CLAY,STONE,WATER,BACH,FORD,ROAD,BRIDGE,WALL,GATE,DIKE,BUILD,MAUER,SITES,id,inb,ringCells} from './sim.js';
import {GFX} from './gfx.js';
import {PAVE} from './sim.js';
import {BAU,BAU_H,drawVehicle,paveTile,rasterGuide} from './draw/strassen.js';
import {DRAW_WASSER,GCOL_WASSER} from './draw/wasser.js';
import {DRAW_BRAU} from './draw/brauhaus.js';
import {DRAW_VERT} from './draw/verteidigung.js';
import {drawRider,drawStall} from './draw/reiter.js';
import {drawPost} from './draw/posten.js';
import {THEMA,themaBild} from './draw/themen.js';
export {THEMA};
import {STANCE} from './sim.js';
import {drawArrows,stepArrows,addArrows} from './draw/pfeile.js';
export {addArrows};
export const BS=12;
export const TW=64,TH=32,LH=9,WD=6;
export const PCOL=['#ffcf3a','#3ad0ff','#ff6a8a','#7dff8a','#c58aff'];
export const GCOL={beer:'#e8a33a',wood:'#a0703a',clay:'#b5651d',stone:'#9aa0a4',grain:'#e8c84a',fish:'#8fb7c9',bread:'#d9a05a',pottery:'#c8643a',roman:'#7a2a4a',wine:'#6a1a4a',oil:'#a8b03a',glass:'#8fd8d0',...GCOL_WASSER};
/* Blickfeld: a = Drehung um die Kartenmitte (Rad), k = Neigung */
export const VIEW={a:0,k:1};
const CX=W/2,CY=H/2;
export const iso=(x,y,z=0)=>{const dx=x-CX,dy=y-CY,c=Math.cos(VIEW.a),s=Math.sin(VIEW.a),rx=dx*c-dy*s,ry=dx*s+dy*c;return[(rx-ry)*TW/2,(rx+ry)*TH/2*VIEW.k-z*VIEW.k]};
export const toWorld=(sx,sy)=>{const a=sx/(TW/2),b=sy/(TH/2*VIEW.k),rx=(a+b)/2,ry=(b-a)/2,c=Math.cos(VIEW.a),s=Math.sin(VIEW.a);return[CX+rx*c+ry*s,CY-rx*s+ry*c]};
export const D=(x,y)=>{const dx=x-CX,dy=y-CY,c=Math.cos(VIEW.a),s=Math.sin(VIEW.a);return dx*(c+s)+dy*(c-s)};
export function bounds(){const p=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>iso(x,y));return[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]}
/* ungefähre Gebäudehöhe in px (für Antippen und Lebensbalken) */
export const BH={hut:28,lager:40,fisher:26,wood:30,farm:26,bakery:30,clay:22,potter:30,quarry:28,well:22,tavern:32,brauhaus:48,market:24,watch:60,harbor:40,altar:44,glass:30,weinhandel:32,oelhandel:32,thermen:34,aqua:46,praet:50,nordtor:60,kapitol:56,roemerturm:50,leitung:6,jaeger:24,schneider:26,pferdestall:26};

export const hs=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
const SH=new Map();
export function shade(c,f){
 const key=c+f;let r=SH.get(key);if(r)return r;
 const n=parseInt(c.slice(1),16);let R=n>>16,G=n>>8&255,B=n&255;
 if(f<0){R*=1+f;G*=1+f;B*=1+f}else{R+=(255-R)*f;G+=(255-G)*f;B+=(255-B)*f}
 r='#'+((1<<24)|(Math.round(R)<<16)|(Math.round(G)<<8)|Math.round(B)).toString(16).slice(1);SH.set(key,r);return r;
}
function mix(a,b,t){
 const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),f=(s)=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);
 return'#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1);
}
let g; // aktueller Zeichenkontext
const P=iso;
function poly(pts,fill){g.fillStyle=fill;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fill()}
function line(a,b,col,w=1){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function ell(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ball(x,y,r,c){circ(x,y,r,c);g.fillStyle=shade(c,-.22);g.beginPath();g.arc(x,y,r,-Math.PI/2,Math.PI/2);g.fill()}
function diamond(x,y,col,a=1,inset=0){g.globalAlpha=a;poly([P(x+inset,y+inset),P(x+1-inset,y+inset),P(x+1-inset,y+1-inset),P(x+inset,y+1-inset)],col);g.globalAlpha=1}

/* ---------- 3D-Grundkörper (Welt-Koordinaten, z in px) ---------- */
function prism(x0,y0,x1,y1,z,h,col,top){
 poly([P(x0,y1,z),P(x1,y1,z),P(x1,y1,z+h),P(x0,y1,z+h)],shade(col,-.05));
 poly([P(x1,y1,z),P(x1,y0,z),P(x1,y0,z+h),P(x1,y1,z+h)],shade(col,-.3));
 poly([P(x0,y0,z+h),P(x1,y0,z+h),P(x1,y1,z+h),P(x0,y1,z+h)],top||shade(col,.14));
}
function gable(x0,y0,x1,y1,z,rh,col,wall,alongX=true,o=.07){
 if(alongX){
  const ym=(y0+y1)/2;
  poly([P(x1,y0,z),P(x1,y1,z),P(x1,ym,z+rh)],shade(wall,-.32));
  poly([P(x0-o,y0-o,z),P(x1+o,y0-o,z),P(x1+o,ym,z+rh),P(x0-o,ym,z+rh)],shade(col,.18));
  poly([P(x0-o,ym,z+rh),P(x1+o,ym,z+rh),P(x1+o,y1+o,z),P(x0-o,y1+o,z)],shade(col,-.04));
  line(P(x0-o,ym,z+rh),P(x1+o,ym,z+rh),shade(col,.35),1.5);
 }else{
  const xm=(x0+x1)/2;
  poly([P(x0-o,y0-o,z),P(xm,y0-o,z+rh),P(xm,y1+o,z+rh),P(x0-o,y1+o,z)],shade(col,.12));
  poly([P(x0,y1,z),P(x1,y1,z),P(xm,y1,z+rh)],shade(wall,-.08));
  poly([P(xm,y0-o,z+rh),P(x1+o,y0-o,z),P(x1+o,y1+o,z),P(xm,y1+o,z+rh)],shade(col,-.26));
  line(P(xm,y0-o,z+rh),P(xm,y1+o,z+rh),shade(col,.35),1.5);
 }
}
function pyramid(x0,y0,x1,y1,z,rh,col,o=.06){
 const A=P((x0+x1)/2,(y0+y1)/2,z+rh),a=P(x0-o,y0-o,z),b=P(x1+o,y0-o,z),c=P(x1+o,y1+o,z),d=P(x0-o,y1+o,z);
 poly([a,b,A],shade(col,.25));poly([a,d,A],shade(col,.12));poly([d,c,A],shade(col,-.02));poly([c,b,A],shade(col,-.3));
}
const faceY=(xa,xb,y,za,zb,col)=>poly([P(xa,y,za),P(xb,y,za),P(xb,y,zb),P(xa,y,zb)],col);
const faceX=(x,ya,yb,za,zb,col)=>poly([P(x,yb,za),P(x,ya,za),P(x,ya,zb),P(x,yb,zb)],col);
function flag(x,y,z,h,col,t){const a=P(x,y,z),b=P(x,y,z+h);line(a,b,'#3a2a1a',1.6);const w=Math.sin(t*4+x)*2;poly([b,[b[0]+13,b[1]+3+w],[b[0],b[1]+8]],col)}
function shadowB(x0,y0,x1,y1){if(!GFX.shadows)return;g.globalAlpha=.18;poly([P(x0+.08,y0+.12),P(x1+.18,y0+.12),P(x1+.18,y1+.22),P(x0+.08,y1+.22)],'#000');g.globalAlpha=1}
function smoke(x,y,z,time,n=3,col='#cfcfcf'){const c=P(x,y,z);for(let i=0;i<n;i++){const f=(time*.5+i/n)%1;g.globalAlpha=(1-f)*.5;circ(c[0]+f*8,c[1]-f*26,3+f*6,col)}g.globalAlpha=1}

/* ---------- Boden ---------- */
export let groundVer=0;
export const groundDirty=()=>{groundVer++};
export const GRASSC=['#7ccb55','#8acb4a','#b9b04a','#c9d6c4'];
const isWater=t=>t===WATER||t===BACH||t===FORD;
const isRoad=t=>t===ROAD||t===BRIDGE||t===GATE||t===PAVE;
export function groundTop(x,y,t,s,TT){
 if(t===WATER)return s===3?'#5e93b8':'#2f86c8';
 if(t===BACH)return'#3b90c4';
 if(t===FORD)return'#6fb0d6';
 let c=GRASSC[s];
 if(t===AUE)c=mix(c,s===3?'#a8b8a0':'#4fae4a',.35);
 if(t===FOREST)c=shade(c,-.12);
 if(t===CLAY)c=mix(c,'#c08a50',.6);
 if(t===STONE)c=mix(c,'#a8a294',.6);
 if(t===DIKE)c=mix(c,'#8a7a52',.45);
 let shore=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+a,y+b)&&TT[id(x+a,y+b)]===WATER)shore=1;
 if(shore&&!isWater(t))c=mix(c,'#e7d391',.5);
 return c;
}
export function vnoise(x,y){
 const sc=5,fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
 const a=hs(ix,iy,77),b=hs(ix+1,iy,77),c=hs(ix,iy+1,77),d=hs(ix+1,iy+1,77),t1=a+(b-a)*u,t2=c+(d-c)*u;
 return t1+(t2-t1)*v;
}
function tile(x,y,TT,s){
 const t=TT[id(x,y)],water=isWater(t)||t===BRIDGE;
 const T=P(x,y),R=P(x+1,y),B=P(x+1,y+1),L=P(x,y+1),n=hs(x,y);
 const base=t===BRIDGE?BACH:t===ROAD||t===GATE||t===PAVE?GRASS:t;
 poly([T,R,B,L],shade(groundTop(x,y,base,s,TT),(n-.5)*.08+(vnoise(x,y)-.5)*.24));
 if(GFX.grid&&!water){g.strokeStyle='rgba(20,36,14,.22)';g.lineWidth=1;g.beginPath();g.moveTo(T[0],T[1]);g.lineTo(R[0],R[1]);g.lineTo(B[0],B[1]);g.lineTo(L[0],L[1]);g.closePath();g.stroke()}
 const at=(u,v)=>P(x+u,y+v);
 if(water){
  for(const [a,b,p,q] of [[0,-1,T,R],[-1,0,T,L],[1,0,R,B],[0,1,L,B]])if(inb(x+a,y+b)&&!isWater(TT[id(x+a,y+b)])&&TT[id(x+a,y+b)]!==BRIDGE){
   g.globalAlpha=.55;line([p[0]+(B[0]-T[0])*.04,p[1]+(B[1]-T[1])*.1],[q[0]+(B[0]-T[0])*.04,q[1]+(B[1]-T[1])*.1],'#d7f1ff',2);g.globalAlpha=1;
  }
  if(t===WATER){g.globalAlpha=.25;ell(...at(.5,.5),10,4,'#0d4f80');g.globalAlpha=1}
  if(t===FORD)for(let i=0;i<3;i++){const p=at(.2+.6*hs(x,y,i),.2+.6*hs(x,y,i+4));ell(p[0],p[1],4,2,'#b9b2a0')}
  if(t===BRIDGE){ /* Holzbrücke über den Bach */
   const ns=[[0,-1],[0,1]].some(([a,b])=>inb(x+a,y+b)&&isRoad(TT[id(x+a,y+b)])),ew=!ns;
   for(let i=0;i<5;i++){const f=.12+i*.19;ew?poly([at(.05,f),at(.95,f),at(.95,f+.15),at(.05,f+.15)],i%2?'#9a6a3a':'#8a5a30'):poly([at(f,.05),at(f+.15,.05),at(f+.15,.95),at(f,.95)],i%2?'#9a6a3a':'#8a5a30')}
  }
  return;
 }
 if(t===PAVE){paveTile(TL,x,y,TT,s);return}
 if(isRoad(t)){ /* Weg: Mittelfleck plus Arme zu Nachbarwegen */
  const col=s===3?'#b8ab92':'#b8925c',edge=shade(col,-.2);
  const arm=(u0,v0,u1,v1)=>poly([at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],col);
  poly([at(.28,.28),at(.72,.28),at(.72,.72),at(.28,.72)],col);
  for(const [a,b,u0,v0,u1,v1] of [[1,0,.6,.28,1,.72],[-1,0,0,.28,.4,.72],[0,1,.28,.6,.72,1],[0,-1,.28,0,.72,.4]])
   if(inb(x+a,y+b)&&(isRoad(TT[id(x+a,y+b)])))arm(u0,v0,u1,v1);
  for(let i=0;i<2;i++){const p=at(.35+.3*hs(x,y,i+30),.35+.3*hs(x,y,i+31));ell(p[0],p[1],1.6,.9,edge)}
  return;
 }
 if(t===DIKE){
  poly([at(.1,.1),at(.9,.1),at(.9,.9),at(.1,.9)],shade('#8a7a52',.05));
  const c=at(.5,.5);ell(c[0],c[1]-3,18,7,'#7e9a48');ell(c[0],c[1]-4,14,5,'#8fae52');
  return;
 }
 const tuft=shade(GRASSC[s],-.28);
 for(let i=0;i<Math.round(4*GFX.detail);i++){
  const p=at(.12+.76*hs(x,y,i+1),.12+.76*hs(x,y,i+20));
  if(s===3){g.globalAlpha=.6;ell(p[0],p[1],4+3*hs(x,y,i),1.8,'#fff');g.globalAlpha=1;continue}
  line([p[0]-2,p[1]],[p[0]-3,p[1]-4],tuft,1.2);line([p[0],p[1]],[p[0],p[1]-5],tuft,1.2);line([p[0]+2,p[1]],[p[0]+3,p[1]-4],tuft,1.2);
 }
 if(t===AUE&&s!==3&&hs(x,y,41)>.6){const p=at(.5,.5);for(let i=-2;i<=2;i++)line([p[0]+i*3,p[1]],[p[0]+i*3+1,p[1]-9-hs(x,y,i+5)*4],'#5f9a3a',1.4)} /* Schilf */
 if(t===CLAY)for(let i=0;i<3;i++){const p=at(.2+.6*hs(x,y,i+50),.2+.6*hs(x,y,i+60));ell(p[0],p[1],5,2.4,'#a8703c')}
 const deco=hs(x,y,40);
 if(s===0&&deco>.6&&t===GRASS)for(let i=0;i<3;i++){const p=at(.2+.6*hs(x,y,i+50),.2+.6*hs(x,y,i+60));circ(p[0],p[1]-1,1.8,['#fff','#ffe14d','#ff8ec7','#b58cff'][(hs(x,y,i+70)*4)|0])}
 if(s===2&&deco>.45)for(let i=0;i<4;i++){const p=at(.15+.7*hs(x,y,i+50),.15+.7*hs(x,y,i+60));ell(p[0],p[1],2.4,1.3,['#e0812c','#c9452a','#e8b23a'][i%3])}
}
const GCACHE=new Map();let infos=[],infoKey='',frameNo=0,lastVk='',stillN=0;
function makeInfos(){
 const out=[];
 for(let by=0;by*BS<H;by++)for(let bx=0;bx*BS<W;bx++){
  const x0=bx*BS,y0=by*BS,x1=Math.min(W,x0+BS),y1=Math.min(H,y0+BS);
  const p=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>iso(x,y));
  const gx=Math.min(...p.map(q=>q[0]))-12,gy=Math.min(...p.map(q=>q[1]))-24-WD;
  const gw=Math.max(...p.map(q=>q[0]))+12-gx,gh=Math.max(...p.map(q=>q[1]))+12+LH-gy;
  out.push({k:bx+','+by,x0,y0,x1,y1,gx,gy,w:Math.ceil(gw),h:Math.ceil(gh),d:D((x0+x1)/2,(y0+y1)/2)});
 }
 return out;
}
function renderBlock(bi,TT,s,key,e){
 if(!e)e={c:document.createElement('canvas')};
 e.c.width=bi.w;e.c.height=bi.h;
 const cx=e.c.getContext('2d');g=cx;cx.setTransform(1,0,0,1,-bi.gx,-bi.gy);cx.lineCap='round';
 const order=[];for(let y=bi.y0;y<bi.y1;y++)for(let x=bi.x0;x<bi.x1;x++)order.push([D(x+.5,y+.5),x,y]);
 order.sort((a,b)=>a[0]-b[0]);
 for(const [,x,y] of order)tile(x,y,TT,s);
 e.key=key;GCACHE.set(bi.k,e);return e;
}

/* ---------- Natur ---------- */
export const TREE={0:['#58b947','#2f8a3c'],1:['#4aa53c','#2a7d36'],2:['#e58a2c','#2f7a3c'],3:['#9bb08f','#2f6e45']};
function conifer(fx,fy,sz,col,snowy){
 ell(fx+3,fy,10*sz,4*sz,'rgba(0,0,0,.22)');
 rect(fx-2*sz,fy-8*sz,2*sz,8*sz,'#7a5232');rect(fx,fy-8*sz,2*sz,8*sz,'#563820');
 for(let i=0;i<3;i++){const w=(13-i*3.3)*sz,by=fy-7*sz-i*8*sz,ty=by-15*sz;
  poly([[fx-w,by],[fx,ty],[fx,by+3*sz]],shade(col,.05));poly([[fx,by+3*sz],[fx,ty],[fx+w,by]],shade(col,-.3));
  if(snowy)poly([[fx-w*.45,ty+7*sz],[fx,ty],[fx+w*.45,ty+7*sz],[fx,ty+5*sz]],'#f4f8fb')}
}
function leafy(fx,fy,sz,col,season){
 ell(fx+3,fy,11*sz,4.5*sz,'rgba(0,0,0,.22)');
 rect(fx-2*sz,fy-12*sz,2*sz,12*sz,'#7a5232');rect(fx,fy-12*sz,2*sz,12*sz,'#563820');
 if(season===3){line([fx,fy-12*sz],[fx-7*sz,fy-22*sz],'#6a4a30',2*sz);line([fx,fy-14*sz],[fx+6*sz,fy-24*sz],'#563820',2*sz);line([fx,fy-12*sz],[fx,fy-26*sz],'#6a4a30',2*sz);return}
 const cy=fy-21*sz;ball(fx,cy,11*sz,col);circ(fx-4*sz,cy-4*sz,4*sz,shade(col,.22));ball(fx-6*sz,cy+4*sz,6*sz,shade(col,-.05));
}
function rock(fx,fy,sz,col){
 ell(fx+2,fy+1,12*sz,4*sz,'rgba(0,0,0,.2)');
 const a=[fx-11*sz,fy],b=[fx-8*sz,fy-7*sz],c=[fx-1*sz,fy-14*sz],d=[fx+7*sz,fy-8*sz],e=[fx+11*sz,fy],m=[fx+1*sz,fy+2*sz];
 poly([a,b,c,m],shade(col,.05));poly([m,c,d,e],shade(col,-.28));poly([b,c,[fx-3*sz,fy-7*sz]],shade(col,.3));
}
/* Vorgezeichnete Bildchen (Bäume, Felsen, Gebäude aus der Ferne): einmal zeichnen, dann nur noch drawImage.
   Maßstab in Viertel-Oktaven, damit sie scharf bleiben, ohne bei jedem Zoomschritt neu zu entstehen. */
const SPR=new Map();let sprSc=1;
function sprite(key,x0,y0,w,h,fn){
 const k=key+'@'+sprSc;let e=SPR.get(k);
 if(!e){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*sprSc));c.height=Math.max(1,Math.ceil(h*sprSc));
  const x=c.getContext('2d'),o=g;g=x;x.setTransform(sprSc,0,0,sprSc,-x0*sprSc,-y0*sprSc);x.lineCap='round';try{fn()}finally{g=o}
  e={c,x0,y0,w,h};SPR.set(k,e)}
 e.u=frameNo;return e;
}
const blit=(e,ax,ay)=>g.drawImage(e.c,ax+e.x0,ay+e.y0,e.w,e.h);
const szb=sz=>Math.round(sz*20)/20;
function natureAt(x,y,t,s,list,far){
 /* Überblick aus großer Höhe: ein einfacher Baumtupfer je Feld */
 if(far){if(t===FOREST){const [fx,fy]=P(x+.5,y+.5);list.push([D(x+.5,y+.5),()=>blit(sprite('f'+s,-19,-21,38,28,()=>{ell(0,-6,15,11,TREE[s][1]);ell(-3,-9,9,7,TREE[s][0])}),fx,fy)])}return}
 if(t===FOREST){
  for(let i=0;i<2;i++){
   if(GFX.detail<1&&hs(x,y,i+90)<.5)continue;
   const ox=.28+.44*i+(hs(x,y,i+3)-.5)*.2,oy=.3+.4*((i+(hs(x,y,7)>.5?1:0))%2)+(hs(x,y,i+5)-.5)*.2,sz=.8+.35*hs(x,y,i+11);
   const con=hs(x,y,i+13)<.3,[fx,fy]=P(x+ox,y+oy);
   const z=szb(sz);list.push([D(x+ox,y+oy),()=>blit(con?sprite('c'+z+s,-20,-52,42,58,()=>conifer(0,0,z,TREE[s][1],s===3)):sprite('l'+z+s,-20,-44,42,50,()=>leafy(0,0,z,TREE[s][0],s)),fx,fy)]);
  }
 }else if(t===STONE){
  for(let i=0;i<2;i++){const ox=.3+.4*i,oy=.35+.3*((i+1)%2),sz=.7+.4*hs(x,y,i+2),[fx,fy]=P(x+ox,y+oy);const z=szb(sz);list.push([D(x+ox,y+oy),()=>blit(sprite('r'+z,-16,-20,34,26,()=>rock(0,0,z,'#b0a58e')),fx,fy)])}
 }
}

/* ---------- Gebäude ---------- */
function damage(b,time){
 if(b.hp>=b.max*.5)return;
 const c=P(b.x+b.s/2,b.y+b.s/2,(BH[b.k]||20)*.7);
 for(let i=0;i<3;i++){const f=(time*1.3+i/3)%1;g.globalAlpha=(1-f)*.6;circ(c[0]+Math.sin(i*2+time)*6,c[1]-f*26,4+f*7,'#4a4a4a')}g.globalAlpha=1;
 if(b.hp<b.max*.3)for(let i=0;i<2;i++){const fl=Math.sin(time*12+i*3)*2;poly([[c[0]-6+i*8,c[1]+6],[c[0]-3+i*8,c[1]-7+fl],[c[0]+i*8,c[1]+6]],i?'#ffb02e':'#ff6a1e')}
}
function fence(x0,y0,x1,y1,col='#8a5d36'){
 const posts=[];const add=(ax,ay,bx,by)=>{for(let i=0;i<=4;i++)posts.push([ax+(bx-ax)*i/4,ay+(by-ay)*i/4])};
 add(x0,y0,x1,y0);add(x1,y0,x1,y1);add(x0,y1,x1,y1);add(x0,y0,x0,y1);
 for(const [a,b,c,d] of [[x0,y0,x1,y0],[x0,y0,x0,y1],[x1,y0,x1,y1],[x0,y1,x1,y1]])for(const z of [3,7])line(P(a,b,z),P(c,d,z),col,1.5);
 for(const [px,py] of posts)line(P(px,py,0),P(px,py,10),shade(col,-.2),2.2);
}
export function cowSprite(fx,fy,bob){
 const body='#f4f1ea',spot='#2b2b2b';
 ell(fx,fy+1,12,4,'rgba(0,0,0,.22)');
 for(const lx of [-8,-4,4,8])rect(fx+lx,fy-6,2.5,6,shade(body,-.4));
 poly([[fx-12,fy-6+bob],[fx+8,fy-6+bob],[fx+8,fy-16+bob],[fx-12,fy-16+bob]],body);
 poly([[fx-12,fy-16+bob],[fx+8,fy-16+bob],[fx+6,fy-18+bob],[fx-10,fy-18+bob]],shade(body,.2));
 rect(fx-8,fy-15+bob,6,5,spot);rect(fx+1,fy-11+bob,5,4,spot);
 poly([[fx+7,fy-19+bob],[fx+15,fy-19+bob],[fx+15,fy-10+bob],[fx+7,fy-10+bob]],shade(body,-.08));
 rect(fx+13,fy-13+bob,3,3,'#f3b3b3');rect(fx+11,fy-17+bob,2,2,'#222');
 line([fx+8,fy-19+bob],[fx+6,fy-23+bob],'#eee',2);line([fx+14,fy-19+bob],[fx+16,fy-23+bob],'#eee',2);
}
const THATCH='#c9a85a',WATTLE='#a8784a',TIMBER='#6a4a30';
const PLASTER='#efe6d2',TILE='#b5533a',TUFF='#c8bca2';
function column(x,y,z,h,c='#fbf7ee'){prism(x-.06,y-.06,x+.06,y+.06,z,h,c);prism(x-.09,y-.09,x+.09,y+.09,z+h,2,shade(c,-.08))}
function amphora(x,y,z,col='#c8643a'){const p=P(x,y,z);ell(p[0],p[1]-5,3,5,col);rect(p[0]-1,p[1]-12,2,3,shade(col,-.2))}
/* der Köbes mit blauer Schürze und Kranz vor der Schänke */
function koebes(x,y,time,v){
 const k=P(x,y),sw=Math.sin(time*2+v*5)*1.5;g.save();g.translate(k[0]+sw,k[1]);
 ell(0,1,5,2,'rgba(0,0,0,.25)');rect(-2.5,-11,5,9,'#f4f0e6');rect(-2.5,-6,5,6,'#2a4a9a');circ(0,-13,2.6,'#f0c9a0');
 rect(-2.5,-2,2,3,'#2a2a2a');rect(.5,-2,2,3,'#2a2a2a');
 ell(6,-9,4.5,1.6,'#8a6a3a');for(const gx of [4,6,8])rect(gx-.8,-13,1.6,4,'#f2c040');g.restore();
}
/* Zeichnungen aus public/draw/<feature>.js: k → fn(b,o,h). Neue Features hier nur registrieren */
const DRAW={...DRAW_WASSER,...DRAW_VERT,...DRAW_BRAU};
const DH={get g(){return g},P,poly,line,circ,ell,rect,prism,gable,pyramid,faceX,faceY,smoke,shade,mix,hs,fence,flag,column,amphora,cowSprite,koebes};
export function drawBuilding(b,o){
 const {time,season}=o,x=b.x,y=b.y,s=b.s,v=hs(b.id,3);
 if(b.k!=='farm'&&b.k!=='harbor'&&b.k!=='leitung')shadowB(x+.1,y+.1,x+s-.1,y+s-.1);
 const th=themaBild(b.k); /* Baustil der Epoche */
 if(th)th(b,o,DH);else switch(b.k){
 case'hut':{
  const lv=b.lv||0;
  if(lv===0){prism(x+.22,y+.3,x+.78,y+.82,0,9,mix(WATTLE,'#8a6a45',v));pyramid(x+.18,y+.26,x+.82,y+.86,9,15,THATCH,.05);faceY(x+.42,x+.58,y+.82,0,7,'#3b2414')}
  else if(lv===1){const al=v>.5;
   prism(x+.1,y+.24,x+.9,y+.8,0,11,mix(WATTLE,'#b08454',v));gable(x+.1,y+.24,x+.9,y+.8,11,12,THATCH,WATTLE,al);
   faceY(x+.42,x+.58,y+.8,0,8,'#3b2414');line(P(x+.1,y+.8,5),P(x+.9,y+.8,5),TIMBER,1.2)}
  else if(lv===2){prism(x+.08,y+.2,x+.92,y+.84,0,4,'#a39c8c');prism(x+.1,y+.22,x+.9,y+.82,4,11,'#e8dcc0');
   for(const fx of [.1,.5,.9])line(P(x+fx,y+.82,4),P(x+fx,y+.82,15),TIMBER,1.6);
   gable(x+.1,y+.22,x+.9,y+.82,15,13,'#b5533a','#e8dcc0',v>.5);faceY(x+.42,x+.58,y+.82,4,12,'#3b2414');
   smoke(x+.7,y+.4,30,time+v*3,2)}
  else if(lv===3){/* Domus: weiß verputzt, Ziegeldach um das Atrium */
   prism(x+.06,y+.1,x+.94,y+.9,0,3,TUFF);prism(x+.08,y+.12,x+.92,y+.88,3,11,mix(PLASTER,'#f2d9b0',v));
   faceY(x+.42,x+.58,y+.88,3,12,'#5a3020');for(const fx of [.2,.72])faceY(x+fx,x+fx+.08,y+.88,8,11,'#3a2a20');
   pyramid(x+.08,y+.12,x+.92,y+.88,14,8,TILE);ell(...P(x+.5,y+.5,21),4,2,'#3a5a7a')}
  else if(lv===4){/* Insula: Läden unten, zwei verputzte Stockwerke, flaches Ziegeldach */
   prism(x+.06,y+.08,x+.94,y+.92,0,10,'#b5704a');for(const fx of [.14,.42,.7])faceY(x+fx,x+fx+.18,y+.92,0,7,'#4a2a1a');
   prism(x+.08,y+.1,x+.92,y+.9,10,18,mix(PLASTER,'#e8c890',v));line(P(x+.08,y+.9,19),P(x+.92,y+.9,19),'#a88a6a',1);
   for(const z of [12,21])for(const fx of [.16,.38,.6,.8])faceY(x+fx,x+fx+.08,y+.9,z,z+4,'#3a2a20');
   for(const fy of [.25,.5,.75])faceX(x+.92,y+fy,y+fy+.08,21,25,'#2a1a14');
   pyramid(x+.06,y+.08,x+.94,y+.92,28,6,TILE);line(P(x+.08,y+.9,10),P(x+.92,y+.9,10),'#7a4a2a',2)}
  if(b.res<=1&&lv===0){g.globalAlpha=.3;circ(...P(x+.5,y+.5,20),3,'#000');g.globalAlpha=1}
  break}
 case'lager':{
  for(const [px,py] of [[.3,.3],[1.7,.3],[.3,1.3],[1.7,1.3]])prism(x+px-.05,y+py-.05,x+px+.05,y+py+.05,0,7,'#5e3b1f');
  prism(x+.25,y+.25,x+1.75,y+1.35,7,15,'#9b6b3e');gable(x+.2,y+.2,x+1.8,y+1.4,22,16,THATCH,'#9b6b3e');
  faceY(x+.85,x+1.15,y+1.35,7,18,'#3b2414');
  prism(x+.3,y+1.5,x+.6,y+1.8,0,7,'#b07d47');prism(x+.7,y+1.55,x+.95,y+1.8,0,6,'#c08d57');
  amphora(x+1.3,y+1.65,0);amphora(x+1.55,y+1.6,0,'#d07a46');amphora(x+1.75,y+1.75,0,'#b8553a');
  break}
 case'fisher':{
  prism(x+.15,y+.2,x+.6,y+.65,0,11,WATTLE);pyramid(x+.1,y+.15,x+.65,y+.7,11,13,THATCH);
  for(const px of [.7,.95])line(P(x+px,y+.25,0),P(x+px,y+.25,16),TIMBER,1.6);
  line(P(x+.7,y+.25,14),P(x+.95,y+.25,14),TIMBER,1.2);
  for(let i=0;i<3;i++){const p=P(x+.74+i*.08,y+.25,12);poly([[p[0],p[1]],[p[0]-1.5,p[1]+6],[p[0]+1.5,p[1]+6]],'#9ab8c8')}
  const bt=P(x+.6,y+.9);ell(bt[0],bt[1],14,4,'#6a4a30');ell(bt[0],bt[1]-1,11,2.5,'#8a6a45');
  g.strokeStyle='rgba(220,220,200,.6)';g.lineWidth=.8;for(let i=0;i<4;i++){const q=P(x+.25+i*.1,y+.9);line(q,[q[0]+4,q[1]+5],'rgba(220,220,200,.6)',.8)}
  break}
 case'wood':{
  prism(x+.12,y+.18,x+.68,y+.76,0,14,'#8b5a33');
  for(const z of [3.5,7,10.5]){line(P(x+.12,y+.76,z),P(x+.68,y+.76,z),'#5e3b1f');line(P(x+.68,y+.76,z),P(x+.68,y+.18,z),'#4a2d16')}
  gable(x+.12,y+.18,x+.68,y+.76,14,11,'#6e4a2c','#8b5a33',false);faceY(x+.32,x+.48,y+.76,0,9,'#3b2414');
  for(let i=0;i<3;i++){const ly=y+.3+i*.17;prism(x+.74,ly,x+.96,ly+.13,0,4,'#9a6436');const e=P(x+.96,ly+.065,2);ball(e[0],e[1],2.6,'#e0b37a')}
  break}
 case'farm':{
  /* Felder (Streifen je Jahreszeit und Fortschritt), Gehöft in der Ecke, Kuh auf der Weide */
  const crop=season===3?'#8a7a5a':season===2?'#d9b24a':season===1?'#c9c64a':'#7cc04a';
  poly([P(x+.05,y+.05),P(x+1.95,y+.05),P(x+1.95,y+1.95),P(x+.05,y+1.95)],'#7c5432');
  for(let i=0;i<6;i++){const f=.1+i*.3;poly([P(x+.1,y+f),P(x+1.2,y+f),P(x+1.2,y+f+.18),P(x+.1,y+f+.18)],season===3?'#6e5232':crop)}
  if(season!==3)for(let j=0;j<6;j++)for(let i=0;i<5;i++){const p=P(x+.18+i*.22,y+.18+j*.3),h=4+(b.prog||0)*.6;line(p,[p[0]-1,p[1]-h],shade(crop,-.15),1.2)}
  fence(x+1.3,y+1.1,x+1.92,y+1.92);
  prism(x+1.3,y+.12,x+1.9,y+.9,0,12,WATTLE);gable(x+1.3,y+.12,x+1.9,y+.9,12,13,THATCH,WATTLE,false);
  const c=P(x+1.6,y+1.55);cowSprite(c[0],c[1],Math.sin(time*2+b.id)*.6);
  break}
 case'bakery':{
  prism(x+.12,y+.2,x+.62,y+.8,0,12,'#c8a070');gable(x+.12,y+.2,x+.62,y+.8,12,12,THATCH,'#c8a070',false);
  const o=P(x+.8,y+.55);g.fillStyle='#a8603a';g.beginPath();g.ellipse(o[0],o[1],9,12,0,Math.PI,0);g.fill();ell(o[0],o[1],9,4,'#8a4a2a');
  ell(o[0]+1,o[1]-2,3,3,`rgba(255,${150+Math.sin(time*8)*40|0},40,.9)`);
  smoke(x+.8,y+.5,14,time,3);
  break}
 case'clay':{
  const c=P(x+.45,y+.5);ell(c[0],c[1],22,10,'#6a4020');ell(c[0],c[1]+1,17,7,'#4a2a14');
  prism(x+.7,y+.62,x+.95,y+.92,0,6,'#b5651d');prism(x+.68,y+.1,x+.95,y+.38,0,9,WATTLE);pyramid(x+.66,y+.08,x+.97,y+.4,9,8,THATCH);
  line(P(x+.3,y+.8),P(x+.15,y+.6,14),'#7a5232',1.8);
  break}
 case'potter':{
  prism(x+.12,y+.15,x+.58,y+.6,0,11,WATTLE);pyramid(x+.08,y+.11,x+.62,y+.64,11,12,THATCH);
  const k=P(x+.78,y+.7);g.fillStyle='#9a4a2a';g.beginPath();g.ellipse(k[0],k[1],10,16,0,Math.PI,0);g.fill();ell(k[0],k[1],10,4,'#7a3a1a');
  ell(k[0],k[1]-4,3,4,`rgba(255,${120+Math.sin(time*6)*40|0},40,.85)`);smoke(x+.78,y+.7,16,time,2);
  amphora(x+.25,y+.85,0);amphora(x+.4,y+.9,0,'#d88a56');
  break}
 case'quarry':{
  rock(...P(x+.35,y+.45),1.1,'#b0a58e');rock(...P(x+.7,y+.3),.8,'#a89c84');
  prism(x+.55,y+.7,x+.85,y+.92,0,5,'#c8bca2');prism(x+.6,y+.72,x+.8,y+.9,5,4,'#d6cab0');
  line(P(x+.2,y+.85,0),P(x+.2,y+.85,22),TIMBER,2);line(P(x+.2,y+.85,22),P(x+.5,y+.6,22),TIMBER,1.6);
  break}
 case'tavern':{
  /* Schänke: Flechtwerkhaus, Fass, Schild mit Krug; davor der Köbes mit blauer Schürze und Kranz */
  prism(x+.12,y+.12,x+.7,y+.62,0,11,mix(WATTLE,'#9a6a3a',v));gable(x+.12,y+.12,x+.7,y+.62,11,11,THATCH,WATTLE,true);
  faceY(x+.34,x+.48,y+.62,0,8,'#3b2414');smoke(x+.5,y+.3,26,time+v*3,2);
  const f=P(x+.82,y+.3);ell(f[0],f[1]+1,6,3,'rgba(0,0,0,.25)');rect(f[0]-5,f[1]-11,10,11,'#8a5a2a');line([f[0]-5,f[1]-8],[f[0]+5,f[1]-8],'#4a3020',1.2);line([f[0]-5,f[1]-3],[f[0]+5,f[1]-3],'#4a3020',1.2);
  const sg=P(x+.7,y+.66,14);line(P(x+.7,y+.62,8),sg,TIMBER,1.5);rect(sg[0]-1,sg[1]-1,9,7,'#e8d8b0');rect(sg[0]+2,sg[1]+.5,3,4,'#e8a33a');
  if(b.wk)koebes(x+.62,y+.88,time,v);
  break}
 case'well':{
  const c=P(x+.5,y+.5);ell(c[0],c[1],13,6.5,'#8e877a');ell(c[0],c[1]-5,13,6.5,'#a8a090');ell(c[0],c[1]-5,9,4.5,'#1a3a5a');
  for(const px of [.2,.8])line(P(x+px,y+.5,4),P(x+px,y+.5,20),TIMBER,2);
  poly([P(x+.12,y+.3,19),P(x+.88,y+.3,19),P(x+.88,y+.7,19),P(x+.12,y+.7,19)],THATCH);
  line(P(x+.5,y+.5,18),P(x+.5,y+.5,9),'#ddd',1);rect(c[0]-2,c[1]-12,4,4,'#7a5232');
  break}
 case'market':{
  const cols=['#e4483b','#3b7de4','#e4b33b','#46b04a'];
  [[.15,.15],[1.05,.15],[.15,1.05],[1.05,1.05]].forEach(([a,c],i)=>{
   prism(x+a,y+c,x+a+.75,y+c+.5,0,7,'#a0703f');
   for(const [px,py] of [[a,c],[a+.75,c],[a,c+.75],[a+.75,c+.75]])line(P(x+px,y+py,0),P(x+px,y+py,17),'#6a4a30',1.6);
   prism(x+a-.03,y+c-.03,x+a+.78,y+c+.78,17,2,cols[i],shade(cols[i],.25));
   const f=P(x+a+.4,y+c+.25,8);for(let k=0;k<3;k++)circ(f[0]-6+k*6,f[1],2.5,['#ffcf3a','#e85a3a','#9ad04a'][k]);
  });
  break}
 case'pferdestall':drawStall(g,b,time,{P,prism,gable,faceY,line,TIMBER,THATCH});break;
 case'watch':{
  for(const [px,py] of [[.2,.2],[.8,.2],[.2,.8],[.8,.8]])line(P(x+px,y+py,0),P(x+px,y+py,34),TIMBER,2.6);
  line(P(x+.2,y+.8,4),P(x+.8,y+.8,28),'#5e3b1f',1.4);line(P(x+.8,y+.8,4),P(x+.8,y+.2,28),'#4a2d16',1.4);
  prism(x+.1,y+.1,x+.9,y+.9,34,7,'#8a5d36');pyramid(x+.1,y+.1,x+.9,y+.9,41,14,THATCH);
  flag(x+.5,y+.5,55,10,o.pcol||'#c33',time);
  break}
 case'harbor':{
  poly([P(x,y),P(x+2,y),P(x+2,y+2),P(x,y+2)],'#7a5a38');
  for(let i=0;i<8;i++){const f=i*.25;line(P(x+f,y,2),P(x+f,y+2,2),'#5e4228',1)}
  prism(x+.1,y+.1,x+.8,y+.8,2,14,'#9b6b3e');gable(x+.1,y+.1,x+.8,y+.8,16,12,THATCH,'#9b6b3e');
  line(P(x+1.5,y+.5,2),P(x+1.5,y+.5,40),TIMBER,3);line(P(x+1.5,y+.5,38),P(x+1.9,y+1.3,30),TIMBER,2);line(P(x+1.9,y+1.3,30),P(x+1.9,y+1.3,14),'#ddd',1);
  prism(x+1.75,y+1.2,x+2,y+1.45,10,4,'#b07d47');
  const bt=P(x+1.2,y+1.6);ell(bt[0],bt[1],26,7,'#5a3a20');ell(bt[0],bt[1]-2,22,5,'#8a6a45');line([bt[0],bt[1]-2],[bt[0],bt[1]-34],TIMBER,2);
  poly([[bt[0]+1,bt[1]-32],[bt[0]+16,bt[1]-14],[bt[0]+1,bt[1]-10]],'#e8dcc0');
  amphora(x+1.1,y+.3,2);amphora(x+1.25,y+.35,2,'#d07a46');
  break}
 case'altar':{
  prism(x+.05,y+.05,x+1.95,y+1.95,0,4,'#c8bca2');prism(x+.3,y+.3,x+1.7,y+1.7,4,4,'#d6cab0');
  prism(x+.65,y+.7,x+1.35,y+1.3,8,14,'#efe6d2');prism(x+.6,y+.65,x+1.4,y+1.35,22,3,'#e2d6be');
  for(const [px,py] of [[.4,.4],[1.6,.4],[.4,1.6],[1.6,1.6]]){prism(x+px-.08,y+py-.08,x+px+.08,y+py+.08,8,26,'#fbf7ee');prism(x+px-.12,y+py-.12,x+px+.12,y+py+.12,34,3,'#e6dfcf')}
  const f=P(x+1,y+1,26);for(let i=0;i<3;i++){const fl=Math.sin(time*10+i*2)*2;poly([[f[0]-6+i*5,f[1]],[f[0]-3+i*5,f[1]-12+fl],[f[0]+i*5,f[1]]],i===1?'#ffd23a':'#ff7a1e')}
  g.globalAlpha=.3+Math.sin(time*2)*.1;circ(f[0],f[1]-6,12,'#fff3b0');g.globalAlpha=1;
  break}
 case'glass':{/* Glashütte: Werkhaus, Kuppelofen mit grünem Glühen, Glasflaschen */
  prism(x+.1,y+.12,x+.55,y+.6,0,11,PLASTER);gable(x+.1,y+.12,x+.55,y+.6,11,9,TILE,PLASTER,false);
  const k=P(x+.75,y+.6);g.fillStyle='#8a6a5a';g.beginPath();g.ellipse(k[0],k[1],10,14,0,Math.PI,0);g.fill();ell(k[0],k[1],10,4,'#6a4a3a');
  ell(k[0],k[1]-4,3,4,`rgba(120,${220+Math.sin(time*6)*30|0},200,.9)`);smoke(x+.75,y+.6,15,time,2);
  for(let i=0;i<3;i++){const p=P(x+.2+i*.12,y+.85,0);ell(p[0],p[1]-4,2.4,4,['#8fd8d0','#5ab0a8','#b8e8e0'][i]);rect(p[0]-.8,p[1]-10,1.6,3,'#5ab0a8')}
  break}
 case'weinhandel':case'oelhandel':{/* Kontor am Rhein: Steinlager mit Ziegeldach, Amphoren am Kai */
  const ac=b.k==='weinhandel'?['#8a3a4a','#a84a5a']:['#b8a04a','#c8b45a'];
  prism(x+.08,y+.08,x+.7,y+.6,0,13,TUFF);gable(x+.08,y+.08,x+.7,y+.6,13,9,TILE,TUFF);faceY(x+.3,x+.46,y+.6,0,9,'#3b2414');
  for(let i=0;i<4;i++)amphora(x+.2+(i%2)*.16+(i>1?.4:0),y+.78+(i%2)*.08,0,ac[i%2]);
  prism(x+.78,y+.15,x+.95,y+.32,0,5,'#9b6b3e');
  break}
 case'thermen':{/* Thermen: Badehalle mit Kuppel, Becken mit Dampf */
  prism(x+.05,y+.05,x+1.95,y+1.95,0,3,TUFF);
  prism(x+.15,y+.15,x+1.15,y+1.2,3,16,PLASTER);pyramid(x+.15,y+.15,x+1.15,y+1.2,19,8,TILE);
  const dm=P(x+.65,y+.68,27);g.fillStyle='#d6cab0';g.beginPath();g.ellipse(dm[0],dm[1],12,10,0,Math.PI,0);g.fill();
  for(const fx of [.3,.55,.8])faceY(x+fx,x+fx+.1,y+1.2,8,15,'#3a4a5a');
  poly([P(x+1.3,y+.3,3),P(x+1.85,y+.3,3),P(x+1.85,y+1.85,3),P(x+1.3,y+1.85,3)],'#c8bca2');
  poly([P(x+1.38,y+.38,3.5),P(x+1.77,y+.38,3.5),P(x+1.77,y+1.77,3.5),P(x+1.38,y+1.77,3.5)],'#4aa0c8');
  poly([P(x+.3,y+1.35,3),P(x+1.15,y+1.35,3),P(x+1.15,y+1.8,3),P(x+.3,y+1.8,3)],'#5ab0d0');
  smoke(x+1.55,y+1,8,time,3,'#f4f4f4');
  break}
 case'aqua':{/* Eifelwasserleitung: Bögen aus Tuff, oben die Rinne */
  for(let i=0;i<5;i++){const px=x+.1+i*.45;prism(px,y+.8,px+.16,y+1.2,0,30,TUFF)}
  for(let i=0;i<4;i++){const px=x+.26+i*.45;prism(px,y+.8,px+.29,y+1.2,22,8,TUFF)}
  prism(x+.05,y+.75,x+1.95,y+1.25,30,6,'#b0a58e');poly([P(x+.05,y+.88,36),P(x+1.95,y+.88,36),P(x+1.95,y+1.12,36),P(x+.05,y+1.12,36)],'#4aa0c8');
  const c=P(x+1.6,y+1.6);ell(c[0],c[1],12,6,'#a8a090');ell(c[0],c[1]-3,9,4.5,'#4aa0c8');
  break}
 case'praet':{/* Praetorium: Palast auf Sockel, Säulenhalle zum Rhein, Ziegeldach, Fahne */
  prism(x+.05,y+.05,x+2.95,y+2.95,0,5,TUFF);
  prism(x+.3,y+.3,x+2.7,y+1.7,5,22,PLASTER);gable(x+.3,y+.3,x+2.7,y+1.7,27,12,TILE,PLASTER);
  for(let i=0;i<8;i++)column(x+.4+i*.3,y+2.1,5,18);
  prism(x+.3,y+1.9,x+2.7,y+2.3,23,4,'#e2d6be');for(let i=0;i<6;i++)faceY(x+.5+i*.36,x+.62+i*.36,y+1.7,12,20,'#3a2a20');
  prism(x+.2,y+.2,x+.8,y+.8,5,34,PLASTER);pyramid(x+.2,y+.2,x+.8,y+.8,39,8,TILE);flag(x+.5,y+.5,47,14,'#b02a2a',time);
  break}
 case'nordtor':{/* Nordtor: zwei Türme, Bogen dazwischen, Zinnen */
  for(const ty of [.1,1.3]){prism(x+.2,y+ty,x+1.8,y+ty+.6,0,42,TUFF);for(let i=0;i<4;i++)prism(x+.25+i*.42,y+ty+.05,x+.45+i*.42,y+ty+.55,42,5,'#b0a58e')}
  prism(x+.3,y+.7,x+1.7,y+1.3,26,14,'#d6cab0');faceX(x+1.7,y+.75,y+1.25,0,22,'#3a2a1a');
  for(let i=0;i<3;i++)prism(x+.35+i*.5,y+.75,x+.6+i*.5,y+1.25,40,4,'#b0a58e');
  flag(x+1,y+.4,47,12,o.pcol||'#b02a2a',time);
  break}
 case'roemerturm':{/* Römerturm: runder Turm, Mosaikbänder aus hellem und dunklem Stein, Zinnen */
  const c=P(x+.5,y+.5);g.fillStyle='#c8bca2';g.fillRect(c[0]-13,c[1]-44,26,44);ell(c[0],c[1],13,6.5,'#b0a58e');
  for(const z of [10,20,30])for(let i=0;i<6;i++){rect(c[0]-12+i*4,c[1]-z-3,2,3,i%2?'#7a5a3a':'#efe6d2')}
  rect(c[0]+4,c[1]-44,9,44,'rgba(0,0,0,.18)');ell(c[0],c[1]-44,13,6.5,'#d6cab0');for(let i=0;i<5;i++)rect(c[0]-12+i*5.5,c[1]-50,3,6,'#b0a58e');
  break}
 case'kapitol':{/* Kapitol: Tempel auf hohem Podium, Säulen, Giebel */
  prism(x+.05,y+.05,x+1.95,y+1.95,0,8,TUFF);prism(x+.5,y+.35,x+1.5,y+1.4,8,22,'#efe6d2');
  for(let i=0;i<4;i++)column(x+.45+i*.37,y+1.7,8,22);for(const cy of [.5,.9,1.3])column(x+1.62,y+cy,8,22);
  prism(x+.35,y+.3,x+1.65,y+1.85,30,4,'#e2d6be');gable(x+.35,y+.3,x+1.65,y+1.85,34,12,TILE,'#f4ecd8',false);
  for(let i=0;i<3;i++)prism(x+.7+i*.2,y+1.85,x+.9+i*.2,y+1.95,0,8-i*2.5,'#d6cab0');
  break}
 default:if(BAU[b.k])BAU[b.k](TL,b,o);else if(DRAW[b.k])DRAW[b.k](b,o,DH);
 }
 if(b.ok&512&&b.k==='hut')DRAW._krank(b,o,DH);
 damage(b,time);
}
/* Wall und Tor: Erdwall mit Palisade; Tor hat eine Öffnung */
function drawWall(x,y,TT,gate){
 prism(x+.08,y+.08,x+.92,y+.92,0,6,'#7a6a48',shade('#6f9a44',0));
 const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>inb(x+a,y+b)&&(TT[id(x+a,y+b)]===WALL||TT[id(x+a,y+b)]===GATE));
 const posts=[];
 if(n[0]||n[1]||!(n[2]||n[3]))for(let i=0;i<5;i++)posts.push([.1+i*.2,.5]);
 if(n[2]||n[3])for(let i=0;i<5;i++)posts.push([.5,.1+i*.2]);
 for(const [a,b] of posts){if(gate&&Math.abs(a-.5)+Math.abs(b-.5)<.3)continue;const p=P(x+a,y+b,6);rect(p[0]-1.6,p[1]-14,3.2,14,'#7a5232');poly([[p[0]-1.6,p[1]-14],[p[0],p[1]-17],[p[0]+1.6,p[1]-14]],'#5e3b1f')}
 if(gate){const a=P(x+.3,y+.5,6),b=P(x+.7,y+.5,6);line([a[0],a[1]-18],[b[0],b[1]-18],'#5e3b1f',3)}
}

/* ---------- Menschen ---------- */
function humanA(col,skin,hat,a={}){
 const sw=a.sw||0,b=a.bob||0;
 rect(-4+sw,-8,3,8,'#3b2a20');rect(1-sw,-8,3,8,'#2b1d15');
 poly([[-6,-7+b],[0,-7+b],[0,-20+b],[-5,-20+b]],col);poly([[0,-7+b],[6,-7+b],[5,-20+b],[0,-20+b]],shade(col,-.28));
 if(a.sack){ball(-7,-11+b,3.8,a.sack);rect(-8,-15+b,2,2,'#6b4a2b')}
 ball(0,-25+b,5.5,skin);
 if(hat)poly([[-6,-27+b],[6,-27+b],[4,-31+b],[-4,-31+b]],hat);
 if(a.hair)poly([[-6,-26+b],[6,-26+b],[5,-31+b],[-5,-31+b]],a.hair);
 if(a.tool){const sx=4,sy=-17+b,ex=sx+Math.sin(a.ang)*a.len,ey=sy-Math.cos(a.ang)*a.len;line([sx,sy],[ex,ey],a.stem,2.4);if(a.head)circ(ex,ey,a.hs,a.head)}
 if(a.shield){ell(-6,-14+b,4,7,a.shield);ell(-6,-14+b,1.5,2,shade(a.shield,-.4))}
}
/* Träger: laufen entlang ihres Weges, tragen einen Sack in der Farbe der Ware */
function drawCarrier(c,time){
 if(c.v){drawVehicle(TL,c,time,GCOL[c.g]||'#a0703a');return}
 const [fx,fy]=P(c.x,c.y),t=time*10+c.id;
 ell(fx,fy,7,3,'rgba(0,0,0,.25)');
 g.save();g.translate(fx,fy);g.scale(.75,.75);if(c.flip)g.scale(-1,1);
 humanA('#c9a46a','#f0c9a0',null,{sw:Math.sin(t)*2,bob:Math.abs(Math.sin(t))*1.4,sack:GCOL[c.g]||'#a0703a',hair:'#6a4a2a'});
 g.restore();
}
/* Priester: weiße Kutte, Flamme über dem Kopf; gelber Ring, wenn ausgewählt */
function drawPriest(p,time,on){
 const [fx,fy]=P(p.x,p.y),t=time*9;
 if(on){g.strokeStyle='#ffe066';g.lineWidth=2.5;g.beginPath();g.ellipse(fx,fy,13,6.5,0,0,7);g.stroke()}
 ell(fx,fy,8,3.5,'rgba(0,0,0,.25)');
 g.save();g.translate(fx,fy);g.scale(.85,.85);if(p.fx<0)g.scale(-1,1);
 humanA('#f1ead8','#f0c9a0','#e0b040',{sw:p.mv?Math.sin(t)*2:0,bob:p.mv?Math.abs(Math.sin(t))*1.4:0,tool:1,ang:.15,len:20,stem:'#8a6a45',head:'#ffb02e',hs:2.6});
 g.restore();
 const a=.55+Math.sin(time*3)*.25;g.globalAlpha=a;circ(fx,fy-34,3,'#ffd23a');circ(fx,fy-36,1.6,'#fff3b0');g.globalAlpha=1;
}
/* Regimenter: Männer in Formation (Linie = 2 Reihen, Keil = Dreieck), Blickrichtung fx/fy */
export function formation(r){
 const n=r.men,fx=r.fx,fy=r.fy,rx=-fy,ry=fx,sp=.3,o=[];
 if(r.form==='wedge'){let row=0,k=0;while(k<n){for(let i=0;i<=row&&k<n;i++,k++){const side=(i-row/2)*sp;o.push([r.x+fx*(.6-row*sp)+rx*side,r.y+fy*(.6-row*sp)+ry*side])}row++}}
 else{const cols=Math.ceil(n/2);for(let k=0;k<n;k++){const row=k%2,col=Math.floor(k/2),side=(col-(cols-1)/2)*sp;o.push([r.x+fx*(.15-row*sp)+rx*side,r.y+fy*(.15-row*sp)+ry*side])}}
 return o;
}
function drawMan(x,y,r,time,i,pcol){
 if(r.reit){const [sx,sy]=P(x,y),[ax]=P(r.x+r.fx,r.y+r.fy),[bx]=P(r.x,r.y);return drawRider(g,sx,sy,r,time,i,pcol,ax<bx)}
 const [sx,sy]=P(x,y),t=time*9+i*1.7+r.id,mv=r.mv,fight=r.eng&&!r.rout;
 g.save();g.translate(sx,sy);g.scale(.62,.62);
 const [ax]=P(r.x+r.fx,r.y+r.fy),[bx]=P(r.x,r.y);if(ax<bx)g.scale(-1,1);
 ell(0,1,8,3.5,'rgba(0,0,0,.25)');
 const ang=fight?.6+Math.sin(t*1.3)*1.2:r.rout?-.5:.15;
 if(r.side)humanA('#6a5a3a','#e8c090',null,{sw:mv?Math.sin(t)*2:0,bob:mv?Math.abs(Math.sin(t))*1.4:0,tool:1,ang,len:15,stem:'#7a5232',head:'#c8d0d4',hs:2,shield:'#9a3a2a',hair:'#c89a4a'});
 else humanA('#b8a070','#f0c9a0','#8a939b',{sw:mv?Math.sin(t)*2:0,bob:mv?Math.abs(Math.sin(t))*1.4:0,tool:1,ang,len:17,stem:'#a07a4a',head:'#d5dde2',hs:2,shield:pcol||'#c8a040'});
 g.restore();
}

/* ---------- Effekte ---------- */
export const FXL=[];
export function fxAt(x,y,z,n,o={}){
 if(FXL.length>400)return;
 for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(o.s||1)*(.4+Math.random()*.6);
  FXL.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:(o.up||1)*(20+Math.random()*30),g:o.g??3,l:o.l||.5,m:o.l||.5,c:o.c||'#fff',r:o.r||2})}
}
export function fxText(x,y,z,t,c){FXL.push({txt:t,x,y,z,vx:0,vy:0,vz:18,g:0,l:1.4,m:1.4,c:c||'#fff'})}
export function fxStep(dt){
 stepArrows(dt);
 for(const p of FXL){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*20*dt}
 for(let i=FXL.length-1;i>=0;i--)if(FXL[i].l<=0)FXL.splice(i,1);
}
function drawFX(){
 for(const p of FXL){
  const [sx,sy]=P(p.x,p.y,p.z),a=Math.max(0,Math.min(1,p.l/p.m));
  g.globalAlpha=a;
  if(p.txt){g.font='bold 13px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000a';g.fillText(p.txt,sx+1,sy+1);g.fillStyle=p.c;g.fillText(p.txt,sx,sy)}
  else circ(sx,sy,p.r*(.4+a*.6),p.c);
 }
 g.globalAlpha=1;
}

/* Abdeckungsfarben für die Kartenansichten */
export const OVC={supply:'#ffd23a',health:'#3ab0ff',safety:'#ff5a4a',joy:'#ff8ad8'};
/* Ein Bild: Boden (gekachelt), Overlays, Objekte nach Tiefe, Effekte */
export function render(ctx,st){
 const {vw,vh,cam,TT,ZN,FL,R,S,time,sel,season,dpr,BORN}=st;
 g=ctx;frameNo++;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(st.gl)ctx.clearRect(0,0,vw,vh); /* Boden und Himmel liegen darunter (gl/ground.js) */
 else{const bg=ctx.createLinearGradient(0,0,0,vh);bg.addColorStop(0,'#1b4a6e');bg.addColorStop(1,'#123552');ctx.fillStyle=bg;ctx.fillRect(0,0,vw,vh)}
 if(!R)return;
 const vk=VIEW.a.toFixed(4)+'|'+VIEW.k.toFixed(3);
 if(vk!==infoKey){infoKey=vk;infos=makeInfos()}
 ctx.translate(vw/2,vh/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
 const hw=vw/2/cam.z+80,hh=vh/2/cam.z+120;
 const vis=(sx,sy)=>Math.abs(sx-cam.x)<hw&&Math.abs(sy-cam.y)<hh;
 const cs=[[cam.x-hw,cam.y-hh],[cam.x+hw,cam.y-hh],[cam.x-hw,cam.y+hh],[cam.x+hw,cam.y+hh]].map(([a,b])=>toWorld(a,b));
 const x0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[0])))),x1=Math.min(W-1,Math.ceil(Math.max(...cs.map(c=>c[0])))),
       y0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[1])))),y1=Math.min(H-1,Math.ceil(Math.max(...cs.map(c=>c[1]))));
 /* Boden: vorgerenderte Blöcke. Während gedreht oder geneigt wird, passen die Blöcke nicht mehr:
    dann jedes Feld direkt zeichnen, damit sich die ganze Karte auf einmal dreht. Steht die Ansicht still,
    werden alle sichtbaren Blöcke im selben Bild neu gebaut (kein Nachziehen einzelner Felder). */
 if(vk!==lastVk){lastVk=vk;stillN=0}else stillN++;
 const key=groundVer+'|'+season+'|'+vk;
 const blocks=infos.filter(bi=>bi.gx<cam.x+hw&&bi.gx+bi.w>cam.x-hw&&bi.gy<cam.y+hh&&bi.gy+bi.h>cam.y-hh).sort((a,b)=>a.d-b.d);
 const fits=e=>e&&e.key.endsWith('|'+vk);
 /* Passen Blöcke nicht zur Ansicht: Felder direkt zeichnen und im Stillstand höchstens 4 Blöcke pro Bild
    neu bauen. Früher wurden alle sichtbaren Blöcke im selben Bild gebaut – rausgezoomt fast die ganze Karte auf einmal. */
 if(st.gl){}
 else if(blocks.some(bi=>!fits(GCACHE.get(bi.k)))){
  if(stillN>=3){let n=4;for(const bi of blocks){const e=GCACHE.get(bi.k);if(!fits(e)){renderBlock(bi,TT,season,key,e).used=frameNo;if(!--n)break}else e.used=frameNo}g=ctx}
  const order=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const [sx,sy]=P(x+.5,y+.5);if(vis(sx,sy))order.push([D(x+.5,y+.5),x,y])}
  order.sort((a,b)=>a[0]-b[0]);
  for(const [,x,y] of order)tile(x,y,TT,season);
 }else{
  let budget=3;
  for(const bi of blocks){
   let e=GCACHE.get(bi.k);
   if(!fits(e))e=renderBlock(bi,TT,season,key,e);              /* neue Ansicht: sofort */
   else if(e.key!==key&&budget>0){budget--;e=renderBlock(bi,TT,season,key,e)}   /* nur Inhalt geändert */
   e.used=frameNo;ctx.drawImage(e.c,bi.gx,bi.gy);
  }
 }
 sprSc=2**(Math.round(Math.log2(cam.z*dpr)*4)/4);
 if(SPR.size>600)for(const [k,e] of SPR)if(frameNo-e.u>60)SPR.delete(k);
 g=ctx;
 if(GCACHE.size>140)for(const [k,e] of GCACHE)if(frameNo-e.used>40)GCACHE.delete(k);
 ctx.lineCap='round';
 const list=[],ov=st.overlay,COV=st.COV,paint=st.paint,far=cam.z<.3;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const c=id(x,y),t=TT[c],[sx,sy]=P(x+.5,y+.5);if(!vis(sx,sy))continue;
  if(!st.gl){
  if(!far&&(t===WATER||t===BACH||t===FORD)){const ph=(time*.5+hs(x,y,3))%1,p=P(x+.25+.5*hs(x,y,4),y+.3+.4*ph);g.globalAlpha=Math.sin(ph*Math.PI)*.6;line([p[0]-5,p[1]],[p[0]+5,p[1]],'#e6f6ff',1.5);g.globalAlpha=1}
  if(ZN[c]&&!st.TB[c]){diamond(x,y,'#ffe680',.22,.08);g.strokeStyle='rgba(255,230,128,.55)';g.lineWidth=1;g.beginPath();for(const [a,b] of [[.1,.1],[.9,.1],[.9,.9],[.1,.9]]){const q=P(x+a,y+b);g.lineTo(q[0],q[1])}g.closePath();g.stroke()}
  if(ov&&ov!=='flood'&&COV&&COV[ov][c]&&t!==WATER)diamond(x,y,OVC[ov],.28);
  if(ov==='flood'&&st.BT[c]===AUE)diamond(x,y,'#3a7cff',.3);
  if(FL[c]){const w=Math.sin(time*2+x*.7+y*.3)*.05;diamond(x,y,'#2f86c8',.72+w)}
  }
  if(t===WALL||t===GATE)list.push([D(x+.5,y+.5),()=>drawWall(x,y,TT,t===GATE)]);
  natureAt(x,y,t,season,list,far);
 }
 stadtbild(st);rasterGuide(TL,st);
 /* geplant = gelb, gerade gezogen = grün/rot */
 if(paint)for(const [c,ok,pl] of paint){const x=c%W,y=c/W|0;diamond(x,y,pl?'#ff9a1e':ok?'#7dff8a':'#ff5a4a',pl?.62:.45,.04)}
 const selSet=new Set(sel),useSpr=cam.z<.7&&stillN>2;
 /* Bau-Vorschau */
 const gh=st.ghost;
 if(gh){
  const gs=BUILD[gh.k].s,col=gh.ok?'#7dff8a':'#ff5a4a',pts=[[gh.x,gh.y],[gh.x+gs,gh.y],[gh.x+gs,gh.y+gs],[gh.x,gh.y+gs]];
  const d=BUILD[gh.k];
  if(d.r){g.globalAlpha=.18;g.fillStyle=OVC[d.cov];g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,q=P(gh.x+gs/2+Math.cos(a)*d.r,gh.y+gs/2+Math.sin(a)*d.r);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.fill();g.globalAlpha=1}
  g.globalAlpha=.38;poly(pts.map(([a,c])=>P(a,c)),col);g.globalAlpha=1;
  g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();pts.forEach(([a,c],i)=>{const q=P(a,c);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.stroke();
  list.push([D(gh.x+gs/2,gh.y+gs/2)+.01,()=>{g.globalAlpha=.6;drawBuilding({id:0,k:gh.k,x:gh.x,y:gh.y,s:gs,hp:1,max:1,lv:0},{time,season});g.globalAlpha=1}]);
 }
 for(const b of R.blds){
  const [sx,sy]=P(b.x+b.s/2,b.y+b.s/2);if(!vis(sx,sy))continue;
  const bk=BORN.get(b.id),kb=bk===undefined?1:Math.min(1,Math.max(.05,(time-bk)/.5)),be=1-(1-kb)**3;
  if(selSet.has(b.id)){g.strokeStyle='#ffe066';g.lineWidth=2.5;g.beginPath();for(const [a,c] of [[0,0],[b.s,0],[b.s,b.s],[0,b.s]]){const q=P(b.x+a,b.y+c);g.lineTo(q[0],q[1])}g.closePath();g.stroke()}
  const o={time,season,pcol:PCOL[0]};
  list.push([D(b.x+b.s/2,b.y+b.s/2),()=>{
   if(be<1){g.save();g.translate(sx,sy);g.scale(be,be);g.translate(-sx,-sy);drawBuilding(b,o);g.restore()}
   else if(useSpr&&b.hp>=b.max){const s2=b.s*TW*.75+34,top=((BH[b.k]||20)+60+b.s*TH*.6)*Math.max(1,VIEW.k),bot=b.s*TH*.75*Math.max(1,VIEW.k)+16;
    const qa=Math.round(VIEW.a/.05)*.05,qk=Math.round(VIEW.k/.02)*.02; /* beim Drehen: Bild nur alle 3° neu */
    blit(sprite(['b',b.id,b.k,b.lv,b.res<=1,b.wk,b.prog,b.st,b.ok,b.tx,season,THEMA.era,qa,qk].join(),-s2,-top,2*s2,top+bot,()=>{const a0=VIEW.a,k0=VIEW.k;VIEW.a=qa;VIEW.k=qk;
     try{const q=P(b.x+b.s/2,b.y+b.s/2);g.translate(-q[0],-q[1]);drawBuilding(b,o)}finally{VIEW.a=a0;VIEW.k=k0}}),sx,sy)}
   else drawBuilding(b,o)}]);
 }
 for(const c of R.trips){const [sx,sy]=P(c.x,c.y);if(vis(sx,sy))list.push([D(c.x,c.y),()=>drawCarrier(c,time)])}
 if(R.pr){const p=R.pr,[sx,sy]=P(p.x,p.y);if(vis(sx,sy))list.push([D(p.x,p.y)+.3,()=>drawPriest(p,time,selSet.has('pr'))])}
 for(const r of R.regs){
  const [sx,sy]=P(r.x,r.y);if(!vis(sx,sy))continue;
  const pc=r.side?null:PCOL[r.owner]||PCOL[0];
  if(selSet.has(r.id)){
   g.strokeStyle='#ffe066';g.lineWidth=2.5;g.beginPath();g.ellipse(sx,sy,46,23,0,0,7);g.stroke();
   if(Math.hypot(r.tx-r.x,r.ty-r.y)>.6){const q=P(r.tx,r.ty);g.setLineDash([6,5]);line([sx,sy],q,'#ffe066',2);g.setLineDash([])}
   if(!r.side)drawPost(g,P,r,STANCE[r.st]||STANCE.def);
   const a=P(r.x+r.fx*1.4,r.y+r.fy*1.4);line([sx,sy],a,'rgba(255,224,102,.8)',3);
  }
  formation(r).forEach(([mx,my],i)=>list.push([D(mx,my),()=>drawMan(mx,my,r,time,i,pc)]));
  list.push([D(r.x,r.y)+.5,()=>{ /* Banner und Moral */
   const p=P(r.x,r.y,0);
   if(!r.side){line([p[0],p[1]],[p[0],p[1]-40],'#3a2a1a',1.6);poly([[p[0],p[1]-40],[p[0]+12,p[1]-37],[p[0],p[1]-31]],pc)}
   const w=30;rect(p[0]-w/2-1,p[1]-50,w+2,5,'#000a');rect(p[0]-w/2,p[1]-49,w*Math.max(0,r.morale/100),3,r.rout?'#ff5a4a':r.side?'#ff9a6a':'#7ee55a');
   if(r.rout){g.font='bold 11px system-ui';g.textAlign='center';g.fillStyle='#fff';g.fillText('flieht!',p[0],p[1]-54)}
  }]);
 }
 list.sort((a,b)=>a[0]-b[0]);
 for(const [,f] of list)f();
 drawFX();drawArrows(g,P);
 const bar=(x,y,w,f,c)=>{rect(x-w/2-1,y-1,w+2,5,'#000a');rect(x-w/2,y,w*Math.max(0,f),3,c)};
 for(const b of R.blds)if(b.hp<b.max){const [sx,sy]=P(b.x+b.s/2,b.y+b.s/2,(BH[b.k]||20)+8);if(vis(sx,sy))bar(sx,sy,18+b.s*10,b.hp/b.max,'#7ee55a')}
}
/* Gebäude unter einem Bildpunkt (inkl. Dach) für Antippen */
export function buildingAt(blds,px,py){
 let best=null,bd=-1e9;
 for(const b of blds){
  const pts=[[b.x,b.y],[b.x+b.s,b.y],[b.x,b.y+b.s],[b.x+b.s,b.y+b.s]].map(([x,y])=>iso(x,y));
  const l=Math.min(...pts.map(q=>q[0])),r=Math.max(...pts.map(q=>q[0])),top=Math.min(...pts.map(q=>q[1]))-(BH[b.k]||20),bot=Math.max(...pts.map(q=>q[1])),dd=D(b.x+b.s/2,b.y+b.s/2);
  if(px>=l+6&&px<=r-6&&py>=top&&py<=bot-4&&dd>bd){bd=dd;best=b}
 }
 return best;
}

/* Stadtbild: Umrisse der freien Wahrzeichen-Bauplätze (immer), Mauerlinie ab der Römerzeit oder beim Wallziehen */
function stadtbild(st){
 const TB=st.TB,TT=st.TT,a=.75+.25*Math.sin(st.time*2.5);
 if(st.S&&st.S.era>=1)for(const c of ringCells())if(!TB[c]&&TT[c]!==WALL&&TT[c]!==GATE){const x=c%W,y=c/W|0;diamond(x,y,'#e0902a',.6*a,.1)}
 for(const [k,s] of Object.entries(SITES)){const n=BUILD[k].s;if(st.R&&st.R.blds.some(b=>b.k===k))continue; /* Umriss, bis das Wahrzeichen steht – auch über alten Gebäuden */
  const pts=[[0,0],[n,0],[n,n],[0,n]].map(([i,j])=>P(s.x+i,s.y+j)),path=()=>{g.beginPath();pts.forEach(q=>g.lineTo(q[0],q[1]));g.closePath()};
  g.globalAlpha=.35*a;poly(pts,'#ffb02e');g.globalAlpha=1;
  path();g.lineWidth=5;g.strokeStyle='rgba(60,30,0,.55)';g.stroke();g.setLineDash([8,5]);path();g.lineWidth=2.5;g.strokeStyle='#ffc23a';g.lineDashOffset=-st.time*8;g.stroke();g.setLineDash([]);
  const q=P(s.x+n/2,s.y+n/2);circ(q[0],q[1],12,'rgba(40,20,0,.55)');g.font='15px system-ui';g.textAlign='center';g.fillText(BUILD[k].i,q[0],q[1]+5)}
}
/* Vorschaubild eines Gebäudes für Knöpfe und Übersichten: das echte Spielbild, ungedreht, auf einem Stück Wiese.
   Wird einmal gezeichnet und als Bild-URL gemerkt. */
const THUMB=new Map();
export function thumb(k,lv=0){
 const key=k+lv+'|'+THEMA.era;if(THUMB.has(key))return THUMB.get(key);
 const d=BUILD[k];if(!d)return'';
 const s=d.s,C=s===1?84:150,Z=2,c=document.createElement('canvas');c.width=c.height=C*Z;
 const old=g,va=VIEW.a,vk=VIEW.k;VIEW.a=0;VIEW.k=1;
 g=c.getContext('2d');g.setTransform(Z,0,0,Z,0,0);g.translate(C/2,C*.78-s*16);
 const x=W/2,y=H/2,gr=k==='harbor'||k==='fisher'?'#5aa0c8':'#7ccb55';
 poly([P(x-.15,y-.15),P(x+s+.15,y-.15),P(x+s+.15,y+s+.15),P(x-.15,y+s+.15)],shade(gr,-.25));
 poly([P(x-.15,y-.15),P(x+s+.15,y-.15),P(x+s+.15,y+s+.15),P(x-.15,y+s+.15)].map(([a,b])=>[a,b-2]),gr);
 try{drawBuilding({id:7,k,x,y,s,hp:1,max:1,lv,res:4,wk:1,prog:6},{time:1.3,season:1,pcol:'#c33'})}catch{}
 g=old;VIEW.a=va;VIEW.k=vk;
 const u=c.toDataURL();THUMB.set(key,u);return u;
}
/* Ortsbild für die Weltkarte: mehrere Gebäude [k,lv,dx,dy] auf n×n Feldern im Baustil der Epoche era, ohne Boden. Canvas mit der Bodenmitte in (w/2, h·.62) */
const OBILD=new Map();
export function ortsbild(name,liste,n,era){
 const key=name+'|'+era;if(OBILD.has(key))return OBILD.get(key);
 const c=document.createElement('canvas');c.width=n*TW;c.height=n*TW*.9;
 const old=g,va=VIEW.a,vk=VIEW.k,ve=THEMA.era;VIEW.a=0;VIEW.k=1;THEMA.era=era;
 g=c.getContext('2d');const x=W/2-n/2,y=H/2-n/2,m=P(W/2,H/2);g.translate(c.width/2-m[0],c.height*.62-m[1]);
 liste.map(([k,lv,dx,dy],i)=>({id:7+i,k,lv,x:x+dx,y:y+dy,s:BUILD[k].s,hp:1,max:1,res:4,wk:1,prog:6,st:0})).sort((a,b)=>a.x+a.y+a.s-b.x-b.y-b.s).forEach(b=>{try{drawBuilding(b,{time:1.3,season:1,pcol:'#c33'})}catch{}});
 g=old;VIEW.a=va;VIEW.k=vk;THEMA.era=ve;OBILD.set(key,c);return c;
}
/* ---------- Zusatz-Zeichnungen aus public/draw/: bekommen hier die Werkzeuge ---------- */
const TL={get g(){return g},P,poly,line,circ,ell,rect,prism,gable,pyramid,faceY,faceX,fence,smoke,shade,mix,humanA,hs};
Object.assign(BH,BAU_H);
