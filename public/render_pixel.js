/* Kuhdämmerung – Pixel-Art-Renderer (Iso 2:1, feste Kamera).
   Eine Kunst-Pixel-Einheit = 2 Welt-Pixel. Boden wird in Kacheln vorgerendert, Objekte (Bäume, Gebäude, Einheiten)
   werden jedes Bild nach Tiefe sortiert gestempelt. Alles ohne Kantenglättung, Position und Zoom rasten auf Pixelgitter ein. */
import {W,H,SEASON,SNOW,GRASS,FOREST,STONE,GOLD,WATER,CANAL,TRAP,BUILD,id,inb,watered} from './sim.js';
import {Pix,sh,hs,whiten} from './pix.js';
import {landTile,waterTile,diamondFog,diamondDither,gridTile,conifer,leafy,rock,chest,star,LHa,WDa} from './terrain.js';
import {bldSprite,farmSprite,liveParts,flagLive,flame,gl} from './bld.js';
import {unitImg,frameOf,strikeFrame,cowImg,horseImg,UAX,UAY,UW,UH} from './units.js';
export const BS=12;
export const TW=64,TH=32,LH=9,WD=6;
export const PCOL=['#ffcf3a','#3ad0ff'];
export const VIEW={a:0,k:1}; /* Pixel-Art hat eine feste Kamera; bleibt nur für Altaufrufe */
const CX=W/2,CY=H/2;
export const iso=(x,y,z=0)=>[(x-CX-(y-CY))*TW/2,(x-CX+y-CY)*TH/2-z];
export const toWorld=(sx,sy)=>{const a=sx/(TW/2),b=sy/(TH/2),rx=(a+b)/2,ry=(b-a)/2;return[CX+rx,CY+ry]};
export const D=(x,y)=>(x-CX)+(y-CY);
export function bounds(){const p=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>iso(x,y));return[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]}
export const BH={center:62,house:32,farm:6,lumber:30,mine:28,store:30,barracks:36,mill:40,pasture:14,smithy:44,wall:22,tower:66,market:24,stable:40,academy:60,workshop:34,temple:48,nest:70,lair:34};
/* Kunst-Pixel-Koordinaten (ganze Zahlen) */
const AX=(x,y)=>Math.round((x-CX-(y-CY))*16),AY=(x,y,z=0)=>Math.round((x-CX+y-CY)*8-z);
/* auf ganze Geräte-Pixel pro Kunst-Pixel einrasten */
export const snapZoom=(z,dpr)=>Math.max(1,Math.round(2*z*dpr))/(2*dpr);

let g;
/* ---------- Boden ---------- */
export let groundVer=0;
export const groundDirty=()=>{groundVer++};
function kindOf(x,y,t,s,TT){
 if(t===WATER)return s===3?'ice':'water';
 if(t===CANAL)return'canal';
 if(y<SNOW)return'snow';
 let shore=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+a,y+b)&&TT[id(x+a,y+b)]===WATER)shore=true;
 if(shore&&s!==3)return'sand';
 if(t===FOREST)return'forest';
 if(t===STONE||t===GOLD)return'rock';
 if(t===TRAP)return'dirt';
 return'grass';
}
function tileInto(B,gx,gy,x,y,TT,s){
 const t=TT[id(x,y)],water=t===WATER||t===CANAL,v=Math.floor(hs(x,y)*10),tx=AX(x,y)-gx,ty=AY(x,y)-gy,k=kindOf(x,y,t,s,TT);
 const nz=Math.sin(x*.27+y*.11)+Math.sin(y*.23-x*.07+1.3)+(hs(x>>1,y>>1,5)-.5)*.7,tint=nz<-.8?-1:nz>.8?1:0;
 if(!water){B.g.drawImage(landTile(k,s,v,tint),tx-16,ty);
  if(t===TRAP){const cx=tx,cy=ty+8;B.e(cx,cy,8,4,'#3a2616');B.e(cx,cy+.5,6,3,'#140c06');for(let i=0;i<4;i++){const a=i*1.6+.3,px=cx+Math.cos(a)*4.5,py=cy+Math.sin(a)*2.2;B.l(px,py,px+(i%2?1:-1),py-4,'#d9c49a')}}
  return}
 const wy=ty+WDa;B.g.drawImage(waterTile(k,v),tx-16,wy);
 const edges=[[0,-1,[tx,wy],[tx+16,wy+8],1],[-1,0,[tx,wy],[tx-16,wy+8],1],[1,0,[tx+16,wy+8],[tx,wy+16],-1],[0,1,[tx-16,wy+8],[tx,wy+16],-1]];
 for(const [a,b,p,q,dy] of edges)if(inb(x+a,y+b)&&![WATER,CANAL].includes(TT[id(x+a,y+b)])){
  const c1=k==='canal'?'#8a6038':'#eaf8ff',c2=k==='canal'?'#5a3c22':'#8fd0ee';
  B.l(p[0],p[1]+dy,q[0],q[1]+dy,c1);B.l(p[0],p[1]+dy*2,q[0],q[1]+dy*2,c2);
 }
}
const GCACHE=new Map();let infos=[],frameNo=0;
function makeInfos(){
 const out=[];
 for(let by=0;by*BS<H;by++)for(let bx=0;bx*BS<W;bx++){
  const x0=bx*BS,y0=by*BS,x1=Math.min(W,x0+BS),y1=Math.min(H,y0+BS);
  const p=[[x0,y0],[x1-1,y0],[x0,y1-1],[x1-1,y1-1]];
  const gx=Math.min(...p.map(([x,y])=>AX(x,y)))-18,gy=Math.min(...p.map(([x,y])=>AY(x,y)))-2;
  const w=Math.max(...p.map(([x,y])=>AX(x,y)))+18-gx,h=Math.max(...p.map(([x,y])=>AY(x,y)))+16+LHa+WDa+4-gy;
  out.push({k:bx+','+by,x0,y0,x1,y1,gx,gy,w,h,d:D((x0+x1)/2,(y0+y1)/2)});
 }
 return out;
}
function renderBlock(bi,TT,s,key,e){
 const B=new Pix(bi.w,bi.h);
 const order=[];for(let y=bi.y0;y<bi.y1;y++)for(let x=bi.x0;x<bi.x1;x++)order.push([D(x+.5,y+.5),x,y]);
 order.sort((a,b)=>a[0]-b[0]);
 for(const [,x,y] of order)tileInto(B,bi.gx,bi.gy,x,y,TT,s);
 e={c:B.c,key};GCACHE.set(bi.k,e);return e;
}

/* ---------- Meer außerhalb der Karte ---------- */
const OCEAN=[0,1].map(fr=>{const p=new Pix(32,16);
 for(let y=0;y<16;y++)for(let x=0;x<32;x++){const n=hs(x>>1,y,4);p.p(x,y,n<.2?'#16486f':'#1b5580')}
 for(let i=0;i<5;i++){const x=(hs(i,1)*28|0)+fr*2,y=hs(i,2)*14|0;p.l(x,y,x+3,y,'#3a86b8');p.p(x+1,y-1,'#6fb6dc')}
 return p.c});

/* ---------- Schatten, Ringe, Balken ---------- */
const SHC=new Map();
function shadow(rx,ry){const k=rx+'x'+ry;let c=SHC.get(k);if(!c){const p=new Pix(rx*2+3,ry*2+3);p.e(rx+1,ry+1,rx,ry,(x,y,nx,ny)=>nx*nx+ny*ny<.32?'#1d1633':((x+y)&1)&&nx*nx+ny*ny<.85?'#2a2148':null);c=p.c;SHC.set(k,c)}return c}
function plate(col,rx,ry){const k='p'+col+rx;let c=SHC.get(k);if(!c){const p=new Pix(rx*2+3,ry*2+3);p.e(rx+1,ry+1,rx,ry,(x,y,nx,ny)=>nx*nx+ny*ny>.6?sh(col,-.35):col);c=p.c;SHC.set(k,c)}return c}
function ring(col,rx,ry,fr){const k='r'+col+rx+fr;let c=SHC.get(k);if(!c){const p=new Pix(rx*2+3,ry*2+3);
 p.e(rx+1,ry+1,rx,ry,(x,y,nx,ny)=>{const d=nx*nx+ny*ny;return d>.62&&((x+y+fr)%4<3)?col:null});c=p.c;SHC.set(k,c)}return c}
const ARROW=new Pix(9,6);ARROW.poly([[0,0],[9,0],[4.5,6]],'#ffe066');ARROW.p(4,5,'#fff');ARROW.l(0,0,8,0,'#fff3b0');ARROW.outline();
const FLASH=new Map();
const flash=img=>{let c=FLASH.get(img);if(!c){c=whiten(img);FLASH.set(img,c)}return c};
function pxEll(cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if((x*x)/(rx*rx)+(y*y)/(ry*ry)<=1.05)g.fillRect(cx+x,cy+y,1,1)}
function bar(x,y,w,f,hi){
 x=Math.round(x-w/2);y=Math.round(y);g.fillStyle='#120a1e';g.fillRect(x-1,y-1,w+2,4);
 g.fillStyle='#3a2a3e';g.fillRect(x,y,w,2);
 const n=Math.max(0,Math.round(w*Math.min(1,f)));g.fillStyle=f>.55?(hi||'#7ee55a'):f>.25?'#ffb02e':'#ff4a3a';g.fillRect(x,y,n,2);
 g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x,y,n,1);
}
function dash(x0,y0,x1,y1,col,t){
 x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;g.fillStyle=col;
 for(;;){if(((n+t)%6)<4)g.fillRect(x0,y0,1,1);n++;if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}
}
function footprint(x,y,s,col,t,inset=0){
 const a=[[x+inset,y+inset],[x+s-inset,y+inset],[x+s-inset,y+s-inset],[x+inset,y+s-inset]].map(([u,v])=>[AX(u,v),AY(u,v)]);
 for(let i=0;i<4;i++){const p=a[i],q=a[(i+1)%4];dash(p[0],p[1],q[0],q[1],col,t)}
}
function puff(x,y,r,col){g.fillStyle=col;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+1&&((dx+dy+r)&1)===0)g.fillRect(Math.round(x)+dx,Math.round(y)+dy,1,1)}
function damage(b,time,ax,ay){
 if(b.hp>=b.max*.5)return;
 const cx=ax+(b.s*0)*16,cy=ay+b.s*8-BH[b.k]*.3;
 for(let i=0;i<3;i++){const f=(time*1.1+i/3)%1;puff(cx+Math.sin(i*2+time)*3,cy-f*16-6,Math.round(1+f*3),f<.5?'#58505e':'#8a8290')}
 if(b.hp<b.max*.3)for(let i=0;i<2;i++)flame(g,cx-6+i*10,cy+2,time+i*1.7,1);
}

/* ---------- Effekte ---------- */
export const FXL=[];
export function fxAt(x,y,z,n,o={}){
 if(FXL.length>420)return;
 for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(o.s||1)*(.4+Math.random()*.6);
  FXL.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:(o.up||1)*(20+Math.random()*30),g:o.g??3,l:o.l||.5,m:o.l||.5,c:o.c||'#fff',r:o.r||2,sd:Math.random()})}
}
export function fxStep(dt){
 for(const p of FXL){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*20*dt}
 for(let i=FXL.length-1;i>=0;i--)if(FXL[i].l<=0)FXL.splice(i,1);
}
function drawFX(){
 for(const p of FXL){
  const a=Math.max(0,Math.min(1,p.l/p.m)),px=AX(p.x,p.y),py=AY(p.x,p.y,p.z/2);
  if(p.g<=0&&p.r>=2.4){puff(px,py,Math.max(1,Math.round(p.r*(1.3-a)*.8)),a>.5?sh(p.c,.12):sh(p.c,-.1));continue}
  const sz=Math.max(1,Math.round(p.r*.5*(.5+a*.5)));
  g.fillStyle=p.c;g.fillRect(px,py,sz,sz);
  if(sz>1){g.fillStyle=sh(p.c,.4);g.fillRect(px,py,1,1)}
 }
}
/* Schaut ob ein Zwischenspeicher-Bild einer Frame-Folge wechselt: dann Tätigkeits-Effekte */
const WORKFX={
 chop:{c:'#c9964f',n:4,s:.7,up:.9,g:3,l:.5,r:2},mine:{c:'#d4d8dc',n:5,s:.8,up:1,g:3,l:.45,r:2},
 dig:{c:'#8a6a45',n:5,s:.8,up:1.1,g:3,l:.55,r:2},farm:{c:'#9bdc5a',n:3,s:.5,up:.8,g:2,l:.6,r:2},
 melee:{c:'#fff3b0',n:3,s:.6,up:.7,g:2,l:.25,r:2},shoot:{c:'#ffe9a0',n:3,s:.5,up:.5,g:1,l:.3,r:2},bite:{c:'#bfeaff',n:4,s:.7,up:.8,g:3,l:.4,r:2},
};

/* ---------- Himmel-Partikel (Jahreszeit), im Bildschirmraum ---------- */
function ambient(vw,vh,cam,season,time){
 const w=Math.ceil(vw/2/cam.z),h=Math.ceil(vh/2/cam.z),N=season===3?70:season===2?26:season===0?24:18,ox=cam.x/2*.25,oy=cam.y/2*.25;
 for(let i=0;i<N;i++){
  const r1=hs(i,1),r2=hs(i,2),r3=hs(i,3),sp=.35+r3*.6;
  let x,y,c;
  if(season===3){y=((r2*h+time*10*sp)%h+h)%h;x=((r1*w+Math.sin(time*.8+i)*5-ox)%w+w)%w;c=i%3?'#ffffff':'#cfe6f8'}
  else if(season===2){y=((r2*h+time*9*sp)%h+h)%h;x=((r1*w+Math.sin(time*1.1+i)*8+time*5-ox)%w+w)%w;c=['#e0812c','#c9452a','#e8b23a'][i%3]}
  else if(season===0){y=((r2*h+time*7*sp)%h+h)%h;x=((r1*w+Math.sin(time*.9+i)*7-ox)%w+w)%w;c=i%2?'#ffd6ea':'#ffffff'}
  else{x=((r1*w+Math.sin(time*.6+i*2)*14-ox)%w+w)%w;y=((r2*h+Math.cos(time*.5+i*3)*10-oy)%h+h)%h;const tw=Math.sin(time*3+i*5);if(tw<-.1)continue;c=tw>.6?'#fff9b8':'#ffe680'}
  g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),season===3&&i%4===0?2:1,1);
  if(season===2||season===0)g.fillRect(Math.floor(x)+1,Math.floor(y)+1,1,1);
 }
}

/* ---------- ein Bild ---------- */
export function render(ctx,st){
 const {vw,vh,cam,TT,TB,relics,R,S,time,sel,face,season,dpr,SEEN,VIS,LOOT,AN,BORN}=st;
 g=ctx;frameNo++;
 const sc=cam.z*2*dpr,tx=Math.round((vw/2-cam.x*cam.z)*dpr),ty=Math.round((vh/2-cam.y*cam.z)*dpr);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#1b5580';ctx.fillRect(0,0,vw*dpr+2,vh*dpr+2);
 ctx.setTransform(sc,0,0,sc,tx,ty);ctx.imageSmoothingEnabled=false;
 /* sichtbarer Ausschnitt in Kunst-Pixeln */
 const vx0=-tx/sc,vy0=-ty/sc,vx1=vx0+vw*dpr/sc,vy1=vy0+vh*dpr/sc;
 const fr=((Math.floor(time*1.6)%2)+2)%2;
 for(let yy=Math.floor(vy0/16)-1;yy<=Math.ceil(vy1/16);yy++)for(let xx=Math.floor(vx0/32)-1;xx<=Math.ceil(vx1/32);xx++)ctx.drawImage(OCEAN[fr],xx*32,yy*16);
 if(!R)return;
 if(!infos.length)infos=makeInfos();
 const m=40,vis=(ax,ay,mm=m)=>ax>vx0-mm&&ax<vx1+mm&&ay>vy0-mm-30&&ay<vy1+mm+30;
 /* Boden: sichtbare Kacheln, höchstens 3 Neuzeichnungen pro Bild */
 const key=groundVer+'|'+season;let budget=3;
 const blocks=infos.filter(bi=>bi.gx<vx1&&bi.gx+bi.w>vx0&&bi.gy<vy1&&bi.gy+bi.h>vy0).sort((a,b)=>a.d-b.d);
 for(const bi of blocks){
  let e=GCACHE.get(bi.k);
  if(!e||(e.key!==key&&budget>0)){if(e)budget--;e=renderBlock(bi,TT,season,key,e)}
  e.used=frameNo;ctx.drawImage(e.c,bi.gx,bi.gy);
 }
 if(GCACHE.size>40)for(const [k,e] of GCACHE)if(frameNo-e.used>40)GCACHE.delete(k);
 /* sichtbare Felder: Ecken des Ausschnitts zurückrechnen (Welt-Pixel = Kunst-Pixel·2) */
 const cs=[[vx0*2,vy0*2],[vx1*2,vy0*2],[vx0*2,vy1*2],[vx1*2,vy1*2]].map(([a,b])=>toWorld(a,b));
 const x0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[0])))-1),x1=Math.min(W-1,Math.ceil(Math.max(...cs.map(c=>c[0])))+1),
       y0=Math.max(0,Math.floor(Math.min(...cs.map(c=>c[1])))-1),y1=Math.min(H-1,Math.ceil(Math.max(...cs.map(c=>c[1])))+1);
 const list=[];
 const FOGB=diamondFog('#060912','b'),FOGD=diamondFog('rgba(14,8,40,.5)','d');
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const c=id(x,y),t=TT[c],ax=AX(x,y),ay=AY(x,y);if(!vis(ax,ay))continue;
  if(!SEEN[c]){ctx.drawImage(FOGB,ax-16,ay-0);continue}
  if(t===WATER||t===CANAL){ /* Glitzern */
   const ph=(time*.45+hs(x,y,3))%1;
   if(ph>.25&&ph<.75){const gx=ax-4+Math.round(hs(x,y,4)*8)+Math.round(ph*5),gy=ay+WDa+7+Math.round(hs(x,y,5)*3-1);ctx.fillStyle='#eaf8ff';ctx.fillRect(gx,gy,3,1);ctx.fillStyle='#9ad8f4';ctx.fillRect(gx+1,gy+1,2,1)}
  }
  if(!VIS[c])ctx.drawImage(FOGD,ax-16,ay+(t===WATER||t===CANAL?WDa:0));
  /* Natur */
  const snowy=y<8||season===3;
  if(t===FOREST){
   for(let i=0;i<2;i++){
    const ox=.28+.44*i+(hs(x,y,i+3)-.5)*.2,oy=.3+.4*((i+(hs(x,y,7)>.5?1:0))%2)+(hs(x,y,i+5)-.5)*.2,sz=[.85,1,1.2][Math.floor(hs(x,y,i+11)*3)];
    const con=y<10||hs(x,y,i+13)<.55,px=AX(x+ox,y+oy),py=AY(x+ox,y+oy),sw=Math.floor(time*1.4+hs(x,y,i)*4)%2;
    list.push([D(x+ox,y+oy),()=>{const im=con?conifer(season,sz,snowy,sw):leafy(season,sz,sw);ctx.drawImage(shadow(Math.round(7*sz),3),px-Math.round(7*sz)-1,py-3);ctx.drawImage(im,px-(im.width>>1),py-im.height+2)}]);
   }
  }else if(t===STONE||t===GOLD){
   for(let i=0;i<2;i++){
    const ox=.3+.4*i,oy=.35+.3*((i+1)%2),sz=[.9,1.1][i],px=AX(x+ox,y+oy),py=AY(x+ox,y+oy),v=Math.floor(hs(x,y,i)*4);
    list.push([D(x+ox,y+oy),()=>{const im=rock(sz,t===GOLD,snowy,v);ctx.drawImage(shadow(Math.round(8*sz),3),px-Math.round(8*sz)-1,py-3);ctx.drawImage(im,px-(im.width>>1),py-im.height+3);
     if(t===GOLD&&((time*2+x+i*3)|0)%5===0){ctx.fillStyle='#fff';ctx.fillRect(px-2+i*4,py-8,1,1);ctx.fillRect(px-3+i*4,py-8,3,1);ctx.fillRect(px-2+i*4,py-9,1,3)}}]);
   }
  }
  if(relics.has(c)&&!TB[c])list.push([D(x+.5,y+.5),()=>{const a=Math.sin(time*4+x)*.5+.5,s=star(Math.floor(time*6+x)%4);ctx.drawImage(plate('#fff3a0',9,4),ax-10,ay+3);ctx.drawImage(s,ax-5,ay-6-Math.round(a*3))}]);
  if(LOOT[c]!==undefined&&!TB[c])list.push([D(x+.5,y+.5),()=>{const hop=Math.abs(Math.sin(time*3+x))*2;ctx.drawImage(shadow(6,2),ax-7,ay+6);ctx.drawImage(chest(((time*3+x)|0)%6===0?1:0),ax-9,ay-4-Math.round(hop))}]);
 }
 const selSet=new Set(sel);
 const pcolOf=p=>S.n>1&&p>=0?PCOL[p]:p>=0?PCOL[0]:null;
 /* Gebäude */
 for(const b of R.blds){
  const ax=AX(b.x,b.y),ay=AY(b.x,b.y);if(!vis(ax,ay,60+b.s*20))continue;
  if(b.p<0&&!SEEN[id(b.x,b.y)])continue;
  const bk=BORN.get(b.id),kb=b.bp<1?Math.max(.08,b.bp*.999):bk===undefined?1:Math.min(1,Math.max(.05,(time-bk)/.7)), /* Baustelle wächst von unten */age=b.p>=0&&S.pl[b.p]?S.pl[b.p].age:0;
  if(b.k==='farm'){
   const wet=watered(TT,b)?1:0,stage=b.g<=.1?0:b.g>=1?5:Math.min(4,Math.ceil(b.g*4)),sp=farmSprite(wet,b.plant||'veg',stage,Math.floor(time*1.5+b.x)%2);
   ctx.drawImage(sp.c,ax-sp.ox,ay-sp.oy);
   if(selSet.has(b.id))footprint(b.x,b.y,1,'#ffe066',Math.floor(time*8));
   continue;
  }
  if(selSet.has(b.id))footprint(b.x,b.y,b.s,'#ffe066',Math.floor(time*8),.02);
  const spr=bldSprite(b.k,age);if(!spr)continue;
  const pc=pcolOf(b.p)||'#6ff0ff';
  list.push([D(b.x+b.s/2,b.y+b.s/2),()=>{
   if(b.k!=='wall'&&b.k!=='pasture'){const sh2=Math.round(b.s*13);ctx.drawImage(shadow(sh2,Math.round(sh2*.4)),ax+(b.s-1)*0-sh2-1+0,ay+b.s*8-Math.round(sh2*.4)-1)}
   const w=spr.c.width,h=spr.c.height;
   if(kb<1){const sy=Math.floor(h*(1-(1-(1-kb)**3)));ctx.drawImage(spr.c,0,sy,w,h-sy,ax-spr.ox,ay-spr.oy+sy,w,h-sy);
    for(let i=0;i<3;i++){const f=(time*6+i)%1;ctx.fillStyle='#ffe9a8';ctx.fillRect(ax-8+i*8+Math.round(Math.sin(time*9+i)*2),ay-spr.oy+sy-Math.round(f*5),1,1)}}
   else ctx.drawImage(spr.c,ax-spr.ox,ay-spr.oy);
   if(kb>=1){
    /* Tiere und Maschinen in Gebäuden */
    if(b.k==='pasture')for(const [cx,cy,i] of [[.6,.7,0],[1.3,1.35,1],[1.35,.55,2]]){const m=((time*.25+i*.37)%1),mode=m<.55?'graze':'idle',f=mode==='graze'?Math.floor(time*2.5+i)%4:Math.floor(time*2+i)%4;ctx.drawImage(cowImg(mode,f,i),AX(b.x+cx,b.y+cy)-UAX,AY(b.x+cx,b.y+cy)-UAY+4)}
    if(b.k==='stable'){const f=Math.floor(time*2)%4;ctx.drawImage(horseImg(f,'idle','#8f5c34'),AX(b.x+1.6,b.y+.95)-UAX+1,AY(b.x+1.6,b.y+.95)-UAY+4)}
    if(b.k==='workshop')ctx.drawImage(unitImg('siege',false,'idle',0,null,age),AX(b.x+1,b.y+.95)-UAX,AY(b.x+1,b.y+.95)-UAY+4);
    liveParts(ctx,b,{time,pcol:pc,ax,ay});
    damage(b,time,ax,ay);
   }
  }]);
 }
 const dg=sel.length&&R.units.find(u=>u.id===sel[0]);
 if(dg&&dg.dig)for(const [x,y] of dg.dig)footprint(x,y,1,'#ffffff',Math.floor(time*8),.1);
 /* Einheiten */
 for(const u of R.units){
  const ax=AX(u.x,u.y),ay=AY(u.x,u.y);if(!vis(ax,ay))continue;
  if(u.z&&!VIS[id(u.x|0,u.y|0)])continue;
  list.push([D(u.x,u.y),()=>{
   const an=AN.get(u.id)||{},t=time+u.id*.37,mv=!!an.mv,act=an.act;
   const mode=mv?'walk':act||'idle',f=frameOf(mode,t),pc=u.z?null:pcolOf(u.p);
   const age=u.p>=0&&S.pl[u.p]?S.pl[u.p].age:0;
   const img=unitImg(u.k,!!u.z,mode,f,pc,age,an.sack||null);
   const hitAge=time-(an.hitT??-9),born=(time-(an.born??-9))/.55,flip=face.get(u.id)<0;
   /* Effekte im Takt der Bilder */
   if(an.lf!==f||an.lm!==mode){
    const sf=strikeFrame(mode);if(WORKFX[mode]&&f===sf&&an.lm===mode){const o=WORKFX[mode];fxAt(u.x+(flip?-.25:.25),u.y,6,o.n,o);}
    if(mode==='walk'&&(f===0||f===2)&&!u.z)fxAt(u.x,u.y,1,1,{c:'#e6d8b0',s:.25,up:.35,g:1.5,l:.3,r:1.6});
    if(mode==='walk'&&(f===0||f===2)&&u.z)fxAt(u.x,u.y,1,1,{c:'#bfeaff',s:.25,up:.35,g:1.5,l:.3,r:1.6});
    an.lf=f;an.lm=mode;
   }
   if(born<1&&!an.bfx){an.bfx=1;fxAt(u.x,u.y,6,8,{c:'#fff3b0',s:1,up:1.2,g:3,l:.5,r:2})}
   const hop=born<1?Math.round(Math.abs(Math.sin(born*Math.PI*2.5))*(1-born)*7):0;
   const wide=u.k==='rider'||u.k==='knight'||u.k==='siege'||u.k==='cow'||u.k==='rcow',rx=wide?9:6;
   ctx.drawImage(shadow(rx,Math.round(rx*.4)),ax-rx-1,ay-Math.round(rx*.4)-2);
   if(pc)ctx.drawImage(plate(pc,rx+1,Math.round(rx*.4)+1),ax-rx-2,ay-Math.round(rx*.4)-3);
   else if(!u.z){}
   if(selSet.has(u.id))ctx.drawImage(ring('#ffe066',rx+4,Math.round(rx*.4)+2,Math.floor(time*8)%4),ax-rx-5,ay-Math.round(rx*.4)-4);
   const im=hitAge>=0&&hitAge<.12?flash(img):img,top=ay-UAY-hop;
   if(flip){ctx.save();ctx.translate(ax,0);ctx.scale(-1,1);ctx.drawImage(im,-UAX,top);ctx.restore()}
   else ctx.drawImage(im,ax-UAX,top);
   if(selSet.has(u.id)){const yy=ay-(wide?30:26)-hop+Math.round(Math.sin(time*7)*1.5);ctx.drawImage(ARROW.c,ax-4,yy)}
  }]);
 }
 list.sort((a,b)=>a[0]-b[0]);
 for(const [,f] of list)f();
 /* Geschosse: gepunkteter Bogen mit Pfeilspitze */
 for(const [bx0,by0,bx1,by1] of R.shots){
  const ax=AX(bx0,by0),ay=AY(bx0,by0,18),cx=AX(bx1,by1),cy=AY(bx1,by1,10),mx=(ax+cx)/2,my=Math.min(ay,cy)-12;
  for(let i=0;i<=14;i++){const q=i/14,x=(1-q)*(1-q)*ax+2*q*(1-q)*mx+q*q*cx,y=(1-q)*(1-q)*ay+2*q*(1-q)*my+q*q*cy;ctx.fillStyle=i>11?'#ffffff':i%2?'#ffe9a0':'#fff6d0';ctx.fillRect(Math.round(x),Math.round(y),1,1)}
  ctx.fillStyle='#fff';ctx.fillRect(cx-1,cy-1,3,3);ctx.fillStyle='#ffd23a';ctx.fillRect(cx,cy,1,1);
 }
 drawFX();
 /* Lebensbalken */
 for(const b of R.blds)if((b.hp<b.max||b.bp<1)&&(b.p>=0||SEEN[id(b.x,b.y)])){const ax=AX(b.x+b.s/2,b.y+b.s/2),ay=AY(b.x+b.s/2,b.y+b.s/2,BH[b.k]/2+4);if(vis(ax,ay))bar(ax,ay,10+b.s*5,b.bp<1?b.bp:b.hp/b.max,b.bp<1?'#ffd24a':b.enemy?'#ff6a5a':'#7ee55a')}
 for(const u of R.units)if(u.hp<u.max&&(!u.z||VIS[id(u.x|0,u.y|0)])){const ax=AX(u.x,u.y),ay=AY(u.x,u.y,u.k==='rcow'?30:22);if(vis(ax,ay))bar(ax,ay,12,u.hp/u.max,u.z?'#ff6a5a':'#7ee55a')}
 if(st.mode){ /* Bauraster */
  ctx.globalAlpha=.45;
  for(let y=Math.max(SNOW,y0);y<=y1;y++)for(let x=x0;x<=x1;x++){const c=id(x,y);if(TT[c]!==GRASS||TB[c]||!SEEN[c])continue;const ax=AX(x,y),ay=AY(x,y);if(vis(ax,ay))ctx.drawImage(gridTile,ax-16,ay)}
  ctx.globalAlpha=1;
 }
 ctx.setTransform(sc,0,0,sc,0,0);
 ambient(vw,vh,cam,season,time);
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
