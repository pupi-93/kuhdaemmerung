/* Ewig Kölle – Client: Kampagne (Etappen, Zuzug-Check, Rückblick mit Verlaufskurve). Gibt nur HTML zurück; screens.js verdrahtet. */
import {C} from './common.js';
import {BUILD,ETAPPEN,GATE,GOAL,HIST,LK,ORTE,ZIEL,MSK,MSK2,MSN,MSN2,POP2,RING2,ROLES,SITES,WALL,broleOf,costStr,ringCells,yearOf,yearStr,zuzug} from '../sim.js';

/* „Ziele“ = Meilensteine der laufenden Epoche; „Epoche 1“ gibt es erst als Rückschau, wenn sie vollendet ist */
const TABS=[['ziele','🎯 Ziele'],['etappen','⭐ Etappen'],['zuzug','🏠 Zuzug'],['rueck','📈 Rückblick'],['ms','📜 Epoche 1']];
export const EPOCHE=['Epoche 1: Die Ubier','Epoche 2: Colonia (CCAA)','Epoche 2: Colonia vollendet'];
/* Meilensteine der laufenden Epoche: [erreicht, gesamt] */
export const msStand=S=>{const K=S.era?MSK2:MSK;return[K.filter(k=>S.ms[k]).length,K.length]};
const MARK={f:['🌊','Hochwasser'],r:['⚔️','Überfall'],b:['🥀','Missernte'],h:['🍽️','Hunger'],m:['🏛️','Meilenstein'],e:['⭐','Etappe']};
const num=n=>n.toLocaleString('de-DE');
const bar=(v,m)=>`<div style="height:8px;background:#1d2a20;border-radius:4px;overflow:hidden;margin:4px 0"><div style="height:100%;width:${Math.min(100,Math.max(0,v/m*100))}%;background:#7ac07a"></div></div>`;
const st=()=>(C.S.kp&&C.S.kp.st)||0;

function etappen(){
 const S=C.S,s=st();let h=`<p>Ziel der Epoche: <b>${num(GOAL)} Einwohner</b>. Jede Etappe bringt eine kleine Belohnung.${S.era?'':' <small>Zählt, sobald die Epoche 1 vollendet ist.</small>'}</p>`;
 ETAPPEN.forEach((e,i)=>{
  const done=i<s,cur=i===s;
  h+=`<h2>${done?'✅':cur?'👉':'⬜'} ${i+1}. ${e.n} <small>${num(e.pop)} Einwohner</small></h2>`;
  if(cur)h+=bar(S.pop,e.pop)+`<p><small>${num(S.pop)} / ${num(e.pop)} · Tipp: ${e.tip}</small></p>`;
  h+=`<p><small>Belohnung: ${costStr(e.rw)}${done?`<br>${e.txt}`:''}</small></p>`;
 });
 return h;
}
function check(){
 const rows=zuzug(C.S),ok=rows.filter(r=>r.ok||r.opt).length===rows.length;
 const run=C.S.dem===2,txt=run?'Zuzug läuft.':C.S.dem===1?'Es gäbe Bedarf, aber keine freie Wohnzone am Weg.':'Zurzeit zieht niemand zu.';
 let h=`<p><b>${run?'🟢':'🔴'} ${txt}</b> <small>Neue Bewohner kommen, wenn alle Punkte ✅ sind (Beliebtheit ist Bonus).</small></p>`;
 for(const r of rows){
  const R=ROLES[r.role];
  h+=`<h2>${r.ok?'✅':r.opt?'➖':'❌'} ${r.ic} ${r.n}</h2><p><small>${r.txt}${r.ok?'':`<br>${R.i} <b>${R.n}</b>: ${r.hint}`}</small></p>`;
 }
 return h+(ok?'':'')}
/* Verlaufskurve als SVG */
function curve(kp,S){
 if(!kp||!kp.h)return '<p><small>Noch keine Messpunkte.</small></p>';
 const pts=kp.h.map((v,i)=>[kp.t0+i*kp.d,v]);pts.push([S.ts,S.pop]);
 const t0=pts[0][0],t1=Math.max(pts[pts.length-1][0],t0+60),mx=Math.max(100,...pts.map(p=>p[1]))*1.15;
 const W=340,H=170,L=34,B=18,T=20,X=t=>L+(t-t0)/(t1-t0)*(W-L-4),Y=v=>H-B-v/mx*(H-B-T);
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;background:#16221a;border-radius:8px">`;
 for(const e of ETAPPEN)if(e.pop<mx)s+=`<line x1="${L}" x2="${W-4}" y1="${Y(e.pop)}" y2="${Y(e.pop)}" stroke="#ffe680" stroke-opacity=".35" stroke-dasharray="3 3"/><text x="${L-3}" y="${Y(e.pop)+3}" font-size="9" fill="#ffe680" text-anchor="end">${e.pop>=1000?e.pop/1000+'k':e.pop}</text>`;
 s+=`<line x1="${L}" x2="${L}" y1="${T}" y2="${H-B}" stroke="#587"/><line x1="${L}" x2="${W-4}" y1="${H-B}" y2="${H-B}" stroke="#587"/>`;
 const line=pts.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
 s+=`<polygon points="${L},${H-B} ${line} ${X(pts[pts.length-1][0]).toFixed(1)},${H-B}" fill="#7ac07a" fill-opacity=".25"/><polyline points="${line}" fill="none" stroke="#9fe69f" stroke-width="2"/>`;
 (kp.m||[]).forEach(([t,k],i)=>{if(t<t0||t>t1)return;const x=X(t),m=MARK[k]||['•',''];
  s+=`<line x1="${x}" x2="${x}" y1="${T-4}" y2="${H-B}" stroke="#fff" stroke-opacity=".25"/><text x="${x}" y="${T-6+(i%2)*0}" font-size="12" text-anchor="middle">${m[0]}</text>`});
 s+=`<text x="${L}" y="${H-4}" font-size="9" fill="#b9c4ad">${yearStr(yearOf(t0))}</text><text x="${W-4}" y="${H-4}" font-size="9" fill="#b9c4ad" text-anchor="end">${yearStr(yearOf(t1))}</text></svg>`;
 return s;
}
function rueck(){
 const S=C.S,kp=S.kp,n={};for(const m of (kp&&kp.m)||[])n[m[1]]=(n[m[1]]||0)+1;
 const peak=Math.max(S.pop,...((kp&&kp.h)||[0]));
 let h=`<p>${kp&&kp.end?'🏁 <b>Die Epoche ist vollendet.</b>':'Zwischenstand der Epoche.'} Einwohner im Lauf der Zeit, Ereignisse sind markiert.</p>`+curve(kp,S);
 h+=`<p><small>Heute <b>${num(S.pop)}</b> · Spitze <b>${num(peak)}</b> · Etappen <b>${st()}/${ETAPPEN.length}</b></small></p><p><small>`;
 h+=Object.keys(MARK).map(k=>`${MARK[k][0]} ${MARK[k][1]}: ${n[k]||0}`).join(' · ')+'</small></p>';
 return h;
}
/* Epoche 2: was für jeden Meilenstein schon steht und was noch fehlt */
const bau=k=>{const da=[...C.BL.values()].some(b=>b.k===k&&!b.tmp),d=BUILD[k],R=ROLES[broleOf(k)];
 return `${da?'✅':'⬜'} ${d.i} <b>${d.n}</b>${da?'':` · ${costStr(d.cost)} · baut ${R.i} ${R.n}${SITES[k]?` · Bauplatz: ${SITES[k].n}`:''}`}`};
function mauer(){
 const ring=ringCells(),need=Math.ceil(ring.length*RING2);
 const n=ring.filter(c=>C.TT[c]===WALL||C.TT[c]===GATE||C.TB[c]&&['nordtor','roemerturm'].includes(C.BL.get(C.TB[c])?.k)).length;
 return bar(n,need)+`${n>=need?'✅':'⬜'} 🧱 <b>Mauerlinie</b> · ${n} / ${need} Felder (orange auf der Karte, Wall oder Tor bauen)`;
}
/* gemeinsames Ziel auf der Weltkarte */
const rheinland=()=>{const z=C.W&&C.W.ziel||{},n=LK.filter(k=>z[k]).length;
 return`<h2>${n===LK.length?'✅':'🎯'} Rheinland: ${ZIEL.n} <small>${n}/${LK.length}</small></h2><p><small>${n===LK.length?HIST.rheinland[1]:`${LK.map(k=>`${z[k]?'✅':'⬜'} ${ORTE[k].kurz}`).join(' · ')}<br>⚔️ Feldherr: auf der 🧭 Weltkarte ein Lager antippen · Belohnung ${costStr(ZIEL.lohn)}`}</small></p>`};
function ziele(){
 const S=C.S;if(!S.era)return ms()+rheinland();
 const [n,m]=msStand(S),was={mauer:()=>[mauer(),bau('nordtor'),bau('roemerturm')],aqua:()=>[bau('aqua')],praet:()=>[bau('praet')],kapitol:()=>[bau('kapitol'),bau('thermen')],
  pop2:()=>[bar(S.pop,POP2)+`${num(S.pop)} / ${num(POP2)} Einwohner`]};
 let h=`<p>${S.era>1?'👑 <b>Die Colonia ist vollendet.</b> Epoche 3 gibt es noch nicht, ihr könnt weiterbauen.':'👑 Epoche 1 ist geschafft, <b>Epoche 2 läuft</b>. Ihr baut am selben Köln weiter.'} <b>${n}/${m}</b> Meilensteine.</p>`;
 for(const k of MSK2)h+=`<h2>${S.ms[k]?'✅':'⬜'} ${MSN2[k]}</h2><p><small>${S.ms[k]?HIST[k][1]:was[k]().join('<br>')}</small></p>`;
 return h+rheinland();
}
function ms(){
 const S=C.S;let h=`<p><small>${yearStr(yearOf(S.ts))}. Meilensteine der Ubier-Epoche.</small></p>`;
 for(const k of MSK)h+=`<h2>${S.ms[k]?'✅':'⬜'} ${MSN[k]}</h2><p><small>${k==='wall'?`${S.wall}/40 Wallfelder · `:k==='pop'?`${S.pop}/1000 Einwohner · `:k==='altar'?`${BUILD.altar.d} · ${costStr(BUILD.altar.cost)} · `:`${costStr(BUILD.harbor.cost)} · `}${HIST[k][1]}</small></p>`;
 return h+`<h2>${S.era?'👑':'🔒'} Danach: Colonia Claudia Ara Agrippinensium</h2><p><small>${S.era?HIST.agrippina[1]:'Wird freigeschaltet, wenn alle Meilensteine erreicht sind.'}</small></p>`;
}
export function kampagneHtml(tab){
 const era=C.S.era||0,T=era?TABS:TABS.filter(x=>x[0]!=='ms'),t=T.some(x=>x[0]===tab)?tab:'ziele',body={ziele,etappen,zuzug:check,rueck,ms}[t]();
 return `<div class="tree"><h1>🏛️ ${EPOCHE[era]||EPOCHE[2]}</h1><div style="display:flex;flex-wrap:wrap;gap:4px">${T.map(([k,n])=>`<button data-tab="${k}" class="${k===t?'':'alt'}" style="width:auto;flex:1;margin:0;padding:8px 6px;font-size:13px">${n}</button>`).join('')}</div>${body}<button id="closeTree">Zurück zur Stadt</button></div>`;
}
/* Geschichtstext einer erreichten Etappe (Hist-Schlüssel kp1…kp4) */
export function etappeHtml(k){
 const i=+k.slice(2)-1,e=ETAPPEN[i];if(!e)return '';
 return `<div class="hist"><h1>⭐ Etappe ${i+1}: ${e.n}</h1><p>${e.txt}</p><p><small>Belohnung: ${costStr(e.rw)}</small></p><button id="histOk">Weiter</button></div>`;
}
