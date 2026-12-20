/* Ewig Kölle – Jagd: Action-Jagd von oben, zwei Sticks: links laufen (wenig Ausschlag = schleichen), rechts den Bogen
   nach hinten ziehen (Pfeil fliegt in die Gegenrichtung), loslassen = Schuss. Loslassen, wenn der Ring golden ist = Volltreffer, unbemerkt auch.
   Pfeile aufsammeln, Beute fällt raus, Serie → Jagdfieber, Stufen → Karten. Endlos, bis die Pfeile weg oder die Herzen leer sind. */
import {frei,schieb,tiefe,truheBei,Z,NAMEN} from './welt.js';
import {tiereSchritt,spawner,radius,aufgeschreckt,neu} from './tiere.js';
import {T,musik,vib} from './ton.js';
import {zeichne} from './bild.js';
import {GEGNER,feindSchritt,gegnerSpawn} from './gegner.js';
export const UPG={
 doppel:{n:'Doppelpfeil',i:'🏹',t:'2 Pfeile je Schuss',max:1},brand:{n:'Brandpfeil',i:'🔥',t:'Feuer: +1 Schaden, brennt',max:1},
 sehne:{n:'Flinke Sehne',i:'💨',t:'spannt 25 % schneller',max:3},auge:{n:'Adlerauge',i:'🦅',t:'+30 % Reichweite',max:2},
 durch:{n:'Durchschuss',i:'🎯',t:'Pfeil fliegt durch das erste Tier',max:1},herz:{n:'Heilkräuter',i:'❤️',t:'+1 Herz, voll geheilt',max:3},
 buendel:{n:'Pfeilbündel',i:'🪶',t:'+5 Pfeile',max:9},tasche:{n:'Sammeltasche',i:'🎒',t:'sammelt von weiter weg',max:2},
 sohle:{n:'Leise Sohlen',i:'🦶',t:'Schleichen ist leiser und schneller',max:2},hund:{n:'Jagdhund',i:'🐕',t:'beißt mit, holt Pfeile',max:1}
};
const need=l=>4+l*5;
export function mountJagd(host,api){
 const cv=document.createElement('canvas');cv.className='jg-cv';host.appendChild(cv);
 const A=api.ausr||{},P={x:0,y:-6,d:'u',ph:0,lauf:0,herz:3+(A.wams||0),max:3+(A.wams||0),pf:api.pfeile,zug:0,vx:0,vy:0,aim:-1.5708,ziel:null,iframe:0,f:1,leer:0};
 const W={TIER:{...api.TIER,...GEGNER},feind:[],B:{on:0},TK:api.TK,P,tiere:[],flug:[],boden:[],loot:[],parts:[],pops:[],flieg:[],zeit:0,laerm:0,puls:0,bestand:api.bestand,genutzt:0,
  combo:0,comboT:0,best:0,xp:0,lvl:1,upg:{},kills:[],wild:0,fell:0,pend:{s:0,a:0,x:0,k:[]},offen:new Set(),cam:{x:-90,y:-200},shake:0,stop:0,slow:0,pause:0,
  maxT:0,banner:null,meldung:null,ep:api.ep||0,J:{on:0},hund:A.hund?{x:-10,y:4,ph:0,f:1,st:'folg'}:null,ende:0,sendT:0,s:3,Wd:180,Hd:300};
 if(api.rudel>0)setTimeout(()=>{for(let i=0;i<api.rudel;i++){const a=neu(W,'wolf',-50+i*40,-110-i*8);a.aw=1.2;a.st='kreis';a.t=2+i;a.wink=i%2?1:-1;W.tiere.push(a)}W.meld(`🐺 Das Rudel! Erlege ${api.rudel} Wölfe`,'#ff9070');api.sound('knurr')},1200);
 W.zug=()=>.66*Math.pow(.88,A.bogen||0)*Math.pow(.75,W.upg.sehne||0);
 W.reich=()=>95*(1+.3*(W.upg.auge||0));
 /* ---- Rückrufe für die Tiere ---- */
 W.laut=(n)=>{if(n==='knurr'||n==='roar')api.sound(n);else if(T[n])T[n]()};
 W.staub=(x,y,n)=>{for(let i=0;i<n;i++)W.parts.push({x,y,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*20,z:0,vz:20+Math.random()*30,t:.5,c:'#b8a070'})};
 W.wackel=v=>{W.shake=Math.max(W.shake,v)};
 W.meld=(t,c='#fff')=>{W.meldung={t,c,z:2.5}};
 W.pop=(x,y,t,c='#fff',gr=1)=>W.pops.push({x,y,t,c,gr,z:0,dauer:.9+gr*.2});
 W.treffeJaeger=(a,n)=>{if(P.iframe>0||W.ende)return;P.herz-=n;P.iframe=1.1;W.shake=5;W.stop=.08;T.au();vib([60,40,60]);W.pop(P.x,P.y-14,`-${n} ❤️`,'#ff4050',1.3);
  W.combo=0;const l=Math.hypot(P.x-a.x,P.y-a.y)||1;P.x+=(P.x-a.x)/l*10;P.y+=(P.y-a.y)/l*10;schieb(P,3);W.rot=.5;if(P.herz<=0)fertig(1)};
 W.schaden=(a,n,o={})=>{
  if(a.tot)return;a.hp-=n;a.flash=.12;W.pop(a.x,a.y-radius(a)*2,o.voll?'VOLLTREFFER!':String(n),o.voll?'#ffd030':o.feuer?'#ff9030':'#fff',o.voll?1.4:1);
  if(o.pfeil){const l=Math.hypot(o.pfeil.vx,o.pfeil.vy)||1;a.kbx=o.pfeil.vx/l*(a.k==='hase'?2:.8);a.kby=o.pfeil.vy/l*(a.k==='hase'?2:.8)}
  for(let i=0;i<6;i++)W.parts.push({x:a.x,y:a.y-4,vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*40,z:4,vz:30+Math.random()*40,t:.5,c:o.feuer?'#ff9030':i%2?'#a02020':'#d8c0a0'});
  W.stop=Math.max(W.stop,.045);W.shake=Math.max(W.shake,1.8);vib(12);(o.voll?T.voll:T.treffer)();aufgeschreckt(a);
  if(a.hp<=0)erlegt(a,o);
 };
 function erlegt(a,o){
  a.tot=.001;a.hp=0;const Tt=a.T,k=a.k,kopf=!!o.voll,gold=a.gold,stock=Tt.stock*(gold?1.5:1),rest=W.bestand-W.genutzt;
  const da=stock?Math.max(0,Math.min(1,rest/stock)):1;W.genutzt+=stock;
  const w=Math.round(Tt.wild*(1+Math.min(.5,W.combo*.1))*(gold?2:1)*da);
  const sicher=Math.floor(Tt.fell)+(gold?1:0)+(kopf&&Tt.fell>0&&Tt.fell<1?1:0),f=sicher+(Math.random()<Tt.fell%1&&!(kopf&&Tt.fell<1)?1:0);
  if(Tt.mensch){W.kills.push({k,kopf});W.stop=.1;W.shake=3;T.kill();vib([25,20,25]);W.pop(a.x,a.y-16,`${Tt.n} besiegt!`,'#ff9070',1.2);
   for(let i=0;i<Tt.beute+a.pf;i++)wirf('pfeil',a,1,i<Tt.beute);a.pf=0;if(Math.random()<.3&&P.herz<P.max)wirf('herz',a,1);W.xp+=9;stufe();return}
  W.pend.k.push([W.TK.indexOf(k),kopf?1:0,gold?1:0,W.combo,f]);W.kills.push({k,kopf,gold});
  const gross=['hirsch','ur','baer','weiss'].includes(k)||gold;
  W.stop=gross?.14:.09;W.shake=gross?5:3;if(gross)W.slow=.7;T.kill();vib(gross?[30,40,80]:[25,20,25]);
  W.pop(a.x,a.y-radius(a)*2-8,gold?`GOLDEN! ${Tt.n}`:Tt.legende?'LEGENDÄR!':Tt.n,gold||Tt.legende?'#ffe060':'#f0e8d0',gross?1.5:1.1);
  if(gold||Tt.legende){W.meld(`${gold?'Goldener ':''}${Tt.n} erlegt!`,'#ffe060');api.sound('horn')}
  /* Beute fällt raus */
  const n=w?Math.min(8,Math.max(1,Math.ceil(w/2))):0;for(let i=0;i<n;i++)wirf('fleisch',a,w/n);
  for(let i=0;i<f;i++)wirf('fell',a,1);for(let i=0;i<a.pf;i++)wirf('pfeil',a,1);a.pf=0;
  if(Math.random()<(gross?.35:.07)&&P.herz<P.max)wirf('herz',a,1);
  W.xp+=(Tt.wild+2)*(gold?2:1)+(Tt.gefahr?4:0);stufe();
 }
 function stufe(){if(W.xp>=need(W.lvl)){W.xp-=need(W.lvl);W.lvl++;setTimeout(()=>{T.stufe();karten(`Stufe ${W.lvl}!`)},450)}}
 const wirf=(k,a,v,fund)=>{const ang=Math.random()*6.28,sp=20+Math.random()*30;W.loot.push({k,v,fund,x:a.x,y:a.y,z:4,vz:70+Math.random()*50,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp*.7,t:0})};
 /* ---- Karten (Stufe, Truhe): Spiel hält an, 3 Karten zur Wahl ---- */
 function karten(titel){
  const pool=Object.keys(UPG).filter(k=>(W.upg[k]||0)<UPG[k].max&&!(k==='hund'&&W.hund)),wahl=[];
  while(wahl.length<3&&pool.length)wahl.push(pool.splice(Math.random()*pool.length|0,1)[0]);if(!wahl.length)return;
  W.pause=1;const el=document.createElement('div');el.className='jg-karten';
  el.innerHTML=`<h2>${titel}</h2><p>Wähle eine Gabe</p><div>${wahl.map((k,i)=>`<button data-k="${k}" style="animation-delay:${i*.12}s"><b>${UPG[k].i}</b><span>${UPG[k].n}${W.upg[k]?` ${W.upg[k]+1}`:''}</span><small>${UPG[k].t}</small></button>`).join('')}</div>`;
  el.onpointerdown=ev=>{const b=ev.target.closest('button');if(!b)return;ev.preventDefault();ev.stopPropagation();gabe(b.dataset.k);el.remove();W.pause=0;W.J.on=0;T.karte()};
  host.appendChild(el);
 }
 function gabe(k){W.upg[k]=(W.upg[k]||0)+1;
  if(k==='herz'){P.max++;P.herz=P.max}if(k==='buendel'){P.pf+=5;W.pend.x+=5}if(k==='hund')W.hund={x:P.x,y:P.y,ph:0,f:1,st:'folg'};
  W.pop(P.x,P.y-18,`${UPG[k].i} ${UPG[k].n}`,'#ffe080',1.2)}
 /* ---- Schuss ---- */
 function schiess(voll){
  if(P.pf<=0)return;const a=P.ziel,z=P.zug;P.pf--;W.pend.s++;P.zug=0;W.puls=40;T.schuss();
  const sp=205;let ang=P.aim;if(a){const dx=a.x-P.x,dy=a.y-4-(P.y-8),t=Math.hypot(dx,dy)/sp;ang=Math.atan2(a.y-4+a.vy*t-(P.y-8),a.x+a.vx*t-P.x)}
  /* Streuung: halb gespannt oder zu lange gehalten zittert; Volltreffer fliegt genau */
  ang+=voll?0:(Math.random()-.5)*(z<.5?.5:z>.9?.18+Math.min(.4,(z-.9)*.5):.14);const reich=W.reich()*(.45+.55*Math.min(1,z));
  const feuer=!!W.upg.brand||W.combo>=5,mk=(an,ghost)=>W.flug.push({x:P.x,y:P.y-8,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,a:an,weg:0,reich,feuer,ghost,voll,durch:W.upg.durch?1:0,hit:0});
  mk(ang,0);if(W.upg.doppel)mk(ang+.13,1);
  P.x-=Math.cos(ang)*1.5;P.y-=Math.sin(ang)*1.5;if(voll){W.pop(P.x,P.y-20,'PERFEKT','#ffd030',1);vib(8)}
 }
 function flugSchritt(dt){
  for(const p of W.flug){
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.weg+=205*dt;
   for(const a of W.tiere){if(a.tot||p.hit===a.id)continue;const r=radius(a)+2;if(Math.abs(p.x-a.x)<r&&Math.abs(p.y-(a.y-radius(a)*.7))<r*.8){
    const voll=p.voll||a.aw<1,n=(voll?3:1)+(p.feuer?1:0);if(!p.ghost)a.pf++;if(p.feuer)a.brennt=2.5;
    W.combo++;W.comboT=4.5;W.best=Math.max(W.best,W.combo);T.serie(W.combo);if(W.combo===5){W.meld('🔥 JAGDFIEBER! Feuerpfeile','#ff9030');T.fieber();vib([20,20,20,20,60])}
    W.schaden(a,n,{voll,feuer:p.feuer,pfeil:p});p.hit=a.id;if(p.durch>0){p.durch--;p.ghost=1}else p.weg=1e9;break}}
   if(p.weg<1e9&&(frei(p.x,p.y+8,0)||p.weg>p.reich)){if(!p.ghost){W.boden.push({x:p.x,y:p.y+8,a:p.a,t:0});if(!p.hit){W.combo=0;T.daneben();W.pop(p.x,p.y,'daneben','#c8c0b0',.8)}}p.weg=1e9}
  }
  W.flug=W.flug.filter(p=>p.weg<1e9);
 }
 /* ---- Jäger ---- */
 function jaegerSchritt(dt){
  const J=W.J,B=W.B;let vx=0,vy=0,d=0;
  if(J.on){const dx=J.x-J.ox,dy=J.y-J.oy,l=Math.hypot(dx,dy);if(l>8){d=Math.min(1,l/48);vx=dx/l;vy=dy/l}}
  else{const K=W.keys,kx=(K.has('KeyD')||K.has('ArrowRight'))-(K.has('KeyA')||K.has('ArrowLeft')),ky=(K.has('KeyS')||K.has('ArrowDown'))-(K.has('KeyW')||K.has('ArrowUp')),l=Math.hypot(kx,ky);
   if(l){vx=kx/l;vy=ky/l;d=K.has('ShiftLeft')||K.has('ShiftRight')?.4:1}}
  P.iframe-=dt;const x0=P.x,y0=P.y,spannt=B.on&&(B.maus||B.l>12)&&P.pf>0;
  if(d>0){const schl=d<.55,v=(schl?22*(1+.15*(W.upg.sohle||0)):52)*(spannt?.5:1);P.x+=vx*v*dt;P.y+=vy*v*dt;schieb(P,3);P.lauf=schl||spannt?.4:1;P.ph+=v*dt*.3;
   P.d=Math.abs(vx)>Math.abs(vy)?(vx>0?'r':'l'):(vy>0?'d':'u');if(P.y>30)P.y=30;W.laerm=schl||spannt?18/(1+(W.upg.sohle||0)*.6):58}
  else{P.lauf=0;W.laerm=4}
  P.vx=(P.x-x0)/dt;P.vy=(P.y-y0)/dt;
  /* rechter Stick: nach hinten ziehen spannt, Pfeil fliegt in die Gegenrichtung. Zielhilfe: Tier im Kegel von 12° */
  if(spannt){P.aim=B.maus?Math.atan2(B.y-W.pScr[1],B.x-W.pScr[0]):Math.atan2(B.oy-B.y,B.ox-B.x);const z0=P.zug;P.zug+=dt/W.zug();if(z0<.78&&P.zug>=.78){T.pfeil();vib(6)}
   const R=W.reich()*(.45+.55*Math.min(1,P.zug));let best=null,bw=.21;
   for(const a of W.tiere){if(a.tot||a.st==='weg')continue;const dx=a.x-P.x,dy=a.y-4-(P.y-8),l=Math.hypot(dx,dy);if(l>R)continue;let w=Math.atan2(dy,dx)-P.aim;while(w>Math.PI)w-=6.283;while(w<-Math.PI)w+=6.283;w=Math.abs(w);if(w<bw){bw=w;best=a}}
   P.ziel=best;P.d=Math.abs(Math.cos(P.aim))>Math.abs(Math.sin(P.aim))?(Math.cos(P.aim)>0?'r':'l'):(Math.sin(P.aim)>0?'d':'u')}
  else{if(P.zug>0&&W.los){if(P.zug>.25)schiess(P.zug>=.78&&P.zug<.9?1:0);else P.zug=0}if(!B.on)P.zug=0;P.ziel=null}
  W.los=0;
  W.laerm=Math.max(W.laerm,W.puls);W.puls=Math.max(0,W.puls-dt*60);
  /* Pfeile am Boden aufsammeln */
  const mag=9+8*(W.upg.tasche||0);W.boden=W.boden.filter(b=>{b.t+=dt;if(Math.hypot(b.x-P.x,b.y-P.y)<mag){holPfeil(b.x,b.y,b.fund);return false}return true});
  /* Truhen */
  const gx=Math.floor(P.x/(Z*12)),gy=Math.floor(P.y/(Z*12));for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const t=truheBei(gx+i,gy+j);if(t&&!W.offen.has(t.id)&&Math.hypot(t.x-P.x,t.y-P.y)<10){
   W.offen.add(t.id);T.truhe();vib([20,30,20]);const n=3+(Math.random()*3|0);P.pf+=n;W.pend.x+=n;W.pop(t.x,t.y-14,`+${n} 🏹`,'#ffe080',1.2);for(let q=0;q<10;q++)W.parts.push({x:t.x,y:t.y-6,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*30,z:6,vz:60+Math.random()*60,t:.8,c:'#ffe060'});setTimeout(()=>karten('Truhe!'),500)}}
  const tf=tiefe(P.y);if(tf>W.maxT){W.maxT=tf;W.banner={t:`Tiefe ${tf}`,u:NAMEN[Math.min(tf,NAMEN.length-1)],z:2.6};T.tiefe()}
 }
 const holPfeil=(x,y,fund)=>{P.pf++;if(fund)W.pend.x++;else W.pend.a++;T.pfeil();W.pop(x,y-6,'+1 🏹','#e8e0c8',.8);P.leer=0};
 function hundSchritt(dt){
  const H=W.hund;if(!H)return;const zu=(x,y,v)=>{const dx=x-H.x,dy=y-H.y,l=Math.hypot(dx,dy)||1;const s=Math.min(v,l/dt*.5);H.x+=dx/l*s*dt;H.y+=dy/l*s*dt;H.f=dx>0?1:-1;H.ph+=s*dt*.4;H.lauf=s>3;return l};
  H.cd=(H.cd||0)-dt;
  const beute=W.tiere.filter(a=>!a.tot&&a.st!=='weg'&&a.aw>=1&&!['baer','ur'].includes(a.k)&&Math.hypot(a.x-P.x,a.y-P.y)<70).sort((a,b)=>a.hp-b.hp)[0];
  if(H.trag){if(zu(P.x,P.y,95)<8){holPfeil(P.x,P.y,H.trag===2);H.trag=0}}
  else if(beute){if(zu(beute.x-beute.f*4,beute.y,100)<8&&H.cd<=0){H.cd=1.3;W.schaden(beute,1,{});W.staub(beute.x,beute.y,3)}}
  else{const b=W.boden.filter(b=>Math.hypot(b.x-P.x,b.y-P.y)<100).sort((a,c)=>Math.hypot(a.x-H.x,a.y-H.y)-Math.hypot(c.x-H.x,c.y-H.y))[0];
   if(b){if(zu(b.x,b.y,95)<5){W.boden.splice(W.boden.indexOf(b),1);H.trag=b.fund?2:1}}else{const l=Math.hypot(P.x-H.x,P.y-H.y);if(l>16)zu(P.x-P.f*10,P.y+6,P.lauf?60:40);else H.lauf=0}}
 }
 function lootSchritt(dt){
  const mag=24+14*(W.upg.tasche||0);
  W.loot=W.loot.filter(o=>{o.t+=dt;o.vz-=320*dt;o.z+=o.vz*dt;if(o.z<0){o.z=0;o.vz=-o.vz*.45;o.vx*=.6;o.vy*=.6}o.x+=o.vx*dt;o.y+=o.vy*dt;
   const dx=P.x-o.x,dy=P.y-4-o.y,l=Math.hypot(dx,dy);if(o.t>.45&&(l<mag||o.t>2.5)){const v=Math.min(260,60+o.t*90);o.x+=dx/l*v*dt;o.y+=dy/l*v*dt}
   if(o.t>.45&&l<6){nimm(o);return false}return true});
 }
 function nimm(o){
  if(o.k==='fleisch'){W.wild+=o.v;T.pick()}else if(o.k==='fell'){W.fell++;T.fell();vib(20);W.pop(P.x,P.y-16,'+1 🦊 FELL','#ffb050',1.2)}
  else if(o.k==='pfeil'){holPfeil(P.x,P.y,o.fund);return}else if(o.k==='herz'){P.herz=Math.min(P.max,P.herz+1);T.stufe();W.pop(P.x,P.y-16,'+1 ❤️','#ff6080',1.1)}
  W.flieg.push({k:o.k,x:o.x,y:o.y-o.z,t:0});
 }
 function partSchritt(dt){
  W.parts=W.parts.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=200*dt;p.z=Math.max(0,p.z+p.vz*dt);return p.t>0});
  W.pops=W.pops.filter(p=>(p.z+=dt)<p.dauer);W.flieg=W.flieg.filter(f=>(f.t+=dt*1.6)<1);
  if(W.meldung&&(W.meldung.z-=dt)<0)W.meldung=null;if(W.banner&&(W.banner.z-=dt)<0)W.banner=null;
  W.shake=Math.max(0,W.shake-dt*14);W.rot=Math.max(0,(W.rot||0)-dt);
 }
 function fertig(biss){if(W.ende)return;W.ende=1;cancelAnimationFrame(raf);weg();api.ende(biss,{z:W.pend,d:W.maxT,kills:W.kills,best:W.best,wild:Math.round(W.wild),fell:W.fell,lvl:W.lvl})}
 /* ---- Schleife ---- */
 let last=performance.now(),raf=0;
 function schritt(now){
  raf=requestAnimationFrame(schritt);let dt=Math.min(.05,(now-last)/1000);last=now;
  if(W.stop>0){W.stop-=dt;dt=0}if(W.slow>0){W.slow-=dt;dt*=.3}if(W.pause)dt=0;
  if(dt>0){W.zeit+=dt;jaegerSchritt(dt);hundSchritt(dt);flugSchritt(dt);tiereSchritt(W,dt);spawner(W,dt);lootSchritt(dt);feindSchritt(W,dt);gegnerSpawn(W,dt);
   if(W.comboT>0&&(W.comboT-=dt)<=0&&W.combo>0){W.combo=0}
   if(P.pf<=0&&!W.flug.length){P.leer+=dt;const liegt=W.boden.length+W.loot.filter(o=>o.k==='pfeil').length+W.tiere.reduce((n,a)=>n+a.pf,0)+(W.hund&&W.hund.trag?1:0);
    if(P.leer>(liegt?20:2.5)){T.leer();fertig(0)}}else P.leer=0}
  partSchritt(Math.min(.05,(now-(W._n||now))/1000));W._n=now;
  W.sendT-=1/60;const pd=W.pend;if(W.sendT<=0&&(pd.s||pd.a||pd.x||pd.k.length)){W.sendT=1;api.send({c:'jz',...pd});W.pend={s:0,a:0,x:0,k:[]}}
  musik(92+Math.min(10,W.combo)*7,W.combo>=5,W.tiere.some(a=>!a.tot&&a.T.gefahr&&a.aw>=1));
  zeichne(W,cv);
 }
 raf=requestAnimationFrame(schritt);
 /* ---- Eingabe ---- */
 /* Tastatur: WASD/Pfeile laufen, Umschalt = schleichen. Maus: gedrückt halten spannt in Richtung Zeiger, loslassen schießt */
 W.keys=new Set();const kd=e=>{if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){W.keys.add(e.code);e.preventDefault()}},ku=e=>W.keys.delete(e.code),bl=()=>W.keys.clear();
 addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',bl);const weg=()=>{removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',bl)};
 /* links Laufen, rechts Bogen. Jede Hälfte hat ihren eigenen Finger */
 const J=W.J,B=W.B,pos=e=>[e.offsetX,e.offsetY];
 cv.onpointerdown=e=>{if(W.pause)return;e.preventDefault();cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const [x,y]=pos(e),maus=e.pointerType==='mouse',S=maus||x>cv.clientWidth/2?B:J;B.maus=maus;
  Object.assign(S,{on:1,id:e.pointerId,ox:x,oy:y,x,y,l:0})};
 cv.onpointermove=e=>{for(const S of [J,B]){if(!S.on||e.pointerId!==S.id)continue;[S.x,S.y]=pos(e);const dx=S.x-S.ox,dy=S.y-S.oy,l=Math.hypot(dx,dy);S.l=Math.min(l,60);
  if(l>60){S.ox=S.x-dx/l*60;S.oy=S.y-dy/l*60}}};
 cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerId===J.id){J.on=0;J.id=-1}if(e.pointerId===B.id&&B.on){B.on=0;B.id=-1;W.los=1}};
 return{W,stop(){W.ende=1;cancelAnimationFrame(raf);weg()},heim(){fertig(0)},karten,gabe};
}
