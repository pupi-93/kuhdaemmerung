/* Ewig Kölle – Client: Reisen auf der Weltkarte: Weltuhr, Züge zeichnen, Knöpfe im Info-Blatt (Handel, Spähen), Liste mit Berichten.
   Der Server schickt die Welt nur bei Änderungen (weltSnap), Bewegung und Countdown rechnet das Handy. Karte: weltkarte.js */
import {$,C,RL} from './common.js';
import {HEIM,ORTE,ROLES,SPAEH,can,costStr,karrenWeg,karrenZahl,kursText,laufzeit,mmss,spaeherWeg,tausch,wo} from '../sim.js';
import {nachBild} from '../draw/rheinland.js';
import {esc} from './screens.js';
import {names} from './sync.js';
C.W=null;C.wN=1;
const an=()=>performance.now();
export function onWelt(m){C.W={...m,an:an()};C.wNeu=true;C.wKey='';marke()}
/* Weltuhr: Solo direkt aus der Simulation, online seit der letzten Nachricht weitergezählt */
export const weltZeit=()=>C.net&&C.net.W?C.net.W.time:!C.W?0:C.W.time+(C.W.paused?0:(an()-C.W.an)/1000);
export function weltHalt(){if(C.W)Object.assign(C.W,{time:weltZeit(),paused:1})}

/* ---------- Neue Berichte: rote Zahl am 🧭 und am 📜 ---------- */
const lkey=()=>'ek_ber_'+(C.net&&C.net.code||'solo');
const neu=()=>{const g=+localStorage[lkey()]||0,b=C.W?C.W.ber:[];return b.length&&g>b[0].i?b.length:b.filter(q=>q.i>g).length} /* kleinere Nummern = neues Köln */;
export function marke(){const n=C.szene?(C.W?C.W.ber.filter(q=>q.i>(C.wGel||0)).length:0):neu();for(const i of ['weltBtn','wListe']){const b=$(i);if(b)b.dataset.n=n||''}}
export function gelesen(){const i=C.W&&C.W.ber[0]?C.W.ber[0].i:0;C.wGel=i;if(!C.szene)localStorage[lkey()]=i;marke()}

/* ---------- Züge auf der Karte ---------- */
const BILD={handel:'🛒',spaeh:'👁️'};
export function malZuege(g,V){
 if(!C.W)return;const t=weltZeit();
 for(const z of C.W.zuege){
  const [x,y]=nachBild(V,...wo(z,t)),b=nachBild(V,ORTE[z.nach].x,ORTE[z.nach].y),r=Math.max(12,Math.min(18,V.k));
  g.setLineDash([3,6]);g.lineCap='round';g.strokeStyle=z.heim?'#ffffffb0':'#ffe066';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(...b);g.stroke();g.setLineDash([]);
  g.fillStyle='#0004';g.beginPath();g.ellipse(x,y+r*.95,r*.8,r*.25,0,0,7);g.fill();
  g.fillStyle=z.heim?'#f4efe0':'#ffe9a8';g.strokeStyle='#5a3a12';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
  g.font=`${Math.round(r*1.15)}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(BILD[z.art]||'🚩',x,y+1);g.textBaseline='alphabetic';
  const s=mmss(z.t0+z.dur-t);g.font='700 11px system-ui';const w=g.measureText(s).width+8;g.fillStyle='#000b';g.beginPath();g.roundRect(x-w/2,y-r-17,w,15,5);g.fill();g.fillStyle='#ffe680';g.fillText(s,x,y-r-5.5);
 }
}
/* Zug unter dem Finger? */
export function zugAt(V,px,py){const t=weltZeit();return!!C.W&&C.W.zuege.some(z=>{const [x,y]=nachBild(V,...wo(z,t));return Math.hypot(px-x,py-y)<22})}

/* ---------- Info-Blatt ---------- */
const knopf=(a,h,off,cls='')=>`<button data-a="${a}" class="${cls}"${off?' disabled':''}>${h}</button>`;
const rolle=r=>knopf('rolle:'+r,`${ROLES[r].i} ${ROLES[r].n} werden`,false,'w-rolle');
const vor=t=>{const m=Math.floor((weltZeit()-t)/60);return m<1?'gerade eben':`vor ${m} Min.`};
export const kursVon=k=>{const q=C.W&&C.W.wissen[k];return q&&q.k&&q.bis>weltZeit()?q:null};
const frei=()=>C.W?karrenZahl(C.BL.values())-karrenWeg(C.W.zuege):0;
/* Schlüssel: nur wenn sich hier etwas ändert, wird das Blatt neu gebaut (sonst gingen Antipper verloren) */
export function reiseKey(k){
 const st=C.S.st,o=ORTE[k],ks=kursVon(k),q=C.W&&C.W.wissen[k];
 return[C.wN,RL('handel'),RL('feld'),frei(),C.W&&spaeherWeg(C.W.zuege),can(st,SPAEH.cost),ks&&ks.k,q&&vor(q.t),(o.tausch||[]).map((t,i)=>can(st,tausch(k,i,C.wN)[0]))].join();
}
export function aktionen(k){
 const o=ORTE[k],q=C.W&&C.W.wissen[k],ks=kursVon(k),f=frei(),st=C.S.st;C.wN=Math.max(1,Math.min(C.wN,Math.max(1,f)));
 let h='';
 if(o.tausch){
  const zu=!!RL('handel');
  h+=`<h3>⚖️ Tauschen <small>Fahrt ${mmss(laufzeit(HEIM,k,['karren']))} je Weg</small></h3>
  <p class="w-kurs">${ks?`${o.n} ${kursText(ks.k)}, noch <b data-bis="${ks.bis}"></b>`:'Kurs unbekannt, die Mengen sind geschätzt. Ein Späher findet ihn heraus.'}</p>
  <div class="w-karren">${knopf('n:-1','−',C.wN<2)}<span>${f>0?`🛒 <b>${C.wN}</b> von ${f} Karren`:'🛒 alle Karren unterwegs'}</span>${knopf('n:1','+',C.wN>=f)}</div>
  <div class="w-tausch">${o.tausch.map((t,i)=>{if(t.era&&!C.S.era)return'';const [a,b]=tausch(k,i,C.wN,ks?ks.k:1);return knopf('tausch:'+i,`${costStr(a)} <i>→</i> ${ks?'':'ca. '}${costStr(b)}`,zu||f<1||!can(st,a))}).join('')}</div>${zu?rolle('handel'):''}`;
 }
 const n=C.W?spaeherWeg(C.W.zuege):0,zu=!!RL('feld');
 h+=`<h3>👁️ Spähen <small>Ankunft nach ${mmss(laufzeit(HEIM,k,['spaeher']))}</small></h3>`;
 if(o.art==='lager'&&q)h+=`<p class="w-kurs">${q.still?'Nur wenige Krieger, keine Gefahr':`Ein Überfall käme mit ${q.n} × ${q.men} Kriegern`} (${vor(q.t)}).</p>`;
 h+=zu?rolle('feld'):knopf('spaeh',`Späher schicken <small>${costStr(SPAEH.cost)} · ${SPAEH.max-n} von ${SPAEH.max} frei</small>`,n>=SPAEH.max||!can(st,SPAEH.cost),'w-breit');
 if(o.art==='lager')h+='<p class="w-bald">Angreifen kommt mit dem nächsten Teil.</p>';
 return h;
}
/* Liste 📜: wer unterwegs ist, darunter die Berichte */
export const listeKey=()=>C.W?[C.W.zuege.map(z=>z.id+'.'+(z.heim||0)),C.W.ber[0]&&C.W.ber[0].i,C.W.ber.length,RL('handel'),RL('feld'),C.W.ber.map(b=>vor(b.t))].join():'';
export function liste(){
 if(!C.W)return'';const last=z=>z.art==='handel'?costStr(z.last.g):'';
 const Z=[...C.W.zuege].sort((a,b)=>a.t0+a.dur-b.t0-b.dur).map(z=>`<div class="w-zug"><span>${BILD[z.art]||'🚩'}</span><div><b>${z.heim?`zurück ${ORTE[z.von].art==='lager'?'vom':'aus'} ${ORTE[z.von].n}`:`${ORTE[z.nach].art==='lager'?'zum':'nach'} ${ORTE[z.nach].n}`}</b><small>${esc(names('Spieler '+((z.last.p||0)+1)))}${last(z)?' · '+last(z):''} · Ankunft in <u data-bis="${z.t0+z.dur}"></u></small></div>${z.heim||RL(z.art==='handel'?'handel':'feld')?'':knopf('kehr:'+z.id,'↩ Umkehren')}</div>`).join('');
 const B=C.W.ber.map(b=>`<p class="w-ber">${esc(names(b.text))} <small>${vor(b.t)}</small></p>`).join('');
 return`<h3>Unterwegs</h3>${Z||'<p class="w-bald">Niemand. Tippe einen Ort an, um Karren oder Späher zu schicken.</p>'}<h3>📜 Berichte</h3>${B||'<p class="w-bald">Noch keine.</p>'}`;
}
/* Countdowns im Blatt, ohne es neu zu bauen */
export function uhren(el){const t=weltZeit();for(const u of el.querySelectorAll('[data-bis]')){const s=mmss(+u.dataset.bis-t);if(u.textContent!==s)u.textContent=s}}
