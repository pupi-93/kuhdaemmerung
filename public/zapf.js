/* Ewig Kölle – Zapfen an der Theke (Pixel Art).
   Fass mit Messinghahn, Kölsch-Stange 0,2 l mit Eichstrich, daneben der Kölschkranz und der Köbes mit Bierdeckel.
   Gemütliche Kölsch-Kneipe. Gedrückt halten = Hahn auf. Bier bis zum Eichstrich, oben eine schöne Schaumkrone, nicht überlaufen lassen.
   Nach dem Loslassen kurz absetzen lassen; wer will, zapft nach. Fertige Stangen wandern in den Kranz. */
const W=128,H=64,KMAX=11,EICH=.8,GH=24; /* Innenhöhe der Stange in Pixeln */
const C={
 wall:'#4a2c16',wall2:'#3e2412',wallL:'#5a3820',band:'#2c190c',
 bar:'#7a4a22',barT:'#a8703a',barL:'#c48a4a',barD:'#4e2e14',
 fass:'#8a5428',fassL:'#a86a34',fassD:'#5e3818',hoop:'#3a3a40',hoopL:'#7a7a84',
 brass:'#d8a838',brassL:'#f6dc7a',brassD:'#8a6418',
 beer:'#e8b42c',beerL:'#f6d462',beerD:'#c48c18',foam:'#fff8e6',foamD:'#e6d8b8',
 glass:'#bcdce4',glassL:'#ffffff',glassD:'#7aa0aa',
 tray:'#9aa0a8',trayL:'#d4d8de',trayD:'#5a6068',
 skin:'#f0c49a',hair:'#3a2614',shirt:'#f4f0e6',apron:'#2a4a9a',apronD:'#1c3470',deckel:'#f0e8d0',ink:'#2a4a9a',
};
export function mountZapf(host,api){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.id='tkpix';
 const msg=document.createElement('div');msg.className='tk-zmsg';
 host.append(cv,msg);
 const oc=document.createElement('canvas');oc.width=24;oc.height=40;const octx=oc.getContext('2d');
 const g0=cv.getContext('2d');let g=g0;g0.imageSmoothingEnabled=false;octx.imageSmoothingEnabled=false;
 const P=(x,y,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,1,1)},R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 let hold=false,open=0,L=0,F=0,rate=.4,spill=0,idle=0,phase='ready',slide=0,last=performance.now(),t=0,bub=[],carry=0,target=0,manual=1,tilt=0,pr=0,gdx=0,drag=false,pend=0,vibT=0,pd=null,land=0,carryKz=null,fly=null,text='',textT=0,run=true;
 const fresh=()=>{L=0;F=0;spill=0;idle=0;phase='ready';rate=.27+Math.random()*.1;bub=[]};
 const say=(s,d=2.4)=>{text=s;textT=d};
 const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
 /* Bedienung: Finger runterziehen = Hahn auf (Hebel folgt dem Finger), nach rechts = Glas aufrichten (mehr Schaum).
    Fertige Stange mit dem Finger zum Kranz ziehen und dort loslassen. */
 const down=e=>{e.preventDefault();cv.setPointerCapture?.(e.pointerId);const r=cv.getBoundingClientRect();
  pd={x:e.clientX,y:e.clientY,sx:r.width/W,sy:r.height/H,t:0,moved:0,drag:false};
  if(phase==='hold'){drag=true;gdx=0;return}
  press(true)};
 const move=e=>{if(!pd)return;const dx=(e.clientX-pd.x)/pd.sx,dy=(e.clientY-pd.y)/pd.sy;pd.moved=Math.max(pd.moved,Math.hypot(dx,dy));
  if(phase==='hold'&&drag){gdx=dx;return}
  if(hold&&pd.moved>1.5){pd.drag=true;target=Math.max(0,Math.min(1,dy/9));manual=Math.max(0,Math.min(1,1-dx/16))}};
 const up=()=>{if(!pd)return;const was=pd;pd=null;
  if(phase==='hold'&&drag){drag=false;if(pr>.35||was.moved<4)phase='slide';return}
  press(false)};
 function press(on){
  if(on){const why=api.blocked();if(why){say(why);hold=false;return}
   if(phase==='ready'||phase==='settle'){phase='pour';hold=true;target=0;manual=1;api.sound('zapf');buzz(12)}}
  else hold=false;
 }
 cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
 function score(){
  const b=Math.max(0,1-Math.abs(L-EICH)/.3),f=F<.03?.45:1-Math.min(1,Math.abs(F-.13)/.16)*.55;
  let q=b*f;if(spill)q*=.45;return Math.max(0,Math.min(1,q));
 }
 function finish(){
  if(L<.25){say('Nix jezapp. Hahn länger offen halten!');fresh();return}
  const q=score();
  say(spill?'Övverjelaufe! Dat Bier es op d’r Theke.':q>=.85?'⭐⭐⭐ Perfekt jezapp! Schön Krönche.':q>=.6?'⭐⭐ Joot jezapp.':q>=.35?(L<EICH-.1?'⭐ Zo winnig! Bis zum Eichstrich.':F<.05?'⭐ Kein Schaum, dat es schal.':'⭐ Jeht so.'):'Dat es Spülwasser! Dat trink keiner.',2.8);
  if(q>=.85)buzz([15,30,15]);
  pend=q;phase='hold';pr=0;drag=false;gdx=0;
 }
 function step(dt){
  t+=dt;if(textT>0)textT-=dt;
  if(hold&&pd&&!pd.drag&&(pd.t+=dt)>.35)target=.65; /* Halten ohne Ziehen: Hahn halb auf */
  const tg=hold?target:0;open=open<tg?Math.min(tg,open+dt*5):Math.max(tg,open-dt*9);
  const tt=hold?Math.min(manual,1-L*.6):0;tilt+=(tt-tilt)*Math.min(1,dt*(hold?8:2.5));
  if(open>.3&&(vibT-=dt)<0){buzz(8);vibT=.12}
  if(phase==='hold'){if(drag){const s0=slot(Math.min(api.state().kz.length,KMAX-1),94,52);pr=Math.max(0,Math.min(1,gdx/Math.max(20,s0.x-35)))}else pr=Math.max(0,pr-dt*3)}
  if(phase==='pour'||phase==='settle'){
   const L0=L;const fl=open*rate*dt;L+=fl*.78;F+=fl*(.05+.22*(1-tilt)*open);
   /* Schaum setzt sich: fällt langsam zu etwas Bier zusammen */
   const d=Math.min(F,dt*.03);F-=d;L+=d*.4;
   if(L0<EICH&&L>=EICH&&hold)buzz([25]);
   if(L+F>1.06){if(!spill)buzz([60,40,60]);spill=Math.min(1,spill+dt*.8);F=Math.max(0,1.06-L);if(L>1.02)L=1.02}
   if(open>.02){if(Math.random()<open*.6)bub.push([Math.random()*5|0,0])}
   if(!hold&&open<.01){phase='settle';idle+=dt;if(idle>1.4)finish()}else idle=0;
  }
  if(phase==='slide'){pr+=dt*2.2;if(pr>=1){pr=1;api.done(pend);api.sound('tap');buzz(20);land=.35;fresh();phase='wait';idle=0}}
  if(land>0)land-=dt;
  if(carry>0){carry+=dt*.8;if(carry>=2){carry=0;carryKz=null}}
  if(phase==='wait'&&(idle+=dt)>.35)phase='ready';
  for(const b of bub)b[1]+=dt*14;bub=bub.filter(b=>b[1]<L*GH-1);
 }
 /* ---------- Malen ---------- */
 function wall(){
  R(0,0,W,44,C.wall);
  for(let x=0;x<W;x+=9){R(x,4,1,40,C.wall2);R(x+1,4,1,40,C.wallL)}
  R(0,0,W,4,C.band);R(0,4,W,1,C.barD);
  /* Wandbord mit leeren Stangen und Bierdeckeln */
  R(60,13,64,2,C.barT);R(60,15,64,1,C.barD);
  for(let i=0;i<9;i++){const x=63+i*7;R(x,5,3,8,C.glassD);P(x,5,C.glass);P(x+1,6,C.glassL)}
 }
 function bar(){
  R(0,42,W,22,C.bar);R(0,42,W,2,C.barL);R(0,44,W,1,C.barT);R(0,45,W,1,C.barD);
  for(let x=4;x<W;x+=16){R(x,48,1,16,C.barD);R(x+1,48,1,16,C.barT)}
  R(0,62,W,2,C.barD);
 }
 function fass(){
  /* Bock */
  R(6,36,3,7,C.barD);R(30,36,3,7,C.barD);R(5,35,29,2,C.bar);
  /* Fass liegend: Stirnseite rund nach rechts */
  for(let y=12;y<36;y++){const k=1-Math.pow((y-24)/12,2),w=Math.round(22+3*k);const x0=31-w;
   R(x0,y,w,1,y<17?C.fassL:y>31?C.fassD:C.fass);}
  for(const hx of [10,24]){R(hx,12,2,24,C.hoop);R(hx,12,1,24,C.hoopL)}
  /* Stirnboden */
  for(let y=13;y<35;y++){const k=Math.sqrt(Math.max(0,1-Math.pow((y-24)/11.5,2)));R(31,y,Math.round(3*k)+1,1,C.fassD)}
  R(31,13,1,22,C.hoop);
  /* Messinghahn */
  R(33,20,5,3,C.brass);R(33,20,5,1,C.brassL);R(36,23,3,2,C.brass);R(36,25,3,1,C.brassD);
  /* Griff kippt beim Zapfen nach vorn */
  const a=Math.round(open*3);R(34,16,2,4,C.brassD);R(34+a,14+Math.round(open),2,3,C.brass);P(34+a,14+Math.round(open),C.brassL);
 }
 function stange(x,top,lv,fo,sp,small,ang){
  if(ang>.02&&!small){const og=g;g=octx;octx.clearRect(0,0,24,40);stange(6,5,lv,fo,sp,small,0);g=og;g.save();g.translate(x+2,top);g.rotate(-ang);g.drawImage(oc,-8,-5);g.restore();return}
  const h=small?14:GH,w=small?3:5,lp=Math.round(lv*h),fp=Math.max(0,Math.round(fo*h));
  /* Glas: Seiten, Boden, Glanz */
  for(let y=0;y<h;y++){P(x-1,top+y,C.glassD);P(x+w,top+y,C.glass)}
  R(x-1,top+h,w+2,small?1:2,C.glass);P(x,top+h,C.glassL);
  /* Bier von unten */
  for(let y=0;y<lp&&y<h+1;y++){const yy=top+h-1-y;R(x,yy,w,1,C.beer);P(x,yy,C.beerL);P(x+w-1,yy,C.beerD)}
  if(!small)for(const [bx,by] of bub)P(x+1+(bx%3),top+h-1-by|0,C.beerL);
  /* Schaumkrone, darf über den Rand quellen */
  for(let y=0;y<fp;y++){const yy=top+h-1-lp-y;R(x-(yy<top?1:0),yy,w+(yy<top?2:0),1,y===fp-1?C.foam:(y%2?C.foamD:C.foam))}
  if(fp>0&&lp+fp>h)P(x+w-1,top+h-1-lp-fp,C.foamD);
  if(!small){/* Eichstrich */P(x-1,top+h-Math.round(EICH*h),C.brassL);P(x+w,top+h-Math.round(EICH*h),C.brassL)}
  P(x+w-2,top+2,C.glassL);P(x+w-2,top+3,C.glassL);
  if(sp){/* übergelaufen: Rinnsal außen am Glas */for(let y=0;y<Math.round(sp*h);y++)P(x+w,top+y,C.beerL);R(x-2,top+h+1,w+5,1,C.beerD)}
 }
 function zapfen(){
  R(31,53,13,2,C.trayD);R(31,53,13,1,C.trayL);
  let x=35,top=28,small=false,ang=0;
  if(phase==='hold'||phase==='slide'){const s0=slot(Math.min(api.state().kz.length,KMAX-1),94,52);
   x=Math.round(35+(s0.x-35)*pr);top=Math.round(28+(s0.y-15-28)*pr-Math.sin(pr*Math.PI)*14);small=pr>.55}
  else ang=tilt*.5;
  if(phase!=='wait')stange(x,top,Math.min(L,1.02),F,spill,small,ang);
  /* Strahl */
  if(open>.08&&phase!=='slide'&&phase!=='hold'){const y1=top+GH-Math.round(Math.min(L+F,1.04)*GH);
   for(let y=26;y<y1;y++){P(37,y,C.beer);if(open>.5)P(36+((y+t*30)|0)%2*2,y,C.beerL)}}
 }
 function koebes(){
  /* Köbes hinter der Theke: weißes Hemd, blaue Schürze */
  const x=48,b=Math.round(Math.sin(t*2)*.6);
  R(x+1,14+b,6,6,C.skin);R(x+1,13+b,6,2,C.hair);P(x+2,16+b,'#2a1a10');P(x+5,16+b,'#2a1a10');R(x+2,19+b,4,1,C.hair);
  R(x,20+b,8,22,C.shirt);R(x+1,27+b,6,15,C.apron);R(x+1,27+b,6,1,C.apronD);R(x+2,21+b,1,6,C.apron);R(x+5,21+b,1,6,C.apron);
  R(x-2,22+b,2,10,C.shirt);R(x+8,22+b,2,10,C.shirt);
  /* Portemonnaie-Tasche */
  R(x+3,32+b,3,3,'#3a2414');
 }
 function deckel(){
  /* Bierdeckel mit Strichen: jede Stange im Kranz ein Strich, fünf als Bündel */
  const n=api.state().kz.length,cx=55,cy=53;
  for(let y=-3;y<=3;y++){const w=Math.round(Math.sqrt(12-y*y)*3.4);R(cx-w,cy+y,w*2,1,y>1?C.foamD:C.deckel)}
  for(let i=0;i<Math.min(n,10);i++){const x0=cx-9+(i/5|0)*10,j=i%5;
   if(j<4)R(x0+j*2,cy-2,1,4,C.ink);else for(let k=0;k<8;k++)P(x0-1+k,cy+1-Math.round(k*3/7),C.ink)}
 }
 const slot=(i,cx,cy,rx=24,ry=5)=>{const a=i/KMAX*Math.PI*2+Math.PI/2;return{i,x:Math.round(cx+Math.cos(a)*rx*.86),y:Math.round(cy+Math.sin(a)*ry*.7),s:Math.sin(a)}};
 function kranz(){
  const kz=carry>0&&carryKz?carryKz:api.state().kz,rx=24,ry=5;
  /* Abgeben: Kranz hebt ab, wird zur Seite getragen */
  let cx=94,cy=52;if(carry>0){const c=carry;cy-=Math.round(Math.sin(Math.min(1,c)*Math.PI/2)*8);if(c>1)cx+=Math.round((c-1)*(c-1)*70)}
  if(land>0)cy+=Math.round(Math.sin(land*9)*1.2);
  const slots=[...Array(KMAX)].map((_,i)=>slot(i,cx,cy));
  /* Tablett-Ring (Rückseite) */
  for(let a=0;a<Math.PI*2;a+=.02){const x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;P(x,y,Math.sin(a)<0?C.trayD:C.tray)}
  const draw=s=>{const q=kz[s.i];if(q==null){R(s.x-1,s.y,4,1,C.trayD);return}
   const top=s.y-15;stange(s.x,top,q>=.35?.8:.5,q>=.35?.12:.02,0,true)};
  slots.filter(s=>s.s<0).sort((a,b)=>a.y-b.y).forEach(draw);
  /* Griff in der Mitte */
  R(cx,cy-22,2,22,C.tray);R(cx,cy-22,1,22,C.trayL);
  for(let a=0;a<Math.PI*2;a+=.15){P(cx+1+Math.cos(a)*4,cy-25+Math.sin(a)*3,a>Math.PI?C.trayL:C.tray)}
  slots.filter(s=>s.s>=0).sort((a,b)=>a.y-b.y).forEach(draw);
  for(let a=0;a<Math.PI;a+=.02){P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry+1,C.trayL);P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry+2,C.trayD)}
 }
 /* gemütliches Licht: Hängelampe über der Theke, warmer Schein, Ränder dunkler */
 const glow=g.createRadialGradient(64,20,4,64,30,80);glow.addColorStop(0,'rgba(255,196,96,.22)');glow.addColorStop(.6,'rgba(255,160,60,.06)');glow.addColorStop(1,'rgba(20,8,0,.35)');
 function lamp(){R(30,0,1,5,C.band);R(27,5,7,2,C.brassD);R(26,7,9,1,C.brass);P(30,8,'#fff4c0');P(29,8,C.brassL);P(31,8,C.brassL)}
 function draw(){wall();lamp();bar();koebes();fass();deckel();kranz();zapfen();g.fillStyle=glow;g.fillRect(0,0,W,H)}
 function frame(now){
  if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;step(dt);draw();
  const st=api.state(),why=phase==='hold'?'':api.blocked();
  msg.textContent=textT>0?text:phase==='hold'?'Stange mit dem Finger zum Kranz ziehen →':why||(phase==='pour'||phase==='settle'?(hold?'Unten halten · nach rechts ziehen = Glas aufrichten · am Eichstrich loslassen':'Absetzen lassen … nochmal drücken = nachzapfen'):`Finger runterziehen = Hahn auf · Kranz ${st.kz.length}/${KMAX}`);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 return{stop(){run=false;cv.remove();msg.remove()},press,
  /* Kranz abgeben: Animation mit dem bisherigen Inhalt */
  give(){const kz=api.state().kz;if(!kz.length)return;carryKz=[...kz];carry=.01;say('Prost! Dä Kranz jeht raus …',2);buzz([30,50,30])}};
}
export {KMAX};
