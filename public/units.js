/* Kuhdämmerung – Pixel-Einheiten im Chibi-Stil (großer Kopf, kleiner Körper) mit Bildfolgen für
   Laufen, Stehen/Blinzeln und jede Tätigkeit. Jede Bildfolge hat 4 Bilder; alles wird einmal gemalt und zwischengespeichert. */
import {Pix,sh,mix,hs} from './pix.js';
export const UW=36,UH=40,UAX=18,UAY=34; /* Leinwandgröße und Fußpunkt */
const SKIN='#f4c9a0',SKIN_Z='#9fd9bd';
const SPR=new Map();

/* Werkzeuge: Stiel von (x,y) in Richtung ang (rad, 0 = rechts, + = abwärts), Kopf am Ende */
function tool(p,x,y,ang,len,stem,head,col){
 const dx=Math.cos(ang),dy=Math.sin(ang),tx=x+dx*len,ty=y+dy*len,nx=-dy,ny=dx;
 p.l(x,y,tx,ty,stem);
 switch(head){
  case'axe':p.l(tx+nx*2.4,ty+ny*2.4,tx-nx*1.2,ty-ny*1.2,'#d7dee2');p.l(tx+nx*2.4+dx,ty+ny*2.4+dy,tx+nx*.6+dx,ty+ny*.6+dy,'#f4f8fa');p.p(tx-dx,ty-dy,'#8a929a');break;
  case'pick':p.l(tx+nx*3.6,ty+ny*3.6,tx-nx*3.6,ty-ny*3.6,'#bcc3c8');p.p(tx+nx*3.6,ty+ny*3.6,'#f0f4f6');p.p(tx,ty,'#8a929a');break;
  case'shovel':p.r(Math.round(tx)-1,Math.round(ty)-1,3,3,'#d7dee2');p.p(Math.round(tx)-1,Math.round(ty)-1,'#f4f8fa');break;
  case'scythe':p.l(tx,ty,tx+nx*5-dx*2,ty+ny*5-dy*2,'#dfe6ea');p.l(tx+dx,ty+dy,tx+nx*4,ty+ny*4,'#9aa2a8');break;
  case'club':p.r(Math.round(tx)-1,Math.round(ty)-1,3,3,col||'#5b3a1f');p.p(Math.round(tx)+dx*2,Math.round(ty)+dy*2,'#d8cdb0');p.p(Math.round(tx)-1,Math.round(ty)-2,'#d8cdb0');break;
  case'spear':p.l(tx,ty,tx+dx*4,ty+dy*4,'#eef3f6');p.p(tx+nx,ty+ny,'#aab2b8');p.p(tx-nx,ty-ny,'#aab2b8');break;
  case'sword':p.l(tx,ty,tx+dx*7,ty+dy*7,'#e9f0f4');p.l(tx+nx*1.5,ty+ny*1.5,tx-nx*1.5,ty-ny*1.5,'#d4a638');break;
 }
}

/* Mensch (blickt nach rechts). gx = Mitte, gy = Zeile unter den Füßen */
function human(p,o){
 const {gx,gy}=o,f=o.f|0,m=o.mode||'idle',z=o.z,skin=z?SKIN_Z:SKIN,col=o.col,trim=o.trim||sh(col,-.3);
 let bob=0,la=0,lb=0,lifA=0,lifB=0,ax=0,hdx=0,hdy=0,bdx=0;
 if(m==='walk'){bob=[0,-1,0,-1][f];const s=[1,0,-1,0][f];la=s;lb=-s;lifA=f===3?1:0;lifB=f===1?1:0;ax=-s}
 else if(m==='idle'){hdy=f===1?1:0;bob=0}
 if(m==='chop'||m==='mine'){bdx=[-1,-1,1,1][f];hdy=[0,0,1,1][f];bob=[0,-1,1,1][f]}
 if(m==='dig'){bdx=[0,1,1,0][f];hdy=[1,2,2,1][f];bob=[0,1,1,0][f]}
 if(m==='farm'){bdx=[0,1,2,1][f];hdy=[2,3,3,2][f];bob=[1,2,2,1][f]}
 if(m==='melee'){bdx=[-1,-1,2,1][f];bob=[0,-1,1,0][f];hdy=[0,0,1,0][f]}
 if(m==='shoot'){bdx=[0,-1,-1,1][f]}
 if(m==='bite'){bdx=[0,1,2,1][f];hdy=[0,1,1,0][f];bob=[0,0,1,0][f]}
 const lc=o.legc||'#4a3326',bx=gx+bdx;
 /* Rucksack/Sack hinten */
 if(o.sack){p.ball(bx-5,gy-9+bob,2.7,o.sack);p.l(bx-4,gy-11+bob,bx+1,gy-8+bob,sh('#6b4a2b',-.1))}
 /* hinterer Arm */
 if(!o.noArms){
  if(z)p.r(bx-4,gy-9+bob,2,3,sh(col,-.35));
  else p.r(bx-5,gy-9+bob+(ax>0?1:0),2,4,sh(col,-.3));
 }
 /* Beine */
 if(!o.noLegs){
  p.r(gx-3+la,gy-4-lifA,2,4+0,sh(lc,-.25));p.r(gx+1+lb,gy-4-lifB,2,4,lc);
  p.r(gx-3+la,gy-1-lifA,2,1,'#2b1d15');p.r(gx+1+lb,gy-1-lifB,2,1,'#2b1d15');p.p(gx+2+lb,gy-1-lifB,'#2b1d15');
 }
 /* Körper */
 p.r(bx-3,gy-10+bob,6,6,col);p.r(bx+1,gy-10+bob,2,6,sh(col,-.22));p.r(bx-3,gy-10+bob,1,5,sh(col,.18));
 p.r(bx-3,gy-6+bob,6,1,sh('#3a2a1c',0));p.p(bx,gy-6+bob,'#d4a638');
 p.r(bx-3,gy-5+bob,6,1,trim);
 if(z){p.p(bx-2,gy-8+bob,'#2c3a38');p.p(bx+1,gy-7+bob,'#2c3a38')}
 if(o.scarf){p.r(bx-2,gy-11+bob,5,1,o.scarf);p.p(bx-3,gy-10+bob,o.scarf);p.p(bx-3,gy-9+bob,sh(o.scarf,-.3))}
 /* Kopf */
 const hx=bx+hdx+(m==='bite'?(f===2?2:f===1?1:0):0),hy=gy-15+bob+hdy;
 p.ball(hx+.5,hy,4.5,skin,4);
 const blink=m==='idle'&&f===3;
 if(z){p.r(hx+1,hy-1,2,2,'#38ffe8');p.p(hx+3,hy-1,'#38ffe8');p.p(hx+1,hy-2,'#d6fff8');p.l(hx+1,hy+2,hx+3,hy+2,'#2a4a46');if(m==='bite'&&f>=1)p.r(hx+1,hy+2,3,f===2?2:1,'#4a1a22')}
 else{
  if(blink){p.l(hx+1,hy,hx+2,hy,'#3a2418');p.l(hx+3,hy,hx+4,hy,'#3a2418')}
  else{p.r(hx+1,hy-1,1,2,'#2a1a1a');p.r(hx+3,hy-1,1,2,'#2a1a1a');p.p(hx+1,hy-1,'#5a4a62')}
  p.p(hx,hy+1,'#ff9a9a');p.p(hx+4,hy+1,'#ff9a9a');p.p(hx+2,hy+2,'#a8504a');
  if(m==='bite')p.p(hx+2,hy+3,'#3a1a1a');
 }
 /* Kopfbedeckung */
 const hat=o.hat;
 if(hat==='straw'){p.r(hx-4,hy-4,9,1,'#c7a25a');p.r(hx-3,hy-5,7,1,'#e8cf7a');p.r(hx-2,hy-6,5,1,'#f0dc8c');p.r(hx-2,hy-4,5,1,o.band||'#c9482b');p.p(hx-4,hy-4,'#a88442');p.p(hx+4,hy-4,'#a88442')}
 else if(hat==='band'){p.r(hx-4,hy-5,9,2,o.hair||'#6b4a2b');p.r(hx-3,hy-6,7,1,o.hair||'#6b4a2b');p.r(hx-4,hy-3,9,1,o.band);p.p(hx-4,hy-2,o.band);p.p(hx-5,hy-2,sh(o.band,-.3))}
 else if(hat==='hood'){p.r(hx-4,hy-5,9,3,'#3f8a4a');p.r(hx-3,hy-6,7,1,'#4aa058');p.p(hx-4,hy-2,'#2f6a3a');p.p(hx-4,hy-1,'#2f6a3a');p.l(hx-1,hy-6,hx-4,hy-9,o.band);p.l(hx,hy-6,hx-3,hy-9,sh(o.band,.3))}
 else if(hat==='helm'){p.r(hx-4,hy-5,9,3,'#aab2ba');p.r(hx-3,hy-6,7,1,'#c9d0d6');p.r(hx-2,hy-7,5,1,'#e4e9ec');p.r(hx-4,hy-2,1,3,'#8a939b');p.r(hx+4,hy-2,1,2,'#8a939b');p.l(hx+5,hy-1,hx+5,hy+1,'#8a939b');p.l(hx,hy-8,hx-3,hy-10,o.band);p.l(hx+1,hy-8,hx-2,hy-11,sh(o.band,.2));p.p(hx-4,hy-5,'#6a737b')}
 else if(hat==='zhair'){p.r(hx-4,hy-5,9,2,'#d7ecf2');p.r(hx-2,hy-6,5,1,'#ffffff');p.p(hx-3,hy-7,'#ffffff');p.p(hx+1,hy-7,'#bfe6f4');p.p(hx+3,hy-6,'#bfe6f4')}
 /* Arme + Werkzeug */
 const sx=bx+3,sy=gy-9+bob;
 if(z){ /* Zombie: Arme ausgestreckt */
  const reach=m==='bite'?(f===2?4:f===1?3:2):1,ay=sy+(f&1&&m==='walk'?0:0);
  p.r(sx,ay,2,2,sh(col,-.1));p.r(sx+2,ay,reach+2,2,SKIN_Z);p.r(sx+1,ay+2,1,1,SKIN_Z);p.r(sx+2,ay+2,reach+1,1,sh(SKIN_Z,-.25));
 }else{
  let hand=[sx+1,sy+2+(ax>0?-1:0)];
  const T=o.tool;
  if(T){hand=T.hand(f,sx,sy,bx,bob)||hand}
  if(!T||!T.noArm){const hx2=hand[0],hy2=hand[1];p.l(sx,sy,hx2,hy2,sh(col,.05));p.l(sx+1,sy,hx2+1,hy2,sh(col,-.2));p.p(hx2,hy2,skin);p.p(hx2+1,hy2,sh(skin,-.1))}
  else{p.r(sx,sy,2,3,sh(col,.05));p.r(sx,sy+3,2,1,skin)}
  if(T)T.draw(p,hand[0],hand[1],f);
 }
}
const A=(...a)=>a;
/* Tätigkeiten: Handposition + Werkzeug pro Bild */
const TOOLS={
 chop:{hand:(f,sx,sy)=>[[sx-1,sy-6],[sx,sy-8],[sx+4,sy+2],[sx+4,sy+3]][f],draw:(p,x,y,f)=>tool(p,x,y,[-2.2,-1.75,.5,.7][f],8,'#7a4c2a','axe')},
 mine:{hand:(f,sx,sy)=>[[sx-1,sy-6],[sx,sy-8],[sx+4,sy+2],[sx+4,sy+3]][f],draw:(p,x,y,f)=>tool(p,x,y,[-2.3,-1.8,.4,.6][f],9,'#6b4a2b','pick')},
 dig:{hand:(f,sx,sy)=>[[sx+3,sy+3],[sx+2,sy+4],[sx+3,sy+1],[sx+1,sy-1]][f],draw:(p,x,y,f)=>{tool(p,x,y,[1.15,.7,-.3,-1.0][f],9,'#8a6a45','shovel');if(f>=2){const ex=x+Math.cos([1.15,.7,-.3,-1.0][f])*9,ey=y+Math.sin([1.15,.7,-.3,-1.0][f])*9;p.p(ex,ey-1,'#7a5a38');p.p(ex+1,ey-2,'#a07a50');if(f===3){p.p(ex+3,ey-4,'#7a5a38');p.p(ex+5,ey-3,'#a07a50')}}}},
 farm:{hand:(f,sx,sy)=>[[sx+2,sy+3],[sx+4,sy+3],[sx+5,sy+4],[sx+3,sy+3]][f],draw:(p,x,y,f)=>tool(p,x,y,[-.9,-.2,.7,-.2][f],8,'#8a6a45','scythe')},
 club:{hand:(f,sx,sy)=>[[sx-1,sy-5],[sx,sy-7],[sx+4,sy+2],[sx+4,sy+2]][f],draw:(p,x,y,f)=>tool(p,x,y,[-2.3,-1.9,.5,.8][f],8,'#8a5a2c','club')},
 clubIdle:{hand:(f,sx,sy)=>[sx+2,sy+3],draw:(p,x,y)=>tool(p,x,y,-.9,7,'#8a5a2c','club')},
 spear:{hand:(f,sx,sy)=>[[sx-1,sy+1],[sx+1,sy+1],[sx+4,sy+1],[sx+2,sy+1]][f],draw:(p,x,y)=>tool(p,x,y,.1,15,'#a07a4a','spear')},
 spearIdle:{hand:(f,sx,sy)=>[sx+1,sy+2],draw:(p,x,y)=>tool(p,x,y,-1.35,17,'#a07a4a','spear')},
 bow:{noArm:true,hand:(f,sx,sy)=>[sx+3,sy+1],draw:(p,x,y,f,m)=>{
  const cx=x+2,cy=y-1,pull=[1,3,4,0][f%4];
  for(let i=-6;i<=6;i++){const dx=Math.round(2-Math.abs(i)*.35);p.p(cx+dx,cy+i,'#e8d5a8');p.p(cx+dx+1,cy+i,'#a88a58')}
  p.l(cx+0,cy-6,cx-pull,cy,'#f4f4f4');p.l(cx-pull,cy,cx+0,cy+6,'#f4f4f4');
  if(f<3){p.l(cx-pull,cy,cx+4,cy,'#c9a06a');p.p(cx+5,cy,'#e8eef0');p.p(cx-pull,cy-1,'#ff6a5a');p.p(cx-pull,cy+1,'#ff6a5a')}
  p.r(cx-pull-1,cy,2,1,'#f4c9a0');}},
 bowIdle:{noArm:true,hand:(f,sx,sy)=>[sx+3,sy+1],draw:(p,x,y)=>{const cx=x+2,cy=y;for(let i=-6;i<=6;i++){const dx=Math.round(2-Math.abs(i)*.35);p.p(cx+dx,cy+i,'#e8d5a8');p.p(cx+dx+1,cy+i,'#a88a58')}p.l(cx,cy-6,cx,cy+6,'#f4f4f4')}},
};
function bowDraw(f){return TOOLS.bow}

/* ---------- Pferd ---------- */
function horse(p,gx,gy,o){
 const f=o.f|0,mv=o.mode==='walk',col=o.col,dark=sh(col,-.4),bob=mv?[0,-1,0,-1][f]:o.mode==='idle'&&f===1?1:0;
 const ph=[2,0,-2,0][f],lift=[0,1,0,1][f];
 const legs=[[-6,-ph,lift===1&&ph>0?0:0],[-4,ph,0],[3,ph,0],[5,-ph,0]];
 legs.forEach(([x,off,_],i)=>{const sw=mv?off:0,up=mv&&((i<2?f===1:f===3)||false)?2:0;const c=i%2?col:dark;p.r(gx+x+sw,gy-6-up,2,6-up+up-0,c);p.r(gx+x+sw,gy-2-up,2,2,sh('#3a2a1c',0));p.p(gx+x+sw,gy-1-up,'#241810')});
 p.ball(gx+.5,gy-10+bob,8.5,col,4.5);
 p.poly([[gx+4,gy-12+bob],[gx+7,gy-19+bob],[gx+11,gy-18+bob],[gx+9,gy-9+bob]],(x,y)=>(x+y)&1?sh(col,.06):col);
 p.poly([[gx+9,gy-19+bob],[gx+15,gy-15+bob],[gx+14,gy-13+bob],[gx+9,gy-15+bob]],sh(col,.1));
 p.p(gx+15,gy-14+bob,'#f3b3b3');p.p(gx+10,gy-17+bob,'#1a1010');p.p(gx+8,gy-20+bob,dark);p.p(gx+9,gy-20+bob,dark);
 for(let i=0;i<5;i++)p.p(gx+5+Math.floor(i*.6)-1,gy-18+i*2-0+bob+(i>2?0:0),o.mane||'#3a2a1c');
 const sw=Math.round(Math.sin((o.t||0)*6)*1.2);
 p.l(gx-8,gy-11+bob,gx-11+sw,gy-8+bob,o.mane||'#3a2a1c');p.l(gx-8,gy-12+bob,gx-12+sw,gy-8+bob,sh(o.mane||'#3a2a1c',.2));
 if(o.cloth){p.poly([[gx-4,gy-14+bob],[gx+4,gy-14+bob],[gx+5,gy-8+bob],[gx-5,gy-8+bob]],o.cloth);p.r(gx-4,gy-9+bob,10,1,sh(o.cloth,-.3));p.r(gx-4,gy-14+bob,9,1,sh(o.cloth,.3))}
 return bob;
}
/* ---------- Kuh ---------- */
export function cow(p,gx,gy,o){
 const f=o.f|0,mode=o.mode||'idle',z=o.z,body=z?'#b9d3c4':'#f6f3ec',spot=z?'#3d4a48':'#2d2a30',mv=mode==='walk';
 let bob=mv?[0,-1,0,-1][f]:0,hd=0,hx=0;
 if(mode==='graze'){hd=[0,3,3,1][f]}
 if(mode==='bite'){hx=[0,1,3,1][f];hd=[0,1,0,0][f]}
 const ph=[1,0,-1,0][f];
 const legs=[[-7,-ph],[-4,ph],[3,ph],[6,-ph]];
 legs.forEach(([x,o2],i)=>{const sw=mv?o2:0,up=mv&&((i===1||i===2)?f===3:f===1)?1:0;p.r(gx+x+sw,gy-5-up,2,5,i%2?sh(body,-.1):sh(body,-.38));p.r(gx+x+sw,gy-1-up,2,1,'#3a2e2a')});
 p.r(gx-9,gy-13+bob,18,8,body);p.r(gx-8,gy-14+bob,16,1,sh(body,.12));p.r(gx-8,gy-5+bob,16,1,sh(body,-.3));p.r(gx+4,gy-13+bob,5,8,sh(body,-.12));
 p.r(gx-8,gy-13+bob,5,4,spot);p.r(gx-1,gy-10+bob,4,3,spot);p.r(gx-4,gy-14+bob,3,1,spot);p.r(gx+5,gy-12+bob,2,2,spot);
 if(z){p.l(gx-9,gy-8+bob,gx-6,gy-8+bob,'#5ee6d6');p.l(gx-7,gy-9+bob,gx-7,gy-7+bob,'#5ee6d6');p.p(gx,gy-14+bob,'#fff');p.p(gx+2,gy-15+bob,'#bfe6f4')}
 else{p.r(gx-1,gy-6+bob,3,2,'#f3b3b3')}
 const sw=Math.round(Math.sin((o.t||0)*(mode==='idle'||mode==='graze'?5:9))*1.5);
 p.l(gx-10,gy-13+bob,gx-12+sw,gy-8+bob,'#3a2e2a');p.r(gx-13+sw,gy-8+bob,2,2,spot);
 const hxx=gx+9+hx,hyy=gy-15+bob+hd;
 p.r(hxx-1,hyy,7,6,sh(body,-.04));p.r(hxx+4,hyy+3,3,3,z?'#ff9aa0':'#f3b3b3');p.p(hxx+5,hyy+4,'#7a3a3a');
 p.p(hxx+1,hyy+1,z?'#38ffe8':'#1a1a1a');if(z)p.p(hxx+1,hyy,'#d6fff8');
 p.l(hxx,hyy-1,hxx-1,hyy-4,'#efe8d0');p.l(hxx+3,hyy-1,hxx+4,hyy-4,'#efe8d0');p.p(hxx-2,hyy,sh(body,-.2));
 if(mode==='graze'&&f===2)p.p(hxx+6,hyy+5,'#7bd05a');
 if(mode==='bite'&&f===2)p.r(hxx+3,hyy+4,3,2,'#4a1a22');
 return bob;
}
function dog(p,gx,gy,o){
 const f=o.f|0,mv=o.mode==='walk',ph=[2,0,-2,0][f],bob=mv?[0,-1,0,-1][f]:0;
 p.r(gx-5+(mv?ph:0),gy-4,2,4,'#5a3a20');p.r(gx+3-(mv?ph:0),gy-4,2,4,'#5a3a20');p.r(gx-3-(mv?ph:0),gy-4,2,4,'#7a5430');p.r(gx+5+(mv?ph:0),gy-4,2,4,'#7a5430');
 p.ball(gx+.5,gy-7+bob,6,'#a4723c',3.2);p.r(gx-2,gy-5+bob,6,2,'#f4ecd8');
 p.ball(gx+7.5,gy-10+bob,3.6,'#b07a40',3.2);p.r(gx+9,gy-9+bob,3,3,'#f4ecd8');p.p(gx+11,gy-9+bob,'#1a1a1a');p.p(gx+8,gy-11+bob,'#1a1a1a');
 p.poly([[gx+5,gy-14+bob],[gx+7,gy-11+bob],[gx+4,gy-10+bob]],'#5a3a20');
 if(mv||f===1)p.p(gx+10,gy-6+bob,'#ff7a8a');
 const wag=Math.round(Math.sin((o.t||0)*18)*2);p.l(gx-6,gy-9+bob,gx-8+wag,gy-13+bob,'#5a3a20');p.p(gx-8+wag,gy-13+bob,'#f4ecd8');
}
/* ---------- Katapult / Kanone ---------- */
function siege(p,gx,gy,o){
 const f=o.f|0,m=o.mode,age=o.age|0,roll=m==='walk'?f:0;
 const wheel=(x)=>{p.ball(x+.5,gy-4,4.6,'#4a3322',4.6);const a=roll*Math.PI/4;for(let i=0;i<4;i++){const q=a+i*Math.PI/2;p.l(x+.5,gy-4,x+.5+Math.cos(q)*3.6,gy-4+Math.sin(q)*3.6,'#9a7a52')}p.p(x,gy-4,'#d9a870')};
 wheel(gx-8);wheel(gx+8);
 p.poly([[gx-11,gy-6],[gx+11,gy-6],[gx+9,gy-9],[gx-9,gy-9]],'#8a5a30');p.l(gx-10,gy-9,gx+9,gy-9,'#b07e48');p.l(gx-9,gy-6,gx+10,gy-6,'#4a2f18');
 if(age>=4){ /* Kanone */
  const rc=m==='shoot'?[0,0,-3,-1][f]:0,y=gy-12;
  p.poly([[gx-6+rc,y-1],[gx+9+rc,y-4],[gx+10+rc,y+1],[gx-6+rc,y+3]],(x,yy)=>yy<y-1?'#5a5a64':yy<y+1?'#33333a':'#202026');p.r(gx+9+rc,y-5,3,6,'#1a1a1e');p.p(gx-6+rc,y,'#d4a638');p.r(gx-4+rc,y-2,1,4,'#d4a638');
  if(m==='shoot'&&f>=2){const r=f===2?4:3;for(let i=0;i<9;i++){const a=hs(i,f)*6.28,d=hs(i,f,3)*r;p.p(gx+13+Math.cos(a)*d+f,y-2+Math.sin(a)*d,i%2?'#e0e0e0':'#9a9aa0')}if(f===2){p.r(gx+12,y-3,3,3,'#fff2a0');p.p(gx+14,y-2,'#ff9a30')}}
 }else{ /* Katapult */
  const ang=m==='shoot'?[2.9,2.0,-.2,-.5][f]:2.6,ex=gx-2+Math.cos(ang+Math.PI)*0,ar=12;
  p.r(gx-4,gy-16,3,7,'#6a4a2a');p.r(gx+2,gy-16,3,7,'#7a5a3a');p.r(gx-4,gy-17,9,2,'#8a6a42');
  const px=gx+Math.cos(ang)*-1*ar*-1,py=gy-15-Math.sin(ang)*ar*.0;
  const tx=gx+.5+Math.cos(ang)*ar,ty=gy-15+Math.sin(ang)*ar;
  p.l(gx+.5,gy-15,tx,ty,'#7a5232');p.l(gx+.5,gy-14,tx,ty+1,'#4a2f18');
  p.ball(tx,ty,2.4,'#5a4030');
  if(m!=='shoot'||f<2)p.ball(tx,ty-3,2.2,'#8a8f94');
  else if(f===2){p.ball(tx+5,ty-6,2.2,'#8a8f94')}
  p.l(gx-6,gy-9,gx-2,gy-16,'#6a4a30');
 }
}
/* ---------- Fabrik ---------- */
function build(spec){
 const [k,z,mode,f,pc,age,sack]=spec,p=new Pix(UW,UH),gx=UAX,gy=UAY,band=pc||'#c33',t=f*.25;
 if(k==='cow'||k==='rcow'){
  const m=mode==='walk'?'walk':mode==='bite'?'bite':'idle';
  const bob=cow(p,gx,gy,{f,mode:m,z:true,t});
  if(k==='rcow')human(p,{gx:gx-1,gy:gy-12+bob,f,mode:'idle',z:true,col:'#4b6660',noLegs:true,hat:'zhair'});
 }else if(k==='dog')dog(p,gx,gy,{f,mode:mode==='walk'?'walk':'idle',t});
 else if(k==='siege')siege(p,gx,gy,{f,mode:mode==='walk'?'walk':mode==='shoot'?'shoot':'idle',age});
 else if(k==='rider'||k==='knight'){
  const kn=k==='knight',mv=mode==='walk',m=mode==='melee'?'melee':mv?'walk':'idle';
  const bob=horse(p,gx-1,gy,{f,mode:mv?'walk':'idle',col:kn?'#ece7dc':'#8f5c34',mane:kn?'#7a7a86':'#2f1f12',cloth:kn?band:'#a8402e',t});
  const lance={hand:(ff,sx,sy)=>[sx+(m==='melee'?[0,-1,3,1][ff]:1),sy+2],draw:(pp,x,y)=>{tool(pp,x-3,y,m==='melee'?.05:-.55,18,'#c9a06a','spear');const lx=x-3+Math.cos(m==='melee'?.05:-.55)*14,ly=y+Math.sin(m==='melee'?.05:-.55)*14;pp.poly([[lx,ly],[lx-5,ly+1],[lx-5,ly+4]],band)}};
  human(p,{gx:gx-1,gy:gy-9+bob,f,mode:m==='melee'?'melee':'idle',col:kn?'#b9c0c7':'#3a5fb0',trim:kn?'#8a939b':'#27407e',hat:kn?'helm':'band',band,hair:'#6b4a2b',noLegs:true,tool:lance,scarf:kn?null:band});
  p.r(gx-3,gy-14+bob,3,4,sh(kn?'#8a939b':'#4a3326',0));p.p(gx-3,gy-10+bob,'#2b1d15');
 }else{
  const z2=!!z,mv=mode==='walk';
  const cols={vil:['#e0a83e','#a87a22'],club:['#b8452f','#7a2a1c'],spear:['#9a7a3c','#5a4220'],bow:['#3f8a4a','#2a5a30'],priest:['#efe8d6','#c9a23a'],zombie:['#4b6660','#2c3f3c']}[k]||['#888','#555'];
  const o={gx,gy,f,mode:mv?'walk':mode||'idle',col:cols[0],trim:cols[1],z:z2,band,scarf:z2?null:band};
  if(z2){o.hat='zhair'}
  else if(k==='vil'){o.hat='straw';o.band=band;o.sack=mv?sack:null;
   const T={chop:TOOLS.chop,mine:TOOLS.mine,dig:TOOLS.dig,farm:TOOLS.farm}[mode];if(T){o.tool=T;o.mode=mode}}
  else if(k==='club'){o.hat='band';o.hair='#6b3a1f';o.tool=mode==='melee'?TOOLS.club:TOOLS.clubIdle;if(mode==='melee')o.mode='melee'}
  else if(k==='spear'){o.hat='band';o.hair='#8a6a2a';o.tool=mode==='melee'?TOOLS.spear:TOOLS.spearIdle;if(mode==='melee')o.mode='melee'}
  else if(k==='priest'){o.hat='hood'}
  else if(k==='bow'){o.hat='hood';o.tool=mode==='shoot'?TOOLS.bow:TOOLS.bowIdle;if(mode==='shoot')o.mode='shoot'}
  if(mode==='bite')o.mode='bite';
  human(p,o);
 }
 return p.outline().c;
}
/* Rahmen-Auswahl: mode = walk|idle|<Tätigkeit>, Uhrzeit t, eigene Phase ph */
const RATE={walk:9,idle:2.2,chop:8,mine:8,dig:7,farm:6,melee:7,shoot:5,bite:7,graze:2.5};
export function frameOf(mode,t){const f=Math.floor(t*(RATE[mode]||6));return mode==='idle'?[0,0,0,1,1,1,0,0,2,3][(f%10+10)%10]>>0:((f%4)+4)%4}
export function unitImg(k,z,mode,f,pc,age,sack){
 const key=k+'|'+(z?1:0)+'|'+mode+f+'|'+pc+'|'+(k==='siege'?Math.min(age,4):0)+'|'+sack;let c=SPR.get(key);
 if(!c){c=build([k,z,mode,f,pc,age,sack]);SPR.set(key,c)}return c;
}
export function strikeFrame(mode){return mode==='chop'||mode==='mine'||mode==='dig'?2:mode==='farm'?2:mode==='melee'?2:mode==='shoot'?3:-1}
/* freie Tiere für Weiden und Ställe */
const AMB=new Map();
export function cowImg(mode,f,i){const key=mode+f+i;let c=AMB.get(key);if(!c){const p=new Pix(UW,UH);cow(p,UAX,UAY,{f,mode,z:false,t:i+f});c=p.outline().c;AMB.set(key,c)}return c}
export function horseImg(f,mode,col){const key='h'+f+mode+col;let c=AMB.get(key);if(!c){const p=new Pix(UW,UH);horse(p,UAX-1,UAY,{f,mode,col,t:f});c=p.outline().c;AMB.set(key,c)}return c}
