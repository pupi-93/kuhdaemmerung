/* Ewig Kölle – Weltkarte: was die Spieler auf der Karte befehlen (spähen, handeln, umkehren; angreifen: lager.js) und was am Ziel passiert.
   Züge selbst: welt.js. Preise, Karren, Kosten: welt-data.js.
   w.orte = Kurs je Ort (kennt nur der Server), w.wissen = was die Spieler davon wissen, w.ber = Berichte für alle.
   w._neu = es gibt Neues für die Handys (wird nicht gespeichert). */
import {ICON,can,costStr,roleLock} from './data.js';
import {G,pay,qadd,rnd,say,use} from './state.js';
import {command} from './commands.js';
import {ANKUNFT,losschicken,umkehren} from './welt.js';
import {lagerBefehl,lagerWissen} from './lager.js';
import {BERICHTE,HEIM,KARREN,KURS,ORTE,SPAEH} from './welt-data.js';

export const mmss=s=>{s=Math.max(0,Math.ceil(s-.01));return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
/* Karren: wie viele Köln hat (blds: Gebäude, auch vom Client) und wie viele davon gerade fahren */
export const karrenZahl=blds=>{const k=new Set([...blds].map(b=>b.k));return KARREN.basis+Object.entries(KARREN.plus).reduce((n,[g,v])=>n+(k.has(g)?v:0),0)};
export const karrenWeg=zuege=>zuege.reduce((n,z)=>n+(z.art==='handel'?z.last.n:0),0);
export const spaeherWeg=zuege=>zuege.filter(z=>z.art==='spaeh').length;
/* Angebot i eines Ortes für n Karren beim Kurs k: [gibt, bekommt] */
export const tausch=(ort,i,n,k=1)=>{const t=ORTE[ort].tausch[i],mal=(o,f)=>Object.fromEntries(Object.entries(o).map(([g,v])=>[g,Math.max(1,Math.round(v*f))]));return[mal(t.gib,n),mal(t.nimm,n*k)]};

/* Kurs eines Ortes: wird erst gewürfelt, wenn jemand hinkommt, und gilt dann eine Weile */
function kurs(w,o){
 let q=w.orte[o];if(!q||w.time>=q.bis)q=w.orte[o]={k:Math.round(rnd(KURS.min,KURS.max)*20)/20,bis:Math.round(w.time+rnd(...KURS.dauer))};
 w.wissen[o]={t:Math.round(w.time),...q};return q.k;
}
export const kursText=k=>`${k>=1.1?'📈 zahlt gut':k<=.9?'📉 zahlt schlecht':'zahlt normal'} (${Math.round(k*100)} %)`;
/* Bericht für alle; text erscheint auch kurz als Meldung */
export function bericht(w,art,ort,text){
 w.ber.unshift({i:w.nid++,t:Math.round(w.time),art,ort,text});w.ber.length=Math.min(w.ber.length,BERICHTE);say(text);
}
export const heimwaerts=(w,z,last)=>{const r=losschicken(w,z.art,z.nach,z.von,z.teile,last);r.heim=1};

/* ---------- Ankunft ---------- */
ANKUNFT.spaeh=(w,z)=>{
 if(z.heim)return;use(w.staedte[HEIM]);const o=ORTE[z.nach];
 if(o.art==='lager'){
  const q=lagerWissen(w,z.nach);
  bericht(w,'spaeh',z.nach,`👁️ ${o.n}: ${q.m} Krieger. ${q.leer?'Das Lager erholt sich noch, von hier droht vorerst kein Überfall.':q.still?'Noch droht kein Überfall.':`Ein Überfall von hier käme mit ${q.n} Haufen zu ${q.men} Mann.`}`);
 }else{const k=kurs(w,z.nach);bericht(w,'spaeh',z.nach,`👁️ ${o.n} ${kursText(k)}. Das gilt noch ${mmss(w.orte[z.nach].bis-w.time)} Min.`)}
 heimwaerts(w,z,{p:z.last.p});
};
ANKUNFT.handel=(w,z)=>{
 use(w.staedte[HEIM]);const L=z.last;
 if(z.heim){for(const g in L.g)G.st[g]=(G.st[g]||0)+L.g[g];
  say(L.ok?`🛒 Karren aus ${ORTE[z.von].n} zurück: +${costStr(L.g)}`:`🛒 Die Karren sind umgekehrt, die Waren liegen wieder im Speicher: ${costStr(L.g)}`);return}
 const k=kurs(w,z.nach),[gib,nimm]=tausch(z.nach,L.i,L.n,k);qadd('fern');
 bericht(w,'handel',z.nach,`⚖️ ${ORTE[z.nach].n} ${kursText(k)}: ${costStr(gib)} → ${costStr(nimm)}. Die Karren sind in ${mmss(z.dur)} Min. zurück.`);
 heimwaerts(w,z,{p:L.p,n:L.n,g:nimm,ok:1});
};

/* ---------- Befehle: Weltkarte hier, alles andere wie bisher in commands.js ---------- */
export function weltBefehl(w,p,m,online=[]){
 const H=w.staedte[HEIM];
 if(!['spaeh','handel','umkehr','angriff','pluendern'].includes(m.c)){const v=H.paused;command(H,p,m,online);if(H.paused!==v)w._neu=1;return}
 use(H);
 const zu=r=>{const e=roleLock(G.roles,p,r);if(e)say(e,p);return!!e},o=Object.hasOwn(ORTE,String(m.o))?ORTE[m.o]:null;
 if(m.c==='umkehr'){
  const z=w.zuege.find(z=>z.id===m.z);if(!z||z.heim||zu(z.art==='handel'?'handel':'feld'))return;
  if(umkehren(w,z.id)){w._neu=1;say(`↩️ ${z.art==='handel'?'Die Karren kehren':z.art==='spaeh'?'Der Späher kehrt':'Das Heer kehrt'} um, zurück in ${mmss(z.dur)} Min.`,p)}return;
 }
 if(!o||m.o===HEIM)return;
 const los=(art,teil,last)=>{const z=losschicken(w,art,HEIM,m.o,[teil],last);w._neu=1;return z};
 if(m.c==='spaeh'){
  if(zu('feld'))return;
  if(spaeherWeg(w.zuege)>=SPAEH.max){say(`👁️ Alle ${SPAEH.max} Späher sind unterwegs.`,p);return}
  if(!can(G.st,SPAEH.cost)){say(`👁️ Dem Späher fehlt Proviant: ${costStr(SPAEH.cost)}.`,p);return}
  pay(SPAEH.cost);const z=los('spaeh','spaeher',{p});say(`👁️ Ein Späher bricht auf: ${o.n}, Ankunft in ${mmss(z.dur)} Min.`,p);return;
 }
 if(m.c!=='handel'){if(!zu('feld'))lagerBefehl(w,p,m,online);return}
 const t=o.tausch&&o.tausch[m.i],n=m.n;if(!t||!Number.isInteger(m.i)||!Number.isInteger(n)||n<1)return;
 if(zu('handel'))return;if(t.era&&!G.era)return;
 const frei=karrenZahl(G.blds)-karrenWeg(w.zuege);
 if(n>frei){say(frei>0?`🛒 Nur noch ${frei} Karren frei.`:'🛒 Alle Karren sind unterwegs.',p);return}
 const [gib]=tausch(m.o,m.i,n);if(!can(G.st,gib)){say('Nicht genug Waren.',p);return}
 pay(gib);const z=los('handel','karren',{p,i:m.i,n,g:gib});
 say(`🛒 ${n===1?'Ein Karren fährt':n+' Karren fahren'} nach ${o.n}, Ankunft in ${mmss(z.dur)} Min.`,p);
}
/* ---------- Netz: nur bei Änderungen senden, die Bewegung rechnet das Handy selbst (wo) ---------- */
export const weltSnap=w=>({t:'w',time:Math.round(w.time*100)/100,paused:w.staedte[HEIM].paused?1:0,zuege:w.zuege,ber:w.ber,wissen:w.wissen,ziel:w.ziel});
