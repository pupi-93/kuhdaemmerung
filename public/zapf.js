/* Ewig Kölle – Theke des Köbes: Zapfen als Fingerspiel. Malen: zapfbild.js, Sprüche: zapfsprueche.js.
   Hebel runterziehen = Hahn auf, nach rechts ziehen = Glas aufrichten (Schaum), am Eichstrich loslassen.
   Fertige Stange: in den Kranz ziehen oder über die Theke einem Gast zuschubsen.
   Kranz greifen und zu den Gästen schieben = alle Kölsch-Gäste auf einmal. Gast antippen = Wein, Brot, Fisch (oder Kölsch aus dem Kranz). */
import {W,H,GH,EICH,KMAX,TAPX,CUPY,LANE,KX,KY,slot,guestX,painter} from './zapfbild.js';
import {SP,pick} from './zapfsprueche.js';
export {KMAX};
export function mountZapf(host,api){
 const wrap=document.createElement('div');wrap.className='tk-scene';
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.id='tkpix';
 const lay=document.createElement('div');lay.className='tk-lay';
 const msg=document.createElement('div');msg.className='tk-zmsg';
 wrap.append(cv,lay);host.append(wrap,msg);
 const malen=painter(cv.getContext('2d'));
 const Z={hint:true,t:0,phase:'ready',hold:false,open:0,target:0,manual:1,tilt:0,L:0,F:0,spill:0,idle:0,rate:.3,bub:[],cupOn:true,drip:0,
  gl:[],fly:[],drinkers:[],shards:[],kr:{x:KX,v:0,st:'home',t:0},land:0,streak:0,pk:[],lastKz:0,lastOrd:0,lastServe:-9,gx:[],lk:[],gone:[],seq:0,hide:new Map()};
 if(/szene=/.test(location.search))window.__Z=Z; /* für Tests */
 let pd=null,run=true,last=performance.now(),text='',textT=0;
 const say=(s,d=2.4)=>{text=s;textT=d};
 const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
 const ords=()=>api.orders()||[],kzAll=()=>api.state().kz.concat(Z.pk);
 /* Sprechblase über einem Punkt der Szene */
 function bubble(x,y,s,d=2.2,cls=''){const e=document.createElement('div');e.className='tk-sp '+cls;e.textContent=s;
  e.style.left=Math.max(14,Math.min(80,x/W*100))+'%';e.style.top=(y/H*100)+'%';lay.append(e);setTimeout(()=>e.remove(),d*1000)}
 const ob=[];/* Bestell-Blasen je Gast */
 const fresh=()=>{Z.L=0;Z.F=0;Z.spill=0;Z.idle=0;Z.phase='ready';Z.rate=.27+Math.random()*.1;Z.bub=[];Z.tilt=0;Z.cupOn=true};
 const tapBusy=()=>Z.gl.some(s=>s.st!=='drag'&&s.x<TAPX+7&&s.y<LANE);
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H,r.width/W]};
 function blocked(){const w=api.blocked();if(w)return w;if(api.stock().beer-Z.gl.length-Z.fly.filter(f=>f.zapf).length<1)return pick(SP.leerFass);return''}
 /* ---------- Eingabe ---------- */
 const down=e=>{e.preventDefault();cv.setPointerCapture?.(e.pointerId);const [x,y,sc]=pos(e);
  pd={x0:x,y0:y,x,y,vx:0,vy:0,t:performance.now(),moved:0,sc,what:null};
  const s=[...Z.gl].reverse().find(s=>Math.abs(x-(s.x+2))<6&&y>s.y-4&&y<s.y+GH+5);
  if(s){s.st='drag';s.ox=x-s.x;s.oy=y-s.y;pd.what=s;return}
  if(Z.kr.st==='home'&&Math.abs(x-KX)<17&&y>KY-26&&y<KY+6){Z.kr.st='drag';Z.kr.ox=x-Z.kr.x;pd.what='kranz';return}
  if(x>96&&y<56){const i=gastAt(x);if(i>=0){pd.what='gast';tapGast(i)}return}
  if(x<66){pd.what='hahn';press(true)}};
 const move=e=>{if(!pd)return;const [x,y]=pos(e),now=performance.now(),dt=Math.max(.008,(now-pd.t)/1000);
  /* Tempo aus den letzten 90 ms: so fühlt sich ein Schubs echt an */
  (pd.h||=[]).push([now,x]);while(pd.h.length>2&&now-pd.h[0][0]>90)pd.h.shift();pd.vx=(x-pd.h[0][1])/Math.max(.016,(now-pd.h[0][0])/1000);pd.x=x;pd.y=y;pd.t=now;
  const dx=x-pd.x0,dy=y-pd.y0;pd.moved=Math.max(pd.moved,Math.hypot(dx,dy));const w=pd.what;
  if(w&&w.st==='drag'){w.x=Math.max(44,Math.min(W-6,x-w.ox));w.y=Math.max(14,Math.min(LANE,y-w.oy));return}
  if(w==='kranz'){Z.kr.x=Math.max(KX-4,Math.min(W-14,x-Z.kr.ox));return}
  if(w==='hahn'&&Z.hold&&pd.moved>1.5){pd.drag=true;Z.target=Math.max(0,Math.min(1,dy/10));Z.manual=Math.max(0,Math.min(1,1-dx/16))}};
 const up=e=>{if(!pd)return;const p=pd;if(p.h&&performance.now()-p.h.at(-1)[0]>90)p.vx=0; /* Finger lag still */pd=null;const w=p.what;
  if(w&&w.st==='drag'){
   if(Math.abs(w.x+2-KX)<13&&p.vx<180)return inKranz(w);
   w.st='slide';w.vx=Math.max(-60,Math.min(400,p.vx));if(Math.abs(w.vx)<8)w.vx=0;return}
  if(w==='kranz'){if(Z.kr.x>KX+16||p.vx>90)return schieben();Z.kr.st='back';return}
  if(w==='hahn')press(false)};
 function press(on){
  if(on){if(tapBusy()){say('Eets die Stange vum Hahn nemme!');return}const why=blocked();if(why){say(why);Z.hold=false;return}
   if(Z.phase==='ready'||Z.phase==='settle'){Z.phase='pour';Z.hold=true;Z.hint=false;Z.target=0;Z.manual=1;api.sound('zapf');buzz(12)}}
  else Z.hold=false;
 }
 cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
 /* ---------- Zapfen ---------- */
 function score(){const b=Math.max(0,1-Math.abs(Z.L-EICH)/.3),f=Z.F<.03?.45:1-Math.min(1,Math.abs(Z.F-.13)/.16)*.55;let q=b*f;if(Z.spill)q*=.45;return Math.max(0,Math.min(1,q))}
 function finish(){
  if(Z.L<.25){say(pick(SP.nix));fresh();return}
  const q=score();
  say(Z.spill?pick(SP.ueber):q>=.85?pick(SP.perfekt):q>=.6?pick(SP.joot):Z.L<EICH-.1?pick(SP.winnig):Z.F<.05?pick(SP.nackig):Z.F>.3?pick(SP.schaum):pick(SP.joot));
  if(q>=.85){Z.streak++;if(Z.streak>=3)setTimeout(()=>say(pick(SP.serie(Z.streak)),2.6),1600);buzz([15,30,15]);api.sound('up')}else{Z.streak=0;api.sound(q>=.35?'tap':'fail')}
  Z.gl.push({x:TAPX,y:CUPY,L:Math.min(Z.L,1.02),F:Z.F,sp:Z.spill,q,st:'rest',vx:0});fresh();Z.cupOn=false;Z.drip=1;
 }
 function inKranz(s){
  if(kzAll().length+Z.fly.filter(f=>f.zapf).length>=KMAX){say(pick(SP.voll));s.st='slide';s.vx=60;return}
  const n=kzAll().length+Z.fly.filter(f=>f.zapf).length,d=slot(n);Z.gl.splice(Z.gl.indexOf(s),1);
  Z.fly.push({x0:s.x,y0:s.y,x1:d.x,y1:d.y-14,k:0,L:s.L,F:s.F,q:s.q,zapf:true,n})}
 /* ---------- Gäste ---------- */
 function gaeste(){const o=ords(),gs=[];
  for(let i=0;i<o.length;i++){Z.gx[i]??=W+8;Z.lk[i]??=(api.bid+Z.seq++*5)%6;Z.gx[i]+=(guestX(i)-Z.gx[i])*.12;if(!Z.hide.has(i))gs.push({x:Math.round(Z.gx[i]),look:Z.lk[i],d:o[i][0],s:o[i][1],i})}
  return gs}
 const gastAt=x=>{let b=-1,bd=7;ords().forEach((_,i)=>{const d=Math.abs((Z.gx[i]??guestX(i))-x);if(d<bd&&!Z.hide.has(i)){bd=d;b=i}});return b};
 function bedient(i,top,d){Z.hide.set(i,1.5);Z.lastServe=Z.t;const x=Z.gx[i]??guestX(i);Z.gone.push(i);Z.drinkers.push({x,look:Z.lk[i]??0,t:1.8});
  bubble(x,34,pick(d!=='beer'?SP.dankeSonst:top?SP.dankeTop:SP.danke));api.sound('prost')}
 function tapGast(i){const o=ords()[i];if(!o)return;const [d]=o,x=Z.gx[i]??guestX(i);
  if(d==='beer'){if(!api.state().kz.length){bubble(x,22,pick(SP.hallo));say(pick(SP.kuett));return}
   const q=api.state().kz[0],s=slot(api.state().kz.length-1);Z.fly.push({x0:s.x,y0:s.y-14,x1:x-2,y1:LANE,k:0,L:.8,F:.12,q,zapf:false});api.cmd({c:'serve',d,i});bedient(i,q>=.85,d);return}
  if(api.stock()[d]<1){say(pick(SP.alle(api.icon(d))));return}
  api.cmd({c:'serve',d,i});bedient(i,false,d)}
 /* Stange bleibt vor einem Gast stehen: will er Kölsch? */
 function abgeben(s){const i=gastAt(s.x+2);if(i<0)return false;const [d]=ords()[i];
  if(d!=='beer'){if(!s.nein){bubble(Z.gx[i],22,pick(SP.falsch(api.icon(d))));s.nein=1}return false}
  Z.gl.splice(Z.gl.indexOf(s),1);if(api.state().kz.length+Z.pk.length<KMAX)api.done(s.q);api.cmd({c:'serve',d:'beer',i});bedient(i,s.q>=.85,d);return true}
 function schieben(){const kz=kzAll(),o=ords(),w=o.filter(q=>q[0]==='beer').length;Z.kr.st='out';Z.kr.t=0;
  if(!kz.length){say(pick(SP.kranzLeer));Z.kr.st='back';return}
  if(!w){say(pick(SP.keinerWill));Z.kr.st='back';return}
  if(api.stock().beer<w-kz.length){say(`Noch ${w-kz.length} Kölsch zo winnig em Kranz – eets zappe!`);Z.kr.st='back';return}
  api.cmd({c:'kranz'});say(pick(SP.kranz)+(w>=3?` ${w} Kölsch op eimol!`:''),2.6);buzz([30,50,30]);api.sound('prost');
  o.forEach(([d],i)=>{if(d==='beer')setTimeout(()=>bedient(i,kz.reduce((a,q)=>a+q,0)/kz.length>=.85,d),200+i*120)})}
 /* ---------- Ablauf ---------- */
 function step(dt){
  Z.t+=dt;if(textT>0)textT-=dt;if(Z.land>0)Z.land-=dt;if(Z.drip>0)Z.drip-=dt*2;
  if(Z.hold&&pd&&!pd.drag&&(pd.dt=(pd.dt||0)+dt)>.35)Z.target=.65;
  const tg=Z.hold?Z.target:0;Z.open=Z.open<tg?Math.min(tg,Z.open+dt*5):Math.max(tg,Z.open-dt*9);
  const tt=Z.hold?Math.min(Z.manual,1-Z.L*.6):0;Z.tilt+=(tt-Z.tilt)*Math.min(1,dt*(Z.hold?8:2.5));
  if(Z.phase==='pour'||Z.phase==='settle'){
   const L0=Z.L,fl=Z.open*Z.rate*dt;Z.L+=fl*.78;Z.F+=fl*(.05+.45*(1-Z.tilt)*Z.open);
   const d=Math.min(Z.F,dt*.03);Z.F-=d;Z.L+=d*.4;
   if(L0<EICH&&Z.L>=EICH&&Z.hold)buzz(25);
   if(Z.L+Z.F>1.06){if(!Z.spill)buzz([60,40,60]);Z.spill=Math.min(1,Z.spill+dt*.8);Z.F=Math.max(0,1.06-Z.L);if(Z.L>1.02)Z.L=1.02}
   if(Z.open>.02&&Math.random()<Z.open*.6)Z.bub.push([Math.random()*5|0,0]);
   if(Z.open>.3&&(Z.vib=(Z.vib||0)-dt)<0){buzz(8);Z.vib=.12}
   if(!Z.hold&&Z.open<.01){Z.phase='settle';Z.idle+=dt;if(Z.idle>.7)finish()}else Z.idle=0;
  }
  for(const b of Z.bub)b[1]+=dt*14;Z.bub=Z.bub.filter(b=>b[1]<Z.L*GH-1);
  if(!Z.cupOn&&!tapBusy())Z.cupOn=true;
  /* Stangen auf der Theke rutschen */
  for(const s of [...Z.gl]){if(s.st==='drag')continue;
   if(s.y<LANE&&!(s.x<TAPX+7))s.y=Math.min(LANE,s.y+dt*90);
   if(s.st==='slide'){s.x+=s.vx*dt;const sp=Math.abs(s.vx);s.vx-=s.vx*Math.min(1,3*dt)+Math.sign(s.vx)*Math.min(sp,12*dt); /* Weg ≈ Tempo/3: fester schubsen = weiter */
    if(s.x<44){s.x=44;s.vx=0}
    if(s.x>W+1){Z.gl.splice(Z.gl.indexOf(s),1);say(pick(SP.klirr));api.sound('fail');buzz([80]);if(api.state().kz.length<KMAX)api.done(0);
     for(let k=0;k<10;k++)Z.shards.push({x:W-2-Math.random()*6,y:58+Math.random()*6,c:k%2?'#bcdce4':'#e8b42c',t:1.2});continue}
    if(sp<45&&s.x>96&&abgeben(s))continue;
    if(Math.abs(s.vx)<3){s.vx=0;s.st='rest';if(s.x>96)abgeben(s);else if(Math.abs(s.x+2-KX)<12)inKranz(s)}}}
  for(const f of Z.fly){f.k+=dt*2.4;if(f.k>=1&&!f.done){f.done=1;if(f.zapf){api.done(f.q);Z.pk.push(f.q);Z.land=.4;api.sound('tap');buzz(20);
    const n=kzAll().length;if(n>=KMAX){say(pick(SP.voll),2.8);api.sound('goal');buzz([40,40,40,40,80])}else if(Math.random()<.35)say(pick(SP.klack),1.2)}}}
  Z.fly=Z.fly.filter(f=>f.k<1);
  for(const d of Z.drinkers){d.t-=dt;if(d.t<.6)d.x+=dt*40}Z.drinkers=Z.drinkers.filter(d=>d.t>0&&d.x<W+8);
  for(const c of Z.shards){c.t-=dt;c.y=Math.min(78,c.y+dt*20)}Z.shards=Z.shards.filter(c=>c.t>0);
  for(const [i,v] of Z.hide){if(v-dt<=0)Z.hide.delete(i);else Z.hide.set(i,v-dt)}
  /* Kranz: rausgeschoben → kurz bei den Gästen → zurück */
  const k=Z.kr;if(k.st==='out'){k.x+=(126-k.x)*Math.min(1,dt*6);k.t+=dt;if(k.t>1.1)k.st='back'}
  if(k.st==='back'){k.x+=(KX-k.x)*Math.min(1,dt*7);if(Math.abs(k.x-KX)<.5){k.x=KX;k.st='home'}}
  /* Schnappschuss nachziehen: bestätigte Stangen aus pk streichen, Gäste kommen und gehen */
  const n=api.state().kz.length;if(n>Z.lastKz)Z.pk.splice(0,n-Z.lastKz);Z.lastKz=n;
  const o=ords();if(o.length!==Z.lastOrd){Z.hide.clear();
   /* gegangene Gäste aus der Reihe nehmen, die anderen rücken auf */
   if(o.length<Z.lastOrd){const g=[...new Set(Z.gone)].sort((a,b)=>b-a);for(let k=0;k<Z.lastOrd-o.length;k++){const j=g[k]??0;Z.gx.splice(j,1);Z.lk.splice(j,1)}}
   Z.gone=[];Z.gx.length=Math.min(Z.gx.length,o.length);Z.lk.length=Math.min(Z.lk.length,o.length);
   if(o.length>Z.lastOrd){const [d]=o[o.length-1];bubble(guestX(o.length-1),34,d==='beer'?pick(SP.hallo):pick(SP.halloSonst(api.icon(d))))}
   else if(Z.t-Z.lastServe>2&&(Z.prevO||[]).some(q=>q[1]<=2))bubble(guestX(0),22,pick(SP.jeiht));
   Z.lastOrd=o.length}
  Z.prevO=o;
 }
 function blasen(gs){
  while(ob.length<gs.length){const e=document.createElement('div');e.className='tk-ob';e.innerHTML='<b></b><i><em></em></i>';lay.append(e);ob.push(e)}
  ob.forEach((e,j)=>{const q=gs[j];if(!q){e.style.display='none';return}e.style.display='';e.style.left=(q.x/W*100)+'%';
   e.firstChild.textContent=api.icon(q.d);e.lastChild.firstChild.style.width=Math.max(0,Math.min(100,q.s/20*100))+'%';e.classList.toggle('hurry',q.s<=5)})}
 function frame(now){
  if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;step(dt);
  const gs=gaeste();malen(Z,kzAll(),gs);blasen(gs);
  const why=api.blocked(),n=kzAll().length;
  msg.textContent=textT>0?text:Z.gl.length?'Stange in dä Kranz ziehe – oder övver de Theke zum Gass schubse →':why||(Z.phase==='pour'||Z.phase==='settle'?(Z.hold?'Unten halde · noh rähts = Jlas jrad · am Eichstrich loslosse':'Avsetze losse … nochens drücke = nohzappe')
   :n>=KMAX?'Kranz voll! Kranz packe un noh rähts zu de Gäss schiebe':`Hebel met dem Finger runterträcke · Kranz ${n}/${KMAX}`);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 return{stop(){run=false;wrap.remove();msg.remove()},press};
}
