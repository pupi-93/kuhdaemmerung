/* Ewig Kölle – Client: Menü unten: Knöpfe je Lage (Bauen, Auswahl, Rollen-Aktionen) und obere Leiste. */
import {$,C,OVL,OVN,RL,buildingAt,canCmdReg,fxAt,fxText,myRole,pct,say,selObj,ssn} from './common.js';
import {BARTIP,GTIP,buildTip,suggest} from './explain.js';
import {brau,kneipe,STANCE,BK,BUILD,DK,DRINK,FEST,FORMS,GNAME,GOODS,ICON,LV,MSK,NEEDN,PAINT,REG,RK,ROLES,SEAS,STN,TRADES,W,broleOf,can,costStr,id,inb,yearOf,yearStr} from '../sim.js';
import {Online,cmd} from './net.js';
import {dndInfo,dndStart} from './dnd.js';
import {esc,ov,showGoals,showHist} from './screens.js';
import {focus,paintOk,placeErr,planCells,planCost,scrToWorld} from './view.js';
import {music} from '../music.js';
import {netMsg,showTmp} from './sync.js';
import {avatar,ico,tile} from '../art.js';
/* Waren-Symbole: Schlüssel im Spiel → Name im Pixel-Atlas */
const GI={wood:'wood',clay:'clay',stone:'stone',grain:'grain',fish:'fish',bread:'bread',pottery:'pottery',roman:'wine',beer:'beer'};
import {thumb} from '../render.js';
import {flying} from './fly.js';
import {openTheke,tvOf} from './theke.js';
import {besteHuette,openJagd} from './jagd.js';
import {pickRole,roleBar,showRoles,urgent} from './roles.js';
import {snd} from '../sfx.js';
/* Gebäude-Gruppen im Baumenü */
export const BGRP=['🍞 Essen & Trinken','🪵 Rohstoffe','🏘️ Versorgung','🛡️ Schutz & Kult'];
export const BGR={fisher:BGRP[0],farm:BGRP[0],bakery:BGRP[0],tavern:BGRP[0],brauhaus:BGRP[0],wood:BGRP[1],clay:BGRP[1],quarry:BGRP[1],potter:BGRP[1],lager:BGRP[2],market:BGRP[2],well:BGRP[2],watch:BGRP[3],harbor:BGRP[3],altar:BGRP[3],jaeger:BGRP[0],schneider:BGRP[1],leitung:BGRP[2]};

/* ---------- Oberfläche ---------- */
C.lastUI='';
const BACKRE=/Zurück|Abwählen|Verwerfen|Schließen/; /* diese Knöpfe stehen immer ganz vorn */
/* Angebot: wer einen Gegenstand antippt, den eine andere Rolle bedient, bekommt den Knopf, diese Rolle zu übernehmen */
const offerRole=(add,r)=>{if(r&&r!=='bau'&&r!==myRole()&&RL(r))add(`${ROLES[r].i} ${ROLES[r].n} werden`,'Rolle übernehmen',()=>pickRole(r))};
const roleOfObj=o=>o.t==='r'?'feld':o.t==='p'?'priester':broleOf(o.k);
export function ui(){
 if(!C.S)return;
 if(C.dnd&&C.dnd.on){$('info').textContent=dndInfo();return}
 const st=C.S.st,v=C.S.val;
 const yr=yearStr(yearOf(C.S.ts)),evs=[C.S.evs.flood&&'🌊 Hochwasser',C.S.evs.raid&&'⚔️ Überfall',C.S.evs.blight&&`🥀 Missernte ${C.S.evs.blight}s`,C.S.evs.trader&&`🍷 Händler ${C.S.evs.trader}s`,C.S.evs.fest&&`🍺 Fest ${C.S.evs.fest}s`].filter(Boolean).join(' · ');
 const others=C.lobby?C.lobby.seats.filter((s,i)=>i!==C.me&&s.on).map(s=>s.name):[];
 $('top').innerHTML=`<span class="role" data-act="roles"><img class="av" src="${avatar(myRole()||'bau',C.S.era)}" alt="${ROLES[myRole()||'bau'].n}">▾${(n=>n?`<i>${n}</i>`:'')(RK.filter(r=>r!==(myRole()||'bau')).reduce((a,r)=>a+urgent(r),0))}</span>`+GOODS.map(k=>`<span data-tip="${esc(GTIP[k]||GNAME[k])}"><img class="gi" src="${ico(GI[k])}" alt=""> ${st[k]}</span>`).join('')+`<span data-tip="👥 Einwohner. Sie ziehen in Wohnzonen an Wegen, wenn Nahrung da ist und die Leute zufrieden sind."><img class="gi" src="${ico('people')}" alt=""> ${C.S.pop}</span>`;
const evsS=evs.split(' · ').filter(x=>!x.includes('Missernte')).join(' · ');
 const hu=C.S.hunger?' · 🍽️ Hunger!':'',ex=evsS?' · '+evsS:'',ot=others.length?' · 🤝 '+others.join(', '):'',pg=C.net instanceof Online?` · <span data-tip="${esc(pingTip())}">📶 ${C.ping} ms</span>`:'',sl=C.S.sp<.9?' · 🐢 Zeitlupe':'';
 netMsg(C.S.paused?'⏸️ Pausiert':C.asleep?'💤 Köln schläft – antippen weckt es':$('net').textContent.startsWith('📡')?$('net').textContent:'');
 const B=[];let info='';
 let grp='';const add=(label,sub,fn,off,on)=>B.push({label,sub,fn,off,on,grp});
 /* Gebäude mit echtem Spielbild, Flächen mit Pixel-Kachel */
 const addB=(k,sub,fn,off,on,x)=>{add(`${BUILD[k].i} ${BUILD[k].n}`,sub,fn,off,on);Object.assign(B[B.length-1],{img:thumb(k),dnd:k},x)};
 const addP=(k,sub,fn,off,on)=>{add(`${PAINT[k].i} ${PAINT[k].n}`,sub,fn,off,on);if(k!=='clear')Object.assign(B[B.length-1],{img:tile(k),px:1})};
 spotTap();if(C.sel||C.mode||C.menu)C.spot=null;
 const o=selObj();if(C.sel&&!o)C.sel=null;
 roleBar();
 if(C.spot&&!C.mode&&!C.sel){info=spotButtons(add,addB,addP)}
 else if(C.mode){
  const d=BUILD[C.mode]||PAINT[C.mode];
  if(BUILD[C.mode]&&!d.line)info=C.gh?(placeErr(C.gh.k,C.gh.x,C.gh.y)||`✓ ${d.n} hier loslassen`):can(st,d.cost)?`${d.i} ${d.n}: Karte antippen baut, so oft du willst. ${d.d||''}`:`${d.i} ${d.n}: ❗ Rohstoffe reichen gerade nicht (${costStr(d.cost)}).`;
  else if(C.paint)info=`${d.i} ${C.paint.cells.filter(c=>paintOk(C.mode,c)).length} Felder${Object.keys(d.cost).length?' · je '+costStr(d.cost):''} – loslassen zum Planen`;
  else if(planCells().length){const n=planCells().length,c=planCost();info=`${d.i} ${n} Felder geplant${Object.keys(c).length?' · '+costStr(c):''}${can(st,c)?'':' · ❗ reicht nicht für alle'} – weiter ziehen, bauen oder verwerfen`}
  else info=`${d.i} ${d.n}: mit dem Finger ziehen. ${d.d} Zwei Finger verschieben die Karte.`;
  if((PAINT[C.mode]||d.line)&&C.plan&&C.plan.segs.length){const c=planCost();
   add(`✓ ${C.mode==='clear'?'Abreißen':'Bauen'}`,Object.keys(c).length?costStr(c):`${planCells().length} Felder`,()=>{const cells=planCells();if(cells.length){if(d.line)for(const x of cells.slice(0,Math.min(80,...Object.entries(d.cost).map(([g,v])=>Math.floor(st[g]/v)))))cmd({c:'build',k:C.mode,x:x%W,y:x/W|0});else cmd({c:'paint',k:C.mode,cells});snd.play('paint')}C.plan=null},!planCells().length);
   add('↶ Rückgängig','letzter Zug',()=>{C.plan.segs.pop()});
   add('🗑️ Verwerfen','neu planen',()=>C.plan=null);
  }else{ /* die Auswahl bleibt als Leiste offen: gleich weiterbauen oder direkt wechseln */
   add('↩ Zurück',BUILD[C.mode]?'alle Gebäude':'Menü',modeEnd);
   if(BUILD[C.mode])buildList(addB,'');
   else for(const k of FLAECHEN)if(broleOf(k)===(myRole()||'bau'))addP(k,k==='clear'?'':costStr(PAINT[k].cost),()=>k===C.mode?modeEnd():setMode(k),false,k===C.mode);
  }
 }else if(o&&C.sel.t==='p'){
  const L=RL('priester');
  info=L?`🔥 Der Priester. ${L}`:'🔥 Priester · Boden oder Haus antippen: er geht hin, auch in Häuser hinein, und segnet die Familie. Soldaten in seiner Nähe heilt er.';
  const h=[...C.BL.values()].filter(b=>b.k==='hut'&&!(b.ok&32)).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
  const rg=C.R.regs.find(r=>r.side===0&&r.men<r.max);
  add('🔥 Segnen',o.cd?`wieder in ${o.cd}s`:'Häuser im Umkreis 4',()=>cmd({c:'segen'}),!!o.cd||!!L);
  add('🏠 Hausbesuch',h?'nächstes ungesegnetes Haus':'alle gesegnet',()=>h&&cmd({c:'pgo',x:h.x+.5,y:h.y+.5}),!!L||!h);
  add('❤️ Zu den Verwundeten',rg?`${rg.men}/${rg.max} Mann`:'niemand verwundet',()=>rg&&cmd({c:'pgo',x:rg.x,y:rg.y}),!!L||!rg);
  offerRole(add,'priester');
  add('✕ Abwählen','',()=>C.sel=null);
 }else if(o&&C.sel.t==='r'){
  const mine=canCmdReg(o);
  info=`${o.side?'Germanen':'Regiment'} · ${o.men}/${o.max} Mann · Moral ${o.morale} %${o.rout?' · flieht':''}${mine?' · Boden antippen oder vom Regiment wegziehen (Ziel + Blickrichtung)':o.side?'':RL('feld')?' · nur ansehen: befehlen kann der Feldherr':''}`;
  if(o.side===0){for(const [k,f] of Object.entries(FORMS))add(`${k==='line'?'▬':'▲'} ${f.n}`,k==='line'?'hält stand':'stürmt stark',()=>cmd({c:'form',id:o.id,f:k}),!mine,o.form===k);
   for(const [k,s] of Object.entries(STANCE))add(`${s.i} ${s.n}`,s.d,()=>cmd({c:'stance',id:o.id,s:k}),!mine,(o.st||'def')===k);
   add('🏠 Auflösen','Männer kehren heim',()=>{cmd({c:'disband',id:o.id});C.sel=null},!mine);
   offerRole(add,'feld')}
  add('✕ Abwählen','',()=>C.sel=null);
 }else if(o){
  const d=BUILD[o.k];
  if(o.k==='hut'){
   const n={food:o.ok&1,health:o.ok&2,safety:o.ok&4,pottery:o.ok&8,joy:o.ok&16},next=LV[o.lv+1];
   info=`${LV[o.lv].n}${o.ok&32?' · ✨ gesegnet':''}${o.ok&512?' · 🦠 krank':''} · 👥 ${o.res}/${LV[o.lv].cap}`+(next?` · für ${next.n}: `+next.need.map(k=>(n[k]?'✅':'❌')+NEEDN[k]).join(' '):' · höchste Stufe');
  }else{
   info=`${d.i} ${d.n}${d.jobs?` · 👷 ${o.wk}/${d.jobs}`:''}${d.out?` · ${ICON[d.out]} ${o.prog*10} %`:''}${o.st?' · ⚠️ '+STN[o.st]:''}${d.d?' · '+d.d:''}`;
  }
  if(kneipe(o.k)){
   const od=C.S.ord.get(o.id)||[];
   info=`${d.i} ${o.k==='brauhaus'?brau(tvOf(o.id).nr).n:d.n} · Stimmung ${C.S.km} % · `+(!o.wk?'keine Arbeiter, keine Gäste':od.length?'Gäste wollen: '+od.map(([d,t])=>`${DRINK[d][0]} ${t}s`).join(' · '):'gerade kein Gast');
   const LK=RL('koebes');if(LK)info+=` · ${LK}`;
   if(o.wk){add('🍺 An die Theke','Gäste bedienen',()=>openTheke(o.id),!!LK,!LK);for(const k of DK){const want=od.some(([d])=>d===k);add(`${DRINK[k][0]} ${DRINK[k][1]}`,`${st[k]} im Speicher${want?' · bestellt!':''}`,()=>cmd({c:'serve',b:o.id,d:k}),!!LK,want&&!LK)}}
   add('🍺 Runde schmeißen',C.S.evs.festCool?`wieder in ${C.S.evs.festCool}s`:`${costStr(FEST.cost)} · ${FEST.dur} s zufriedener`,()=>cmd({c:'runde'}),!!LK||!can(st,FEST.cost)||!!C.S.evs.festCool||!o.wk);
  }
  if(o.k==='jaeger')add('🏹 Auf die Pirsch',`Jagd-Minigame · Wild im Revier: ${(C.S.jg.w||{})[o.id]??'?'}`,()=>openJagd(o.id),!!RL('jaeger'),!RL('jaeger'));
  if(o.k==='watch')add('🚩 Regiment aufstellen',`${costStr(REG.cost)} · ${REG.pop} Einwohner`,()=>cmd({c:'recruit',b:o.id}),!!RL('feld')||!can(st,REG.cost)||C.S.pop<REG.pop+20||!o.wk);
  if(o.k==='falle')add('🪵 Auslösen','Stämme rollen die Germanen um',()=>cmd({c:'falle',b:o.id}),!!RL('feld'),!RL('feld'));
  if((o.k==='market'||o.k==='harbor')&&C.S.evs.trader&&!RL('handel'))tradeButtons(add);
  if(o.k!=='altar')add('🧹 Abreißen','',()=>{cmd({c:'del',b:o.id});C.sel=null},!!RL('bau'));
  offerRole(add,broleOf(o.k));
  add('✕ Abwählen','',()=>C.sel=null);
 }else if(C.menu==='build'){
  info='Gebäude auf die Karte ziehen oder antippen. Kreise zeigen, wie weit es versorgt.';
  const others=RK.filter(r=>r!==(myRole()||'bau')&&BK.some(k=>!BUILD[k].auto&&broleOf(k)===r));
  info+=` Weitere Gebäude bauen: ${others.map(r=>ROLES[r].i+' '+ROLES[r].n).join(', ')}.`;
  buildList(addB,k=>grp=BGR[k]);grp='';add('↩ Zurück','',()=>C.menu=null);
 }else if(C.menu==='mil'){
  const own=C.R.regs.filter(r=>r.side===0),foe=C.R.regs.filter(r=>r.side===1);
  info=(foe.length?`⚔️ ${foe.length} Kriegerhaufen der Germanen auf der Karte!`:'Regimenter stellst du am 🛡️ Wachposten auf.')+(RL('feld')?` Befehlen kann nur der ${ROLES.feld.i} ${ROLES.feld.n}; hier siehst du nur.`:'');
  own.forEach((r,i)=>add(`🚩 Regiment ${i+1}`,`${r.men} Mann · ${FORMS[r.form].n}${C.lobby&&C.lobby.seats[r.owner]?' · '+C.lobby.seats[r.owner].name:''}`,()=>{C.sel={t:'r',id:r.id};C.menu=null;focus(r.x,r.y)}));
  foe.forEach(r=>add('🪓 Germanen',`${r.men} Krieger`,()=>{focus(r.x,r.y);C.menu=null}));
  const w=[...C.BL.values()].find(b=>b.k==='watch');if(w)add('🛡️ Wachposten','',()=>{C.sel={t:'b',id:w.id};C.menu=null;focus(w.x,w.y)});
  add('↩ Zurück','',()=>C.menu=null);
 }else if(C.menu==='trade'){
  info=`🍷 Römischer Händler am ${BUILD[C.S.evs.tradeAt]?BUILD[C.S.evs.tradeAt].n:'Markt'} · noch ${C.S.evs.trader}s${C.S.evs.tradeAt==='market'?' · am Hafen gäbe es mehr':''}${RL('handel')?' · '+RL('handel'):''}`;
  if(!C.S.evs.trader)C.menu=null;
  if(!RL('handel'))tradeButtons(add);add('↩ Zurück','',()=>C.menu=null);
 }else{
  info=suggest();
  const role=myRole()||'bau',bl=[...C.BL.values()];
  if(C.menuOpen){
  grp='🏗️ Bauen';
  for(const k of ['road','pave','zone'])if(broleOf(k)===role)addP(k,costStr(PAINT[k].cost)+(k!=='zone'?' je Feld':''),()=>setMode(k));
  if(BK.some(k=>!BUILD[k].auto&&broleOf(k)===role))add('🏗️ Gebäude',BK.filter(k=>!BUILD[k].auto&&broleOf(k)===role).map(k=>BUILD[k].i).join(''),()=>C.menu='build');
  for(const k of ['wall','dike','clear'])if(broleOf(k)===role)addP(k,k==='clear'?'':costStr(PAINT[k].cost)+' je Feld',()=>setMode(k));
  if(role==='priester')add('🔥 Priester',C.S.pr&&C.S.pr.cd?`Segen in ${C.S.pr.cd}s`:'segnen und heilen',()=>{C.sel={t:'p',id:'pr'};if(C.R&&C.R.pr)focus(C.R.pr.x,C.R.pr.y)});
  if(role==='koebes'){const tv=bl.filter(b=>kneipe(b.k)),n=tv.reduce((a,b)=>a+(C.S.ord.get(b.id)||[]).length,0);
   add('🍺 Theke',tv.length?`${n} Gäste warten`:'noch keine',()=>openTheke((tv.find(b=>(C.S.ord.get(b.id)||[]).length)||tv.find(b=>b.k==='brauhaus')||tv[0]).id),!tv.length,n>0)}
  if(role==='jaeger'){const h=besteHuette();add('🏹 Jagd',h?`Wild im Revier: ${(C.S.jg.w||{})[h.id]??'?'}`:'erst eine 🏹 Jägerhütte bauen',()=>openJagd(h.id),!h,!!h)}
  grp='🎭 Aktionen';
  if(C.S.evs.trader)add('🍷 Händler',`noch ${C.S.evs.trader}s`,()=>C.menu='trade',false,role==='handel');
  if(role==='koebes'&&bl.some(b=>kneipe(b.k)))add('🍺 Runde',C.S.evs.fest?`Fest läuft ${C.S.evs.fest}s`:C.S.evs.festCool?`wieder in ${C.S.evs.festCool}s`:costStr(FEST.cost),()=>cmd({c:'runde'}),!can(st,FEST.cost)||!!C.S.evs.festCool,!!C.S.evs.fest||myRole()==='koebes'&&can(st,FEST.cost)&&!C.S.evs.festCool);
  add('⚔️ Militär',`${C.R?C.R.regs.filter(r=>r.side===0).length:0} Regimenter`,()=>C.menu='mil',false,!!C.S.evs.raid);
  }else if(C.cityOpen){
  info='🏛️ Stadt: Ansicht, Ziele, Pause, Ton und Musik. Rollenbefehle unten rechts (☰).';
  grp='';
  add(`🗺️ ${C.overlay?OVN[C.overlay]:'Ansicht'}`,'Versorgung, Wasser …',()=>{C.overlay=OVL[(OVL.indexOf(C.overlay)+1)%OVL.length]},false,!!C.overlay);
  add('🏛️ Ziele',`${MSK.filter(k=>C.S.ms[k]).length}/${MSK.length} Meilensteine`,showGoals);
  add(C.S.paused?'▶️ Weiter':'⏸️ Pause','',()=>cmd({c:'pause'}));
  add(snd.on?'🔊 Ton':'🔇 Ton aus',snd.on?'antippen = aus':'antippen = an',()=>{snd.on=!snd.on},false,false);
  add(music.on?'🎵 Musik':'🎵 Musik aus',music.on?'antippen = aus':'antippen = an',()=>{music.on=!music.on},false,false);
  }
 }
 if(C.histQ.length&&ov.style.display!=='flex')showHist(C.histQ.shift());
 else if(C.net instanceof Online&&!myRole()&&!C.rolePrompted&&ov.style.display!=='flex'){C.rolePrompted=true;showRoles()}
 /* Zurück-Knöpfe ganz vorn, immer an derselben Stelle */
 B.sort((a,b)=>+BACKRE.test(b.label)-+BACKRE.test(a.label));
 /* Hotkeys: feste Tasten für Standardknöpfe, sonst der Reihe nach 1–9, 0, X, C, V, B, N */
 {const pool=[...'1234567890XCVBN'];
  for(const b of B){b.hk=/Zurück|Abwählen|Verwerfen|Menü zu|Schließen/.test(b.label)?'Esc':/^✓/.test(b.label)?'↵':/Rückgängig/.test(b.label)?'Z':/Pause|Weiter/.test(b.label)?'P':/Ton/.test(b.label)?'T':/^☰/.test(b.label)?'Q':null}
  for(const b of B)if(!b.hk&&!b.off)b.hk=pool.shift()||null}
  const pc=x=>Math.round(x*100),big=Date.now()<(C.statUntil||0),rg=p=>p>=.7?'g':p>=.4?'a':'r';
 const si=(n,cls,tip)=>`<img class="si ${cls}" src="${ico(n)}" data-tip="${esc(tip)}" alt="">`;
 const jp=C.S.jobs?Math.min(C.S.force,C.S.jobs)/C.S.jobs:1,zc=['a','r','g'][C.S.dem]??'a';
 const mood=v.happy>=.6?'mood-h':v.happy>=.3?'mood-n':'mood-s';
 const rw=(n,cls,label,val)=>`<div class="srow"><img class="si ${cls}" src="${ico(n)}" alt=""><span>${label}</span><b>${val}</b></div>`;
 const extra=[evsS,C.S.hunger&&'Hunger',C.S.sp<.9&&'Zeitlupe',C.net instanceof Online&&`Netz ${C.ping} ms`].filter(Boolean).join(' · ').replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').trim();
 const sh=big?`<div class="srows">`+rw('time','',"Zeit",`${yr} · ${SEAS[ssn()]}`)+rw(mood,rg(v.happy??1),'Stimmung',pc(v.happy??1)+' %')+rw('fame',rg(C.S.fame/100),'Beliebt',C.S.fame+' %')+rw('food',rg(v.food),'Nahrung',pc(v.food)+' %')+rw('water',rg(v.health),'Wasser',pc(v.health)+' %')+rw('safety',rg(v.safety),'Sicherheit',pc(v.safety)+' %')+rw('joy',rg(v.joy??0),'Geselligkeit',pc(v.joy??0)+' %')+rw('jobs',rg(jp),'Arbeit',`${C.S.jobs?Math.min(C.S.force,C.S.jobs):0} / ${C.S.jobs}`)+rw('house',zc,'Zuzug',['kein Zuzug','Wohnzone fehlt','Zuzug'][C.S.dem])+(extra?`<div class="sev">${extra}</div>`:'')+`</div>`
  :si('time','',`${yr} · ${SEAS[ssn()]}`)+si(mood,rg(v.happy??1),`Stimmung ${pc(v.happy??1)} %`)+si('food',rg(v.food),`Nahrung ${pc(v.food)} %`)+si('water',rg(v.health),`Wasser ${pc(v.health)} %`)+si('safety',rg(v.safety),`Sicherheit ${pc(v.safety)} %`)+si('joy',rg(v.joy??0),`Geselligkeit ${pc(v.joy??0)} %`)+si('fame',rg(C.S.fame/100),`Beliebtheit ${C.S.fame} %`)+si('jobs',rg(jp),`Arbeit ${C.S.jobs?Math.min(C.S.force,C.S.jobs):0}/${C.S.jobs}`)+si('house',zc,['Kein Zuzug','Wohnzone fehlt','Zuzug'][C.S.dem])+(evsS?`<div class="sev">${evsS}</div>`:'');
 const radial=C.steuer!=='menu'&&!C.mode&&!!(C.sel||C.spot)&&!C.menuOpen&&!C.cityOpen&&!C.menu;
 const showPanel=!!(C.menuOpen||C.cityOpen||C.menu||C.mode||C.steuer==='menu'&&C.sel);
 const key=C.steuer+info+sh+(radial?'R'+C.radAt:'-')+showPanel+B.map(b=>b.hk+b.grp+b.label+b.sub+!!b.off+!!b.on).join('|');
 if(key===C.lastUI)return;C.lastUI=key;
 $('info').textContent=info;
 const zu=showPanel&&!C.cityOpen;/* ✕ steht nur da, wo es auch alles schließt */
 $('menuBtn').textContent=zu?'✕':'☰';$('menuBtn').style.display=C.steuer==='pin'&&!zu?'none':'';$('cityBtn').textContent=C.cityOpen?'✕':'🏛️';
 $('stat').innerHTML=sh;$('stat').classList.toggle('big',big);
 $('panel').classList.toggle('on',showPanel);document.body.classList.toggle('pon',showPanel);
 const rad=$('rad');rad.textContent='';
 if(radial)placeRadial(rad,B);
 const box=$('btns');box.textContent='';box.className=C.mode?'strip bau':C.cityOpen&&!C.menuOpen&&!C.menu&&!C.sel&&!C.spot?'strip':'';
 if(showPanel){let lg='';for(const b of B){if(b.grp&&b.grp!==lg){const h=document.createElement('div');h.className='gl';h.textContent=b.grp;box.appendChild(h)}lg=b.grp;box.appendChild(mkBtn(b,''))}}
 /* neu gewähltes Werkzeug in die Mitte der Leiste holen */
 if(C.mode!==C.lastMode){C.lastMode=C.mode;const a=C.mode&&box.querySelector('button.on');if(a)box.scrollLeft=a.offsetLeft-(box.clientWidth-a.offsetWidth)/2}
}
const FLAECHEN=['road','pave','zone','wall','dike','clear'];
/* Gebäude der eigenen Rolle: als Liste (Menü „Gebäude“) und als Leiste, solange eins gewählt ist */
function buildList(addB,grp){
 for(const [k,d] of Object.entries(BUILD).sort((a,b)=>BGRP.indexOf(BGR[a[0]])-BGRP.indexOf(BGR[b[0]]))){if(d.auto||broleOf(k)!==(myRole()||'bau'))continue;
  const once=d.ms&&[...C.BL.values()].some(b=>b.k===k),an=k===C.mode;if(grp)grp(k);
  addB(k,once?'✅ gebaut':costStr(d.cost),()=>an?modeEnd():setMode(k),!an&&(once||!can(C.S.st,d.cost)),an)}
}
/* Gebäude oder Fläche in die Hand nehmen: bleibt gewählt, bis man wechselt oder schließt */
export function setMode(k){C.mode=k;C.menu=null;C.menuOpen=false;C.cityOpen=false;C.sel=null;C.spot=null;C.paint=null;C.plan=null}
/* alles zu: ✕, Esc, Tippen neben das Menü */
export function menuZu(){if(C.plan&&C.plan.segs.length)say('Planung verworfen.');setMode(null);C.gh=null;C.lastUI=''}
/* Karte angetippt, während ein Menü offen ist: nur schließen (true = Tipp verbraucht). Der Bau-Kreis geht zu, ein Gebäude darunter wird gewählt */
export function tapOutside(){
 const g=$('gfxp');if(g.style.display==='block'){g.style.display='none';return true}
 if(C.menuOpen||C.cityOpen||C.menu){snd.play('back');menuZu();return true}
 C.spot=null;return false;
}
/* eine Ebene zurück: vom Gebäude in die Gebäude-Liste, von der Fläche ins Menü */
export function modeEnd(){const m=BUILD[C.mode]?'build':null;setMode(null);C.gh=null;C.menu=m;C.menuOpen=true}
/* Knopf im Menü unten (cls='') oder am Finger (cls='rd') */
function mkBtn(b,cls){
 const e=document.createElement('button');if(cls)e.className=cls;else if(BACKRE.test(b.label))e.className='back';
 e.innerHTML=face(b);e.disabled=!!b.off;
 if(b.hk&&!b.off&&!cls){e.dataset.hk=b.hk;e.insertAdjacentHTML('beforeend',`<kbd>${b.hk}</kbd>`)}
 if(b.on)e.classList.add('on');
 const t=b.tip||(b.dnd&&buildTip(b.dnd));if(t)e.dataset.tip=t;
 e.onclick=()=>{if(C.dndDone){C.dndDone=false;return}snd.play(/Zurück|Abwählen|Verwerfen|Menü zu|Schließen/.test(b.label)?'back':'tap');b.fn();if(C.mode||C.sel)C.menuOpen=false;C.lastUI='';ui()};
 if(b.dnd&&!b.off&&!b.nodnd&&!cls){e.style.touchAction=C.mode?'pan-x':'none';/* Leiste: quer wischen blättert, hochziehen baut */e.onpointerdown=ev=>dndStart(ev,b.dnd,b.fn)}
 return e;
}
/* Kreis um den Finger: Mitte ✕ zum Schließen, Knöpfe auf einem Ring (ab 9 Stück zweiter Ring) */
function placeRadial(el,B){
 B=B.filter(b=>!/Abwählen|Menü zu|Schließen/.test(b.label));/* das ✕ in der Mitte schließt */
 const W=$('wrap'),ww=W.clientWidth,wh=W.clientHeight,[px,py]=C.radAt||[ww/2,wh/2];
 const ax=Math.max(50,Math.min(ww-50,px)),ay=Math.max(120,Math.min(wh-120,py));
 const at=(e,x,y,s)=>{e.style.left=Math.max(2,Math.min(ww-s-2,x-s/2))+'px';e.style.top=Math.max(2,Math.min(wh-s-2,y-s/2))+'px'};
 const c=document.createElement('button');c.className='rd cx';c.textContent='✕';
 c.onclick=()=>{C.sel=null;C.spot=null;C.lastUI='';ui()};at(c,ax,ay,44);el.appendChild(c);
 B.forEach((b,i)=>{const r=i>>3,n=Math.min(8,B.length-(r<<3)),k=i&7,a=-Math.PI/2+2*Math.PI*k/n,R=88+r*66,e=mkBtn(b,'rd');at(e,ax+Math.cos(a)*R,ay+Math.sin(a)*R,60);el.appendChild(e)});
}
/* Finger hält auf der Karte: Gebäude → seine Aktionen, freie Fläche → Bauauswahl. Wird aus input.js gerufen. */
export function pressAt(px,py){
 if(!C.S||flying())return;
 const [wx,wy]=scrToWorld(px,py),x=Math.floor(wx),y=Math.floor(wy);
 C.held=true;C.radAt=[px,py];
 const b=C.TB[id(x,y)]?C.BL.get(C.TB[id(x,y)]):buildingAt([...C.BL.values()],px,py);
 if(b){C.sel={t:'b',id:b.id};C.spot=null;C.menu=null;C.menuOpen=C.cityOpen=false}
 else if(!openSpot(x,y)&&C.steuer!=='menu')say('Hier kannst du gerade nichts bauen.');
 C.lastUI='';ui();
}
$('stat').onclick=()=>{C.statUntil=Date.now()+3500;C.lastUI='';ui()};
$('menuBtn').onclick=()=>{const auf=C.cityOpen||!$('panel').classList.contains('on');menuZu();C.menuOpen=auf;ui()};
$('cityBtn').onclick=()=>{const auf=!C.cityOpen;menuZu();C.cityOpen=auf;ui()};
$('btns').addEventListener('wheel',e=>{const b=$('btns');if(b.classList.contains('strip')&&!e.deltaX)b.scrollLeft+=e.deltaY},{passive:true});
/* Knopf: großes Bild (Spielbild, Pixel-Kachel oder Emoji), darunter kleine Schrift */
function face(b){
 const m=b.label.match(/^(\S+)\s+(.+)$/),ic=m&&!/^[\d\wÄÖÜäöü]/.test(m[1])?m[1]:'',t=ic?m[2]:b.label;
 const pic=b.img?`<img draggable="false"${b.px?' class="px"':''} src="${b.img}" alt="">`:ic;
 return(pic?`<span class="ic${b.img?'':' em'}">${pic}</span>`:'')+`<b>${t}</b>`+(b.sub?`<small>${b.sub}</small>`:'');
}
/* ---------- Freie Fläche antippen: dort direkt bauen ---------- */
/* input.js ruft nach dem Antippen ui() auf; vorher merkt sich dieser Zuhörer, ob schon etwas gewählt war */
$('c').addEventListener('pointerup',e=>{C.tapPend={t:performance.now(),px:e.offsetX,py:e.offsetY,had:!!(C.sel||C.mode||C.paint||C.gh||C.spot||C.menuOpen||C.cityOpen||C.menu||$('gfxp').style.display==='block')}});
function spotTap(){
 const p=C.tapPend;if(!p)return;C.tapPend=null;
 if(performance.now()-p.t>80||p.had||C.sel||C.mode||C.moved>8||C.tipShown||flying())return;
 const [wx,wy]=scrToWorld(p.px,p.py);openSpot(Math.floor(wx),Math.floor(wy));
}
/* Gebäude k am Feld (x,y): erste passende Lage, bei 2×2 auch nach links/oben versetzt */
const siteFor=(k,x,y)=>{let e0='';for(const [dx,dy] of BUILD[k].s>1?[[0,0],[-1,0],[0,-1],[-1,-1]]:[[0,0]]){const e=placeErr(k,x+dx,y+dy);if(!e)return{x:x+dx,y:y+dy};if(!e0||e==='Nicht genug Rohstoffe.')e0=e}return{err:e0}};
const spotKeys=r=>BK.filter(k=>!BUILD[k].auto&&broleOf(k)===r&&!(BUILD[k].ms&&[...C.BL.values()].some(b=>b.k===k)));
/* öffnet die Bau-Auswahl, wenn hier überhaupt etwas geht */
export function openSpot(x,y){
 if(C.steuer==='menu'||!C.S||!inb(x,y)||C.TB[id(x,y)])return false;
 const role=myRole()||'bau',c=id(x,y);
 const ok=spotKeys(role).some(k=>{const s=siteFor(k,x,y);return!s.err||s.err==='Nicht genug Rohstoffe.'})||['road','zone','wall','dike'].some(k=>broleOf(k)===role&&paintOk(k,c));
 const other=RK.filter(r=>r!==role).some(r=>spotKeys(r).some(k=>!siteFor(k,x,y).err));
 if(!ok&&!other&&C.steuer!=='pin')return false;
 C.spot={x,y};C.sel=null;C.menuOpen=C.cityOpen=false;C.menu=null;C.lastUI='';fxText(x+.5,y+.5,4,'📍','#ffe066');return true;
}
function spotButtons(add,addB,addP){
 const {x,y}=C.spot,role=myRole()||'bau',c=id(x,y),st=C.S.st;localStorage.ek_spot=1;
 for(const k of spotKeys(role)){const s=siteFor(k,x,y);if(s.err&&s.err!=='Nicht genug Rohstoffe.')continue;
  addB(k,costStr(BUILD[k].cost),()=>{const q=siteFor(k,x,y);if(q.err){snd.play('fail');return}
   cmd({c:'build',k,x:q.x,y:q.y});if(C.net instanceof Online)showTmp(k,q.x,q.y);const z=BUILD[k].s;fxAt(q.x+z/2,q.y+z/2,4,16,{c:'#c8a070',s:1.3,up:1.4,g:4,l:.7,r:2.5});if(BUILD[k].ms)C.spot=null;else setMode(k)},!!s.err||!can(st,BUILD[k].cost),false,{nodnd:1})}
 for(const k of ['road','zone','wall','dike'])if(broleOf(k)===role&&paintOk(k,c))addP(k,'ab hier ziehen',()=>setMode(k));
 const n=spotKeys(role).filter(k=>!siteFor(k,x,y).err).length;
 const oth=RK.filter(r=>r!==role).map(r=>[r,spotKeys(r).filter(k=>!siteFor(k,x,y).err)]).filter(([,l])=>l.length);
 for(const [r] of oth)add(`${ROLES[r].i} ${ROLES[r].n} werden`,'dann hier bauen',()=>pickRole(r));
 if(C.steuer==='pin')add('☰ Mehr','alle Befehle',()=>{C.spot=null;C.menuOpen=true;C.cityOpen=false});
 add('✕ Schließen','',()=>C.spot=null);
 return`📍 ${n?'Hier bauen: Bild antippen.':'Hier kannst du gerade nichts bauen.'}`+(oth.length?' Andere Rollen könnten hier: '+oth.map(([r,l])=>`${ROLES[r].n} ${l.map(k=>BUILD[k].i).join('')}`).join(' · '):'');
}
export function tradeButtons(add){
 const f=C.S.evs.tradeAt==='harbor'?1:.6;
 TRADES.forEach((t,i)=>{const get=Object.fromEntries(Object.entries(t.get).map(([k,v])=>[k,Math.max(1,Math.round(v*f))]));
  add(`${costStr(t.give)} → ${costStr(get)}`,Object.keys(get).map(k=>GNAME[k]).join(', '),()=>cmd({c:'trade',i}),!can(C.S.st,t.give))});
}
/* Ping-Tooltip: liegt es am Netz (Server weit weg / anderer Einstieg) oder am Gerät (wenige Bilder/s)? */
export function pingTip(){
 const w=C.where?`Server: ${C.where.sc} · dein Einstieg: ${C.where.ec||'?'}`:'Server: …';
 return `${w} · ${Math.round(C.fps)} Bilder/s`+(C.fps<25?' – das Gerät kommt nicht hinterher, der Ping wirkt dadurch höher':C.where&&C.where.ec&&C.where.sc!==C.where.ec?' – Server steht woanders als dein Einstieg':'');
}
