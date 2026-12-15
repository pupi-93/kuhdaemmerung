/* Kuhdämmerung – Client: zeichnet, nimmt Eingaben an, schickt Befehle.
   Online rechnet nur der Server; der Client interpoliert zwischen Schnappschüssen
   (200 ms Puffer), damit es trotz Handynetz-Jitter flüssig läuft. */
import {W,H,SEASON,SNOW,AGES,SEAS,ICON,AGECOST,BUILD,UNIT,TECH,UK,BK,TK,CROPS,OK,RES,GRASS,FOREST,STONE,GOLD,WATER,
 inb,id,watered,can,buildLock,techLock,hasB,done,buildTime,prices,newGame,tick,command,snapshot,flush,computeVis,decSeen} from './sim.js';
import * as ISO from './render.js';
import * as PIX from './render_pixel.js';
/* Zwei Grafikstile, umschaltbar im Grafik-Menü: Iso (drehbar, neigbar) und Pixel-Art (feste Kamera) */
const VIEW=ISO.VIEW,RN=()=>GFX.style==='pixel'?PIX:ISO;
const bounds=()=>RN().bounds(),iso=(...a)=>RN().iso(...a),toWorld=(...a)=>RN().toWorld(...a),render=(...a)=>RN().render(...a),
 buildingAt=(...a)=>RN().buildingAt(...a),fxAt=(...a)=>RN().fxAt(...a),
 groundDirty=c=>{ISO.groundDirty(c);PIX.groundDirty()},fxStep=dt=>{ISO.fxStep(dt);PIX.fxStep(dt)};
import {GFX,GFX_DEF,saveGfx} from './gfx.js';
VIEW.k=GFX.tilt;

const DELAY=.2;
const $=i=>document.getElementById(i);
const token=localStorage.kd_token||(localStorage.kd_token=crypto.getRandomValues(new Uint32Array(4)).join('-'));
let name=localStorage.kd_name||'';
let net=null,me=0,lobby=null,S=null,snaps=[],TT=[],TB=[],relics=new Set(),rt=0,ping=0,mode=null,sel=[],R=null,overShown=false,camSet=false;
let boxMode=false,bs=null,rect=null,sub=''; /* sub: Untermenü der Leiste ('build') */ /* Rahmenauswahl: Modus an/aus, Startpunkt und aktuelles Rechteck (Bildschirm-px) */
/* Nebel: SEEN = erkundet (vom Server), VISM = gerade sichtbar; LOOT = Vorratskisten; AN = Animationszustand je Einheit */
let SEEN=new Uint8Array(W*H),VISM=new Uint8Array(W*H),LOOT={},AN=new Map(),BORN=new Map(),prevU=null,prevB=null;
/* WORK: Gebäude mit Ausbildung oder Forschung; BT: Zeitgeber für Rauch/Funken je Gebäude */
let WORK=new Set(),BT=new Map();
const PROD=['lumber','mine','smithy','workshop','academy'];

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
 if(m.full){groundDirty();TT=m.tt.slice();TB=m.tb.slice();snaps=[];rt=m.ts-DELAY;sel=[];mode=null;overShown=false;hideOv();AN.clear();BORN.clear();prevU=null;prevB=null}
 else for(const [c,t,b] of m.tc){if(TT[c]!==t)groundDirty(c);TT[c]=t;TB[c]=b}
 const units=new Map(),blds=new Map();
 for(const a of m.u)units.set(a[0],{id:a[0],p:a[1],k:UK[a[2]],x:a[3],y:a[4],hp:a[5],max:a[6],ok:OK[a[7]],z:a[1]<0});
 for(const [i,l] of m.dg){const u=units.get(i);if(u)u.dig=l}
 for(const a of m.b){const k=BK[a[2]];blds.set(a[0],{id:a[0],p:a[1],k,x:a[3],y:a[4],s:BUILD[k].s,hp:a[5],max:a[6],g:a[7],plant:a[8]===1?'wheat':'turnip',fert:a[9],crop:CROPS[a[10]],rs:a[11]>=0?TK[a[11]]:null,rt:a[12],bp:a[13]??1,enemy:a[1]<0})}
 relics=new Set(m.rl);
 if(m.sn)SEEN=decSeen(m.sn);
 LOOT={};for(const c of m.lt||[])LOOT[c]=1;
 WORK=new Set();for(const p of m.pl)for(const q of p.q)WORK.add(q[1]);for(const b of blds.values())if(b.rs)WORK.add(b.id);
 VISM=computeVis([...units.values()],[...blds.values()],m.pl.map(p=>p.age));
 for(let c=0;c<W*H;c++)if(VISM[c])SEEN[c]=1;
 /* Effekte aus Veränderungen zwischen zwei Schnappschüssen */
 if(prevU){
  for(const [i,u] of units){const o=prevU.get(i);
   if(!o){const a=AN.get(i)||{};a.born=rt;AN.set(i,a)}
   else if(u.hp<o.hp-.01){const a=AN.get(i)||{};a.hitT=rt;AN.set(i,a);fxAt(u.x,u.y,8,5,{c:'#ffb0a0',s:.8,up:.6,l:.35,r:2})}
  }
  for(const [i,o] of prevU)if(!units.has(i))fxAt(o.x,o.y,6,10,{c:o.z?'#8fe0b0':'#e8d8b8',s:1,up:1,g:3,l:.6,r:2.5});
  for(const [i,b] of blds){const o=prevB.get(i);
   if(!o)BORN.set(i,rt);
   else if(b.hp<o.hp-1)fxAt(b.x+b.s/2,b.y+b.s/2,20,3,{c:'#ffd27a',s:.7,up:.5,l:.3,r:1.8})}
  for(const [i,o] of prevB)if(!blds.has(i))fxAt(o.x+o.s/2,o.y+o.s/2,6,14,{c:'#8a6a45',s:1.4,up:1.2,g:4,l:.8,r:2.5});
 }
 prevU=units;prevB=blds;
 for(const [to,t] of m.ev)if(to<0||to===me)say(names(t));
 const s={ts:m.ts,n:m.n,wave:m.wave,next:m.next,over:m.over,paused:m.paused,hold:m.hold,pl:m.pl,units,blds,shots:m.sh};
 const last=snaps[snaps.length-1];
 if(last&&last.ts>=s.ts)snaps[snaps.length-1]=s;else snaps.push(s);
 if(snaps.length>30)snaps.shift();
 S=s;
 if(!camSet){const c=[...blds.values()].find(b=>b.k==='center'&&b.p===me);if(c){focus(c.x+1,c.y+1);camSet=true}}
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
  if(o){const d=iso(u.x,u.y)[0]-iso(o.x,o.y)[0];if(Math.abs(d)>.01)face.set(u.id,d<0?-1:1)}
  const iu=o?{...u,x:o.x+(u.x-o.x)*f,y:o.y+(u.y-o.y)*f}:u;
  const an=AN.get(u.id)||{};
  an.mv=!!o&&Math.hypot(u.x-o.x,u.y-o.y)>.001;
  an.act=actOf(u,an.mv);
  /* Träger: Sack auf dem Rücken, wenn Arbeiter laufen und zuletzt gesammelt oder geerntet haben */
  an.sack=u.k==='vil'&&an.mv&&(u.ok==='gather'||u.ok==='farm')?(u.ok==='farm'?'#e8c84a':({[FOREST]:'#a0703a',[STONE]:'#9aa0a4',[GOLD]:'#e6bb3a'})[nearRes(u)]||'#a0703a'):null;
  if(an.act==='chop'||an.act==='mine'||an.act==='dig'||an.act==='farm'){
   an.nt=(an.nt||0)-dt;
   if(an.nt<=0){
    an.nt=an.act==='farm'?.55:.45;
    if(an.act==='farm')fxAt(u.x,u.y,4,3,{c:'#8fce5a',s:.5,up:.7,g:2,l:.6,r:1.8});
    else fxAt(u.x,u.y,6,4,{c:an.act==='chop'?'#c08a4a':an.act==='dig'?'#7a5a38':'#c8cdd0',s:.8,up:.9,g:3,l:.5,r:2});
   }
  }
  AN.set(u.id,an);units.push(iu);
 }
 for(const k of [...AN.keys()])if(!base.units.has(k))AN.delete(k);
 /* Gebäude: Bau-Staub, Rauch bei Betrieb, Funken bei Ausbildung und Forschung */
 for(const b of S.blds.values()){
  if(b.enemy)continue;
  let t=(BT.get(b.id)||0)-dt;
  const bt=BORN.get(b.id),dust=bt!==undefined&&rt-bt<1.2,busy=WORK.has(b.id),prod=PROD.includes(b.k);
  if(t<=0){
   const cx=b.x+b.s/2,cy=b.y+b.s/2;
   if(dust)fxAt(cx,cy,4,6,{c:'#d8c49a',s:1.2,up:1,g:4,l:.6,r:2}),t=.15;
   else if(b.rs)fxAt(cx,cy,30,3,{c:'#ffe680',s:.8,up:1.2,g:3,l:.6,r:1.6}),t=.35;
   else if(busy)fxAt(cx,cy,30,2,{c:'#c9ced2',s:.4,up:.5,g:-.5,l:1.3,r:3}),t=.5;
   else if(prod)fxAt(cx,cy,30,1,{c:'#9a9a9a',s:.3,up:.4,g:-.6,l:1.4,r:2.6}),t=.9;
   else t=2;
  }
  BT.set(b.id,t);
 }
 for(const k of [...BT.keys()])if(!S.blds.has(k))BT.delete(k);
 return{units,blds:[...S.blds.values()],shots:base.shots};
}

/* Nächste Ressource neben dem Arbeiter (für die Farbe des Sacks) */
function nearRes(u){let r=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=(u.x|0)+i,y=(u.y|0)+j;if(inb(x,y)){const t=TT[id(x,y)];if(t===FOREST||t===STONE||t===GOLD)r=t}}return r}
/* Was tut eine Einheit gerade (nur für Animationen) */
function actOf(u,mv){
 if(u.z)return mv?null:'bite';
 if(u.k==='vil'){
  if(mv)return null;
  if(u.ok==='gather'){const r=nearRes(u);return r===FOREST?'chop':r?'mine':null}
  if(u.ok==='dig')return'dig';
  if(u.ok==='build')return'chop';
  if(u.ok==='farm')return'farm';
  return null;
 }
 if(u.ok==='attack'&&!mv)return UNIT[u.k].range>2?'shoot':'melee';
 return null;
}
/* ---------- Hilfen ---------- */
const P=()=>S.pl[me];
const ssn=()=>Math.floor((S?S.ts:0)/SEASON)%4;
const bAt=c=>TB[c]?S.blds.get(TB[c]):null;
const myUnits=()=>[...S.units.values()].filter(u=>u.p===me);
const popCap=()=>5+[...S.blds.values()].filter(b=>b.p===me&&b.k==='house'&&done(b)).length*5;
const pop=()=>myUnits().length+P().q.length;
const costStr=c=>Object.entries(c).map(([k,v])=>v+ICON[k]).join(' ');
const selected=()=>sel.map(i=>S.units.get(i)||S.blds.get(i)).filter(Boolean);
const blist=()=>[...S.blds.values()];
let msgT;
function say(s){const m=$('msg');m.textContent=s;clearTimeout(msgT);msgT=setTimeout(()=>m.textContent='',3500)}

/* ---------- Darstellung ---------- */
const cv=$('c'),ctx=cv.getContext('2d');
const cam={x:0,y:0,z:GFX.zoom};let vw=0,vh=0;
/* Bau-Vorschau: Gebäude-Feld unter dem Finger (nach Halten), Zustand: Bauart, Feldkoordinaten */
let gh=null,holdT=0,lastZoom=0;
const ghostAt=(px,py,k)=>{const [wx,wy]=toWorld((px-vw/2)/cam.z+cam.x,(py-vh/2)/cam.z+cam.y),s=BUILD[k].s;return{k,x:Math.round(wx-s/2),y:Math.round(wy-s/2)}};
/* Grund, warum hier nicht gebaut werden kann – leer = erlaubt (spiegelt die Prüfung im Server) */
function placeErr(k,x,y){
 const d=BUILD[k],pl=P(),s=d.s;
 const lock=buildLock(pl,blist(),me,k);if(lock)return`${d.n}: ${lock}`;
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){
  const X=x+i,Y=y+j;if(!inb(X,Y))return'Kein Platz hier.';
  const c=id(X,Y);if(!SEEN[c]||TT[c]!==GRASS||TB[c]||Y<SNOW)return'Kein Platz hier.';
  if(k!=='farm'&&R&&R.units.some(u=>(u.x|0)===X&&(u.y|0)===Y))return'Kein Platz hier.';
 }
 if(!can(pl.res,d.cost))return'Nicht genug Rohstoffe.';
 return'';
}
const face=new Map(); /* Blickrichtung je Einheit: -1 links, 1 rechts */
function resize(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;vw=r.width;vh=r.height;cv.width=vw*d;cv.height=vh*d}
addEventListener('resize',resize);
/* Leiste wächst mit ihrem Inhalt: Spielfläche passt sich dann an */
new ResizeObserver(resize).observe($('wrap'));
function focus(x,y){[cam.x,cam.y]=iso(x,y)}
/* Ansicht ändern, ohne dass der Punkt in der Bildmitte wegspringt: Kartenpunkt wird festgehalten */
function setView(a,k){const [wx,wy]=toWorld(cam.x,cam.y);VIEW.a=a;VIEW.k=k;focus(wx,wy)}
/* Knöpfe drehen in 45°-Schritten; Zwei-Finger-Drehen ist frei */
const STEP=Math.PI/4;
function turn(n){setView(VIEW.a+n*STEP,VIEW.k)}
function draw(){
 const B=bounds();cam.x=Math.max(B[0],Math.min(B[1],cam.x));cam.y=Math.max(B[2],Math.min(B[3],cam.y));
 const dpr=devicePixelRatio||1,pix=GFX.style==='pixel';
 cv.classList.toggle('pixel',pix);
 /* Pixel-Art: Zoom rastet auf ganze Geräte-Pixel ein, damit die Grafik scharf bleibt */
 if(pix&&!ptr.size&&performance.now()-lastZoom>220){const tz=PIX.snapZoom(cam.z,dpr);cam.z+=(tz-cam.z)*.3;if(Math.abs(tz-cam.z)<.002)cam.z=tz}
 const ghost=gh&&mode&&mode!=='dig'?{...gh,ok:!placeErr(gh.k,gh.x,gh.y)}:null;
 render(ctx,{vw,vh,cam,TT,TB,relics,R,S,me,time:rt,sel,mode,face,season:ssn(),dpr,SEEN,VIS:VISM,LOOT,AN,BORN,ghost});
 /* Der Pixel-Renderer kennt keine Bau-Vorschau: Fläche hier darüberlegen */
 if(pix&&ghost){
  const s=BUILD[ghost.k].s,col=ghost.ok?'#7dff8a':'#ff5a4a';
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate(vw/2,vh/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
  ctx.beginPath();[[0,0],[s,0],[s,s],[0,s]].forEach(([a,c],i)=>{const q=iso(ghost.x+a,ghost.y+c);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();
  ctx.globalAlpha=.4;ctx.fillStyle=col;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=col;ctx.lineWidth=2.5/cam.z;ctx.stroke();
 }
 if(rect){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='rgba(120,200,255,.15)';ctx.strokeStyle='#7ec8ff';ctx.lineWidth=2;
  const x=Math.min(rect.x0,rect.x1),y=Math.min(rect.y0,rect.y1),w=Math.abs(rect.x1-rect.x0),h=Math.abs(rect.y1-rect.y0);ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h)}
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
  info=mode==='dig'?'Schaufel: Felder antippen (mehrere möglich).':gh?(placeErr(gh.k,gh.x,gh.y)||`✓ ${BUILD[mode].n} hier loslassen`):`${BUILD[mode].n}: antippen oder gedrückt halten und verschieben.`;
  add('✓ Fertig','',()=>mode=null);
 }else if(s&&!s.s){
  /* Einheiten gewählt: oben die Auswahl-Knöpfe, Bauen als eigenes Untermenü (Leiste bleibt kurz) */
  const vils=sl.every(u=>u.k==='vil'),idleAll=myUnits().filter(u=>u.k==='vil'&&!u.ok),visV=visMine().filter(u=>u.k==='vil');
  if(!vils)sub='';
  const what=sl.length>1?`${sl.length} ${vils?'Dorfbewohner':'Einheiten'}`:`${UNIT[s.k].n} · ❤️ ${s.hp}`;
  info=vils?`${what} · Ressource = sammeln · Baustelle/Acker = arbeiten · Boden = hingehen`:`${what} · Boden = Formation · Feind = angreifen`;
  if(sub==='build'&&!pl.out){
   info=`${what} · Gebäude wählen`;
   add('← Zurück','',()=>sub='');
   for(const [k,d] of Object.entries(BUILD))if(d.age<=pl.age){const lock=buildLock(pl,blist(),me,k);add(`${d.i} ${d.n}`,lock?`🔒 ${lock}`:`${costStr(d.cost)} · ${buildTime(k)}s${d.d?' · '+d.d:''}`,()=>{mode=k;sub=''},!!lock||!can(r,d.cost))}
  }else{
   add('✕ Abwählen','',()=>sel=[]);
   if(vils){
    add('😴 Alle Freien',idleAll.length+' auf der Karte',()=>{sel=idleAll.map(u=>u.id);say(idleAll.length?`${idleAll.length} freie Dorfbewohner gewählt`:'Keine freien Dorfbewohner')},!idleAll.length);
    add('👷 Alle im Blick',visV.length+' Dorfbewohner',()=>sel=visV.map(u=>u.id));
    if(!pl.out){add('🔨 Bauen','Gebäude wählen',()=>sub='build');add('⛏️ Schaufel','Grube/Graben/Relikt',()=>mode='dig')}
   }else{
    const vs=visMine().filter(u=>u.k===s.k),army=myUnits().filter(u=>u.k!=='vil'&&u.k!=='dog');
    add(`👁 Alle ${UNIT[s.k].n}`,vs.length+' im Blick',()=>sel=vs.map(u=>u.id));
    add('⚔️ Ganze Armee',army.length+' Kämpfer',()=>sel=army.map(u=>u.id));
   }
  }
 }else if(s&&!done(s)){
  info=`🔨 ${BUILD[s.k].n} · Baustelle ${Math.round(s.bp*100)}% · Dorfbewohner wählen, dann hier antippen`;
  add('✕ Abwählen','',()=>sel=[]);
 }else if(s){
  info=`${BUILD[s.k].n} · ❤️ ${s.hp}`;
  if(s.k==='farm'){
   info=`Acker · Boden ${Math.round(s.fert*100)}% · ${s.g?(s.plant==='wheat'?'Weizen':'Rüben')+' '+Math.round(s.g*100)+'%':'brach'}${watered(TT,s)?' · 💧':''}`;
   for(const [k,n,sub] of [['auto','Fruchtwechsel','automatisch'],['wheat','Weizen','viel, kein Winter'],['turnip','Rüben','weniger, winterfest']])add(n,sub,()=>cmd({c:'crop',b:s.id,v:k}),k==='turnip'&&pl.age<1,s.crop===k);
  }
  for(const [k,d] of Object.entries(UNIT))if(!d.z&&d.at===s.k&&d.age<=pl.age){
   const n=k==='siege'&&pl.age>=4?'Kanone':d.n;
   add('+ '+n,costStr(d.cost)+(d.d?' · '+d.d:''),()=>cmd({c:'train',b:s.id,k}),!can(r,d.cost)||pop()>=popCap());
  }
  for(const [k,d] of Object.entries(TECH))if(d.at===s.k&&!pl.tech.includes(k)&&d.age<=pl.age){
   const lock=techLock(pl,k),busy=s.rs||blist().some(o=>o.p===me&&o.rs===k);
   add('🔬 '+d.n,lock?`🔒 ${lock}`:`${costStr(d.cost)} · ${d.d}`,()=>cmd({c:'research',b:s.id,k}),!!lock||!!busy||!can(r,d.cost));
  }
  if(s.rs)info+=` · 🔬 ${TECH[s.rs].n} ${s.rt}s`;
  if(pl.q.length)info+=` · in Ausbildung: ${pl.q.length}`;
  if(s.k==='center'&&pl.age<4){const c=AGECOST[pl.age];add('⏫ '+AGES[pl.age+1],costStr(c),()=>cmd({c:'age'}),!can(r,c))}
  if(s.k==='market')for(const k of ['wood','food','stone']){
   const [sp,bp]=prices(pl,k);
   add(`${ICON[k]} verkaufen`,`50 → ${sp}🪙`,()=>cmd({c:'trade',k,buy:0}),r[k]<50);
   add(`${ICON[k]} kaufen`,`50 ← ${bp}🪙`,()=>cmd({c:'trade',k,buy:1}),r.gold<bp);
  }
  add('✕ Abwählen','',()=>sel=[]);
 }else{
  sub='';
  const vils=myUnits().filter(u=>u.k==='vil'),idle=vils.filter(u=>!u.ok);
  info=boxMode?'Rahmen ziehen: alle Einheiten darin werden markiert.':pl.out?'Dein Zentrum ist gefallen – hilf mit deinen übrigen Truppen!':pl.age?'Tippe Einheiten oder Gebäude an.':'Tipp: Grab am glitzernden ✦ neben dem Dorf ein Relikt aus.';
  /* Auswahl-Knöpfe: alle Freien (ganze Karte), Dorfbewohner im Blick, Armee, alles im Blick */
  const visVils=visMine().filter(u=>u.k==='vil'),idleVis=visVils.filter(u=>!u.ok);
  add('😴 Alle Freien',idle.length+' Dorfbewohner',()=>{sel=idle.map(u=>u.id);say(idle.length?`${idle.length} freie Dorfbewohner gewählt – Ziel antippen`:'Keine freien Dorfbewohner')});
  add('👷 Im Blick',visVils.length+' Dorfbewohner',()=>{sel=visVils.map(u=>u.id);say(`${visVils.length} Dorfbewohner im Blick gewählt`)});
  if(idleVis.length)add('😴 Freie im Blick',idleVis.length+' frei',()=>{sel=idleVis.map(u=>u.id)});
  const army=myUnits().filter(u=>u.k!=='vil'&&u.k!=='dog'),dogs=myUnits().filter(u=>u.k==='dog');
  add('⚔️ Armee',army.length+' Kämpfer',()=>{sel=army.map(u=>u.id);say(army.length?`${army.length} Kämpfer gewählt – Ziel antippen`:'Keine Armee')});
  const vis=visMine();
  add('👁 Sichtbare',vis.length+' Einheiten',()=>sel=vis.map(u=>u.id));
  add(boxMode?'✓ Rahmen aktiv':'▭ Rahmen',boxMode?'Finger ziehen':'zum Markieren',()=>boxMode=!boxMode,false,boxMode);
  if(dogs.length)add('🐕 Hund',dogs.length+'× Späher',()=>pick([dogs[0]]));
  add('🏛️ Zentrum','',()=>pick([...S.blds.values()].filter(b=>b.k==='center'&&b.p===me)));
  add('🌳 Baum','Gebäude & Technik',showTree);
  add(S.paused?'▶️ Weiter':'⏸️ Pause','',()=>cmd({c:'pause'}));
 }
 const key=info+B.map(b=>b.label+b.sub+!!b.off+!!b.on).join('|');
 if(key===lastUI)return;lastUI=key;
 $('info').textContent=info;const box=$('btns');box.textContent='';
 for(const b of B){const e=document.createElement('button');e.innerHTML=b.label+(b.sub?`<small>${b.sub}</small>`:'');e.disabled=!!b.off;if(b.on)e.className='on';e.onclick=()=>{b.fn();lastUI='';ui()};box.appendChild(e)}
}
function pick(l){sel=l.filter(Boolean).map(e=>e.id);const s=l[0];if(s)focus(s.x+(s.s||0)/2,s.y+(s.s||0)/2)}
/* Antippen im Bildraum: Einheiten über ihren Körper, Gebäude inkl. Dach */
function unitAt(px,py){let r=null,bd=14+12/cam.z;for(const u of R.units){const [ux,uy]=iso(u.x,u.y),d=Math.hypot(px-ux,py-(uy-16));if(d<bd){bd=d;r=u}}return r}
/* Bildschirmposition einer Einheit (Körpermitte) und Auswahl über Rechteck oder Sichtfeld */
function scr(u){const [ix,iy]=iso(u.x,u.y);return [(ix-cam.x)*cam.z+vw/2,(iy-16-cam.y)*cam.z+vh/2]}
function onScreen(u){const [x,y]=scr(u);return x>=0&&x<=vw&&y>=0&&y<=vh}
const mineU=()=>R?R.units.filter(u=>u.p===me&&!u.z&&u.k):[];
const visMine=()=>mineU().filter(onScreen);
function boxSelect(r){
 const x0=Math.min(r.x0,r.x1),x1=Math.max(r.x0,r.x1),y0=Math.min(r.y0,r.y1),y1=Math.max(r.y0,r.y1);
 const hit=mineU().filter(u=>{const [x,y]=scr(u);return x>=x0&&x<=x1&&y>=y0&&y<=y1});
 sel=hit.map(u=>u.id);
 say(hit.length?`${hit.length} Einheiten markiert`:'Keine Einheit im Rahmen');
}
function tap(px,py){
 if(!S||!R)return;
 const [fx,fy]=toWorld(px,py),x=Math.floor(fx),y=Math.floor(fy);if(!inb(x,y))return;
 const c=id(x,y),b=bAt(c)||(mode?null:buildingAt(blist(),px,py));
 if(mode==='dig'){if(!SEEN[c]){say('Erst erkunden.');return}cmd({c:'dig',ids:sel,x:fx,y:fy});return}
 const u=unitAt(px,py),mine=selected().filter(e=>!e.s);
 if(u&&!u.z){
  if(u.p===me){
   /* Doppeltippen: alle sichtbaren Einheiten gleicher Art wählen (AoE-Doppelklick) */
   const now=performance.now();
   if(lastTap.id===u.id&&now-lastTap.t<380){
    const same=visMine().filter(v=>v.k===u.k);sel=same.map(v=>v.id);lastTap={id:0,t:0};
    say(`${same.length}× ${UNIT[u.k].n} gewählt`);return;
   }
   lastTap={id:u.id,t:now};
   sel=sel.includes(u.id)&&sel.length===1?[]:[u.id];
  }
  else say(`🤝 ${UNIT[u.k].n} von ${lobby.seats[u.p]?lobby.seats[u.p].name:'Mitspieler'}`);
  return;
 }
 if(mine.length){
  const enemy=u||(b&&b.enemy);
  const vilSel=mine.some(m=>m.k==='vil');
  if(!enemy&&b&&b.p===me&&!RES[TT[c]]&&!(vilSel&&(b.k==='farm'||!done(b)))){sel=[b.id];return}
  const [tx,ty]=u?[u.x,u.y]:b&&b.enemy?[b.x+b.s/2,b.y+b.s/2]:b&&b.k==='farm'?[b.x+.5,b.y+.5]:[fx,fy];
  cmd({c:'act',ids:mine.map(m=>m.id),x:tx,y:ty});
  pingAt(tx,ty,enemy?'#ff7a5a':'#6ff0ff');
  return;
 }
 if(b&&b.p===me)sel=[b.id];
 else{sel=[];if(b&&b.enemy)say('Das Frostnest. Wähle deine Armee und tippe darauf.');else if(b)say(`🤝 ${BUILD[b.k].n} von ${lobby.seats[b.p]?lobby.seats[b.p].name:'Mitspieler'}`)}
}
const ptr=new Map();let moved=0,pinch=0,ang=null,mid=null,lastTap={id:0,t:0};
/* Kurzer Leuchtring am Befehlsort: zeigt, wohin der Befehl geht */
function pingAt(x,y,c='#6ff0ff'){fxAt(x,y,1,6,{c,s:.5,up:.2,g:-.4,l:.45,r:1.8})}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Zoom um einen Bildschirmpunkt: der Punkt darunter bleibt stehen (statt Zoom zur Bildmitte) */
function zoomAt(px,py,f){const nz=clamp(cam.z*f,.4,GFX.zoomMax),cx=px-vw/2,cy=py-vh/2;cam.x+=cx/cam.z-cx/nz;cam.y+=cy/cam.z-cy/nz;cam.z=nz;lastZoom=performance.now()}
/* Baumodus: Gedrückt halten (ohne Wegziehen) zeigt die Vorschau; Ziehen danach verschiebt sie; Loslassen baut */
function placeGhost(){const g=gh;gh=null;const e=placeErr(g.k,g.x,g.y);if(e)say(e);else{cmd({c:'build',k:g.k,x:g.x,y:g.y,ids:sel});if(g.k!=='wall')mode=null}lastUI='';ui()}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.offsetX,e.offsetY]);clearTimeout(holdT);gh=null;
 if(ptr.size===1){moved=0;bs=boxMode&&!mode?[e.offsetX,e.offsetY]:null;rect=null;
  if(mode&&mode!=='dig'&&S)holdT=setTimeout(()=>{if(moved<=8&&ptr.size===1)gh=ghostAt(e.offsetX,e.offsetY,mode)},220)}
 else{moved=99;bs=null;rect=null}pinch=0;ang=null;mid=null});
cv.addEventListener('pointermove',e=>{
 const p=ptr.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];ptr.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(ptr.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(gh){gh=ghostAt(e.offsetX,e.offsetY,gh.k);return}if(moved>8)clearTimeout(holdT);if(bs){rect={x0:bs[0],y0:bs[1],x1:e.offsetX,y1:e.offsetY};return}if(moved>8){cam.x-=dx/cam.z*GFX.pan;cam.y-=dy/cam.z*GFX.pan}return}
 gh=null;
 /* zwei Finger: Abstand = Zoom, Drehwinkel = Drehung, gemeinsame Höhenbewegung = Neigung (wie Google Maps) */
 const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 if(pinch&&d>0)zoomAt(m[0],m[1],d/pinch);
 /* freie Drehung um den Bildmittelpunkt */
 if(ang!==null){let da=an-ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;setView(VIEW.a+da,VIEW.k)}
 pinch=d;ang=an;mid=m;
});
cv.addEventListener('pointerup',e=>{
 clearTimeout(holdT);
 if(ptr.size===1&&gh){placeGhost()}
 else if(ptr.size===1&&mode&&mode!=='dig'&&moved<=8&&S){gh=ghostAt(e.offsetX,e.offsetY,mode);placeGhost()}
 else if(ptr.size===1&&bs&&moved>8&&rect){boxSelect(rect);boxMode=false;lastUI='';ui()}
 else if(ptr.size===1&&moved<=8){tap((e.offsetX-vw/2)/cam.z+cam.x,(e.offsetY-vh/2)/cam.z+cam.y);lastUI='';ui()}
 bs=null;rect=null;gh=null;ptr.delete(e.pointerId)});
cv.addEventListener('wheel',e=>{e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?33:1);zoomAt(e.offsetX,e.offsetY,Math.exp(-dy*.0015))},{passive:false});
cv.addEventListener('pointercancel',e=>{clearTimeout(holdT);bs=null;rect=null;gh=null;ptr.delete(e.pointerId)});

/* ---------- Grafik-Einstellungen (live, im Spiel) ---------- */
function gfxRow(id,label,min,max,step,val,fmt){return`<label class="gr"><span>${label} <b id="${id}v">${fmt(val)}</b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`}
const pct=v=>Math.round(v*100)+' %';
function buildGfxPanel(){
 const p=$('gfxp');
 p.innerHTML=`<div class="gh2">⚙️ Grafik <button id="gfxX" class="mini alt">✕</button></div>
 ${gfxRow('gTilt','Kamera-Neigung',.5,1.3,.02,GFX.tilt,pct)}
 ${gfxRow('gZoom','Start-Zoom',.4,2,.05,cam.z,v=>v.toFixed(2)+'×')}
 ${gfxRow('gZmax','Max. Zoom',1,3,.1,GFX.zoomMax,v=>v.toFixed(1)+'×')}
 ${gfxRow('gPan','Wisch-Tempo',.4,2.5,.1,GFX.pan,v=>v.toFixed(1)+'×')}
 <label class="gr"><span>Stil</span><select id="gStyle"><option value="iso">Iso (drehbar)</option><option value="pixel">Pixel-Art</option></select></label>
 <div class="gr"><span>Drehen <small>(nur Iso)</small></span></div>
 <div class="grow"><button id="rl" class="mini alt">↺ 45°</button><button id="rr" class="mini alt">↻ 45°</button><button id="rz" class="mini alt">🧭 Nord</button></div>
 <label class="gc"><input type="checkbox" id="gGrid" ${GFX.grid?'checked':''}> Feldgitter</label>
 <label class="gc"><input type="checkbox" id="gSh" ${GFX.shadows?'checked':''}> Schatten</label>
 <label class="gr"><span>Detail</span><select id="gDet"><option value="0.5">niedrig</option><option value="1">normal</option><option value="1.5">hoch</option></select></label>
 <button id="gRes" class="mini alt">Standard wiederherstellen</button>`;
 $('gDet').value=String(GFX.detail);
 const sl=(id,f,fn)=>{$(id).oninput=e=>{const v=+e.target.value;fn(v);$(id+'v').textContent=f(v);saveGfx()}};
 sl('gTilt',pct,v=>{GFX.tilt=v;setView(VIEW.a,v)});
 sl('gZoom',v=>v.toFixed(2)+'×',v=>{cam.z=v});
 sl('gZmax',v=>v.toFixed(1)+'×',v=>{GFX.zoomMax=v;if(cam.z>v)cam.z=v});
 sl('gPan',v=>v.toFixed(1)+'×',v=>{GFX.pan=v});
 $('gGrid').onchange=e=>{GFX.grid=e.target.checked;groundDirty();saveGfx()};
 $('gSh').onchange=e=>{GFX.shadows=e.target.checked;saveGfx()};
 $('gDet').onchange=e=>{GFX.detail=+e.target.value;groundDirty();saveGfx()};
 $('rl').onclick=()=>turn(-1);
 $('rr').onclick=()=>turn(1);
 $('rz').onclick=()=>setView(0,VIEW.k);
 $('gStyle').value=GFX.style;
 /* Stilwechsel: Kartenpunkt in der Bildmitte bleibt in der Mitte */
 $('gStyle').onchange=e=>{const [wx,wy]=toWorld(cam.x,cam.y);GFX.style=e.target.value;saveGfx();focus(wx,wy);groundDirty()};
 $('gRes').onclick=()=>{Object.assign(GFX,GFX_DEF);setView(0,GFX.tilt);saveGfx();cam.z=GFX.zoom;buildGfxPanel()};
 $('gfxX').onclick=()=>p.style.display='none';
}
$('gfxBtn').onclick=()=>{const p=$('gfxp');if(p.style.display==='block'){p.style.display='none';return}buildGfxPanel();p.style.display='block'};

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
 <p><b>Ziel:</b> Bring dein Dorf bis in die Pulverzeit und zerstört gemeinsam das Frostnest und die zwei Frosthöhlen. Solange das Nest steht, kommen Wellen.</p>
 <p><b>Erkunden:</b> Die Karte liegt im Kriegsnebel. Schick den Hütehund 🐕 (Dorfzentrum) los, er sieht weit. Draußen warten Rohstoffe, Relikte ✦ und Vorratskisten 🎁.</p>
 <p><b>Schaufel</b> (Dorfbewohner antippen): neben Wasser → Bewässerung 💧, auf Glitzern → Relikt 🏺 (nötig fürs nächste Zeitalter), sonst → Fallgrube 🕳️</p>
 <p><b>Steuerung:</b> Antippen wählt und befiehlt. Doppeltippen wählt alle sichtbaren Einheiten gleicher Art. Ziehen verschiebt, zwei Finger zoomen.</p>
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
function showTree(){
 const pl=P(),bl=blist(),chip=(st,txt,sub)=>`<span class="chip ${st}">${txt}${sub?`<small>${esc(sub)}</small>`:''}</span>`;
 let h='<div class="tree"><h1>🌳 Bau- & Technologiebaum</h1><p class="legend"><span class="chip done">fertig</span><span class="chip open">verfügbar</span><span class="chip busy">läuft</span><span class="chip lock">gesperrt</span></p>';
 for(let a=0;a<AGES.length;a++){
  h+=`<h2>${a<=pl.age?'✅':'🔒'} ${AGES[a]}${a>0?` <small>⏫ ${costStr(AGECOST[a-1])}</small>`:''}</h2>`;
  const bs=Object.entries(BUILD).filter(([k,d])=>d.age===a);
  if(bs.length)h+='<h3>Gebäude</h3>'+bs.map(([k,d])=>{const lock=buildLock(pl,bl,me,k),built=hasB(bl,me,k);return chip(built?'done':lock?'lock':'open',`${d.i} ${d.n}`,built?'gebaut':[costStr(d.cost),d.req?'nach '+BUILD[d.req].n:'',d.d||''].filter(Boolean).join(' · '))}).join('');
  const us=Object.entries(UNIT).filter(([k,d])=>!d.z&&d.age===a);
  if(us.length)h+='<h3>Einheiten</h3>'+us.map(([k,d])=>chip(a<=pl.age&&hasB(bl,me,d.at)?'open':'lock',d.n,`in ${BUILD[d.at].n}`)).join('');
  const ts=Object.entries(TECH).filter(([k,d])=>d.age===a);
  if(ts.length)h+='<h3>Technologien</h3>'+ts.map(([k,d])=>{const lock=techLock(pl,k),busy=bl.some(o=>o.p===me&&o.rs===k);
   return chip(pl.tech.includes(k)?'done':busy?'busy':lock?'lock':'open',`🔬 ${d.n}`,`${d.d} · ${BUILD[d.at].n}${d.req?' · nach '+TECH[d.req].n:''}`)}).join('');
 }
 h+='<button id="closeTree">Zurück zum Spiel</button></div>';
 ov.style.display='flex';ov.innerHTML=h;$('closeTree').onclick=hideOv;
}
function showEnd(win){
 ov.style.display='flex';
 ov.innerHTML=`<div><h1>${win?'🏆 Sieg!':'💀 Überrannt'}</h1><p>${win?'Nest und Höhlen sind geschmolzen – der Frost ist besiegt.':'Alle Dorfzentren sind gefallen.'}</p><p>Welle ${S.wave} · ${AGES[P().age]}</p><button id="again">Nochmal spielen</button></div>`;
 $('again').onclick=()=>net.send({t:'restart'});
}

/* ---------- Hauptschleife ---------- */
let last=0,uiT=0;
function loop(t){
 const dt=Math.min(.1,(t-last)/1000||0);last=t;
 R=view(dt);fxStep(dt);draw();
 if((uiT+=dt)>.25||!lastUI){uiT=0;ui()}
 requestAnimationFrame(loop);
}
resize();
$('compass').onclick=()=>setView(0,GFX.tilt);
const r0=new URLSearchParams(location.search).get('r');
if(r0&&/^[A-Z0-9]{4,8}$/.test(r0)&&name){connect(r0)}else showStart();
requestAnimationFrame(loop);
