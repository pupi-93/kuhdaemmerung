/* Ewig Kölle – Befehle der Spieler (vom Server geprüft). */
import {brau,kneipe,STANCE,BACH,BRIDGE,BRUECKE,FORD,PFL,BUILD,DIKE,DRINK,FEST,FORMS,GATE,H,ICON,KACT,KRANZ,LV,PAINT,REG,RK,ROAD,ROLES,TRADES,TRAP,VERZ,SCHICHT,W,WALL,broleOf,buildable,can,id,inb,roleLock,siteErr} from './data.js';
import {E,G,IDX,addB,delB,pay,pop,qadd,say,setT,use} from './state.js';
import {astar} from './path.js';
import {addReg} from './combat.js';
import {blessHut} from './priest.js';
import {mood,tavern} from './koebes.js';
import {KOECHER,ausrKauf,jagdEnde,jagdStart,jagdZug} from './jagdgang.js';

/* ---------- Befehle (vom Server geprüft). online: wer gerade da ist ---------- */
export function paintCell(k,x,y,free){
 if(!inb(x,y))return false;const c=id(x,y),t=G.tt[c];
 if(k==='zone'){if(!buildable(t)||G.tb[c]||G.zn[c])return false;G.zn[c]=1;G.tch.push(c);return true}
 if(k==='clear'){
  const b=E(G.tb[c]);if(b&&!b.k.match(/^(altar)$/)){delB(b);return true}
  if(G.zn[c]){G.zn[c]=0;G.tch.push(c);return true}
  if(t===ROAD||t===WALL||t===DIKE){if(t===ROAD)G.ta[c]=0;setT(c,G.bt[c]);return true}
  if(t===BRIDGE){G.ta[c]=0;setT(c,G.bt[c]===FORD?FORD:BACH);return true}
  if(t===GATE){G.ta[c]=0;setT(c,ROAD);return true}
  return false;
 }
 if(G.tb[c])return false;
 const d=PAINT[k];let nt=-1,ex={};
 if(k==='road'||k==='pave'){if(buildable(t))nt=ROAD;else if(t===BACH){nt=BRIDGE;ex=BRUECKE.bach}else if(t===FORD){nt=BRIDGE;ex=BRUECKE.furt}}
 /* Pflaster: auch auf einen fertigen Weg oder eine Holzbrücke (dann nur der Stein) */
 const pv=k==='pave'&&(t===ROAD||t===BRIDGE)&&G.ta[c]!==PFL;if(pv)nt=t;
 if(k==='wall'){if(buildable(t)||t===DIKE)nt=WALL;else if(t===ROAD)nt=GATE}
 if(k==='dike'&&buildable(t))nt=DIKE;
 if(nt<0||t===nt&&!pv)return false;
 const cs={...d.cost};for(const g in ex)cs[g]=(cs[g]||0)+ex[g];
 if(!free){if(!can(G.st,cs))return null;pay(cs)}
 setT(c,nt);G.zn[c]=0;if(nt===WALL||nt===GATE)G.ta[c]=60;
 if(nt===ROAD||nt===BRIDGE){G.ta[c]=k==='pave'?PFL:0;if(pv){G.tch.push(c);G.mapV++}}
 return true;
}
export function command(state,p,m,online=[]){
 use(state);
 if(m.c==='pause'){G.paused=G.paused?0:1;say(G.paused?`⏸️ Spieler ${p+1} hat pausiert.`:'▶️ Weiter geht’s!');return}
 if(m.c==='role'&&RK.includes(m.r)){if(G.roles[p]!==m.r){G.roles[p]=m.r;say(`${ROLES[m.r].i} Du bist jetzt ${ROLES[m.r].n}.`,p)}return}
 const lock=r=>{const e=roleLock(G.roles,p,r);if(e)say(e,p);return!!e};
 if(m.c==='pgo'){
  if(lock('priester'))return;const x=Math.floor(+m.x),y=Math.floor(+m.y);if(!inb(x,y))return;
  const pr=G.pr,r=astar(id(Math.min(W-1,pr.x|0),Math.min(H-1,pr.y|0)),[id(x,y)],false,8000);
  pr.path=r?r.path.slice(1).map(c=>[c%W+.5,(c/W|0)+.5]):[];pr.by=p;if(!r)say('Dahin findet der Priester keinen Weg.',p);return;
 }
 if(m.c==='segen'){
  if(lock('priester'))return;const pr=G.pr;
  if(pr.cd>0){say(`🔥 Der nächste Segen geht in ${Math.ceil(pr.cd)} s.`,p);return}
  let n=0;for(const b of G.blds)if(Math.hypot(b.x+.5-pr.x,b.y+.5-pr.y)<=4)n+=blessHut(b);
  for(const r of G.regs)if(r.side===0&&Math.hypot(r.x-pr.x,r.y-pr.y)<4)r.morale=100;
  pr.cd=25;say(n?`🔥 ${n} Häuser gesegnet: 150 s lang zufriedener.`:'🔥 Hier ist kein Haus, das noch Segen braucht.',p);return;
 }
 /* Baumstamm-Falle an der Mauer: Germanen in Reichweite verlieren Männer und Moral, dann lädt sie nach */
 if(m.c==='falle'){
  if(lock('feld'))return;const b=E(m.b);if(!b||b.k!=='falle')return;
  if((b.fc||0)>G.time){say(`🪵 Die Falle lädt noch ${Math.ceil(b.fc-G.time)} s nach.`,p);return}
  const cx=b.x+.5,cy=b.y+.5,hit=G.regs.filter(r=>r.side===1&&r.men>0&&Math.hypot(r.x-cx,r.y-cy)<TRAP.r);
  if(!hit.length){say('🪵 Kein Germane in Reichweite der Falle.',p);return}
  for(const t of hit){t.men=Math.max(0,t.men-TRAP.men);t.morale-=TRAP.morale;t.hit=1;(G._ar??=[]).push([cx,cy,t.x,t.y])}
  b.fc=G.time+TRAP.cd;say(`🪵 Baumstämme rollen die Mauer hinab! ${hit.length} Haufen getroffen.`,p);return;
 }
 if(m.c==='serve'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||!kneipe(b.k)||!b.wk||!DRINK[m.d])return;
  const o=b.ord=b.ord||[],i=o.findIndex(q=>q.d===m.d);
  if(i<0){if(o.length){o.shift();mood(b,-5);b.combo=0;G.qst.streak=0;say('🤦 Köbes: „Dat hätt keiner bestellt!“ Der Gast geht beleidigt.',p)}return}
  if(G.st[m.d]<1&&!(m.d==='beer'&&b.kz&&b.kz.length)){say(`🍺 Köbes: „${DRINK[m.d][1]} es alle!“ Erst muss Nachschub in den Speicher.`,p);return}
  /* Kölsch kommt zuerst aus dem Kranz: frisch gezapft, gutes Krönchen = bessere Stimmung */
  const kq=m.d==='beer'&&b.kz&&b.kz.length?b.kz.shift():null;
  const q=o.splice(i,1)[0];if(kq==null)G.st[m.d]--;b.combo=(b.combo||0)+1;mood(b,4+Math.min(4,b.combo>>1)+(kq==null?0:Math.round(kq*3)));qadd('serve');qadd('streak');
  if(b.combo%5===0)say(`🔥 ${b.combo} in Folge! Köbes: „Läuft wie jeschmiert!“`,p);
  if(q.t>12){const g=['wood','clay','stone'][Math.random()*3|0];G.st[g]+=2;say(`🍺 Flott bedient! Trinkgeld: 2${ICON[g]}`,p)}
  return;
 }
 if(m.c==='paint'&&PAINT[m.k]&&Array.isArray(m.cells)){
  if(lock(broleOf(m.k)))return;
  let n=0,broke=false;
  for(const c of m.cells.slice(0,600)){const x=c%W,y=c/W|0;const r=paintCell(m.k,x,y,false);if(r===null){broke=true;break}if(r)n++}
  if(broke)say(`Nicht genug Rohstoffe für mehr ${PAINT[m.k].n}.`,p);
  return;
 }
 if(m.c==='build'){
  const k=m.k,d=BUILD[k];if(!d||d.auto)return;if(lock(broleOf(k)))return;const x=Math.floor(+m.x),y=Math.floor(+m.y);
  const e=siteErr(G.tt,G.tb,G.fl,k,x,y);if(e){say(e,p);return}
  if(d.ms&&G.blds.some(b=>b.k===k)){say(`${d.n} gibt es nur einmal.`,p);return}
  if(!can(G.st,d.cost)){say('Nicht genug Rohstoffe.',p);return}
  const first=k==='tavern'&&!G.blds.some(b=>b.k==='tavern');
  pay(d.cost);for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++)G.zn[id(x+i,y+j)]=0;const neu=addB(k,x,y);
  /* Brauhaus: kleinste freie Nummer = Name und Schwierigkeit */
  if(k==='brauhaus'){let nr=1;while(G.blds.some(b=>b.k===k&&b.nr===nr))nr++;neu.nr=nr;const q=brau(nr);say(`🍻 Das Brauhaus „${q.n}“ steht! ${nr>1?`Hier ist es schwerer als im letzten: ${q.wie} ${q.stufe}`:'Hier wird gebraut, und der Köbes kann eine Schicht starten.'}`)}
  if(first)say('🍺 Die erste Schänke! Der Köbes bindet sich die Schürze um.',-1,'koebes');return;
 }
 /* Theke: Kölschkranz bedient alle Bier-Bestellungen auf einmal */
 if(m.c==='kranz'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||!kneipe(b.k)||!b.wk)return;
  const o=b.ord=b.ord||[],kz=b.kz=b.kz||[],w=o.filter(q=>q.d==='beer').length;
  if(!w){say('🍻 Köbes: „Keiner will Kölsch? Dann bliev dä Kranz em Schaaf.“',p);return}
  /* der Köbes geht mit dem Kranz rum: erst gezapfte Stangen, der Rest wie früher aus dem Speicher */
  const z=Math.min(w,kz.length),r=w-z;
  if(G.st.beer<r){say(`🍻 Köbes: „Für dä Kranz bruch ich noch ${r} 🍺, et sin ävver nur ${Math.floor(G.st.beer)}. Eets zappe!“`,p);return}
  const qs=kz.splice(0,z),avg=z?qs.reduce((a,q)=>a+q,0)/z:0;G.st.beer-=r;
  b.ord=o.filter(q=>q.d!=='beer');b.combo=(b.combo||0)+w;mood(b,3*w+Math.round(z*3*avg)+(w>=3?4:0));qadd('serve',w);qadd('streak',w);
  say(`🍻 Kranz! ${w} Kölsch auf einen Schlag${z&&avg>=.85?', frisch gezapft mit schönem Krönchen':''}.`,p);return;
 }
 /* Schänke: eine gespielte Schicht (Minispiel public/schaenke/). Sterne → Stimmung + Beliebtheit für 10 Min., Waren aus dem Lager */
 if(m.c==='schicht'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||b.k!=='brauhaus')return; /* nur im Brauhaus */
  if((b.sc||0)>G.time){say(`🍻 Köbes: „Eets ens verschnauve!“ Nächste Schicht in ${Math.ceil(b.sc-G.time)} s.`,p);return}
  const n=(v,max)=>Math.max(0,Math.min(max,+v|0)),s=n(m.sterne,3),k=n(m.koelsch,800),e=n(m.essen,400),wer=n(m.spieler,4);
  G.st.beer=Math.max(0,G.st.beer-Math.max(1,n(m.fass,30)));G.st.bread=Math.max(0,G.st.bread-n(m.brot,50));G.st.fish=Math.max(0,G.st.fish-n(m.fisch,50));
  b.sc=G.time+SCHICHT.pause;b.sb=G.time+SCHICHT.wirkt;b.sbm=SCHICHT.mood[s];b.mood=s?Math.max(b.mood??50,b.sbm):Math.max(0,(b.mood??50)-10);
  if(s){G.fbv=SCHICHT.fame[s]*(1+.25*((b.nr||1)-1));G.fbu=G.time+SCHICHT.wirkt}
  if(k)qadd('serve',k);if(s===3)qadd('krone');
  say(`🍻 Feierabend „${brau(b.nr).n}“${wer>1?` (${wer} Köbesse)`:''}: ${'⭐'.repeat(s)||'kein Stern'} – ${k} Kölsch, ${e} Essen.${s===3?' Ganz Köln spricht drüber!':''}`,p);return;
 }
 /* Theke: Zapfen (Minispiel) – eine Stange aus dem Fass in den Kranz */
 if(m.c==='zapf'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||!kneipe(b.k)||!b.wk)return;
  const kz=b.kz=b.kz||[],q=Math.max(0,Math.min(1,+m.q||0));
  if(kz.length>=KRANZ){say('🍻 Köbes: „Dä Kranz es voll! Eets ens erömjonn.“',p);return}
  if(G.st.beer<1){say('🍺 Köbes: „Dat Fass es leer!“',p);return}
  G.st.beer--;
  if(q<.2){mood(b,-1);return}
  kz.push(Math.round(q*100)/100);qadd('zapf');if(q>=.85){mood(b,1);qadd('krone')}
  return;
 }
 if(m.c==='verz'||m.c==='lied'){
  if(lock('koebes'))return;const b=E(m.b),a=KACT[m.c];if(!b||!kneipe(b.k)||!b.wk)return;b.cd=b.cd||{};
  if((b.cd[m.c]||0)>G.time){say(`Köbes: „Nit esu flöck! Noch ${Math.ceil(b.cd[m.c]-G.time)} s.“`,p);return}
  if(a.need&&(b.mood??50)<a.need){say(`🎶 Für ein Lied ist die Stimmung zu flau (${Math.round(b.mood)} %, braucht ${a.need} %). Erst flott bedienen!`,p);return}
  b.cd[m.c]=G.time+a.cd;
  if(m.c==='lied'){for(const t of G.blds)if(kneipe(t.k)&&t.wk)mood(t,t===b?a.m:a.m/3);for(const q of b.ord)q.t+=6;
   say('🎶 Die ganze Schänke singt! Die Stimmung schwappt in die Nachbar-Kneipen, die Gäste warten gern.',p)}
  else{mood(b,a.m);for(const q of b.ord)q.t+=3;say(`🗣️ Köbes verzällt: „${VERZ[Math.random()*VERZ.length|0]}“`,p)}
  return;
 }
 if(m.c==='runde'){
  if(lock('koebes'))return;
  if(!G.blds.some(b=>kneipe(b.k)&&b.wk)){say('Ohne besetzte Schänke kein Köbes, ohne Köbes keine Runde.',p);return}
  if((G.evs.festCool||0)>G.time){say(`🍺 Köbes: „Langsam! Die nächste Runde jitt et en ${Math.ceil(G.evs.festCool-G.time)} Sekunde.“`,p);return}
  if(!can(G.st,FEST.cost)){say('🍺 Köbes: „Kein Bier, kein Fest. Erst brauen, dann feiern.“',p);return}
  pay(FEST.cost);qadd('runde');G.evs.fest=G.time+FEST.dur;G.evs.festCool=G.time+FEST.cool;
  say(`🍺 Spieler ${p+1} schmeißt eine Runde! Köbes: „Eine för all! Prost, Ubier!“ (${FEST.dur} s zufriedener)`);return;
 }
 if(m.c==='del'){const b=E(m.b);if(b&&b.s&&b.k!=='altar'&&!lock('bau'))delB(b);return}
 if(m.c==='recruit'){
  if(lock('feld'))return;
  const b=E(m.b);if(!b||b.k!=='watch'||!b.wk)return;
  if(pop()<REG.pop+20){say('Zu wenige Einwohner für ein Regiment (mindestens 32).',p);return}
  if(!can(G.st,REG.cost)){say('Nicht genug Rohstoffe.',p);return}
  pay(REG.cost);let need=REG.pop;
  for(const h of G.blds.filter(h=>h.k==='hut').sort((a,b)=>b.res-a.res)){const v=Math.min(need,h.res-1);if(v>0){h.res-=v;need-=v;G.bch.add(h.id)}if(!need)break}
  qadd('recruit');const r=addReg(0,p,b.x+.5,b.y+1.6,REG.men,0,1);r.ty=b.y+2.5;say(`🚩 Neues Regiment aufgestellt (${REG.men} Mann).`,p);return;
 }
 const r=E(m.id);
 if(r&&r.side===0){
  if(lock('feld'))return;
  const ok=r.owner===p||!online[r.owner];
  if(!ok){say('Dieses Regiment führt gerade ein anderer Feldherr.',p);return}
  if(m.c==='reg'&&!r.rout){r.tx=Math.max(.5,Math.min(W-.5,+m.x));r.ty=Math.max(.5,Math.min(H-.5,+m.y));r.path=null;r.charge=0;if(Number.isFinite(+m.fx)&&(m.fx||m.fy)){const l=Math.hypot(m.fx,m.fy);r.fx=m.fx/l;r.fy=m.fy/l}}
  if(m.c==='form'&&FORMS[m.f])r.form=m.f;
  if(m.c==='stance'&&STANCE[m.s]){if(m.s==='def')delete r.st;else r.st=m.s;r.at=0;r.path=null}
  if(m.c==='disband'){
   let back=r.men;for(const h of G.blds.filter(h=>h.k==='hut')){const v=Math.min(back,LV[h.lv].cap-h.res);if(v>0){h.res+=v;back-=v;G.bch.add(h.id)}if(!back)break}
   G.regs.splice(G.regs.indexOf(r),1);IDX.delete(r.id);say('🏠 Das Regiment kehrt nach Hause zurück.',p);
  }
  return;
 }
 /* Jagd-Minigame des Jägers (sim/jagdgang.js): Jagdgang starten, Zwischenstand melden, heimgehen oder erwischt, Ausrüstung kaufen */
 if(m.c==='jagd'){
  if(lock('jaeger'))return;const b=E(m.b);if(!b||b.k!=='jaeger')return;
  if(!can(G.st,KOECHER.cost)){say('🏹 Für einen Köcher fehlt Holz (5 🪵).',p);return}
  pay(KOECHER.cost);jagdStart(p,b);return;
 }
 if(m.c==='jz'){const g=G.jg&&G.jg[p];if(!g)return;jagdZug(p,m,E(g.b));return}
 if(m.c==='heim'||m.c==='biss'){if(G.jg&&G.jg[p]){if(m.z)jagdZug(p,m.z,E(G.jg[p].b));jagdEnde(p,m.c==='biss',m.d)}return}
 if(m.c==='ausr'){if(lock('jaeger'))return;ausrKauf(String(m.k));return}
 if(m.c==='trade'&&G.evs.trader>G.time){
  if(lock('handel'))return;
  const t=TRADES[m.i];if(!t)return;if(!can(G.st,t.give)){say('Nicht genug Waren.',p);return}
  const f=G.evs.tradeAt==='harbor'?1:.6;pay(t.give);qadd('trade');for(const g in t.get)G.st[g]+=Math.max(1,Math.round(t.get[g]*f));
 }
}
