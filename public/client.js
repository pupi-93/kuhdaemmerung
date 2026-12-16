/* Ewig Kölle – Client: zeichnet, nimmt Eingaben an, schickt Befehle.
   Online rechnet nur der Server; der Client interpoliert Regimenter zwischen Schnappschüssen
   (200 ms Puffer) und berechnet die laufenden Träger selbst aus ihren Wegen. */
import {W,H,DT,VERSION,SEASON,SEAS,GOODS,ICON,GNAME,ROLES,RK,LV,NEEDN,BUILD,FEST,BK,PAINT,FORMS,REG,TRADES,EVN,MSN,MSK,HIST,STN,
 GRASS,AUE,WATER,BACH,ROAD,BRIDGE,WALL,GATE,DIKE,inb,id,season,yearOf,yearStr,can,costStr,buildable,coverage,siteErr,genMap,decT,
 newGame,tick,command,snapshot,flush,pack,unpack,DRINK,DK,broleOf,roleLock,KACT,FAME,KRANZ} from './sim.js';
import * as ISO from './render.js';
import {GFX,GFX_DEF,saveGfx} from './gfx.js';
import {Bird,BIRDS,BIRD_KEYS,STEERS,ZMIN,drawBird,tiltDir,wheelTurn} from './bird.js';
import {Gyro} from './gyro.js';
import {snd} from './sfx.js';
import {mountZapf} from './zapf.js';
import {music} from './music.js';
const {VIEW,iso,toWorld,bounds,render,buildingAt,fxAt,fxText,fxStep,groundDirty,PCOL}=ISO;
VIEW.k=GFX.tilt;

const DELAY=.2;
const $=i=>document.getElementById(i);
const token=localStorage.kd_token||(localStorage.kd_token=crypto.getRandomValues(new Uint32Array(4)).join('-'));
let name=localStorage.kd_name||'';
let net=null,me=0,lobby=null,S=null,snaps=[],rt=0,ping=0,R=null,camSet=false;
let where=null,fps=60;
/* Karte: TT Gelände, ZN Wohnzone, FL überflutet, TB Gebäude je Feld, BT Grundgelände (für die Flutansicht) */
let TT=[],ZN=new Uint8Array(W*H),FL=new Uint8Array(W*H),TB=new Int32Array(W*H);
const BT=genMap().tt;
let BL=new Map(),TRIPS=[],COV=null,covDirty=true,BORN=new Map();
/* Bedienung: mode = Bauart (Gebäude) oder Malart (PAINT); menu = Untermenü; sel = {t:'b'|'r',id} */
let menuOpen=false,mode=null,menu=null,sel=null,overlay=null,histQ=[],introShown=false,rolePrompted=false;
const OVL=[null,'supply','health','safety','joy','flood'],OVN={supply:'⚖️ Versorgung',health:'💧 Wasser',safety:'🛡️ Sicherheit',joy:'🍺 Geselligkeit',flood:'🌊 Flutgebiet'};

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
/* Solo: läuft im Browser und speichert alle 10 s – Köln geht nie verloren */
const SAVE='ek_solo';
class Local{
 constructor(fresh){
  let G=null;
  if(!fresh)try{const s=JSON.parse(localStorage[SAVE]||'null');if(s&&s.v===VERSION)G=unpack(s)}catch{}
  this.G=G||newGame();this.acc=0;this.n=0;this.last=performance.now();
  if(!G)this.G.roles[0]='bau';
  onMsg({t:'hello',seat:0});onMsg({t:'lobby',seats:[{name:name||'Du',on:true}],started:true});onMsg(snapshot(this.G,true));
  this.iv=setInterval(()=>this.frame(),50);
  if(location.hash==='#debug')window.__ek=this; /* nur zum Testen */
 }
 frame(){
  const now=performance.now();this.acc+=Math.min(250,now-this.last);this.last=now;
  while(this.acc>=50){this.acc-=50;this.n++;tick(this.G);if(this.n%2===0){onMsg(snapshot(this.G,false));flush(this.G)}if(this.n%200===0)this.save()}
 }
 save(){try{localStorage[SAVE]=JSON.stringify(pack(this.G))}catch{}}
 send(m){if(m.t==='cmd'){command(this.G,0,m,[true]);onMsg(snapshot(this.G,false));flush(this.G)}}
 suspend(){this.save()}
 resume(){}
}
setInterval(()=>net instanceof Online&&net.send({t:'ping',c:performance.now()}),2000);
document.addEventListener('visibilitychange',()=>{if(!net)return;document.hidden?net.suspend():net.resume()});
addEventListener('pagehide',()=>net instanceof Local&&net.save());
const cmd=o=>net.send({t:'cmd',...o});
/* Neue Version deployed? Dann still neu laden – Karte und Fortschritt liegen auf dem Server.
   Sperre gegen Endlosschleifen: höchstens einmal pro Minute. */
function reloadNew(){const t=+sessionStorage.ek_rl||0;if(Date.now()-t<60000)return;sessionStorage.ek_rl=Date.now();sessionStorage.ek_up=1;location.reload()}
async function checkNew(){if(!window.__b||document.hidden)return;
 const r=await fetch('/api/v',{cache:'no-store'}).then(r=>r.json()).catch(()=>null);
 if(r&&r.b&&r.b!==window.__b)reloadNew()}
setInterval(checkNew,60000);document.addEventListener('visibilitychange',checkNew);

function onMsg(m){
 if(m.t==='pong'){ping=Math.round(performance.now()-m.c);return}
 if(m.t==='where'){where=m;return}
 if(m.t==='hello'){me=m.seat;
  /* nach einem Deploy: neue Version still nachladen – Karte und Fortschritt liegen auf dem Server */
  if(m.b){if(window.__b&&window.__b!==m.b){reloadNew();return}window.__b=m.b}return}
 if(m.t==='err'){showStart(m.m);net=null;return}
 if(m.t==='lobby'){lobby=m;if(!m.started)showLobby();return}
 if(m.t==='bird'){OB.set(m.s,{b:m.b,t:performance.now()});return}
 if(m.t==='s')onSnap(m);
}
const bObj=a=>{const k=BK[a[1]];return{id:a[0],k,x:a[2],y:a[3],s:BUILD[k].s,hp:a[4],max:a[5],lv:a[6],res:a[7],wk:a[8],prog:a[9],st:a[10],ok:a[11]}};
const tObj=a=>({id:a[0],g:GOODS[a[1]],a:a[2],path:a[3],t0:a[4],dur:a[5]});
function setBld(b){
 const o=BL.get(b.id);
 if(o)for(let j=0;j<o.s;j++)for(let i=0;i<o.s;i++)TB[id(o.x+i,o.y+j)]=0;
 for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)TB[id(b.x+i,b.y+j)]=b.id;
 if(!o&&S){BORN.set(b.id,rt);if(b.k!=='hut')snd.play('build')}
 if(o&&o.k==='hut'&&b.lv>o.lv){snd.play('up');fxText(b.x+.5,b.y+.5,40,`⬆ ${LV[b.lv].n}`,'#ffe680')}
 BL.set(b.id,b);covDirty=true;
}
function delBld(i){const o=BL.get(i);if(!o)return;for(let j=0;j<o.s;j++)for(let k=0;k<o.s;k++)if(TB[id(o.x+k,o.y+j)]===i)TB[id(o.x+k,o.y+j)]=0;if(S)snd.play('clear');fxAt(o.x+o.s/2,o.y+o.s/2,6,14,{c:'#8a6a45',s:1.4,up:1.2,g:4,l:.8,r:2.5});BL.delete(i);covDirty=true;if(sel&&sel.id===i)sel=null}
function onSnap(m){
 if(m.full){
  groundDirty();TT=decT(m.tt);ZN=Uint8Array.from(decT(m.zn));FL=new Uint8Array(W*H);for(const c of m.fl)FL[c]=1;
  TB=new Int32Array(W*H);BL=new Map();for(const a of m.b)setBld(bObj(a));TRIPS=m.tr.map(tObj);
  snaps=[];rt=m.ts-DELAY;sel=null;mode=null;menu=null;hideOv();BORN.clear();
  if(m.ts<5&&!introShown){introShown=true;histQ.push('start')}
 }else{
  for(const [c,t,z] of m.tc){if(TT[c]!==t)groundDirty();TT[c]=t;ZN[c]=z}
  for(const a of m.b)setBld(bObj(a));
  for(const i of m.bd)delBld(i);
  for(const a of m.tr)TRIPS.push(tObj(a));
  if(m.fl){FL=new Uint8Array(W*H);for(const c of m.fl)FL[c]=1}
 }
 const regs=new Map();
 for(const a of m.u)regs.set(a[0],{id:a[0],side:a[1],owner:a[2],x:a[3],y:a[4],men:a[5],max:a[6],fx:a[7],fy:a[8],form:a[9]?'wedge':'line',morale:a[10],rout:a[11],eng:a[12],hit:a[13]});
 if(S)for(const [i,r] of regs){const o=S.regs.get(i);if(o&&r.men<o.men)fxAt(r.x,r.y,10,4*(o.men-r.men),{c:'#ffb0a0',s:.8,up:.6,l:.4,r:2})}
 for(const [to,t,h] of m.ev){if(to>=0&&to!==me)continue;if(t){say(names(t));evSound(t)}if(h){histQ.push(h);snd.play('goal')}}
 const s={ts:m.ts,sp:m.sp,paused:m.paused,pop:m.pop,force:m.force,jobs:m.jobs,st:m.st,val:m.val,dem:m.dem,hunger:m.hunger,ms:m.ms,era:m.era,roles:m.roles,wall:m.wall,evs:m.evs,regs,km:m.km??50,rep:m.rep||{},qs:m.qs||{},
  pr:m.pr?{x:m.pr[0],y:m.pr[1],cd:m.pr[2],mv:m.pr[3],fx:m.pr[4]}:null,ord:new Map((m.ord||[]).map(([i,o])=>[i,o.map(([d,t])=>[DK[d],t])])),fame:m.fame??30,
  tv:new Map((m.tv||[]).map(([i,mo,c,v,l,kz])=>[i,{mood:mo,combo:c,verz:v,lied:l,kz:[...(kz||'')].map(d=>+d/9)}]))};
 const last=snaps[snaps.length-1];
 if(last&&last.ts>=s.ts)snaps[snaps.length-1]=s;else snaps.push(s);
 if(snaps.length>30)snaps.shift();
 S=s;if(kOpen)theke();music.set({evs:s.evs,era:s.era,paused:s.paused,season:season(s.ts)});
 if(!camSet){const c=[...BL.values()].find(b=>b.k==='lager');if(c){focus(c.x+1,c.y+1);camSet=true}}
 if(m.full)lastUI='';
}
function evSound(t){const k=t.includes('🐄')?'moo':t.includes('🌊')?'flood':t.includes('⚔️')?'raid':t.includes('🥀')?'blight':t.includes('🍷')?'trade':t.includes('🍺')?'prost':'';if(k)snd.play(k)}
const names=t=>t.replace(/Spieler (\d)/g,(a,d)=>lobby&&lobby.seats[d-1]?lobby.seats[d-1].name:a);
function netMsg(s){$('net').textContent=s}

/* Interpolierter Sichtzustand: Regimenter zwischen zwei Schnappschüssen, Träger entlang ihres Weges */
function view(dt){
 if(!S)return null;
 const target=S.ts-DELAY;
 if(!S.paused)rt+=dt*(S.sp||1);
 if(Math.abs(rt-target)>.6)rt=target;else rt+=(target-rt)*.04;
 let a=snaps[0],b=null;
 for(let i=snaps.length-1;i>=0;i--)if(snaps[i].ts<=rt){a=snaps[i];b=snaps[i+1]||null;break}
 const f=b&&b.ts>a.ts?Math.min(1,Math.max(0,(rt-a.ts)/(b.ts-a.ts))):1,base=b||a,regs=[];
 for(const r of base.regs.values()){
  const o=b&&a.regs.get(r.id);
  const fx=o?o.fx+(r.fx-o.fx)*f:r.fx,fy=o?o.fy+(r.fy-o.fy)*f:r.fy,l=Math.hypot(fx,fy)||1;
  const sr=S.regs.get(r.id)||r;
  regs.push(o?{...r,x:o.x+(r.x-o.x)*f,y:o.y+(r.y-o.y)*f,fx:fx/l,fy:fy/l,mv:Math.hypot(r.x-o.x,r.y-o.y)>.001,tx:sr.tx??r.x,ty:sr.ty??r.y}:{...r,tx:r.x,ty:r.y});
 }
 for(const r of regs){const t=TGT.get(r.id);if(t){r.tx=t[0];r.ty=t[1]}}
 /* Träger: gleichmäßig entlang der Feldfolge */
 TRIPS=TRIPS.filter(t=>rt<t.t0+t.dur+.3);
 const trips=[];
 for(const t of TRIPS){
  if(rt<t.t0)continue;
  const p=Math.min(1,(rt-t.t0)/t.dur)*(t.path.length-1),i=Math.floor(p),k=p-i,c0=t.path[i],c1=t.path[Math.min(t.path.length-1,i+1)];
  const x0=c0%W+.5,y0=(c0/W|0)+.5,x1=c1%W+.5,y1=(c1/W|0)+.5,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
  const flip=iso(x1,y1)[0]<iso(x0,y0)[0];
  trips.push({id:t.id,g:t.g,x,y,flip});
 }
 /* Arbeitsfunken: Holzfäller und Steinbruch, wenn sie arbeiten */
 for(const bb of BL.values()){if(!bb.wk||bb.st||!['wood','quarry','clay'].includes(bb.k))continue;if(Math.random()<dt*1.2)fxAt(bb.x+.5,bb.y+.5,8,3,{c:bb.k==='wood'?'#c08a4a':bb.k==='clay'?'#8a5a2a':'#c8cdd0',s:.8,up:.9,g:3,l:.5,r:2})}
 let pr=base.pr;if(pr&&b&&a.pr)pr={...pr,x:a.pr.x+(b.pr.x-a.pr.x)*f,y:a.pr.y+(b.pr.y-a.pr.y)*f};
 return{regs,blds:[...BL.values()],trips,pr};
}
const TGT=new Map(); /* zuletzt befohlene Ziele eigener Regimenter (nur Anzeige) */

/* ---------- Hilfen ---------- */
const ssn=()=>season(S?S.ts:0);
const myRole=()=>S&&S.roles[me];
let msgT;
function say(s){const m=$('msg');m.textContent=s;clearTimeout(msgT);msgT=setTimeout(()=>m.textContent='',4000)}
const pct=v=>Math.round(v*100)+' %';
const selObj=()=>!sel?null:sel.t==='b'?BL.get(sel.id):sel.t==='p'?R&&R.pr:R&&R.regs.find(r=>r.id===sel.id);
const RL=r=>S?roleLock(S.roles,me,r):'';
const canCmdReg=r=>r&&r.side===0&&!RL('feld')&&(r.owner===me||!lobby||!lobby.seats[r.owner]||!lobby.seats[r.owner].on);

/* ---------- Darstellung ---------- */
const cv=$('c'),ctx=cv.getContext('2d');
const cam={x:0,y:0,z:GFX.zoom};let vw=0,vh=0;
let gh=null,holdT=0,paint=null,drag=null,plan=null; /* plan: geplante Felder {k,segs:[[c…]]} */
/* Bildschirm ↔ Iso */
const scr2iso=(px,py)=>[(px-vw/2)/cam.z+cam.x,(py-vh/2)/cam.z+cam.y];
const iso2scr=(ix,iy)=>[(ix-cam.x)*cam.z+vw/2,(iy-cam.y)*cam.z+vh/2];
const scrToWorld=(px,py)=>toWorld(...scr2iso(px,py));
/* Bau-Vorschau: mit dem Finger liegt sie ein Stück über dem Finger, damit man sie sieht */
const LIFT=110; /* Vorschau schwebt so weit über dem Finger, dass man sie sieht */let finger=null;
const ghostAt=(px,py,k,lift=0)=>{const [wx,wy]=scrToWorld(px,py-lift),s=BUILD[k].s;finger=lift?[px,py]:null;return{k,x:Math.round(wx-s/2),y:Math.round(wy-s/2)}};
function placeErr(k,x,y){
 const d=BUILD[k];
 const e=siteErr(TT,TB,FL,k,x,y);if(e)return e;
 if(d.ms&&[...BL.values()].some(b=>b.k===k))return`${d.n} gibt es nur einmal.`;
 if(!can(S.st,d.cost))return'Nicht genug Rohstoffe.';
 return'';
}
/* Felder eines Zugs: Wege/Wall/Damm als L-Linie, Zonen und Abriss als Rechteck */
function cellsOf(k,x0,y0,x1,y1){
 const o=[];
 if(k==='zone'||k==='clear'){for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)if(inb(x,y))o.push(id(x,y));return o.slice(0,600)}
 const hz=Math.abs(x1-x0)>=Math.abs(y1-y0),sx=Math.sign(x1-x0),sy=Math.sign(y1-y0);
 let x=x0,y=y0;o.push(id(x,y));
 if(hz){while(x!==x1){x+=sx;o.push(id(x,y))}while(y!==y1){y+=sy;o.push(id(x,y))}}
 else{while(y!==y1){y+=sy;o.push(id(x,y))}while(x!==x1){x+=sx;o.push(id(x,y))}}
 return o.filter(c=>c>=0&&c<W*H).slice(0,600);
}
/* Planung: gezogene Felder sammeln, erst „Bauen“ schickt sie los */
function planCells(){if(!plan||plan.k!==mode)return[];const o=new Set();for(const sg of plan.segs)for(const c of sg)if(paintOk(plan.k,c))o.add(c);return[...o]}
function planCost(){const n=planCells().length,c={};for(const [g,v] of Object.entries(PAINT[mode].cost))c[g]=v*n;
 if(mode==='road')for(const x of planCells())if(TT[x]===BACH)c.wood=(c.wood||0)+4;return c}
function paintShow(){const o=[];if(plan&&plan.k===mode)for(const c of planCells())o.push([c,true,1]);if(paint)for(const c of paint.cells)o.push([c,paintOk(paint.k,c)]);return o.length?o:null}
function paintOk(k,c){
 const t=TT[c];
 if(k==='zone')return buildable(t)&&!TB[c];
 if(k==='clear')return!!TB[c]||!!ZN[c]||[ROAD,WALL,DIKE,BRIDGE,GATE].includes(t);
 if(TB[c])return false;
 if(k==='road')return buildable(t)||t===BACH;
 if(k==='wall')return buildable(t)||t===ROAD||t===DIKE;
 if(k==='dike')return buildable(t);
 return false;
}
/* Auflösung der Karte: höchstens 2× (3× Handy-Displays kosten das 2,25-fache an Pixeln, der Boden ist ohnehin nur 1× vorgerendert).
   Ruckelt es, sinkt sie stufenweise bis 1×; läuft es lange flüssig, steigt sie wieder – aber nie über eine Stufe, die schon zu langsam war. */
const RMAX=()=>Math.min(2,devicePixelRatio||1);
let RES=RMAX(),resCap=RMAX(),fAcc=0,fN=0,fGood=0;
/* Größe nur direkt vor dem Zeichnen setzen und nur bei echter Änderung: jedes cv.width= leert die Leinwand,
   außerhalb der Hauptschleife (Resize-Events, Handy-Adressleiste) blieb sie bis zum nächsten Frame schwarz. */
let sizeDirty=true;
function resize(){sizeDirty=true}
function applySize(){
 sizeDirty=false;const r=cv.getBoundingClientRect(),d=RES;vw=r.width;vh=r.height;
 const w=Math.round(vw*d),h=Math.round(vh*d);if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;
}
function adaptRes(dt){
 if(document.hidden||dt<=0||dt>.5)return;fAcc+=dt;fN++;if(fAcc<1.5)return;
 const avg=fAcc/fN;fAcc=0;fN=0;
 if(avg>.024&&RES>1){resCap=RES-.25;RES=Math.max(1,RES-.25);fGood=0;resize()}
 else if(avg<.0185&&RES<Math.min(resCap,RMAX())){if((fGood+=1.5)>=9){RES=Math.min(resCap,RMAX(),RES+.25);fGood=0;resize()}}
 else fGood=0;
}
addEventListener('resize',resize);
new ResizeObserver(resize).observe($('wrap'));
function focus(x,y){[cam.x,cam.y]=iso(x,y)}
function draw(){
 const B=bounds();cam.x=Math.max(B[0],Math.min(B[1],cam.x));cam.y=Math.max(B[2],Math.min(B[3],cam.y));
 const dpr=RES;
 if(covDirty&&S){COV=coverage([...BL.values()]);covDirty=false}
 const ghost=gh&&mode&&BUILD[mode]?{...gh,ok:!placeErr(gh.k,gh.x,gh.y)}:null;
 const sb=sel&&sel.t==='b'&&BL.get(sel.id),sov=sb&&BUILD[sb.k]&&BUILD[sb.k].cov;
 /* gewähltes Gebäude mit Umkreis (Brunnen, Schänke, Wachposten …) zeigt seine Ansicht von selbst */
 const ov=(mode&&BUILD[mode]&&BUILD[mode].cov)||(mode==='dike'?'flood':null)||sov||overlay;
 render(ctx,{vw,vh,cam,TT,ZN,FL,TB,BT,R,S,time:rt,sel:sel?[sel.id]:[],season:ssn(),dpr,BORN,ghost,overlay:ov,COV,paint:paintShow()});
 drawBirds(dpr);
 if(gh&&finger){const s=BUILD[gh.k].s,[cx,cy]=iso2scr(...iso(gh.x+s/2,gh.y+s/2));ctx.setTransform(dpr,0,0,dpr,0,0);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(finger[0],finger[1]);ctx.lineTo(cx,cy);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(finger[0],finger[1],5,0,7);ctx.fill()}
 if(drag&&drag.to){ /* Regiment: Ziel und Blickrichtung ziehen */
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.strokeStyle='#ffe066';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(drag.sx,drag.sy);ctx.lineTo(drag.to[0],drag.to[1]);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(drag.to[0],drag.to[1],6,0,7);ctx.fill();
 }
}

/* ---------- Vorschläge je Rolle (nächste sinnvolle Tätigkeit) ---------- */
function suggest(){
 if(!S)return'';
 const role=myRole()||'bau',st=S.st,bl=[...BL.values()],has=k=>bl.some(b=>b.k===k),cnt=k=>bl.filter(b=>b.k===k).length,food=st.fish+st.bread;
 const huts=bl.filter(b=>b.k==='hut'),freeZone=ZN.some((z,c)=>z&&!TB[c]);
 const tips={
  bau:[
   [S.dem===1||!freeZone&&S.dem,'Wohnbedarf! Weise neue 🏠 Wohnzone an einem Weg aus.'],
   [huts.length>3&&S.val.health<.6,'Viele Häuser ohne Wasser: Der 🔥 Priester baut 💧 Brunnen.'],
   [huts.length>3&&S.val.safety<.6,'Häuser fühlen sich unsicher: Der ⚔️ Feldherr baut 🛡️ Wachposten.'],
   [S.pop>60&&!has('market'),'Ein ⚖️ Marktplatz versorgt Häuser in weitem Umkreis. Den baut der ⚖️ Händler.'],
   [!S.ms.harbor&&S.pop>80,'Meilenstein: Der ⚖️ Händler baut den ⚓ Rheinhafen am Rheinarm hinter der Insel.'],
   [!S.ms.wall&&S.pop>120,`Meilenstein: Der ⚔️ Feldherr zieht den Holz-Erd-Wall um das Oppidum (${S.wall}/40).`],
   [S.evs.flood,'Hochwasser! Dämme ⛰️ auf der Aue schützen beim nächsten Mal.'],
   [true,'Baue Wege 🛣️ und Wohnzonen 🏠 – die Ubier ziehen von selbst ein.']],
  handel:[
   [food<S.pop*.3+5,'Nahrung wird knapp: Der 📐 Baumeister soll 🐟 Fischer oder ein 🌾 Gehöft mit 🍞 Backhaus bauen.'],
   [S.evs.trader,'🍷 Ein Händler ist da! Tausche jetzt Waren.'],
   [st.grain>20&&!has('bakery'),'Getreide liegt im Speicher: Ein 🍞 Backhaus (📐 Baumeister) macht Brot daraus.'],
   [st.stone<15,'Stein fehlt: Ein ⛏️ Steinbruch (📐 Baumeister) im Südwesten liefert Tuff.'],
   [!has('potter')&&S.pop>60,'Große Langhäuser brauchen 🏺 Keramik: Lehmgrube und Töpferei baut der 📐 Baumeister.'],
   [S.force-S.jobs>8,`${S.force-S.jobs} Arbeitslose: Neue Betriebe schaffen Arbeit.`],
   [S.jobs>S.force,'Zu wenige Arbeiter: Mehr Wohnzonen bringen Einwohner.'],
   [true,'Halte die Warenketten am Laufen: Getreide → Brot, Lehm → Keramik.']],
  feld:[
   [S.evs.raid,'⚔️ Germanen greifen an! Wähle ein Regiment und greif sie von der Seite an.'],
   [!has('watch'),'Baue einen 🛡️ Wachposten – dort stellst du Regimenter auf.'],
   [has('watch')&&!S.regs.size&&S.pop>=32,'Stelle am Wachposten ein Regiment auf, bevor die Sugambrer kommen.'],
   [!S.ms.wall,`Ein Holz-Erd-Wall hält Angreifer auf (${S.wall}/40 Felder).`],
   [true,'Tipp: Keil-Formation stürmt stark, die Linie hält besser stand. Flanken treffen doppelt.']],
  priester:[
   [!S.ms.altar&&st.roman<20,`Für die Ara Ubiorum fehlen 🍷 römische Waren (${st.roman}/20). Handle mit Römern.`],
   [!S.ms.altar&&st.roman>=20,'Die römischen Waren reichen: Errichte die 🔥 Ara Ubiorum!'],
   [!has('potter'),'Keramik ist das beste Tauschgut für römische Waren: Der 📐 Baumeister baut die Töpferei.'],
   [S.evs.trader,'🍷 Der Händler ist da: Tausche Keramik gegen römische Waren.'],
   [true,'Sieh unter 🏛️ Ziele nach, welche Meilensteine noch fehlen.']],
  koebes:[
   [!has('tavern'),'Köbes: „Ohne Schänke kein Bier. Bau ens en 🍺 Schänke mitten int Veedel!“'],
   [S.hunger,'Köbes: „Ohne Brot kein Bier. Ihr braucht eets ens Fisch und Brot.“'],
   [!has('farm')&&st.grain<4,'Köbes: „Kein Getreide, kein Bier. Baumeister, dat 🌾 Gehöft muss her!“'],
   [st.beer>=FEST.cost.beer&&!S.evs.fest&&!S.evs.festCool&&S.val.happy<.85,`Köbes: „Zeit für en Rund!“ Tippe 🍺 Runde (${FEST.cost.beer} Bier, ${FEST.dur} s lang zufriedener).`],
   [S.val.happy<.5,`😊 Zufriedenheit nur ${pct(S.val.happy)}: Brunnen, Wachposten und Schänken in die Wohnviertel.`],
   [S.val.joy<.6&&huts.length>4,'Köbes: „Die Hälfte vum Veedel sitzt drüsch. Noch en Schänke, wo nix los es!“ (Ansicht: 🍺 Geselligkeit)'],
   [st.beer<5&&has('tavern'),'Köbes: „Dat Fass es leer! Mehr 🌾 Getreide für die Schänke.“'],
   [true,'Köbes: „Allet jot. Zufriedene Ubier ziehen gern her und bauen größere Häuser.“']]
 };
 const t=tips[role].find(([c])=>c);return`${ROLES[role].i} ${t[1]}`;
}

/* Gebäude-Gruppen im Baumenü */
const BGRP=['🍞 Essen & Trinken','🪵 Rohstoffe','🏘️ Versorgung','🛡️ Schutz & Kult'];
const BGR={fisher:BGRP[0],farm:BGRP[0],bakery:BGRP[0],tavern:BGRP[0],wood:BGRP[1],clay:BGRP[1],quarry:BGRP[1],potter:BGRP[1],lager:BGRP[2],market:BGRP[2],well:BGRP[2],watch:BGRP[3],harbor:BGRP[3],altar:BGRP[3]};

/* ---------- Oberfläche ---------- */
let lastUI='';
function ui(){
 if(!S)return;
 if(dnd&&dnd.on){$('info').textContent=dndInfo();return}
 const st=S.st,v=S.val;
 const yr=yearStr(yearOf(S.ts)),evs=[S.evs.flood&&'🌊 Hochwasser',S.evs.raid&&'⚔️ Überfall',S.evs.blight&&`🥀 Missernte ${S.evs.blight}s`,S.evs.trader&&`🍷 Händler ${S.evs.trader}s`,S.evs.fest&&`🍺 Fest ${S.evs.fest}s`].filter(Boolean).join(' · ');
 const others=lobby?lobby.seats.filter((s,i)=>i!==me&&s.on).map(s=>s.name):[];
 $('top').innerHTML=`<span class="role" data-act="roles">${ROLES[myRole()||'bau'].i} ${ROLES[myRole()||'bau'].n} ▾${(n=>n?`<i>${n}</i>`:'')(RK.filter(r=>r!==(myRole()||'bau')).reduce((a,r)=>a+urgent(r),0))}</span>`+GOODS.filter(k=>st[k]>0).map(k=>`<span data-tip="${esc(GTIP[k]||GNAME[k])}">${ICON[k]} ${st[k]}</span>`).join('')+`<span data-tip="👥 Einwohner. Sie ziehen in Wohnzonen an Wegen, wenn Nahrung da ist und die Leute zufrieden sind.">👥 ${S.pop}</span>`+
  `<small data-tip="${esc(BARTIP)}">${yr} · ${SEAS[ssn()]} · ${v.happy>=.6?'😊':v.happy>=.3?'😐':'😞'} ${pct(v.happy??1)} · 🍞 ${pct(v.food)} 💧 ${pct(v.health)} 🛡️ ${pct(v.safety)} 🍺 ${pct(v.joy??0)} · <b data-tip="⭐ Beliebtheit Kölns: gute Kneipen und zufriedene Leute. Je beliebter, desto mehr und größere Familien ziehen her.">⭐ ${S.fame} %</b> · 💼 ${S.jobs?Math.min(S.force,S.jobs):0}/${S.jobs} · ${['🏠 kein Zuzug','🏠 Wohnzone fehlt','🏠 Zuzug'][S.dem]}${S.hunger?' · 🍽️ Hunger!':''}${evs?' · '+evs:''}${others.length?' · 🤝 '+others.join(', '):''}${net instanceof Online?` · <span data-tip="${esc(pingTip())}">📶 ${ping} ms${fps<25?' 🐌':''}</span>`:''}${S.sp<.9?' · 🐢 Zeitlupe':''}</small>`;
 netMsg(S.paused?'⏸️ Pausiert':$('net').textContent.startsWith('📡')?$('net').textContent:'');
 const B=[];let info='';
 let grp='';const add=(label,sub,fn,off,on)=>B.push({label,sub,fn,off,on,grp});
 const o=selObj();if(sel&&!o)sel=null;
 roleBar();
 if(mode){
  const d=BUILD[mode]||PAINT[mode];
  if(BUILD[mode])info=gh?(placeErr(gh.k,gh.x,gh.y)||`✓ ${d.n} hier loslassen`):`${d.i} ${d.n}: antippen oder mit dem Finger schieben, die Vorschau zeigt den Platz. Loslassen baut. ${d.d||''}`;
  else if(paint)info=`${d.i} ${paint.cells.filter(c=>paintOk(mode,c)).length} Felder${Object.keys(d.cost).length?' · je '+costStr(d.cost):''} – loslassen zum Planen`;
  else if(planCells().length){const n=planCells().length,c=planCost();info=`${d.i} ${n} Felder geplant${Object.keys(c).length?' · '+costStr(c):''}${can(st,c)?'':' · ❗ reicht nicht für alle'} – weiter ziehen, bauen oder verwerfen`}
  else info=`${d.i} ${d.n}: mit dem Finger ziehen. ${d.d} Zwei Finger verschieben die Karte.`;
  if(PAINT[mode]&&plan&&plan.segs.length){const c=planCost();
   add(`✓ ${mode==='clear'?'Abreißen':'Bauen'}`,Object.keys(c).length?costStr(c):`${planCells().length} Felder`,()=>{const cells=planCells();if(cells.length){cmd({c:'paint',k:mode,cells});snd.play('paint')}plan=null},!planCells().length);
   add('↶ Rückgängig','letzter Zug',()=>{plan.segs.pop()});
   add('✕ Verwerfen','nichts bauen',()=>{plan=null;mode=null;paint=null});
  }else add('✓ Fertig','',()=>{mode=null;paint=null;gh=null;plan=null});
 }else if(o&&sel.t==='p'){
  info=RL('priester')?`🔥 Der Priester. ${RL('priester')}`:'🔥 Priester · Boden oder Haus antippen: er geht hin, auch in Häuser hinein, und segnet die Familie. Soldaten in seiner Nähe heilt er.';
  if(!RL('priester')){
   add('🔥 Segnen',o.cd?`wieder in ${o.cd}s`:'Häuser im Umkreis 4',()=>cmd({c:'segen'}),!!o.cd);
   const h=[...BL.values()].filter(b=>b.k==='hut'&&!(b.ok&32)).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
   if(h)add('🏠 Hausbesuch','nächstes ungesegnetes Haus',()=>cmd({c:'pgo',x:h.x+.5,y:h.y+.5}));
   const rg=R.regs.find(r=>r.side===0&&r.men<r.max);if(rg)add('❤️ Zu den Verwundeten',`${rg.men}/${rg.max} Mann`,()=>cmd({c:'pgo',x:rg.x,y:rg.y}));
  }
  add('✕ Abwählen','',()=>sel=null);
 }else if(o&&sel.t==='r'){
  const mine=canCmdReg(o);
  info=`${o.side?'Germanen':'Regiment'} · ${o.men}/${o.max} Mann · Moral ${o.morale} %${o.rout?' · flieht':''}${mine?' · Boden antippen oder vom Regiment wegziehen (Ziel + Blickrichtung)':''}`;
  if(mine){for(const [k,f] of Object.entries(FORMS))add(`${k==='line'?'▬':'▲'} ${f.n}`,k==='line'?'hält stand':'stürmt stark',()=>cmd({c:'form',id:o.id,f:k}),false,o.form===k);
   add('🏠 Auflösen','Männer kehren heim',()=>{cmd({c:'disband',id:o.id});sel=null})}
  add('✕ Abwählen','',()=>sel=null);
 }else if(o){
  const d=BUILD[o.k];
  if(o.k==='hut'){
   const n={food:o.ok&1,health:o.ok&2,safety:o.ok&4,pottery:o.ok&8,joy:o.ok&16},next=LV[o.lv+1];
   info=`${LV[o.lv].n}${o.ok&32?' · ✨ gesegnet':''} · 👥 ${o.res}/${LV[o.lv].cap}`+(next?` · für ${next.n}: `+next.need.map(k=>(n[k]?'✅':'❌')+NEEDN[k]).join(' '):' · höchste Stufe');
  }else{
   info=`${d.i} ${d.n}${d.jobs?` · 👷 ${o.wk}/${d.jobs}`:''}${d.out?` · ${ICON[d.out]} ${o.prog*10} %`:''}${o.st?' · ⚠️ '+STN[o.st]:''}${d.d?' · '+d.d:''}`;
  }
  if(o.k==='tavern'){
   const od=S.ord.get(o.id)||[];
   info=`🍺 Schänke · Stimmung ${S.km} % · `+(!o.wk?'keine Arbeiter, keine Gäste':od.length?'Gäste wollen: '+od.map(([d,t])=>`${DRINK[d][0]} ${t}s`).join(' · '):'gerade kein Gast');
   if(RL('koebes'))info+=` · ${RL('koebes')}`;
   else if(o.wk){add('🍺 An die Theke','Gäste bedienen',()=>openTheke(o.id),false,true);for(const k of DK){const want=od.some(([d])=>d===k);add(`${DRINK[k][0]} ${DRINK[k][1]}`,`${st[k]} im Speicher${want?' · bestellt!':''}`,()=>cmd({c:'serve',b:o.id,d:k}),false,want)}}
  }
  if(o.k==='tavern'&&!RL('koebes'))add('🍺 Runde schmeißen',S.evs.festCool?`wieder in ${S.evs.festCool}s`:`${costStr(FEST.cost)} · ${FEST.dur} s zufriedener`,()=>cmd({c:'runde'}),!can(st,FEST.cost)||!!S.evs.festCool||!o.wk);
  if(o.k==='watch'&&!RL('feld'))add('🚩 Regiment aufstellen',`${costStr(REG.cost)} · ${REG.pop} Einwohner`,()=>cmd({c:'recruit',b:o.id}),!can(st,REG.cost)||S.pop<REG.pop+20||!o.wk);
  if((o.k==='market'||o.k==='harbor')&&S.evs.trader&&!RL('handel'))tradeButtons(add);
  if(o.k!=='altar'&&!RL('bau'))add('🧹 Abreißen','',()=>{cmd({c:'del',b:o.id});sel=null});
  add('✕ Abwählen','',()=>sel=null);
 }else if(menu==='build'){
  info='Gebäude auf die Karte ziehen oder antippen. Kreise zeigen, wie weit es versorgt.';
  const others=RK.filter(r=>r!==(myRole()||'bau')&&BK.some(k=>!BUILD[k].auto&&broleOf(k)===r));
  info+=` Weitere Gebäude bauen: ${others.map(r=>ROLES[r].i+' '+ROLES[r].n).join(', ')}.`;
  for(const [k,d] of Object.entries(BUILD).sort((a,b)=>BGRP.indexOf(BGR[a[0]])-BGRP.indexOf(BGR[b[0]]))){if(d.auto||broleOf(k)!==(myRole()||'bau'))continue;const once=d.ms&&[...BL.values()].some(b=>b.k===k);
   grp=BGR[k];add(`${d.i} ${d.n}`,once?'✅ gebaut':costStr(d.cost),()=>{mode=k;menu=null},once||!can(st,d.cost));B[B.length-1].dnd=k}
  grp='';add('↩ Zurück','',()=>menu=null);
 }else if(menu==='mil'){
  const own=R.regs.filter(r=>r.side===0),foe=R.regs.filter(r=>r.side===1);
  info=foe.length?`⚔️ ${foe.length} Kriegerhaufen der Germanen auf der Karte!`:'Regimenter stellst du am 🛡️ Wachposten auf.';
  own.forEach((r,i)=>add(`🚩 Regiment ${i+1}`,`${r.men} Mann · ${FORMS[r.form].n}${lobby&&lobby.seats[r.owner]?' · '+lobby.seats[r.owner].name:''}`,()=>{sel={t:'r',id:r.id};menu=null;focus(r.x,r.y)}));
  foe.forEach(r=>add('🪓 Germanen',`${r.men} Krieger`,()=>{focus(r.x,r.y);menu=null}));
  const w=[...BL.values()].find(b=>b.k==='watch');if(w)add('🛡️ Wachposten','',()=>{sel={t:'b',id:w.id};menu=null;focus(w.x,w.y)});
  add('↩ Zurück','',()=>menu=null);
 }else if(menu==='trade'){
  info=`🍷 Römischer Händler am ${BUILD[S.evs.tradeAt]?BUILD[S.evs.tradeAt].n:'Markt'} · noch ${S.evs.trader}s${S.evs.tradeAt==='market'?' · am Hafen gäbe es mehr':''}${RL('handel')?' · '+RL('handel'):''}`;
  if(!S.evs.trader)menu=null;
  if(!RL('handel'))tradeButtons(add);add('↩ Zurück','',()=>menu=null);
 }else{
  info=suggest();
  const role=myRole()||'bau',bl=[...BL.values()];
  if(!menuOpen){
   /* zu: nur ein schmaler Knopf, dazu nur das, was gerade wichtig ist */
   /* zu: nur, was die eigene Rolle gerade braucht – abgeleitet aus Tipp und offenen Aufgaben */
   const need=info+' '+(S.qs[role]||[]).filter(([,c,n])=>c<n).map(([t])=>t).join(' ');
   for(const k of ['road','zone','wall','dike'])if(broleOf(k)===role&&(role==='bau'&&k!=='dike'||need.includes(PAINT[k].i))&&can(st,PAINT[k].cost))
    add(`${PAINT[k].i} ${PAINT[k].n}`,costStr(PAINT[k].cost)+(k==='zone'?'':' je Feld'),()=>{mode=k;sel=null});
   for(const [k,d] of Object.entries(BUILD)){if(d.auto||broleOf(k)!==role||!need.includes(d.i)||d.ms&&bl.some(b=>b.k===k))continue;
    add(`${d.i} ${d.n}`,costStr(d.cost),()=>{mode=k;menu=null},!can(st,d.cost));B[B.length-1].dnd=k}
   if(role==='priester')add('🔥 Priester',S.pr&&S.pr.cd?`Segen in ${S.pr.cd}s`:'segnen und heilen',()=>{sel={t:'p',id:'pr'};if(R&&R.pr)focus(R.pr.x,R.pr.y)});
   if(role==='koebes'){const tv=bl.filter(b=>b.k==='tavern'),n=tv.reduce((a,b)=>a+(S.ord.get(b.id)||[]).length,0);
    if(tv.length)add('🍺 Theke',n?`${n} Gäste warten`:`⭐ ${S.fame} %`,()=>openTheke((tv.find(b=>(S.ord.get(b.id)||[]).length)||tv[0]).id),false,n>0);
    if(tv.length&&can(st,FEST.cost)&&!S.evs.fest&&!S.evs.festCool)add('🍺 Runde',costStr(FEST.cost),()=>cmd({c:'runde'}),false,true)}
   if(S.evs.trader&&(role==='handel'||role==='priester'))add('🍷 Händler',`noch ${S.evs.trader}s`,()=>menu='trade',false,true);
   if(S.evs.raid||role==='feld'&&bl.some(b=>b.k==='watch'))add('⚔️ Militär',`${R?R.regs.filter(r=>r.side===0).length:0} Regimenter`,()=>menu='mil',false,!!S.evs.raid);
   add('☰ Menü','alles andere',()=>menuOpen=true);
  }else{
  grp='🏗️ Bauen';
  for(const k of ['road','zone'])if(broleOf(k)===role)add(`${PAINT[k].i} ${PAINT[k].n}`,costStr(PAINT[k].cost)+(k==='road'?' je Feld':''),()=>{mode=k;sel=null});
  if(BK.some(k=>!BUILD[k].auto&&broleOf(k)===role))add('🏗️ Gebäude',BK.filter(k=>!BUILD[k].auto&&broleOf(k)===role).map(k=>BUILD[k].i).join(''),()=>menu='build');
  for(const k of ['wall','dike','clear'])if(broleOf(k)===role)add(`${PAINT[k].i} ${PAINT[k].n}`,k==='clear'?'':costStr(PAINT[k].cost)+' je Feld',()=>{mode=k;sel=null});
  if(role==='priester')add('🔥 Priester',S.pr&&S.pr.cd?`Segen in ${S.pr.cd}s`:'segnen und heilen',()=>{sel={t:'p',id:'pr'};if(R&&R.pr)focus(R.pr.x,R.pr.y)});
  if(role==='koebes'){const tv=bl.filter(b=>b.k==='tavern'),n=tv.reduce((a,b)=>a+(S.ord.get(b.id)||[]).length,0);
   add('🍺 Theke',tv.length?`${n} Gäste warten`:'noch keine',()=>openTheke((tv.find(b=>(S.ord.get(b.id)||[]).length)||tv[0]).id),!tv.length,n>0)}
  grp='🎭 Aktionen';
  if(S.evs.trader)add('🍷 Händler',`noch ${S.evs.trader}s`,()=>menu='trade',false,role==='handel');
  if(role==='koebes'&&bl.some(b=>b.k==='tavern'))add('🍺 Runde',S.evs.fest?`Fest läuft ${S.evs.fest}s`:S.evs.festCool?`wieder in ${S.evs.festCool}s`:costStr(FEST.cost),()=>cmd({c:'runde'}),!can(st,FEST.cost)||!!S.evs.festCool,!!S.evs.fest||myRole()==='koebes'&&can(st,FEST.cost)&&!S.evs.festCool);
  add('⚔️ Militär',`${R?R.regs.filter(r=>r.side===0).length:0} Regimenter`,()=>menu='mil',false,!!S.evs.raid);
  grp='🏛️ Stadt';
  add(`🗺️ ${overlay?OVN[overlay]:'Ansicht'}`,'Versorgung, Wasser …',()=>{overlay=OVL[(OVL.indexOf(overlay)+1)%OVL.length]},false,!!overlay);
  add('🏛️ Ziele',`${MSK.filter(k=>S.ms[k]).length}/${MSK.length} Meilensteine`,showGoals);
  add(S.paused?'▶️ Weiter':'⏸️ Pause','',()=>cmd({c:'pause'}));
  add(snd.on?'🔊 Ton':'🔇 Ton aus',snd.on?'antippen = aus':'antippen = an',()=>{snd.on=!snd.on},false,false);
  add(music.on?'🎵 Musik':'🎵 Musik aus',music.on?'antippen = aus':'antippen = an',()=>{music.on=!music.on},false,false);
  grp='';add('✕ Menü zu','',()=>menuOpen=false);
  }
 }
 if(histQ.length&&ov.style.display!=='flex')showHist(histQ.shift());
 else if(net instanceof Online&&!myRole()&&!rolePrompted&&ov.style.display!=='flex'){rolePrompted=true;showRoles()}
 /* Hotkeys: feste Tasten für Standardknöpfe, sonst der Reihe nach 1–9, 0, X, C, V, B, N */
 {const pool=[...'1234567890XCVBN'];
  for(const b of B){b.hk=/Zurück|Abwählen|Verwerfen|Menü zu/.test(b.label)?'Esc':/^✓/.test(b.label)?'↵':/Rückgängig/.test(b.label)?'Z':/Pause|Weiter/.test(b.label)?'P':/Ton/.test(b.label)?'T':/^☰/.test(b.label)?'Q':null}
  for(const b of B)if(!b.hk&&!b.off)b.hk=pool.shift()||null}
 const key=info+B.map(b=>b.hk+b.grp+b.label+b.sub+!!b.off+!!b.on).join('|');
 if(key===lastUI)return;lastUI=key;
 $('info').textContent=info;const box=$('btns');box.textContent='';
 let lg='';for(const b of B){if(b.grp&&b.grp!==lg){const h=document.createElement('div');h.className='gl';h.textContent=b.grp;box.appendChild(h)}lg=b.grp;const e=document.createElement('button');e.innerHTML=b.label+(b.sub?`<small>${b.sub}</small>`:'');e.disabled=!!b.off;if(b.hk&&!b.off){e.dataset.hk=b.hk;e.insertAdjacentHTML('beforeend',`<kbd>${b.hk}</kbd>`)}if(b.on)e.className='on';{const t=b.tip||(b.dnd&&buildTip(b.dnd));if(t)e.dataset.tip=t}e.onclick=()=>{if(dndDone){dndDone=false;return}snd.play(/Zurück|Abwählen|Verwerfen|Menü zu/.test(b.label)?'back':'tap');b.fn();if(mode||sel)menuOpen=false;lastUI='';ui()};if(b.dnd&&!b.off){e.style.touchAction='none';e.onpointerdown=ev=>dndStart(ev,b.dnd,b.fn)}box.appendChild(e)}
}
function tradeButtons(add){
 const f=S.evs.tradeAt==='harbor'?1:.6;
 TRADES.forEach((t,i)=>{const get=Object.fromEntries(Object.entries(t.get).map(([k,v])=>[k,Math.max(1,Math.round(v*f))]));
  add(`${costStr(t.give)} → ${costStr(get)}`,Object.keys(get).map(k=>GNAME[k]).join(', '),()=>cmd({c:'trade',i}),!can(S.st,t.give))});
}
/* Antippen im Bildraum */
function regAt(px,py){let r=null,bd=26+14/cam.z;for(const u of R.regs){const [ux,uy]=iso(u.x,u.y),d=Math.hypot(px-ux,py-(uy-10));if(d<bd){bd=d;r=u}}return r}
function tap(px,py){
 if(!S||!R)return;
 const [fx,fy]=toWorld(px,py),x=Math.floor(fx),y=Math.floor(fy);if(!inb(x,y))return;
 const r=regAt(px,py),cur=selObj();
 if(R.pr){const [qx,qy]=iso(R.pr.x,R.pr.y);if(Math.hypot(px-qx,py-(qy-12))<22){sel={t:'p',id:'pr'};menu=null;return}}
 if(sel&&sel.t==='p'){if(RL('priester')){say(RL('priester'));sel=null;return}cmd({c:'pgo',x:fx,y:fy});fxText(fx,fy,10,'🔥','#ffe066');return}
 if(r&&!(cur&&sel.t==='r'&&r.side===1&&canCmdReg(cur))){sel={t:'r',id:r.id};menu=null;return}
 if(cur&&sel.t==='r'&&canCmdReg(cur)){
  const tx=r?r.x:fx,ty=r?r.y:fy,dx=tx-cur.x,dy=ty-cur.y,l=Math.hypot(dx,dy)||1;
  cmd({c:'reg',id:cur.id,x:tx,y:ty,fx:dx/l,fy:dy/l});TGT.set(cur.id,[tx,ty]);fxText(tx,ty,10,r?'⚔️':'🚩','#ffe066');return;
 }
 const b=TB[id(x,y)]?BL.get(TB[id(x,y)]):buildingAt([...BL.values()],px,py);
 if(b){sel={t:'b',id:b.id};menu=null}else sel=null;
}
const ptr=new Map();let moved=0,pinch=0,ang=null,mid=null,down=null;
/* Zwei Finger: Drehen und Kippen erst ab klarer Absicht (7° bzw. 30 px). Fingerzittern beim Zoomen
   hat sonst jedes Mal den vorgerenderten Boden ungültig gemacht – danach hing das Bild (und der Ping) kurz. */
let gA=0,gT=0,gZ=0,rotOn=false,tiltOn=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function zoomAt(px,py,f){const nz=clamp(cam.z*f,ZMIN,GFX.zoomMax),cx=px-vw/2,cy=py-vh/2;cam.x+=cx/cam.z-cx/nz;cam.y+=cy/cam.z-cy/nz;cam.z=nz}
function placeGhost(){const q=gh;gh=null;finger=null;const e=placeErr(q.k,q.x,q.y);if(e){say(e);snd.play('fail')}else{cmd({c:'build',k:q.k,x:q.x,y:q.y});const s=BUILD[q.k].s;fxAt(q.x+s/2,q.y+s/2,4,16,{c:'#c8a070',s:1.3,up:1.4,g:4,l:.7,r:2.5});mode=null}lastUI='';ui()}
const cellAt=(px,py)=>{const [wx,wy]=scrToWorld(px,py);return[Math.floor(wx),Math.floor(wy)]};
cv.addEventListener('pointerdown',e=>{if(flyDown(e))return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.offsetX,e.offsetY]);clearTimeout(holdT);gh=null;
 if(ptr.size===1){moved=0;down=[e.offsetX,e.offsetY];
  if(mode&&PAINT[mode]){const [x,y]=cellAt(e.offsetX,e.offsetY);paint={k:mode,x0:x,y0:y,cells:cellsOf(mode,x,y,x,y)}}
  else if(mode&&S)gh=ghostAt(e.offsetX,e.offsetY,mode,0);
  else{const cx=e.clientX,cy=e.clientY,ox=e.offsetX,oy=e.offsetY;holdT=setTimeout(()=>{if(moved>8||ptr.size!==1)return;const h=explainAt(ox,oy);if(h)showTip(h,cx,cy)},450);
   const o=selObj();if(o&&sel.t==='r'&&canCmdReg(o)){const [sx,sy]=iso2scr(...iso(o.x,o.y));if(Math.hypot(sx-e.offsetX,sy-e.offsetY)<50)drag={sx,sy,to:null}}}
 }else{moved=99;paint=null;drag=null}pinch=0;ang=null;mid=null;gA=0;gT=0;gZ=0;rotOn=tiltOn=false});
cv.addEventListener('pointermove',e=>{if(flyMove(e))return;
 const p=ptr.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];ptr.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(ptr.size===1){moved+=Math.abs(dx)+Math.abs(dy);
  if(paint){const [x,y]=cellAt(e.offsetX,e.offsetY);paint.cells=cellsOf(paint.k,paint.x0,paint.y0,x,y);return}
  if(drag){if(moved>10)drag.to=[e.offsetX,e.offsetY];return}
  if(gh){gh=ghostAt(e.offsetX,e.offsetY,gh.k,e.pointerType!=='mouse'?Math.min(LIFT,moved*5):0);edge=[e.offsetX,e.offsetY];return}
  if(moved>8&&!gh){clearTimeout(holdT);cam.x-=dx/cam.z*GFX.pan;cam.y-=dy/cam.z*GFX.pan}return}
 gh=null;
 const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 if(pinch&&d>0){zoomAt(m[0],m[1],d/pinch);gZ+=Math.abs(Math.log(d/pinch))}
 if(ang!==null&&!flying()){let da=an-ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;
  if(!rotOn){gA+=da;rotOn=Math.abs(gA)>.12;da=0}
  if(da){  /* um die Fingermitte drehen: der Punkt darunter bleibt liegen */
  const [wx,wy]=scrToWorld(m[0],m[1]);VIEW.a+=da;const [ix,iy]=iso(wx,wy);cam.x=ix-(m[0]-vw/2)/cam.z;cam.y=iy-(m[1]-vh/2)/cam.z}}
 /* zwei Finger gemeinsam: im Malmodus verschieben, sonst neigen */
 if(mid){if(mode){cam.x-=(m[0]-mid[0])/cam.z;cam.y-=(m[1]-mid[1])/cam.z}else if(!tiltOn){gT+=m[1]-mid[1];tiltOn=Math.abs(gT)>30&&!rotOn&&gZ<.2}else{const [wx,wy]=scrToWorld(m[0],m[1]);VIEW.k=clamp(VIEW.k+(m[1]-mid[1])*.005,.4,1.3);const [ix,iy]=iso(wx,wy);cam.x=ix-(m[0]-vw/2)/cam.z;cam.y=iy-(m[1]-vh/2)/cam.z}}
 pinch=d;ang=an;mid=m;
});
cv.addEventListener('pointerup',e=>{if(flyUp(e))return;
 clearTimeout(holdT);
 if(ptr.size===1&&paint){const cells=paint.cells.filter(c=>paintOk(paint.k,c));if(cells.length){if(!plan||plan.k!==paint.k)plan={k:paint.k,segs:[]};plan.segs.push(cells)}else{say('Hier geht das nicht.');snd.play('fail')}paint=null;lastUI='';ui()}
 else if(ptr.size===1&&drag&&drag.to){const o=selObj();if(o){const [tx,ty]=scrToWorld(drag.to[0],drag.to[1]),dx=tx-o.x,dy=ty-o.y,l=Math.hypot(dx,dy)||1;cmd({c:'reg',id:o.id,x:tx,y:ty,fx:dx/l,fy:dy/l});TGT.set(o.id,[tx,ty])}}
 else if(ptr.size===1&&gh){placeGhost()}
 else if(ptr.size===1&&moved<=8&&!tipShown){tap(...scr2iso(e.offsetX,e.offsetY));lastUI='';ui()}
 drag=null;gh=null;finger=null;edge=null;ptr.delete(e.pointerId)});
cv.addEventListener('wheel',e=>{e.preventDefault();if(flying()){const dy=e.deltaY*(e.deltaMode===1?33:1);bird.altShare=bird.altShare+dy*.0012;return}const dy=e.deltaY*(e.deltaMode===1?33:1);zoomAt(e.offsetX,e.offsetY,Math.exp(-dy*.0015))},{passive:false});
cv.addEventListener('pointercancel',e=>{FP.delete(e.pointerId);stkShow();clearTimeout(holdT);paint=null;drag=null;gh=null;ptr.delete(e.pointerId)});

/* ---------- Grafik-Einstellungen ---------- */
function gfxRow(id,label,min,max,step,val,fmt){return`<label class="gr"><span>${label} <b id="${id}v">${fmt(val)}</b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`}
const pctf=v=>Math.round(v*100)+' %';
function buildGfxPanel(){
 const p=$('gfxp');
 p.innerHTML=`<div class="gh2">⚙️ Grafik <button id="gfxX" class="mini alt">✕</button></div>
 ${gfxRow('gTilt','Kamera-Neigung',.5,1.3,.02,GFX.tilt,pctf)}
 ${gfxRow('gZoom','Start-Zoom',.4,2,.05,cam.z,v=>v.toFixed(2)+'×')}
 ${gfxRow('gZmax','Max. Zoom',1,3,.1,GFX.zoomMax,v=>v.toFixed(1)+'×')}
 ${gfxRow('gPan','Wisch-Tempo',.4,2.5,.1,GFX.pan,v=>v.toFixed(1)+'×')}
 <div class="gr"><span>Drehen</span></div>
 <div class="grow"><button id="rl" class="mini alt">↺ 45°</button><button id="rr" class="mini alt">↻ 45°</button><button id="rz" class="mini alt">🧭 Nord</button></div>
 <label class="gc"><input type="checkbox" id="gGrid" ${GFX.grid?'checked':''}> Feldgitter</label>
 <label class="gc"><input type="checkbox" id="gSh" ${GFX.shadows?'checked':''}> Schatten</label>
 <label class="gr"><span>Detail</span><select id="gDet"><option value="0.5">niedrig</option><option value="1">normal</option><option value="1.5">hoch</option></select></label>
 ${gfxRow('gVol','🔊 Lautstärke',0,1,.05,snd.vol,pctf)}
 ${gfxRow('gMus','🎵 Musik',0,1,.05,music.vol,pctf)}
 <button id="gRes" class="mini alt">Standard wiederherstellen</button>`;
 $('gDet').value=String(GFX.detail);
 const sl=(id,f,fn)=>{$(id).oninput=e=>{const v=+e.target.value;fn(v);$(id+'v').textContent=f(v);saveGfx()}};
 sl('gTilt',pctf,v=>{GFX.tilt=v;VIEW.k=v;groundDirty()});
 sl('gZoom',v=>v.toFixed(2)+'×',v=>{cam.z=v});
 sl('gZmax',v=>v.toFixed(1)+'×',v=>{GFX.zoomMax=v;if(cam.z>v)cam.z=v});
 sl('gVol',pctf,v=>{snd.vol=v;snd.play('tap')});
 sl('gMus',pctf,v=>{music.vol=v});
 sl('gPan',v=>v.toFixed(1)+'×',v=>{GFX.pan=v});
 $('gGrid').onchange=e=>{GFX.grid=e.target.checked;groundDirty();saveGfx()};
 $('gSh').onchange=e=>{GFX.shadows=e.target.checked;saveGfx()};
 $('gDet').onchange=e=>{GFX.detail=+e.target.value;groundDirty();saveGfx()};
 $('rl').onclick=()=>{VIEW.a-=Math.PI/4};$('rr').onclick=()=>{VIEW.a+=Math.PI/4};$('rz').onclick=()=>{VIEW.a=0};
 $('gRes').onclick=()=>{const [wx,wy]=toWorld(cam.x,cam.y);Object.assign(GFX,GFX_DEF);focus(wx,wy);saveGfx();VIEW.a=0;VIEW.k=GFX.tilt;cam.z=GFX.zoom;groundDirty();buildGfxPanel()};
 $('gfxX').onclick=()=>p.style.display='none';
}
$('gfxBtn').onclick=()=>{const p=$('gfxp');if(p.style.display==='block'){p.style.display='none';return}buildGfxPanel();p.style.display='block'};

/* ---------- Menüs ---------- */
/* ---------- Theke: Metaspiel des Köbes ---------- */
let kOpen=null,lastTK='';
const GUEST=['🧔','👩','👴','👵','🧑','👨‍🦰'];
let zapf=null;
const tvOf=id=>S&&S.tv.get(id)||{mood:S?S.km:50,combo:0,verz:0,lied:0,kz:[]};
function openTheke(id){kOpen=id;sel=null;menuOpen=false;lastTK='';theke()}
function closeTheke(){kOpen=null;$('theke').style.display='none';lastUI='';if(zapf){zapf.stop();zapf=null}}
/* Zapfen: Pixel-Theke bleibt stehen, nur die Knöpfe darunter werden neu gebaut */
function zapfOn(el){
 if(zapf)return;const z=document.createElement('div');z.className='tk-zapf';el.append(z);
 zapf=mountZapf(z,{
  state:()=>tvOf(kOpen),
  blocked:()=>{const b=BL.get(kOpen);if(!b||!b.wk)return'Keine Arbeiter in der Schänke.';if(roleLock(S.roles,me,'koebes'))return'Nur der 🍺 Köbes darf zapfen.';
   if(S.st.beer<1)return'Dat Fass es leer! Erst Bier brauen.';if(tvOf(kOpen).kz.length>=KRANZ)return'Dä Kranz es voll! Mit 🍻 Kranz rumgehen.';return''},
  done:q=>{cmd({c:'zapf',b:kOpen,q});snd.play(q>=.85?'up':q>=.35?'tap':'fail')},
  sound:n=>snd.play(n)});
}
function theke(){
 const b=BL.get(kOpen),el=$('theke');if(!b||b.k!=='tavern'||!S){closeTheke();return}
 const od=S.ord.get(b.id)||[],t=tvOf(b.id),st=S.st,beers=od.filter(([d])=>d==='beer').length,kz=t.kz.length;
 const key=JSON.stringify([od,t,st.beer,st.roman,st.bread,st.fish,S.fame,b.wk]);if(key===lastTK&&el.style.display==='flex')return;lastTK=key;
 const fam=FAME.find(([f])=>S.fame>=f)[1],face=t.mood>=75?'🥳':t.mood>=50?'🙂':t.mood>=30?'😐':'😠';
 el.style.display='flex';
 let ui=el.querySelector('.tk-ui');if(!ui){ui=document.createElement('div');ui.className='tk-ui';el.append(ui)}
 zapfOn(el);
 ui.innerHTML=`<div class="tk-head"><b>🍺 Schänke</b><button class="tk-x" data-a="x">✕</button></div>
 <div class="tk-bar"><span>${face} Stimmung</span><i><em style="width:${t.mood}%;background:${t.mood>=60?'#4caf50':t.mood>=30?'#e0a030':'#d04030'}"></em></i><b>${t.mood} %</b></div>
 <div class="tk-bar"><span>⭐ Beliebtheit</span><i><em style="width:${S.fame}%;background:#e8c040"></em></i><b>${S.fame} %</b></div>
 <p class="tk-sub">${fam>1?`Köln ist beliebt: ${fam} Familien je Zuzug`:'Bessere Stimmung → Köln wird beliebter → mehr Zuzug'}${t.combo>=3?` · 🔥 ${t.combo} in Folge`:''}</p>
 <div class="tk-guests">${!b.wk?'<p>Keine Arbeiter in der Schänke – keine Gäste.</p>':od.length?od.map(([d,s],i)=>`<button class="tk-g${s<=5?' hurry':''}" data-a="s" data-d="${d}" ${st[d]<1&&!(d==='beer'&&kz)?'disabled':''}><span>${GUEST[(b.id+i)%GUEST.length]}</span><big>${DRINK[d][0]}</big><i><em style="width:${Math.min(100,s/24*100)}%"></em></i>${st[d]<1&&!(d==='beer'&&kz)?'<small>alle!</small>':''}</button>`).join(''):'<p>Gerade kein Gast. Gleich kommt wer.</p>'}</div>
 <div class="tk-act">
  <button data-a="k" ${beers&&st.beer+kz>=beers?'':'disabled'}>🍻 Kranz<small>${beers} Kölsch auf einmal${kz?` · ${Math.min(kz,beers)} gezapft`:''}</small></button>
  <button data-a="v" ${t.verz?'disabled':''}>🗣️ Verzällche<small>${t.verz?`in ${t.verz} s`:'+Stimmung, Gäste warten länger'}</small></button>
  <button data-a="l" ${t.lied||t.mood<KACT.lied.need?'disabled':''}>🎶 Lied<small>${t.lied?`in ${t.lied} s`:t.mood<KACT.lied.need?`ab ${KACT.lied.need} % Stimmung`:'ganze Stadt singt mit'}</small></button>
 </div>
 <p class="tk-sub">Vorrat: ${DK.map(k=>`${DRINK[k][0]} ${st[k]}`).join(' · ')} · Gast antippen = bedienen (Kölsch erst aus dem Kranz)</p>`;
 /* Tippen wirkt schon beim Berühren: die Theke baut sich jede Sekunde neu, ein Klick ginge sonst verloren */
 el.onpointerdown=ev=>{const e=ev.target.closest('button');if(!e||e.disabled)return;ev.preventDefault();const a=e.dataset.a;
  if(a==='x'){snd.play('back');closeTheke();return}
  if(a==='s'){cmd({c:'serve',b:b.id,d:e.dataset.d});snd.play('tap')}
  else if(a==='k'){cmd({c:'kranz',b:b.id});snd.play('prost')}
  else if(a==='v'){cmd({c:'verz',b:b.id});snd.play('tap')}
  else if(a==='l'){cmd({c:'lied',b:b.id});snd.play('goal')}
  e.disabled=true;e.classList.add('done')};
}
const ov=$('ov'),hideOv=()=>{ov.style.display='none';lastUI=''};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function showStart(err){
 ov.style.display='flex';
 const saved=(()=>{try{const s=JSON.parse(localStorage[SAVE]||'null');return s&&s.v===VERSION?s:null}catch{return null}})();
 ov.innerHTML=`<div>
 <h1>🏛️ Ewig Kölle</h1>
 <p>Ihr seid Köln. Führt die Stadt vom Dorf der Ubier am Rhein bis zu dem, was sie heute ist – und weiter.</p>
 <p><b>Epoche 1: Die Ubier</b> (38 v. Chr.). Baut Wege und Wohnzonen, versorgt eure Bewohner und trotzt Hochwasser und Germanen.</p>
 ${err?`<p class="err">${esc(err)}</p>`:''}
 <input id="name" maxlength="16" placeholder="Dein Name" value="${esc(name)}">
 <button id="host">🌐 Neues Köln online gründen</button>
 <div class="row"><input id="code" maxlength="8" placeholder="CODE" autocapitalize="characters" value="${esc(new URLSearchParams(location.search).get('r')||'')}"><button id="join" class="alt">Beitreten</button></div>
 ${saved?`<button id="cont" class="alt">🧍 Allein weiterspielen <small>${yearStr(yearOf(saved.time))}</small></button>`:''}
 <button id="solo" class="alt">🧍 ${saved?'Neues Köln allein':'Allein spielen'}</button>
 <details><summary>So geht’s</summary>
 <p><b>Wege 🛣️ und Wohnzonen 🏠</b> mit dem Finger ziehen. An Wegen ziehen Ubier ein, wenn genug Fisch oder Brot im Speicher liegt.</p>
 <p><b>Häuser steigen auf</b> (Hütte → Langhaus → Großes Langhaus), wenn sie Nahrung, Wasser 💧, Sicherheit 🛡️ und später Keramik 🏺 haben. Tippe ein Haus an, um zu sehen, was fehlt.</p>
 <p><b>Träger</b> bringen alle Waren zum Speicher 📦 – kurze Wege machen die Stadt schneller.</p>
 <p><b>Ereignisse:</b> Rheinhochwasser (Dämme ⛰️ helfen), Germanen-Überfälle, Missernten und römische Händler.</p>
 <p><b>Kampf:</b> Regimenter am Wachposten aufstellen. Antippen, dann Ziel antippen oder vom Regiment wegziehen – so legst du auch die Blickrichtung fest. Angriffe in Flanke oder Rücken treffen doppelt.</p>
 <p><b>Online:</b> Bis zu 5 Spieler bauen gemeinsam an einem Köln. Es läuft, solange einer da ist, und bleibt für immer gespeichert.</p>
 </details></div>`;
 const nm=()=>{name=$('name').value.trim().slice(0,16);localStorage.kd_name=name};
 $('host').onclick=async()=>{nm();const r=await fetch('/api/new').then(r=>r.json()).catch(()=>null);if(!r)return showStart('Server nicht erreichbar.');connect(r.code)};
 $('join').onclick=()=>{nm();const c=$('code').value.trim().toUpperCase();if(/^[A-Z0-9]{4,8}$/.test(c))connect(c);else showStart('Bitte den Code eingeben.')};
 if(saved)$('cont').onclick=()=>{nm();hideOv();resize();introShown=true;net=new Local(false)};
 $('solo').onclick=()=>{nm();hideOv();resize();net=new Local(true)};
}
function connect(code){
 history.replaceState(null,'',`?r=${code}`);
 localStorage.ek_last=code;
 net=new Online(code);
 ov.style.display='flex';ov.innerHTML=`<div><h1>🏛️ Verbinde …</h1></div>`;
}
function showLobby(){
 if(!(net instanceof Online))return;
 const code=net.code,link=`${location.origin}/?r=${code}`;
 ov.style.display='flex';
 ov.innerHTML=`<div><h1>🏛️ Euer Köln</h1><p>Bis zu 5 Spieler. Schick den Code oder Link – man kann auch später jederzeit dazukommen.</p>
 <div class="code">${code}</div>
 <button id="share" class="alt">🔗 Link teilen</button>
 <ul>${lobby.seats.map((s,i)=>`<li>${s.on?'🟢':'⚪'} ${esc(s.name)}${i===me?' (du)':''}</li>`).join('')}</ul>
 <button id="start">▶️ Köln gründen</button>
 <button id="back" class="alt">Zurück</button></div>`;
 $('share').onclick=()=>navigator.share?navigator.share({title:'Ewig Kölle',text:`Bau mit mir Köln! Code ${code}`,url:link}).catch(()=>{}):navigator.clipboard.writeText(link).then(()=>say('Link kopiert'));
 $('start').onclick=()=>net.send({t:'start'});
 $('back').onclick=()=>{net.dead=1;net.ws.close();net=null;history.replaceState(null,'','/');showStart()};
}
function showRoles(){
 const taken=S?S.roles:[];
 ov.style.display='flex';
 ov.innerHTML=`<div class="tree"><h1>📜 Rollen & Aufgaben</h1><p>Nur wer gerade eine Rolle spielt, darf ihre Arbeit tun. Wechsel jederzeit oben in der Leiste. Jede Rolle hat zwei Aufgaben; erledigte bringen Waren und Ansehen ⭐.</p>
 ${RK.map(k=>{const who=lobby?taken.map((r,i)=>r===k&&i!==me&&lobby.seats[i]?lobby.seats[i].name:null).filter(Boolean):[];
  return`<button class="${myRole()===k?'':'alt'}" data-r="${k}">${ROLES[k].i} ${ROLES[k].n}<small>${{bau:'Wege, Wohnzonen, Versorgung, Meilenstein-Bauten',handel:'Nahrung, Warenketten, Handel mit Römern',feld:'Wachposten, Regimenter, Wall, Verteidigung',priester:'läuft durch die Stadt und in die Häuser, segnet und heilt. Brunnen, Ara Ubiorum',koebes:'bedient die Gäste in der Schänke (Minispiel), Feste, Zufriedenheit. Mit Sprüchen'}[k]}${who.length?' · auch: '+who.join(', '):''} · ⭐ ${S&&S.rep[k]||0}</small></button>`+((S&&S.qs[k])||[]).map(([t,c,n])=>`<span class="chip ${c>=n?'done':'open'}">${t}<small>${c}/${n}</small></span>`).join('')}).join('')}
 <button id="closeTree" class="alt">Zurück zur Stadt</button>
 </div>`;
 ov.querySelectorAll('button[data-r]').forEach(b=>b.onclick=()=>{cmd({c:'role',r:b.dataset.r});mode=null;menu=null;sel=null;hideOv()});$('closeTree').onclick=hideOv;
}
/* ---------- Rollenleiste: wechseln, eigene Aufgaben, rote Zahl = dort drängt etwas ---------- */
function urgent(r){
 const bl=[...BL.values()],v=S.val;
 if(r==='bau')return S.dem===1?1:0;
 if(r==='handel')return S.evs.trader?1:0;
 if(r==='feld')return S.evs.raid?1:0;
 if(r==='priester')return (R?R.regs.filter(g=>g.side===0&&g.men<g.max).length:0)+(v.happy<.4?1:0);
 if(r==='koebes')return bl.filter(b=>b.k==='tavern').reduce((n,b)=>n+(S.ord.get(b.id)||[]).length,0);
 return 0;
}
let lastRB='';
function roleBar(){
 const role=myRole()||'bau',qs=S.qs[role]||[],u=RK.map(urgent);
 const key=role+u.join()+JSON.stringify(qs)+(role==='koebes'?S.fame:'');if(key===lastRB)return;lastRB=key;
 const el=$('roles');el.textContent='';
 const q=document.createElement('div');q.className='rq';
 q.innerHTML=`<b>${ROLES[role].i} ${ROLES[role].n}</b>`+(qs.length?qs.map(([t,c,n])=>`<span class="${c>=n?'ok':''}">${esc(t)} <em>${c}/${n}</em></span>`).join(''):'<span>gerade keine Aufgabe</span>')+(role==='koebes'?`<span>⭐ Beliebtheit ${S.fame} %</span>`:'');
 q.onclick=showRoles;el.appendChild(q);
}
function showGoals(){
 let h=`<div class="tree"><h1>🏛️ Epoche 1: Die Ubier</h1><p>${yearStr(yearOf(S.ts))}. Erreicht alle Meilensteine, dann wird aus dem Oppidum Ubiorum die römische Colonia.</p>`;
 for(const k of MSK)h+=`<h2>${S.ms[k]?'✅':'⬜'} ${MSN[k]}</h2><p><small>${k==='wall'?`${S.wall}/40 Wallfelder · `:k==='pop'?`${S.pop}/1000 Einwohner · `:k==='altar'?`${BUILD.altar.d} · ${costStr(BUILD.altar.cost)} · `:`${costStr(BUILD.harbor.cost)} · `}${HIST[k][1]}</small></p>`;
 h+=`<h2>${S.era?'👑':'🔒'} Danach: Colonia Claudia Ara Agrippinensium</h2><p><small>${S.era?HIST.agrippina[1]:'Wird freigeschaltet, wenn alle Meilensteine erreicht sind.'}</small></p>`;
 h+=`<h2>🔭 Fernziele</h2><p><small>⛪ Den Dom bauen (ab dem Mittelalter, über mehrere Epochen) · 🌍 Welthauptstadt werden</small></p>`;
 h+='<button id="closeTree">Zurück zur Stadt</button></div>';
 ov.style.display='flex';ov.innerHTML=h;$('closeTree').onclick=hideOv;
}
function showHist(k){
 const h=HIST[k];if(!h)return;
 ov.style.display='flex';
 ov.innerHTML=`<div class="hist"><h1>📜 ${esc(h[0])}</h1><p>${esc(h[1])}</p><button id="histOk">Weiter</button></div>`;
 $('histOk').onclick=hideOv;
}

/* ---------- Vogelflug ---------- */
const gyro=new Gyro();if(location.hash==='#debug')window.__gy=gyro; /* nur zum Testen */
let fly=localStorage.ek_fly!=='0',bird=null,birdSent=0;
let steer=STEERS[localStorage.ek_steer]?localStorage.ek_steer:'daumen';
let wende=localStorage.ek_wende==='1';   /* Wendekreis: standardmäßig aus */
const OB=new Map();   /* Vögel der Mitspieler: Platz → {b,t} */
const FP=new Map();   /* Finger im Flug: id → {side,ox,oy,x,y,t0,moved} */
const keys=new Set();
const KMH=5.4;        /* 1 Feld/s ≈ 5,4 km/h (1 Feld ≈ 1,5 m) */
const flying=()=>fly&&!!S&&!!bird;
const frozen=()=>!!mode||ov.style.display==='flex'||ov.style.display==='block';
const needGyro=()=>steer!=='daumen';
function ensureBird(){
 if(bird||!S)return;
 const k=BIRDS[localStorage.ek_bird]?localStorage.ek_bird:'taubos',[x,y]=toWorld(cam.x,cam.y);
 bird=new Bird(k,x,y);if(location.hash==='#debug')window.__bird=bird;
}
function setFly(on){
 fly=on;localStorage.ek_fly=on?'1':'0';document.body.classList.toggle('fly',on);$('flyBtn').textContent=on?'🗺️':'🐦';
 if(on){bird=null;ensureBird();if(needGyro())gyro.enable()}else{FP.clear();stkShow()}
}
$('flyBtn').onclick=()=>setFly(!fly);
$('birdBtn').onclick=()=>showBirds();
function showBirds(){
 const help={daumen:'👈 Linker Daumen zeigt, wohin es geht. Weit raus = schnell.<br>👉 Rechts: Flughöhe (oben = Überblick).',
  neigen:'📱 Handy kippen wie eine Murmel: dahin fliegt der Vogel.<br>👉 Rechts: Flughöhe. Der Daumen geht auch.',
  lenkrad:'📱 Handy wie ein Lenkrad drehen = Kurve (wie im Köln-Heli).<br>👉 Rechts: Tempo. 👈 Daumen hoch/runter = Höhe.'};
 ov.innerHTML=`<div><h1>Welcher Vogel bist du?</h1>
 <div class="row">${Object.entries(STEERS).map(([k,n])=>`<button class="${steer===k?'':'alt'}" data-s="${k}" style="font-size:13px;padding:6px 4px">${n}</button>`).join('')}</div>
 ${steer!=='lenkrad'?`<button id="wende" class="${wende?'':'alt'}" style="font-size:13px;padding:6px">🔄 Wendekreis: ${wende?'an (Kurven mit Schwung)':'aus (sofort in Daumenrichtung)'}</button>`:''}
 <p style="margin-top:8px">${help[steer]}<br>👆 Kurz tippen = auswählen. Loslassen = der Vogel macht sein Ding.</p>
 ${BIRD_KEYS.map(k=>`<button class="${bird&&bird.kind===k?'':'alt'}" data-b="${k}">${BIRDS[k].i} ${BIRDS[k].n}<small>${BIRDS[k].d}</small></button>`).join('')}</div>`;
 ov.style.display='flex';
 if($('wende'))$('wende').onclick=()=>{wende=!wende;localStorage.ek_wende=wende?'1':'0';showBirds()};
 ov.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{steer=b.dataset.s;localStorage.ek_steer=steer;if(needGyro()){gyro.enable();gyro.calibrate(true)}showBirds()});
 ov.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{localStorage.ek_bird=b.dataset.b;if(bird)bird.set(b.dataset.b);$('birdBtn').textContent=BIRDS[b.dataset.b].i;if(needGyro()){gyro.enable();gyro.calibrate(true)}hideOv()});
}
$('top').addEventListener('click',e=>{if(e.target.closest('[data-act=roles]'))showRoles()});
/* Leertaste an der Theke = Zapfhahn gedrückt halten */
addEventListener('keydown',e=>{if(kOpen&&zapf&&e.code==='Space'){e.preventDefault();if(!e.repeat)zapf.press(true)}});
addEventListener('keyup',e=>{if(zapf&&e.code==='Space'){e.preventDefault();zapf.press(false)}});
/* Hotkeys für die Knöpfe unten (Tastennamen stehen auf den Knöpfen) */
function hotkey(e){
 if(e.ctrlKey||e.metaKey||e.altKey||ov.style.display==='flex')return false;
 const c=e.code,k=c==='Escape'?'Esc':c==='Enter'||c==='NumpadEnter'?'↵':/^(Digit|Numpad)\d$/.test(c)?c.slice(-1):/^Key[A-Z]$/.test(c)?c[3]:'';
 if(kOpen&&k){if(k==='Esc'){closeTheke();return true}const gs=[...document.querySelectorAll('#theke .tk-g:not(:disabled)')],a={K:'k',V:'v',L:'l'}[k];
  const pd=e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(/\d/.test(k)&&gs[+k-1]){pd(gs[+k-1]);return true}if(a){const b=document.querySelector(`#theke button[data-a=${a}]:not(:disabled)`);if(b)pd(b);return true}}
 if(k==='M'){$('flyBtn').click();return true}
 if(!document.querySelector('#btns button[data-hk="'+k+'"]:not(:disabled)')){if(k==='P'&&S){cmd({c:'pause'});return true}if(k==='T'){snd.on=!snd.on;lastUI='';return true}if(k==='U'){music.on=!music.on;lastUI='';return true}if(k==='Q'||k==='Esc'){menuOpen=k==='Q'&&!menuOpen;lastUI='';return true}}
 if(!k)return false;
 const b=[...document.querySelectorAll('#btns button')].find(x=>x.dataset.hk===k&&!x.disabled);
 if(!b)return false;b.click();return true;
}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(!e.repeat&&hotkey(e)){e.preventDefault();return}keys.add(e.code);if(flying()&&/^(Arrow|Space)/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
const STK=$('stk'),SPD=$('spd'),SR=55;
function stkShow(){let st=null;for(const f of FP.values())if(f.side==='L')st=f;
 /* Joystick steht fest links unten; nur beim Drücken voll sichtbar, sonst transparent */
 let dx=0,dy=0;if(st){dx=st.x-st.ox;dy=st.y-st.oy;const m=Math.hypot(dx,dy);if(m>SR-20){dx*=(SR-20)/m;dy*=(SR-20)/m}}
 STK.classList.toggle('on',!!st);STK.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`}
/* rechter Schieber: Daumenhöhe auf der Leiste = Wert (Höhe, im Lenkrad-Modus Tempo) */
function sliderY(y){const r=SPD.getBoundingClientRect(),c=cv.getBoundingClientRect(),f=Math.max(0,Math.min(1,1-(y+c.top-r.top)/Math.max(1,r.height)));
 if(steer==='lenkrad')bird.lever=f;else bird.altShare=f}
const sliderVal=()=>steer==='lenkrad'?bird.lever:bird.altShare;
function flyDown(e){
 if(!flying()||frozen())return false;
 const o=selObj();if(o&&sel.t==='r'&&canCmdReg(o)){const [sx,sy]=iso2scr(...iso(o.x,o.y));if(Math.hypot(sx-e.offsetX,sy-e.offsetY)<50)return false}
 cv.setPointerCapture(e.pointerId);
 const side=e.offsetX<vw*.62?'L':'R';for(const [k,f] of FP)if(f.side===side)FP.delete(k);
 FP.set(e.pointerId,{side,ox:e.offsetX,oy:e.offsetY,x:e.offsetX,y:e.offsetY,t0:performance.now(),moved:0,val:sliderVal()});
 {const pid=e.pointerId,ox=e.offsetX,oy=e.offsetY,cx=e.clientX,cy=e.clientY;clearTimeout(holdT);holdT=setTimeout(()=>{const f=FP.get(pid);if(f&&f.moved<=10){const h=explainAt(ox,oy);if(h)showTip(h,cx,cy)}},450)}
 stkShow();return true;
}
function flyMove(e){
 const f=FP.get(e.pointerId);if(!f)return false;
 f.moved+=Math.abs(e.offsetX-f.x)+Math.abs(e.offsetY-f.y);f.x=e.offsetX;f.y=e.offsetY;
 if(f.side==='R'&&f.moved>10)sliderY(e.offsetY);
 stkShow();return true;
}
function flyUp(e){
 const f=FP.get(e.pointerId);if(!f)return false;FP.delete(e.pointerId);stkShow();
 if(f.moved<=10&&performance.now()-f.t0<350){tap(...scr2iso(e.offsetX,e.offsetY));lastUI='';ui()}   /* kurz getippt: auswählen */
 return true;
}
/* Bildschirmrichtung → Weltrichtung (gleiche Länge) */
function scrDir(sx,sy){const m=Math.hypot(sx,sy);if(m<1e-3)return null;const a=toWorld(cam.x,cam.y),b=toWorld(cam.x+sx/m*40,cam.y+sy/m*40),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dx/l*Math.min(1,m),dy/l*Math.min(1,m)]}
let camV=null;
function flyStep(dt){
 document.body.classList.toggle('fly',fly&&!!S);
 if(!fly||!S)return;
 ensureBird();
 const k=c=>keys.has(c)?1:0,c={mode:steer,brake:k('Space')};
 let sx=0,sy=0,turn=0,climb=0;
 if(steer==='lenkrad'){turn=k('ArrowRight')+k('KeyD')-k('ArrowLeft')-k('KeyA');climb=k('KeyW')-k('KeyS');
  const dl=k('ArrowUp')-k('ArrowDown');if(dl)bird.lever=Math.max(0,Math.min(1,bird.lever+dl*.6*dt))}
 else{sx=k('ArrowRight')+k('KeyD')-k('ArrowLeft')-k('KeyA');sy=k('ArrowDown')+k('KeyS')-k('ArrowUp')-k('KeyW');
  const n=Math.hypot(sx,sy);if(n){sx/=n;sy/=n}
  if(k('KeyR')||k('KeyF'))bird.altShare=bird.altShare+(k('KeyR')-k('KeyF'))*.5*dt}
 for(const f of FP.values())if(f.side==='L'){
  const dx=(f.x-f.ox)/(SR-15),dy=(f.y-f.oy)/(SR-15);
  if(steer==='lenkrad'){climb=-Math.max(-1,Math.min(1,dy));if(Math.abs(climb)<.15)climb=0;if(!gyro.live)turn=Math.max(-1,Math.min(1,dx))}
  else{sx=dx;sy=dy}
 }
 const g=frozen()?null:needGyro()?gyro.read(dt):null;
 if(steer==='neigen'&&!FP.size&&!sx&&!sy&&g){const d=tiltDir(g);sx=d[0];sy=d[1]}
 if(steer==='lenkrad'&&g)turn=Math.max(-1,Math.min(1,turn+wheelTurn(g)));
 c.dir=scrDir(sx,sy);c.turn=turn;c.climb=climb;c.free=!wende;
 if(!frozen())bird.step(dt,c,W,H);
 /* Kamera: weich hinterher, schaut etwas voraus; die Karte dreht sich nie */
 const la=bird.v*.45,[tx,ty]=iso(bird.x+Math.cos(bird.h)*la,bird.y+Math.sin(bird.h)*la);
 if(!camV){cam.x=tx;cam.y=ty;camV=1}
 const f=Math.min(1,dt*3.5);cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f;
 const zt=bird.zoom(GFX.zoomMax);cam.z+=(zt-cam.z)*Math.min(1,dt*2);
 /* Anzeige */
 SPD.style.setProperty('--v',sliderVal().toFixed(3));
 SPD.lastElementChild.textContent=steer==='lenkrad'?Math.round(bird.v*KMH)+' km/h':'↕ '+Math.round(bird.altC)+' m';
 $('hud').textContent=`${bird.p.i} ${Math.round(bird.v*KMH)} km/h · ${Math.round(bird.alt)} m${bird.sit?' · sitzt':bird.p.idle==='hover'&&bird.v<1?' · rüttelt':''}${needGyro()&&gyro.state==='denied'?' · 📱 gesperrt, Daumen geht':needGyro()&&gyro.state==='on'&&!gyro.live?' · 📱 kein Sensor, Daumen geht':''}`;
 if(net instanceof Online&&(birdSent-=dt)<=0){birdSent=.25;net.send({t:'bird',b:bird.pack()})}
}
function drawBirds(dpr){
 if(!flying()&&!OB.size)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const one=(b,col,bank,spd)=>{
  const [x,y,h,alt,ki,wg]=b,kind=BIRD_KEYS[ki]||'taubos',z=alt*.7;
  const s0=iso2scr(...iso(x,y)),s1=iso2scr(...iso(x,y,z)),s2=iso2scr(...iso(x+Math.cos(h),y+Math.sin(h),z));
  drawBird(ctx,kind,s1[0],s1[1],Math.atan2(s2[1]-s1[1],s2[0]-s1[0]),wg,Math.max(1.5,Math.min(3,cam.z*2)),s0,col,bank,spd);
 };
 const now=performance.now();
 for(const [s,o] of OB){if(now-o.t>5000){OB.delete(s);continue}if(s!==me)one(o.b,PCOL[s],0,0)}
 if(flying())one(bird.pack(),null,bird.bank,bird.v/bird.p.vMax);
}

/* ---------- Gedrückt halten = Erklärung ---------- */
const GTIP={wood:'🪵 Holz – vom Holzfäller am Wald. Für fast alle Gebäude, Wege und Wälle.',clay:'🧱 Lehm – aus der Lehmgrube. Für Töpferei und Schänke.',
 stone:'🪨 Tuffstein – aus dem Steinbruch. Für Brunnen, Backhaus, Hafen und den Altar.',grain:'🌾 Getreide – vom Gehöft. Wird zu Brot und Bier. Im Winter wächst nichts.',
 fish:'🐟 Fisch – vom Fischer am Rhein. Nahrung, auch für Regimenter.',bread:'🍞 Brot – aus dem Backhaus. Die beste Nahrung.',
 pottery:'🏺 Keramik – aus der Töpferei. Große Langhäuser brauchen sie; tauscht man beim Händler gegen römische Waren.',
 roman:'🍷 Römische Waren – nur vom römischen Händler. Für die Ara Ubiorum.',beer:'🍺 Bier (Cervesia) – aus der Schänke. Sorgt für Geselligkeit, für eine Runde braucht man 12.'};
const BARTIP='Obere Zeile: Jahr und Jahreszeit · 😊 Zufriedenheit · 🍞 💧 🛡️ 🍺 = wie viele Häuser mit Nahrung, Wasser, Sicherheit und Geselligkeit versorgt sind · 💼 Arbeiter/Arbeitsplätze · 🏠 ob Leute zuziehen.';
const TERN={[GRASS]:'🌿 Wiese – hier kann man alles bauen.',[AUE]:'🌱 Rheinaue – fruchtbar: Gehöfte bringen hier +50 %. Bei Hochwasser überflutet.',
 [WATER]:'🌊 Rhein – Fischer und Hafen müssen direkt ans Ufer.',[BACH]:'💧 Bach (Duffesbach) – ein Weg darüber wird zur Brücke.',
 [ROAD]:'🛣️ Weg – Häuser wachsen nur an Wegen, Träger laufen hier schneller.',[BRIDGE]:'🌉 Brücke',[WALL]:'🪵 Holz-Erd-Wall – hält Germanen auf.',
 [GATE]:'🚪 Tor im Wall – eure Leute kommen durch, Feinde nicht.',[DIKE]:'⛰️ Damm – hält das Hochwasser ab.',2:'🌲 Wald – Holzfäller brauchen ihn in der Nähe.',
 3:'🟤 Lehmboden – für die Lehmgrube.',4:'🪨 Tuffstein – für den Steinbruch.',7:'🪨 Furt – flache Stelle im Bach.'};
function buildTip(k){const d=BUILD[k]||PAINT[k];if(!d)return'';
 const l=[`<b>${d.i} ${d.n}</b>`,d.d||''];
 if(d.out)l.push(`Erzeugt ${d.inp?Object.entries(d.inp).map(([g,n])=>n+' '+ICON[g]).join(' + ')+' → ':''}${d.amt} ${ICON[d.out]} ${GNAME[d.out]} alle ${d.t} s`);
 if(d.jobs)l.push(`👷 ${d.jobs} Arbeiter`);if(d.r)l.push(`Wirkt im Umkreis von ${d.r} Feldern`);
 if(d.cost&&Object.keys(d.cost).length)l.push('Kostet '+costStr(d.cost));
 return l.filter(Boolean).join('<br>')}
function explainAt(px,py){
 if(!S||!R)return'';const [ix,iy]=scr2iso(px,py),[fx,fy]=toWorld(ix,iy),x=Math.floor(fx),y=Math.floor(fy);if(!inb(x,y))return'';
 const r=regAt(ix,iy);if(r)return r.side===1?'⚔️ <b>Germanen</b> – greifen die Siedlung an. Schickt Regimenter hin oder schützt euch mit Wall und Wachposten.':`🛡️ <b>Regiment</b> – ${r.men} Mann, Moral ${Math.round(r.morale)} %. Antippen, dann Ziel antippen oder vom Regiment wegziehen.`;
 const b=TB[id(x,y)]?BL.get(TB[id(x,y)]):buildingAt([...BL.values()],ix,iy);
 if(b&&b.k==='hut'){const L=LV[b.lv]||LV[0],nx=LV[b.lv+1];
  return`<b>🛖 ${L.n}</b> – ${b.res}/${L.cap} Bewohner<br>Braucht: ${L.need.map(n=>NEEDN[n]).join(', ')}`+(nx?`<br>Aufstieg zum ${nx.n} mit: ${nx.need.map(n=>NEEDN[n]).join(', ')}`:'')}
 if(b)return buildTip(b.k)+(BUILD[b.k].jobs?`<br>Jetzt: ${b.wk||0}/${BUILD[b.k].jobs} Arbeiter`:'');
 if(ZN[id(x,y)]&&TT[id(x,y)]!==ROAD)return'🏠 <b>Wohnzone</b> – hier entstehen Häuser, sobald ein Weg angrenzt und Nahrung da ist.';
 return TERN[TT[id(x,y)]]||''}
const tipEl=document.createElement('div');tipEl.id='tip';document.body.appendChild(tipEl);
let tipT=0,tipP=null,tipShown=false;
function showTip(html,x,y){tipEl.innerHTML=html;tipEl.style.display='block';tipShown=true;
 const r=tipEl.getBoundingClientRect();tipEl.style.left=clamp(x-r.width/2,6,innerWidth-r.width-6)+'px';
 tipEl.style.top=(y-r.height-60>6?y-r.height-60:Math.min(innerHeight-r.height-6,y+50))+'px';try{navigator.vibrate&&navigator.vibrate(15)}catch{}}
addEventListener('pointerdown',e=>{tipEl.style.display='none';tipShown=false;clearTimeout(tipT);
 const el=e.target.closest&&e.target.closest('[data-tip]');if(!el)return;tipP=[e.clientX,e.clientY];
 tipT=setTimeout(()=>{if(dnd&&dnd.on)return;dnd=null;showTip(el.dataset.tip,tipP[0],tipP[1])},450)},true);
addEventListener('pointermove',e=>{if(tipP&&Math.hypot(e.clientX-tipP[0],e.clientY-tipP[1])>10){clearTimeout(tipT);tipP=null}},true);
addEventListener('pointerup',()=>{clearTimeout(tipT);tipP=null},true);
/* nach einer Erklärung löst das Loslassen nichts aus */
addEventListener('click',e=>{if(tipShown){e.stopPropagation();e.preventDefault()}},true);
addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- Gebäude per Drag & Drop aus dem Baumenü ---------- */
let dnd=null,dndDone=false,edge=null,edgeT=0;
function dndStart(e,k,fn){
 if(!S)return;
 dnd={k,fn,id:e.pointerId,x0:e.clientX,y0:e.clientY,on:false,touch:e.pointerType!=='mouse'};
 try{e.target.releasePointerCapture(e.pointerId)}catch{}
}
function dndInfo(){
 const d=BUILD[dnd.k];
 if(!dnd.on)return`${d.i} ${d.n} auf die Karte ziehen · ${costStr(d.cost)}`;
 if(!gh)return`${d.i} ${d.n}: hier nicht`;
 const err=placeErr(gh.k,gh.x,gh.y);return err?`❌ ${err}`:`✓ ${d.n} hier loslassen${d.d?' · '+d.d:''}`;
}
addEventListener('pointermove',e=>{
 if(!dnd||e.pointerId!==dnd.id)return;
 if(!dnd.on&&Math.hypot(e.clientX-dnd.x0,e.clientY-dnd.y0)<12)return;
 if(!dnd.on){dnd.on=true;mode=dnd.k;menu='build';sel=null}
 const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
 if(px>=0&&py>=0&&px<=r.width&&py<=r.height){gh=ghostAt(px,py,dnd.k,dnd.touch?LIFT:0);edge=[px,py]}else{gh=null;finger=null;edge=null}
 $('info').textContent=dndInfo();
},true);
const dndEnd=e=>{
 if(!dnd||e.pointerId!==dnd.id)return;
 const was=dnd;dnd=null;edge=null;
 if(was.on){dndDone=true;setTimeout(()=>dndDone=false,400);
  if(gh&&e.type==='pointerup'){const k=gh.k;placeGhost();if(!mode)menu=can(S.st,BUILD[k].cost)?'build':null}
  else{gh=null;finger=null;mode=null;say('Abgebrochen: zum Bauen auf der Karte loslassen.')}}
 else if(e.type==='pointerup'){
  /* Antippen: hier auswählen, den nachfolgenden Klick schlucken –
     sonst trifft er nach dem Neuaufbau des Menüs evtl. den Nachbarknopf */
  dndDone=true;setTimeout(()=>dndDone=false,400);was.fn()}
 lastUI='';ui();
};
addEventListener('pointerup',dndEnd,true);addEventListener('pointercancel',dndEnd,true);
/* am Rand der Karte schiebt sich die Ansicht mit, solange eine Vorschau gezogen wird */
function edgePan(dt){
 if(!gh||!edge){edgeT=0;return}const m=30,sp=380*dt/cam.z;
 const dx=edge[0]<m?-1:edge[0]>vw-m?1:0,dy=edge[1]<m?-1:edge[1]>vh-m?1:0;
 if(!dx&&!dy){edgeT=0;return}
 if((edgeT+=dt)<.5)return;   /* erst nach kurzem Verweilen am Rand */
 cam.x+=dx*sp;cam.y+=dy*sp;gh=ghostAt(edge[0],edge[1],gh.k,finger?LIFT:0);
}

/* Ping-Tooltip: liegt es am Netz (Server weit weg / anderer Einstieg) oder am Gerät (wenige Bilder/s)? */
function pingTip(){
 const w=where?`Server: ${where.sc} · dein Einstieg: ${where.ec||'?'}`:'Server: …';
 return `${w} · ${Math.round(fps)} Bilder/s`+(fps<25?' – das Gerät kommt nicht hinterher, der Ping wirkt dadurch höher':where&&where.ec&&where.sc!==where.ec?' – Server steht woanders als dein Einstieg':'');
}
/* ---------- Hauptschleife ---------- */
let last=0,last0=0,uiT=0;
function loop(t){
 const dt=Math.min(.1,(t-last)/1000||0);last=t;
 {const f=(t-last0)/1000;if(f>0&&f<.5)fps+=(1/f-fps)*.05}
 adaptRes((t-last0)/1000);last0=t;
 if(sizeDirty)applySize();
 R=view(dt);fxStep(dt);flyStep(dt);edgePan(dt);draw();
 if((uiT+=dt)>.25||!lastUI){uiT=0;ui()}
 requestAnimationFrame(loop);
}
applySize();
setTimeout(()=>{document.body.classList.toggle('fly',fly);$('flyBtn').textContent=fly?'🗺️':'🐦';$('birdBtn').textContent=(BIRDS[localStorage.ek_bird]||BIRDS.taubos).i});
$('compass').onclick=()=>{VIEW.a=0;VIEW.k=GFX.tilt};
const r0=new URLSearchParams(location.search).get('r');
if(r0&&/^[A-Z0-9]{4,8}$/.test(r0)&&(name||sessionStorage.ek_up)){delete sessionStorage.ek_up;connect(r0)}else showStart();
requestAnimationFrame(loop);

addEventListener('pointerdown',()=>{snd.unlock();music.start()},{once:true,capture:true});
addEventListener('keydown',()=>{snd.unlock();music.start()},{once:true,capture:true});
