/* Ewig Kölle – Jagd: Tiere. Aussehen (Vierbeiner mit Gelenken, Gangarten), Verhalten (verstecken, äsen, sichern, fliehen,
   angreifen) und Trefferzonen. Koordinaten: X in der Ebene der eigenen Tiefe z (siehe welt.js). */
import {LW,PZ,VW,groundY,scaleZ,bushXs} from './welt.js';
/* len/h = Rumpf, leg = Beinlänge, neck/head, sp = Tempo, ear: long|deer|pointy|round|cow */
export const LOOK={
 hase:{len:18,h:12,leg:5,neck:3,head:6,sp:80,c:'#a8845e',d:'#6a5038',b:'#e8dcc8',ear:'long',tail:'puff',hop:1},
 reh:{len:36,h:18,leg:20,neck:15,head:8,sp:42,c:'#b8743c',d:'#6e4220',b:'#e8c8a0',ear:'deer',tail:'rump',jump:1},
 hirsch:{len:46,h:24,leg:25,neck:19,head:10,sp:32,c:'#8e5632',d:'#4e2e16',b:'#c89868',ear:'deer',tail:'rump',ant:1,mane:1,jump:1},
 schwein:{len:42,h:22,leg:10,neck:4,head:13,sp:48,c:'#4e4036',d:'#2a201a',b:'#6a5a4a',ear:'pig',tail:'thin',tusk:1,brist:1},
 ur:{len:66,h:34,leg:24,neck:8,head:15,sp:24,c:'#3a2a20',d:'#1a120c',b:'#6a5040',ear:'cow',tail:'thin',horn:1,hump:1,gold:1},
 wolf:{len:40,h:16,leg:18,neck:10,head:10,sp:0,c:'#8c8c94',d:'#4a4a52',b:'#d8d8d8',ear:'pointy',tail:'bushy',zt:9},
 baer:{len:52,h:32,leg:17,neck:6,head:15,sp:0,c:'#6e4628',d:'#3a2414',b:'#8a5a38',ear:'round',tail:'none',hump:1,zt:12}
};
const rnd=(a,b)=>a+Math.random()*(b-a);
/* Bildschirmlage (ungezoomt) */
export function scr(a,cx,cy,VH){const p=PZ(a.z);return[a.X-cx*(LW(p)-VW),groundY(a.z,VH)-cy*VH*.12*(.5+p*.5),scaleZ(a.z)]}
const setZ=(a,z)=>{a.X*=LW(PZ(z))/LW(PZ(a.z));a.z=z};
export const alive=a=>['walk','graze','alert','flee','come','charge'].includes(a.st);
/* Auftauchen: meist aus einem Busch (raschelt vorher), sonst vom Rand */
export function spawn(a,cx){
 const L=LOOK[a.k];a.L=L;a.ph=a.r*6;a.t=0;a.look=0;a.neck=0;a.hp0=a.hp;
 if(L.zt){a.z=0;const w=LW(PZ(0));a.X=(cx*(w-VW)+VW*(.15+a.r*.7));a.st='come';return'gefahr'}
 a.z=a.l;const xs=bushXs(a.z),w=LW(PZ(a.z));
 if(a.r<.75){a.X=xs[Math.floor(a.r/.75*xs.length)%xs.length];a.st='hide';a.t=rnd(1.2,2)}else{a.X=a.dir>0?-40:w+40;a.st='walk'}
 a.sp=(L.sp||30)*(.85+a.r*.3);return L.gold?'gold':'';
}
/* Schritt. W = Welt: noise (Unruhe 0–1), bite(), charge(a) */
export function step(a,dt,W){
 const L=a.L,w=LW(PZ(a.z));a.t-=dt;
 const gait=a.st==='flee'||a.st==='charge'||a.st==='come'?(L.hop?14:11):a.st==='walk'?(L.hop?10:6):0;a.ph+=dt*gait;
 a.look+=((a.st==='alert'?1:0)-a.look)*Math.min(1,dt*6);a.neck+=((a.st==='graze'?-1:a.st==='alert'?1:0)-a.neck)*Math.min(1,dt*5);
 if(a.st==='hide'){if(a.t<=0){a.st=Math.random()<.4?'graze':'walk';a.t=rnd(1.5,3)}return}
 if(a.st==='walk'){a.X+=a.dir*a.sp*dt;if(a.t<=0){const r=Math.random();a.st=r<.45&&!L.hop?'graze':r<.7?'alert':'walk';a.t=a.st==='alert'?rnd(1,2):rnd(1.5,3.5)}}
 else if(a.st==='graze'){if(a.t<=0){a.st='walk';a.t=rnd(1.5,3)}}
 else if(a.st==='alert'){if(a.t<=0){a.st=W.noise>.55?'flee':'walk';a.t=rnd(1.5,3);if(a.st==='flee')a.dir=a.X<w/2?-1:1}}
 else if(a.st==='flee')a.X+=a.dir*a.sp*2.8*dt;
 else if(a.st==='come'||a.st==='charge'){const zt=a.st==='charge'?2.6:L.zt;setZ(a,a.z+2.6/zt*dt);
  const cxW=W.cx*(LW(PZ(a.z))-VW)+VW/2;a.X+=(cxW-a.X)*dt*.5+Math.sin(a.ph*.3+a.r*9)*25*dt;a.dir=cxW>a.X?1:-1;
  if(a.z>=2.6){a.st='gone';if(a.k==='schwein')W.umgerannt(a);else W.bite(a)}}
 else if(a.st==='dead'){a.dt+=dt;if(a.dt>3)a.st='gone'}
 /* Unruhe: wer äst oder geht, sichert; wer sichert, flieht */
 if((a.st==='walk'||a.st==='graze')&&W.noise>.5&&Math.random()<dt*W.noise*1.5){a.st='alert';a.t=rnd(.6,1.2)}
 if((a.st==='walk'||a.st==='flee')&&(a.X<-80||a.X>w+80))a.st='gone';
}
/* Kopf und Rumpf relativ zum Fußpunkt (ungespiegelt, Maßstab 1) */
function pose(a){const L=a.L,sh=[L.len*.34,-L.leg-L.h*.6],an=-.7-a.neck*.75+(a.neck<0?a.neck*-.1:0),gr=a.neck<0?-a.neck:0;
 const nx=Math.cos(an)*L.neck,ny=Math.sin(an)*L.neck+gr*(L.leg+L.h*.4);return{sh,head:[sh[0]+nx+L.head*.4,sh[1]+ny]}}
/* Trefferzone: 1 = Kopf, .5 = Rumpf, 0 = vorbei. px,py ungezoomte Bildpunkte */
export function hitTest(a,px,py,cx,cy,VH,dx=0){
 const [sx0,sy,s]=scr(a,cx,cy,VH),sx=sx0+dx,L=a.L,P=pose(a),hx=sx+a.dir*P.head[0]*s,hy=sy+P.head[1]*s,hr=Math.max(4,L.head*.75*s);
 if((px-hx)**2+(py-hy)**2<=hr*hr)return 1;
 const bx=sx,by=sy+(-L.leg-L.h*.45)*s,rx=L.len*.58*s,ry=Math.max(5,L.h*.62*s);return((px-bx)/rx)**2+((py-by)/ry)**2<=1?.5:0;
}
/* Tempo auf dem Bildschirm (für Vorhalt und Vorhersage) */
export const vel=a=>a.st==='walk'?a.dir*a.sp:a.st==='flee'?a.dir*a.sp*2.8:0;
/* ---------- Zeichnen ---------- */
function ell(g,x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,7);g.fill()}
function legs(g,a,L,run){const hip=-L.leg-L.h*.2,amp=run?.9:.45;
 for(const [lx,o,back] of [[-L.len*.3,0,1],[-L.len*.22,Math.PI,1],[L.len*.26,Math.PI,0],[L.len*.34,0,0]]){
  const s=a.st==='walk'||run?Math.sin(a.ph+o):0,u=L.leg*.55,ang=s*amp,kx=lx+Math.sin(ang)*u,ky=hip+Math.cos(ang)*u,bend=(back?-1:1)*(.25+Math.max(0,-s)*.6);
  g.strokeStyle=o?L.d:L.c;g.lineWidth=Math.max(1.5,L.len*.07);g.lineCap='round';g.beginPath();g.moveTo(lx,hip);g.lineTo(kx,ky);g.lineTo(kx+Math.sin(ang+bend)*L.leg*.5,Math.min(0,ky+Math.cos(ang+bend)*L.leg*.5));g.stroke()}}
export function drawAnimal(g,a,sx,sy,s,T){
 const L=a.L,dead=a.st==='dead',run=a.st==='flee'||a.st==='charge'||a.st==='come';
 g.save();g.translate(sx,sy);g.globalAlpha=.28;ell(g,0,0,L.len*.6*s,3*s,'#000');g.globalAlpha=1;
 if(L.gold){g.save();g.globalAlpha=.3+Math.sin(T*6)*.12;const r=g.createRadialGradient(0,-L.h*s,4,0,-L.h*s,L.len*s);r.addColorStop(0,'#fff3a0');r.addColorStop(1,'#ffd04000');g.fillStyle=r;g.fillRect(-L.len*s,-L.h*2.4*s,L.len*2*s,L.h*2.6*s);g.restore()}
 g.scale(s*a.dir,s);
 if(dead){const u=Math.min(1,a.dt*2.5);g.rotate(-u*1.5);g.translate(0,-u*L.h*.3);g.globalAlpha=Math.max(0,1-(a.dt-2.3)/.7)}
 let bob=run?-Math.abs(Math.sin(a.ph))*L.h*.25:0;if(L.hop&&(a.st==='walk'||run))bob=-Math.abs(Math.sin(a.ph*.5))*L.h*.8;if(L.jump&&a.st==='flee')bob=-Math.abs(Math.sin(a.ph*.5))*L.h*.9;
 g.translate(0,bob);
 if(!L.hop)legs(g,a,L,run);else{ell(g,-L.len*.25,-L.h*.25,L.len*.28,L.h*.3,L.d);ell(g,L.len*.25,-2,3,2,L.d)}
 const by=-L.leg-L.h*.45;
 /* Schwanz */
 if(L.tail==='puff')ell(g,-L.len*.5,by,3,3,'#fff');if(L.tail==='rump')ell(g,-L.len*.46,by-1,L.h*.28,L.h*.36,'#f4ead8');
 if(L.tail==='bushy'){g.strokeStyle=L.c;g.lineWidth=L.h*.35;g.beginPath();g.moveTo(-L.len*.45,by-2);g.quadraticCurveTo(-L.len*.75,by+2,-L.len*.7,by+L.h*.6+Math.sin(T*3)*2);g.stroke()}
 if(L.tail==='thin'){g.strokeStyle=L.d;g.lineWidth=1.5;g.beginPath();g.moveTo(-L.len*.48,by-2);g.lineTo(-L.len*.56,by+L.h*.5+Math.sin(T*4+a.r)*2);g.stroke()}
 /* Rumpf: Hüfte, Brust, Bauch, Licht von oben */
 ell(g,-L.len*.22,by,L.len*.32,L.h*.5,L.c);ell(g,L.len*.2,by-L.h*.05,L.len*.34,L.h*.55,L.c);ell(g,0,by+L.h*.15,L.len*.42,L.h*.32,L.b);ell(g,0,by,L.len*.45,L.h*.38,L.c);
 g.globalAlpha*=.25;ell(g,0,by-L.h*.3,L.len*.36,L.h*.14,'#fff');g.globalAlpha=dead?Math.max(0,1-(a.dt-2.3)/.7):1;
 if(L.hump)ell(g,L.len*.18,by-L.h*.42,L.len*.25,L.h*.3,L.c);
 if(L.brist){g.strokeStyle=L.d;g.lineWidth=1.4;for(let i=0;i<7;i++){g.beginPath();g.moveTo(-L.len*.25+i*L.len*.08,by-L.h*.4);g.lineTo(-L.len*.27+i*L.len*.08,by-L.h*.62);g.stroke()}}
 if(L.mane)ell(g,L.len*.36,by-L.h*.2,L.len*.14,L.h*.5,L.d,.4);
 /* Hals und Kopf */
 const P=pose(a),[hx,hy]=P.head;
 g.strokeStyle=L.c;g.lineWidth=L.head*(L.ear==='pig'||L.ear==='round'?1.3:.9);g.lineCap='round';g.beginPath();g.moveTo(P.sh[0],P.sh[1]+L.h*.2);g.lineTo(hx-L.head*.3,hy);g.stroke();
 if(a.look>.5&&!dead){ /* schaut dich an: Gesicht von vorn */
  g.scale(a.dir,1);const fx=hx*a.dir;
  ears(g,L,fx,hy,1);ears(g,L,fx,hy,-1);ell(g,fx,hy,L.head*.55,L.head*.6,L.c);ell(g,fx,hy+L.head*.3,L.head*.32,L.head*.24,L.b);
  for(const e of [-1,1]){ell(g,fx+e*L.head*.22,hy-L.head*.12,1.6,1.8,'#111');ell(g,fx+e*L.head*.22+.5,hy-L.head*.2,.6,.6,'#fff')}
  ell(g,fx,hy+L.head*.32,L.head*.12,L.head*.08,'#111');if(L.ant)antlers(g,fx,hy-L.head*.4,1,L);if(L.horn)horns(g,fx,hy-L.head*.3,L)
 }else{
  ears(g,L,hx-L.head*.2,hy,0);ell(g,hx,hy,L.head*.65,L.head*.42,L.c,a.neck<0?.9:.15);ell(g,hx+L.head*.55,hy+L.head*.12+(a.neck<0?L.head*.4:0),L.head*.3,L.head*.24,L.d);
  ell(g,hx+L.head*.12,hy-L.head*.1,1.3,1.3,dead?L.d:'#111');
  if(L.ant)antlers(g,hx-L.head*.1,hy-L.head*.35,0,L);if(L.horn)horns(g,hx,hy-L.head*.3,L);
  if(L.tusk){g.strokeStyle='#efe6d0';g.lineWidth=1.6;g.beginPath();g.moveTo(hx+L.head*.6,hy+L.head*.25);g.quadraticCurveTo(hx+L.head*.85,hy,hx+L.head*.7,hy-L.head*.15);g.stroke()}
 }
 if(run&&(a.k==='wolf'||a.k==='baer'||a.st==='charge')&&!dead){ell(g,hx+L.head*.12,hy-L.head*.1,1.8,1.8,'#ff3020')}
 g.restore();
}
function ears(g,L,x,y,side){const c=L.d;
 if(L.ear==='long')for(const o of side?[side*2]:[-1,2]){ell(g,x+o,y-L.head*1.05,L.head*.18,L.head*.7,c,side*.25-.15)}
 else if(L.ear==='deer'||L.ear==='pointy'){const o=side?side*L.head*.45:0;ell(g,x+o,y-L.head*.6,L.head*.16,L.head*.38,c,side?side*.6:-.4)}
 else if(L.ear==='round'||L.ear==='pig'||L.ear==='cow'){const o=side?side*L.head*.5:-L.head*.1;ell(g,x+o,y-L.head*.45,L.head*.22,L.head*.2,c)}}
function antlers(g,x,y,front,L){g.strokeStyle='#e8d8b0';g.lineWidth=1.8;g.lineCap='round';const s=L.head/10;
 for(const sx of front?[-1,1]:[-.6,.4]){g.beginPath();g.moveTo(x,y);g.lineTo(x+sx*4*s,y-12*s);g.lineTo(x+sx*10*s,y-20*s);g.moveTo(x+sx*2.5*s,y-7*s);g.lineTo(x+sx*10*s,y-9*s);g.moveTo(x+sx*4*s,y-12*s);g.lineTo(x+sx*1*s,y-21*s);g.moveTo(x+sx*7*s,y-16*s);g.lineTo(x+sx*13*s,y-16*s);g.stroke()}}
function horns(g,x,y,L){g.strokeStyle='#f2ead4';g.lineWidth=2.6;for(const sx of [-1,1]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+sx*L.head*.9,y-L.head*.2,x+sx*L.head*.8,y-L.head*.9);g.stroke()}}
