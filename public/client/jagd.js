/* Ewig Kölle – Client: Jagd des Jägers. Fenster wie die Theke: Start (Revier, Rekorde), Jagdgang (public/jagd/), Bilanz. */
import {$,C} from './common.js';
import {KOECHER,TIER,TK,can,costStr,roleLock} from '../sim.js';
import {cmd} from './net.js';
import {mountJagd} from '../jagd/spiel.js';
import {snd} from '../sfx.js';
C.jOpen=null;C.jg=null;C.jEnd=null;C.jWait=0;C.jDone=-1; /* jDone: Start des zuletzt beendeten Jagdgangs (nicht wieder öffnen) */
const mine=()=>C.S&&C.S.jg&&C.S.jg.g[C.me]||null;
export function openJagd(id){C.jOpen=id;C.sel=null;C.menuOpen=false;C.jEnd=null;C.jKey='';jagdUI()}
export function closeJagd(){if(C.jg){C.jg.stop();C.jg=null;if(mine())cmd({c:'heim'})}C.jOpen=null;$('jagd').style.display='none';C.lastUI=''}
/* Hütte mit dem meisten Wild (für das Menü) */
export function besteHuette(){const w=C.S.jg.w||{},h=[...C.BL.values()].filter(b=>b.k==='jaeger');return h.sort((a,b)=>(w[b.id]||0)-(w[a.id]||0))[0]}
function ende(biss,r={}){
 const g=mine(),best=r.best??(C.jg?C.jg.best:0);if(g)C.jDone=g[1];if(C.jg){C.jg.stop();C.jg=null}
 const w=g?g[5]:0,f=g?g[6]:0;C.jEnd={w:biss?Math.floor(w/2):w,f:biss?Math.floor(f/2):f,best,biss,kills:r.kills||[]};
 cmd({c:biss?'biss':'heim'});snd.play(biss?'fail':'goal');C.jKey='';jagdUI();
}
/* Medaille nach Beute */
const MEDAL=[[30,'🥇','Gold'],[18,'🥈','Silber'],[8,'🥉','Bronze'],[0,'🌿','Grünschnabel']];
export function jagdUI(){
 const el=$('jagd'),b=C.BL.get(C.jOpen);if(!b||!C.S){closeJagd();return}
 el.style.display='flex';
 const g0=mine(),g=g0&&g0[1]!==C.jDone?g0:null;
 /* läuft schon: Spiel nicht neu bauen */
 if(C.jg)return;
 if(g&&!C.jEnd){C.jWait=0;el.innerHTML=`<div class="jg-head"><b>🏹 Pirsch</b><small>wischen · halten · loslassen</small><button class="jg-x" data-a="x">✕ Heim</button></div><div class="jg-host"></div>`;
  C.jg=mountJagd(el.querySelector('.jg-host'),{TIER,TK,gang:mine,elapsed:()=>Math.max(0,C.S.ts-g[1]),
   shoot:(i,q)=>cmd({c:'schuss',i,q}),biss:r=>ende(1,r),done:r=>ende(0,r),sound:n=>snd.play(n)});
  el.onpointerdown=ev=>{if(ev.target.closest('[data-a=x]')){ev.preventDefault();ende(0,{kills:C.jg?C.jg.tiere.filter(a=>a.st==='dead').map(a=>({k:a.k})):[]})}};return}
 const w=(C.S.jg.w||{})[b.id]??'?',R=C.S.jg.r||{},lock=roleLock(C.S.roles,C.me,'jaeger'),st=C.S.st,ok=!lock&&can(st,KOECHER.cost)&&!C.jWait;
 const key=JSON.stringify([w,R,lock,ok,C.jEnd,b.id]);if(key===C.jKey)return;C.jKey=key;
 const rek=[R.serie&&`🔥 längste Serie: ${R.serie[0]} (Spieler ${R.serie[1]+1})`,R.beute&&`🍖 größte Beute: ${R.beute[0]} (Spieler ${R.beute[1]+1})`].filter(Boolean).join('<br>')||'noch keine';
 const E=C.jEnd;
 el.innerHTML=`<div class="jg-head"><b>🏹 Jägerhütte</b><small>Wild im Revier: ${w}</small><button class="jg-x" data-a="x">✕</button></div>
 ${E?`<div class="jg-end${E.biss?' bad':''}">${(m=>`<div class="jg-medal">${m[1]}</div><h2>${E.biss?'🐺 Erwischt! Die Hälfte ist weg.':m[2]+'!'}</h2>`)(MEDAL.find(([n])=>E.w>=n))}
  <p class="jg-big">🍖 ${E.w} ${E.f?`· 🦊 ${E.f}`:''}</p>
  <div class="jg-cards">${E.kills.map((k,i)=>`<span style="animation-delay:${.3+i*.15}s"${k.kopf?' class="kopf"':''}>${TIER[k.k].i}<small>${TIER[k.k].n}${k.kopf?' ⭐':''}</small></span>`).join('')||'<small>Nichts erlegt. Halten, warten bis der Kreis grün ist, dann loslassen.</small>'}</div>
  <p>🔥 beste Serie: ${E.best}${R.serie&&R.serie[0]===E.best&&E.best>1?' · <b>Rekord!</b>':''}</p><p><small>Die Beute geht zum Speicher.</small></p></div>`
 :`<div class="jg-intro"><p><b>Wischen</b> = umsehen · <b>Halten</b> = zielen (Bogen spannt, Kreis wird grün) · <b>Loslassen</b> = Schuss. Kopf = <b>Volltreffer</b> und sicher ein Fell. Leise sein: schnelles Schwenken und Fehlschüsse verscheuchen das Wild. 📯 Lockruf lässt Wild stehen und dich ansehen.</p>
  <p class="jg-tiere">${TK.map(k=>`<span>${TIER[k].i}<small>${TIER[k].n}</small></span>`).join('')}</p>
  <p><small>🐺 Wolf und 🐻 Bär kommen auf dich zu: erlegen, sonst ist die Hälfte der Beute weg. 🐗 Angeschossene Wildschweine stürmen.</small></p></div>`}
 <p class="jg-rek"><b>Rekorde</b><br>${rek}</p>
 <button class="jg-go" data-a="go" ${ok?'':'disabled'}>${C.jWait?'… in den Wald':E?'🏹 Nochmal auf die Pirsch':'🏹 Auf die Pirsch'}<small>${lock||`${KOECHER.pfeile} Pfeile · ${costStr(KOECHER.cost)}${can(st,KOECHER.cost)?'':' – fehlt!'}`}</small></button>`;
 el.onpointerdown=ev=>{const e=ev.target.closest('button');if(!e||e.disabled)return;ev.preventDefault();
  if(e.dataset.a==='x'){snd.play('back');closeJagd();return}
  if(e.dataset.a==='go'){C.jEnd=null;C.jWait=1;cmd({c:'jagd',b:b.id});snd.play('spann');C.jKey='';jagdUI();setTimeout(()=>{C.jWait=0;C.jKey='';if(C.jOpen)jagdUI()},4000)}};
}
