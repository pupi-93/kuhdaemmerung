/* Ewig Kölle – Client: Theke des Köbes (Gäste, Kranz, Zapfen). */
import {$,C} from './common.js';
import {DK,DRINK,FAME,KACT,KRANZ,KUECHE,roleLock} from '../sim.js';
import {cmd} from './net.js';
import {mountZapf} from '../zapf.js';
import {snd} from '../sfx.js';
/* ---------- Menüs ---------- */
/* ---------- Theke: Metaspiel des Köbes ---------- */
C.kOpen=null;C.lastTK='';
export const GUEST=['🧔','👩','👴','👵','🧑','👨‍🦰'];
C.zapf=null;
export const tvOf=id=>C.S&&C.S.tv.get(id)||{mood:C.S?C.S.km:50,combo:0,verz:0,lied:0,kz:[],dreck:0,glas:6,teller:{bread:0,fish:0},kochen:[]};
const ESSEN=['bread','fish'];
export function openTheke(id){C.kOpen=id;C.sel=null;C.menuOpen=false;C.lastTK='';theke()}
export function closeTheke(){C.kOpen=null;$('theke').style.display='none';C.lastUI='';if(C.zapf){C.zapf.stop();C.zapf=null}}
/* Zapfen: Pixel-Theke bleibt stehen, nur die Knöpfe darunter werden neu gebaut */
export function zapfOn(el){
 if(C.zapf)return;const z=document.createElement('div');z.className='tk-zapf';el.append(z);
 C.zapf=mountZapf(z,{
  state:()=>tvOf(C.kOpen),
  blocked:()=>{const b=C.BL.get(C.kOpen);if(!b||!b.wk)return'Keine Arbeiter in der Schänke.';if(roleLock(C.S.roles,C.me,'koebes'))return'Nur der 🍺 Köbes darf zapfen.';
   if(C.S.st.beer<1)return'Dat Fass es leer! Erst Bier brauen.';if(tvOf(C.kOpen).kz.length>=KRANZ)return'Dä Kranz es voll! Mit 🍻 Kranz rumgehen.';return''},
  done:q=>{cmd({c:'zapf',b:C.kOpen,q});snd.play(q>=.85?'up':q>=.35?'tap':'fail')},
  sound:n=>snd.play(n)});
}
export function theke(){
 const b=C.BL.get(C.kOpen),el=$('theke');if(!b||b.k!=='tavern'||!C.S){closeTheke();return}
 const od=C.S.ord.get(b.id)||[],t=tvOf(b.id),st=C.S.st,beers=od.filter(([d])=>d==='beer').length,kz=t.kz.length;
 const key=JSON.stringify([od,t,st.beer,st.roman,st.bread,st.fish,C.S.fame,b.wk]);if(key===C.lastTK&&el.style.display==='flex')return;C.lastTK=key;
 const fam=FAME.find(([f])=>C.S.fame>=f)[1],face=t.mood>=75?'🥳':t.mood>=50?'🙂':t.mood>=30?'😐':'😠';
 /* Was der Köbes gerade bedienen kann: Bier braucht Kranz oder Glas, Essen braucht einen Teller */
 const full=t.kochen.length+t.teller.bread+t.teller.fish>=KUECHE;
 const ok=d=>d==='beer'&&kz?true:ESSEN.includes(d)?t.teller[d]>0:st[d]>=1&&t.glas>=1;
 const why=d=>ESSEN.includes(d)?'kein Teller':st[d]>=1?'kein Glas':'alle!';
 const kTxt=d=>{const kk=t.kochen.filter(k=>k[0]===d);return`${t.teller[d]} fertig${kk.length?` · ${Math.min(...kk.map(k=>k[1]))} s`:''}`};
 el.style.display='flex';
 let ui=el.querySelector('.tk-ui');if(!ui){ui=document.createElement('div');ui.className='tk-ui';el.append(ui)}
 zapfOn(el);
 ui.innerHTML=`<div class="tk-head"><b>🍺 Schänke</b><button class="tk-x" data-a="x">✕</button></div>
 <div class="tk-bar"><span>${face} Stimmung</span><i><em style="width:${t.mood}%;background:${t.mood>=60?'#4caf50':t.mood>=30?'#e0a030':'#d04030'}"></em></i><b>${t.mood} %</b></div>
 <div class="tk-bar"><span>⭐ Beliebtheit</span><i><em style="width:${C.S.fame}%;background:#e8c040"></em></i><b>${C.S.fame} %</b></div>
 <p class="tk-sub">${fam>1?`Köln ist beliebt: ${fam} Familien je Zuzug`:'Bessere Stimmung → Köln wird beliebter → mehr Zuzug'}${t.combo>=3?` · 🔥 ${t.combo} in Folge`:''}</p>
 <div class="tk-guests">${!b.wk?'<p>Keine Arbeiter in der Schänke – keine Gäste.</p>':od.length?od.map(([d,s],i)=>`<button class="tk-g${s<=5?' hurry':''}" data-a="s" data-d="${d}" ${ok(d)?'':'disabled'}><span>${GUEST[(b.id+i)%GUEST.length]}</span><big>${DRINK[d][0]}</big><i><em style="width:${Math.min(100,s/24*100)}%"></em></i>${ok(d)?'':`<small>${why(d)}</small>`}</button>`).join(''):'<p>Gerade kein Gast. Gleich kommt wer.</p>'}</div>
 <div class="tk-act">
  <button data-a="k" ${beers&&st.beer+kz>=beers?'':'disabled'}>🍻 Kranz<small>${beers} Kölsch auf einmal${kz?` · ${Math.min(kz,beers)} gezapft`:''}</small></button>
  <button data-a="v" ${t.verz?'disabled':''}>🗣️ Verzällche<small>${t.verz?`in ${t.verz} s`:'+Stimmung, Gäste warten länger'}</small></button>
  <button data-a="l" ${t.lied||t.mood<KACT.lied.need?'disabled':''}>🎶 Lied<small>${t.lied?`in ${t.lied} s`:t.mood<KACT.lied.need?`ab ${KACT.lied.need} % Stimmung`:'ganze Stadt singt mit'}</small></button>
 </div>
 <div class="tk-act">
  <button data-a="sp" ${t.dreck?'':'disabled'}>🧽 Spüle<small>${t.dreck} dreckig · ${t.glas} sauber</small></button>
  <button data-a="kf" data-d="bread" ${st.bread<1||full?'disabled':''}>🍞 Brot-Teller<small>${kTxt('bread')}</small></button>
  <button data-a="kf" data-d="fish" ${st.fish<1||full?'disabled':''}>🐟 Fisch-Teller<small>${kTxt('fish')}</small></button>
 </div>
 <p class="tk-sub">Vorrat:${DK.map(k=>`${DRINK[k][0]} ${st[k]}`).join(' · ')} · Gast antippen = bedienen (Kölsch erst aus dem Kranz)</p>`;
 /* Tippen wirkt schon beim Berühren: die Theke baut sich jede Sekunde neu, ein Klick ginge sonst verloren */
 el.onpointerdown=ev=>{const e=ev.target.closest('button');if(!e||e.disabled)return;ev.preventDefault();const a=e.dataset.a;
  if(a==='x'){snd.play('back');closeTheke();return}
  if(a==='s'){cmd({c:'serve',b:b.id,d:e.dataset.d});snd.play('tap')}
  else if(a==='k'){cmd({c:'kranz',b:b.id});snd.play('prost')}
  else if(a==='v'){cmd({c:'verz',b:b.id});snd.play('tap')}
  else if(a==='l'){cmd({c:'lied',b:b.id});snd.play('goal')}
  else if(a==='sp'){cmd({c:'spuel',b:b.id});snd.play('tap')}
  else if(a==='kf'){cmd({c:'kueche',b:b.id,d:e.dataset.d});snd.play('tap')}
  e.disabled=true;e.classList.add('done')};
}
