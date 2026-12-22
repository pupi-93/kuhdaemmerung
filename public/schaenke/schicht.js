/* Ewig Kölle – Brauhaus: eine Schicht spielen, 1–4 Spieler. o.n Spielerzahl, o.ich eigener Platz (0 = Köbes), o.namen,
   o.sitze + o.send + o.heisst(seat) (online, Protokoll in netz.js; unterwegs können welche dazukommen). Joystick + ✋ Nehmen/Ablegen + 🔨 Benutzen, am PC WASD/Pfeile, E, Leertaste.
   An der Zapfstelle geht die Zapf-Nahansicht auf. Am Ende: Sterne → ende(ergebnis). */
import {TS,DAUER,FASS,grenzenVon,neueSchicht,richte,schritt,zapfApi,ergebnis,sterne,NAME,at,ziel} from './kneipe.js';
import {karte,malen,FARBE} from './kmalen.js';
import {gastgeber,gast} from './netz.js';
import {mountZapfen} from './zapfen.js';
import {einfuehrung,ersterStart} from './einfuehrung.js';
import {PC,LAUFEN,ZAPFEN,css as tcss} from './tasten.js';
import {snd} from '../sfx.js';
const css=`#schicht{position:fixed;inset:0;z-index:20;background:#1a0f07;color:#f6ead2;display:flex;flex-direction:column;font:600 14px system-ui;user-select:none;-webkit-user-select:none;touch-action:none}
#schicht .sc-h{display:flex;align-items:center;gap:10px;padding:8px 10px}#schicht .sc-h b{font-variant-numeric:tabular-nums}
#schicht .sc-x{background:#0006;border:0;color:#fff;border-radius:8px;width:38px;height:34px;font-size:17px}
#schicht .sc-time{font-size:22px;color:#fbe48a;min-width:64px}#schicht .sc-pk{flex:1;display:flex;flex-direction:column;gap:3px}
#schicht .sc-bar{height:10px;background:#0008;border-radius:6px;position:relative;overflow:hidden}#schicht .sc-bar em{position:absolute;inset:0 auto 0 0;background:#e8c040}
#schicht .sc-bar i{position:absolute;top:0;bottom:0;width:2px;background:#000a}
#schicht .sc-wer{display:flex;gap:10px;padding:0 12px 6px;font-size:12px;overflow:hidden}#schicht .sc-wer span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#schicht .sc-wer i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px}
#schicht .sc-main{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
#schicht canvas.sc-cv{position:static;image-rendering:pixelated;max-width:100%;max-height:100%;width:auto;height:auto}
#schicht .sc-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;font:700 13px system-ui;text-shadow:0 2px 0 #000a}
#schicht .sc-sag{position:absolute;max-width:170px;width:max-content;background:#fffaf0;color:#2a1a0a;border:2px solid #2a1a0a;border-radius:10px;padding:3px 8px;font:600 13px/1.25 system-ui;text-shadow:none;text-align:center;animation:scsag 2.6s both}#schicht .sc-sag.k{background:#2a4a9a;color:#fff}@keyframes scsag{0%{opacity:0;transform:scale(.6)}8%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0}}
#schicht .sc-tip{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:12px;opacity:.85;pointer-events:none}
#schicht .sc-zapf{position:absolute;inset:0;background:#1a0f07f0;display:none;flex-direction:column;justify-content:center;gap:6px;padding:4px}
#schicht .sc-zapf .sc-zh{display:flex;justify-content:space-between;align-items:center;padding:0 6px}
#schicht .sc-zapf button{background:#d8a838;border:0;border-radius:10px;padding:8px 14px;font:700 15px system-ui;color:#2a1808}
#schicht .sc-ctl{display:flex;justify-content:space-between;align-items:center;padding:8px 14px 18px;height:150px;box-sizing:border-box}
#schicht .sc-joy{width:120px;height:120px;border-radius:50%;background:#ffffff14;border:2px solid #ffffff30;position:relative;touch-action:none}
#schicht .sc-joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:#d8a838cc}
#schicht .sc-btns{display:flex;gap:14px;align-items:flex-end}
#schicht .sc-btns button{width:78px;height:78px;border-radius:50%;border:3px solid #ffffff40;background:#5a3a1c;color:#fff;font:700 28px system-ui;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
#schicht .sc-btns button small{font-size:10px;margin-top:3px}#schicht .sc-btns .sc-use{width:92px;height:92px;background:#8a5a1c}
#schicht .sc-tu{position:absolute;left:6px;right:6px;bottom:26px;z-index:2;background:#2a1808f0;border:2px solid #d8a838;border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center;font:500 14px/1.35 system-ui;box-shadow:0 4px 12px #0008}
#schicht .sc-tu span{font:800 12px system-ui;color:#d8a838;white-space:nowrap}#schicht .sc-tu p{margin:0;flex:1}#schicht .sc-tu b{color:#fbe48a}
#schicht .sc-tu button{border:0;border-radius:8px;padding:6px 8px;font:700 12px system-ui;background:#0006;color:#f6ead2;white-space:nowrap}#schicht .sc-tu .tu-los{background:#d8a838;color:#2a1808;font-size:16px;padding:10px 14px}
#schicht .sc-end{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#000b;z-index:3}
#schicht .sc-card{background:#3a2614;border:3px solid #b9782a;border-radius:16px;padding:18px 22px;text-align:center;display:flex;flex-direction:column;gap:8px;min-width:250px}
#schicht .sc-card big{font-size:34px}#schicht .sc-card button{background:#d8a838;border:0;border-radius:10px;padding:10px;font:700 16px system-ui;color:#2a1808}`;
const esc=s=>String(s).replace(/[<>&"]/g,'');
export function startSchicht(o={}){
 const n=o.n||1,ich=o.ich||0;let STERNE;
 document.getElementById('schicht')?.remove();
 if(!document.getElementById('schicht-css')){const s=document.createElement('style');s.id='schicht-css';s.textContent=css+tcss;document.head.append(s)}
 const el=document.createElement('div');el.id='schicht';const pc=PC();el.classList.toggle('pc',pc);
 el.innerHTML=`<div class="sc-h"><button class="sc-x">✕</button><b class="sc-time">3:00</b><div class="sc-pk">${o.ort?`<small>${esc(o.ort)}</small>`:''}<span><b class="sc-p">0</b> Punkte <span class="sc-st">☆☆☆</span></span><div class="sc-bar"></div></div></div>
 <div class="sc-wer"></div>
 <div class="sc-main"><canvas class="sc-cv"></canvas><div class="sc-fx"></div><div class="sc-tip"></div>
  <div class="sc-zapf"><div class="sc-zh"><b>🍺 Zapfen <span class="sc-zw"></span></b><button class="sc-zx">Fäädig ⬇${pc?' <kbd>E</kbd>':''}</button></div><div class="sc-zz"></div>${pc?ZAPFEN:''}</div></div>
 <div class="sc-ctl">${pc?LAUFEN:''}<div class="sc-joy"><i></i></div><div class="sc-btns"><button class="sc-grab">✋<small>Nehmen</small>${pc?'<kbd>E</kbd>':''}</button><button class="sc-use">🔨<small>Benutzen</small>${pc?'<kbd>Leertaste</kbd>':''}</button></div></div>
 <div class="sc-end"><div class="sc-card"><b>Feierabend!</b>${o.ort?`<small>${esc(o.ort)}</small>`:''}<big class="sc-es"></big><div class="sc-er"></div><button class="sc-ok">Fäädig</button></div></div>`;
 document.body.append(el);
 const $=s=>el.querySelector(s),cv=$('.sc-cv'),g=cv.getContext('2d'),fx=$('.sc-fx');
 const S=neueSchicht(o.vorrat||{beer:5,bread:4,fish:3},n,o.nr);
 const H=o.send&&!ich?gastgeber(S,o.sitze,o.send):null,J=ich?gast(S,ich,o.send):null;
 if(o.namen)S.namen=[...o.namen]; /* reist im Bild des Köbes mit */
 let lastH='';const ban=document.createElement('div');ban.className='sc-tu';$('.sc-main').append(ban);
 let bg=karte();const tut=n===1&&(o.tut??ersterStart())?einfuehrung(S,ban,()=>{lastH=''}):(ban.remove(),null);
 let vw,vh,run=true,last=performance.now(),cam=[0,0],z=null,shown=false,t=0;
 const size=()=>{const m=$('.sc-main').getBoundingClientRect();vh=innerWidth>innerHeight?240:196;vw=Math.round(Math.max(140,Math.min(320,vh*m.width/Math.max(1,m.height))));cv.width=vw;cv.height=vh;
  const k=Math.max(1,Math.min(m.width/vw,m.height/vh));cv.style.width=vw*k+'px';cv.style.height=vh*k+'px'};
 /* Kopfzeile und Karte passen zu den Spielern – neu, sobald sich die Besetzung ändert */
 let wer='';
 function besetzung(){const k=JSON.stringify([S.n,S.namen,S.gz]);if(k===wer)return;wer=k;richte(S.n,S.nr);bg=karte();STERNE=grenzenVon(S);lastH='';
  $('.sc-bar').innerHTML='<em></em>'+STERNE.map(s=>`<i style="left:${s/STERNE[2]/1.15*100}%"></i>`).join('');
  const w=$('.sc-wer');w.style.display=S.n>1?'':'none';w.innerHTML=S.n>1?(S.namen||[]).map((x,i)=>`<span data-i="${i}"><i style="background:${FARBE[i]}"></i>${esc(x)}</span>`).join(''):'';size()}
 besetzung();addEventListener('resize',size);
 /* ---------- Eingabe ---------- */
 const inp={mx:0,my:0,grab:false,use:false,useP:false},kd=new Set();
 const joy=$('.sc-joy'),knob=joy.querySelector('i');let jid=null,j0=null;
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(e.pointerId);const r=joy.getBoundingClientRect();j0=[r.left+r.width/2,r.top+r.height/2];jmove(e)});
 const jmove=e=>{if(e.pointerId!==jid)return;let dx=(e.clientX-j0[0])/40,dy=(e.clientY-j0[1])/40;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}inp.mx=dx;inp.my=dy;knob.style.transform=`translate(${dx*34}px,${dy*34}px)`};
 joy.addEventListener('pointermove',jmove);
 const jup=e=>{if(e.pointerId!==jid)return;jid=null;inp.mx=inp.my=0;knob.style.transform=''};joy.addEventListener('pointerup',jup);joy.addEventListener('pointercancel',jup);
 $('.sc-grab').addEventListener('pointerdown',e=>{e.preventDefault();inp.grab=true});
 const ub=$('.sc-use');ub.addEventListener('pointerdown',e=>{e.preventDefault();ub.setPointerCapture(e.pointerId);inp.use=true;inp.useP=true});
 for(const n of['pointerup','pointercancel'])ub.addEventListener(n,()=>{inp.use=false});
 const MV={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 const kdn=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(z){if(!e.repeat&&(e.code==='Escape'||e.code==='KeyE')){kd.add(e.code);zapfZu()}return}
  if(MV[e.code]||['KeyE','KeyJ','Space','KeyF','KeyK'].includes(e.code))e.preventDefault();if(e.repeat||kd.has(e.code))return;kd.add(e.code);
  if(e.code==='KeyE'||e.code==='KeyJ')inp.grab=true;if(['Space','KeyF','KeyK'].includes(e.code)){inp.use=true;inp.useP=true}};
 const kup=e=>{kd.delete(e.code);if(['Space','KeyF','KeyK'].includes(e.code))inp.use=false};
 addEventListener('keydown',kdn);addEventListener('keyup',kup);
 const weg=()=>{kd.clear();inp.use=false};addEventListener('blur',weg); /* Fenster gewechselt: keine Taste bleibt hängen */
 const keyMove=()=>{let x=0,y=0;for(const c of kd)if(MV[c]){x+=MV[c][0];y+=MV[c][1]}return[x,y]};
 /* ---------- Zapfen ---------- */
 function zapfAuf(p){
  const a=J?J.zapf():zapfApi(S,p),box=$('.sc-zapf');box.style.display='flex';inp.use=false;
  z=mountZapfen($('.sc-zz'),{fass:FASS,rest:a.rest,fluss:a.fluss,glas:a.glas,dreckig:a.dreckig,kranz:a.kranz(),sound:n=>snd.play(n),
   blocked:()=>a.rest()<.01?'Fass leer! Wechseln.':'',kranzVoll:()=>setTimeout(()=>{if(z)zapfZu()},700)});
  z.api=a;
 }
 function zapfZu(){if(!z)return;const f=z.fertig();z.api.zu(f.kranz,f.leer,f.dreck);z.stop();z=null;$('.sc-zapf').style.display='none'}
 $('.sc-zx').onclick=zapfZu;
 /* ---------- Schleife ---------- */
 const say=(text,x,y,c='#fff')=>{const s=document.createElement('span'),r=cv.getBoundingClientRect(),m=$('.sc-main').getBoundingClientRect(),k=r.width/vw;
  s.textContent=text;s.style.cssText=`position:absolute;left:${r.left-m.left+(x-cam[0])*k}px;top:${r.top-m.top+(y-cam[1])*k}px;transform:translate(-50%,-50%);transition:transform 1.2s ease-out,opacity 1.2s;color:${c};white-space:nowrap`;
  fx.append(s);requestAnimationFrame(()=>requestAnimationFrame(()=>{s.style.transform='translate(-50%,-180%)';s.style.opacity='0'}));setTimeout(()=>s.remove(),1300)};
 /* Sprechblase: länger lesbar, bleibt im Bild; wer außerhalb steht, wird nicht gehört */
 const sag=(text,x,y,k)=>{const r=cv.getBoundingClientRect(),m=$('.sc-main').getBoundingClientRect(),q=r.width/vw,sx=x-cam[0],sy=y-cam[1];if(sx<-8||sy<-8||sx>vw+8||sy>vh+8)return;
  const s=document.createElement('span');s.className='sc-sag'+(k?' k':'');s.textContent=text;fx.append(s);const b={width:s.offsetWidth,height:s.offsetHeight},X=r.left-m.left+sx*q,Y=r.top-m.top+sy*q;
  s.style.left=Math.max(4,Math.min(m.width-b.width-4,X-b.width/2))+'px';s.style.top=Math.max(4,Y-b.height)+'px';setTimeout(()=>s.remove(),2600)};
 function frame(now){
  if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  const[kx,ky]=keyMove();const e={mx:inp.mx||kx,my:inp.my||ky,grab:inp.grab,use:inp.use,useP:inp.useP};inp.grab=inp.useP=false;
  let neu;
  if(J){J.schritt(dt,e);neu=J.fx();const p=S.pl[ich];if(!z&&J.darfZapfen())zapfAuf(ich);else if(z&&!p.zapf){z.stop();z=null;$('.sc-zapf').style.display='none'}
   if(S.ende)ende();else if(J.still()>15){schluss('📡 Verbindung zum Köbes weg.');return}}
  else{if(!o.pause)schritt(S,dt,H?H.eingaben(e,dt):[e]);neu=S.fx.splice(0);if(H)H.senden(dt,neu)}
  if(tut){tut.tick({zapf:!!z});ban.style.display=z?'none':'flex'}
  for(const f of neu){if(f.t==='say')say(f.text,f.x,f.y,f.c);else if(f.t==='sag')sag(f.text,f.x,f.y,f.k);else if(f.t==='snd')snd.play(f.n);else if(f.t==='zapf'){if(f.p===ich)zapfAuf(f.p)}else if(f.t==='ende')ende()}
  besetzung();cam=malen(g,bg,S,vw,vh,ich,t);hud();requestAnimationFrame(frame);
 }
 function hud(){
  const r=Math.max(0,DAUER-S.t),st=sterne(S),p=S.pl[ich],[tx,ty]=ziel(p),c=at(tx,ty),wart=S.gaeste.filter(g=>g.ph==='wartet').length;
  const zs=c==='Z'&&S.st[tx+','+ty],tip=J&&J.still()>2?'📡 Warte auf dä Köbes …':p.zapf?'':c==='Z'?(zs.wer!=null?'Hier zapft gerade '+(S.namen?.[zs.wer]||'jemand'):zs.fass?zs.fass.rest<.5?'Fass leer: ✋ nehmen, ab in den Keller':zs.fass.an?'🔨 Zapfen':'🔨 Anstechen! (4×)':'Kein Fass: ✋ im Keller (links) ein neues holen'):NAME[c]?NAME[c]+(c==='S'&&S.spuele?' · 🔨 halten = spülen':c==='H'?' · Käse drauf, 🔨 halten = schneiden':c==='F'?' · Fisch rein, goldbraun mit Teller abholen':c==='W'?' · ✋ Fisch nehmen, ab in die Pfanne':c==='t'?' · Kranz/Teller = bedienen, ✋ = Gläser abräumen':''):'';
  const h=[r|0,S.pkt,st,tip,wart,S.tut,tut&&tut.zapfText(),S.pl.map(q=>q.off?1:0)].join();if(h===lastH)return;lastH=h;
  $('.sc-time').textContent=S.tut?'Übung':`${r/60|0}:${String(r%60|0).padStart(2,'0')}`;$('.sc-time').style.color=r<20?'#ff8070':'#fbe48a';
  $('.sc-p').textContent=S.pkt;$('.sc-st').textContent='⭐'.repeat(st)+'☆'.repeat(3-st);$('.sc-bar em').style.width=Math.min(100,S.pkt/STERNE[2]/1.15*100)+'%';
  for(const s of el.querySelectorAll('.sc-wer span'))s.style.opacity=S.pl[s.dataset.i]?.off?.35:1;
  $('.sc-tip').textContent=tip;$('.sc-zw').textContent=tut&&tut.zapfText()?'· '+tut.zapfText():wart?`· ${wart} Gäste warten!`:'';
 }
 function ende(){
  if(shown)return;shown=true;zapfZu();const r=ergebnis(S);
  $('.sc-es').textContent='⭐'.repeat(r.sterne)+'☆'.repeat(3-r.sterne);
  $('.sc-er').innerHTML=`${r.pkt} Punkte<br>🍺 ${r.koelsch} Kölsch · 🍽️ ${r.essen} Essen · 😠 ${r.sauer}<br><small>Verbraucht: ${r.fass} Fass · ${r.brot} 🍞 · ${r.fisch} 🐟</small>`;
  $('.sc-end').style.display='flex';snd.play(r.sterne?'up':'fail');
  $('.sc-ok').onclick=()=>{close();if(!ich)o.ende?.(r)};
 }
 /* Abbruch von außen (Köbes weg oder hat abgebrochen) */
 function schluss(text){if(shown)return;shown=true;run=false;if(z){z.stop();z=null}$('.sc-zapf').style.display='none';$('.sc-end').style.display='flex';$('.sc-card b').textContent=text;$('.sc-es').textContent='';$('.sc-er').textContent='Die Schicht zählt nicht.';$('.sc-ok').onclick=close}
 function close(){run=false;if(z){z.stop();z=null}removeEventListener('keydown',kdn);removeEventListener('keyup',kup);removeEventListener('blur',weg);removeEventListener('resize',size);el.remove();if(!shown){H?.stopp();J?.weg()}o.zu?.()}
 $('.sc-x').onclick=()=>{if(confirm(J?'Schicht verlassen? Die anderen spielen weiter.':S.n>1?'Schicht für alle abbrechen? Dann zählt sie nicht.':'Schicht abbrechen? Dann zählt sie nicht.'))close()};
 requestAnimationFrame(frame);
 /* jemand will in die laufende Schicht */
 function rein(seat){const i=S.ende||S.tut||shown?-1:H.dazu(seat);if(i<0){o.send([seat],{a:'voll'});return}
  S.namen[i]=o.heisst(seat);S.fx.push({t:'say',text:`${S.namen[i]} es do!`,x:S.pl[i].x,y:S.pl[i].y-20,c:'#fff6c8'},{t:'snd',n:'up'});
  o.send([seat],{a:'drin',i,wer:H.sitze(),namen:S.namen,nr:S.nr})}
 /* Nachrichten der anderen Handys */
 const von=(seat,m)=>{if(H&&m.a==='rein')rein(seat);else if(H)H.von(seat,m);else if(J&&seat===o.sitze[0]){if(m.a==='stopp')schluss('Der Köbes hat abgebrochen.');else J.von(m)}};
 return{S,H,von,close,inp,zapfZu,zapf:()=>z,TS};
}
