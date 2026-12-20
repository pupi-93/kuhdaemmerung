/* Ewig Kölle – Client: Jagd des Jägers. Fenster wie die Theke: Start (Revier, Ausrüstung, Rekorde), Action-Jagd (public/jagd/), Bilanz. */
import {$,C} from './common.js';
import {AUSR,KOECHER,TIER,TK,can,costStr,roleLock} from '../sim.js';
import {cmd} from './net.js';
import {mountJagd} from '../jagd/spiel.js';
import {GEGNER} from '../jagd/gegner.js';
import {snd} from '../sfx.js';
C.jOpen=null;C.jg=null;C.jEnd=null;C.jWait=0;C.jDone=-1; /* jDone: Start des zuletzt beendeten Jagdgangs (nicht wieder öffnen) */
/* Trophäen und Wolfsrudel an die Hütten hängen (für das Bild in der Stadt, draw/wasser.js) */
export function jagdSchmuck(){const J=C.S&&C.S.jg;if(J)C.jgL=J;const L=C.jgL;if(!L)return;
 for(const b of C.BL.values())if(b.k==='jaeger'){b.tro=(L.t||{})[b.id];b.wf=L.wf&&L.wf[0]===b.id?L.wf[1]:0;b.tx=JSON.stringify([b.tro,b.wf])}}
const mine=()=>C.S&&C.S.jg&&C.S.jg.g[C.me]||null;
export function openJagd(id){C.jOpen=id;C.sel=null;C.menuOpen=false;C.jEnd=null;C.jKey='';jagdUI()}
export function closeJagd(){if(C.jg){C.jg.heim();return}C.jOpen=null;const el=$('jagd');el.style.display='none';el.classList.remove('spielt');C.lastUI=''}
/* Hütte mit dem meisten Wild (für das Menü) */
export function besteHuette(){const w=C.S.jg.w||{},h=[...C.BL.values()].filter(b=>b.k==='jaeger');return h.sort((a,b)=>(w[b.id]||0)-(w[a.id]||0))[0]}
function ende(biss,r){
 const g=mine();if(g)C.jDone=g[1];if(C.jg){C.jg.stop();C.jg=null}
 cmd({c:biss?'biss':'heim',z:r.z,d:r.d});
 C.jEnd={w:biss?Math.floor(r.wild/2):r.wild,f:biss?Math.floor(r.fell/2):r.fell,best:r.best,biss,kills:r.kills,d:r.d,lvl:r.lvl};
 snd.play(biss?'fail':'goal');C.jKey='';$('jagd').classList.remove('spielt');jagdUI();
}
const MEDAL=[[40,'🥇','Gold'],[22,'🥈','Silber'],[10,'🥉','Bronze'],[0,'🌿','Grünschnabel']];
export function jagdUI(){
 const el=$('jagd'),b=C.BL.get(C.jOpen);if(!b||!C.S){if(!C.jg)closeJagd();return}
 el.style.display='flex';
 if(C.jg)return; /* läuft: Spiel nicht neu bauen */
 const g0=mine(),g=g0&&g0[1]!==C.jDone?g0:null,A=C.S.jg.a||{};
 if(g&&!C.jEnd){C.jWait=0;el.classList.add('spielt');el.innerHTML=`<div class="jg-host"></div><button class="jg-heim" data-a="x">⏏ Heim</button>`;
  const wf=C.S.jg.wf;C.jg=mountJagd(el.querySelector('.jg-host'),{TIER,TK,ausr:A,pfeile:g[2],rudel:wf&&wf[0]===b.id?wf[1]:0,bestand:(C.S.jg.w||{})[b.id]||0,ep:(C.S.era||0)>=1?1:0,
   send:m=>cmd(m),ende,sound:n=>snd.play(n)});
  el.onpointerdown=ev=>{if(ev.target.closest('[data-a=x]')){ev.preventDefault();C.jg&&C.jg.heim()}};return}
 const w=(C.S.jg.w||{})[b.id]??'?',R=C.S.jg.r||{},lock=roleLock(C.S.roles,C.me,'jaeger'),st=C.S.st,ok=!lock&&can(st,KOECHER.cost)&&!C.jWait;
 const key=JSON.stringify([w,R,lock,ok,C.jEnd,b.id,A,st.fell|0,C.S.jg.wf,(C.S.jg.t||{})[b.id]]);if(key===C.jKey)return;C.jKey=key;
 const rek=[R.serie&&`🔥 längste Serie: ${R.serie[0]} (Spieler ${R.serie[1]+1})`,R.beute&&`🍖 größte Beute: ${R.beute[0]} (Spieler ${R.beute[1]+1})`,R.tiefe&&`🌲 tiefster Gang: Tiefe ${R.tiefe[0]} (Spieler ${R.tiefe[1]+1})`].filter(Boolean).join('<br>')||'noch keine';
 const E=C.jEnd,pf=KOECHER.pfeile+4*(A.koecher||0);
 const laden=Object.entries(AUSR).map(([k,a])=>{const lv=A[k]||0,max=lv>=a.cost.length,c=max?0:a.cost[lv];
  return`<button data-a="ausr" data-k="${k}" ${max||lock||(st.fell||0)<c?'disabled':''}><span>${a.i} ${a.n} <i>${'★'.repeat(lv)}${'☆'.repeat(a.cost.length-lv)}</i></span><small>${a.t}</small><small>${max?'ganz ausgebaut':`${c} 🦊`}</small></button>`}).join('');
 el.innerHTML=`<div class="jg-head"><b>🏹 Jägerhütte</b><small>Wild im Revier: ${w} · 🦊 im Speicher: ${Math.floor(st.fell||0)}</small><button class="jg-x" data-a="x">✕</button></div>
 ${E?`<div class="jg-end${E.biss?' bad':''}">${(m=>`<div class="jg-medal">${m[1]}</div><h2>${E.biss?'🐺 Erwischt! Die Hälfte ist weg.':m[2]+'!'}</h2>`)(MEDAL.find(([n])=>E.w>=n))}
  <p class="jg-big">🍖 ${E.w} ${E.f?`· 🦊 ${E.f}`:''}</p>
  <div class="jg-cards">${E.kills.map((k,i)=>(T=>`<span style="animation-delay:${.3+i*.08}s"${k.kopf||k.gold?' class="kopf"':''}>${T.i}<small>${k.gold?'golden ':''}${T.n}${k.kopf?' ⭐':''}</small></span>`)(TIER[k.k]||GEGNER[k.k])).join('')||'<small>Nichts erlegt. Rechts nach hinten ziehen, golden loslassen.</small>'}</div>
  <p>🔥 beste Serie: ${E.best} · 🌲 Tiefe ${E.d} · ⭐ Stufe ${E.lvl}</p><p><small>Die Beute geht zum Speicher.</small></p></div>`
 :`<div class="jg-intro"><p><b>Links</b> ziehen = laufen, wenig ziehen = schleichen. <b>Rechts</b> nach hinten ziehen = Bogen spannen, der Pfeil fliegt in die Gegenrichtung. <b>Loslassen</b> = Schuss. Ist der Ring <b>golden</b>, gibt's einen <b>Volltreffer</b>. Unbemerkt von hinten auch. Am Computer: <b>WASD</b> laufen, <b>Maus halten</b> spannt zum Zeiger.</p>
  <p class="jg-tiere">${TK.filter(k=>TIER[k].w).map(k=>`<span>${TIER[k].i}<small>${TIER[k].n}</small></span>`).join('')}</p>
  <p><small>Pfeile aufsammeln! Je tiefer (nach oben), desto wilder. 🐺🐻🐗 und ab Tiefe 1 Wilderer und Räuber verletzen dich: 3 Herzen, dann ist die Hälfte der Beute weg. Truhen und Stufen geben Gaben.</small></p></div>`}
 ${(C.S.jg.wf&&C.S.jg.wf[0]===b.id)?`<p class="jg-wolf">🐺 ${C.S.jg.wf[1]} Wölfe reißen unsere Vorräte! Auf die Jagd und sie erlegen.</p>`:''}
 ${(t=>t?`<p class="jg-troph"><b>Trophäenwand</b><br>${Object.entries(t).map(([k,n])=>`<span>${k==='gold'?'✨':TIER[k].i}<small>${k==='gold'?'golden':TIER[k].n} ×${n}</small></span>`).join('')}</p>`:'')((C.S.jg.t||{})[b.id])}
 <div class="jg-laden">${laden}</div>
 <p class="jg-rek"><b>Rekorde</b><br>${rek}</p>
 <button class="jg-go" data-a="go" ${ok?'':'disabled'}>${C.jWait?'… in den Wald':E?'🏹 Nochmal auf die Jagd':'🏹 Auf die Jagd'}<small>${lock||`${pf} Pfeile · ${costStr(KOECHER.cost)}${can(st,KOECHER.cost)?'':' – fehlt!'}`}</small></button>`;
 el.onpointerdown=ev=>{const e=ev.target.closest('button');if(!e||e.disabled)return;ev.preventDefault();
  if(e.dataset.a==='x'){snd.play('back');closeJagd();return}
  if(e.dataset.a==='ausr'){cmd({c:'ausr',k:e.dataset.k});snd.play('up');return}
  if(e.dataset.a==='go'){snd.unlock();C.jEnd=null;C.jWait=1;cmd({c:'jagd',b:b.id});snd.play('spann');C.jKey='';jagdUI();setTimeout(()=>{C.jWait=0;C.jKey='';if(C.jOpen)jagdUI()},4000)}};
}
