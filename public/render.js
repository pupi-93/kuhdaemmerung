/* Kuhdämmerung – Iso-Renderer im Low-Poly-Stil (45°-Kamera, 2:1-Rauten).
   Boden wird in eine Offscreen-Leinwand vorgerendert, Objekte (Bäume, Gebäude,
   Einheiten) werden jedes Bild nach Tiefe (x+y) sortiert gezeichnet. */
import {W,H,SEASON,SNOW,GRASS,FOREST,STONE,GOLD,WATER,CANAL,TRAP,BUILD,id,inb,watered} from './sim.js';
import {GFX} from './gfx.js';

export const TW=64,TH=32,LH=9,WD=6;
export const PCOL=['#ffcf3a','#3ad0ff'];
/* Blickfeld: a = Drehung um die Kartenmitte (Rad), k = Neigung (1 = Standard, kleiner = flacher, größer = senkrechter) */
export const VIEW={a:0,k:1};
const CX=W/2,CY=H/2;
export const iso=(x,y,z=0)=>{const dx=x-CX,dy=y-CY,c=Math.cos(VIEW.a),s=Math.sin(VIEW.a),rx=dx*c-dy*s,ry=dx*s+dy*c;return[(rx-ry)*TW/2,(rx+ry)*TH/2*VIEW.k-z*VIEW.k]};
export const toWorld=(sx,sy)=>{const a=sx/(TW/2),b=sy/(TH/2*VIEW.k),rx=(a+b)/2,ry=(b-a)/2,c=Math.cos(VIEW.a),s=Math.sin(VIEW.a);return[CX+rx*c+ry*s,CY-rx*s+ry*c]};
/* Tiefe für die Malreihenfolge: größer = näher am Betrachter */
export const D=(x,y)=>{const dx=x-CX,dy=y-CY,c=Math.cos(VIEW.a),s=Math.sin(VIEW.a);return dx*(c+s)+dy*(c-s)};
/* Bildschirmrechteck der Karte [minX,maxX,minY,maxY] für die Kamera-Begrenzung */
export function bounds(){const p=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>iso(x,y));return[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]}
/* ungefähre Gebäudehöhe in px (für Antippen und Lebensbalken) */
export const BH={center:62,house:32,farm:6,lumber:30,mine:28,store:30,barracks:36,mill:40,pasture:14,smithy:44,wall:22,tower:66,market:24,stable:40,academy:60,workshop:34,temple:48,nest:70,lair:34};

const hs=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
const SH=new Map();
function shade(c,f){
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
function ball(x,y,r,c){ /* Kugel mit Licht links oben, Schatten rechts */
 circ(x,y,r,c);g.fillStyle=shade(c,-.22);g.beginPath();g.arc(x,y,r,-Math.PI/2,Math.PI/2);g.fill();
}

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
function flag(x,y,z,h,col,t){
 const a=P(x,y,z),b=P(x,y,z+h);line(a,b,'#3a2a1a',1.6);
 const w=Math.sin(t*4+x)*2;poly([b,[b[0]+13,b[1]+3+w],[b[0],b[1]+8]],col);
}
function shadowB(x0,y0,x1,y1){if(!GFX.shadows)return;g.globalAlpha=.18;poly([P(x0+.08,y0+.12),P(x1+.18,y0+.12),P(x1+.18,y1+.22),P(x0+.08,y1+.22)],'#000');g.globalAlpha=1}

/* ---------- Boden ---------- */
/* Der Boden ist flach. Er wird einmal von oben gesehen (T px je Feld) in eine Leinwand gemalt und dann per
   affiner Abbildung (Drehung + Neigung + Zoom) auf den Bildschirm gelegt. Drehen und Neigen kosten dadurch
   nichts und sind immer sauber. Geänderte Felder werden einzeln nachgemalt, ein Jahreszeitenwechsel
   zieht zeilenweise über die Karte. */
const T=32;
let GC=null,gctx=null,gKey='',gRow=H;const gTiles=new Set();
export const groundDirty=c=>{if(c===undefined)gRow=0;else gTiles.add(c)};
const GRASSC=['#7ccb55','#8acb4a','#b9b04a','#e8eef0'];
function groundTop(x,y,t,s,TT){
 if(t===WATER)return s===3?'#8cc0dc':'#2f86c8';
 if(t===CANAL)return'#3b90c4';
 if(y<8)return'#e9f1f6';
 let c=GRASSC[s];
 if(t===FOREST)c=shade(c,-.12);
 if(t===STONE||t===GOLD)c=mix(c,'#a8a294',.5);
 if(t===TRAP)c=mix(c,'#8a6a45',.4);
 let shore=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+a,y+b)&&TT[id(x+a,y+b)]===WATER)shore=1;
 if(shore&&s!==3)c=mix(c,'#e7d391',.55);
 return c;
}
/* Weiches Rauschen über mehrere Felder: erzeugt großflächige Farbflecken wie auf einer echten Wiese */
function vnoise(x,y){
 const sc=5,fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
 const a=hs(ix,iy,77),b=hs(ix+1,iy,77),c=hs(ix,iy+1,77),d=hs(ix+1,iy+1,77),t1=a+(b-a)*u,t2=c+(d-c)*u;
 return t1+(t2-t1)*v;
}
/* Ein Feld von oben malen (Textur-Koordinaten: Feld x,y = Pixel x*T,y*T) */
function tileTop(x,y,TT,s){
 const t=TT[id(x,y)],water=t===WATER||t===CANAL,snow=y<8,X=x*T,Y=y*T,n=hs(x,y);
 const at=(u,v)=>[X+u*T,Y+v*T];
 g.save();g.beginPath();g.rect(X,Y,T,T);g.clip();
 g.fillStyle=shade(groundTop(x,y,t,s,TT),(n-.5)*.08+(vnoise(x,y)-.5)*.24);g.fillRect(X,Y,T,T);
 if(GFX.grid&&!water){g.strokeStyle='rgba(20,36,14,.25)';g.lineWidth=1;g.strokeRect(X+.5,Y+.5,T-1,T-1)}
 if(water){
  for(const [a,b] of [[0,-1],[-1,0],[1,0],[0,1]])if(inb(x+a,y+b)&&![WATER,CANAL].includes(TT[id(x+a,y+b)])){
   const p=a?[a>0?X+T-3:X+3,Y]:[X,b>0?Y+T-3:Y+3],q=a?[p[0],Y+T]:[X+T,p[1]];
   g.globalAlpha=.6;line(p,q,t===CANAL?'#7a5a38':'#d7f1ff',3);g.globalAlpha=1;
  }
  if(t===WATER){g.globalAlpha=.22;ell(X+T/2,Y+T/2,T*.3,T*.3,'#0d4f80');g.globalAlpha=1}
 }else if(snow){
  for(let i=0;i<3;i++){const p=at(.15+.7*hs(x,y,i),.15+.7*hs(x,y,i+9));g.globalAlpha=.5;ell(p[0],p[1],3+4*hs(x,y,i+4),2+3*hs(x,y,i+5),'#c7d9e6');g.globalAlpha=1}
 }else{
  const tuft=shade(GRASSC[s],-.28);
  for(let i=0;i<Math.round(6*GFX.detail);i++){
   const p=at(.1+.8*hs(x,y,i+1),.1+.8*hs(x,y,i+20));
   if(s===3){g.globalAlpha=.8;ell(p[0],p[1],2.5+2*hs(x,y,i),2,'#fff');g.globalAlpha=1;continue}
   line([p[0]-1.5,p[1]+1.5],[p[0]-2.5,p[1]-1.5],tuft,1);line([p[0],p[1]+1.5],[p[0],p[1]-2.5],tuft,1);line([p[0]+1.5,p[1]+1.5],[p[0]+2.5,p[1]-1.5],tuft,1);
  }
  const deco=hs(x,y,40);
  if(s===0&&deco>.55)for(let i=0;i<3;i++){const p=at(.2+.6*hs(x,y,i+50),.2+.6*hs(x,y,i+60));circ(p[0],p[1],1.5,['#fff','#ffe14d','#ff8ec7','#b58cff'][(hs(x,y,i+70)*4)|0])}
  if(s===2&&deco>.4)for(let i=0;i<4;i++){const p=at(.15+.7*hs(x,y,i+50),.15+.7*hs(x,y,i+60));ell(p[0],p[1],2,1.4,['#e0812c','#c9452a','#e8b23a'][i%3])}
  if(deco<.12&&t===GRASS){const p=at(.5,.5);ell(p[0],p[1],4,3,'#9a8f80');ell(p[0]-.7,p[1]-.7,2.6,2,'#b5ab9c')}
 }
 if(t===TRAP){
  const [cx,cy]=at(.5,.5);ell(cx,cy,T*.4,T*.4,'#3a2616');ell(cx,cy,T*.32,T*.32,'#140c06');
  for(let i=0;i<4;i++){const a=i*1.6+.3;circ(cx+Math.cos(a)*T*.26,cy+Math.sin(a)*T*.26,1.6,'#d9c49a')}
 }
 g.restore();
}
/* Textur auf Stand bringen: einzelne Felder sofort, ganze Karte zeilenweise (max. 24 Zeilen je Bild) */
function ensureGround(TT,s){
 if(!GC){GC=document.createElement('canvas');GC.width=W*T;GC.height=H*T;gctx=GC.getContext('2d');gRow=0}
 const key=s+'|'+GFX.grid+'|'+GFX.detail;if(key!==gKey){gKey=key;gRow=0}
 const prev=g;g=gctx;g.lineCap='round';
 if(gRow<H){const end=Math.min(H,gRow+24);for(let y=gRow;y<end;y++)for(let x=0;x<W;x++)tileTop(x,y,TT,s);gRow=end}
 if(gTiles.size){const done=new Set();for(const c of gTiles){const x=c%W,y=c/W|0;for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,cc=id(X,Y);if(inb(X,Y)&&!done.has(cc)){done.add(cc);tileTop(X,Y,TT,s)}}}gTiles.clear()}
 g=prev;
}
/* Nebel: 1 Pixel je Feld, weich hochskaliert – dadurch weiche Nebelränder wie in Age of Empires */
let FOG=null,fctx=null,fimg=null;
function fogCanvas(SEEN,VIS){
 if(!FOG){FOG=document.createElement('canvas');FOG.width=W;FOG.height=H;fctx=FOG.getContext('2d');fimg=fctx.createImageData(W,H);for(let i=0;i<W*H;i++){fimg.data[i*4]=4;fimg.data[i*4+1]=8;fimg.data[i*4+2]=6}}
 const d=fimg.data;for(let i=0;i<W*H;i++)d[i*4+3]=!SEEN[i]?255:VIS[i]?0:125;
 fctx.putImageData(fimg,0,0);return FOG;
}
/* Welt-Feld → Bildschirm ist affin: Textur einmal mit dieser Matrix zeichnen */
function drawFlat(ctx,img,scale){
 const o=P(0,0),ax=P(1,0),ay=P(0,1);
 ctx.save();ctx.transform((ax[0]-o[0])/scale,(ax[1]-o[1])/scale,(ay[0]-o[0])/scale,(ay[1]-o[1])/scale,o[0],o[1]);
 ctx.imageSmoothingEnabled=true;ctx.drawImage(img,0,0);ctx.restore();
}

/* ---------- Natur ---------- */
const TREE={0:['#58b947','#2f8a3c'],1:['#4aa53c','#2a7d36'],2:['#e58a2c','#2f7a3c'],3:['#9bb08f','#2f6e45']};
function conifer(fx,fy,sz,col,snowy){
 ell(fx+3,fy,10*sz,4*sz,'rgba(0,0,0,.22)');
 rect(fx-2*sz,fy-8*sz,2*sz,8*sz,'#7a5232');rect(fx,fy-8*sz,2*sz,8*sz,'#563820');
 for(let i=0;i<3;i++){
  const w=(13-i*3.3)*sz,by=fy-7*sz-i*8*sz,ty=by-15*sz;
  poly([[fx-w,by],[fx,ty],[fx,by+3*sz]],shade(col,.05));
  poly([[fx,by+3*sz],[fx,ty],[fx+w,by]],shade(col,-.3));
  if(snowy)poly([[fx-w*.45,ty+7*sz],[fx,ty],[fx+w*.45,ty+7*sz],[fx,ty+5*sz]],'#f4f8fb');
 }
}
function leafy(fx,fy,sz,col,season){
 ell(fx+3,fy,11*sz,4.5*sz,'rgba(0,0,0,.22)');
 rect(fx-2*sz,fy-12*sz,2*sz,12*sz,'#7a5232');rect(fx,fy-12*sz,2*sz,12*sz,'#563820');
 if(season===3){line([fx,fy-12*sz],[fx-7*sz,fy-22*sz],'#6a4a30',2*sz);line([fx,fy-14*sz],[fx+6*sz,fy-24*sz],'#563820',2*sz);line([fx,fy-12*sz],[fx,fy-26*sz],'#6a4a30',2*sz);return}
 const cy=fy-21*sz;
 ball(fx,cy,11*sz,col);circ(fx-4*sz,cy-4*sz,4*sz,shade(col,.22));
 ball(fx-6*sz,cy+4*sz,6*sz,shade(col,-.05));
}
function rock(fx,fy,sz,col){
 ell(fx+2,fy+1,12*sz,4*sz,'rgba(0,0,0,.2)');
 const a=[fx-11*sz,fy],b=[fx-8*sz,fy-7*sz],c=[fx-1*sz,fy-14*sz],d=[fx+7*sz,fy-8*sz],e=[fx+11*sz,fy],m=[fx+1*sz,fy+2*sz];
 poly([a,b,c,m],shade(col,.05));poly([m,c,d,e],shade(col,-.28));poly([b,c,[fx-3*sz,fy-7*sz]],shade(col,.3));
}
function crystal(fx,fy,sz,col){
 poly([[fx-3*sz,fy],[fx,fy-9*sz],[fx,fy+1]],shade(col,.25));poly([[fx,fy+1],[fx,fy-9*sz],[fx+3*sz,fy]],shade(col,-.2));
}
function natureAt(x,y,t,s,list,time){
 const snowy=y<8||s===3;
 if(t===FOREST){
  for(let i=0;i<2;i++){
   if(GFX.detail<1&&hs(x,y,i+90)<.5)continue;
   const ox=.28+.44*i+(hs(x,y,i+3)-.5)*.2,oy=.3+.4*((i+(hs(x,y,7)>.5?1:0))%2)+(hs(x,y,i+5)-.5)*.2,sz=.8+.35*hs(x,y,i+11);
   const con=y<10||hs(x,y,i+13)<.55,[fx,fy]=P(x+ox,y+oy);
   list.push([D(x+ox,y+oy),()=>con?conifer(fx,fy,sz,TREE[s][1],snowy):leafy(fx,fy,sz,TREE[s][0],s)]);
  }
 }else if(t===STONE||t===GOLD){
  for(let i=0;i<2;i++){
   const ox=.3+.4*i,oy=.35+.3*((i+1)%2),sz=.7+.4*hs(x,y,i+2),[fx,fy]=P(x+ox,y+oy);
   list.push([D(x+ox,y+oy),()=>{rock(fx,fy,sz,t===GOLD?'#8f8778':'#9da1a3');if(t===GOLD){crystal(fx-3,fy-6*sz,sz,'#ffd23a');crystal(fx+4,fy-3*sz,sz*.8,'#ffe680')}if(snowy)ell(fx-2,fy-11*sz,5*sz,2*sz,'#f4f8fb')}]);
  }
 }
}

/* ---------- Gebäude ---------- */
function ctx_ring(x,y,pr){g.strokeStyle='#6ff0ff';g.lineWidth=2;g.globalAlpha=1-pr;g.beginPath();g.ellipse(x,y,6+pr*16,3+pr*8,0,0,7);g.stroke();g.globalAlpha=1}
const WALLC=['#a8784a','#d7aa6c','#aaa59b','#efe6d2','#b65a40'],ROOFC=['#e7c35a','#c9572f','#5c6b7a','#bd3a2f','#34476f'],STONEC=['#9d968a','#a59c8c','#a3a3a0','#b3afa6','#8f8984'];
function damage(b,time){
 if(b.hp>=b.max*.5)return;
 const c=P(b.x+b.s/2,b.y+b.s/2,BH[b.k]*.7);
 for(let i=0;i<3;i++){const f=(time*1.3+i/3)%1;g.globalAlpha=(1-f)*.6;circ(c[0]+Math.sin(i*2+time)*6,c[1]-f*26,4+f*7,'#4a4a4a')}g.globalAlpha=1;
 if(b.hp<b.max*.3)for(let i=0;i<2;i++){const fl=Math.sin(time*12+i*3)*2;poly([[c[0]-6+i*8,c[1]+6],[c[0]-3+i*8,c[1]-7+fl],[c[0]+i*8,c[1]+6]],i?'#ffb02e':'#ff6a1e')}
}
function fence(x0,y0,x1,y1,col='#8a5d36'){
 const posts=[];const add=(ax,ay,bx,by)=>{for(let i=0;i<=4;i++)posts.push([ax+(bx-ax)*i/4,ay+(by-ay)*i/4])};
 add(x0,y0,x1,y0);add(x1,y0,x1,y1);add(x0,y1,x1,y1);add(x0,y0,x0,y1);
 for(const [a,b,c,d] of [[x0,y0,x1,y0],[x0,y0,x0,y1],[x1,y0,x1,y1],[x0,y1,x1,y1]])for(const z of [3,7])line(P(a,b,z),P(c,d,z),col,1.5);
 for(const [px,py] of posts)line(P(px,py,0),P(px,py,10),shade(col,-.2),2.2);
}
function cowSprite(fx,fy,bob,zombie){
 const body=zombie?'#b9d3c4':'#f4f1ea',spot=zombie?'#3d4a48':'#2b2b2b';
 ell(fx,fy+1,12,4,'rgba(0,0,0,.22)');
 for(const lx of [-8,-4,4,8])rect(fx+lx,fy-6,2.5,6,shade(body,-.4));
 poly([[fx-12,fy-6+bob],[fx+8,fy-6+bob],[fx+8,fy-16+bob],[fx-12,fy-16+bob]],body);
 poly([[fx-12,fy-16+bob],[fx+8,fy-16+bob],[fx+6,fy-18+bob],[fx-10,fy-18+bob]],shade(body,.2));
 rect(fx-8,fy-15+bob,6,5,spot);rect(fx+1,fy-11+bob,5,4,spot);
 poly([[fx+7,fy-19+bob],[fx+15,fy-19+bob],[fx+15,fy-10+bob],[fx+7,fy-10+bob]],shade(body,-.08));
 rect(fx+13,fy-13+bob,3,3,zombie?'#ff9aa0':'#f3b3b3');
 line([fx+8,fy-19+bob],[fx+6,fy-23+bob],'#eee',2);line([fx+14,fy-19+bob],[fx+16,fy-23+bob],'#eee',2);
 if(zombie){rect(fx+11,fy-17+bob,2,2,'#3ff')}else rect(fx+11,fy-17+bob,2,2,'#222');
}
export function drawBuilding(b,o){
 const {age,time,pcol}=o,x=b.x,y=b.y,s=b.s,wall=WALLC[age],roof=ROOFC[age],stone=STONEC[age];
 if(b.k!=='farm'&&b.k!=='wall'&&b.k!=='pasture')shadowB(x+.1,y+.1,x+s-.1,y+s-.1);
 switch(b.k){
 case'center':{
  prism(x+.04,y+.04,x+1.96,y+1.96,0,5,stone);
  prism(x+1.22,y+.18,x+1.78,y+.74,5,36,stone);pyramid(x+1.22,y+.18,x+1.78,y+.74,41,16,roof);
  prism(x+.28,y+.4,x+1.72,y+1.7,5,22,wall);gable(x+.28,y+.4,x+1.72,y+1.7,27,18,roof,wall);
  faceY(x+.86,x+1.14,y+1.7,5,18,'#4a2f1d');faceY(x+.9,x+1.1,y+1.7,5,16,'#2a1a10');
  for(const wy of [.65,1.05,1.4])faceX(x+1.72,y+wy-.07,y+wy+.07,13,20,'#ffe9a8');
  for(const wx of [.45,1.4])faceY(x+wx,x+wx+.14,y+1.7,12,19,'#ffe9a8');
  flag(x+1.5,y+.46,57,16,pcol,time);
  break}
 case'house':{
  prism(x+.18,y+.22,x+.82,y+.82,0,14,wall);gable(x+.18,y+.22,x+.82,y+.82,14,13,roof,wall);
  faceY(x+.42,x+.58,y+.82,0,9,'#4a2f1d');faceX(x+.82,y+.42,y+.6,6,11,'#ffe9a8');
  prism(x+.62,y+.3,x+.72,y+.4,20,9,stone);
  break}
 case'store':{
  prism(x+.12,y+.12,x+.72,y+.72,0,14,wall);pyramid(x+.12,y+.12,x+.72,y+.72,14,12,roof);
  faceY(x+.3,x+.54,y+.72,0,10,'#5a3b22');
  prism(x+.74,y+.5,x+.94,y+.7,0,7,'#b07d47');prism(x+.5,y+.76,x+.7,y+.96,0,7,'#c08d57');prism(x+.76,y+.76,x+.94,y+.94,0,6,'#a06a3a');
  break}
 case'lumber':{
  prism(x+.12,y+.18,x+.68,y+.76,0,14,'#8b5a33');
  for(const z of [3.5,7,10.5]){line(P(x+.12,y+.76,z),P(x+.68,y+.76,z),'#5e3b1f');line(P(x+.68,y+.76,z),P(x+.68,y+.18,z),'#4a2d16')}
  gable(x+.12,y+.18,x+.68,y+.76,14,11,'#6e4a2c','#8b5a33',false);
  faceY(x+.32,x+.48,y+.76,0,9,'#3b2414');
  for(let i=0;i<3;i++){const ly=y+.3+i*.17;prism(x+.74,ly,x+.96,ly+.13,0,4,'#9a6436');const e=P(x+.96,ly+.065,2);ball(e[0],e[1],2.6,'#e0b37a')}
  prism(x+.79,y+.4,x+.93,y+.65,4,4,'#8a5a30');
  const st=P(x+.3,y+.9);ell(st[0],st[1]-2,5,2.5,'#d2a46a');rect(st[0]-5,st[1]-2,10,3,'#7a4f2b');line([st[0],st[1]-3],[st[0]+5,st[1]-12],'#6a4a30',1.8);poly([[st[0]+3,st[1]-12],[st[0]+9,st[1]-14],[st[0]+8,st[1]-9]],'#c8d0d4');
  break}
 case'mine':{
  prism(x+.1,y+.1,x+.86,y+.86,0,8,'#8f8a80');pyramid(x+.1,y+.1,x+.86,y+.86,8,16,'#9a958a',0);
  faceY(x+.36,x+.6,y+.86,0,13,'#5a3b22');faceY(x+.4,x+.56,y+.86,0,10,'#1a120c');
  const c=P(x+.9,y+.5);prism(x+.86,y+.4,x+.99,y+.62,2,6,'#6a6e72');circ(c[0]-3,c[1]-8,2,'#ffd23a');circ(c[0]+1,c[1]-9,2,'#a8a8a8');
  line(P(x+.6,y+.95),P(x+.98,y+.95),'#5a4030',1.5);
  break}
 case'barracks':{
  fence(x+.1,y+1.35,x+1.9,y+1.9);
  prism(x+.18,y+.25,x+1.82,y+1.2,0,16,wall);gable(x+.18,y+.25,x+1.82,y+1.2,16,13,roof,wall);
  faceY(x+.9,x+1.15,y+1.2,0,11,'#3b2414');
  const d=P(x+1.5,y+1.62);line([d[0],d[1]],[d[0],d[1]-16],'#7a5232',2);circ(d[0],d[1]-18,4,'#d9c08a');line([d[0]-6,d[1]-12],[d[0]+6,d[1]-12],'#7a5232',2);
  const r=P(x+.45,y+1.6);for(let i=0;i<3;i++)line([r[0]-6+i*5,r[1]],[r[0]-4+i*5,r[1]-15],'#bfc6cc',1.5);
  flag(x+.3,y+.35,29,14,pcol,time);
  break}
 case'stable':{
  fence(x+1.3,y+.1,x+1.92,y+1.9);
  prism(x+.12,y+.2,x+1.22,y+1.78,0,18,'#a13c2c');gable(x+.12,y+.2,x+1.22,y+1.78,18,16,'#5b3b2a','#a13c2c',false);
  faceY(x+.45,x+.88,y+1.78,0,13,'#3b2414');line(P(x+.45,y+1.78,0),P(x+.88,y+1.78,13),'#e8dcc8',1.5);line(P(x+.88,y+1.78,0),P(x+.45,y+1.78,13),'#e8dcc8',1.5);
  prism(x+1.45,y+1.3,x+1.8,y+1.7,0,7,'#e5c454');prism(x+1.5,y+.3,x+1.8,y+.55,0,6,'#e5c454');
  const h=P(x+1.6,y+.95);cowSprite(h[0],h[1],0,false);
  break}
 case'pasture':{
  poly([P(x+.05,y+.05),P(x+1.95,y+.05),P(x+1.95,y+1.95),P(x+.05,y+1.95)],'rgba(110,170,60,.35)');
  fence(x+.06,y+.06,x+1.94,y+1.94);
  for(const [cx,cy,i] of [[.6,.7,0],[1.3,1.35,1],[1.35,.55,2]]){const c=P(x+cx,y+cy);cowSprite(c[0],c[1],Math.sin(time*2+i)*.6,false)}
  break}
 case'mill':{
  prism(x+.22,y+.22,x+.78,y+.78,0,24,wall);pyramid(x+.22,y+.22,x+.78,y+.78,24,14,roof);
  faceY(x+.42,x+.58,y+.78,0,9,'#4a2f1d');
  const h=P(x+.5,y+.86,24);
  for(let i=0;i<4;i++){const a=time*1.4+i*Math.PI/2,ex=h[0]+Math.cos(a)*24,ey=h[1]+Math.sin(a)*24,nx=-Math.sin(a)*4,ny=Math.cos(a)*4;
   poly([[h[0]+Math.cos(a)*5,h[1]+Math.sin(a)*5],[ex,ey],[ex+nx,ey+ny],[h[0]+Math.cos(a)*5+nx,h[1]+Math.sin(a)*5+ny]],'#f3ead6');line(h,[ex,ey],'#7a5232',1.5)}
  circ(h[0],h[1],3,'#5a3b22');
  break}
 case'smithy':{
  prism(x+.14,y+.2,x+.84,y+.8,0,15,'#6f6a66');gable(x+.14,y+.2,x+.84,y+.8,15,10,'#3f3a37','#6f6a66');
  prism(x+.6,y+.3,x+.74,y+.44,15,22,'#8a4b36');
  faceY(x+.34,x+.56,y+.8,0,10,'#2a1a10');faceY(x+.38,x+.52,y+.8,0,6,`rgba(255,${140+Math.sin(time*9)*40|0},40,.9)`);
  const c=P(x+.67,y+.37,38);for(let i=0;i<3;i++){const f=(time*.6+i/3)%1;g.globalAlpha=(1-f)*.55;circ(c[0]+f*8,c[1]-f*28,3+f*7,'#cfcfcf')}g.globalAlpha=1;
  const a=P(x+.88,y+.6);rect(a[0]-5,a[1]-6,10,3,'#2e2e30');rect(a[0]-2,a[1]-3,4,4,'#2e2e30');
  break}
 case'wall':{
  prism(x+.04,y+.04,x+.96,y+.96,0,15,stone);
  for(const [a,c] of [[.04,.04],[.66,.04],[.04,.66],[.66,.66]])prism(x+a,y+c,x+a+.3,y+c+.3,15,5,stone);
  break}
 case'tower':{
  prism(x+.2,y+.2,x+.8,y+.8,0,38,stone);
  faceY(x+.45,x+.55,y+.8,18,28,'#2a2420');faceX(x+.8,y+.45,y+.55,24,32,'#2a2420');
  prism(x+.1,y+.1,x+.9,y+.9,38,6,'#8a5d36');pyramid(x+.1,y+.1,x+.9,y+.9,44,18,roof);
  flag(x+.5,y+.5,62,10,pcol,time);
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
 case'academy':{
  prism(x+.06,y+.06,x+1.94,y+1.94,0,4,'#d9d3c3');
  prism(x+.32,y+.32,x+1.62,y+1.5,4,22,'#f0eadc');
  for(let i=0;i<5;i++){const cx=x+.38+i*.29;prism(cx,y+1.6,cx+.1,y+1.7,4,22,'#fbf7ee')}
  prism(x+.3,y+1.5,x+1.66,y+1.76,26,4,'#e6dfcf');
  const d=P(x+.97,y+.91,30);ell(d[0],d[1],24,12,'#4c93a5');
  g.fillStyle='#5aa7b8';g.beginPath();g.ellipse(d[0],d[1],22,20,0,Math.PI,0);g.fill();
  g.fillStyle=shade('#5aa7b8',-.3);g.beginPath();g.ellipse(d[0],d[1],22,20,0,-Math.PI/2,0);g.lineTo(d[0],d[1]);g.fill();
  line([d[0],d[1]-20],[d[0],d[1]-28],'#e7c35a',2);circ(d[0],d[1]-29,2.5,'#ffd23a');
  break}
 case'workshop':{
  for(const [px,py] of [[.2,.25],[1.8,.25],[.2,1.5],[1.8,1.5]])prism(x+px-.05,y+py-.05,x+px+.05,y+py+.05,0,18,'#6a4a30');
  const c=P(x+1,y+.95);siegeSprite(c[0],c[1],age);
  gable(x+.15,y+.2,x+1.85,y+1.55,18,10,'#7a5a3a','#6a4a30');
  for(let i=0;i<3;i++)prism(x+.3+i*.12,y+1.65,x+.38+i*.12,y+1.95,0,4,'#9a6436');
  break}
 case'temple':{
  prism(x+.04,y+.04,x+1.96,y+1.96,0,5,'#d8cfb8');prism(x+.22,y+.22,x+1.78,y+1.78,5,5,'#e5dcc6');
  prism(x+.45,y+.4,x+1.55,y+1.4,10,18,'#f3ecd9');
  for(let i=0;i<4;i++){const cx=x+.45+i*.33;prism(cx,y+1.5,cx+.11,y+1.6,10,18,'#fffaf0')}
  for(let i=0;i<3;i++){const cy=y+.5+i*.33;prism(x+1.62,cy,x+1.72,cy+.11,10,18,'#fffaf0')}
  gable(x+.38,y+.35,x+1.75,y+1.66,28,13,'#d6a63a','#f3ecd9',false);
  const gl=P(x+1,y+1,46);g.globalAlpha=.35+Math.sin(time*2)*.15;circ(gl[0],gl[1],9,'#fff3b0');g.globalAlpha=1;
  break}
 case'lair':{
  const c=P(x+1,y+1),pr=(time*.7+x*.13)%1;
  ell(c[0],c[1]+4,30,11,'#c9dbe6');ell(c[0],c[1]+2,24,8,'#e6f2f8');
  for(let i=0;i<5;i++){const a=i*1.25+.4,px=c[0]+Math.cos(a)*16,py=c[1]+Math.sin(a)*6,h=14+(i%2)*8;poly([[px-5,py],[px-1,py-h],[px+1,py+1]],'#e2f6ff');poly([[px+1,py+1],[px-1,py-h],[px+5,py]],'#86bfe4')}
  ell(c[0],c[1]-2,14,9,'#0d2233');ctx_ring(c[0],c[1]-2,pr);circ(c[0],c[1]-2,4,'#6ff0ff');
  break}
 case'nest':{
  const spikes=[[.5,.5,40],[2.4,.6,34],[1.5,.4,56],[.6,2.3,36],[2.4,2.3,42],[1.1,1.3,62],[2.0,1.6,50],[1.6,2.5,38],[.4,1.5,30]];
  spikes.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  const orb=P(x+1.5,y+1.6,22);g.globalAlpha=.35;ell(orb[0],orb[1]+20,40,18,'#6ff0ff');g.globalAlpha=1;
  for(const [a,c,h] of spikes){const p=P(x+a,y+c),w=9+h/8;
   poly([[p[0]-w,p[1]],[p[0]-w*.2,p[1]-h],[p[0],p[1]+4]],'#e2f6ff');poly([[p[0],p[1]+4],[p[0]-w*.2,p[1]-h],[p[0]+w,p[1]]],'#86bfe4');}
  const pr=4+Math.sin(time*3)*1.5;circ(orb[0],orb[1],12,'#0d2233');circ(orb[0],orb[1],pr+3,'#2fb8d8');circ(orb[0],orb[1],pr,'#c9ffff');
  break}
 }
 damage(b,time);
}
export function drawFarm(b,TT,time){
 const x=b.x,y=b.y,wet=watered(TT,b);
 poly([P(x+.04,y+.04),P(x+.96,y+.04),P(x+.96,y+.96),P(x+.04,y+.96)],wet?'#5a3a22':'#7c5432');
 poly([P(x+.04,y+.96),P(x+.96,y+.96),P(x+.96,y+.96,-2),P(x+.04,y+.96,-2)],'#4a2f1a');
 for(let i=1;i<5;i++)line(P(x+.08,y+i/5),P(x+.92,y+i/5),wet?'#40281a':'#5e3d22',2);
 if(b.g<=.1)return;
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const p=P(x+.17+i*.22,y+.12+j*.2),h=2+b.g*10,ripe=b.g>=1;
  if(b.plant==='wheat'){const c=ripe?'#f2cf4a':b.g>.6?'#c9c64a':'#8fd05a';line(p,[p[0]-1,p[1]-h],c,1.6);line(p,[p[0]+2,p[1]-h+2],c,1.6);if(b.g>.6)ell(p[0],p[1]-h,1.8,3,c)}
  else{if(ripe)circ(p[0],p[1]-2,3,'#b84ea0');line(p,[p[0]-3,p[1]-h*.7],'#5fbf4a',2);line(p,[p[0]+3,p[1]-h*.7],'#4aa83c',2)}
 }
}

/* ---------- Einheiten ---------- */
/* Menschen: Beine laufen (sw), Körper hüpft (b), Werkzeug schwingt (tool) */
function humanA(col,skin,hat,a={}){
 const sw=a.sw||0,b=a.bob||0;
 rect(-4+sw,-8,3,8,'#3b2a20');rect(1-sw,-8,3,8,'#2b1d15');
 poly([[-6,-7+b],[0,-7+b],[0,-20+b],[-5,-20+b]],col);poly([[0,-7+b],[6,-7+b],[5,-20+b],[0,-20+b]],shade(col,-.28));
 if(a.sack){ball(-7,-11+b,3.6,a.sack);rect(-8,-15+b,2,2,'#6b4a2b')}
 ball(0,-25+b,5.5,skin);
 if(hat)poly([[-6,-27+b],[6,-27+b],[4,-31+b],[-4,-31+b]],hat);
 if(a.eyes){rect(1,-27+b,2,2,a.eyes);rect(-3,-27+b,2,2,a.eyes)}
 if(a.tool){const sx=4,sy=-17+b,ex=sx+Math.sin(a.ang)*a.len,ey=sy-Math.cos(a.ang)*a.len;line([sx,sy],[ex,ey],a.stem,2.4);if(a.head)circ(ex,ey,a.hs,a.head)}
 if(a.bow){const cx=7,cy=-16+b;g.strokeStyle='#e8d5a8';g.lineWidth=2;g.beginPath();g.arc(cx,cy,9,-1.3,1.3);g.stroke();
  const ex=cx+9*Math.cos(1.3),ey=cy+9*Math.sin(1.3);g.strokeStyle='#ddd';g.lineWidth=1;g.beginPath();g.moveTo(ex,ey);g.lineTo(cx-(a.pull||0),cy);g.lineTo(cx+9*Math.cos(-1.3),cy+9*Math.sin(-1.3));g.stroke()}
}
function dogSprite(mv,t){
 const bob=mv?Math.abs(Math.sin(t*12))*1.2:0,sw=mv?Math.sin(t*12)*2:0;
 rect(-5+sw,-5,2,5,'#5a3a20');rect(3-sw,-5,2,5,'#5a3a20');
 rect(-7,-10-bob,14,6,'#9a6a3a');rect(4,-14-bob,6,6,'#9a6a3a');rect(7,-12-bob,2,2,'#111');
 poly([[-7,-10-bob],[-10,-14-bob],[-8,-8-bob]],'#5a3a20');rect(-4,-7-bob,6,3,'#f2ead8');
}
function siegeSprite(fx,fy,age){
 ell(fx,fy+2,16,5,'rgba(0,0,0,.22)');
 poly([[fx-14,fy-4],[fx+12,fy-4],[fx+14,fy-10],[fx-12,fy-10]],'#8a5a30');poly([[fx-12,fy-10],[fx+14,fy-10],[fx+12,fy-12],[fx-14,fy-12]],'#a8743f');
 for(const wx of [-9,8]){circ(fx+wx,fy-2,5,'#3a2a1a');circ(fx+wx,fy-2,2,'#8a6a45')}
 if(age>=4){poly([[fx-6,fy-12],[fx+16,fy-18],[fx+17,fy-13],[fx-5,fy-9]],'#2a2a2e');circ(fx+16,fy-15,3.4,'#111')}
 else{line([fx-2,fy-11],[fx+6,fy-30],'#7a5232',3);circ(fx+6,fy-31,4,'#5a4030');line([fx-8,fy-11],[fx-2,fy-22],'#6a4a30',2)}
}
export function drawUnit(u,o){
 const [fx,fy]=P(u.x,u.y),{time,pcol,sel,flip,age}=o,an=o.an||{},t=time+u.id*.37;
 const mv=an.mv?1:0,hitAge=time-(an.hitT??-9),born=Math.min(1,Math.max(.05,(time-(an.born??-9))/.35));
 if(sel){g.strokeStyle='#ffe066';g.lineWidth=2;g.beginPath();g.ellipse(fx,fy,13,6.5,0,0,7);g.stroke()}
 if(pcol&&!u.z){g.globalAlpha=.75;ell(fx,fy,10,5,pcol);g.globalAlpha=1}
 else ell(fx,fy,9,4,'rgba(0,0,0,.25)');
 g.save();g.translate(fx,fy);g.scale(born,born);if(flip)g.scale(-1,1);
 const k=u.k,bob=mv?Math.abs(Math.sin(t*10))*1.6:Math.sin(t*2)*.3,sw=mv?Math.sin(t*10)*2.2:0,act=an.act;
 const swing=hitAge<.3?(hitAge/.3):0,cyc=t*1.6;
 if(k==='cow'||k==='rcow'){
  cowSprite(0,0,-(mv?Math.abs(Math.sin(t*10))*1.5:0),u.z);
  if(k==='rcow'){g.save();g.translate(-2,-12);humanA('#4b6660','#9fd0b8',null,{eyes:'#3ff',sw,bob:0});g.restore()}
 }
 else if(u.z){humanA('#4b6660','#9fd0b8',null,{eyes:'#3ff',sw,bob})}
 else if(k==='dog')dogSprite(mv,t);
 else if(k==='siege')siegeSprite(0,0,age);
 else if(k==='rider'||k==='knight'){
  const horse=k==='knight'?'#e9e4da':'#8b5a32';
  for(const lx of [-9,-5,5,9])rect(lx,-9,2.5,9+(lx%2?sw:-sw)*.6,shade(horse,-.35));
  poly([[-12,-9],[10,-9],[10,-19],[-12,-19]],horse);poly([[-12,-19],[10,-19],[8,-21],[-10,-21]],shade(horse,.2));
  poly([[8,-21],[15,-27],[18,-22],[12,-15]],shade(horse,-.1));rect(-13,-19,3,9,shade(horse,-.4));
  if(k==='knight')poly([[-12,-9],[8,-9],[8,-14],[-12,-14]],pcol||'#c33');
  g.save();g.translate(-1,-14);humanA(k==='knight'?'#b9c0c7':'#3a5fb0','#f0c9a0',k==='knight'?'#8a939b':pcol,{sw:0,bob:0,tool:true,ang:1.2,len:14,stem:'#c9a06a',head:null});g.restore();
 }else{
  const col={vil:'#d9a441',club:'#b5432f',spear:'#8a6a3a',bow:'#3f8a4a'}[k]||'#888',hat=k==='vil'?'#c7a25a':pcol||'#c33';
  const o2={sw,bob,sack:an.sack};
  if(k==='vil'){
   if(act==='chop'||act==='mine'){o2.tool=1;o2.ang=.9+Math.sin(t*7)*.9;o2.len=11;o2.stem='#6b4a2b';o2.head=act==='chop'?'#c0c8cc':'#9aa0a4';o2.hs=2.5}
   else if(act==='dig'){o2.tool=1;o2.ang=2.6+Math.sin(t*4)*.4;o2.len=11;o2.stem='#6b4a2b';o2.head='#cfd6da';o2.hs=3.2}
   else if(act==='farm'){o2.bob=1.5+Math.abs(Math.sin(t*2.5))*1.5;o2.sw=0;o2.tool=1;o2.ang=.5+Math.sin(t*4)*.7;o2.len=7;o2.stem='#8a6a45';o2.head='#c9d36a';o2.hs=2}
   else{o2.tool=1;o2.ang=.3;o2.len=8;o2.stem='#8a6a45';o2.head='#9aa0a4';o2.hs=2}
  }
  const melee=act==='melee';
  if(k==='club'){o2.tool=1;o2.stem='#8a5a2c';o2.head='#5b3a1f';o2.hs=3;o2.len=12;o2.ang=melee?.6+Math.sin(cyc)*1.6:swing?-.8+swing*3:.5}
  if(k==='spear'){o2.tool=1;o2.stem='#a07a4a';o2.head='#d5dde2';o2.hs=2;o2.len=18;o2.ang=melee?.15+Math.max(0,Math.sin(cyc))*.5:.15}
  if(k==='bow'){o2.bow=1;o2.pull=act==='shoot'?2+2*(.5+.5*Math.sin(cyc*1.3)):0}
  humanA(col,'#f0c9a0',hat,o2);
 }
 if(hitAge>=0&&hitAge<.15){g.globalAlpha=.55*(1-hitAge/.15);circ(0,-14,10,'#ff4a4a');g.globalAlpha=1}
 g.restore();
}

/* ---------- Effekte (Partikel, schwebender Text) ---------- */
export const FXL=[];
export function fxAt(x,y,z,n,o={}){
 if(FXL.length>400)return;
 for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(o.s||1)*(.4+Math.random()*.6);
  FXL.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:(o.up||1)*(20+Math.random()*30),g:o.g??3,l:o.l||.5,m:o.l||.5,c:o.c||'#fff',r:o.r||2})}
}
export function fxText(x,y,z,t,c){FXL.push({txt:t,x,y,z,vx:0,vy:0,vz:18,g:0,l:1.1,m:1.1,c:c||'#fff'})}
export function fxStep(dt){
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

/* Ein Bild: Boden (gekachelt), Nebel, Objekte nach Tiefe, Effekte */
export function render(ctx,st){
 const {vw,vh,cam,TT,TB,relics,R,S,time,sel,face,season,dpr,SEEN,VIS,LOOT,AN,BORN}=st;
 g=ctx;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const bg=ctx.createLinearGradient(0,0,0,vh);bg.addColorStop(0,'#1b4a6e');bg.addColorStop(1,'#123552');ctx.fillStyle=bg;ctx.fillRect(0,0,vw,vh);
 if(!R)return;
 ctx.translate(vw/2,vh/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
 const hw=vw/2/cam.z+80,hh=vh/2/cam.z+120;
 const vis=(sx,sy)=>Math.abs(sx-cam.x)<hw&&Math.abs(sy-cam.y)<hh;
 /* Boden und Nebel: je ein Bild, affin auf die Karte gelegt */
 ensureGround(TT,season);
 drawFlat(ctx,GC,T);
 drawFlat(ctx,fogCanvas(SEEN,VIS),1);
 ctx.lineCap='round';
 /* sichtbarer Ausschnitt in Feldern */
 const cs=[[cam.x-hw,cam.y-hh],[cam.x+hw,cam.y-hh],[cam.x-hw,cam.y+hh],[cam.x+hw,cam.y+hh]].map(([a,b])=>toWorld(a,b));
 const x0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[0])))),x1=Math.min(W-1,Math.ceil(Math.max(...cs.map(c=>c[0])))),
       y0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[1])))),y1=Math.min(H-1,Math.ceil(Math.max(...cs.map(c=>c[1]))));
 const list=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const c=id(x,y),t=TT[c],[sx,sy]=P(x+.5,y+.5);if(!vis(sx,sy))continue;
  if(!SEEN[c])continue;
  if((t===WATER||t===CANAL)&&VIS[c]){const ph=(time*.5+hs(x,y,3))%1,p=P(x+.25+.5*hs(x,y,4),y+.3+.4*ph,-WD);g.globalAlpha=Math.sin(ph*Math.PI)*.6;line([p[0]-5,p[1]],[p[0]+5,p[1]],'#e6f6ff',1.5);g.globalAlpha=1}
  natureAt(x,y,t,season,list,time);
  if(relics.has(c)&&!TB[c]){const a=Math.sin(time*4+x)*.3+.7;list.push([D(x+.5,y+.5),()=>{g.globalAlpha=.35*a;ell(sx,sy,12,6,'#fff3a0');g.globalAlpha=1;g.fillStyle='#ffe680';g.font=`${16*a+4}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText('✦',sx,sy-10-a*4)}])}
  if(LOOT[c]!==undefined&&!TB[c])list.push([D(x+.5,y+.5),()=>{prism(x+.28,y+.3,x+.72,y+.66,0,9,'#8a5a2b','#b07a3c');prism(x+.44,y+.2,x+.56,y+.72,9,3,'#f2d36b')}]);
 }
 const selSet=new Set(sel);
 const pcolOf=p=>S.n>1&&p>=0?PCOL[p]:p>=0?PCOL[0]:null;
 /* Bau-Vorschau: Fläche in Grün (erlaubt) oder Rot (nicht erlaubt) plus durchscheinendes Gebäude */
 const gh=st.ghost;
 if(gh){
  const gs=BUILD[gh.k].s,col=gh.ok?'#7dff8a':'#ff5a4a',pts=[[gh.x,gh.y],[gh.x+gs,gh.y],[gh.x+gs,gh.y+gs],[gh.x,gh.y+gs]];
  g.globalAlpha=.38;poly(pts.map(([a,c])=>P(a,c)),col);g.globalAlpha=1;
  g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();pts.forEach(([a,c],i)=>{const q=P(a,c);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.stroke();
  if(gh.k!=='farm')list.push([D(gh.x+gs/2,gh.y+gs/2)+.01,()=>{g.globalAlpha=.6;drawBuilding({k:gh.k,x:gh.x,y:gh.y,s:gs,hp:1,max:1,p:st.me},{age:S.pl[st.me]?S.pl[st.me].age:0,time,pcol:PCOL[st.me]||'#6ff0ff'});g.globalAlpha=1}]);
 }
 for(const b of R.blds){
  const [sx,sy]=P(b.x+b.s/2,b.y+b.s/2);if(!vis(sx,sy))continue;
  if(b.p<0&&!SEEN[id(b.x,b.y)])continue;
  const bk=BORN.get(b.id),kb=bk===undefined?1:Math.min(1,Math.max(.05,(time-bk)/.5)),be=1-(1-kb)**3;
  if(b.k==='farm'){if(b.bp<1)g.globalAlpha=.45;drawFarm(b,TT,time);g.globalAlpha=1;if(selSet.has(b.id)){g.strokeStyle='#ffe066';g.lineWidth=2;g.beginPath();for(const [a,c] of [[0,0],[1,0],[1,1],[0,1]]){const q=P(b.x+a,b.y+c);g.lineTo(q[0],q[1])}g.closePath();g.stroke()}continue}
  if(selSet.has(b.id)){g.strokeStyle='#ffe066';g.lineWidth=2.5;g.beginPath();for(const [a,c] of [[0,0],[b.s,0],[b.s,b.s],[0,b.s]]){const q=P(b.x+a,b.y+c);g.lineTo(q[0],q[1])}g.closePath();g.stroke()}
  if(b.bp<1){const age=S.pl[b.p]?S.pl[b.p].age:0;list.push([D(b.x+b.s/2,b.y+b.s/2),()=>drawSite(b,age,time,pcolOf(b.p)||'#6ff0ff')]);continue}
  list.push([D(b.x+b.s/2,b.y+b.s/2),()=>{
   if(be<1){const [bx,by]=P(b.x+b.s/2,b.y+b.s/2);g.save();g.translate(bx,by);g.scale(be,be);g.translate(-bx,-by);drawBuilding(b,{age:b.p>=0&&S.pl[b.p]?S.pl[b.p].age:0,time,pcol:pcolOf(b.p)||'#6ff0ff'});g.restore()}
   else drawBuilding(b,{age:b.p>=0&&S.pl[b.p]?S.pl[b.p].age:0,time,pcol:pcolOf(b.p)||'#6ff0ff'})}]);
 }
 const dg=sel.length&&R.units.find(u=>u.id===sel[0]);
 if(dg&&dg.dig)for(const [x,y] of dg.dig){g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();for(const [a,c] of [[.1,.1],[.9,.1],[.9,.9],[.1,.9]]){const q=P(x+a,y+c);g.lineTo(q[0],q[1])}g.closePath();g.stroke();g.setLineDash([])}
 for(const u of R.units){
  const [sx,sy]=P(u.x,u.y);if(!vis(sx,sy))continue;
  if(u.z&&!VIS[id(u.x|0,u.y|0)])continue;
  list.push([D(u.x,u.y),()=>drawUnit(u,{time,pcol:u.z?null:pcolOf(u.p),sel:selSet.has(u.id),flip:face.get(u.id)<0,age:u.p>=0&&S.pl[u.p]?S.pl[u.p].age:0,an:AN.get(u.id)})]);
 }
 list.sort((a,b)=>a[0]-b[0]);
 for(const [,f] of list)f();
 /* Geschosse */
 for(const [ax,ay,bx,by] of R.shots){
  const a=P(ax,ay,18),b=P(bx,by,10),mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-24;
  g.strokeStyle='#fff3b0';g.lineWidth=2;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(mx,my,b[0],b[1]);g.stroke();circ(b[0],b[1],2.5,'#ffe9a0');
 }
 drawFX();
 /* Lebensbalken über allem */
 const bar=(x,y,w,f,c)=>{rect(x-w/2-1,y-1,w+2,5,'#000a');rect(x-w/2,y,w*Math.max(0,f),3,c)};
 for(const b of R.blds)if(b.hp<b.max||b.bp<1){const [sx,sy]=P(b.x+b.s/2,b.y+b.s/2,(b.bp<1?BH[b.k]*Math.max(.2,b.bp):BH[b.k])+8);if(vis(sx,sy)&&(b.p>=0||SEEN[id(b.x,b.y)]))bar(sx,sy,18+b.s*10,b.bp<1?b.bp:b.hp/b.max,b.bp<1?'#ffd24a':b.enemy?'#ff5a4a':'#7ee55a')}
 for(const u of R.units)if(u.hp<u.max&&(!u.z||VIS[id(u.x|0,u.y|0)])){const [sx,sy]=P(u.x,u.y,u.k==='rcow'?56:40);if(vis(sx,sy))bar(sx,sy,20,u.hp/u.max,u.z?'#ff5a4a':'#7ee55a')}
 if(st.mode){ /* Bauraster */
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;
  for(let y=Math.max(SNOW,y0);y<=y1;y++)for(let x=x0;x<=x1;x++){const c=id(x,y);if(TT[c]!==GRASS||TB[c]||!SEEN[c])continue;const [sx,sy]=P(x+.5,y+.5);if(!vis(sx,sy))continue;g.beginPath();for(const [a,cc] of [[.08,.08],[.92,.08],[.92,.92],[.08,.92]]){const q=P(x+a,y+cc);g.lineTo(q[0],q[1])}g.closePath();g.stroke()}
 }
}
/* Baustelle: Fundament, halb durchsichtiges Gebäude, Gerüst bis zur aktuellen Höhe */
function drawSite(b,age,time,pcol){
 const x0=b.x+.06,y0=b.y+.06,x1=b.x+b.s-.06,y1=b.y+b.s-.06,h=BH[b.k]*Math.max(.2,b.bp);
 poly([P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],'#b99c6b');
 g.globalAlpha=.2+.6*b.bp;drawBuilding(b,{age,time,pcol});g.globalAlpha=1;
 for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])line(P(x,y,0),P(x,y,h),'#7a5232',2);
 for(const z of [h*.5,h])for(const [a,c,d,e] of [[x0,y0,x1,y0],[x0,y0,x0,y1],[x1,y0,x1,y1],[x0,y1,x1,y1]])line(P(a,c,z),P(d,e,z),'#9a6e40',1.4);
}
/* Gebäude unter einem Bildpunkt (inkl. Dach) für Antippen */
export function buildingAt(blds,px,py){
 let best=null,bd=-1e9;
 for(const b of blds){
  const pts=[[b.x,b.y],[b.x+b.s,b.y],[b.x,b.y+b.s],[b.x+b.s,b.y+b.s]].map(([x,y])=>iso(x,y));
  const l=Math.min(...pts.map(q=>q[0])),r=Math.max(...pts.map(q=>q[0])),top=Math.min(...pts.map(q=>q[1]))-BH[b.k],bot=Math.max(...pts.map(q=>q[1])),dd=D(b.x+b.s/2,b.y+b.s/2);
  if(px>=l+6&&px<=r-6&&py>=top&&py<=bot-4&&dd>bd){bd=dd;best=b}
 }
 return best;
}
