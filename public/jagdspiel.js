/* Ewig Kölle – Jagd-Minigame: Pirsch am Waldrand. Finger zurückziehen = Bogen spannen und zielen, loslassen = Schuss.
   Tiere laufen in drei Tiefen (fern, mitte, nah) hinter Büschen vorbei. Kopf = Volltreffer. Wolf und Bär kommen auf dich zu.
   Der Server kennt Tierliste und Pfeile (sim/jagdgang.js); hier läuft nur das Bild, gemeldet wird jeder Schuss. */
const VW=360,LS=[.6,.85,1.15];let VH=240,LY=[118,152,196],BOW=[180,236]; /* VH wächst im Hochformat, Spuren rücken mit */
/* Aussehen: Breite, Höhe, Tempo (px/s bei Maßstab 1), Farben */
const LOOK={
 hase:{w:22,h:16,sp:75,c:'#a08060',d:'#6a5038'},reh:{w:44,h:40,sp:42,c:'#b0703a',d:'#7a4820',graze:1},
 hirsch:{w:56,h:50,sp:30,c:'#8a5430',d:'#5a3418',graze:1},schwein:{w:46,h:30,sp:48,c:'#4a3a30',d:'#2a2018'},
 ur:{w:74,h:52,sp:24,c:'#3a2a20',d:'#1a1210',graze:1},wolf:{w:42,h:30,sp:0,c:'#8a8a90',d:'#4a4a52',zt:7},baer:{w:58,h:48,sp:0,c:'#6a4428',d:'#3a2414',zt:10}
};
const lane=z=>{if(z>=2)return[LY[2]+(z-2)*VH*.29,1+(z-2)*.9];const i=Math.floor(z),f=z-i;return[LY[i]+(LY[i+1]-LY[i])*f,LS[i]+(LS[i+1]-LS[i])*f]};
const rnd=(a,b)=>a+Math.random()*(b-a),ease=u=>1-(1-u)**3;
export function mountJagd(host,api){
 const cv=document.createElement('canvas');cv.className='jg-cv';host.append(cv);const g=cv.getContext('2d');
 let sc=1;const fit=()=>{const w=Math.min(host.clientWidth||360,620),d=Math.min(2,devicePixelRatio||1),ah=Math.max(240,innerHeight-90);
  VH=Math.round(Math.max(240,Math.min(440,VW*ah/w)));LY=[VH*.49,VH*.63,VH*.82];BOW=[180,VH-4];
  sc=w/VW;cv.width=w*d|0;cv.height=w*VH/VW*d|0;cv.style.width=w+'px';cv.style.height=w*VH/VW+'px';sc*=d;bg=null};
 const G0=api.gang(),A=G0[2].map(([k,t,l,dir,r],i)=>({i,k:api.TK[k],t,l,dir,r,st:'wait',hp:G0[3][i]}));
 let T=api.elapsed(),pf=G0[4],combo=G0[7],best=G0[7],aim=null,arrows=[],P=[],TX=[],FLY=[],shake=0,stop=0,slow=1,slowT=0,cam={z:1,x:180,y:VH*.54,tz:1},
  over=0,run=true,last=performance.now(),bg=null,red=0,hud={w:G0[5],f:G0[6],bw:0,bf:0},banner=null,endT=0,flash=0;
 for(const a of A)if(a.hp<=0)a.st='gone'; /* schon erlegt (wieder geöffnet) */
 const say=(txt,x,y,col='#fff',size=14,l=1.2)=>TX.push({txt,x,y,col,size,l,t:0});
 const burst=(x,y,n,col,sp=80,gr=160)=>{for(let i=0;i<n;i++){const a=rnd(0,7),v=rnd(.3,1)*sp;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.4,l:rnd(.4,.9),t:0,c:col,s:rnd(1.5,3.5),g:gr})}};
 /* ---------- Tiere ---------- */
 function spawn(a){const L=LOOK[a.k];a.st='walk';a.tt=0;a.ph=a.r*6;
  if(L.zt){a.z=0;a.x=60+a.r*240;a.dir=a.x<180?1:-1;a.st='come';red=Math.max(red,.4);api.sound('knurr');banner={txt:a.k==='wolf'?'🐺 Wolf! Erleg ihn, bevor er dich erreicht!':'🐻 Bär! Drei Treffer – oder ein Kopfschuss!',t:0,col:'#ff6a5a'}}
  else{a.z=a.l;a.x=a.dir>0?-50:VW+50;if(a.k==='ur'){api.sound('horn');banner={txt:'✨ Ein Auerochse! Riesenbeute!',t:0,col:'#ffd84a'}}}
  a.sp=L.sp*(.85+a.r*.3);a.gz=0;}
 function stepA(a,dt){
  const L=LOOK[a.k],[,s]=lane(a.z);a.tt+=dt;a.ph+=dt*(a.st==='graze'?0:a.k==='hase'?11:7)*(a.st==='flee'?1.8:1);
  if(a.st==='walk'){a.x+=a.dir*a.sp*s*dt;if(L.graze&&a.x>70&&a.x<290&&a.tt>1.5&&Math.random()<dt*.5){a.st='graze';a.gz=rnd(1.2,2.6);a.tt=0}}
  else if(a.st==='graze'){if((a.gz-=dt)<=0){a.st='walk';a.tt=0}}
  else if(a.st==='flee'){a.x+=a.dir*a.sp*2.6*s*dt}
  else if(a.st==='come'||a.st==='charge'){const zt=a.st==='charge'?2.4:L.zt;a.z+=2.6/zt*dt;a.x+=(180-a.x)*dt*.35+Math.sin(a.tt*2.3+a.r*9)*30*dt;a.dir=Math.cos(a.tt*2.3+a.r*9)>0?1:-1;
   if(a.z>=2.6){if(a.st==='charge'){a.st='gone';shake=14;flash=.5;say('Umgerannt! 🐗',180,VH*.5,'#ff9a6a',18);api.sound('fail')}else{a.st='gone';bite()}}}
  else if(a.st==='dead'){a.dt+=dt;if(a.dt>2.2)a.st='gone'}
  if((a.st==='walk'||a.st==='flee'||a.st==='graze')&&(a.x<-70||a.x>VW+70))a.st='gone';
 }
 function bite(){if(over)return;over=1;shake=20;flash=1;red=1;api.sound('knurr');say('ERWISCHT!',180,VH*.46,'#ff4a3a',30,2);setTimeout(()=>api.biss(),900)}
 /* Treffer-Zonen: Kopf (1) und Rumpf (.5) */
 function hitAt(a,px,py){const L=LOOK[a.k],[gy,s]=lane(a.z),w=L.w*s,h=L.h*s,gr=a.st==='graze';
  const hx=a.x+a.dir*w*.5,hy=gy-h*(gr?.3:.82),hr=Math.max(3.5,w*.15);if((px-hx)**2+(py-hy)**2<=hr*hr)return 1;
  const cx=a.x,cy=gy-h*.55,rx=w*.5,ry=h*.3;return((px-cx)/rx)**2+((py-cy)/ry)**2<=1?.5:0}
 const alive=a=>a.st==='walk'||a.st==='graze'||a.st==='flee'||a.st==='come'||a.st==='charge';
 /* ---------- Schießen ---------- */
 function aimPt(){if(!aim)return null;const dx=aim.x0-aim.x,dy=aim.y0-aim.y,tn=Math.min(1,Math.hypot(dx,dy)/70);
  const w=Math.max(0,aim.ht-1.6)*9,wx=Math.sin(T*7.3)*w+Math.sin(T*13.1)*w*.5,wy=Math.cos(T*6.1)*w;
  return{x:BOW[0]+dx*3.2+wx,y:BOW[1]-30+dy*3.2+wy,tn}}
 function fire(){const p=aimPt();aim=null;if(!p||p.tn<.2||pf<=0||over)return;
  pf--;const sp=(1-p.tn)*22,x1=p.x+rnd(-sp,sp),y1=p.y+rnd(-sp,sp),d=Math.hypot(x1-BOW[0],y1-BOW[1]),ft=.16+d/1100;
  const ar={x0:BOW[0],y0:BOW[1]-20,x1,y1,t:0,ft};arrows.push(ar);api.sound('schuss');
  /* Zeitlupe: trifft er ein großes, fernes oder gefährliches Tier, sieht man den Pfeil fliegen */
  for(const a of [...A].filter(alive).sort((u,v)=>v.z-u.z)){const sv={x:a.x,z:a.z,tt:a.tt,ph:a.ph,st:a.st};
   const L=LOOK[a.k],[,s]=lane(a.z);if(a.st==='walk'||a.st==='flee')a.x+=a.dir*a.sp*s*ft*(a.st==='flee'?2.6:1);
   const h=hitAt(a,x1,y1);Object.assign(a,sv);
   if(h&&(a.z<.6||['hirsch','ur','wolf','baer'].includes(a.k)||combo>=2||h===1)){slow=.22;slowT=ft/ .22+.35;cam.tz=1.7;cam.tx=x1;cam.ty=y1;ar.slow=1}if(h)break}
 }
 function land(ar){
  const cand=A.filter(alive).sort((u,v)=>v.z-u.z);let hit=null,q=0;
  for(const a of cand){q=hitAt(a,ar.x1,ar.y1);if(q){hit=a;break}}
  if(!hit){api.shoot(-1,0);api.sound('daneben');if(combo>=2)say('Serie weg',ar.x1,ar.y1-14,'#c8c8c8',11);combo=0;
   say('daneben',ar.x1,ar.y1,'#ddd',10,.8);burst(ar.x1,ar.y1,6,'#6a8a3a',40,120);ar.stuck=1;ar.st=0;
   for(const a of A)if(alive(a)&&a.st!=='come'&&Math.abs(a.x-ar.x1)<70&&a.k!=='schwein'){a.st='flee';a.dir=a.x<180?-1:1}return}
  const L=LOOK[hit.k],Tn=api.TIER[hit.k],[gy,s]=lane(hit.z),kopf=q===1;
  api.shoot(hit.i,kopf?1:.5);stop=kopf?.12:.06;shake=kopf?9:5;
  hit.hp=kopf?0:hit.hp-1;
  if(hit.hp>0){api.sound('treffer');burst(ar.x1,ar.y1,10,'#fff2c0',70);say('Treffer!',ar.x1,ar.y1-10,'#ffe8a0',13);
   if(hit.k==='schwein'){hit.st='charge';hit.tt=0;say('🐗 Es stürmt auf dich zu!',180,VH*.4,'#ff9a6a',14,1.5);api.sound('knurr')}
   else if(hit.st!=='come'){hit.st='flee';hit.dir=hit.x<180?-1:1}return}
  hit.st='dead';hit.dt=0;const bonus=1+Math.min(.5,combo*.1),w=Math.round(Tn.wild*bonus);combo++;best=Math.max(best,combo);
  api.sound(kopf?'volltreffer':'treffer');
  if(kopf){flash=.35;say('VOLLTREFFER!',180,VH*.34,'#ffd84a',26,1.4);burst(ar.x1,ar.y1,26,'#ffd84a',130)}else burst(ar.x1,ar.y1,14,'#fff2c0',90);
  if(Tn.gold){burst(hit.x,gy-L.h*s*.5,50,'#ffe070',170);shake=16}
  if(w)FLY.push({txt:'🍖',x:hit.x,y:gy-20*s,u:0,to:'w',n:w});
  say(`+${w} 🍖`,hit.x,gy-L.h*s-6,'#fff',15,1.3);
  if(combo>=2)say(`🔥 ${combo}er-Serie ×${(1+Math.min(.5,(combo-1)*.1)).toFixed(1)}`,180,58,'#ff9a3a',16,1.3);
  if(Tn.gefahr)red=0;
 }
 /* ---------- Eingabe ---------- */
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*VH]};
 cv.onpointerdown=e=>{e.preventDefault();if(over||pf<=0)return;cv.setPointerCapture?.(e.pointerId);const [x,y]=pos(e);aim={x0:x,y0:y,x,y,ht:0};api.sound('spann')};
 cv.onpointermove=e=>{if(!aim)return;const [x,y]=pos(e);aim.x=x;aim.y=y};
 cv.onpointerup=()=>fire();cv.onpointercancel=()=>{aim=null};
 /* ---------- Zeichnen ---------- */
 function drawBg(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const b=c.getContext('2d');b.scale(sc,sc);
  const H=VH,sk=b.createLinearGradient(0,0,0,H*.5);sk.addColorStop(0,'#f6c88a');sk.addColorStop(.6,'#f2dca8');sk.addColorStop(1,'#cfe0a8');b.fillStyle=sk;b.fillRect(0,0,VW,VH);
  b.fillStyle='#fff3c8';b.beginPath();b.arc(250,H*.29,22,0,7);b.fill();
  const hills=(y,amp,col,f)=>{b.fillStyle=col;b.beginPath();b.moveTo(0,VH);for(let x=0;x<=VW;x+=6)b.lineTo(x,y-Math.sin(x*f+y)*amp-Math.sin(x*f*2.7)*amp*.4);b.lineTo(VW,VH);b.fill()};
  hills(H*.42,8,'#9ab88a',.02);
  const tree=(x,y,s,col)=>{b.fillStyle='#4a3420';b.fillRect(x-1.5*s,y-14*s,3*s,14*s);b.fillStyle=col;for(let i=0;i<3;i++){b.beginPath();b.moveTo(x-10*s+i*2*s,y-10*s-i*9*s);b.lineTo(x,y-30*s-i*9*s);b.lineTo(x+10*s-i*2*s,y-10*s-i*9*s);b.fill()}};
  for(let i=0;i<26;i++)tree(i*14+(i%3)*4,H*.45,.55,'#3e6a40');
  hills(H*.48,3,'#8ab05a',.05);
  for(let x=-10;x<VW;x+=48)tree(x+((x*7)%20),H*.55,.9,'#2e5a34');
  hills(H*.58,2,'#7aa448',.07);hills(H*.73,2,'#6a9a3e',.06);hills(H*.88,2,'#5a8a36',.08);
  b.globalAlpha=.18;b.fillStyle='#fff8d0';for(let i=0;i<4;i++){b.beginPath();b.moveTo(230+i*30,0);b.lineTo(250+i*30,0);b.lineTo(150+i*50,VH);b.lineTo(110+i*50,VH);b.fill()}b.globalAlpha=1;
  bg=c}
 const BUSH=[[0,[30,110,205,300]],[1,[70,170,260,340]],[2,[20,120,230,330]]];
 function bushes(row){const [,xs]=BUSH[row],y=LY[row]+3,s=LS[row];
  for(const x of xs){const sw=Math.sin(T*1.3+x)*1.2*s;g.fillStyle=row===2?'#3e7a2e':'#4a8a36';
   for(const [dx,dy,r] of [[-9,0,8],[0,-5,10],[9,0,8],[3,2,7]]){g.beginPath();g.arc(x+(dx+sw)*s,y+dy*s,r*s,0,7);g.fill()}
   g.fillStyle='#6aaa48';g.beginPath();g.arc(x+(-2+sw)*s,y-8*s,4*s,0,7);g.fill()}}
 function animal(a){
  const L=LOOK[a.k],[gy,s]=lane(a.z),w=L.w,h=L.h,dead=a.st==='dead',gr=a.st==='graze';
  g.save();g.translate(a.x,gy);g.scale(s*a.dir,s);
  g.globalAlpha=.25;g.fillStyle='#000';g.beginPath();g.ellipse(0,0,w*.5,3,0,0,7);g.fill();g.globalAlpha=1;
  if(dead){const u=Math.min(1,a.dt*3);g.rotate(u*1.4);g.translate(0,-u*4);g.globalAlpha=Math.max(0,1-(a.dt-1.4))}
  if(a.k==='ur'){g.save();g.globalAlpha=.35+Math.sin(T*6)*.15;g.fillStyle='#ffe070';g.beginPath();g.ellipse(0,-h*.55,w*.7,h*.6,0,0,7);g.fill();g.restore()}
  const leg=(lx,ph)=>{const sw=Math.sin(a.ph+ph)*(gr||dead?0:h*.12);g.strokeStyle=L.d;g.lineWidth=Math.max(2,w*.07);g.beginPath();g.moveTo(lx,-h*.4);g.lineTo(lx+sw,0);g.stroke()};
  const hop=a.k==='hase'&&!gr&&!dead?-Math.abs(Math.sin(a.ph*.5))*6:0;g.translate(0,hop);
  if(a.k!=='hase'){leg(-w*.32,0);leg(-w*.22,Math.PI);leg(w*.22,Math.PI);leg(w*.32,0)}
  g.fillStyle=L.c;g.beginPath();g.ellipse(0,-h*.55,w*.42,h*(a.k==='hase'?.32:.24),0,0,7);g.fill();
  if(a.k==='baer'||a.k==='ur'){g.beginPath();g.ellipse(w*.12,-h*.72,w*.22,h*.16,0,0,7);g.fill()} /* Buckel */
  const hx=w*.46,hy=gr?-h*.3:-h*.82;
  g.strokeStyle=L.c;g.lineWidth=w*(a.k==='hase'?.18:.14);g.beginPath();g.moveTo(w*.3,-h*.6);g.lineTo(hx-2,hy);g.stroke();
  g.fillStyle=L.c;g.beginPath();g.ellipse(hx,hy,w*.14,h*.11,gr?.6:0,0,7);g.fill();
  g.fillStyle='#111';g.beginPath();g.arc(hx+w*.05,hy-1,Math.max(1,w*.025),0,7);g.fill();
  g.fillStyle=L.d;
  if(a.k==='hase'){for(const o of [0,4]){g.beginPath();g.ellipse(hx-3+o*.6,hy-9,2,7,-.2,0,7);g.fill()}g.fillStyle='#fff';g.beginPath();g.arc(-w*.42,-h*.6,3,0,7);g.fill()}
  if(a.k==='reh'||a.k==='hirsch'){g.fillStyle='#f4ead8';g.beginPath();g.arc(-w*.4,-h*.6,w*.06,0,7);g.fill();g.fillStyle=L.d;g.beginPath();g.ellipse(hx-4,hy-6,2,5,-.4,0,7);g.fill()}
  if(a.k==='hirsch'){g.strokeStyle='#e8d8b0';g.lineWidth=2;for(const sx of [-1,1]){g.beginPath();g.moveTo(hx,hy-4);g.lineTo(hx+sx*3,hy-18);g.lineTo(hx+sx*9,hy-24);g.moveTo(hx+sx*2,hy-12);g.lineTo(hx+sx*9,hy-14);g.moveTo(hx+sx*3,hy-18);g.lineTo(hx-sx*2,hy-25);g.stroke()}}
  if(a.k==='schwein'){g.fillStyle='#e8e0c8';g.beginPath();g.moveTo(hx+w*.12,hy+2);g.lineTo(hx+w*.2,hy-3);g.lineTo(hx+w*.14,hy+3);g.fill();g.strokeStyle=L.d;g.lineWidth=1.5;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-w*.2+i*6,-h*.78);g.lineTo(-w*.22+i*6,-h*.88);g.stroke()}}
  if(a.k==='ur'){g.strokeStyle='#efe6d0';g.lineWidth=3;g.beginPath();g.moveTo(hx-2,hy-5);g.quadraticCurveTo(hx+6,hy-20,hx+14,hy-14);g.stroke()}
  if(a.k==='wolf'){g.beginPath();g.moveTo(hx-4,hy-4);g.lineTo(hx-2,hy-12);g.lineTo(hx+2,hy-5);g.fill();g.strokeStyle=L.c;g.lineWidth=5;g.beginPath();g.moveTo(-w*.4,-h*.6);g.quadraticCurveTo(-w*.6,-h*.5,-w*.62,-h*.2);g.stroke()}
  if(a.k==='baer'){g.beginPath();g.arc(hx-3,hy-6,3,0,7);g.fill()}
  if((a.st==='come'||a.st==='charge')&&!dead){g.fillStyle='#ff3a2a';g.beginPath();g.arc(hx+w*.06,hy-1,2,0,7);g.fill()}
  g.restore();
  if(a.hp<api.TIER[a.k].hp&&!dead){const n=api.TIER[a.k].hp;for(let i=0;i<n;i++){g.fillStyle=i<a.hp?'#ff5a4a':'#0006';g.fillRect(a.x-n*4+i*8,gy-h*s-10,6,3)}}
 }
 function bow(){const p=aimPt(),ang=p?Math.atan2(p.y-BOW[1],p.x-BOW[0]):-Math.PI/2,tn=p?p.tn:0;
  if(p){g.setLineDash([3,5]);g.strokeStyle=`rgba(255,255,255,${.25+tn*.4})`;g.lineWidth=1.2;g.beginPath();g.moveTo(BOW[0],BOW[1]-20);g.lineTo(p.x,p.y);g.stroke();g.setLineDash([]);
   const r=4+(1-tn)*10;g.strokeStyle=tn>=.95?'#ffd84a':'#fff';g.lineWidth=1.5;g.beginPath();g.arc(p.x,p.y,r,0,7);g.moveTo(p.x-r-4,p.y);g.lineTo(p.x-r+2,p.y);g.moveTo(p.x+r-2,p.y);g.lineTo(p.x+r+4,p.y);g.stroke()}
  g.save();g.translate(BOW[0],BOW[1]-6);g.rotate(ang+Math.PI/2);
  g.strokeStyle='#6a3a1a';g.lineWidth=4;g.beginPath();g.arc(0,8,26,Math.PI*1.15,Math.PI*1.85);g.stroke();
  const bx=Math.cos(Math.PI*1.15)*26,by=8+Math.sin(Math.PI*1.15)*26,pull=tn*16;
  g.strokeStyle='#f4ead8';g.lineWidth=1;g.beginPath();g.moveTo(bx,by);g.lineTo(0,by+pull);g.lineTo(-bx,by);g.stroke();
  if(pf>0){g.strokeStyle='#c8a070';g.lineWidth=2;g.beginPath();g.moveTo(0,by+pull);g.lineTo(0,by+pull-34);g.stroke();g.fillStyle='#9aa0a8';g.beginPath();g.moveTo(-3,by+pull-32);g.lineTo(0,by+pull-40);g.lineTo(3,by+pull-32);g.fill()}
  g.restore()}
 function arrowAt(ar){const u=Math.min(1,ar.t/ar.ft),x=ar.x0+(ar.x1-ar.x0)*u,y=ar.y0+(ar.y1-ar.y0)*u-Math.sin(u*Math.PI)*14,s=1-u*.55,a=Math.atan2(ar.y1-ar.y0,ar.x1-ar.x0);
  g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.strokeStyle='#c8a070';g.lineWidth=2;g.beginPath();g.moveTo(-16,0);g.lineTo(0,0);g.stroke();
  g.fillStyle='#d04a3a';g.fillRect(-17,-2,4,4);g.fillStyle='#9aa0a8';g.beginPath();g.moveTo(0,-2.5);g.lineTo(5,0);g.lineTo(0,2.5);g.fill();g.restore()}
 function hudDraw(){
  for(let i=0;i<pf;i++){g.save();g.translate(12+i*7,22);g.strokeStyle='#e8d0a0';g.lineWidth=1.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,-14);g.stroke();g.fillStyle='#d04a3a';g.fillRect(-1.5,-2,3,3);g.restore()}
  g.textAlign='right';g.font='700 15px system-ui';const bw=1+hud.bw*.5,bf=1+hud.bf*.6;
  g.save();g.translate(348,22);g.scale(bw,bw);g.fillStyle='#000a';g.fillText(`🍖 ${hud.w}`,1,1);g.fillStyle='#fff';g.fillText(`🍖 ${hud.w}`,0,0);g.restore();
  g.save();g.translate(348,42);g.scale(bf,bf);g.fillStyle='#000a';g.fillText(`🦊 ${hud.f}`,1,1);g.fillStyle=hud.bf>0?'#ffd84a':'#fff';g.fillText(`🦊 ${hud.f}`,0,0);g.restore();
  if(combo>=2){g.textAlign='center';g.font='800 13px system-ui';g.fillStyle='#ff9a3a';g.fillText(`🔥 ${combo}`,180,20)}
  if(banner){const u=banner.t;g.globalAlpha=Math.min(1,u*4,Math.max(0,(2.6-u)*2));g.textAlign='center';g.font='800 14px system-ui';g.fillStyle='#0008';g.fillRect(0,34,VW,22);g.fillStyle=banner.col;g.fillText(banner.txt,180,50);g.globalAlpha=1}
 }
 /* ---------- Schleife ---------- */
 function frame(now){if(!run)return;requestAnimationFrame(frame);
  let rdt=Math.min(.05,(now-last)/1000);last=now;if(!bg)drawBg();
  if(stop>0){stop-=rdt;rdt=0}
  if(slowT>0){slowT-=rdt;if(slowT<=0){slow=1;cam.tz=1}}
  const dt=rdt*slow;T+=dt;
  if(aim)aim.ht+=rdt;
  for(const a of A){if(a.st==='wait'&&T>=a.t&&!over)spawn(a);else if(a.st!=='wait'&&a.st!=='gone')stepA(a,dt)}
  for(const ar of arrows)if(!ar.stuck){ar.t+=dt;if(ar.t>=ar.ft){ar.stuck=1;ar.st=1;land(ar)}}else ar.st+=rdt;
  arrows=arrows.filter(ar=>!ar.stuck||ar.st<1.5);
  for(const p of P){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}P=P.filter(p=>p.t<p.l);
  for(const t of TX)t.t+=rdt;TX=TX.filter(t=>t.t<t.l);if(banner&&(banner.t+=rdt)>2.6)banner=null;
  for(const f of FLY){f.u+=rdt*1.6;if(f.u>=1){hud.bw=1}}FLY=FLY.filter(f=>f.u<1);
  const gs=api.gang();if(gs){if(gs[5]>hud.w){hud.w=gs[5];hud.bw=1}if(gs[6]>hud.f){const n=gs[6]-hud.f;hud.f=gs[6];hud.bf=1;say(`+${n} 🦊 Fell!`,300,70,'#ffd84a',16,1.6);api.sound('fell')}}
  hud.bw=Math.max(0,hud.bw-rdt*4);hud.bf=Math.max(0,hud.bf-rdt*2.5);shake=Math.max(0,shake-rdt*40);flash=Math.max(0,flash-rdt*2.5);
  const dz=A.filter(a=>a.st==='come').reduce((m,a)=>Math.max(m,a.z/2.6),0);red+=((dz>0?.25+dz*.6:0)-red)*Math.min(1,rdt*4);
  cam.z+=(cam.tz-cam.z)*Math.min(1,rdt*8);if(cam.tz>1){cam.x+=((cam.tx||180)-cam.x)*Math.min(1,rdt*8);cam.y+=((cam.ty||VH*.54)-cam.y)*Math.min(1,rdt*8)}else{cam.x+=(180-cam.x)*rdt*6;cam.y+=(VH*.54-cam.y)*rdt*6}
  /* Ende: alle Tiere durch oder keine Pfeile mehr */
  if(!over&&((pf<=0&&!arrows.some(a=>!a.stuck))||A.every(a=>a.st==='gone'||a.st==='dead'&&a.dt>1)&&T>A[A.length-1]?.t)){if((endT+=rdt)>1.2){over=1;api.done()}}else endT=0;
  /* zeichnen */
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);g.scale(sc,sc);
  {const hx=180/cam.z,hy=VH*.54/cam.z;cam.x=Math.max(hx,Math.min(VW-hx,cam.x));cam.y=Math.max(hy,Math.min(VH-VH*.46/cam.z,cam.y))} /* Zoom nie über den Bildrand */
  const sx=rnd(-shake,shake)*.5,sy=rnd(-shake,shake)*.5;g.save();g.translate(180+sx,VH*.54+sy);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
  g.drawImage(bg,0,0,VW,VH);
  const order=A.filter(a=>a.st!=='wait'&&a.st!=='gone').sort((u,v)=>u.z-v.z);
  for(let row=0;row<3;row++){for(const a of order)if(a.z<row+.5&&a.z>=row-.5||row===0&&a.z<0)animal(a);bushes(row)}
  for(const a of order)if(a.z>=2.5)animal(a);
  for(const ar of arrows)if(ar.stuck){g.globalAlpha=Math.max(0,1-ar.st/1.5);arrowAt({...ar,t:ar.ft});g.globalAlpha=1}else arrowAt(ar);
  for(const p of P){g.globalAlpha=1-p.t/p.l;g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}g.globalAlpha=1;
  /* Gras ganz vorn */
  g.fillStyle='#3e6a2a';for(let x=0;x<VW;x+=5){const h=8+Math.sin(x*1.7)*4,sw=Math.sin(T*2+x*.2)*2;g.beginPath();g.moveTo(x,VH);g.lineTo(x+2+sw,VH-h);g.lineTo(x+4,VH);g.fill()}
  g.restore();
  bow();
  for(const f of FLY){const u=ease(f.u),x=f.x+(340-f.x)*u,y=f.y+(22-f.y)*u-Math.sin(u*Math.PI)*40;g.font='14px system-ui';g.textAlign='center';g.fillText(f.txt,x,y)}
  for(const t of TX){const u=t.t/t.l,pop=t.size>=20?1+Math.max(0,.4-t.t)*1.5:1;g.save();g.translate(t.x,t.y-u*18);g.scale(pop,pop);g.globalAlpha=Math.min(1,(1-u)*3);g.textAlign='center';g.font=`800 ${t.size}px system-ui`;g.fillStyle='#000a';g.fillText(t.txt,1.5,1.5);g.fillStyle=t.col;g.fillText(t.txt,0,0);g.restore()}
  if(slow<1){g.fillStyle='#000';g.fillRect(0,0,VW,14);g.fillRect(0,VH-14,VW,14)}
  if(red>.01){const v=g.createRadialGradient(180,VH*.5,VH*.33,180,VH*.5,VH);v.addColorStop(0,'rgba(200,0,0,0)');v.addColorStop(1,`rgba(200,0,0,${red*.6})`);g.fillStyle=v;g.fillRect(0,0,VW,VH)}
  if(flash>0){g.fillStyle=`rgba(255,250,220,${flash*.5})`;g.fillRect(0,0,VW,VH)}
  hudDraw();
 }
 fit();addEventListener('resize',fit);requestAnimationFrame(frame);
 return{stop(){run=false;removeEventListener('resize',fit);cv.remove()},get pf(){return pf},get best(){return best},get tiere(){return A},get vh(){return VH},lane};
}
