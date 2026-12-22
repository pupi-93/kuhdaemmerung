/* Ewig Kölle – Client: Schicht im Brauhaus starten. Solo sofort; online mit Lobby: der Köbes ruft, bis zu 3 andere machen mit (jede Rolle).
   Nachrichten {t:'kn',to?,d} reicht der Raum nur weiter. Lobby (d.a): ruf {b,wer} · dabei · raus · aus · los {wer}.
   Läuft die Schicht, meldet sie der Köbes alle 3 s: laeuft {b,nr,frei,rest} … aus. Einsteigen: rein → drin {i,wer,namen,nr} oder voll. Im Spiel: schaenke/netz.js. */
import {$,C,say} from './common.js';
import {brau} from '../sim.js';
import {cmd} from './net.js';
import {closeTheke,tvOf} from './theke.js';
import {snd} from '../sfx.js';
import {DAUER} from '../schaenke/kneipe.js';
const MAX=4,FRISCH=9000,LAUF=new Map();let L=null,ruf=null,iv=0,will=0; /* LAUF: laufende Schichten je Köbes · will: bis dann warte ich auf „drin“ · L: eigene Lobby (Köbes) · ruf: Einladung eines anderen */
const send=(to,d)=>C.net.send({t:'kn',...(to?{to}:{}),d});
const name=s=>C.lobby?.seats[s]?.name||`Spieler ${s+1}`;
const esc=s=>String(s).replace(/[<>&"]/g,'');
const andere=()=>(C.lobby?.seats||[]).filter((s,i)=>s.on&&i!==C.me).length;
async function los(o){
 const {startSchicht}=await import('../schaenke/schicht.js');closeTheke();box(null);
 const st=C.S.st;C.schicht=startSchicht({vorrat:{beer:st.beer,bread:st.bread,fish:st.fish},...o,zu:()=>{C.schicht=null;C.lastUI=C.lastTK=''}});
 if(o.b)melden(C.schicht,o.b,o.nr);
}
/* Köbes: laufende Schicht allen melden, damit man am Brauhaus noch einsteigen kann. Nur solange die Uhr läuft (keine Übung, kein Handy im Hintergrund) */
function melden(sch,b,nr){let t=-1;const S=sch.S,tick=()=>{
  if(C.schicht!==sch||S.ende){clearInterval(j);if(andere())send(null,{a:'aus'});return}
  if(S.tut||S.t===t||!andere())return;t=S.t;send(null,{a:'laeuft',b,nr,wer:sch.H.sitze(),frei:sch.H.frei(),rest:Math.round(DAUER-S.t)})},j=setInterval(tick,3000);tick()}
/* Was läuft gerade in Brauhaus b? {s,wer,frei,rest} = Schicht · {lobby} = Köbes sammelt noch · null */
export function offen(b){
 if(C.schicht||L)return null;const jetzt=performance.now();
 for(const[s,q]of LAUF)if(q.b===b&&jetzt-q.t<FRISCH)return{...q,s,voll:q.frei<1&&!q.wer.includes(C.me),koebes:esc(name(s))};
 return ruf&&ruf.b===b?{lobby:true,s:ruf.s,voll:ruf.wer.length>=MAX&&!ruf.wer.includes(C.me),koebes:esc(name(ruf.s))}:null;
}
export function mitmachen(b){
 const q=offen(b);if(!q){say('Die Schicht ist gerade vorbei.');return}
 if(q.lobby){ruf.nein=false;if(!q.voll&&!ruf.wer.includes(C.me))send([q.s],{a:'dabei'});zeigRuf();return}
 if(performance.now()<will)return;will=performance.now()+5000;send([q.s],{a:'rein'});say('🍻 Du gehst rein …');
}
/* Knopf „Schicht starten“: allein im Köln geht es gleich los, sonst Lobby */
export async function schichtStart(id){
 if(C.schicht)return;const nr=tvOf(id).nr||1,ende=r=>cmd({c:'schicht',b:id,...r});
 if(!andere()){await los({n:1,ich:0,sitze:[C.me],namen:[name(C.me)],send,heisst:name,b:id,ende,nr,ort:brau(nr).n});return}
 closeTheke();L={b:id,nr,wer:[C.me],ende};rufen();clearInterval(iv);iv=setInterval(rufen,3000);
}
function rufen(){if(!L)return;L.wer=L.wer.filter(s=>s===C.me||C.lobby?.seats[s]?.on);send(null,{a:'ruf',b:L.b,nr:L.nr,wer:L.wer});zeig()}
function aus(){clearInterval(iv);L=null}
function zeig(){
 if(!L)return;const frei=MAX-L.wer.length;
 box(`<b>🍻 ${brau(L.nr).n} ${brau(L.nr).stufe}</b><p>${L.wer.map(s=>'🍺 '+esc(name(s))).join('<br>')}${frei?`<br><i>… noch ${frei} ${frei>1?'Plätze':'Platz'} frei</i>`:''}</p>
  <small>Mehr Köbesse = mehr Gäste und höhere Sterne-Grenzen</small><div><button data-a="los">${L.wer.length>1?`Los zu ${['','','zweit','dritt','viert'][L.wer.length]}! ▶`:'Allein los ▶'}</button><button data-a="weg" class="zu">Abbrechen</button></div>`,
  a=>{if(a==='weg'){send(null,{a:'aus'});aus();box(null);return}
   const {wer,ende,nr,b}=L;aus();if(wer.length>1)send(null,{a:'los',wer,nr});else send(null,{a:'aus'});snd.play('goal');
   los({n:wer.length,ich:0,sitze:wer,namen:wer.map(name),send,heisst:name,b,ende,nr,ort:brau(nr).n})});
}
function zeigRuf(){
 const r=ruf;if(!r||C.schicht||L)return;const drin=r.wer.includes(C.me),voll=!drin&&r.wer.length>=MAX;
 box(`<b>🍻 ${esc(name(r.s))} sucht Köbesse!</b><p><i>${brau(r.nr).n} ${brau(r.nr).stufe}</i><br>${r.wer.map(s=>'🍺 '+esc(name(s))).join('<br>')}</p><div>${drin?'<small>Du bist dabei – gleich geht’s los …</small><button data-a="raus" class="zu">Doch nicht</button>':voll?'<small>Schon voll</small><button data-a="nein" class="zu">✕</button>':'<button data-a="ja">Mitmachen</button><button data-a="nein" class="zu">Nein</button>'}</div>`,
  a=>{if(a==='nein'){ruf.nein=true;box(null);return}send([r.s],{a:a==='ja'?'dabei':'raus'});snd.play('tap')});
}
let html='';
function box(h,fn){let el=$('kn-ruf');if(!h){el?.remove();html='';return}
 if(!el){el=document.createElement('div');el.id='kn-ruf';document.body.append(el)}
 el.onclick=e=>{const b=e.target.closest('button');if(b)fn(b.dataset.a)};if(h!==html)el.innerHTML=html=h}
setInterval(()=>{for(const[s,q]of LAUF)if(performance.now()-q.t>FRISCH)LAUF.delete(s);if(ruf&&performance.now()-ruf.t>9000){ruf=null;if(!L)box(null)}},1000);
/* Nachricht eines anderen Handys */
export function onKn(m){
 const s=m.s,d=m.d||{};
 if(d.a==='laeuft'&&Array.isArray(d.wer)){const neu=!LAUF.has(s);LAUF.set(s,{b:d.b,nr:+d.nr||1,wer:d.wer,frei:+d.frei||0,rest:+d.rest||0,t:performance.now()});
  if(ruf?.s===s){ruf=null;if(!L)box(null)}if(neu&&!C.schicht&&!L&&+d.frei>0)say(`🍻 ${name(s)} macht Schicht im Brauhaus – antippen und mitmachen!`);return}
 if(d.a==='drin'&&Array.isArray(d.wer)){if(C.schicht)return;if(performance.now()>will||!(d.i>0)){send([s],{a:'weg'});return}will=0;
  los({n:d.wer.length,ich:d.i,sitze:d.wer,namen:Array.isArray(d.namen)?d.namen:d.wer.map(name),nr:+d.nr||1,ort:brau(+d.nr||1).n,send:x=>send([s],x)});return}
 if(d.a==='voll'){will=0;if(!C.schicht)say('Da ist gerade kein Platz mehr frei.');return}
 if(d.a==='dabei'){if(L&&L.wer.length<MAX&&!L.wer.includes(s)){L.wer.push(s);snd.play('up')}rufen();return}
 if(d.a==='raus'){if(L)L.wer=L.wer.filter(x=>x!==s);rufen();return}
 if(d.a==='ruf'&&Array.isArray(d.wer)){if(!ruf&&!C.schicht)snd.play('goal');const nein=ruf&&ruf.s===s&&ruf.nein;ruf={s,b:d.b,nr:+d.nr||1,wer:d.wer,t:performance.now(),nein};if(!nein)zeigRuf();return}
 if(d.a==='aus'){LAUF.delete(s);if(ruf?.s===s){ruf=null;if(!L)box(null)}return}
 if(d.a==='los'&&Array.isArray(d.wer)){ruf=null;if(!L)box(null);const i=d.wer.indexOf(C.me);if(i<1||C.schicht)return;if(L){send(null,{a:'aus'});aus()}
  los({n:d.wer.length,ich:i,sitze:d.wer,namen:d.wer.map(name),nr:+d.nr||1,ort:brau(+d.nr||1).n,send:x=>send([d.wer[0]],x)});return}
 C.schicht?.von?.(s,d);
}
