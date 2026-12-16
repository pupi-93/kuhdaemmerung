/* Kuhdämmerung – Pixel-Gebäude: statische Körper werden einmal in kleine Leinwände gemalt (Schlüssel Art+Zeitalter),
   bewegte Teile (Fahnen, Mühlenflügel, Feuer, Leuchten) zeichnet liveParts() jedes Bild obendrauf. Maße in Kunst-Pixeln. */
import {Pix,sh,mix,hs,bay} from './pix.js';
const WALLC=['#b8845a','#dcb478','#b2ada3','#f1e8d4','#c06848'],ROOFC=['#e7c35a','#cf5a32','#5e6f82','#c4403a','#3a4f7c'],STONEC=['#a39c90','#aaa192','#a8a8a5','#b8b4ab','#948e89'];

function mk(s,Hh){const pad=4,w=s*32+pad*2,h=s*16+Hh+pad*2,ox=s*16+pad,oy=Hh+pad,p=new Pix(w,h);
 const P=(x,y,z=0)=>[Math.round(ox+(x-y)*16),Math.round(oy+(x+y)*8-z)];return{p,P,ox,oy}}
function texf(kind,col,org,sgn){
 return (x,y)=>{
  const rx=x+.5-org[0],ry=y+.5-org[1],u=rx/16,v=sgn>0?u*8-ry:-ry-u*8,n=hs(x,y,3);
  if(kind==='plank'){const r=Math.floor(v/3);if(v-r*3<1)return sh(col,-.16);if(((Math.floor(rx)+(r&1)*5)%9+9)%9===0)return sh(col,-.1);return n>.88?sh(col,.08):col}
  if(kind==='stone'){const r=Math.floor(v/3.5);if(v-r*3.5<1)return sh(col,-.2);if(((Math.floor(rx)+(r&1)*4)%8+8)%8===0)return sh(col,-.16);return n>.85?sh(col,.12):n<.1?sh(col,-.08):col}
  if(kind==='hay'){return n>.6?sh(col,.2):n<.25?sh(col,-.16):col}
  if(kind==='plaster'){return n>.9?sh(col,.1):n<.06?sh(col,-.1):col}
  return col;
 };
}
function box(B,x0,y0,x1,y1,z,h,col,o={}){
 const {p,P}=B,tex=o.tex||'plaster',Tt=o.top||sh(col,.18);
 p.poly([P(x0,y1,z),P(x1,y1,z),P(x1,y1,z+h),P(x0,y1,z+h)],texf(tex,sh(col,-.04),P(x0,y1,z),1));
 p.poly([P(x1,y1,z),P(x1,y0,z),P(x1,y0,z+h),P(x1,y1,z+h)],texf(tex,sh(col,-.34),P(x1,y1,z),-1));
 p.poly([P(x0,y0,z+h),P(x1,y0,z+h),P(x1,y1,z+h),P(x0,y1,z+h)],(x,y)=>hs(x,y,5)>.9?sh(Tt,.12):Tt);
 p.l(...P(x0,y1,z+h),...P(x1,y1,z+h),sh(Tt,.22));p.l(...P(x1,y1,z+h),...P(x1,y0,z+h),sh(Tt,.1));
 if(h>3)p.l(...P(x1,y1,z+1),...P(x1,y1,z+h-1),sh(col,-.52));
}
function plane(p,pts,col,slope){p.poly(pts,(x,y)=>{const k=Math.floor((y-slope*x)/3),n=hs(x,y,2);return k&1?(n>.8?col:sh(col,-.1)):(n>.85?sh(col,.12):col)})}
function gable(B,x0,y0,x1,y1,z,rh,col,wall,alongX=true,o=.1){
 const {p,P}=B;
 if(alongX){const ym=(y0+y1)/2;
  p.poly([P(x1,y0,z),P(x1,y1,z),P(x1,ym,z+rh)],sh(wall,-.36));
  plane(p,[P(x0-o,y0-o,z),P(x1+o,y0-o,z),P(x1+o,ym,z+rh),P(x0-o,ym,z+rh)],sh(col,.2),.5);
  plane(p,[P(x0-o,ym,z+rh),P(x1+o,ym,z+rh),P(x1+o,y1+o,z),P(x0-o,y1+o,z)],sh(col,-.03),.5);
  p.l(...P(x0-o,ym,z+rh),...P(x1+o,ym,z+rh),sh(col,.45));p.l(...P(x0-o,y1+o,z),...P(x1+o,y1+o,z),sh(col,-.4));
 }else{const xm=(x0+x1)/2;
  plane(p,[P(x0-o,y0-o,z),P(xm,y0-o,z+rh),P(xm,y1+o,z+rh),P(x0-o,y1+o,z)],sh(col,.14),-.5);
  p.poly([P(x0,y1,z),P(x1,y1,z),P(xm,y1,z+rh)],texf('plaster',sh(wall,-.08),P(x0,y1,z),1));
  plane(p,[P(xm,y0-o,z+rh),P(x1+o,y0-o,z),P(x1+o,y1+o,z),P(xm,y1+o,z+rh)],sh(col,-.3),-.5);
  p.l(...P(xm,y0-o,z+rh),...P(xm,y1+o,z+rh),sh(col,.45));p.l(...P(x0-o,y1+o,z),...P(xm,y1+o,z+rh),sh(col,.3));p.l(...P(xm,y1+o,z+rh),...P(x1+o,y1+o,z),sh(col,-.5));
 }
}
function pyr(B,x0,y0,x1,y1,z,rh,col,o=.08){
 const {p,P}=B,A=P((x0+x1)/2,(y0+y1)/2,z+rh),a=P(x0-o,y0-o,z),b=P(x1+o,y0-o,z),c=P(x1+o,y1+o,z),d=P(x0-o,y1+o,z);
 plane(p,[a,b,A],sh(col,.28),.5);plane(p,[a,d,A],sh(col,.14),-.5);plane(p,[d,c,A],sh(col,-.02),.5);plane(p,[c,b,A],sh(col,-.32),-.5);
 p.l(...d,...A,sh(col,.4));p.l(...A,...c,sh(col,.1));p.l(...d,...c,sh(col,-.4));p.l(...c,...b,sh(col,-.55));
}
const faceY=(B,xa,xb,y,za,zb,col)=>B.p.poly([B.P(xa,y,za),B.P(xb,y,za),B.P(xb,y,zb),B.P(xa,y,zb)],col);
const faceX=(B,x,ya,yb,za,zb,col)=>B.p.poly([B.P(x,yb,za),B.P(x,ya,za),B.P(x,ya,zb),B.P(x,yb,zb)],col);
const door=(B,xa,xb,y,za,zb,col='#3a2314')=>{faceY(B,xa,xb,y,za,zb,col);const [ax,ay]=B.P(xa,y,zb);B.p.l(ax,ay,ax+Math.round((xb-xa)*16),ay+Math.round((xb-xa)*8),sh('#8a5d36',.2));B.p.p(ax+Math.round((xb-xa)*12),ay+Math.round((xb-xa)*10)+2,'#f2d36b')};
const winY=(B,xa,xb,y,za,zb)=>{faceY(B,xa,xb,y,za,zb,'#ffe9a8');faceY(B,xa,xb,y,za,za+.9,'#e8a84a');const p=B.P((xa+xb)/2,y,za);B.p.l(p[0],p[1],p[0],p[1]-Math.round(zb-za),'#8a5d36')};
const winX=(B,x,ya,yb,za,zb)=>{faceX(B,x,ya,yb,za,zb,'#c88c3a');faceX(B,x,ya,yb,za+.9,zb,'#f6cf78')};
function post(B,x,y,z,h,col){const a=B.P(x,y,z),b=B.P(x,y,z+h);B.p.l(a[0],a[1],b[0],b[1],col);B.p.l(a[0]+1,a[1],b[0]+1,b[1],sh(col,-.3))}
function rail(B,x0,y0,x1,y1,z,col){B.p.l(...B.P(x0,y0,z),...B.P(x1,y1,z),col)}
function fence(B,x0,y0,x1,y1,col='#8a5d36'){
 const sides=[[x0,y0,x1,y0],[x0,y0,x0,y1],[x1,y0,x1,y1],[x0,y1,x1,y1]];
 for(const [a,b,c,d] of sides)if(b===y0||a===x0)for(const z of [2,4.5])rail(B,a,b,c,d,z,sh(col,.1));
 for(const [a,b,c,d] of sides)if(b===y0||a===x0)for(let i=0;i<=4;i++)post(B,a+(c-a)*i/4,b+(d-b)*i/4,0,6,sh(col,-.12));
}
function fenceFront(B,x0,y0,x1,y1,col='#8a5d36'){
 const sides=[[x1,y0,x1,y1],[x0,y1,x1,y1]];
 for(const [a,b,c,d] of sides){for(let i=0;i<=4;i++)post(B,a+(c-a)*i/4,b+(d-b)*i/4,0,6,sh(col,-.12));for(const z of [2,4.5])rail(B,a,b,c,d,z,sh(col,.1))}
}
function shadowS(B,x0,y0,x1,y1){B.g=B.p.g;const {p,P}=B;p.poly([P(x0+.08,y0+.1),P(x1+.2,y0+.1),P(x1+.2,y1+.22),P(x0+.08,y1+.22)],(x,y)=>(x+y)&1?null:'#1a1030aa')}

const SPR=new Map();
const draw={
 center(B,o){const {wall,roof,stone}=o;
  box(B,.04,.04,1.96,1.96,0,3,stone,{tex:'stone'});
  box(B,1.2,.16,1.8,.76,3,24,stone,{tex:'stone'});box(B,1.14,.1,1.86,.82,27,2,sh(stone,-.1),{tex:'stone'});pyr(B,1.14,.1,1.86,.82,29,8,roof);
  box(B,.28,.4,1.72,1.7,3,11,wall);gable(B,.28,.4,1.72,1.7,14,9,roof,wall,true);
  door(B,.86,1.14,1.7,3,9);for(const wy of [.65,1.05,1.4])winX(B,1.72,wy-.07,wy+.07,6.5,10);for(const wx of [.45,1.4])winY(B,wx,wx+.14,1.7,6,9.5);
  box(B,.62,.5,.76,.64,20,5,'#8a7a70',{tex:'stone'});
  return 56},
 house(B,o){const {wall,roof,stone}=o;
  box(B,.18,.22,.82,.82,0,7,wall);gable(B,.18,.22,.82,.82,7,6.5,roof,wall,true);
  door(B,.42,.58,.82,0,4.5);winX(B,.82,.42,.6,3,5.5);box(B,.62,.3,.72,.4,10,4,stone,{tex:'stone'});return 24},
 store(B,o){const {wall,roof}=o;
  box(B,.12,.12,.72,.72,0,7,wall);pyr(B,.12,.12,.72,.72,7,6,roof);door(B,.3,.54,.72,0,5,'#5a3b22');
  box(B,.74,.5,.94,.7,0,3.5,'#b07d47',{tex:'plank'});box(B,.5,.76,.7,.96,0,3.5,'#c08d57',{tex:'plank'});box(B,.76,.76,.94,.94,0,3,'#a06a3a',{tex:'plank'});return 22},
 lumber(B){
  box(B,.12,.18,.68,.76,0,7,'#8b5a33',{tex:'plank'});gable(B,.12,.18,.68,.76,7,5.5,'#7a5230','#8b5a33',false);door(B,.32,.48,.76,0,4.5,'#3b2414');
  for(let i=0;i<3;i++){const ly=.3+i*.17;box(B,.74,ly,.96,ly+.13,0,2,'#9a6436',{tex:'plank'});const e=B.P(.96,ly+.065,1);B.p.ball(e[0],e[1],1.5,'#e8bf86')}
  box(B,.79,.4,.93,.65,2,2,'#8a5a30',{tex:'plank'});
  const s=B.P(.3,.9);B.p.e(s[0],s[1]-1,3,1.5,'#d2a46a');B.p.r(s[0]-3,s[1]-1,6,2,'#7a4f2b');B.p.l(s[0],s[1]-2,s[0]+3,s[1]-7,'#6a4a30');B.p.poly([[s[0]+1,s[1]-8],[s[0]+5,s[1]-8],[s[0]+4,s[1]-5]],'#d0d8dc');
  return 22},
 mine(B){
  box(B,.1,.1,.86,.86,0,4,'#8f8a80',{tex:'stone'});pyr(B,.1,.1,.86,.86,4,8,'#9a958a',0);
  faceY(B,.36,.6,.86,0,6.5,'#5a3b22');faceY(B,.4,.56,.86,0,5,'#150e0a');post(B,.36,.86,0,7,'#6a4a30');post(B,.6,.86,0,7,'#6a4a30');
  box(B,.86,.4,.99,.62,1,3,'#6a6e72',{tex:'plain'});const c=B.P(.92,.5,4);B.p.ball(c[0]-1,c[1],1.6,'#ffd23a');B.p.ball(c[0]+2,c[1]-1,1.6,'#b8bcc0');
  rail(B,.6,.95,.98,.95,0,'#5a4030');return 22},
 barracks(B,o){const {wall,roof}=o;
  fence(B,.1,1.35,1.9,1.9);
  box(B,.18,.25,1.82,1.2,0,8,wall,{tex:'plank'});gable(B,.18,.25,1.82,1.2,8,6.5,roof,wall,true);door(B,.9,1.15,1.2,0,5.5);
  const d=B.P(1.5,1.62);post(B,1.5,1.62,0,9,'#7a5232');B.p.ball(d[0],d[1]-11,2.3,'#e0c68a');B.p.l(d[0]-4,d[1]-7,d[0]+4,d[1]-7,'#7a5232');B.p.l(d[0]-4,d[1]-8,d[0]+4,d[1]-8,'#7a5232');
  const r=B.P(.45,1.6);for(let i=0;i<3;i++){B.p.l(r[0]-3+i*3,r[1],r[0]-2+i*3,r[1]-8,'#c4cbd1');B.p.p(r[0]-2+i*3,r[1]-9,'#fff')}
  fenceFront(B,.1,1.35,1.9,1.9);return 28},
 stable(B){
  fence(B,1.3,.1,1.92,1.9);
  box(B,.12,.2,1.22,1.78,0,9,'#a8402e',{tex:'plank'});gable(B,.12,.2,1.22,1.78,9,8,'#5f3d2a','#a8402e',false);
  door(B,.45,.88,1.78,0,6.5,'#3b2414');B.p.l(...B.P(.45,1.78,0),...B.P(.88,1.78,6.5),'#e8dcc8');B.p.l(...B.P(.88,1.78,0),...B.P(.45,1.78,6.5),'#e8dcc8');
  box(B,1.45,1.3,1.8,1.7,0,3.5,'#e5c454',{tex:'hay'});box(B,1.5,.3,1.8,.55,0,3,'#e5c454',{tex:'hay'});fenceFront(B,1.3,.1,1.92,1.9);return 30},
 pasture(B){
  B.p.poly([B.P(.05,.05),B.P(1.95,.05),B.P(1.95,1.95),B.P(.05,1.95)],(x,y)=>((x+y)&1)||hs(x,y,4)>.5?null:'#8fe068');
  for(let i=0;i<9;i++){const q=B.P(.2+hs(i,1)*1.6,.2+hs(i,2)*1.6);B.p.p(q[0],q[1],'#fff3a0');B.p.p(q[0],q[1]+1,'#58a040')}
  fence(B,.06,.06,1.94,1.94);fenceFront(B,.06,.06,1.94,1.94);return 10},
 mill(B,o){const {wall,roof}=o;
  box(B,.22,.22,.78,.78,0,12,wall);pyr(B,.22,.22,.78,.78,12,7,roof);door(B,.42,.58,.78,0,4.5);return 30},
 smithy(B){
  box(B,.14,.2,.84,.8,0,7.5,'#736e6a',{tex:'stone'});gable(B,.14,.2,.84,.8,7.5,5,'#403b38','#736e6a',true);
  box(B,.6,.3,.74,.44,7.5,11,'#8a4b36',{tex:'stone'});faceY(B,.34,.56,.8,0,5,'#2a1a10');
  const a=B.P(.9,.6);B.p.r(a[0]-3,a[1]-4,7,2,'#34343a');B.p.r(a[0]-1,a[1]-2,3,3,'#2a2a30');B.p.p(a[0]-3,a[1]-4,'#7a7a86');B.p.p(a[0]-2,a[1]-4,'#7a7a86');
  return 26},
 wall(B,o){const {stone}=o;
  box(B,.04,.04,.96,.96,0,7.5,stone,{tex:'stone'});for(const [a,c] of [[.04,.04],[.66,.04],[.04,.66],[.66,.66]])box(B,a,c,a+.3,c+.3,7.5,2.5,stone,{tex:'stone'});return 20},
 tower(B,o){const {stone,roof}=o;
  box(B,.2,.2,.8,.8,0,19,stone,{tex:'stone'});faceY(B,.45,.55,.8,9,14,'#2a2420');faceX(B,.8,.45,.55,12,16,'#2a2420');
  box(B,.1,.1,.9,.9,19,3,'#8a5d36',{tex:'plank'});pyr(B,.1,.1,.9,.9,22,9,roof);return 40},
 tavern(B,o){const {roof}=o;
  box(B,.12,.18,.86,.84,0,8,'#a0703f',{tex:'plank'});gable(B,.12,.18,.86,.84,8,6,roof,'#a0703f',true);door(B,.4,.58,.84,0,4.5);winX(B,.86,.35,.55,3,5.5);
  const q=B.P(.95,.95,0);B.p.ball(q[0],q[1]-3,3,'#e97a1f');B.p.p(q[0],q[1]-7,'#3a6a2a');return 24},
 market(B){
  const cols=['#e4483b','#3b7de4','#e4b33b','#46b04a'];
  [[.15,.15],[1.05,.15],[.15,1.05],[1.05,1.05]].forEach(([a,c],i)=>{
   box(B,a,c,a+.75,c+.5,0,3.5,'#a0703f',{tex:'plank'});
   for(const [px,py] of [[a,c],[a+.75,c],[a,c+.75],[a+.75,c+.75]])post(B,px,py,0,9,'#6a4a30');
   box(B,a-.03,c-.03,a+.78,c+.78,9,1,cols[i],{tex:'plank',top:sh(cols[i],.25)});
   const f=B.P(a+.4,c+.25,4);['#ffcf3a','#e85a3a','#9ad04a'].forEach((cc,k)=>B.p.ball(f[0]-3+k*3,f[1],1.4,cc));
  });return 22},
 academy(B){
  box(B,.06,.06,1.94,1.94,0,2,'#d9d3c3',{tex:'stone'});box(B,.32,.32,1.62,1.5,2,11,'#f0eadc');
  for(let i=0;i<5;i++){const cx=.38+i*.29;box(B,cx,1.6,cx+.1,1.7,2,11,'#fbf7ee',{tex:'plain'})}
  box(B,.3,1.5,1.66,1.76,13,2,'#e6dfcf');
  const d=B.P(.97,.91,15),col='#5aa7b8';
  B.p.e(d[0],d[1],12,10,(x,y,nx,ny)=>{if(ny>.12)return null;const nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),l=-.55*nx-.65*ny+.6*nz+bay(x,y)*.28;return l>.7?sh(col,.35):l>.4?sh(col,.14):l>.05?col:l>-.3?sh(col,-.22):sh(col,-.42)});
  B.p.l(d[0],d[1]-10,d[0],d[1]-15,'#e7c35a');B.p.ball(d[0],d[1]-16,1.6,'#ffd23a');return 44},
 workshop(B){
  for(const [px,py] of [[.2,.25],[1.8,.25],[.2,1.5],[1.8,1.5]])box(B,px-.05,py-.05,px+.05,py+.05,0,9,'#6a4a30',{tex:'plank'});
  gable(B,.15,.2,1.85,1.55,9,5,'#7a5a3a','#6a4a30',true);
  for(let i=0;i<3;i++)box(B,.3+i*.12,1.65,.38+i*.12,1.95,0,2,'#9a6436',{tex:'plank'});return 28},
 temple(B){
  box(B,.04,.04,1.96,1.96,0,2.5,'#d8cfb8',{tex:'stone'});box(B,.22,.22,1.78,1.78,2.5,2.5,'#e5dcc6',{tex:'stone'});box(B,.45,.4,1.55,1.4,5,9,'#f3ecd9');
  for(let i=0;i<4;i++){const cx=.45+i*.33;box(B,cx,1.5,cx+.11,1.6,5,9,'#fffaf0',{tex:'plain'})}
  for(let i=0;i<3;i++){const cy=.5+i*.33;box(B,1.62,cy,1.72,cy+.11,5,9,'#fffaf0',{tex:'plain'})}
  gable(B,.38,.35,1.75,1.66,14,6.5,'#d6a63a','#f3ecd9',false);return 38},
 lair(B){
  const c=B.P(1,1);B.p.e(c[0],c[1]+2,15,5.5,'#c4d8e4');B.p.e(c[0],c[1]+1,12,4,(x,y)=>bay(x,y)>0?'#e6f2f8':'#d4e8f2');
  for(let i=0;i<5;i++){const a=i*1.25+.4,px=c[0]+Math.cos(a)*8,py=c[1]+Math.sin(a)*3,h=7+(i%2)*4;B.p.poly([[px-3,py],[px-1,py-h],[px+1,py+1]],'#e8f8ff');B.p.poly([[px+1,py+1],[px-1,py-h],[px+3,py]],'#7fb6dc');B.p.p(px-1,py-h+2,'#ffffff')}
  B.p.e(c[0],c[1]-1,7,4.5,'#0d2233');B.p.e(c[0],c[1]-1,4,2.5,'#07131f');return 30},
 nest(B){
  const spikes=[[.5,.5,20],[2.4,.6,17],[1.5,.4,28],[.6,2.3,18],[2.4,2.3,21],[1.1,1.3,31],[2.0,1.6,25],[1.6,2.5,19],[.4,1.5,15]];
  spikes.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  const orb=B.P(1.5,1.6,11);B.p.e(orb[0],orb[1]+10,20,8,(x,y)=>(x+y)&1?null:'#4ad8f0');
  for(const [a,c,h] of spikes){const p=B.P(a,c),w=4.5+h/16;
   B.p.poly([[p[0]-w,p[1]],[p[0]-w*.2,p[1]-h],[p[0],p[1]+2]],'#eaf8ff');B.p.poly([[p[0],p[1]+2],[p[0]-w*.2,p[1]-h],[p[0]+w,p[1]]],'#7fb6dc');B.p.l(p[0]-w*.2,p[1]-h+2,p[0]-w*.5,p[1]-2,'#ffffff')}
  B.p.e(orb[0],orb[1],6,6,'#0d2233');return 62},
};
const HOLD={center:3,house:3,farm:0};
export function bldSprite(k,age){
 age=Math.min(4,age||0);const key=k+age;let e=SPR.get(key);if(e)return e;
 const D=draw[k];if(!D)return null;
 const wall=WALLC[age],roof=ROOFC[age],stone=STONEC[age],sz={center:2,barracks:2,stable:2,pasture:2,market:2,academy:2,workshop:2,temple:2,lair:2,nest:3}[k]||1;
 /* erst mit großer Leinwand zeichnen, dann Höhe messen: wir kennen die Höhe erst nach dem Zeichnen, daher Probelauf mit Hilfshöhe */
 const B=mk(sz,70);const Hh=D(B,{wall,roof,stone});
 const B2=mk(sz,Hh);D(B2,{wall,roof,stone});B2.p.outline();
 e={c:B2.p.c,ox:B2.ox,oy:B2.oy};SPR.set(key,e);return e;
}
/* ---------- Äcker ---------- */
export function farmSprite(wet,plant,stage,fr){
 const key='F'+wet+plant+stage+fr;let e=SPR.get(key);if(e)return e;
 const B=mk(1,14),{p,P}=B,dirt=wet?'#5c3d26':'#82593a';
 p.poly([P(.04,.96),P(.96,.96),P(.96,.96,-2),P(.04,.96,-2)],'#4a2f1a');p.poly([P(.96,.96),P(.96,.04),P(.96,.04,-2),P(.96,.96,-2)],'#35200f');
 p.poly([P(.04,.04),P(.96,.04),P(.96,.96),P(.04,.96)],(x,y)=>hs(x,y,9)>.86?sh(dirt,.12):hs(x,y,8)<.1?sh(dirt,-.14):dirt);
 for(let i=1;i<5;i++)p.l(...P(.1,i/5),...P(.9,i/5),sh(dirt,-.3));
 if(stage>0){
  const g=stage/5;
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const q=P(.17+i*.22,.14+j*.2),h=Math.max(1,Math.round(1+g*5)),ripe=stage>=5,sway=fr&&(i+j)%2?1:0;
   if(plant==='wheat'){const c=ripe?'#f4d24e':g>.6?'#cfcb4e':'#92d45c';p.l(q[0],q[1],q[0]+sway,q[1]-h,c);if(g>.5){p.p(q[0]+sway,q[1]-h-1,sh(c,.25));p.p(q[0]+sway+1,q[1]-h,sh(c,-.15))}}
   else{p.p(q[0]-1,q[1]-Math.ceil(h/2),'#5fbf4a');p.p(q[0]+1,q[1]-Math.ceil(h/2),'#4aa83c');p.p(q[0],q[1],'#3a8a30');p.p(q[0],q[1]-1,'#5fbf4a');if(ripe){p.p(q[0],q[1]-2,'#c05ab0');p.p(q[0]+1,q[1]-3,'#e486d4')}}
  }
 }
 p.outline();e={c:p.c,ox:B.ox,oy:B.oy};SPR.set(key,e);return e;
}
/* ---------- bewegte Teile (direkt aufs Bild, Kunst-Pixel-Koordinaten) ---------- */
const gp=(g,x,y,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1)};
export function gl(g,x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;g.fillStyle=c;for(;;){g.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
export function flagLive(g,x,y,col,t,h=8){
 gl(g,x,y,x,y-h,'#3a2a1c');gp(g,x,y-h-1,'#ffd23a');
 for(let i=0;i<7;i++){const wob=Math.round(Math.sin(t*6+i*.85)*1.2),hg=5-Math.floor(i*.55);for(let j=0;j<hg;j++)gp(g,x+1+i,y-h+j+wob,j===0?sh(col,.3):j===hg-1?sh(col,-.35):i>4&&(j+i)%2?sh(col,-.1):col)}
}
export function flame(g,x,y,t,sz=1){
 for(let i=0;i<3;i++){const f=Math.sin(t*14+i*2)*sz,h=Math.round((4+i%2*2+f)*sz);
  for(let j=0;j<h;j++)gp(g,x+(i-1)*sz*1.5+(j>h-2?0:0),y-j,j<h*.35?'#fff2a0':j<h*.7?'#ffb02e':'#ff5a1e')}
}
export function liveParts(g,b,o){
 const {time:t,pcol}=o,P=(dx,dy,z=0)=>[o.ax+(dx-dy)*16,o.ay+(dx+dy)*8-z],x=b.x;
 switch(b.k){
  case'center':{const a=P(1.5,.46,37);flagLive(g,a[0],a[1],pcol,t+x,9);break}
  case'barracks':{const a=P(.3,.35,14.5);flagLive(g,a[0],a[1],pcol,t+x,7);break}
  case'tower':{const a=P(.5,.5,31);flagLive(g,a[0],a[1],pcol,t+x,6);break}
  case'mill':{
   const h=P(.5,.86,12),sp=t*1.4;
   for(let i=0;i<4;i++){const a=sp+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),ex=h[0]+c*13,ey=h[1]+s*13;
    gl(g,h[0]+c*2,h[1]+s*2,ex,ey,'#7a5232');gl(g,h[0]+c*4-s,h[1]+s*4+c,ex-s,ey+c,'#f3ead6');gl(g,h[0]+c*4-s*2,h[1]+s*4+c*2,ex-s*2,ey+c*2,'#d9cfb8')}
   g.fillStyle='#5a3b22';g.fillRect(h[0]-1,h[1]-1,3,3);gp(g,h[0],h[1],'#d9a870');break}
  case'smithy':{const f=P(.45,.8,0),k=Math.sin(t*9);g.fillStyle=`rgb(255,${150+k*40|0},40)`;g.fillRect(f[0]-2,f[1]-3,4,3);gp(g,f[0]-1,f[1]-3,'#fff2a0');gp(g,f[0]+1,f[1]-4+(k>0?0:1),'#ffb02e');
   if(((t*3)|0)%3===0){const a=P(.9,.6,5);gp(g,a[0]+((t*30)%4),a[1]-((t*20)%3),'#ffe680')}break}
  case'temple':{const c=P(1,1,24),a=.5+Math.sin(t*2)*.3;
   for(let r=0;r<3;r++)for(let dx=-6;dx<=6;dx++)for(let dy=-6;dy<=6;dy++){const d=Math.hypot(dx,dy*1.3);if(d<6-r*2&&d>=4-r*2&&((dx+dy+r)&1)===0&&a>.4+r*.1)gp(g,c[0]+dx,c[1]+dy,r?'#fff3b0':'#ffe680')}
   g.fillStyle='#fffbe0';g.fillRect(c[0]-1,c[1]-1,3,3);break}
  case'academy':{const d=P(.97,.91,15);if(((t*2)|0)%4===0)gp(g,d[0]+4,d[1]-7,'#fff'),gp(g,d[0]+3,d[1]-7,'#cfeaff'),gp(g,d[0]+4,d[1]-8,'#cfeaff');break}
  case'mine':{const c=P(.92,.5,4);if(((t*2.2+x)|0)%3===0)gp(g,c[0]+2,c[1]-3,'#fff6b0');break}
  case'lair':{const c=P(1,1),pr=(t*.7+x*.13)%1,rx=3+pr*8,ry=rx*.45;g.globalAlpha=1-pr;
   for(let a=0;a<18;a++){const q=a/18*6.283;gp(g,c[0]+Math.cos(q)*rx,c[1]-1+Math.sin(q)*ry,'#6ff0ff')}g.globalAlpha=1;g.fillStyle='#6ff0ff';g.fillRect(c[0]-1,c[1]-2,3,2);gp(g,c[0],c[1]-2,'#ffffff');break}
  case'nest':{const orb=P(1.5,1.6,11),pr=3+Math.sin(t*3)*1.2;
   const e=(r,c)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+r*.5)gp(g,orb[0]+dx,orb[1]+dy,c)};
   e(6,'#0d2233');e(Math.round(pr)+2,'#2fb8d8');e(Math.round(pr),'#c9ffff');
   for(let i=0;i<5;i++){const a=t*1.5+i*1.26,r=9+Math.sin(t*2+i)*2;gp(g,orb[0]+Math.cos(a)*r,orb[1]+Math.sin(a)*r*.5-2,'#a8f4ff')}break}
 }
}
