/* Ewig Kölle – Schänke: Zapf-Nahansicht (Pixelart, 192×144, zwei Hähne).
   Halten = Hahn auf, Daumen seitlich ziehen = Glas schräg, loslassen = Glas absetzen (richtet sich auf).
   Das Glas ist eine gedrehte Pixelmaske; die Füllung sind die untersten Innenpixel nach Bildschirm-y → die Oberfläche bleibt waagrecht.
   Schräg zapfen gibt wenig Schaum, aufrecht viel. Gut: Bier am Eichstrich, schönes Krönchen, nichts übergelaufen. */
export const W=192,H=144,KRANZ=11;
const GW=5,GH=44,BASE=3,PIV=5,EICH=.8,NOZ=52,MAXA=48*Math.PI/180; /* halbe Innenbreite, Innenhöhe, Boden, Drehpunkt unter dem Rand */
const K={wall:'#3b2412',wall2:'#331f10',wallL:'#4c2f18',band:'#24150a',glow:'#6a4422',
 fass:'#8a5428',fassL:'#b0743a',fassD:'#5a3416',hoop:'#33333a',hoopL:'#8a8a94',
 brass:'#d8a838',brassL:'#fbe48a',brassD:'#8a6418',
 bar:'#6e4020',barT:'#a0682f',barL:'#c88a48',barD:'#3e230f',grid:'#8c949c',gridD:'#4a5058',
 beer:'#f0c445',beerL:'#fbe08a',beerD:'#d2a02a',beerDD:'#b8861e',foam:'#fffaf0',foamD:'#ece2cc',
 gl:'#d2ecf2',glL:'#ffffff',glD:'#86aab4',skin:'#eab88e',skinD:'#c48a62',
 tray:'#8e9096',trayL:'#d6d8dc',trayD:'#55575c'};
const TX=[52,140],KX=96,KY=128,KRX=30,KRY=9;
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
/* Platz eines Glases im Kranz: 11 im Kreis um den Griff */
export const slot=k=>{const a=k/KRANZ*Math.PI*2-Math.PI/2;return[KX+Math.cos(a)*KRX*.8,KY+Math.sin(a)*KRY*.75]};

export function mountZapfen(host,o={}){
 const fassMax=o.fass??25,rest=t=>o.rest?o.rest():t.fass,glas=o.glas||(()=>true),sound=o.sound||(()=>{});
 const wrap=document.createElement('div');wrap.style.cssText='position:relative;width:100%;max-width:min(100%,calc(70vh*4/3));margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none';
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cssText='display:block;width:100%;height:auto;aspect-ratio:4/3;position:static;image-rendering:pixelated;touch-action:none';
 const fx=document.createElement('div');fx.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;font:700 14px system-ui;color:#fff;text-shadow:0 2px 0 #000a';
 wrap.append(cv,fx);host.append(wrap);
 const g=cv.getContext('2d'),bg=document.createElement('canvas');bg.width=W;bg.height=H;drawBg(bg.getContext('2d'));
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 const mk=i=>({i,x:TX[i],a:0,ta:0,open:0,hold:false,L:0,F:0,spill:0,lost:0,ph:'in',t:0,idle:0,bub:[],drip:[],fass:fassMax,pos:[0,0],s:1,sl:0,cells:null});
 let T=[mk(0),mk(1)],kranz=(o.kranz||[]).slice(),run=true,last=performance.now(),started=false,time=0;
 const say=(t,x,y,c='#fff')=>{const s=document.createElement('span');s.textContent=t;s.style.cssText=`position:absolute;left:${x/W*100}%;top:${y/H*100}%;transform:translate(-50%,-50%);transition:transform 1s ease-out,opacity 1s;color:${c};white-space:nowrap`;
  fx.append(s);requestAnimationFrame(()=>requestAnimationFrame(()=>{s.style.transform='translate(-50%,-160%)';s.style.opacity='0'}));setTimeout(()=>s.remove(),1100)};
 /* ---------- Eingabe ---------- */
 const ptr=new Map();
 const cx=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,r.width]};
 function press(t,on){
  if(on){if(t.ph!=='ready'&&t.ph!=='pour'&&t.ph!=='settle')return false;const why=o.blocked?.();if(why){say(why,W/2,30,'#ffb0a0');return false}
   if(!started){started=true;o.start?.()}t.hold=true;t.ph='pour';t.idle=0;sound('zapf');return true}
  t.hold=false;t.ta=0;return true;
 }
 cv.addEventListener('pointerdown',e=>{e.preventDefault();const[x,w]=cx(e),t=T[x<W/2?0:1];if(!press(t,true))return;cv.setPointerCapture?.(e.pointerId);ptr.set(e.pointerId,{t,x0:e.clientX,w})});
 cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(p)p.t.ta=-Math.max(-1,Math.min(1,(e.clientX-p.x0)/(p.w*.22)))*MAXA});
 const up=e=>{const p=ptr.get(e.pointerId);if(p){ptr.delete(e.pointerId);press(p.t,false)}};
 for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,up);
 /* Tasten: links S halten, A/D kippen · rechts ↓ halten, ←/→ kippen */
 const keys={KeyS:[0,'h'],Space:[0,'h'],KeyA:[0,1],KeyD:[0,-1],ArrowDown:[1,'h'],Enter:[1,'h'],ArrowLeft:[1,1],ArrowRight:[1,-1]},kd=new Set();
 const key=(e,on)=>{const k=keys[e.code];if(!k||on&&(e.metaKey||e.ctrlKey||e.altKey))return;e.preventDefault();if(on&&(e.repeat||kd.has(e.code)))return;on?kd.add(e.code):kd.delete(e.code);const t=T[k[0]];
  if(k[1]==='h')press(t,on);
  if(t.hold){let r=0;for(const c of kd)if(keys[c][0]===k[0]&&keys[c][1]!=='h')r+=keys[c][1];t.ta=r*MAXA*.85}}; /* Kippen zählt auch, wenn A/D vor S gedrückt war */
 const kdn=e=>key(e,true),kup=e=>key(e,false);addEventListener('keydown',kdn);addEventListener('keyup',kup);
 const weg=()=>{kd.clear();for(const t of T)if(t.hold)press(t,false)};addEventListener('blur',weg);
 /* ---------- Glas als gedrehte Pixelmaske ---------- */
 function mask(t){
  const ca=Math.cos(t.a),sa=Math.sin(t.a),px=t.x+t.pos[0],py=NOZ+6+PIV+t.pos[1],s=t.s,cells=[],inn=[];
  const ext=(GH+BASE+6)*s;
  for(let y=Math.max(0,py-ext|0);y<Math.min(H,py+ext+1);y++)for(let x=Math.max(0,px-ext|0);x<Math.min(W,px+ext+1);x++){
   const dx=(x+.5-px)/s,dy=(y+.5-py)/s,u=ca*dx+sa*dy,v=-sa*dx+ca*dy+PIV; /* v: 0 = Rand oben */
   if(v<0||v>=GH+BASE)continue;const au=Math.abs(u);let m=0;
   if(au<GW&&v<GH)m=2;else if(au<GW+1.2)m=1;
   else if(t.i?u>GW+1&&u<GW+5&&v>24&&v<37:u<-GW-1&&u>-GW-5&&v>24&&v<37)m=5; /* Hand */
   if(!m)continue;const c={x,y,u,v,m};cells.push(c);if(m===2)inn.push(c);
  }
  inn.sort((a,b)=>b.y-a.y||a.x-b.x);
  /* tiefster Punkt der Öffnung: darüber hält das Glas nichts */
  const lip=py+(Math.abs(sa)*GW-ca*PIV)*s,lu=sa>=0?GW:-GW;let cap=0;for(const c of inn)if(c.y+.5>=lip)cap++;
  const n=inn.length||1,nb=Math.round(t.L*n),nf=Math.round(t.F*n);
  inn.forEach((c,k)=>{c.m=k<nb?3:k<nb+nf?4:2});
  t.cells=cells;t.n=n;t.cap=cap/n;t.lip=lip;t.lipx=px+(ca*lu+sa*PIV)*s;
 }
 /* ---------- Physik ---------- */
 function step(dt){
  if(started&&kranz.length<KRANZ)time+=dt;
  for(const t of T){
   t.a+=((t.hold?t.ta:0)-t.a)*Math.min(1,dt*(t.hold?14:7));
   t.open=t.hold&&rest(t)>.01?Math.min(1,t.open+dt*5):Math.max(0,t.open-dt*10);
   if(t.ph==='in'){t.sl=Math.min(1,t.sl+dt*8);t.pos=[(1-t.sl)*(t.i?60:-60),0];if(t.sl>=1)t.ph='ready'}
   if(t.ph==='pour'||t.ph==='settle'){
    if(t.hold&&rest(t)<=.01&&Math.random()<dt*3)say('Fass leer!',t.x,30,'#ffb0a0');
    const q=t.open*1.05*dt;
    if(q>0){o.fluss?o.fluss(q):t.fass-=q;const up=1-Math.min(1,Math.abs(t.a)/(38*Math.PI/180)),fall=Math.min(1,Math.max(0,(t.hitY??90)-NOZ-10)/40);
     const fr=Math.min(.9,.05+.5*Math.pow(up,1.4)+.12*fall*up)*(rest(t)<.3?2:1);t.L+=q*(1-fr);t.F+=q*fr*1.6;
     const bc=t.cells&&t.cells.filter(c=>c.m===3);if(bc&&bc.length&&Math.random()<t.open*.8){const c=bc[Math.random()*bc.length|0];t.bub.push([c.x,c.y])}}
    const d=t.F*.1*dt;t.F-=d;t.L+=d*.3;
    if(t.cap!=null&&t.L+t.F>t.cap){let ex=t.L+t.F-t.cap;const f=Math.min(t.F,ex);t.F-=f;ex-=f;t.L-=ex;t.spill+=f*.5+ex;if(Math.random()<.8)t.drip.push([t.lipx,t.lip,ex>0?K.beer:K.foam])}
    if(!t.hold&&t.open<.01){t.ph='settle';t.idle+=dt;if(t.idle>(t.L+t.F<.5?1e9:.25))finish(t)}
   }
   if(t.ph==='out'){t.sl+=dt*5;const[sx,sy]=slot(kranz.length),k=Math.min(1,t.sl),e=k*k;t.pos=[(sx-t.x)*e,(sy-(GH+BASE-PIV)*.27-NOZ-6-PIV)*e];t.s=1-.73*e;
    if(k>=1){kranz.push({q:t.q,L:t.L,F:t.F});o.voll?.(t.q,kranz.length);if(kranz.length>=KRANZ)o.kranzVoll?.(kranz.slice(),time);neu(t)}}
   if(t.ph==='weg'){t.sl+=dt*3;t.pos=[t.i?t.sl*70:-t.sl*70,t.sl*20];if(t.sl>=1){o.dreckig?.();neu(t)}}
   for(const b of t.bub)b[1]-=dt*(14+Math.random()*10);for(const d of t.drip)d[1]+=dt*60;
   t.drip=t.drip.filter(d=>d[1]<104);
   mask(t);
   t.beer=new Set(t.cells.filter(c=>c.m===3).map(c=>c.y*W+c.x));t.bub=t.bub.filter(b=>t.beer.has((b[1]|0)*W+(b[0]|0)));if(t.bub.length>40)t.bub.splice(0,t.bub.length-40);
  }
 }
 const neu=t=>{Object.assign(t,{a:0,ta:0,L:0,F:0,spill:0,pos:[0,0],s:1,sl:0,idle:0,bub:[],ph:kranz.length+T.filter(u=>u!==t&&u.ph!=='leer'&&u.ph!=='weg').length<KRANZ&&glas()?'in':'leer'});if(t.ph==='in')t.pos=[t.i?60:-60,0]};
 function score(t){
  const b=Math.max(0,1-Math.max(0,Math.abs(t.L-EICH)-.05)/.22),f=t.F<.04?.35:1-Math.min(1,Math.max(0,Math.abs(t.F-.15)-.07)/.12)*.6;
  return Math.max(0,Math.min(1,b*f*(t.spill>.03?.5:1)));
 }
 function finish(t){
  const q=t.q=score(t);sound(q>=.85?'up':q>=.35?'tap':'fail');
  say(q>=.85?'⭐⭐⭐':q>=.6?'⭐⭐':q>=.35?'⭐':'Spölwasser!',t.x,44,q>=.35?'#fff6c8':'#ffb0a0');
  if(t.spill>.03)say('övverjelaufe',t.x,58,'#ffd0a0');else if(q<.85)say(t.L<EICH-.08?'zo winnig':t.F<.05?'kein Krönche':t.F>.28?'zo vill Schuum':t.L>EICH+.08?'zo vill':'',t.x,58,'#ffe0b0');
  if(q<.35||kranz.length>=KRANZ){t.ph='weg';t.sl=0}else{t.ph='out';t.sl=0}
 }
 /* ---------- Malen ---------- */
 function draw(){
  g.drawImage(bg,0,0);
  for(const t of T)fass(t);
  /* Kranz: hintere Gläser, Griff, vordere Gläser */
  const sl=[...Array(KRANZ)].map((_,k)=>[k,...slot(k)]).sort((a,b)=>a[2]-b[2]);
  for(const[k,x,y]of sl)if(y<KY)mini(k,x,y);
  R(KX-1,KY-26,2,26,K.trayD);R(KX-1,KY-26,1,26,K.trayL);R(KX-3,KY-29,6,3,K.tray);R(KX-2,KY-29,4,1,K.trayL);
  for(const[k,x,y]of sl)if(y>=KY)mini(k,x,y);
  for(const t of T){if(t.ph!=='leer')glass(t);stream(t)}
 }
 function fass(t){
  /* Hebel des Hahns: kippt beim Zapfen nach vorn */
  const x=t.x,lv=t.open;R(x-1,42-6+lv*2|0,3,6-lv*2|0,K.brassD);R(x-2,35+lv*2|0,5,2,K.barD);R(x-1,35+lv*2|0,3,1,K.brassL);
  /* Füllstand am Fass */
  const f=Math.max(0,rest(t)/fassMax);if(fassMax<1e6){R(x+20,10,3,24,K.band);R(x+21,10+23*(1-f)|0,1,Math.ceil(23*f),f<.2?'#e05030':K.beer)}
 }
 function mini(k,x,y){
  const z=kranz[k];x|=0;y|=0;R(x-2,y,5,1,'#1a1008');if(!z)return;
  const h=12,b=Math.round(z.L*h*.85),f=Math.max(1,Math.round(z.F*h*.85));
  R(x-2,y-h,5,h,K.glD);R(x-1,y-h,3,h,'#bcd6dc');R(x-1,y-b,3,b,K.beer);R(x-1,y-b,1,b,K.beerL);R(x+1,y-b,1,b,K.beerD);R(x-1,y-b-f,3,f,K.foam);R(x-2,y-h,1,h,K.glL);R(x-2,y,5,1,K.glD);
 }
 function glass(t){
  for(const c of t.cells){const{x,y,u,v,m}=c,nu=u/GW;
   if(m===2){g.fillStyle='rgba(210,236,242,.16)';g.fillRect(x,y,1,1);if(nu<-.55){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,1,1)}}
   else if(m===3){R(x,y,1,1,!t.beer.has((y-1)*W+x)?K.beerL:nu<-.55?K.beerL:nu>.6?K.beerD:hash(x,y+(time*8|0))<.06?K.beerL:K.beer);if(v>GH-2)R(x,y,1,1,K.beerDD)}
   else if(m===4)R(x,y,1,1,hash(x,y)<.25||nu>.6?K.foamD:K.foam);
   else if(m===1)R(x,y,1,1,v<1.2?K.glL:v>=GH?(v<GH+1?K.glL:K.glD):u<0?K.glL:K.glD);
   else if(m===5)R(x,y,1,1,((v|0)%4===0)?K.skinD:K.skin);
   if(m>=2&&m<=4&&Math.abs(v-GH*(1-EICH))<.5&&u>1.5){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x,y,1,1)}
  }
  for(const b of t.bub)R(b[0],b[1],1,1,K.beerL);
  for(const d of t.drip)R(d[0],d[1],1,2,d[2]);
 }
 function stream(t){
  if(t.open<.02){t.hitY=null;return}
  const occ=new Set(t.cells.filter(c=>c.m!==2).map(c=>c.y*W+c.x));let y=NOZ;
  while(y<103&&!occ.has(y*W+t.x)&&!occ.has(y*W+t.x-1))y++;t.hitY=y;
  const w=t.open>.5?2:1;for(let yy=NOZ;yy<y;yy++){const c=((yy+(time*40|0))%5===0)?K.beerL:K.beer;R(t.x-1,yy,w,1,c)}
  if(Math.random()<t.open)R(t.x-2+Math.random()*4,y-1-Math.random()*2,1,1,K.foam);
 }
 function frame(now){
  if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;step(dt);draw();requestAnimationFrame(frame);
 }
 for(const t of T)neu(t);requestAnimationFrame(frame);
 return{el:wrap,
  stop(){run=false;removeEventListener('keydown',kdn);removeEventListener('keyup',kup);removeEventListener('blur',weg);wrap.remove()},
  reset(){kranz=[];time=0;started=false;T=[mk(0),mk(1)];for(const t of T)neu(t)},
  kranz:()=>kranz.slice(),time:()=>time,offen:()=>T.filter(t=>['in','ready','pour','settle'].includes(t.ph)).length,
  /* beim Schließen: nichts geht verloren. Fliegende Gläser kommen in den Kranz, angezapfte und verschüttete in die Spüle */
  fertig(){const kz=kranz.concat(T.filter(t=>t.ph==='out').map(t=>({q:t.q,L:t.L,F:t.F}))).slice(0,KRANZ),
   leer=T.filter(t=>['in','ready'].includes(t.ph)||t.ph==='pour'&&t.L+t.F<.03).length,
   dreck=T.filter(t=>t.ph==='weg'||['pour','settle'].includes(t.ph)&&t.L+t.F>=.03).length;return{kranz:kz,leer,dreck}},
  /* für Szenen und Tests: Hahn per Code halten und kippen (-1…1) */
  hold(i,on,tilt=0){const t=T[i];if(on){press(t,true);t.ta=-tilt*MAXA}else press(t,false)},
  glasHer(){for(const t of T)if(t.ph==='leer'&&glas())neu(t)}};
}

/* ---------- Hintergrund: Kneipenwand, Fässer, Theke (einmal vorgezeichnet) ---------- */
function drawBg(g){
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 R(0,0,W,H,K.wall);
 for(let x=0;x<W;x+=12){R(x,0,1,100,K.band);R(x+1,0,1,100,K.wallL)}
 for(let y=0;y<100;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-96)/1.6,y-4);if(d<60&&hash(x,y)<(60-d)/90)R(x,y,1,1,K.glow)} /* Lampenschein, gedithert */
 R(0,62,W,2,K.band);R(0,64,W,1,K.wallL);
 for(const x of TX){
  /* Fass liegend, Boden nach vorn: Dauben, Reifen, Messinghahn */
  for(let y=4;y<44;y++)for(let xx=x-19;xx<=x+19;xx++){const d=Math.hypot(xx-x,y-24);if(d>19.5)continue;
   let c=d>18?K.hoop:d>16.5?K.fassD:((xx-x+40)%6===0)?K.fassD:K.fass;if(d>18&&d<18.8&&y<24)c=K.hoopL;if(d<16.5&&xx<x-8&&hash(xx,y)<.3)c=K.fassL;R(xx,y,1,1,c)}
  R(x-12,44,24,4,K.barD);R(x-10,44,20,1,K.barT);
  R(x-3,40,6,5,K.brassD);R(x-2,40,4,4,K.brass);R(x-2,40,2,1,K.brassL); /* Gewinde */
  R(x-2,45,4,6,K.brass);R(x-2,45,1,6,K.brassL);R(x+1,45,1,6,K.brassD);R(x-2,51,4,1,K.brassD); /* Auslauf */
  R(x-5,98,10,3,K.gridD);for(let i=0;i<5;i++)R(x-5+i*2,98,1,2,K.grid); /* Tropfgitter */
 }
 /* Schild */
 const sx=96,sy=20;R(sx-16,sy-7,32,14,K.barD);R(sx-15,sy-6,30,12,'#2a4a9a');
 for(let i=0;i<3;i++){const x=sx-9+i*9;R(x-2,sy-1,5,4,K.brass);R(x-2,sy-3,1,2,K.brass);R(x,sy-3,1,2,K.brass);R(x+2,sy-3,1,2,K.brass);R(x-2,sy-1,5,1,K.brassL)}
 /* Theke */
 R(0,100,W,3,K.barL);R(0,103,W,3,K.barT);R(0,106,W,H-106,K.bar);
 for(let x=0;x<W;x+=24)R(x,108,1,H-108,K.barD);
 R(0,118,W,1,K.barD);R(0,119,W,1,K.barT);
 /* Kranz-Tablett */
 for(let y=KY-KRY-1;y<=KY+KRY+3;y++)for(let x=KX-KRX-2;x<=KX+KRX+2;x++){const e=((x-KX)/(KRX+1))**2+((y-KY)/(KRY+1))**2,e2=((x-KX)/(KRX+1))**2+((y-KY-3)/(KRY+1))**2;
  if(e<=1)R(x,y,1,1,e>.8?K.trayL:K.tray);else if(e2<=1)R(x,y,1,1,K.trayD)}
}
