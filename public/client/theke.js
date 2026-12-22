/* Ewig Kölle – Client: Theke des Köbes. Stimmung, Beliebtheit, Schicht starten (nur im Brauhaus, client/brauhaus.js). */
import {$,C} from './common.js';
import {BUILD,brau,FAME,KACT,kneipe,roleLock} from '../sim.js';
import {cmd} from './net.js';
import {schichtStart,mitmachen,offen} from './brauhaus.js';
import {plan} from '../schaenke/grundrisse.js';
import {snd} from '../sfx.js';
C.kOpen=null;C.lastTK='';
export const tvOf=id=>C.S&&C.S.tv.get(id)||{mood:C.S?C.S.km:50,combo:0,verz:0,lied:0,kz:[],sc:0,nr:0};
export function openTheke(id){C.kOpen=id;C.sel=null;C.menuOpen=false;C.lastTK='';theke()}
export function closeTheke(){C.kOpen=null;$('theke').style.display='none';C.lastUI=''}
function warum(b){
 if(!b.wk)return'Keine Arbeiter im Brauhaus.';if(roleLock(C.S.roles,C.me,'koebes'))return'Nur der 🍺 Köbes kann eine Schicht machen.';
 if(C.S.st.beer<1)return'Kein Bier im Lager – erst brauen.';const sc=tvOf(b.id).sc;if(sc)return`Verschnaufen: nächste Schicht in ${Math.floor(sc/60)}:${String(sc%60).padStart(2,'0')}`;return'';
}
export function theke(){
 const b=C.BL.get(C.kOpen),el=$('theke');if(!b||!kneipe(b.k)||!C.S){closeTheke();return}
 const alle=[...C.BL.values()].filter(q=>q.k==='brauhaus'&&q.id>0).map(q=>({id:q.id,...brau(tvOf(q.id).nr),sc:tvOf(q.id).sc})).sort((p,q)=>p.nr-q.nr);
 const t=tvOf(b.id),st=C.S.st,gross=b.k==='brauhaus',ich=brau(t.nr),bh=gross?b:alle[0],lf=gross?offen(b.id):null,no=lf?lf.voll?'Schon voll':'':gross?warum(b):bh?'':'Baut erst ein 🍻 Brauhaus – da passt ganz Köln rein';
 const key=JSON.stringify([t,st.beer,st.bread,st.fish,C.S.fame,b.wk,no,!!lf,b.id,alle.map(q=>[q.id,q.nr,q.sc>0])]);if(key===C.lastTK&&el.style.display==='flex')return;C.lastTK=key;
 const fam=FAME.find(([f])=>C.S.fame>=f)[1],face=t.mood>=75?'🥳':t.mood>=50?'🙂':t.mood>=30?'😐':'😠';
 el.style.display='flex';
 let ui=el.querySelector('.tk-ui');if(!ui){ui=document.createElement('div');ui.className='tk-ui';el.append(ui)}
 ui.innerHTML=`<div class="tk-head"><b>${BUILD[b.k].i} ${gross?ich.n:BUILD[b.k].n}</b><button class="tk-x" data-a="x">✕</button></div>
 <div class="tk-bar"><span>${face} Stimmung</span><i><em style="width:${t.mood}%;background:${t.mood>=60?'#4caf50':t.mood>=30?'#e0a030':'#d04030'}"></em></i><b>${t.mood} %</b></div>
 <div class="tk-bar"><span>⭐ Beliebtheit</span><i><em style="width:${C.S.fame}%;background:#e8c040"></em></i><b>${C.S.fame} %</b></div>
 <p class="tk-sub">${fam>1?`Köln ist beliebt: ${fam} Familien je Zuzug`:'Gute Schicht → Stimmung → Köln wird beliebter → mehr Zuzug'}</p>
 <button class="tk-go" data-a="go" ${no?'disabled':''}>${lf?'🍻 Mitmachen':gross?'🍻 Schicht starten '+ich.stufe:'🍻 Schicht nur im Brauhaus'}<small>${no||(lf?`${lf.koebes} ${lf.lobby?'sammelt gerade Köbesse':'ist schon mittendrin'}`:gross?`1–4 Spieler · ${ich.wie} · ${plan(ich.nr).was}`:'Antippen: rüber zum Brauhaus')}</small></button>
 ${alle.length>(gross?1:0)?`<div class="tk-br">${alle.map(q=>`<button data-a="b" data-b="${q.id}" class="${q.id===b.id?'on':''}">${q.n}<small>${q.stufe}${q.sc?' · Pause':''}</small></button>`).join('')}</div>`:''}
 <div class="tk-act">
  <button data-a="v" ${t.verz?'disabled':''}>🗣️ Verzällche<small>${t.verz?`in ${t.verz} s`:'+Stimmung'}</small></button>
  <button data-a="l" ${t.lied||t.mood<KACT.lied.need?'disabled':''}>🎶 Lied<small>${t.lied?`in ${t.lied} s`:t.mood<KACT.lied.need?`ab ${KACT.lied.need} % Stimmung`:'ganze Stadt singt mit'}</small></button>
 </div>
 <p class="tk-sub">Lager: 🍺 ${st.beer} Fässer · 🍞 ${st.bread} (Halve Hahn) · 🐟 ${st.fish} (Bratfisch)</p>`;
 el.onpointerdown=ev=>{const e=ev.target.closest('button');if(!e||e.disabled)return;ev.preventDefault();const a=e.dataset.a;
  if(a==='x'){snd.play('back');closeTheke();return}
  if(a==='b'){snd.play('tap');openTheke(+e.dataset.b);return}
  if(a==='go'){if(!gross){snd.play('tap');openTheke(bh.id);return}snd.play('goal');if(lf){closeTheke();mitmachen(b.id)}else schichtStart(b.id);return}
  if(a==='v'){cmd({c:'verz',b:b.id});snd.play('tap')}
  else if(a==='l'){cmd({c:'lied',b:b.id});snd.play('goal')}
  e.disabled=true;e.classList.add('done')};
}
