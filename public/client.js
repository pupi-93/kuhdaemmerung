/* Kuhdämmerung – Client: zeichnet, nimmt Eingaben an, schickt Befehle.
   Online rechnet nur der Server; der Client interpoliert zwischen Schnappschüssen
   (200 ms Puffer), damit es trotz Handynetz-Jitter flüssig läuft. */
import {W,H,SEASON,GRASS,FOREST,STONE,GOLD,WATER,CANAL,TRAP,AGES,SEAS,ICON,AGECOST,BUILD,UNIT,UK,BK,CROPS,OK,RES,
 inb,id,watered,can,newGame,tick,command,snapshot,flush} from './sim.js';

const T=32,DELAY=.2,PCOL=['#ffd34d','#4dd2ff'];
const $=i=>document.getElementById(i);
const token=localStorage.kd_token||(localStorage.kd_token=crypto.getRandomValues(new Uint32Array(4)).join('-'));
let name=localStorage.kd_name||'';
let net=null,me=0,lobby=null,S=null,snaps=[],TT=[],TB=[],relics=new Set(),rt=0,ping=0,mode=null,sel=[],R=null,overShown=false,camSet=false;

/* ---------- Netz ---------- */
class Online{
 constructor(code){this.code=code;this.retry=0;this.open()}
 open(){
  if(this.dead)return;
  const ws=this.ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws/${this.code}?t=${token}&n=${encodeURIComponent(name)}`);
  ws.onopen=()=>{this.retry=0;netMsg('')};
  ws.onmessage=e=>onMsg(JSON.parse(e.data));
  ws.onclose=e=>{
   if(ws!==this.ws||this.dead||this.sleep)return;
   if(e.code===4000){this.dead=1;return}
   netMsg('📡 Verbindung weg – verbinde neu …');
   setTimeout(()=>this.open(),Math.min(4000,400*2**this.retry++));
  };
 }
 send(o){if(this.ws&&this.ws.readyState===1)this.ws.send(JSON.stringify(o))}
 suspend(){this.sleep=1;this.ws&&this.ws.close()}
 resume(){if(!this.sleep)return;this.sleep=0;this.open()}
}
class Local{
 constructor(){
  this.G=newGame(1);this.acc=0;this.n=0;this.last=performance.now();
  onMsg({t:'hello',seat:0});onMsg({t:'lobby',seats:[{name:name||'Du',on:true}],started:true});onMsg(snapshot(this.G,true));
  this.iv=setInterval(()=>this.frame(),50);
 }
 frame(){
  const now=performance.now();this.acc+=Math.min(250,now-this.last);this.last=now;
  while(this.acc>=50){this.acc-=50;this.n++;tick(this.G);if(this.n%2===0){onMsg(snapshot(this.G,false));flush(this.G)}}
 }
 send(m){
  if(m.t==='cmd')command(this.G,0,m);
  if(m.t==='restart'){this.G=newGame(1);onMsg(snapshot(this.G,true))}
 }
 suspend(){if(!this.G.paused)command(this.G,0,{c:'pause'})}
 resume(){}
}
setInterval(()=>net instanceof Online&&net.send({t:'ping',c:performance.now()}),2000);
document.addEventListener('visibilitychange',()=>{if(!net)return;document.hidden?net.suspend():net.resume()});
const cmd=o=>net.send({t:'cmd',...o});

function onMsg(m){
 if(m.t==='pong'){ping=Math.round(performance.now()-m.c);return}
 if(m.t==='hello'){me=m.seat;return}
 if(m.t==='err'){showStart(m.m);net=null;return}
 if(m.t==='lobby'){lobby=m;if(!m.started)showLobby();return}
 if(m.t==='s')onSnap(m);
}
function onSnap(m){
 if(m.full){TT=m.tt.slice();TB=m.tb.slice();snaps=[];rt=m.ts-DELAY;sel=[];mode=null;overShown=false;hideOv()}
 else for(const [c,t,b] of m.tc){TT[c]=t;TB[c]=b}
 const units=new Map(),blds=new Map();
 for(const a of m.u)units.set(a[0],{id:a[0],p:a[1],k:UK[a[2]],x:a[3],y:a[4],hp:a[5],max:a[6],ok:OK[a[7]],z:a[1]<0});
 for(const [i,l] of m.dg){const u=units.get(i);if(u)u.dig=l}
 for(const a of m.b){const k=BK[a[2]];blds.set(a[0],{id:a[0],p:a[1],k,x:a[3],y:a[4],s:BUILD[k].s,hp:a[5],max:a[6],g:a[7],plant:a[8]===1?'wheat':'turnip',fert:a[9],crop:CROPS[a[10]],enemy:a[1]<0})}
 relics=new Set(m.rl);
 for(const [to,t] of m.ev)if(to<0||to===me)say(names(t));
 const s={ts:m.ts,n:m.n,wave:m.wave,next:m.next,over:m.over,paused:m.paused,hold:m.hold,pl:m.pl,units,blds,shots:m.sh};
 const last=snaps[snaps.length-1];
 if(last&&last.ts>=s.ts)snaps[snaps.length-1]=s;else snaps.push(s);
 if(snaps.length>30)snaps.shift();
 S=s;
 if(!camSet){const c=[...blds.values()].find(b=>b.k==='center'&&b.p===me);if(c){cam.x=(c.x+1)*T;cam.y=(c.y+1)*T;camSet=true}}
 if(m.full)lastUI='';
 if(S.over&&!overShown){overShown=true;showEnd(S.over===1)}
}
const names=t=>t.replace(/Spieler (\d)/g,(a,d)=>lobby&&lobby.seats[d-1]?lobby.seats[d-1].name:a);
function netMsg(s){$('net').textContent=s}

/* Interpolierter Sichtzustand */
function view(dt){
 if(!S)return null;
 const target=S.ts-DELAY;
 if(!S.paused&&!S.hold)rt+=dt;
 if(Math.abs(rt-target)>.6)rt=target;else rt+=(target-rt)*.04;
 let a=snaps[0],b=null;
 for(let i=snaps.length-1;i>=0;i--)if(snaps[i].ts<=rt){a=snaps[i];b=snaps[i+1]||null;break}
 const f=b&&b.ts>a.ts?Math.min(1,Math.max(0,(rt-a.ts)/(b.ts-a.ts))):1,base=b||a,units=[];
 for(const u of base.units.values()){
  const o=b&&a.units.get(u.id);
  units.push(o?{...u,x:o.x+(u.x-o.x)*f,y:o.y+(u.y-o.y)*f}:u);
 }
 return{units,blds:[...S.blds.values()],shots:base.shots};
}

/* ---------- Hilfen ---------- */
const P=()=>S.pl[me];
const ssn=()=>Math.floor((S?S.ts:0)/SEASON)%4;
const bAt=c=>TB[c]?S.blds.get(TB[c]):null;
const myUnits=()=>[...S.units.values()].filter(u=>u.p===me);
const popCap=()=>5+[...S.blds.values()].filter(b=>b.p===me&&b.k==='house').length*5;
const pop=()=>myUnits().length+P().q.length;
const costStr=c=>Object.entries(c).map(([k,v])=>v+ICON[k]).join(' ');
const selected=()=>sel.map(i=>S.units.get(i)||S.blds.get(i)).filter(Boolean);
const ageOf=p=>p>=0&&S.pl[p]?S.pl[p].age:0;
let msgT;
function say(s){const m=$('msg');m.textContent=s;clearTimeout(msgT);msgT=setTimeout(()=>m.textContent='',3500)}

/* ---------- Darstellung ---------- */
const cv=$('c'),ctx=cv.getContext('2d');
const cam={x:8*T,y:36*T,z:1};let vw=0,vh=0;
function resize(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;vw=r.width;vh=r.height;cv.width=vw*d;cv.height=vh*d}
addEventListener('resize',resize);
const circ=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()};
const rec=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
function txt(s,x,y,size){ctx.font=size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function bar(x,y,w,f,c){rec(x,y,w,3,'#0008');rec(x,y,w*Math.max(0,f),3,c)}
function draw(){
 const d=devicePixelRatio||1;
 ctx.setTransform(d,0,0,d,0,0);rec(0,0,vw,vh,'#111a14');
 if(!R)return;
 const s=ssn(),time=rt,sl=selected();
 cam.x=Math.max(0,Math.min(W*T,cam.x));cam.y=Math.max(0,Math.min(H*T,cam.y));
 ctx.translate(vw/2,vh/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
 const x0=Math.max(0,((cam.x-vw/2/cam.z)/T|0)-1),x1=Math.min(W,((cam.x+vw/2/cam.z)/T|0)+2);
 const y0=Math.max(0,((cam.y-vh/2/cam.z)/T|0)-1),y1=Math.min(H,((cam.y+vh/2/cam.z)/T|0)+2);
 const grass=['#4f7d3a','#5a8234','#77712f','#b9c9cf'][s];
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const c=id(x,y),t=TT[c],px=x*T,py=y*T;
  rec(px,py,T+1,T+1,y<8?'#a8bcc8':grass);
  if((x*7+y*13)%5===0)rec(px,py,T,T,'#0000000d');
  if(t===WATER||t===CANAL){rec(px,py,T+1,T+1,s===3?'#6fa3c4':'#2f6f9f');rec(px+6+Math.sin(time*2+y)*3,py+14,12,2,'#fff5')}
  if(t===FOREST){rec(px+14,py+20,4,9,'#5b3d24');circ(px+16,py+14,12,s===2?'#8a5a1f':'#24512c');circ(px+12,py+11,5,'#ffffff18')}
  if(t===STONE){circ(px+12,py+19,9,'#8d9294');circ(px+22,py+16,8,'#a9aeb0')}
  if(t===GOLD){circ(px+12,py+19,9,'#8a7b55');circ(px+22,py+16,8,'#e6bb3a');circ(px+14,py+14,4,'#ffe27a')}
  if(t===TRAP){circ(px+16,py+16,12,'#2a1b10');for(let i=0;i<3;i++)rec(px+9+i*6,py+13,2,9,'#c9b58a')}
  if(relics.has(c)&&!TB[c]){ctx.fillStyle='#ffe680';txt('✦',px+16,py+16,15+Math.sin(time*4+x)*3)}
 }
 const dg=sl[0]&&sl[0].dig;
 if(dg)for(const [x,y] of dg){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x*T+4,y*T+4,T-8,T-8)}
 for(const b of R.blds){
  const px=b.x*T,py=b.y*T,w=b.s*T,age=ageOf(b.p);
  if(b.k==='farm'){
   rec(px+1,py+1,w-2,w-2,watered(TT,b)?'#4a3220':'#6b4a2b');
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){rec(px+4+i*7,py+4+j*7,3,3,'#3d2a18');if(b.g>.15)circ(px+5.5+i*7,py+5.5+j*7,1+b.g*2.5,b.g>=1?(b.plant==='wheat'?'#f0cc4a':'#d879b0'):'#8fce5a')}
  }else if(b.k==='wall'){rec(px,py+4,w,w-6,['#7a5a38','#8d8a80','#8d8a80','#9a968c','#77736d'][age]);rec(px,py+4,w,4,'#ffffff44')}
  else if(b.k==='nest'){for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#d8f2ff':'#7fb9de';ctx.beginPath();ctx.moveTo(px+i*12,py+w);ctx.lineTo(px+i*12+12,py+8+(i%3)*14);ctx.lineTo(px+i*12+24,py+w);ctx.fill()}circ(px+w/2,py+w-24,11,'#0d2233');circ(px+w/2,py+w-24,4,'#6ff0ff')}
  else{
   const wallc=['#8a6a45','#b0824f','#9d9a90','#c9bda2','#a85844'][age],roof=['#c9a94f','#8c4a2f','#59616b','#8f2f2f','#2f3b55'][age];
   rec(px+3,py+w*.42,w-6,w*.55,b.k==='pasture'?'#7a9a4a':wallc);
   if(b.k!=='pasture'){ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(px,py+w*.46);ctx.lineTo(px+w/2,py+2);ctx.lineTo(px+w,py+w*.46);ctx.fill()}
   ctx.fillStyle='#fff';txt(BUILD[b.k].i,px+w/2,py+w*.7,w*.36);
  }
  if(b.p>=0&&S.n>1&&b.k!=='wall'&&b.k!=='farm'){rec(px+2,py+2,2,10,'#3a2a1a');rec(px+4,py+2,7,5,PCOL[b.p])}
  if(sl.includes(b)){ctx.strokeStyle='#ffe066';ctx.lineWidth=2;ctx.strokeRect(px,py,w,w)}
  if(b.hp<b.max)bar(px+2,py-3,w-4,b.hp/b.max,b.enemy?'#f55':'#7e5');
 }
 for(const u of R.units){
  const x=u.x*T,y=u.y*T;
  if(sel.includes(u.id)){ctx.strokeStyle='#ffe066';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.stroke()}
  if(!u.z&&S.n>1){ctx.fillStyle=PCOL[u.p]+'88';ctx.beginPath();ctx.ellipse(x,y+9,9,3.5,0,0,7);ctx.fill()}
  if(u.k==='cow'||u.k==='rcow'){
   rec(x-11,y-5,22,12,'#b9d3c4');rec(x-7,y-4,7,6,'#3d4a48');rec(x+3,y,5,5,'#3d4a48');rec(x-9,y+7,3,5,'#6d8478');rec(x+6,y+7,3,5,'#6d8478');
   rec(x+9,y-8,9,9,'#cfe5d8');rec(x+9,y-12,2,4,'#eee');rec(x+16,y-12,2,4,'#eee');rec(x+12,y-6,2,2,'#3ff');
   if(u.k==='rcow'){rec(x-4,y-15,7,10,'#4b6660');circ(x,y-18,5,'#9fd0b8');rec(x+1,y-19,2,2,'#3ff');rec(x+5,y-24,2,18,'#cfefff')}
  }else if(u.z){rec(x-5,y-3,10,12,'#4b6660');circ(x,y-7,6,'#9fd0b8');rec(x-3,y-8,2,2,'#3ff');rec(x+1,y-8,2,2,'#3ff')}
  else if(u.k==='siege'){rec(x-11,y-2,22,8,'#7a5230');circ(x-7,y+8,4,'#333');circ(x+7,y+8,4,'#333');ageOf(u.p)>=4?rec(x-2,y-8,16,6,'#222'):rec(x-2,y-13,4,14,'#a87b47')}
  else{
   if(u.k==='rider'){rec(x-10,y+1,20,9,'#8b5a32');rec(x+7,y-5,6,8,'#8b5a32')}
   rec(x-5,y-4,10,12,{vil:'#d9a441',club:'#b5432f',bow:'#3f8a4a',rider:'#3a5fb0'}[u.k]);circ(x,y-8,5,'#f0c9a0');
   if(u.k==='club')rec(x+6,y-10,4,13,'#c9a06a');
   if(u.k==='bow'){ctx.strokeStyle='#e8d5a8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+4,y,8,-1.3,1.3);ctx.stroke()}
   if(u.k==='vil'){rec(x+6,y-7,2,13,'#8a6a45');rec(x+4,y+5,6,5,u.ok==='dig'?'#cfd6da':'#999')}
  }
  if(u.hp<u.max)bar(x-10,y-(u.k==='rcow'?28:16),20,u.hp/u.max,u.z?'#f55':'#7e5');
 }
 ctx.strokeStyle='#fff3b0';ctx.lineWidth=2;
 for(const [ax,ay,bx,by] of R.shots){ctx.beginPath();ctx.moveTo(ax*T,ay*T);ctx.lineTo(bx*T,by*T);ctx.stroke()}
}

/* ---------- Oberfläche ---------- */
let lastUI='';
function ui(){
 if(!S)return;
 const pl=P(),r=pl.res,partner=lobby&&S.n>1?lobby.seats[1-me]:null;
 $('top').innerHTML=['food','wood','stone','gold','relic'].map(k=>`<span>${ICON[k]} ${r[k]}</span>`).join('')+`<span>👥 ${pop()}/${popCap()}</span>`+
  `<small>${AGES[pl.age]} · ${SEAS[ssn()]} · Welle in ${S.next}s${partner?` · 🤝 ${partner.name} ${AGES[S.pl[1-me].age]}${S.pl[1-me].out?' 💀':''}`:''}${net instanceof Online?` · 📶 ${ping} ms`:''}</small>`;
 netMsg(S.hold?'⏳ Warte auf Mitspieler – Spiel angehalten':S.paused?'⏸️ Pausiert':$('net').textContent.startsWith('📡')?$('net').textContent:'');
 const B=[];let info='';
 const add=(label,sub,fn,off,on)=>B.push({label,sub,fn,off,on});
 const sl=selected();sel=sl.map(e=>e.id);const s=sl[0];
 if(mode){
  info=mode==='dig'?'Schaufel: Felder antippen (mehrere möglich).':`${BUILD[mode].n}: freien Platz antippen.`;
  add('✓ Fertig','',()=>mode=null);
 }else if(s&&!s.s){
  info=sl.length>1?`${sl.length} Einheiten · Ziel antippen`:`${UNIT[s.k].n} · ❤️ ${s.hp} · Ziel antippen`;
  if(sl.every(u=>u.k==='vil')&&!pl.out){
   add('⛏️ Schaufel','Grube/Graben/Relikt',()=>mode='dig');
   for(const [k,d] of Object.entries(BUILD))if(d.age<=pl.age)add(`${d.i} ${d.n}`,`${costStr(d.cost)}${d.d?' · '+d.d:''}`,()=>mode=k,!can(r,d.cost));
  }
  add('✕ Abwählen','',()=>sel=[]);
 }else if(s){
  info=`${BUILD[s.k].n} · ❤️ ${s.hp}`;
  if(s.k==='farm'){
   info=`Acker · Boden ${Math.round(s.fert*100)}% · ${s.g?(s.plant==='wheat'?'Weizen':'Rüben')+' '+Math.round(s.g*100)+'%':'brach'}${watered(TT,s)?' · 💧':''}`;
   for(const [k,n,sub] of [['auto','Fruchtwechsel','automatisch'],['wheat','Weizen','viel, kein Winter'],['turnip','Rüben','weniger, winterfest']])add(n,sub,()=>cmd({c:'crop',b:s.id,v:k}),k==='turnip'&&pl.age<1,s.crop===k);
  }
  for(const [k,d] of Object.entries(UNIT))if(!d.z&&d.at===s.k&&d.age<=pl.age){
   const n=k==='siege'&&pl.age>=4?'Kanone':d.n;
   add('+ '+n,costStr(d.cost),()=>cmd({c:'train',b:s.id,k}),!can(r,d.cost)||pop()>=popCap());
  }
  if(pl.q.length)info+=` · in Ausbildung: ${pl.q.length}`;
  if(s.k==='center'&&pl.age<4){const c=AGECOST[pl.age];add('⏫ '+AGES[pl.age+1],costStr(c),()=>cmd({c:'age'}),!can(r,c))}
  if(s.k==='market')for(const k of ['wood','food','stone']){
   const p=Math.round(30*pl.price[k]);
   add(`${ICON[k]} verkaufen`,`50 → ${p}🪙`,()=>cmd({c:'trade',k,buy:0}),r[k]<50);
   add(`${ICON[k]} kaufen`,`50 ← ${p*2}🪙`,()=>cmd({c:'trade',k,buy:1}),r.gold<p*2);
  }
  add('✕ Abwählen','',()=>sel=[]);
 }else{
  const vils=myUnits().filter(u=>u.k==='vil'),idle=vils.filter(u=>!u.ok);
  info=pl.out?'Dein Zentrum ist gefallen – hilf mit deinen übrigen Truppen!':pl.age?'Tippe Einheiten oder Gebäude an.':'Tipp: Grab am glitzernden ✦ neben dem Dorf ein Relikt aus.';
  add('😴 Freie Arbeiter',idle.length+' frei',()=>pick((idle.length?idle:vils.slice(-1)).slice(0,1)));
  add('⚔️ Armee',myUnits().filter(u=>u.k!=='vil').length+' Kämpfer',()=>{sel=myUnits().filter(u=>u.k!=='vil').map(u=>u.id)});
  add('🏛️ Zentrum','',()=>pick([...S.blds.values()].filter(b=>b.k==='center'&&b.p===me)));
  add(S.paused?'▶️ Weiter':'⏸️ Pause','',()=>cmd({c:'pause'}));
 }
 const key=info+B.map(b=>b.label+b.sub+!!b.off+!!b.on).join('|');
 if(key===lastUI)return;lastUI=key;
 $('info').textContent=info;const box=$('btns');box.textContent='';
 for(const b of B){const e=document.createElement('button');e.innerHTML=b.label+(b.sub?`<small>${b.sub}</small>`:'');e.disabled=!!b.off;if(b.on)e.className='on';e.onclick=()=>{b.fn();lastUI='';ui()};box.appendChild(e)}
}
function pick(l){sel=l.filter(Boolean).map(e=>e.id);const s=l[0];if(s){cam.x=(s.x+(s.s||0)/2)*T;cam.y=(s.y+(s.s||0)/2)*T}}
function nearestUnit(x,y,max){let r=null,bd=max;for(const u of R.units){const d=Math.hypot(u.x-x,u.y-y);if(d<bd){bd=d;r=u}}return r}
function tap(wx,wy){
 if(!S||!R)return;
 const fx=wx/T,fy=wy/T,x=fx|0,y=fy|0;if(!inb(x,y))return;
 const c=id(x,y),b=bAt(c);
 if(mode==='dig'){cmd({c:'dig',ids:sel,x:fx,y:fy});return}
 if(mode){cmd({c:'build',k:mode,x:fx,y:fy,ids:sel});if(mode!=='wall')mode=null;return}
 const u=nearestUnit(fx,fy,.8),mine=selected().filter(e=>!e.s);
 if(u&&!u.z){
  if(u.p===me)sel=sel.includes(u.id)?[]:[u.id];
  else say(`🤝 ${UNIT[u.k].n} von ${lobby.seats[u.p]?lobby.seats[u.p].name:'Mitspieler'}`);
  return;
 }
 if(mine.length){
  const enemy=u||(b&&b.enemy);
  if(!enemy&&b&&b.p===me&&!RES[TT[c]]&&!(b.k==='farm'&&mine.some(m=>m.k==='vil'))){sel=[b.id];return}
  cmd({c:'act',ids:mine.map(m=>m.id),x:fx,y:fy});
  if(!enemy&&mine.every(m=>m.k==='vil'))sel=[];
  return;
 }
 if(b&&b.p===me)sel=[b.id];
 else{sel=[];if(b&&b.enemy)say('Das Frostnest. Wähle deine Armee und tippe darauf.');else if(b)say(`🤝 ${BUILD[b.k].n} von ${lobby.seats[b.p]?lobby.seats[b.p].name:'Mitspieler'}`)}
}
const ptr=new Map();let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.offsetX,e.offsetY]);if(ptr.size===1)moved=0;else moved=99;pinch=0});
cv.addEventListener('pointermove',e=>{
 const p=ptr.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];ptr.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(ptr.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>8){cam.x-=dx/cam.z;cam.y-=dy/cam.z}}
 else{const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.z=Math.max(.45,Math.min(2,cam.z*d/pinch));pinch=d}
});
cv.addEventListener('pointerup',e=>{if(ptr.size===1&&moved<=8){tap((e.offsetX-vw/2)/cam.z+cam.x,(e.offsetY-vh/2)/cam.z+cam.y);lastUI='';ui()}ptr.delete(e.pointerId)});
cv.addEventListener('pointercancel',e=>ptr.delete(e.pointerId));

/* ---------- Menüs ---------- */
const ov=$('ov'),hideOv=()=>ov.style.display='none';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function showStart(err){
 ov.style.display='flex';
 ov.innerHTML=`<div>
 <h1>🐄 Kuhdämmerung</h1>
 <p>Der Frost kommt aus dem Norden. Mit ihm: Zombies, Zombiekühe und Zombies, die auf Zombiekühen reiten.</p>
 <p><b>Zu zweit:</b> Jeder baut sein eigenes Dorf links und rechts vom Fluss. Gemeinsam zerstört ihr das Frostnest.</p>
 ${err?`<p class="err">${esc(err)}</p>`:''}
 <input id="name" maxlength="16" placeholder="Dein Name" value="${esc(name)}">
 <button id="host">🌐 Online-Spiel erstellen</button>
 <div class="row"><input id="code" maxlength="8" placeholder="CODE" autocapitalize="characters" value="${esc(new URLSearchParams(location.search).get('r')||'')}"><button id="join" class="alt">Beitreten</button></div>
 <button id="solo" class="alt">🧍 Allein spielen</button>
 <details><summary>Spielregeln</summary>
 <p><b>Ziel:</b> Bring dein Dorf bis in die Pulverzeit und zerstöre das Frostnest.</p>
 <p><b>Schaufel</b> (Dorfbewohner antippen): neben Wasser → Bewässerung 💧, auf Glitzern → Relikt 🏺 (nötig fürs nächste Zeitalter), sonst → Fallgrube 🕳️</p>
 <p><b>Steuerung:</b> Antippen wählt und befiehlt. Ziehen verschiebt, zwei Finger zoomen.</p>
 <p><b>Online:</b> Verliert jemand die Verbindung oder wechselt die App, hält das Spiel für beide an.</p>
 </details></div>`;
 const nm=()=>{name=$('name').value.trim().slice(0,16);localStorage.kd_name=name};
 $('host').onclick=async()=>{nm();const r=await fetch('/api/new').then(r=>r.json()).catch(()=>null);if(!r)return showStart('Server nicht erreichbar.');connect(r.code)};
 $('join').onclick=()=>{nm();const c=$('code').value.trim().toUpperCase();if(/^[A-Z0-9]{4,8}$/.test(c))connect(c);else showStart('Bitte den Code deines Mitspielers eingeben.')};
 $('solo').onclick=()=>{nm();hideOv();resize();net=new Local()};
}
function connect(code){
 history.replaceState(null,'',`?r=${code}`);
 net=new Online(code);
 ov.innerHTML=`<div><h1>🐄 Verbinde …</h1></div>`;
}
function showLobby(){
 if(!(net instanceof Online))return;
 const code=net.code,link=`${location.origin}/?r=${code}`,full=lobby.seats.length>=2&&lobby.seats.every(s=>s.on);
 ov.style.display='flex';
 ov.innerHTML=`<div><h1>🐄 Raum</h1><p>Schick deinem Kumpel den Code oder Link:</p>
 <div class="code">${code}</div>
 <button id="share" class="alt">🔗 Link teilen</button>
 <ul>${lobby.seats.map((s,i)=>`<li>${s.on?'🟢':'⚪'} ${esc(s.name)}${i===me?' (du)':''}</li>`).join('')}${lobby.seats.length<2?'<li>⏳ wartet auf Mitspieler …</li>':''}</ul>
 <button id="start" ${full?'':'disabled'}>▶️ Spiel starten</button>
 <button id="back" class="alt">Zurück</button></div>`;
 $('share').onclick=()=>navigator.share?navigator.share({title:'Kuhdämmerung',text:`Spiel mit mir Kuhdämmerung! Code ${code}`,url:link}).catch(()=>{}):navigator.clipboard.writeText(link).then(()=>say('Link kopiert'));
 $('start').onclick=()=>net.send({t:'start'});
 $('back').onclick=()=>{net.dead=1;net.ws.close();net=null;history.replaceState(null,'','/');showStart()};
}
function showEnd(win){
 ov.style.display='flex';
 ov.innerHTML=`<div><h1>${win?'🏆 Sieg!':'💀 Überrannt'}</h1><p>${win?'Das Frostnest ist geschmolzen.':'Alle Dorfzentren sind gefallen.'}</p><p>Welle ${S.wave} · ${AGES[P().age]}</p><button id="again">Nochmal spielen</button></div>`;
 $('again').onclick=()=>net.send({t:'restart'});
}

/* ---------- Hauptschleife ---------- */
let last=0,uiT=0;
function loop(t){
 const dt=Math.min(.1,(t-last)/1000||0);last=t;
 R=view(dt);draw();
 if((uiT+=dt)>.25||!lastUI){uiT=0;ui()}
 requestAnimationFrame(loop);
}
resize();
const r0=new URLSearchParams(location.search).get('r');
if(r0&&/^[A-Z0-9]{4,8}$/.test(r0)&&name){connect(r0)}else showStart();
requestAnimationFrame(loop);
