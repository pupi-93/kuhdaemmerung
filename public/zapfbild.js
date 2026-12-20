/* Ewig Kölle – Theke malen (Pixel Art 160×80). Zustand Z kommt aus zapf.js.
   Links Fass mit Hebelhahn, Mitte Kölschkranz und Bierdeckel, rechts die Gäste hinter der Theke. */
export const W=160,H=80,GH=20,EICH=.8,KMAX=11,TAPX=39,CUPY=34,LANE=38,KX=76,KY=59,GX0=106,GDX=11;
export const slot=(i,cx=KX,cy=KY)=>{const a=i/KMAX*Math.PI*2+Math.PI/2;return{i,x:Math.round(cx+Math.cos(a)*12),y:Math.round(cy+Math.sin(a)*2.2),s:Math.sin(a)}};
export const guestX=i=>GX0+i*GDX;
const C={
 wall:'#4a2c16',wall2:'#3e2412',wallL:'#5a3820',band:'#2c190c',
 bar:'#7a4a22',barT:'#a8703a',barL:'#c48a4a',barD:'#4e2e14',
 fass:'#8a5428',fassL:'#a86a34',fassD:'#5e3818',hoop:'#3a3a40',hoopL:'#7a7a84',
 brass:'#d8a838',brassL:'#f6dc7a',brassD:'#8a6418',
 beer:'#e8b42c',beerL:'#f6d462',beerD:'#c48c18',foam:'#fff8e6',foamD:'#e6d8b8',
 glass:'#bcdce4',glassL:'#ffffff',glassD:'#7aa0aa',tray:'#9aa0a8',trayL:'#d4d8de',trayD:'#5a6068',deckel:'#f0e8d0',ink:'#2a4a9a',
};
const SKIN=['#f0c49a','#d8a070','#a86a40','#f4d0b0'],HAIR=['#3a2614','#c8a040','#8a2a10','#202020','#b0b0b0','#6a4020'],
 SHIRT=['#2a6a3a','#9a2a2a','#2a4a8a','#c8a040','#6a3a7a','#3a7a8a'];
export function painter(g0){
 let g=g0;const oc=document.createElement('canvas');oc.width=24;oc.height=40;const octx=oc.getContext('2d');
 const P=(x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)},R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 /* Kölsch-Stange: x/top = Innenkante oben links; lv/fo = Bier/Schaum 0..1; ang = Neigung (Drehpunkt am Rand) */
 function stange(x,top,lv,fo,sp,small,ang,bub){
  if(ang>.02&&!small){const og=g;g=octx;octx.clearRect(0,0,24,40);stange(6,5,lv,fo,sp,small,0,bub);g=og;g.save();g.translate(x+2,top);g.rotate(-ang);g.drawImage(oc,-8,-5);g.restore();return}
  const h=small?12:GH,w=small?3:5,lp=Math.round(Math.min(lv,1.02)*h),fp=Math.max(0,Math.round(fo*h));
  for(let y=0;y<h;y++){P(x-1,top+y,C.glassD);P(x+w,top+y,C.glass)}
  R(x-1,top+h,w+2,small?1:2,C.glass);P(x,top+h,C.glassL);
  for(let y=0;y<lp&&y<h+1;y++){const yy=top+h-1-y;R(x,yy,w,1,C.beer);P(x,yy,C.beerL);P(x+w-1,yy,C.beerD)}
  if(bub)for(const [bx,by] of bub)if(by<lp-1)P(x+1+(bx%3),top+h-1-by|0,C.beerL);
  for(let y=0;y<fp;y++){const yy=top+h-1-lp-y;R(x-(yy<top?1:0),yy,w+(yy<top?2:0),1,y===fp-1?C.foam:(y%2?C.foamD:C.foam))}
  if(!small){P(x-1,top+h-Math.round(EICH*h),C.brassL);P(x+w,top+h-Math.round(EICH*h),C.brassL)}
  P(x+w-2,top+2,C.glassL);P(x+w-2,top+3,C.glassL);
  if(sp){for(let y=0;y<Math.round(sp*h);y++)P(x+w,top+y,C.beerL);R(x-2,top+h+1,w+5,1,C.beerD)}
 }
 function wand(t){
  R(0,0,W,56,C.wall);for(let x=0;x<W;x+=9){R(x,4,1,52,C.wall2);R(x+1,4,1,52,C.wallL)}
  R(0,0,W,4,C.band);R(0,4,W,1,C.barD);
  /* Bord mit leeren Stangen */
  R(46,15,52,2,C.barT);R(46,17,52,1,C.barD);for(let i=0;i<7;i++){const x=49+i*7;R(x,7,3,8,C.glassD);P(x,7,C.glass);P(x+1,8,C.glassL)}
  /* Lampen */
  for(const lx of [60,128]){R(lx,0,1,5,C.band);R(lx-3,5,7,2,C.brassD);R(lx-4,7,9,1,C.brass);P(lx,8,'#fff4c0')}
 }
 function fass(open){
  R(5,44,3,12,C.barD);R(28,44,3,12,C.barD);R(4,43,29,2,C.bar);
  for(let y=16;y<43;y++){const k=1-Math.pow((y-29.5)/13.5,2),w=Math.round(24+3*k);R(31-w,y,w,1,y<21?C.fassL:y>38?C.fassD:C.fass)}
  for(const hx of [10,23]){R(hx,16,2,27,C.hoop);R(hx,16,1,27,C.hoopL)}
  for(let y=17;y<42;y++){const k=Math.sqrt(Math.max(0,1-Math.pow((y-29.5)/12.5,2)));R(31,y,Math.round(3*k)+1,1,C.fassD)}
  R(31,17,1,25,C.hoop);
  /* Hahn mit Auslauf */
  R(33,26,8,3,C.brass);R(33,26,8,1,C.brassL);R(39,29,3,3,C.brass);R(39,31,3,1,C.brassD);
  /* Hebel: folgt dem Finger, kippt nach vorn */
  const a=-.15+open*1.15;for(let k=0;k<11;k++){const px=36+Math.sin(a)*k,py=25-Math.cos(a)*k;P(px,py,k<2?C.brassD:'#2a1a10');P(px+1,py,'#4a2a14')}
  const ex=36+Math.sin(a)*11,ey=25-Math.cos(a)*11;R(ex-1,ey-1,3,3,'#1a0e06');P(ex,ey-1,'#6a4a2a');
  R(32,55,13,2,C.trayD);R(32,55,13,1,C.trayL);
 }
 function theke(){
  R(0,54,W,26,C.bar);R(0,54,W,2,C.barL);R(0,56,W,6,C.barT);R(0,62,W,1,C.barD);
  for(let x=6;x<W;x+=18){R(x,65,1,15,C.barD);R(x+1,65,1,15,C.barT)}R(0,78,W,2,C.barD);
 }
 function gast(x,look,raise,t,drk){
  const b=Math.round(Math.sin(t*2+look)*.6),y=27+b,sk=SKIN[look%4],hr=HAIR[(look*5)%6],sh=SHIRT[(look*7+1)%6];
  R(x-4,y+7,8,24,sh);R(x-5,y+9,1,8,sh);R(x+4,y+9,1,8,sh);
  R(x-3,y,6,7,sk);R(x-3,y-1,6,2,hr);P(x-3,y+1,hr);P(x+2,y+1,hr);
  if(look%6===2){R(x-4,y-2,8,1,'#3a2a20');R(x-3,y-4,6,2,'#3a2a20')}
  if(look%6===4){R(x-3,y-2,7,2,'#9a2a2a');P(x+4,y-1,'#9a2a2a')}
  if(look%6===0){R(x-3,y+5,6,2,hr)}
  P(x-2,y+3,'#2a1a10');P(x+1,y+3,'#2a1a10');
  if(raise){R(x-1,y+5,2,1,'#6a2a20');R(x+4,y+1-(drk?2:0),3,7,C.beer);R(x+4,y-(drk?2:0),3,1,C.foam);R(x+4,y+8,2,4,sk)}
  else P(x-1,y+5,'#6a2a20'),P(x,y+5,'#6a2a20');
 }
 function deckel(n){
  const cx=52,cy=59;for(let y=-2;y<=2;y++){const w=Math.round(Math.sqrt(8-y*y)*3.4);R(cx-w,cy+y,w*2,1,y>0?C.foamD:C.deckel)}
  for(let i=0;i<Math.min(n,10);i++){const x0=cx-7+(i/5|0)*8,j=i%5;if(j<4)R(x0+j*2,cy-1,1,3,C.ink);else for(let k=0;k<7;k++)P(x0-1+k,cy+1-Math.round(k*2/6),C.ink)}
 }
 function kranz(kz,cx,cy){
  const rx=14,ry=2.6,slots=[...Array(KMAX)].map((_,i)=>slot(i,cx,cy));
  for(let a=0;a<Math.PI*2;a+=.03){const s=Math.sin(a);P(cx+Math.cos(a)*rx,cy+s*ry,s<0?C.trayD:C.tray)}
  const draw=s=>{const q=kz[s.i];if(q==null){R(s.x-1,s.y,4,1,C.trayD);return}stange(s.x,s.y-14,q>=.35?.8:.5,q>=.35?.12:.02,0,true)};
  slots.filter(s=>s.s<0).forEach(draw);
  R(cx,cy-20,2,20,C.tray);R(cx,cy-20,1,20,C.trayL);for(let a=0;a<Math.PI*2;a+=.2)P(cx+1+Math.cos(a)*3,cy-22+Math.sin(a)*2.4,a>Math.PI?C.trayL:C.tray);
  slots.filter(s=>s.s>=0).forEach(draw);
  for(let a=0;a<Math.PI;a+=.03){P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry+1,C.trayL);P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry+2,C.trayD)}
 }
 const glow=g0.createRadialGradient(80,20,4,80,34,100);glow.addColorStop(0,'rgba(255,196,96,.2)');glow.addColorStop(.6,'rgba(255,160,60,.05)');glow.addColorStop(1,'rgba(20,8,0,.35)');
 /* ein Bild: Z = Zustand, kz = Stangen im Kranz, gs = Gäste [{x,look,beer}] */
 return function malen(Z,kz,gs){
  wand(Z.t);
  for(const q of gs)gast(q.x,q.look,false,Z.t);
  for(const d of Z.drinkers)gast(d.x,d.look,true,Z.t,d.t<1);
  theke();fass(Z.open);deckel(kz.length);
  kranz(kz,Math.round(Z.kr.x),KY+(Z.land>0?Math.round(Math.sin(Z.land*20)):0)-(Z.kr.st==='out'||Z.kr.st==='drag'?1:0));
  /* Stange am Hahn wird gezapft */
  if(Z.cupOn)stange(TAPX,CUPY,Z.L,Z.F,Z.spill,false,Z.tilt*.5,Z.bub);
  if(Z.open>.08&&Z.cupOn){const y1=CUPY+GH-Math.round(Math.min(Z.L+Z.F,1.04)*GH);for(let y=32;y<y1;y++){P(41,y,C.beer);if(Z.open>.5)P(40+((y+Z.t*30)|0)%2*2,y,C.beerL)}}
  else if(Z.drip>0)P(41,32+((1-Z.drip)*20|0),C.beerL);
  for(const s of Z.gl)stange(Math.round(s.x),Math.round(s.y),s.L,s.F,s.sp,false,0);
  for(const f of Z.fly){const k=Math.min(1,f.k),x=f.x0+(f.x1-f.x0)*k,y=f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*14;stange(Math.round(x),Math.round(y),f.L,f.F,0,k>.5,0)}
  for(const c of Z.shards){P(c.x,c.y,c.c)}
  /* Hinweis für Neue: Pfeil am Hebel, bis zum ersten Zapfen */
  if(Z.hint&&(Z.t*2|0)%2){const y=8+((Z.t*6)%4|0);R(45,y,3,5,'#fff4c0');R(43,y+5,7,1,'#fff4c0');R(44,y+6,5,1,'#fff4c0');R(45,y+7,3,1,'#fff4c0');P(46,y+8,'#fff4c0')}
  g.fillStyle=glow;g.fillRect(0,0,W,H);
 };
}
