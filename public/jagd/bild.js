/* Ewig Kölle – Jagd: Bild. Welt in Pixel Art auf eine kleine Leinwand (s-fach hochskaliert, scharf), darüber die Anzeige in voller Auflösung:
   Herzen, Pfeile, Beute, Serie, Spannring mit goldenem Fenster, Zahlen, fliegende Beute ins Zählwerk, Gefahr am Rand, Joystick. */
import {zeichneBoden,baum,baumBild,huette,truheBei,tiefe,Z,NAMEN} from './welt.js';
import {setCtx,tier,jaeger,hund,pfeil,stueck,truhe,glitzer,linie,R} from './pix.js';
import {radius} from './tiere.js';
const lc=document.createElement('canvas'),g=lc.getContext('2d');
const txt=(m,t,x,y,px,c,al='center',w=.18)=>{m.font=`900 ${px}px system-ui,sans-serif`;m.textAlign=al;m.textBaseline='middle';m.lineJoin='round';m.lineWidth=px*w;m.strokeStyle='rgba(20,12,6,.9)';m.strokeText(t,x,y);m.fillStyle=c;m.fillText(t,x,y)};
export function zeichne(W,cv){
 const dpr=Math.min(2.5,devicePixelRatio||1),cw=cv.clientWidth||360,ch=cv.clientHeight||640,DW=Math.round(cw*dpr),DH=Math.round(ch*dpr);
 if(cv.width!==DW||cv.height!==DH){cv.width=DW;cv.height=DH}
 const s=Math.max(2,Math.round(DW/150)),Wd=Math.ceil(DW/s),Hd=Math.ceil(DH/s);if(lc.width!==Wd||lc.height!==Hd){lc.width=Wd;lc.height=Hd}
 W.s=s;W.Wd=Wd;W.Hd=Hd;W.dpr=dpr;
 const P=W.P,cam=W.cam,tx=P.x-Wd/2+(W.J.on?(W.J.x-W.J.ox)*.25:0),ty=P.y-Hd*.6+(W.J.on?(W.J.y-W.J.oy)*.25:0);
 cam.x+=(tx-cam.x)*.12;cam.y+=(ty-cam.y)*.12;
 const sh=W.shake,cx=Math.round(cam.x+(Math.random()-.5)*sh),cy=Math.round(cam.y+(Math.random()-.5)*sh);
 setCtx(g);g.imageSmoothingEnabled=false;
 zeichneBoden(g,cx,cy,Wd,Hd);
 g.save();g.translate(-cx,-cy);
 /* liegende Pfeile flach */
 for(const b of W.boden){pfeil(b.x,b.y,b.a,0);if((W.zeit*3|0)%2&&W.P.pf<=0)R(b.x,b.y-3,1,1,'#fff')}
 /* alles nach y sortiert */
 const L=[];
 const c0=Math.floor(cx/Z)-2,c1=Math.floor((cx+Wd)/Z)+2,r0=Math.floor(cy/Z)-1,r1=Math.floor((cy+Hd)/Z)+4;
 for(let j=r0;j<=r1;j++)for(let i=c0;i<=c1;i++){const b=baum(i,j);if(b)L.push([b.y,1,b])}
 const gx=Math.floor(P.x/(Z*12)),gy=Math.floor(P.y/(Z*12));for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const t=truheBei(gx+i,gy+j);if(t)L.push([t.y,2,t])}
 for(const a of W.tiere)L.push([a.tot?a.y-20:a.y,3,a]);
 L.push([P.y,4,P]);if(W.hund)L.push([W.hund.y,5,W.hund]);for(const o of W.loot)L.push([o.y,6,o]);L.push([26,7]);
 L.sort((a,b)=>a[0]-b[0]);
 for(const [y,k,o] of L){
  if(k===1){const im=baumBild(o.v,o.tanne,o.d),hinter=e=>e.y<o.y&&Math.abs(e.x-o.x)<14&&e.y>o.y-36,vor=hinter(P)||W.tiere.some(a=>!a.tot&&hinter(a));if(vor)g.globalAlpha=.45;g.drawImage(im,o.x-15,o.y-38);g.globalAlpha=1}
  else if(k===2)truhe(o.x,o.y,W.offen.has(o.id),W.zeit);
  else if(k===3){const zit=o.zit?Math.round(Math.sin(W.zeit*60)):0;
   tier(o.k,o.x+zit,o.y,o.f,o.ph,{lauf:o.lauf>3,gold:o.gold,blitz:o.flash>0,tot:o.tot,kopf:o.st==='idle'&&Math.sin(W.zeit+o.id)>.3});
   if(o.tot&&o.tot>5&&(W.zeit*8|0)%2)continue;
   if(o.gold||o.k==='weiss')glitzer(o.x,o.y-radius(o),W.zeit,o.k==='weiss'?'#e0f0ff':'#fff8a0');
   if(o.brennt>0&&!o.tot)for(let i=0;i<2;i++)R(o.x+(Math.random()-.5)*8,o.y-4-Math.random()*8,1,1,Math.random()<.5?'#ff8020':'#ffd040');
   for(let i=0;i<Math.min(o.pf,3);i++)linie(o.x-2+i*2,o.y-radius(o)-1,o.x-3+i*2,o.y-radius(o)-4,'#c8a070')}
  else if(k===4){jaeger(P.x,P.y,P.d,P.ph,P.lauf>0,W.ep,P.iframe>0&&(W.zeit*14|0)%2);
   /* Bogen in Zielrichtung, Sehne gespannt */
   if(P.zug>0){const a=P.ziel?Math.atan2(P.ziel.y-4-(P.y-8),P.ziel.x-P.x):P.aim,c=Math.cos(a),si=Math.sin(a),bx=P.x+c*5,by=P.y-8+si*5,z=Math.min(1,P.zug)*3;
    linie(bx-si*5,by+c*5,bx+c*2,by+si*2,'#6a3a18');linie(bx+c*2,by+si*2,bx+si*5,by-c*5,'#6a3a18');linie(bx-si*5,by+c*5,bx-c*z,by-si*z,'#eee');linie(bx-c*z,by-si*z,bx+si*5,by-c*5,'#eee');pfeil(bx+c*1,by+si*1,a,W.upg.brand||W.combo>=5)}}
  else if(k===5)hund(o.x,o.y,o.f,o.ph,o.lauf);
  else if(k===6)stueck(o.k,o.x,o.y,o.z,W.zeit);
  else if(k===7)huette(g,0,26);
 }
 /* Zielvorschau: Punkte in Schussrichtung, so weit der Pfeil fliegt */
 if(P.zug>0){const a=P.ziel?Math.atan2(P.ziel.y-4-(P.y-8),P.ziel.x-P.x):P.aim,L=W.reich()*(.45+.55*Math.min(1,P.zug)),c=P.zug>=.78&&P.zug<.9?'#ffe040':P.zug>.9?'#ff9070':'rgba(255,255,255,.8)';
  for(let r=10;r<L;r+=5)R(P.x+Math.cos(a)*r,P.y-8+Math.sin(a)*r,1,1,c)}
 /* Wilderer zielt: rote Linie */
 for(const a of W.tiere)if(a.k==='wilderer'&&a.st==='ziel'&&!a.tot&&(W.zeit*10|0)%2){const dx=a.zx-a.x,dy=a.zy-(a.y-8),l=Math.hypot(dx,dy);for(let r=6;r<l;r+=3)R(a.x+dx/l*r,a.y-8+dy/l*r,1,1,'#ff3030')}
 for(const p of W.feind){pfeil(p.x,p.y,p.a,0);R(p.x-Math.cos(p.a)*6,p.y-Math.sin(p.a)*6,1,1,'#ff2020')}
 for(const p of W.flug){pfeil(p.x,p.y,p.a,p.feuer);if(p.feuer)R(p.x-Math.cos(p.a)*7,p.y-Math.sin(p.a)*7,1,1,'#ffb040')}
 for(const p of W.parts)R(p.x,p.y-p.z,1,1,p.c);
 /* Zielmarke: blinkende Pixel-Ecken */
 if(P.ziel){const a=P.ziel,r=radius(a)+3,yy=a.y-radius(a)*.7,c=P.zug>=.78&&P.zug<.9?'#ffd030':'#fff',o=(W.zeit*4|0)%2;
  for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){R(a.x+sx*(r+o)-(sx>0?1:0),yy+sy*(r+o)-(sy>0?1:0),1,1,c);R(a.x+sx*(r+o)-(sx>0?2:-1)+(sx>0?0:-1),yy+sy*(r+o)-(sy>0?1:0),1,1,c);R(a.x+sx*(r+o)-(sx>0?1:0),yy+sy*(r+o)-(sy>0?2:-1)+(sy>0?0:-1),1,1,c)}}
 g.restore();
 /* hochskalieren */
 const m=cv.getContext('2d');m.imageSmoothingEnabled=false;m.drawImage(lc,0,0,Wd*s,Hd*s);
 const S=(x,y)=>[(x-cx)*s,(y-cy)*s];
 /* Dunkelheit nach Tiefe, Fieber, Schmerz */
 const d=tiefe(P.y),[px,py]=S(P.x,P.y-6);W.pScr=[px/dpr,(py-2*s)/dpr];
 if(d>0){const gr=m.createRadialGradient(px,py,DW*.25,px,py,DW*.95);gr.addColorStop(0,'rgba(0,10,20,0)');gr.addColorStop(1,`rgba(0,10,20,${Math.min(.7,d*.11)})`);m.fillStyle=gr;m.fillRect(0,0,DW,DH)}
 if(W.combo>=5){const a=.25+.15*Math.sin(W.zeit*10);m.lineWidth=14*dpr;m.strokeStyle=`rgba(255,120,20,${a})`;m.strokeRect(0,0,DW,DH)}
 if(W.rot>0){m.fillStyle=`rgba(200,0,20,${W.rot*.5})`;m.fillRect(0,0,DW,DH)}
 /* Spannring um den Jäger: füllt sich, goldenes Fenster = Volltreffer antippen */
 if(P.zug>0&&P.pf>0){const r=13*s,gold=P.zug>=.78&&P.zug<.9;m.lineWidth=3*dpr;m.strokeStyle='rgba(0,0,0,.35)';m.beginPath();m.arc(px,py,r,0,6.283);m.stroke();
  m.strokeStyle='rgba(255,215,60,.55)';m.beginPath();m.arc(px,py,r,-1.5708+.78*6.283,-1.5708+.9*6.283);m.stroke();
  m.lineWidth=(gold?5:3)*dpr;m.strokeStyle=gold?'#ffe040':'#fff';m.beginPath();m.arc(px,py,r,-1.5708,-1.5708+Math.min(1,P.zug)*6.283);m.stroke();
  if(gold){m.lineWidth=2*dpr;m.strokeStyle=`rgba(255,230,80,${.5+.5*Math.sin(W.zeit*40)})`;m.beginPath();m.arc(px,py,r+5*dpr,0,6.283);m.stroke();txt(m,'LOS!',px,py-r-10*dpr,14*dpr,'#ffe040')}}
 /* ? und ! über den Tieren */
 for(const a of W.tiere){if(a.tot||a.st==='weg')continue;const [x,y]=S(a.x,a.y-radius(a)*2-4);
  if(a.aw>=1&&(a.T.gefahr||a.st==='droh'||a.st==='sturm'||a.st==='lauer'||a.st==='hol'))txt(m,'!',x,y,18*dpr,'#ff3030');else if(a.aw>=1)txt(m,'!',x,y,14*dpr,'#fff');else if(a.aw>.35)txt(m,'?',x,y,13*dpr,'#ffe080')}
 /* Gefahr außerhalb des Bildes: Pfeil am Rand */
 for(const a of W.tiere){if(a.tot||!(a.T.gefahr||a.st==='sturm'||a.st==='droh'))continue;const [x,y]=S(a.x,a.y);if(x>0&&x<DW&&y>0&&y<DH)continue;
  const an=Math.atan2(y-DH/2,x-DW/2),ex=Math.max(24*dpr,Math.min(DW-24*dpr,DW/2+Math.cos(an)*DW)),ey=Math.max(110*dpr,Math.min(DH-24*dpr,DH/2+Math.sin(an)*DH));
  m.save();m.translate(ex,ey);m.rotate(an);m.fillStyle=(W.zeit*6|0)%2?'#ff3030':'#ffb0a0';m.beginPath();m.moveTo(12*dpr,0);m.lineTo(-8*dpr,-9*dpr);m.lineTo(-8*dpr,9*dpr);m.fill();m.restore();txt(m,a.T.i,ex-Math.cos(an)*22*dpr,ey-Math.sin(an)*22*dpr,16*dpr,'#fff')}
 /* Köcher leer: Hinweis zum nächsten Pfeil */
 if(P.pf<=0&&!W.flug.length){const b=W.boden.slice().sort((a,c)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(c.x-P.x,c.y-P.y))[0];
  txt(m,`Köcher leer! ${b?'Pfeile aufsammeln':'…'} ${Math.max(0,Math.ceil((b?20:2.5)-P.leer))}`,DW/2,DH*.3,18*dpr,'#ffd0a0');
  if(b){const [x,y]=S(b.x,b.y),an=Math.atan2(y-py,x-px);m.save();m.translate(px+Math.cos(an)*30*dpr,py+Math.sin(an)*30*dpr);m.rotate(an);m.fillStyle='#ffe080';m.beginPath();m.moveTo(9*dpr,0);m.lineTo(-6*dpr,-6*dpr);m.lineTo(-6*dpr,6*dpr);m.fill();m.restore()}}
 /* Zahlen und Rufe */
 for(const p of W.pops){const k=p.z/p.dauer,[x,y]=S(p.x,p.y-k*14),sc=p.z<.12?.6+p.z/.12*.7:1.3-Math.min(.3,(p.z-.12)*1.5);m.globalAlpha=k>.75?(1-k)*4:1;txt(m,p.t,x,y,11*dpr*p.gr*sc,p.c);m.globalAlpha=1}
 hud(W,m,DW,DH,dpr,S);
}
function hud(W,m,DW,DH,u,S){
 const P=W.P,top=8*u;
 m.fillStyle='rgba(20,14,8,.55)';m.fillRect(0,0,DW,46*u);
 m.font=`${17*u}px system-ui`;m.textBaseline='middle';m.textAlign='left';
 for(let i=0;i<P.max;i++){m.globalAlpha=i<P.herz?1:.25;m.fillText('❤️',10*u+i*20*u,top+9*u)}m.globalAlpha=1;
 const lowP=P.pf<=3;txt(m,`🏹 ${P.pf}`,DW-10*u,top+9*u,17*u,lowP&&(W.zeit*4|0)%2?'#ff8060':'#fff','right');
 txt(m,`🍖 ${Math.round(W.wild)}`,10*u,top+29*u,15*u,'#ffe0c0','left');txt(m,`🦊 ${W.fell}`,78*u,top+29*u,15*u,'#ffc080','left');
 const d=tiefe(P.y);txt(m,`Tiefe ${d} · ${NAMEN[Math.min(d,NAMEN.length-1)]}`,DW-10*u,top+29*u,12*u,'#c8e0c0','right');
 /* Ruhm-Leiste */
 const need=4+W.lvl*5;m.fillStyle='rgba(0,0,0,.5)';m.fillRect(0,46*u,DW,5*u);m.fillStyle='#ffd040';m.fillRect(0,46*u,DW*Math.min(1,W.xp/need),5*u);
 txt(m,`Stufe ${W.lvl}`,DW/2,top+9*u,12*u,'#ffe080');
 /* Serie */
 if(W.combo>=2){const f=W.combo>=5,pul=1+Math.max(0,(W.comboT-4.1))*.8;txt(m,`${f?'🔥 ':''}SERIE ×${W.combo}`,DW-12*u,72*u,(f?22:18)*u*pul,f?'#ff9030':'#ffe060','right');
  txt(m,`+${Math.min(50,W.combo*10)} % 🍖`,DW-12*u,94*u,12*u,'#fff','right');m.fillStyle='rgba(255,255,255,.6)';m.fillRect(DW-92*u,104*u,80*u*Math.max(0,W.comboT/4.5),3*u)}
 /* Beute fliegt ins Zählwerk */
 for(const f of W.flieg){const [x0,y0]=S(f.x,f.y),[x1,y1]=f.k==='fell'?[90*u,top+29*u]:f.k==='herz'?[30*u,top+9*u]:[20*u,top+29*u],e=f.t*f.t*(3-2*f.t);
  const x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-Math.sin(f.t*Math.PI)*60*u;m.font=`${(16-f.t*4)*u}px system-ui`;m.textAlign='center';m.fillText(f.k==='fell'?'🦊':f.k==='herz'?'❤️':'🍖',x,y)}
 if(W.banner){const b=W.banner,a=Math.min(1,b.z*2,(2.6-b.z)*4);m.globalAlpha=a;txt(m,b.t,DW/2,DH*.22,30*u,'#fff');txt(m,b.u,DW/2,DH*.22+30*u,16*u,'#c8f0b0');m.globalAlpha=1}
 if(W.meldung){const b=W.meldung;m.globalAlpha=Math.min(1,b.z*2);txt(m,b.t,DW/2,DH*.15,18*u,b.c);m.globalAlpha=1}
 if(W.zeit<6&&!W.kills.length){m.globalAlpha=Math.min(1,(6-W.zeit));const pc=matchMedia('(pointer:fine)').matches;txt(m,pc?'⌨️ WASD / Pfeile = laufen, Umschalt = schleichen':'👈 links ziehen = laufen (wenig = schleichen)',DW/2,DH-118*u,13*u,'#fff');txt(m,pc?'🖱️ Maus halten = spannen zum Zeiger, golden loslassen!':'👉 rechts nach hinten ziehen = spannen, golden loslassen!',DW/2,DH-96*u,13*u,'#ffe080');m.globalAlpha=1}
 /* Joystick */
 for(const [S,bogen] of [[W.J,0],[W.B,1]]){if(!S.on||S.maus)continue;const ox=S.ox*u,oy=S.oy*u,dx=(S.x-S.ox)*u,dy=(S.y-S.oy)*u,l=Math.hypot(dx,dy),mx=48*u,k=l>mx?mx/l:1;
  m.fillStyle=bogen?'rgba(255,220,120,.12)':'rgba(255,255,255,.12)';m.strokeStyle=bogen?'rgba(255,220,120,.45)':'rgba(255,255,255,.35)';m.lineWidth=2*u;m.beginPath();m.arc(ox,oy,mx,0,6.283);m.fill();m.stroke();
  if(!bogen){m.strokeStyle='rgba(255,255,255,.18)';m.beginPath();m.arc(ox,oy,mx*.55,0,6.283);m.stroke()}
  else if(l>4){m.strokeStyle='rgba(255,230,150,.6)';m.lineWidth=3*u;m.beginPath();m.moveTo(ox,oy);m.lineTo(ox+dx*k,oy+dy*k);m.stroke()}
  m.fillStyle=bogen?(W.P.zug>=.78&&W.P.zug<.9?'#ffe040':'rgba(255,220,140,.8)'):l/mx<.55&&l>8*u?'rgba(160,220,255,.7)':'rgba(255,255,255,.7)';m.beginPath();m.arc(ox+dx*k,oy+dy*k,20*u,0,6.283);m.fill();
  if(bogen){m.font=`${18*u}px system-ui`;m.textAlign='center';m.textBaseline='middle';m.fillText('🏹',ox+dx*k,oy+dy*k)}}
 if(!W.J.on&&!W.B.on&&W.zeit<20&&!matchMedia('(pointer:fine)').matches){m.globalAlpha=.35;txt(m,'LAUFEN',DW*.25,DH-150*u,13*u,'#fff');txt(m,'BOGEN',DW*.75,DH-150*u,13*u,'#ffe080');m.globalAlpha=1}
}
