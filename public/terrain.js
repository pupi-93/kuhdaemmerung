/* Kuhdämmerung – Pixel-Boden und Natur (Bäume, Felsen, Kristalle, Kisten). Maße in Kunst-Pixeln (1 = 2 Welt-Pixel). */
import {Pix,sh,mix,hs,bay} from './pix.js';
export const LHa=5,WDa=3;
/* Rauten-Kachel 32×16: Zeile r hat Halbbreite hw */
const hwOf=r=>r<8?2*(r+1):2*(16-r);
const GRASS_BASE=['#6cbd4c','#5aad45','#b0a244','#dbe7f0'];
const SIDE='#8d5a38';

function landTop(p,base,v,o={}){
 const R=[sh(base,-.26),sh(base,-.12),base,sh(base,.1),sh(base,.2)];
 for(let r=0;r<16;r++){
  const hw=hwOf(r),xa=16-hw,xb=15+hw,up=r<8;
  for(let x=xa;x<=xb;x++){
   const n=hs(x>>1,r,v*7+1)*.65+hs(x,r>>1,v*3+5)*.35;
   let i=2;if(n<.16)i=1;else if(n>.84)i=3;if(n<.04)i=0;if(n>.96)i=4;
   if(o.flat)i=n<.1?1:n>.92?3:2;
   if(x-xa<2)i+=up?1:-1;
   if(xb-x<2&&!up)i-=1;
   p.p(x,r,R[Math.max(0,Math.min(4,i))]);
  }
 }
}
function sides(p,side,fringe,v){
 for(let cx=0;cx<32;cx++){
  const y0=cx<16?8+(cx>>1):8+((31-cx)>>1),left=cx<16;
  for(let k=1;k<=LHa;k++){
   const n=hs(cx,k,v+11);
   let c=left?sh(side,-.02):sh(side,-.34);
   if(k===1)c=fringe;
   else if(k===2&&hs(cx>>1,0,v)<.5)c=sh(fringe,-.08);
   else if(k===LHa)c=sh(c,-.22);
   else if(n<.14)c=sh(c,-.16);else if(n>.9)c=sh(c,.14);
   else if(k===3&&(cx+v)%7===0)c=sh(c,-.28);
   p.p(cx,y0+k,c);
  }
 }
}
const TC=new Map();
function cached(key,fn){let c=TC.get(key);if(!c){c=fn();TC.set(key,c)}return c}

/* Boden-Arten: grass, forest, rock, dirt, snow, sand, ice */
export function landTile(kind,s,v,tint=0){
 return cached('L'+kind+s+v+'_'+tint,()=>{
  const p=new Pix(32,16+LHa);
  let base=kind==='sand'?'#e8d598':kind==='snow'?'#e9f2f8':kind==='dirt'?'#9b7448':kind==='rock'?mix(GRASS_BASE[s],'#a9a396',.55):kind==='forest'?sh(GRASS_BASE[s],-.14):GRASS_BASE[s];
  base=sh(base,tint*.1);
  landTop(p,base,v);
  const T=(x,y,c)=>{if(x>=0&&x<32&&y>=0&&y<16&&Math.abs(x-15.5)<hwOf(y)-1)p.p(x,y,c)};
  const rnd=(i,a)=>3+Math.floor(hs(v,i,a)*26),rny=(i,a)=>3+Math.floor(hs(i,v,a)*10);
  if(kind==='grass'||kind==='forest'){
   const dark=sh(base,-.34),lite=sh(base,.28);
   for(let i=0;i<(kind==='forest'?3:4);i++){const x=rnd(i,1),y=rny(i,2);
    if(s===3){T(x,y,'#ffffff');T(x+1,y,'#ffffff');T(x,y+1,'#b9cce0');T(x+1,y+1,'#b9cce0');continue}
    T(x,y,dark);T(x,y-1,lite);T(x+2,y,dark);T(x+2,y-2,lite);T(x+2,y-1,dark);T(x-2,y,dark);T(x-2,y-1,lite)}
   if(kind==='grass'&&hs(v,4)>.68){
    for(let i=0;i<2;i++){const x=rnd(i,5),y=rny(i,6);
     if(s===0||s===1){const c=['#ffffff','#ffe14d','#ff8ec7','#b58cff'][Math.floor(hs(v,i,7)*4)];T(x,y,c);T(x,y+1,sh(base,-.3))}
     else if(s===2){const c=['#e0812c','#c9452a','#e8b23a'][i%3];T(x,y,c);T(x+1,y,sh(c,-.2))}}
   }
   if(kind==='grass'&&hs(v,9)<.18){const x=15,y=8;T(x-2,y,'#8e8678');T(x-1,y,'#b5ab9c');T(x,y,'#b5ab9c');T(x+1,y,'#8e8678');T(x-1,y-1,'#d0c8b8');T(x,y-1,'#b5ab9c');T(x-1,y+1,'#6e675c');T(x,y+1,'#6e675c')}
  }else if(kind==='snow'||kind==='ice'){
   for(let i=0;i<3;i++){const x=rnd(i,1),y=rny(i,2);T(x,y,'#ffffff');T(x+1,y,'#ffffff');T(x+2,y,'#ffffff');T(x,y+1,'#bfd3e6');T(x+1,y+1,'#bfd3e6')}
  }else if(kind==='rock'){
   for(let i=0;i<4;i++){const x=rnd(i,1),y=rny(i,2);T(x,y,'#8a877f');T(x+1,y,'#b9b5aa');T(x,y+1,'#6a675f')}
  }else if(kind==='dirt'){
   for(let i=0;i<4;i++){const x=rnd(i,1),y=rny(i,2);T(x,y,sh(base,-.3));T(x+1,y,sh(base,.2))}
  }else if(kind==='sand'){
   for(let i=0;i<3;i++){const x=rnd(i,1),y=rny(i,2);T(x,y,sh(base,-.25));T(x+1,y,sh(base,.25))}
   if(hs(v,3)>.7){T(14,8,'#ffd8d0');T(15,8,'#ffb0a8');T(14,9,'#e89088')}
  }
  const snowy=kind==='snow'||kind==='ice'||s===3;
  sides(p,snowy?'#a9c0d2':SIDE,kind==='sand'?'#cdb877':snowy?'#f4f9fc':sh(GRASS_BASE[s],-.3),v);
  return p.c;
 });
}
export function waterTile(kind,v){ /* water, deep(canal), ice */
 return cached('W'+kind+v,()=>{
  const p=new Pix(32,16);
  const base=kind==='ice'?'#9ccbe2':kind==='canal'?'#3b90c4':'#2f86c8';
  const R=[sh(base,-.3),sh(base,-.14),base,sh(base,.16),sh(base,.4)];
  for(let r=0;r<16;r++){
   const hw=hwOf(r);
   for(let x=16-hw;x<=15+hw;x++){
    let i=2;const n=hs(x>>2,r,v+3);
    if(n<.18)i=1;
    const wv=(x+r*2+v*5)%13;
    if(wv<3&&hs(x>>2,r>>1,v)>.55)i=3;
    if(kind==='ice'){if(hs(x,r,v)>.93)i=4;if((x*3+r*5+v)%17===0)i=1}
    else if(wv===1&&hs(x>>2,r>>1,v)>.8)i=4;
    if(x-(16-hw)<2)i=Math.min(4,i+1);
    p.p(x,r,R[i]);
   }
  }
  return p.c;
 });
}
export const diamond=cached('D',()=>{const p=new Pix(32,16);p.poly([[16,0],[32,8],[16,16],[0,8]],'#fff');return p.c});
export const diamondFog=(col,key)=>cached('F'+key,()=>{const p=new Pix(32,16);for(let r=0;r<16;r++){const hw=hwOf(r);for(let x=16-hw;x<=15+hw;x++)p.p(x,r,col)}return p.c});
export const diamondDither=cached('DD',()=>{const p=new Pix(32,16);for(let r=0;r<16;r++){const hw=hwOf(r);for(let x=16-hw;x<=15+hw;x++)if(((x+r)&1)===0)p.p(x,r,'#04070a')}return p.c});
export const gridTile=cached('G',()=>{const p=new Pix(32,16);for(let x=0;x<32;x++){const y1=x<16?7-(x>>1):(x-16)>>1;const yy=[Math.max(0,Math.min(15,y1+0)),Math.max(0,Math.min(15,15-y1))];if(x%2===0)for(const y of yy)p.p(x,y,'#ffffff')}return p.c});
export const cursorDiamond=(col,key)=>cached('C'+key,()=>{const p=new Pix(34,18);p.poly([[17,1],[33,9],[17,17],[1,9]],col);p.g.globalCompositeOperation='destination-out';p.poly([[17,3],[29,9],[17,15],[5,9]],'#000');return p.c});

/* ---------- Natur ---------- */
const TREE={0:['#58c04a','#2f8a4a'],1:['#3fae44','#27763a'],2:['#e58a2c','#34804a'],3:['#9bb08f','#2f6e55']};
export function conifer(s,sz,snowy,fr){
 return cached('conifer'+s+sz+snowy+fr,()=>{
  const col=TREE[s][1],W=Math.ceil(17*sz)+4,H=Math.ceil(30*sz)+4,p=new Pix(W,H),cx=W>>1,tH=Math.round(4*sz);
  p.r(cx-1,H-2-tH,2,tH,'#7a4c2a');p.r(cx,H-2-tH,1,tH,'#523119');
  for(let i=0;i<3;i++){
   const w=Math.round((7.6-i*1.9)*sz),by=H-2-Math.round((2.5+i*7)*sz),ty=by-Math.round(11.5*sz),ox=fr?(i>0?1:0):0;
   const mid=y=>cx+ox*(by-y)/(by-ty);
   p.poly([[cx-w,by],[cx+ox,ty],[cx+w,by]],(x,y)=>{
    const d=x+.5-mid(y);let c=d<-1.2?sh(col,.1):d>1.2?sh(col,-.34):(bay(x,y)>0?sh(col,.1):sh(col,-.34));
    if(y>=by-1)c=sh(c,-.28);else if((y+i)%4===0&&d<0)c=sh(c,.1);
    return c;
   });
   if(snowy){const sy=ty+Math.round((by-ty)*.5);p.poly([[cx-w*.58,sy],[cx+ox,ty],[cx+w*.58,sy]],(x,y)=>{const d=x+.5-mid(y);if(y>=sy-1&&(x+y)%2===0)return null;return d>0?'#c5d6e8':'#ffffff'})}
  }
  return p.outline().c;
 });
}
export function leafy(s,sz,fr){
 return cached('leafy'+s+sz+fr,()=>{
  const col=TREE[s][0],W=Math.ceil(28*sz)+4,H=Math.ceil(34*sz)+4,p=new Pix(W,H),cx=W>>1,sw=fr?1:0,tH=Math.round(10*sz);
  p.r(cx-1,H-2-tH,2,tH,'#7a4c2a');p.r(cx,H-2-tH,1,tH,'#523119');p.p(cx-2,H-3,'#523119');p.p(cx+1,H-3,'#523119');
  if(s===3){
   const b='#6a4a30';p.l(cx,H-2-tH,cx-6*sz,H-2-tH-9*sz,b);p.l(cx,H-2-tH+1,cx+6*sz,H-2-tH-10*sz,'#523119');p.l(cx,H-2-tH,cx+sw,H-2-tH-14*sz,b);
   p.l(cx-3*sz,H-2-tH-4*sz,cx-8*sz,H-2-tH-5*sz,b);
   for(const [a,c] of [[-6,-9],[6,-10],[0,-14]])p.r(cx+a*sz-1+sw,H-2-tH+c*sz-1,3,1,'#ffffff');
   return p.outline().c;
  }
  const cy=H-2-tH-Math.round(8*sz);
  p.ball(cx-Math.round(6*sz)+sw,cy+Math.round(3*sz),Math.round(5.5*sz),sh(col,-.08),Math.round(4.8*sz));
  p.ball(cx+Math.round(6*sz)+sw,cy+Math.round(2*sz),Math.round(5*sz),sh(col,-.14),Math.round(4.4*sz));
  p.ball(cx+sw,cy-Math.round(1*sz),Math.round(8.5*sz),col,Math.round(7.5*sz));
  for(let i=0;i<14;i++){const a=hs(i,sz,s)*6.28,r=hs(i,3,sz)*6*sz,x=cx+sw+Math.cos(a)*r-2,y=cy-sz+Math.sin(a)*r*.8-2;if(x<cx+sw+2)p.p(x,y,sh(col,.38));else p.p(x,y,sh(col,-.45))}
  if(s===0)for(let i=0;i<5;i++){const a=hs(i,7,sz)*6.28,r=hs(i,8,sz)*7*sz;p.p(cx+sw+Math.cos(a)*r,cy+Math.sin(a)*r*.7,i%2?'#ffd6ea':'#ffffff')}
  return p.outline().c;
 });
}
export function rock(sz,gold,snowy,v){
 return cached('rock'+sz+gold+snowy+v,()=>{
  const W=Math.ceil(26*sz)+6,H=Math.ceil(22*sz)+6,p=new Pix(W,H),cx=W>>1,by=H-3,col=gold?'#8f8778':'#9da1a8';
  const a=[cx-7*sz,by],b=[cx-5*sz,by-6*sz],c=[cx-1*sz,by-11*sz],d=[cx+4*sz,by-7*sz],e=[cx+7*sz,by],m=[cx+1*sz,by+1.5];
  p.poly([a,b,c,m],(x,y)=>{const n=hs(x,y,v);return n<.12?sh(col,-.2):n>.92?sh(col,.35):sh(col,.06)});
  p.poly([m,c,d,e],(x,y)=>{const n=hs(x,y,v+1);return n<.14?sh(col,-.55):sh(col,-.36)});
  p.poly([b,c,[cx-3*sz,by-5*sz]],sh(col,.4));p.l(cx-2*sz,by-9*sz,cx-4*sz,by-5*sz,sh(col,.6));
  p.l(cx+1*sz,by-6*sz,cx+3*sz,by-2*sz,sh(col,-.6));
  if(gold){
   const cr=(x,y,h,w2)=>{p.poly([[x-w2,y],[x,y-h],[x,y+1]],'#ffe680');p.poly([[x,y+1],[x,y-h],[x+w2,y]],'#e6a817');p.p(x-1,y-h+2,'#fff8d0')};
   cr(Math.round(cx-3*sz),Math.round(by-3*sz),Math.round(6*sz),2);cr(Math.round(cx+3*sz),Math.round(by-2*sz),Math.round(4*sz),2);
  }
  if(snowy)p.poly([[cx-3*sz,by-8*sz],[cx-1*sz,by-11*sz],[cx+3*sz,by-8*sz],[cx+1*sz,by-7*sz]],'#f4f8fb');
  return p.outline().c;
 });
}
export const chest=(fr)=>cached('chest'+fr,()=>{
 const p=new Pix(18,16);
 p.poly([[2,8],[9,12],[9,15],[2,11]],'#8a5a2b');p.poly([[9,12],[16,8],[16,11],[9,15]],'#5e3b1c');
 p.poly([[2,8],[9,4],[16,8],[9,12]],'#b57d3c');p.r(8,4,2,9,'#f2d36b');p.p(8,4,'#fff3b0');p.r(8,12,2,3,'#d4a638');
 p.l(2,8,9,4,'#d39a56');
 if(fr)p.p(12,6,'#ffffff'),p.p(11,6,'#fff3b0'),p.p(12,5,'#fff3b0'),p.p(12,7,'#fff3b0'),p.p(13,6,'#fff3b0');
 return p.outline().c;
});
export const star=(fr)=>cached('star'+fr,()=>{
 const p=new Pix(11,11),c='#ffe680',w='#ffffff',n=[1,2,3,2][fr];
 p.p(5,5,w);for(let i=1;i<=n;i++){p.p(5+i,5,i===n?c:w);p.p(5-i,5,i===n?c:w);p.p(5,5+i,i===n?c:w);p.p(5,5-i,i===n?c:w)}
 if(n>1){p.p(4,4,c);p.p(6,4,c);p.p(4,6,c);p.p(6,6,c)}
 return p.c;
});
