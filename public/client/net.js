/* Ewig Kölle – Client: Verbindung: Online (WebSocket zum Durable Object) und Solo (Simulation im Browser, Speichern). */
import {C,token} from './common.js';
import {HEIM,flush,newGame,newWelt,snapshot,weltBefehl,weltPack,weltSnap,weltTick,weltUnpack} from '../sim.js';
import {netMsg,onMsg} from './sync.js';
/* ---------- Netz ---------- */
export class Online{
 constructor(code){this.code=code;this.retry=0;this.open()}
 open(){
  if(this.dead)return;
  const ws=this.ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws/${this.code}?t=${token}&n=${encodeURIComponent(C.name)}`);
  ws.onopen=()=>{this.retry=0;netMsg('')};
  ws.onmessage=e=>{if(e.data==='q'){C.ping=Math.round(performance.now()-this.pt);return}onMsg(JSON.parse(e.data))};
  ws.onclose=e=>{
   if(ws!==this.ws||this.dead||this.sleep)return;
   if(e.code===4000){this.dead=1;return}
   netMsg('📡 Verbindung weg – verbinde neu …');
   setTimeout(()=>this.open(),Math.min(4000,400*2**this.retry++));
  };
 }
 send(o){if(this.ws&&this.ws.readyState===1)this.ws.send(JSON.stringify(o))}
 /* Ping: Cloudflare antwortet selbst ('p' → 'q'), das Köln wird dafür nicht geweckt */
 ping(){if(this.ws&&this.ws.readyState===1){this.pt=performance.now();this.ws.send('p')}}
 suspend(){this.sleep=1;this.ws&&this.ws.close()}
 resume(){if(!this.sleep)return;this.sleep=0;this.open()}
}
/* Solo: läuft im Browser und speichert alle 10 s – Köln geht nie verloren */
export const SAVE='ek_solo',SAVEW='ek_welt'; /* Köln und die Welt drumherum */
const lies=k=>{try{return JSON.parse(localStorage[k]||'null')}catch{return null}};
export class Local{
 /* o.G: fertiger Spielstand (Szenen), o.nosave: nichts in localStorage schreiben */
 constructor(fresh,o={}){
  let w=o.G?newWelt(o.G):null;this.nosave=!!o.nosave;
  if(!fresh&&!w)try{w=weltUnpack({G:lies(SAVE),W:lies(SAVEW)})}catch{}
  this.W=w||newWelt(newGame());this.acc=0;this.n=0;this.last=performance.now();
  if(!w)this.G.roles[0]='bau';
  onMsg({t:'hello',seat:0});onMsg({t:'lobby',seats:[{name:C.name||'Du',on:true}],started:true});onMsg(snapshot(this.G,true));onMsg(weltSnap(this.W));
  this.iv=setInterval(()=>this.frame(),50);
  if(location.hash==='#debug')window.__ek=this; /* nur zum Testen */
 }
 get G(){return this.W.staedte[HEIM]}
 frame(){
  const now=performance.now();this.acc+=Math.min(250,now-this.last);this.last=now;
  while(this.acc>=50){this.acc-=50;this.n++;weltTick(this.W);if(this.n%2===0){onMsg(snapshot(this.G,false));flush(this.G)}if(this.n%200===0)this.save()}
  this.neu();
 }
 neu(){if(this.W._neu){this.W._neu=0;onMsg(weltSnap(this.W))}} /* Weltkarte: nur wenn sich etwas ändert */
 save(){if(this.nosave)return;try{const o=weltPack(this.W);localStorage[SAVE]=JSON.stringify(o.G);localStorage[SAVEW]=JSON.stringify(o.W)}catch{}}
 send(m){if(m.t==='cmd'){weltBefehl(this.W,0,m,[true]);onMsg(snapshot(this.G,false));flush(this.G);this.neu()}}
 suspend(){this.save()}
 resume(){}
}
setInterval(()=>C.net instanceof Online&&C.net.ping(),5000);
/* „Ich bin da“: hält das Köln wach (Server schläft nach 10 Min. ohne Eingabe) bzw. weckt es. Höchstens alle 20 s. */
C.actT=0;
const act=()=>{if(!(C.net instanceof Online))return;const n=performance.now();if(C.asleep||n-C.actT>20000){C.actT=n;C.net.send({t:'act'})}};
addEventListener('pointerdown',act,true);addEventListener('keydown',act,true);
document.addEventListener('visibilitychange',()=>{if(!C.net)return;document.hidden?C.net.suspend():C.net.resume()});
addEventListener('pagehide',()=>C.net instanceof Local&&C.net.save());
export const cmd=o=>C.net.send({t:'cmd',...o});
/* Neue Version deployed? Dann still neu laden – Karte und Fortschritt liegen auf dem Server.
   Sperre gegen Endlosschleifen: höchstens einmal pro Minute. */
export function reloadNew(){const t=+sessionStorage.ek_rl||0;if(Date.now()-t<60000)return;sessionStorage.ek_rl=Date.now();sessionStorage.ek_up=1;location.reload()}
export async function checkNew(){if(!window.__b||document.hidden)return;
 const r=await fetch('/api/v',{cache:'no-store'}).then(r=>r.json()).catch(()=>null);
 if(r&&r.b&&r.b!==window.__b)reloadNew()}
setInterval(checkNew,60000);document.addEventListener('visibilitychange',checkNew);
