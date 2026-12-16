/* Ewig Kölle – Client: Rollen: Übersicht, Rollenleiste, rote Zahlen. */
import {$,C,myRole} from './common.js';
import {RK,ROLES} from '../sim.js';
import {cmd} from './net.js';
import {esc,hideOv,ov} from './screens.js';
export function showRoles(){
 const taken=C.S?C.S.roles:[];
 ov.style.display='flex';
 ov.innerHTML=`<div class="tree"><h1>📜 Rollen & Aufgaben</h1><p>Nur wer gerade eine Rolle spielt, darf ihre Arbeit tun. Wechsel jederzeit oben in der Leiste. Jede Rolle hat zwei Aufgaben; erledigte bringen Waren und Ansehen ⭐.</p>
 ${RK.map(k=>{const who=C.lobby?taken.map((r,i)=>r===k&&i!==C.me&&C.lobby.seats[i]?C.lobby.seats[i].name:null).filter(Boolean):[];
  return`<button class="${myRole()===k?'':'alt'}" data-r="${k}">${ROLES[k].i} ${ROLES[k].n}<small>${{bau:'Wege, Wohnzonen, Versorgung, Meilenstein-Bauten',handel:'Nahrung, Warenketten, Handel mit Römern',feld:'Wachposten, Regimenter, Wall, Verteidigung',priester:'läuft durch die Stadt und in die Häuser, segnet und heilt. Brunnen, Ara Ubiorum',koebes:'bedient die Gäste in der Schänke (Minispiel), Feste, Zufriedenheit. Mit Sprüchen'}[k]}${who.length?' · auch: '+who.join(', '):''} · ⭐ ${C.S&&C.S.rep[k]||0}</small></button>`+((C.S&&C.S.qs[k])||[]).map(([t,c,n])=>`<span class="chip ${c>=n?'done':'open'}">${t}<small>${c}/${n}</small></span>`).join('')}).join('')}
 <button id="closeTree" class="alt">Zurück zur Stadt</button>
 </div>`;
 ov.querySelectorAll('button[data-r]').forEach(b=>b.onclick=()=>{cmd({c:'role',r:b.dataset.r});C.mode=null;C.menu=null;C.sel=null;hideOv()});$('closeTree').onclick=hideOv;
}
/* ---------- Rollenleiste: wechseln, eigene Aufgaben, rote Zahl = dort drängt etwas ---------- */
export function urgent(r){
 const bl=[...C.BL.values()],v=C.S.val;
 if(r==='bau')return C.S.dem===1?1:0;
 if(r==='handel')return C.S.evs.trader?1:0;
 if(r==='feld')return C.S.evs.raid?1:0;
 if(r==='priester')return (C.R?C.R.regs.filter(g=>g.side===0&&g.men<g.max).length:0)+(v.happy<.4?1:0);
 if(r==='koebes')return bl.filter(b=>b.k==='tavern').reduce((n,b)=>n+(C.S.ord.get(b.id)||[]).length,0);
 return 0;
}
C.lastRB='';
export function roleBar(){
 const role=myRole()||'bau',qs=C.S.qs[role]||[],u=RK.map(urgent);
 const key=role+u.join()+JSON.stringify(qs)+(role==='koebes'?C.S.fame:'');if(key===C.lastRB)return;C.lastRB=key;
 const el=$('roles');el.textContent='';
 const q=document.createElement('div');q.className='rq';
 q.innerHTML=`<b>${ROLES[role].i} ${ROLES[role].n}</b>`+(qs.length?qs.map(([t,c,n])=>`<span class="${c>=n?'ok':''}">${esc(t)} <em>${c}/${n}</em></span>`).join(''):'<span>gerade keine Aufgabe</span>')+(role==='koebes'?`<span>⭐ Beliebtheit ${C.S.fame} %</span>`:'');
 q.onclick=showRoles;el.appendChild(q);
}
