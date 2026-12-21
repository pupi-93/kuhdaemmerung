/* Ewig Kölle – Client: Theke des Köbes. Stimmung, Beliebtheit, Schicht starten (Minispiel in public/schaenke/). */
import {$,C} from './common.js';
import {FAME,KACT,roleLock} from '../sim.js';
import {cmd} from './net.js';
import {snd} from '../sfx.js';
C.kOpen=null;C.lastTK='';
export const tvOf=id=>C.S&&C.S.tv.get(id)||{mood:C.S?C.S.km:50,combo:0,verz:0,lied:0,kz:[],sc:0};
export function openTheke(id){C.kOpen=id;C.sel=null;C.menuOpen=false;C.lastTK='';theke()}
export function closeTheke(){C.kOpen=null;$('theke').style.display='none';C.lastUI=''}
/* Schicht: Kneipe von oben, 3 Min. Am Ende geht das Ergebnis als Befehl an die Stadt */
export async function schichtStart(id){
 const st=C.S.st,{startSchicht}=await import('../schaenke/schicht.js');closeTheke();
 C.schicht=startSchicht({vorrat:{beer:st.beer,bread:st.bread,wild:st.wild},ende:r=>{C.schicht=null;cmd({c:'schicht',b:id,...r})}});
}
function warum(b){
 if(!b.wk)return'Keine Arbeiter in der Schänke.';if(roleLock(C.S.roles,C.me,'koebes'))return'Nur der 🍺 Köbes kann eine Schicht machen.';
 if(C.S.st.beer<1)return'Kein Bier im Lager – erst brauen.';const sc=tvOf(b.id).sc;if(sc)return`Verschnaufen: nächste Schicht in ${Math.floor(sc/60)}:${String(sc%60).padStart(2,'0')}`;return'';
}
export function theke(){
 const b=C.BL.get(C.kOpen),el=$('theke');if(!b||b.k!=='tavern'||!C.S){closeTheke();return}
 const t=tvOf(b.id),st=C.S.st,no=warum(b);
 const key=JSON.stringify([t,st.beer,st.bread,st.wild,C.S.fame,b.wk,no]);if(key===C.lastTK&&el.style.display==='flex')return;C.lastTK=key;
 const fam=FAME.find(([f])=>C.S.fame>=f)[1],face=t.mood>=75?'🥳':t.mood>=50?'🙂':t.mood>=30?'😐':'😠';
 el.style.display='flex';
 let ui=el.querySelector('.tk-ui');if(!ui){ui=document.createElement('div');ui.className='tk-ui';el.append(ui)}
 ui.innerHTML=`<div class="tk-head"><b>🍺 Schänke</b><button class="tk-x" data-a="x">✕</button></div>
 <div class="tk-bar"><span>${face} Stimmung</span><i><em style="width:${t.mood}%;background:${t.mood>=60?'#4caf50':t.mood>=30?'#e0a030':'#d04030'}"></em></i><b>${t.mood} %</b></div>
 <div class="tk-bar"><span>⭐ Beliebtheit</span><i><em style="width:${C.S.fame}%;background:#e8c040"></em></i><b>${C.S.fame} %</b></div>
 <p class="tk-sub">${fam>1?`Köln ist beliebt: ${fam} Familien je Zuzug`:'Gute Schicht → Stimmung → Köln wird beliebter → mehr Zuzug'}</p>
 <button class="tk-go" data-a="go" ${no?'disabled':''}>🍻 Schicht starten<small>${no||'3 Minuten Kneipe: zapfen, spülen, Fass wechseln, Essen bringen'}</small></button>
 <div class="tk-act">
  <button data-a="v" ${t.verz?'disabled':''}>🗣️ Verzällche<small>${t.verz?`in ${t.verz} s`:'+Stimmung'}</small></button>
  <button data-a="l" ${t.lied||t.mood<KACT.lied.need?'disabled':''}>🎶 Lied<small>${t.lied?`in ${t.lied} s`:t.mood<KACT.lied.need?`ab ${KACT.lied.need} % Stimmung`:'ganze Stadt singt mit'}</small></button>
 </div>
 <p class="tk-sub">Lager: 🍺 ${st.beer} Fässer · 🍞 ${st.bread} (Halve Hahn) · 🍖 ${st.wild} (Himmel un Äd)</p>`;
 el.onpointerdown=ev=>{const e=ev.target.closest('button');if(!e||e.disabled)return;ev.preventDefault();const a=e.dataset.a;
  if(a==='x'){snd.play('back');closeTheke();return}
  if(a==='go'){snd.play('goal');schichtStart(b.id);return}
  if(a==='v'){cmd({c:'verz',b:b.id});snd.play('tap')}
  else if(a==='l'){cmd({c:'lied',b:b.id});snd.play('goal')}
  e.disabled=true;e.classList.add('done')};
}
