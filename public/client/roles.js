/* Ewig Kölle – Client: Rollen: Übersicht (Avatar, Jetzt wichtig, Aufgaben, baubare Gebäude), Rollenleiste, rote Zahlen. */
import {$,C,myRole} from './common.js';
import {kneipe,BK,BUILD,PAINT,RK,ROLES,broleOf} from '../sim.js';
import {avatar,avatarName,tile} from '../art.js';
import {thumb} from '../render.js';
import {cmd} from './net.js';
import {esc,hideOv,ov,showGoals} from './screens.js';
import {suggest} from './explain.js';
import {raidIn} from './reise.js';
const DESC={bau:'Wege, Wohnzonen, Versorgung, Meilenstein-Bauten',handel:'Nahrung, Warenketten, Handel mit Römern',feld:'Wachposten, Regimenter, Wall, Verteidigung',priester:'läuft durch die Stadt und in die Häuser, segnet und heilt. Brunnen, Ara Ubiorum',koebes:'bedient die Gäste in der Schänke (Minispiel), Feste, Zufriedenheit. Mit Sprüchen',jaeger:'pirscht im Wald (Minispiel): Wild für die Speicher, Felle für Kleidung und Handel. Jägerhütte, Schneiderei'};
/* Was drängt gerade für Rolle r? */
function nowFor(r){
 const S=C.S,v=S.val,L=[],bl=[...C.BL.values()];
 if(r===myRole()){const s=suggest();if(s)L.push(s)}
 if(r==='bau'){if(S.dem===1)L.push('🏠 Leute wollen zuziehen, aber es fehlt Wohnzone.');if(S.hunger)L.push('🍽️ Hunger in der Stadt!')}
 if(r==='handel'){if(S.evs.trader)L.push(`🍷 Ein römischer Händler ist da (noch ${S.evs.trader}s).`);if(v.food<.6)L.push('🍞 Nahrung wird knapp.')}
 if(r==='feld'){if(S.evs.raid)L.push('⚔️ Germanen greifen an!');else if(raidIn())L.push(`⚔️ Germanen ziehen heran, Ankunft in ${raidIn()}. Siehe 🧭 Weltkarte.`);else if(v.safety<.5)L.push('🛡️ Viele Häuser fühlen sich unsicher.')}
 if(r==='priester'){const w=C.R?C.R.regs.filter(g=>g.side===0&&g.men<g.max).length:0;if(w)L.push(`❤️ ${w} Regiment${w>1?'er':''} verwundet.`);if(v.happy<.4)L.push('😞 Die Leute sind unzufrieden.');if(v.health<.5)L.push('💧 Vielen Häusern fehlt Wasser.')}
 if(r==='koebes'){const n=urgent('koebes');if(n)L.push(`🍺 ${n} Gäste warten an der Theke.`);else if(!bl.some(b=>kneipe(b.k)))L.push('🍺 Noch keine Schänke: Bau eine!');if((v.joy??0)<.4)L.push('Wenig Geselligkeit in den Häusern.')}
 if(r==='jaeger'){if(C.S.jg&&C.S.jg.wf)L.push('🐺 Wolfsrudel an der Stadt – auf die Jagd und vertreiben!');if(!bl.some(b=>b.k==='jaeger'))L.push('🏹 Noch keine Jägerhütte: Bau eine am Waldrand!');else if(v.food<.6)L.push('🍖 Nahrung wird knapp – auf die Pirsch!')}
 const q=(S.qs[r]||[]).find(([,c,n])=>c<n);
 if(!L.length)L.push(q?`Nächste Aufgabe: ${q[0]}`:'Alles ruhig.');
 return[...new Set(L)].slice(0,3);
}
function card(r,era,cur){
 const who=C.lobby?C.S.roles.map((x,i)=>x===r&&i!==C.me&&C.lobby.seats[i]?C.lobby.seats[i].name:null).filter(Boolean):[];
 const qs=C.S.qs[r]||[],bk=BK.filter(k=>!BUILD[k].auto&&broleOf(k)===r),pk=['road','zone','wall','dike'].filter(k=>broleOf(k)===r);
 return`<section class="rc" data-c="${r}"><div class="rhead"><div><b>${ROLES[r].i} ${ROLES[r].n}</b><small>${avatarName(r,era)}</small><small>⭐ Ansehen ${C.S.rep[r]||0}${who.length?' · spielt: '+esc(who.join(', ')):''}</small></div></div>
 <h3>Jetzt wichtig</h3>${nowFor(r).map(t=>`<p class="now">${esc(t)}</p>`).join('')}
 <h3>Aufgaben</h3>${qs.length?qs.map(([t,c,n])=>`<div class="qb${c>=n?' ok':''}"><span>${c>=n?'✅ ':''}${esc(t)}</span><em>${c}/${n}</em><i><u style="width:${Math.min(100,Math.round(c/n*100))}%"></u></i></div>`).join(''):'<p class="now">gerade keine</p>'}
 <h3>Darf bauen</h3><div class="rb">${bk.map(k=>`<figure><img src="${thumb(k)}" alt=""><figcaption>${BUILD[k].n}</figcaption></figure>`).join('')}${pk.map(k=>`<figure><img class="px" src="${tile(k)}" alt=""><figcaption>${PAINT[k].n}</figcaption></figure>`).join('')}${!bk.length&&!pk.length?'<small>nichts – dafür andere Arbeit</small>':''}</div>
 <p class="desc">${DESC[r]}</p>
 <button data-r="${r}" class="${r===cur?'alt':''}"${r===cur?' disabled':''}>${r===cur?'✓ Deine Rolle':'Rolle übernehmen'}</button></section>`;
}
/* Übersicht: oben Avatare zum Wählen, darunter je Rolle eine Karte zum Wischen */
export function showRoles(show){
 if(!C.S)return;
 const cur=myRole()||'bau',era=C.S.era||0,start=RK.includes(show)?show:cur;
 ov.style.display='flex';
 ov.innerHTML=`<div class="tree rv"><h1>📜 Rollen</h1><div class="rtabs">${RK.map(r=>{const u=urgent(r);return`<button class="rt${r===start?' on':''}" data-v="${r}"><img src="${avatar(r,era)}" alt=""><span>${ROLES[r].n}</span>${u?`<i>${u}</i>`:''}${r===cur?'<em>du</em>':''}</button>`}).join('')}</div>
 <div class="rcar">${RK.map(r=>card(r,era,cur)).join('')}</div>
 <h3>Mehr</h3><div class="mehrb"><button data-m="fly">🗺️ Vogelflug an/aus</button><button data-m="bird">🕊️ Vogel wählen</button><button data-m="gfx">⚙️ Grafik &amp; Kamera</button><button data-m="comp">🧭 Ansicht zurück</button><button data-m="goals">🏛️ Ziele</button><button data-m="pause">⏸️ Pause</button></div>
 <button id="closeTree" class="alt">Zurück zur Stadt</button></div>`;
 const car=ov.querySelector('.rcar'),tabs=[...ov.querySelectorAll('.rt')];
 const mark=i=>tabs.forEach((t,j)=>t.classList.toggle('on',i===j));
 /* erster Tipp blättert zur Rolle, zweiter Tipp auf die gewählte Rolle übernimmt sie und schließt */
 tabs.forEach((t,i)=>t.onclick=()=>{if(t.classList.contains('on')){pickRole(RK[i]);C.sel=null;C.spot=null;hideOv();return}go=Date.now()+700;car.scrollTo({left:i*car.clientWidth,behavior:'smooth'});mark(i)});
 /* während das Programm blättert, zählt nur das Ziel (sonst blinkt die Markierung über die Zwischenrollen) */
 let go=0;
 car.onscroll=()=>{if(Date.now()>go)mark(Math.round(car.scrollLeft/(car.clientWidth||1)))};
 requestAnimationFrame(()=>{car.scrollLeft=RK.indexOf(start)*car.clientWidth});
 ov.querySelectorAll('button[data-r]').forEach(b=>b.onclick=()=>{pickRole(b.dataset.r);C.sel=null;C.spot=null;hideOv()});const M={fly:()=>$('flyBtn').click(),bird:()=>$('birdBtn').click(),gfx:()=>$('gfxBtn').click(),comp:()=>$('compass').click(),pause:()=>cmd({c:'pause'})};
 ov.querySelectorAll('button[data-m]').forEach(b=>b.onclick=()=>{if(b.dataset.m==='goals'){showGoals();return}hideOv();M[b.dataset.m]()});
 $('closeTree').onclick=hideOv;
}
/* Rolle übernehmen (von der Rollenübersicht, von einem Gebäude- oder Regimentsknopf). Gleiche Rolle = nichts */
export function pickRole(r){if(r&&r!==myRole())cmd({c:'role',r});C.mode=null;C.menu=null}
/* ---------- Rollenleiste: eigene Aufgaben, rote Zahl = dort drängt etwas ---------- */
export function urgent(r){
 const bl=[...C.BL.values()],v=C.S.val;
 if(r==='bau')return C.S.dem===1?1:0;
 if(r==='handel')return C.S.evs.trader?1:0;
 if(r==='feld')return C.S.evs.raid||raidIn()?1:0;
 if(r==='priester')return (C.R?C.R.regs.filter(g=>g.side===0&&g.men<g.max).length:0)+(v.happy<.4?1:0);
 if(r==='koebes')return bl.filter(b=>kneipe(b.k)).reduce((n,b)=>n+(C.S.ord.get(b.id)||[]).length,0);
 return 0;
}
C.lastRB='';
/* Quest-Texte kürzer für die Leiste oben rechts (der Text selbst bleibt in der Simulation) */
const kurz=t=>t.replace(/^Bringe Köln auf (\d+) Einwohner$/,'$1 Einwohner').replace(/^(\d+) Häuser auf Stufe Langhaus$/,'$1 Langhäuser').replace(/^Handle (\d+)× mit dem römischen Händler$/,'$1× Händler');
export function roleBar(){
 const role=myRole()||'bau',qs=C.S.qs[role]||[],u=RK.map(urgent);
 const key=role+C.S.era+u.join()+JSON.stringify(qs)+(role==='koebes'?C.S.fame:'');if(key===C.lastRB)return;C.lastRB=key;
 const el=$('roles');el.textContent='';
 const q=document.createElement('div');q.className='rq';
 q.innerHTML=`<b>${ROLES[role].n}</b>`+(qs.length?qs.map(([t,c,n])=>`<span class="${c>=n?'ok':''}">${esc(kurz(t))} <em>${c}/${n}</em></span>`).join(''):'<span>gerade keine Aufgabe</span>')+(role==='koebes'?`<span>⭐ Beliebtheit ${C.S.fame} %</span>`:'');
 q.onclick=()=>showRoles();el.appendChild(q);
}
