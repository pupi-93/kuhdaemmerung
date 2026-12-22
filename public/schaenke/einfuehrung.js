/* Ewig Kölle – Schänke: Einführung beim ersten Start. Uhr steht, ein geduldiger Gast, Pfeil zeigt das Ziel.
   Schritte: hin zum Hahn, zapfen, Kranz nehmen, bedienen, abräumen, spülen, dann geht die Schicht los. */
import {gastRein,ziel,ORT,TISCHE,key,frei} from './kneipe.js';
/* Ziele je nach Grundriss: Zapfstelle, der Tisch am nächsten daran, erste Spüle */
let Z,TISCH,SPUELE;
function orte(){Z=ORT.Z[0];SPUELE=ORT.S[0];const d=t=>Math.hypot(t.x-Z[0],t.y-Z[1]),i=TISCHE.indexOf([...TISCHE].sort((a,b)=>d(a)-d(b))[0]);TISCH=[TISCHE[i].x,TISCHE[i].y];return i}
const gast=S=>S.gaeste.find(g=>g.fix);
export const SCHRITTE=[
 {t:'Lauf mit dem Joystick zur <b>Zapfstelle</b> (gelber Pfeil).',ziel:()=>Z,ok:(S,p)=>{const[x,y]=ziel(p);return x===Z[0]&&y===Z[1]}},
 {t:'Drück <b>🔨 Benutzen</b> – jetzt wird gezapft!',ziel:()=>Z,ok:(S,p,c)=>c.zapf},
 {t:'Finger halten = Hahn auf. <b>Zur Seite ziehen</b> = Glas schräg (wenig Schaum), zum Schluss gerade = Krönchen. Zapf <b>2 Stangen</b>, dann „Fäädig ⬇“.',
  zapf:'Halten · zur Seite ziehen · gerade = Krönchen · 2 Stangen',ziel:()=>Z,ok:(S,p,c)=>!c.zapf&&(S.st[key(...Z)].kranz||[]).length>=2},
 {t:'Super! Nimm den Kranz: <b>✋ Nehmen</b> an der Zapfstelle.',ziel:()=>Z,ok:(S,p)=>p.item&&p.item.k==='kranz'},
 {t:'Dä Jass hät Doosch! Bring ihm ein Kölsch: am Tisch <b>✋</b> drücken.',ziel:()=>TISCH,ok:S=>S.koelsch>=1},
 {t:'Prost! Wenn er ausgetrunken hat: <b>✋ am Tisch</b> – das leere Glas kommt mit in den Kranz.',
  ziel:()=>TISCH,ok:(S,p)=>p.item&&(p.item.k==='dreck'||p.item.k==='kranz'&&p.item.d>0)},
 {t:'Ab in die <b>Spüle</b>: ✋ leere Gläser reinstellen (volle bleiben im Kranz), dann <b>🔨 gedrückt halten</b>.',ziel:()=>SPUELE,ok:S=>(S.gespuelt||0)>=1},
 {t:'Fast fertig! <b>Fass leer?</b> ✋ nehmen → Keller ganz links → neues Fass → 🔨 4× anstechen.<br><b>Küche rechts:</b> Teller, Zutaten drauf, zum Gast. Jetzt kommen mehr Gäste!',ende:true}];
export function einfuehrung(S,banner,fertig){
 let i=-1,done=false;
 const show=()=>{const s=SCHRITTE[i];banner.innerHTML=`<span>${i+1}/${SCHRITTE.length}</span><p>${s.t}</p>${s.ende?'<button class="tu-los">Los! ▶</button>':'<button class="tu-skip">Überspringen</button>'}`;
  banner.querySelector('button').onclick=ende};
 const weiter=()=>{i++;show()};
 function ende(){if(done)return;done=true;S.tut=false;S.zeig=null;S.spawn=4;banner.remove();try{localStorage.ek_schicht_tut='1'}catch{}fertig?.()}
 S.tut=true;const ti=orte();if(frei(5,5)){S.pl[0].x=5.5*16;S.pl[0].y=5.5*16}gastRein(S,ti,'koelsch');weiter();
 return{
  /* jeden Frame: Ziel zeigen, Schritt prüfen */
  tick(c){if(done)return;const s=SCHRITTE[i],p=S.pl[0];S.zeig=s.ziel&&!c.zapf?s.ziel(S,p):null;
   if(s.ok&&s.ok(S,p,c))weiter()},
  zapfText:()=>done?'':SCHRITTE[i].zapf||'',aktiv:()=>!done};
}
export const ersterStart=()=>{try{return!localStorage.ek_schicht_tut}catch{return false}};
