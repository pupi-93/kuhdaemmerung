/* Ewig Kölle – Client: 🎙️ Ticket. Ein Knopf über allem: Foto + Sprachnachricht + Spielkontext landen als Ticket im Speicher.
   Geschrieben (transkribiert) und bearbeitet wird es später in Claude Code: npm run tickets, siehe docs/TICKETS.md.
   Jedes Ticket liegt zuerst auf dem Gerät (IndexedDB) und wird erst gelöscht, wenn der Server es hat – auch im Funkloch geht nichts verloren. */
import {C,myRole} from './common.js';
import {cam,scrToWorld} from './view.js';
import {foto} from './foto.js';
import {music} from '../music.js';
const MAXS=300,css=`#ticket{position:fixed;inset:0;z-index:60;pointer-events:none;font:600 14px system-ui;color:#f6ead2}
#ticket .tk0{position:absolute;width:40px;height:40px;min-height:0;padding:0;border-radius:50%;background:#000a;border:1px solid #ffffff40;font-size:19px;text-align:center;pointer-events:auto;touch-action:none;opacity:.75}
#ticket.auf .tk0{display:none}
#ticket .tkb{display:none;position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));max-width:460px;margin:auto;pointer-events:auto;background:#1a1410f7;border:2px solid #d8402e;border-radius:14px;padding:10px;box-shadow:0 8px 30px #000b}
#ticket.auf .tkb{display:block}
#ticket .tkz{display:flex;gap:10px;align-items:center}
#ticket .tkz img{width:46px;height:70px;object-fit:cover;border-radius:6px;background:#0008}
#ticket .tkz p{flex:1;margin:0;font-size:13px;line-height:1.35}#ticket .tkz p b{font-size:17px}
#ticket .tkp{display:block;height:8px;margin-top:6px;border-radius:4px;background:#fff2;overflow:hidden}#ticket .tkp i{display:block;height:100%;width:0;background:#d8402e}
#ticket input{width:100%;margin:9px 0;padding:9px;border:0;border-radius:8px;background:#f2ead8;color:#111;font:500 16px system-ui;user-select:text;-webkit-user-select:text}
#ticket .tkk{display:flex;gap:8px}#ticket .tkk button{flex:1;text-align:center;min-height:44px;font-size:15px}#ticket .tkk .ja{flex:2;background:#3f8a3a}
#ticket .tkm{position:absolute;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);background:#000d;border-radius:999px;padding:8px 14px;white-space:nowrap}#ticket .tkm:empty{display:none}`;
/* ---------- Ausgang auf dem Gerät ---------- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('ek_tickets',1);r.onupgradeneeded=()=>r.result.createObjectStore('aus',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('aus',m),r=f(t.objectStore('aus'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
const schick=t=>fetch('/api/ticket/'+t.id,{method:'POST',headers:{'content-type':'application/json','x-titel':encodeURIComponent(t.titel)},body:JSON.stringify(t)}).then(r=>r.ok,()=>false);
let laeuft=null;
/* alles Liegengebliebene senden; Ergebnis: wie viele noch warten */
export const senden=()=>laeuft||=(async()=>{try{let n=0;for(const t of await tx('readonly',s=>s.getAll()))if(await schick(t))await tx('readwrite',s=>s.delete(t.id));else n++;return n}finally{laeuft=null}})();
/* ---------- Spielkontext ---------- */
const fehler=[];
const merk=m=>{fehler.push(new Date().toISOString().slice(11,19)+' '+String(m).slice(0,300));if(fehler.length>10)fehler.shift()};
function kontext(){
 const S=C.S,s=C.sel,b=s&&s.t==='b'&&C.BL.get(s.id),q=x=>!!document.querySelector(x),zu=x=>{const e=document.getElementById(x);return!!e&&getComputedStyle(e).display!=='none'};
 const offen=[[q('#schicht'),'Schicht im Brauhaus'],[q('#probe'),'Kranz-Probe'],[zu('jagd'),'Jagd'],[zu('theke'),'Theke'],[zu('gfxp'),'Einstellungen'],[C.fly,'Vogelflug'],[zu('panel'),'Menü unten'+(C.menu?` (${C.menu})`:'')]].filter(x=>x[0]).map(x=>x[1]);
 if(zu('ov'))offen.unshift('Seite „'+(document.querySelector('#ov h1,#ov h2')?.textContent||'Start').trim().slice(0,60)+'“');
 const k={wer:C.name||'',link:location.href,raum:C.net?.code||(C.net?'solo':'kein Spiel'),szene:C.szene||null,offen,
  bildschirm:`${innerWidth}×${innerHeight} @${devicePixelRatio}`,fps:Math.round(C.fps),geraet:navigator.userAgent,build:window.__b||null,fehler:[...fehler]};
 if(S)try{const [x,y]=scrToWorld(C.vw/2,C.vh/2);Object.assign(k,{rolle:myRole(),epoche:(S.era||0)+1,spielzeit:Math.round(S.ts||0),kartenmitte:[Math.round(x),Math.round(y)],zoom:+cam.z.toFixed(2),
  bauart:C.mode||null,ansicht:C.overlay||null,gewaehlt:b?`${b.k} bei ${b.x},${b.y}`:s?`${s.t} ${s.id}`:null})}catch{}
 return k;
}
/* ---------- Aufnahme ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]||'');r.onerror=()=>no(r.error);r.readAsDataURL(b)});
let A=null; /* laufendes Ticket */
export function startTicket(){
 const el=document.createElement('div');el.id='ticket';el.innerHTML=`<style>${css}</style><button class="tk0" title="Ticket: Fehler oder Idee einsprechen">🎙️</button>
 <div class="tkb"><div class="tkz"><img alt=""><p><b class="tkt"></b><br><span class="tks"></span><span class="tkp"><i></i></span></p></div>
 <input maxlength="1000" placeholder="oder hier tippen …"><div class="tkk"><button class="nein">Verwerfen</button><button class="ja">🎫 Speichern</button></div></div><div class="tkm"></div>`;
 document.body.append(el);
 const $=s=>el.querySelector(s),kn=$('.tk0');let mT;
 const meld=t=>{$('.tkm').textContent=t;clearTimeout(mT);mT=setTimeout(()=>$('.tkm').textContent='',4000)};
 /* Tasten und Finger im Ticket gehen das Spiel darunter nichts an */
 for(const e of['keydown','keyup','pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','wheel'])el.addEventListener(e,x=>x.stopPropagation());
 /* Knopf: ziehen verschiebt ihn, antippen nimmt auf */
 const setz=([x,y])=>{kn.style.left=Math.max(2,Math.min(innerWidth-42,x*innerWidth-20))+'px';kn.style.top=Math.max(2,Math.min(innerHeight-42,y*innerHeight-20))+'px'};
 let pos;try{pos=JSON.parse(localStorage.ek_ticket_pos)}catch{}if(!Array.isArray(pos)||!pos.every(Number.isFinite))pos=[0,.32]; /* hier liegt auf keiner Seite ein Knopf darunter */ 
 setz(pos);addEventListener('resize',()=>setz(pos));
 let z=null,gezogen=false;
 kn.addEventListener('pointerdown',e=>{z=[e.clientX,e.clientY];gezogen=false;kn.setPointerCapture(e.pointerId)});
 kn.addEventListener('pointermove',e=>{if(!z)return;if(Math.hypot(e.clientX-z[0],e.clientY-z[1])>8)gezogen=true;if(gezogen)setz(pos=[e.clientX/innerWidth,e.clientY/innerHeight])});
 kn.addEventListener('pointerup',()=>{z=null;if(gezogen)localStorage.ek_ticket_pos=JSON.stringify(pos)});
 kn.addEventListener('pointercancel',()=>z=null);
 kn.onclick=()=>{if(!gezogen)auf();gezogen=false};
 async function auf(){
  if(A)return;const a=A={kontext:kontext(),teile:[],t0:0,sek:0};C.ticket=true;
  $('img').removeAttribute('src');$('input').value='';$('.tkt').textContent='🎙️ Mikrofon …';$('.tks').textContent='';$('.tkp i').style.width='0';$('.ja').disabled=false;
  a.bild=foto().catch(()=>'').then(b=>{if(A===a&&b)$('img').src=b;return b});
  el.classList.add('auf');music.still=true;
  try{
   const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
   if(A!==a||a.zu){st.getTracks().forEach(t=>t.stop());return}
   a.strom=st;const typ=['audio/webm;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
   const r=a.rec=new MediaRecorder(st,{...(typ?{mimeType:typ}:{}),audioBitsPerSecond:32000});
   r.ondataavailable=e=>e.data.size&&a.teile.push(e.data);
   a.fertig=new Promise(ok=>r.onstop=ok);r.start(1000);a.t0=performance.now();
   $('.tks').textContent='Sprich einfach: Was ist los, was wünschst du dir?';
   pegel(a,st);
   a.uhr=setInterval(()=>{if(r.state!=='recording'){$('.tkt').textContent=`⏸️ ${zeit(a.sek)}`;return}
    a.sek=(performance.now()-a.t0)/1000;$('.tkt').textContent=`🔴 ${zeit(a.sek)}`;if(a.sek>=MAXS){r.stop();$('.tks').textContent='5 Minuten sind voll – bitte speichern.'}},250);
  }catch(e){if(A!==a)return;a.strom?.getTracks().forEach(t=>t.stop());a.rec=null;$('.tkt').textContent='⌨️ Kein Mikrofon';$('.tks').textContent=e.name==='NotAllowedError'?'Mikrofon ist nicht erlaubt. Tippen geht auch.':'Tippen geht auch.';$('input').focus()}
 }
 const zeit=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
 /* Pegel zeigt, dass das Mikrofon wirklich etwas hört */
 function pegel(a,st){try{const c=a.ac=new(window.AudioContext||window.webkitAudioContext)(),n=c.createAnalyser(),d=new Uint8Array(256);n.fftSize=256;c.createMediaStreamSource(st).connect(n);
  a.pg=setInterval(()=>{n.getByteTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v-128));$('.tkp i').style.width=Math.min(100,m*1.6)+'%'},80)}catch{}}
 async function halt(a){a.zu=true;clearInterval(a.uhr);clearInterval(a.pg);if(a.rec){if(a.rec.state!=='inactive')a.rec.stop();await a.fertig}a.strom?.getTracks().forEach(t=>t.stop());a.ac?.close().catch(()=>{});music.still=false}
 const zu=()=>{A=null;C.ticket=false;el.classList.remove('auf');$('input').blur()};
 $('.nein').onclick=()=>{const a=A;if(!a||a.speichert)return;halt(a);zu()};
 $('.ja').onclick=async()=>{
  const a=A;if(!a||a.speichert)return;const text=$('input').value.trim();
  if(!text&&!a.teile.length&&a.sek<1){$('.tks').textContent='Noch nichts gesagt oder getippt.';return}
  a.speichert=true;$('.ja').disabled=true;$('.tkt').textContent='🎫 Speichere …';
  try{
   await halt(a);const ton=a.teile.length?new Blob(a.teile,{type:a.teile[0].type||a.rec.mimeType}):null;
   const zeitpunkt=new Date().toISOString(),t={v:1,id:zeitpunkt.replace(/\D/g,'').slice(0,14)+'-'+Math.random().toString(36).slice(2,6).padEnd(4,'0'),zeit:zeitpunkt,titel:text.slice(0,80)||`🎙️ ${zeit(a.sek)} · ${a.kontext.offen[0]||'Karte'}`,text,
    ton:ton&&{typ:ton.type,sek:Math.round(a.sek),b64:await b64(ton)},bild:await a.bild,kontext:a.kontext};
   /* ohne IndexedDB (z. B. privates Fenster) direkt senden */
   let da=true;try{await tx('readwrite',s=>s.put(t))}catch{da=false}
   if(da){if(laeuft)await laeuft.catch(()=>{});zu();meld(await senden().catch(()=>1)?'🎫 Auf dem Gerät gespeichert, wird später gesendet':'🎫 Ticket gespeichert')}
   else if(await schick(t)){zu();meld('🎫 Ticket gespeichert')}
   else throw Error('nicht gesendet');
  }catch(e){a.speichert=false;$('.ja').disabled=false;$('.tkt').textContent='⚠️ Nicht gespeichert';$('.tks').textContent='Bitte noch einmal auf Speichern tippen.'}
 };
 addEventListener('error',e=>merk(e.message));addEventListener('unhandledrejection',e=>merk(e.reason?.message||e.reason));
 addEventListener('online',()=>senden().catch(()=>{}));setTimeout(()=>senden().catch(()=>{}),5000);
 zeigTicket();
}
export const ticketAn=()=>localStorage.ek_ticket!=='0';
export function zeigTicket(){const k=document.querySelector('#ticket .tk0');if(k)k.hidden=!ticketAn()}
