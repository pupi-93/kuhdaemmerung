/* Ewig Kölle – Jagd-Minigame: Pirsch im Waldpanorama.
   Wischen = umsehen. Halten = zielen (Zoom, Bogen spannt sich, Finger führt fein). Loslassen = Schuss. 📯 = Lockruf.
   Der Server kennt Tierliste und Pfeile (sim/jagdgang.js), hier läuft das Bild. Gemeldet wird jeder Schuss. */
import {LW,PZ,VW,bushes,drawLayer,farn,groundY,makeWelt,sky} from './welt.js';
import {LOOK,alive,drawAnimal,hitTest,scr,spawn,step,vel} from './tiere.js';
const rnd=(a,b)=>a+Math.random()*(b-a),ease=u=>1-(1-u)**3,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}};
export const RUNDE=80; /* Sekunden bis die Sonne hoch steht */
export function mountJagd(host,api){
 const cv=document.createElement('canvas');cv.className='jg-cv';host.append(cv);const g=cv.getContext('2d');
 let VH=400,sc=1,welt=null;
 const fit=()=>{const w=Math.min(host.clientWidth||360,620),d=Math.min(2,devicePixelRatio||1),ah=Math.max(260,innerHeight-64);
  VH=Math.round(cl(VW*ah/w,260,640));sc=w/VW*d;cv.width=w*d|0;cv.height=w*VH/VW*d|0;cv.style.width=w+'px';cv.style.height=(w*VH/VW|0)+'px';welt=makeWelt(VH);cam.ay=VH*.14};
 const G0=api.gang(),A=G0[2].map(([k,t,l,dir,r],i)=>({i,k:api.TK[k],t,l,dir,r,st:'wait',hp:G0[3][i]}));
 for(const a of A)if(a.hp<=0)a.st='gone';
 let T=api.elapsed(),pf=G0[4],combo=G0[7],best=G0[7],kills=[],noise=0,over=0,endT=0,run=true,last=performance.now(),
  cam={x:.5,y:0,ay:0,vx:0,z:1,tz:1},ptr=null,aim=null,arrows=[],P=[],TX=[],HM=[],FLY=[],birds=[],shake=0,stop=0,slow=1,slowT=0,flash=0,red=0,
  banner=null,lockCD=0,hint=1,hud={w:G0[5],f:G0[6],bw:0,bf:0},shownW=G0[5],rustle=new Map();
 const say=(txt,x,y,col='#fff',size=14,l=1.2)=>TX.push({txt,x,y,col,size,l,t:0});
 const burst=(x,y,n,col,sp=80,gr=160,sz=3)=>{for(let i=0;i<n;i++){const a=rnd(0,7),v=rnd(.3,1)*sp;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.4,l:rnd(.4,.9),t:0,c:col,s:rnd(1,sz),g:gr})}};
 const flock=(x,y)=>{for(let i=0;i<7;i++)birds.push({x:x+rnd(-20,20),y:y+rnd(-8,8),vx:rnd(-60,60),vy:rnd(-90,-50),t:0})};
 const W={get noise(){return noise},get cx(){return cam.x},
  bite(a){if(over)return;over=1;shake=22;flash=1;red=1;vib([200,60,200]);api.sound('knurr');say('ERWISCHT!',VW/2,VH*.45,'#ff4a3a',34,2.2);setTimeout(()=>api.biss({kills,best}),1100)},
  umgerannt(){shake=16;flash=.6;noise=1;vib(160);say('Umgerannt! 🐗',VW/2,VH*.5,'#ff9a6a',20,1.5);api.sound('fail')}};
 /* ---------- Schießen ---------- */
 /* Zielpunkt F (ungezoomt): Mitte quer, Höhe frei (cam.ay). Beim Zoomen wandert F in die Bildmitte (S0) */
 const F=()=>[VW/2,VH/2+cam.ay],S0=()=>{const u=cl((cam.z-1)/1.3,0,1),[fx,fy]=F();return[fx+(VW/2-fx)*u,fy+(VH/2-fy)*u]};
 const toS=(x,y)=>{const [fx,fy]=F(),[ox,oy]=S0();return[ox+(x-fx)*cam.z,oy+(y-fy)*cam.z]};
 const sway=()=>{const A0=aim?(aim.full>0&&aim.full<1.8?1.2:3)+(1-aim.ten)*7+Math.max(0,aim.full-1.8)*9:0;return[Math.sin(T*1.3)*A0,Math.sin(T*2.6)*A0*.5]};
 const center=()=>{const [fx,fy]=F(),[sx,sy]=sway();return[fx+sx/cam.z,fy+sy/cam.z]};
 function zOf(y){if(y<groundY(0,VH))return-.3;for(let z=0;z<=2.6;z+=.05)if(groundY(z,VH)-cam.y*VH*.12*(.5+PZ(z)*.5)>=y)return z;return 2.6}
 function fire(){
  const [px,py]=center(),ten=aim.ten;aim=null;cam.tz=1;if(ten<.35||pf<=0||over)return;
  pf--;hint=0;noise=Math.min(1,noise+.08);api.sound('schuss');vib(15);
  let hit=null,q=0,ft=.35;
  for(const a of A.filter(alive).sort((u,v)=>v.z-u.z)){const f=.16+(2.6-Math.min(2.6,a.z))*.13;q=hitTest(a,px+(ten<1?rnd(-4,4):0),py,cam.x,cam.y,VH,vel(a)*f);if(q){hit=a;ft=f;break}}
  const ar={t:0,ft,a:hit,q,px,py,z:hit?hit.z:zOf(py)};
  if(hit){const [sx,sy]=scr(hit,cam.x,cam.y,VH);ar.ox=px-(sx+vel(hit)*ft);ar.oy=py-sy;
   if(hit.z<.8||q===1||LOOK[hit.k].zt||hit.k==='ur'||hit.k==='hirsch'||combo>=2||Math.random()<.3){ar.cine=1;slow=.16;slowT=ft/.16+.4;cam.tz=2.8}}
  else{ar.X=px+cam.x*(LW(PZ(ar.z))-VW)}
  arrows.push(ar);
 }
 function arrowEnd(ar){if(ar.a){const [sx,sy]=scr(ar.a,cam.x,cam.y,VH);return[sx+ar.ox,sy+ar.oy]}return[ar.X-cam.x*(LW(PZ(ar.z))-VW),ar.py]}
 function land(ar){
  const [x,y]=arrowEnd(ar),a=ar.a;
  if(!a||!alive(a)){api.shoot(-1,0);api.sound('daneben');if(combo>=2)say('Serie weg 💔',x,y-16,'#d8d8d8',12);combo=0;noise=Math.min(1,noise+.4);
   burst(x,y,8,ar.z<0?'#2e5a2a':'#6a8a3a',50,140);if(ar.z<0)flock(x,y);say('daneben',x,y,'#eee',11,.8);ar.stuck=1;ar.st=0;
   for(const b of A)if(alive(b)&&b.st!=='come'&&b.st!=='charge'){const [bx]=scr(b,cam.x,cam.y,VH);if(Math.abs(bx-x)<110){b.st='flee';b.dir=bx<x?-1:1;b.t=3}}return}
  const T0=api.TIER[a.k],kopf=ar.q===1;api.shoot(a.i,kopf?1:.5);
  stop=kopf?.14:.07;shake=kopf?10:6;HM.push({x,y,t:0,k:kopf?2:1});vib(kopf?[30,40,70]:35);
  a.hp=kopf?0:a.hp-1;
  if(a.hp>0){api.sound('treffer');burst(x,y,10,'#fff2c0',70);say('Treffer!',x,y-12,'#ffe8a0',13);
   if(a.k==='schwein'){a.st='charge';a.t=0;say('🐗 Es stürmt auf dich zu!',VW/2,VH*.36,'#ff9a6a',15,1.6);api.sound('knurr')}
   else if(a.st!=='come'){a.st='flee';a.dir=Math.random()<.5?-1:1;a.t=3}return}
  a.st='dead';a.dt=0;const bonus=1+Math.min(.5,combo*.1),w=Math.round(T0.wild*bonus);combo++;best=Math.max(best,combo);kills.push({k:a.k,kopf,w});
  api.sound(kopf?'volltreffer':'treffer');
  if(kopf){flash=.4;say('VOLLTREFFER!',VW/2,VH*.3,'#ffd84a',30,1.5);burst(x,y,30,'#ffd84a',140)}else burst(x,y,14,'#fff2c0',90);
  if(T0.gold){burst(x,y,60,'#ffe070',190,160,4);shake=18;vib([60,40,60,40,120])}
  banner={txt:`${T0.i} ${T0.n} erlegt!${w?`  +${w} 🍖`:''}`,t:0,col:T0.gold?'#ffd84a':'#fff'};
  if(w)FLY.push({x,y,u:0,n:w});
  if(combo>=2)say(`🔥 ${combo}er-Serie  ×${(1+Math.min(.5,(combo-1)*.1)).toFixed(1)}`,VW/2,VH*.2,'#ff9a3a',18,1.4);
  noise=Math.max(0,noise-.2);
 }
 function lockruf(){if(lockCD>0||over)return;lockCD=10;api.sound('ruf');vib(20);say('📯 Lockruf',VW-40,VH-70,'#ffe8a0',12);
  let n=0;for(const a of A)if((a.st==='walk'||a.st==='graze')&&!LOOK[a.k].zt){const [sx]=scr(a,cam.x,cam.y,VH);if(sx>-20&&sx<VW+20){a.st='alert';a.t=2.8;n++}}
  if(!n){const nx=A.find(a=>a.st==='wait');if(nx&&nx.t-T<3)nx.t=T+.3}} /* lockt das nächste Tier etwas früher heraus */
 /* ---------- Eingabe: wischen = schauen, halten = zielen ---------- */
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*VH]};
 const onLock=(x,y)=>Math.hypot(x-(VW-34),y-(VH-38))<26;
 cv.onpointerdown=e=>{e.preventDefault();if(ptr)return;const [x,y]=pos(e);if(onLock(x,y)){lockruf();return}
  cv.setPointerCapture?.(e.pointerId);ptr={id:e.pointerId,x,y,x0:x,y0:y,t:0,mode:'wait',mv:0};cam.vx=0};
 cv.onpointermove=e=>{if(!ptr||e.pointerId!==ptr.id)return;const [x,y]=pos(e),dx=x-ptr.x,dy=y-ptr.y;ptr.x=x;ptr.y=y;ptr.mv+=Math.abs(dx)+Math.abs(dy);
  if(ptr.mode==='wait'&&ptr.mv>9)ptr.mode='look';
  const k=ptr.mode==='aim'?.5/cam.z:1,span=LW(PZ(1.4))-VW;
  cam.x=cl(cam.x-dx*k/span,0,1);cam.ay=cl(cam.ay-dy*k,-VH*.25,VH*.3);if(ptr.mode==='look'){cam.vx=-dx/span*60;noise=Math.min(1,noise+Math.abs(dx)*.0025)}};
 const up=e=>{if(!ptr||e.pointerId!==ptr.id)return;const m=ptr.mode;ptr=null;if(m==='aim'&&aim)fire();else{aim=null;cam.tz=1}};
 cv.onpointerup=up;cv.onpointercancel=e=>{ptr=null;aim=null;cam.tz=1};
 /* ---------- Zeichnen ---------- */
 function scope(){const [cx,cy]=S0();if(cam.z<1.08){if(!over){g.strokeStyle='#ffffffa0';g.lineWidth=1.2;g.beginPath();g.arc(cx,cy,7,0,7);g.stroke();g.fillStyle='#fff';g.fillRect(cx-.8,cy-.8,1.6,1.6)}return}const u=cl((cam.z-1)/1,0,1),R=Math.min(VW,VH)*.46;
  g.save();g.globalAlpha=u;g.fillStyle='#050805';g.beginPath();g.rect(0,0,VW,VH);g.moveTo(cx+R,cy);g.arc(cx,cy,R,0,Math.PI*2);g.fill('evenodd');
  const rg=g.createRadialGradient(cx,cy,R*.75,cx,cy,R);rg.addColorStop(0,'#0000');rg.addColorStop(1,'#000a');g.fillStyle=rg;g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
  const [wx,wy]=sway(),sx=cx+wx,sy=cy+wy,ten=aim?aim.ten:0,col=!aim?'#fff':aim.full>1.8?'#ff6a4a':ten>=1?'#7aff7a':'#fff';
  g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();g.moveTo(sx-R*.5,sy);g.lineTo(sx-6,sy);g.moveTo(sx+6,sy);g.lineTo(sx+R*.5,sy);g.moveTo(sx,sy+6);g.lineTo(sx,sy+R*.5);g.stroke();
  g.lineWidth=3;g.beginPath();g.arc(sx,sy,16,-Math.PI/2,-Math.PI/2+ten*Math.PI*2);g.stroke();g.fillStyle=col;g.beginPath();g.arc(sx,sy,1.6,0,7);g.fill();
  if(aim&&ten>=1&&aim.full<1.8){g.font='700 11px system-ui';g.textAlign='center';g.fillText('ruhig – jetzt!',sx,sy+32)}
  if(aim&&aim.full>1.8){g.font='700 11px system-ui';g.textAlign='center';g.fillText('Arm zittert!',sx,sy+32)}
  g.restore()}
 function edges(){for(const a of A){if(!alive(a))continue;const [sx,sy0,s]=scr(a,cam.x,cam.y,VH),sy=sy0-a.L.h*s;const [ex,ey]=toS(sx,sy);if(ex>-10&&ex<VW+10)continue;
  const L=ex<0,c=LOOK[a.k].zt?'#ff4a3a':a.k==='ur'?'#ffd84a':'#fff',y=cl(ey,40,VH-60),x=L?14:VW-14;
  g.globalAlpha=LOOK[a.k].zt?.6+Math.sin(T*10)*.4:.85;g.fillStyle=c;g.beginPath();g.moveTo(x+(L?-8:8),y);g.lineTo(x+(L?4:-4),y-8);g.lineTo(x+(L?4:-4),y+8);g.fill();
  g.font='13px system-ui';g.textAlign='center';g.fillText(api.TIER[a.k].i,x+(L?14:-14),y+5);g.globalAlpha=1}}
 function hudDraw(){
  for(let i=0;i<pf;i++){g.save();g.translate(14+i*8,VH-14);g.rotate(-.15);g.strokeStyle='#e8d0a0';g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,-24);g.stroke();g.fillStyle='#d04a3a';g.fillRect(-2,-3,4,5);g.fillStyle='#c8ccd0';g.beginPath();g.moveTo(-2,-24);g.lineTo(0,-29);g.lineTo(2,-24);g.fill();g.restore()}
  const lx=VW-34,ly=VH-38;g.fillStyle='#0008';g.beginPath();g.arc(lx,ly,22,0,7);g.fill();g.font='22px system-ui';g.textAlign='center';g.globalAlpha=lockCD>0?.4:1;g.fillText('📯',lx,ly+8);g.globalAlpha=1;
  if(lockCD>0){g.strokeStyle='#ffe8a0';g.lineWidth=3;g.beginPath();g.arc(lx,ly,22,-Math.PI/2,-Math.PI/2+(1-lockCD/10)*Math.PI*2);g.stroke()}
  g.fillStyle='#0006';g.fillRect(10,10,VW-20,4);g.fillStyle='#ffd870';g.fillRect(10,10,(VW-20)*Math.min(1,T/RUNDE),4);
  g.textAlign='right';g.font='800 17px system-ui';const bw=1+hud.bw*.6,bf=1+hud.bf*.7;
  for(const [y,t,b,gold] of [[36,`🍖 ${shownW|0}`,bw,0],[58,`🦊 ${hud.f}`,bf,hud.bf>0]]){g.save();g.translate(VW-12,y);g.scale(b,b);g.fillStyle='#000a';g.fillText(t,1.5,1.5);g.fillStyle=gold?'#ffd84a':'#fff';g.fillText(t,0,0);g.restore()}
  g.textAlign='left';g.font='12px system-ui';g.fillStyle='#fff';g.fillText('👂',12,34);g.fillStyle='#0006';g.fillRect(30,26,60,6);g.fillStyle=noise>.55?'#ff6a4a':'#9ad87a';g.fillRect(30,26,60*noise,6);
  if(combo>=2){g.textAlign='center';g.font='900 20px system-ui';const p=1+Math.sin(T*8)*.04;g.save();g.translate(VW/2,38);g.scale(p,p);g.fillStyle='#000a';g.fillText(`🔥×${(1+Math.min(.5,combo*.1)).toFixed(1)}`,1.5,1.5);g.fillStyle='#ff9a3a';g.fillText(`🔥×${(1+Math.min(.5,combo*.1)).toFixed(1)}`,0,0);g.restore()}
  if(banner){const u=banner.t;g.globalAlpha=Math.min(1,u*5,Math.max(0,(2.2-u)*2));g.textAlign='center';g.font='800 16px system-ui';const y=VH*.14+Math.max(0,.2-u)*-80;g.fillStyle='#000a';g.fillRect(0,y-18,VW,26);g.fillStyle=banner.col;g.fillText(banner.txt,VW/2,y);g.globalAlpha=1}
  if(hint){g.textAlign='center';g.font='700 13px system-ui';g.globalAlpha=.75+Math.sin(T*3)*.25;g.fillStyle='#000a';g.fillRect(VW/2-150,VH*.78-16,300,40);g.fillStyle='#fff';g.fillText('👆 wischen = umsehen · halten = zielen',VW/2,VH*.78);g.fillText('loslassen = Schuss · Kopf = Volltreffer',VW/2,VH*.78+16);g.globalAlpha=1}
 }
 function arrowDraw(ar){const [ex,ey]=arrowEnd(ar),u=ar.stuck?1:ease(Math.min(1,ar.t/ar.ft)),x0=VW/2+30,y0=VH+20,x=x0+(ex-x0)*u,y=y0+(ey-y0)*u-Math.sin(u*Math.PI)*20,s=1.4-u*(1.2-.3*Math.max(0,ar.z)),an=Math.atan2(ey-y0,ex-x0);
  if(ar.cine&&!ar.stuck){g.strokeStyle='#ffffff50';g.lineWidth=1;for(let i=0;i<6;i++){const o=(i-2.5)*5;g.beginPath();g.moveTo(x-Math.cos(an)*60+o*Math.sin(an),y-Math.sin(an)*60-o*Math.cos(an));g.lineTo(x-Math.cos(an)*20+o*Math.sin(an),y-Math.sin(an)*20-o*Math.cos(an));g.stroke()}}
  g.save();g.translate(x,y);g.rotate(an);g.scale(s,s);g.strokeStyle='#c8a070';g.lineWidth=2;g.beginPath();g.moveTo(ar.stuck?-10:-22,0);g.lineTo(0,0);g.stroke();
  if(!ar.stuck){g.fillStyle='#d04a3a';g.fillRect(-24,-2.5,6,5)}g.fillStyle='#9aa0a8';g.beginPath();g.moveTo(0,-2.5);g.lineTo(6,0);g.lineTo(0,2.5);g.fill();g.restore()}
 function animalsIn(z0,z1){for(const a of A.filter(a=>a.st!=='wait'&&a.st!=='gone'&&a.st!=='hide'&&a.z>=z0&&a.z<z1).sort((u,v)=>u.z-v.z)){const [sx,sy,s]=scr(a,cam.x,cam.y,VH);if(sx>-90&&sx<VW+90)drawAnimal(g,a,sx,sy,s,T);
  if(a.hp<a.hp0&&a.st!=='dead'){for(let i=0;i<a.hp0;i++){g.fillStyle=i<a.hp?'#ff5a4a':'#0007';g.fillRect(sx-a.hp0*4+i*8,sy-(a.L.h+a.L.leg+14)*s,6,3)}}}}
 const rus=(z,x)=>{let r=0;for(const a of A)if(a.st==='hide'&&a.z===z&&a.X===x)r=1;return r};
 function draw(){
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);g.scale(sc,sc);
  g.save();g.translate(rnd(-shake,shake)*.5,rnd(-shake,shake)*.5);{const [ox,oy]=S0(),[fx,fy]=F();g.translate(ox,oy);g.scale(cam.z,cam.z);g.translate(-fx,-fy)}
  const light=Math.min(1,T/RUNDE);sky(g,VH,T,light);
  const L=welt.L;drawLayer(g,L[0],cam.x,cam.y,VH);drawLayer(g,L[1],cam.x,cam.y,VH);
  g.fillStyle='#fffbe830';g.fillRect(-VW,VH*.44,VW*3,VH*.07);
  drawLayer(g,L[2],cam.x,cam.y,VH);animalsIn(-1,.5);bushes(g,0,cam.x,cam.y,VH,T,rus);
  drawLayer(g,L[3],cam.x,cam.y,VH);animalsIn(.5,1.5);bushes(g,1,cam.x,cam.y,VH,T,rus);
  drawLayer(g,L[4],cam.x,cam.y,VH);animalsIn(1.5,2.3);bushes(g,2,cam.x,cam.y,VH,T,rus);
  drawLayer(g,welt.front,cam.x,cam.y,VH);animalsIn(2.3,9);
  for(const b of birds){g.fillStyle='#2a2a2a';const f=Math.sin(b.t*20)*3;g.beginPath();g.moveTo(b.x-4,b.y-f);g.lineTo(b.x,b.y);g.lineTo(b.x+4,b.y-f);g.lineTo(b.x,b.y+1);g.fill()}
  for(const ar of arrows){g.globalAlpha=ar.stuck?Math.max(0,1-ar.st/1.5):1;arrowDraw(ar);g.globalAlpha=1}
  for(const p of P){g.globalAlpha=1-p.t/p.l;g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}g.globalAlpha=1;
  for(const h of HM){const u=h.t/.45,r=6+u*6;g.globalAlpha=1-u;g.strokeStyle=h.k===2?'#ffd84a':'#fff';g.lineWidth=2.5;g.beginPath();for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){g.moveTo(h.x+a*r*.4,h.y+b*r*.4);g.lineTo(h.x+a*r,h.y+b*r)}g.stroke();g.globalAlpha=1}
  farn(g,cam.x,VH,T);
  g.restore();
  /* Licht, Zeitlupe, Gefahr */
  g.globalAlpha=.1;g.fillStyle='#fff8d0';for(let i=0;i<4;i++){const o=-cam.x*80;g.beginPath();g.moveTo(220+i*34+o,0);g.lineTo(240+i*34+o,0);g.lineTo(120+i*60+o,VH);g.lineTo(80+i*60+o,VH);g.fill()}g.globalAlpha=1;
  scope();
  if(slow<1){g.fillStyle='#000';g.fillRect(0,0,VW,18);g.fillRect(0,VH-18,VW,18)}
  if(red>.01){const v=g.createRadialGradient(VW/2,VH/2,VH*.25,VW/2,VH/2,VH*.8);v.addColorStop(0,'rgba(200,0,0,0)');v.addColorStop(1,`rgba(200,0,0,${red*.65})`);g.fillStyle=v;g.fillRect(0,0,VW,VH)}
  if(flash>0){g.fillStyle=`rgba(255,250,220,${flash*.55})`;g.fillRect(0,0,VW,VH)}
  edges();
  for(const f of FLY){const u=ease(f.u),x=f.x+(VW-30-f.x)*u,y=f.y+(36-f.y)*u-Math.sin(u*Math.PI)*50;g.font='16px system-ui';g.textAlign='center';g.fillText('🍖',x,y)}
  for(const t of TX){const u=t.t/t.l,pop=t.size>=18?1+Math.max(0,.35-t.t)*2:1;g.save();g.translate(t.x,t.y-u*20);g.scale(pop,pop);g.globalAlpha=Math.min(1,(1-u)*3);g.textAlign='center';g.font=`900 ${t.size}px system-ui`;g.fillStyle='#000b';g.fillText(t.txt,1.5,1.5);g.fillStyle=t.col;g.fillText(t.txt,0,0);g.restore()}
  hudDraw();
 }
 /* ---------- Schleife ---------- */
 function frame(now){if(!run)return;requestAnimationFrame(frame);
  let rdt=Math.min(.05,(now-last)/1000);last=now;
  if(stop>0){stop-=rdt;rdt=0}
  if(slowT>0){slowT-=rdt;if(slowT<=0){slow=1;if(!aim)cam.tz=1}}
  const dt=rdt*slow;T+=dt;lockCD=Math.max(0,lockCD-dt);noise=Math.max(0,noise-dt*.18);
  if(ptr&&ptr.mode==='wait'&&(ptr.t+=rdt)>.16&&pf>0&&!over){ptr.mode='aim';aim={ten:0,full:0};cam.tz=2.3;api.sound('spann')}
  if(aim){const was=aim.ten;aim.ten=Math.min(1,aim.ten+rdt/.55);if(aim.ten>=1){if(was<1){api.sound('tick');vib(8)}aim.full+=rdt}}
  if(!ptr&&Math.abs(cam.vx)>.0005){cam.x=cl(cam.x+cam.vx*rdt,0,1);cam.vx*=Math.pow(.02,rdt)}
  cam.z+=(cam.tz-cam.z)*Math.min(1,rdt*9);
  for(const a of A){if(a.st==='wait'&&T>=a.t&&!over){const s=spawn(a,cam.x);if(s==='gefahr'){api.sound(a.k==='baer'?'roar':'knurr');banner={txt:a.k==='wolf'?'🐺 Ein Wolf! Erleg ihn, bevor er dich erreicht!':'🐻 Ein Bär! Drei Treffer – oder Kopfschuss!',t:0,col:'#ff6a5a'};vib(80)}
    if(s==='gold'){api.sound('horn');banner={txt:'✨ Ein Auerochse! Riesenbeute!',t:0,col:'#ffd84a'}}}
   else if(a.st!=='wait'&&a.st!=='gone')step(a,dt,W)}
  for(const ar of arrows)if(!ar.stuck){ar.t+=dt;if(ar.t>=ar.ft){ar.stuck=1;ar.st=0;land(ar)}}else ar.st+=rdt;
  arrows=arrows.filter(ar=>!ar.stuck||ar.st<1.5);
  for(const p of P){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}P=P.filter(p=>p.t<p.l);
  for(const b of birds){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt}birds=birds.filter(b=>b.t<3);
  if(Math.random()<rdt*.05)birds.push(...[0,1,2].map(i=>({x:-10-i*12,y:VH*.15+i*6,vx:50,vy:-3,t:-4})));
  for(const t of TX)t.t+=rdt;TX=TX.filter(t=>t.t<t.l);for(const h of HM)h.t+=rdt;HM=HM.filter(h=>h.t<.45);if(banner&&(banner.t+=rdt)>2.2)banner=null;
  for(const f of FLY){f.u+=rdt*1.5}FLY=FLY.filter(f=>{if(f.u>=1){hud.bw=1;return false}return true});
  const gs=api.gang();if(gs){if(gs[5]>hud.w)hud.w=gs[5];if(gs[6]>hud.f){const n=gs[6]-hud.f;hud.f=gs[6];hud.bf=1;say(`+${n} 🦊 Fell!`,VW-60,80,'#ffd84a',17,1.6);api.sound('fell');vib([20,30,20])}}
  shownW+=(hud.w-shownW)*Math.min(1,rdt*6);if(hud.w-shownW<.5)shownW=hud.w;
  hud.bw=Math.max(0,hud.bw-rdt*4);hud.bf=Math.max(0,hud.bf-rdt*2.5);shake=Math.max(0,shake-rdt*40);flash=Math.max(0,flash-rdt*2.5);
  const dz=A.filter(a=>a.st==='come'||a.st==='charge').reduce((m,a)=>Math.max(m,a.z/2.6),0);if(!over)red+=((dz>0?.2+dz*.7:0)-red)*Math.min(1,rdt*4);
  const lastT=Math.max(...A.map(a=>a.t));
  if(!over&&((pf<=0&&!arrows.some(a=>!a.stuck))||T>=RUNDE||A.every(a=>a.st==='gone'||a.st==='dead'&&a.dt>1.5)&&T>lastT)){if((endT+=rdt)>1.4){over=1;api.done({kills,best})}}else endT=0;
  draw();
 }
 fit();addEventListener('resize',fit);requestAnimationFrame(frame);
 return{stop(){run=false;removeEventListener('resize',fit);cv.remove()},get best(){return best},get tiere(){return A},get cam(){return cam},get vh(){return VH},center};
}
