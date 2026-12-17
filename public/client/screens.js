/* Ewig Kölle – Client: Vollbild-Seiten: Start, Lobby, Ziele, Geschichte. */
import {$,C,say} from './common.js';
import {BUILD,HIST,MSK,MSN,VERSION,costStr,yearOf,yearStr} from '../sim.js';
import {Local,Online,SAVE} from './net.js';
import {resize} from './view.js';
export const ov=$('ov'),hideOv=()=>{ov.style.display='none';C.lastUI=''};
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function showStart(err){
 ov.style.display='flex';
 const saved=(()=>{try{const s=JSON.parse(localStorage[SAVE]||'null');return s&&s.v>=5&&s.v<=VERSION?s:null}catch{return null}})();
 ov.innerHTML=`<div>
 <h1>🏛️ Ewig Kölle</h1>
 <p>Ihr seid Köln. Führt die Stadt vom Dorf der Ubier am Rhein bis zu dem, was sie heute ist – und weiter.</p>
 <p><b>Epoche 1: Die Ubier</b> (38 v. Chr.). Baut Wege und Wohnzonen, versorgt eure Bewohner und trotzt Hochwasser und Germanen.</p>
 ${err?`<p class="err">${esc(err)}</p>`:''}
 <input id="name" maxlength="16" placeholder="Dein Name" value="${esc(C.name)}">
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
 const nm=()=>{C.name=$('name').value.trim().slice(0,16);localStorage.kd_name=C.name};
 $('host').onclick=async()=>{nm();const r=await fetch('/api/new').then(r=>r.json()).catch(()=>null);if(!r)return showStart('Server nicht erreichbar.');connect(r.code)};
 $('join').onclick=()=>{nm();const c=$('code').value.trim().toUpperCase();if(/^[A-Z0-9]{4,8}$/.test(c))connect(c);else showStart('Bitte den Code eingeben.')};
 if(saved)$('cont').onclick=()=>{nm();hideOv();resize();C.introShown=true;C.net=new Local(false)};
 $('solo').onclick=()=>{nm();hideOv();resize();C.net=new Local(true)};
}
export function connect(code){
 history.replaceState(null,'',`?r=${code}`);
 localStorage.ek_last=code;
 C.net=new Online(code);
 ov.style.display='flex';ov.innerHTML=`<div><h1>🏛️ Verbinde …</h1></div>`;
}
export function showLobby(){
 if(!(C.net instanceof Online))return;
 const code=C.net.code,link=`${location.origin}/?r=${code}`;
 ov.style.display='flex';
 ov.innerHTML=`<div><h1>🏛️ Euer Köln</h1><p>Bis zu 5 Spieler. Schick den Code oder Link – man kann auch später jederzeit dazukommen.</p>
 <div class="code">${code}</div>
 <button id="share" class="alt">🔗 Link teilen</button>
 <ul>${C.lobby.seats.map((s,i)=>`<li>${s.on?'🟢':'⚪'} ${esc(s.name)}${i===C.me?' (du)':''}</li>`).join('')}</ul>
 <button id="start">▶️ Köln gründen</button>
 <button id="back" class="alt">Zurück</button></div>`;
 $('share').onclick=()=>navigator.share?navigator.share({title:'Ewig Kölle',text:`Bau mit mir Köln! Code ${code}`,url:link}).catch(()=>{}):navigator.clipboard.writeText(link).then(()=>say('Link kopiert'));
 $('start').onclick=()=>C.net.send({t:'start'});
 $('back').onclick=()=>{C.net.dead=1;C.net.ws.close();C.net=null;history.replaceState(null,'','/');showStart()};
}
export function showGoals(){
 let h=`<div class="tree"><h1>🏛️ Epoche 1: Die Ubier</h1><p>${yearStr(yearOf(C.S.ts))}. Erreicht alle Meilensteine, dann wird aus dem Oppidum Ubiorum die römische Colonia.</p>`;
 for(const k of MSK)h+=`<h2>${C.S.ms[k]?'✅':'⬜'} ${MSN[k]}</h2><p><small>${k==='wall'?`${C.S.wall}/40 Wallfelder · `:k==='pop'?`${C.S.pop}/1000 Einwohner · `:k==='altar'?`${BUILD.altar.d} · ${costStr(BUILD.altar.cost)} · `:`${costStr(BUILD.harbor.cost)} · `}${HIST[k][1]}</small></p>`;
 h+=`<h2>${C.S.era?'👑':'🔒'} Danach: Colonia Claudia Ara Agrippinensium</h2><p><small>${C.S.era?HIST.agrippina[1]:'Wird freigeschaltet, wenn alle Meilensteine erreicht sind.'}</small></p>`;
 h+=`<h2>🔭 Fernziele</h2><p><small>⛪ Den Dom bauen (ab dem Mittelalter, über mehrere Epochen) · 🌍 Welthauptstadt werden</small></p>`;
 h+='<button id="closeTree">Zurück zur Stadt</button></div>';
 ov.style.display='flex';ov.innerHTML=h;$('closeTree').onclick=hideOv;
}
export function showHist(k){
 const h=HIST[k];if(!h)return;
 ov.style.display='flex';
 ov.innerHTML=`<div class="hist"><h1>📜 ${esc(h[0])}</h1><p>${esc(h[1])}</p><button id="histOk">Weiter</button></div>`;
 $('histOk').onclick=hideOv;
}
