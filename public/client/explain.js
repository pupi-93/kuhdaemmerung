/* Ewig Kölle – Client: Texte: Vorschläge je Rolle und Erklärungen beim Gedrückthalten. */
import {AUE,BACH,BRIDGE,PAVE,BUILD,DIKE,FEST,GATE,GNAME,GRASS,ICON,LK,LV,NEEDN,PAINT,ROAD,ROLES,WALL,WATER,costStr,id,inb} from '../sim.js';
import {C,buildingAt,myRole,pct,toWorld} from './common.js';
import {clamp,regAt} from './input.js';
import {raidIn} from './reise.js';
import {scr2iso} from './view.js';
/* ---------- Vorschläge je Rolle (nächste sinnvolle Tätigkeit) ---------- */
export function suggest(){
 if(!C.S)return'';
 const role=myRole()||'bau',st=C.S.st,bl=[...C.BL.values()],has=k=>bl.some(b=>b.k===k),cnt=k=>bl.filter(b=>b.k===k).length,food=st.fish+st.bread;
 const huts=bl.filter(b=>b.k==='hut'),freeZone=C.ZN.some((z,c)=>z&&!C.TB[c]);
 const tips={
  bau:[
   [C.S.dem===1||!freeZone&&C.S.dem,'Wohnbedarf! Weise neue 🏠 Wohnzone an einem Weg aus.'],
   [huts.length>3&&C.S.val.health<.6,'Viele Häuser ohne Wasser: Der 🔥 Priester baut 💧 Brunnen.'],
   [huts.length>3&&C.S.val.safety<.6,'Häuser fühlen sich unsicher: Der ⚔️ Feldherr baut 🛡️ Wachposten.'],
   [C.S.pop>60&&!has('market'),'Ein ⚖️ Marktplatz versorgt Häuser in weitem Umkreis. Den baut der ⚖️ Händler.'],
   [!C.S.ms.harbor&&C.S.pop>80,'Meilenstein: Der ⚖️ Händler baut den ⚓ Rheinhafen am Rheinarm hinter der Insel.'],
   [!C.S.ms.wall&&C.S.pop>120,`Meilenstein: Der ⚔️ Feldherr zieht den Holz-Erd-Wall um das Oppidum (${C.S.wall}/40).`],
   [C.S.evs.flood,'Hochwasser! Dämme ⛰️ auf der Aue schützen beim nächsten Mal.'],
   [true,'Baue Wege 🛣️ und Wohnzonen 🏠 – die Ubier ziehen von selbst ein.']],
  handel:[
   [food<C.S.pop*.3+5,'Nahrung wird knapp: Der 📐 Baumeister soll 🐟 Fischer oder ein 🌾 Gehöft mit 🍞 Backhaus bauen.'],
   [C.S.evs.trader,'🍷 Ein Händler ist da! Tausche jetzt Waren.'],
   [st.grain>20&&!has('bakery'),'Getreide liegt im Speicher: Ein 🍞 Backhaus (📐 Baumeister) macht Brot daraus.'],
   [st.stone<15,'Stein fehlt: Ein ⛏️ Steinbruch (📐 Baumeister) im Südwesten liefert Tuff.'],
   [!has('potter')&&C.S.pop>60,'Große Langhäuser brauchen 🏺 Keramik: Lehmgrube und Töpferei baut der 📐 Baumeister.'],
   [C.S.force-C.S.jobs>8,`${C.S.force-C.S.jobs} Arbeitslose: Neue Betriebe schaffen Arbeit.`],
   [C.S.jobs>C.S.force,'Zu wenige Arbeiter: Mehr Wohnzonen bringen Einwohner.'],
   [C.S.pop>30&&C.W&&!C.W.zuege.some(z=>z.art==='handel'),'Deine Karren stehen still: Auf der 🧭 Weltkarte tauschen die Nachbarorte Waren.'],
   [true,'Halte die Warenketten am Laufen: Getreide → Brot, Lehm → Keramik.']],
  feld:[
   [C.S.evs.raid,'⚔️ Germanen greifen an! Wähle ein Regiment und greif sie von der Seite an.'],
   [raidIn(),`Germanen ziehen heran, noch ${raidIn()}! Stell deine Regimenter an die Furt.`],
   [!has('watch'),'Baue einen 🛡️ Wachposten – dort stellst du Regimenter auf.'],
   [has('watch')&&!C.S.regs.size&&C.S.pop>=32,'Stelle am Wachposten ein Regiment auf, bevor die Sugambrer kommen.'],
   [!C.S.ms.wall,`Ein Holz-Erd-Wall hält Angreifer auf (${C.S.wall}/40 Felder).`],
   [C.W&&!C.W.zuege.some(z=>z.art==='angriff'||z.art==='pluendern')&&LK.some(k=>!C.W.ziel[k]),'Auf der 🧭 Weltkarte kannst du die Lager der Germanen angreifen, bevor sie kommen.'],
   [true,'Tipp: Keil-Formation stürmt stark, die Linie hält besser stand. Flanken treffen doppelt.']],
  priester:[
   [!C.S.ms.altar&&st.roman<20,`Für die Ara Ubiorum fehlen 🍷 römische Waren (${st.roman}/20). Handle mit Römern.`],
   [!C.S.ms.altar&&st.roman>=20,'Die römischen Waren reichen: Errichte die 🔥 Ara Ubiorum!'],
   [!has('potter'),'Keramik ist das beste Tauschgut für römische Waren: Der 📐 Baumeister baut die Töpferei.'],
   [C.S.evs.trader,'🍷 Der Händler ist da: Tausche Keramik gegen römische Waren.'],
   [true,'Sieh unter 🏛️ Ziele nach, welche Meilensteine noch fehlen.']],
  koebes:[
   [!has('tavern')&&!has('brauhaus'),'Köbes: „Ohne Schänke kein Bier. Bau ens en 🍺 Schänke mitten int Veedel!“'],
   [C.S.hunger,'Köbes: „Ohne Brot kein Bier. Ihr braucht eets ens Fisch und Brot.“'],
   [!has('farm')&&st.grain<4,'Köbes: „Kein Getreide, kein Bier. Baumeister, dat 🌾 Gehöft muss her!“'],
   [st.beer>=FEST.cost.beer&&!C.S.evs.fest&&!C.S.evs.festCool&&C.S.val.happy<.85,`Köbes: „Zeit für en Rund!“ Tippe 🍺 Runde (${FEST.cost.beer} Bier, ${FEST.dur} s lang zufriedener).`],
   [!has('brauhaus')&&huts.length>8,'Köbes: „Mir bruche en 🍻 Brauhaus!“ Es füllt das Bierlager, und nur dort gibt es die Schicht für 1–4 Spieler.'],
   [C.S.val.happy<.5,`😊 Zufriedenheit nur ${pct(C.S.val.happy)}: Brunnen, Wachposten und Schänken in die Wohnviertel.`],
   [C.S.val.joy<.6&&huts.length>4,'Köbes: „Die Hälfte vum Veedel sitzt drüsch. Noch en Schänke, wo nix los es!“ (Ansicht: 🍺 Geselligkeit)'],
   [st.beer<5&&(has('tavern')||has('brauhaus')),'Köbes: „Dat Fass es leer! Mehr 🌾 Getreide für die Schänke.“'],
   [true,'Köbes: „Allet jot. Zufriedene Ubier ziehen gern her und bauen größere Häuser.“']],
  jaeger:[
   [!has('jaeger'),'Bau eine 🏹 Jägerhütte direkt am Waldrand. Tief im Wald lebt mehr Wild.'],
   [has('jaeger')&&C.S.hunger,'Hunger in der Stadt! Schnell auf die Pirsch: 🏹 Jagd.'],
   [st.fell>=2&&!has('schneider'),'Du hast Felle: Eine 🧵 Schneiderei macht Kleidung daraus.'],
   [has('jaeger'),'🏹 Jagd öffnen: links laufen, rechts den Bogen nach hinten ziehen und golden loslassen = Volltreffer. Felle kaufen Ausrüstung.'],
   [true,'Der Wald ist nicht unendlich: Wild wächst nur langsam nach.']]
 };
 const t=tips[role].find(([c])=>c);return`${ROLES[role].i} ${t[1]}`;
}

/* ---------- Gedrückt halten = Erklärung ---------- */
export const GTIP={wood:'🪵 Holz – vom Holzfäller am Wald. Für fast alle Gebäude, Wege und Wälle.',clay:'🧱 Lehm – aus der Lehmgrube. Für Töpferei und Schänke.',
 stone:'🪨 Tuffstein – aus dem Steinbruch. Für Brunnen, Backhaus, Hafen und den Altar.',grain:'🌾 Getreide – vom Gehöft. Wird zu Brot und Bier. Im Winter wächst nichts.',
 fish:'🐟 Fisch – vom Fischer am Rhein. Nahrung, auch für Regimenter.',bread:'🍞 Brot – aus dem Backhaus. Die beste Nahrung.',
 pottery:'🏺 Keramik – aus der Töpferei. Große Langhäuser brauchen sie; tauscht man beim Händler gegen römische Waren.',
 roman:'🍷 Römische Waren – nur vom römischen Händler. Für die Ara Ubiorum.',beer:'🍺 Bier (Cervesia) – aus der Schänke. Sorgt für Geselligkeit, für eine Runde braucht man 12.',
 wine:'🍇 Wein – kommt per Schiff ins Weinkontor am Rheinufer (baut der ⚖️ Händler), Reben pflanzt man nicht. Für Domus, Insula und das Kapitol.',
 oil:'🫒 Olivenöl – kommt per Schiff ins Ölkontor am Rheinufer (baut der ⚖️ Händler), Olivenbäume braucht man nicht. Für Domus, Insula und das Kapitol.'};
export const BARTIP='Obere Zeile: Jahr und Jahreszeit · 😊 Zufriedenheit · 🍞 💧 🛡️ 🍺 = wie viele Häuser mit Nahrung, Wasser, Sicherheit und Geselligkeit versorgt sind · 💼 Arbeiter/Arbeitsplätze · 🏠 ob Leute zuziehen.';
export const TERN={[GRASS]:'🌿 Wiese – hier kann man alles bauen.',[AUE]:'🌱 Rheinaue – fruchtbar: Gehöfte bringen hier +50 %. Bei Hochwasser überflutet.',
 [WATER]:'🌊 Rhein – Fischer und Hafen müssen direkt ans Ufer.',[BACH]:'💧 Bach (Duffesbach) – ein Weg darüber wird zur Brücke.',
 [PAVE]:'🧱 Pflasterstraße – Träger laufen fast doppelt so schnell, Karren fahren nur hier. Liegt sie auf Cardo, Decumanus oder dem Raster, sind Häuser daneben zufriedener.', [ROAD]:'🛣️ Weg – Häuser wachsen nur an Wegen, Träger laufen hier schneller.',[BRIDGE]:'🌉 Brücke',[WALL]:'🪵 Holz-Erd-Wall – hält Germanen auf.',
 [GATE]:'🚪 Tor im Wall – eure Leute kommen durch, Feinde nicht.',[DIKE]:'⛰️ Damm – hält das Hochwasser ab.',2:'🌲 Wald – Holzfäller brauchen ihn in der Nähe.',
 3:'🟤 Lehmboden – für die Lehmgrube.',4:'🪨 Tuffstein – für den Steinbruch.',7:'🪨 Furt – flache Stelle im Bach.'};
export function buildTip(k){const d=BUILD[k]||PAINT[k];if(!d)return'';
 const l=[`<b>${d.i} ${d.n}</b>`,d.d||''];
 if(d.out)l.push(`Erzeugt ${d.inp?Object.entries(d.inp).map(([g,n])=>n+' '+ICON[g]).join(' + ')+' → ':''}${d.amt} ${ICON[d.out]} ${GNAME[d.out]} alle ${d.t} s`);
 if(d.jobs)l.push(`👷 ${d.jobs} Arbeiter`);if(d.r)l.push(`Wirkt im Umkreis von ${d.r} Feldern`);
 if(d.cost&&Object.keys(d.cost).length)l.push('Kostet '+costStr(d.cost));
 return l.filter(Boolean).join('<br>')}
export function explainAt(px,py){
 if(!C.S||!C.R)return'';const [ix,iy]=scr2iso(px,py),[fx,fy]=toWorld(ix,iy),x=Math.floor(fx),y=Math.floor(fy);if(!inb(x,y))return'';
 const r=regAt(ix,iy);if(r)return r.side===1?'⚔️ <b>Germanen</b> – greifen die Siedlung an. Schickt Regimenter hin oder schützt euch mit Wall und Wachposten.':`🛡️ <b>Regiment</b> – ${r.men} Mann, Moral ${Math.round(r.morale)} %. Antippen, dann Ziel antippen oder vom Regiment wegziehen.`;
 const b=C.TB[id(x,y)]?C.BL.get(C.TB[id(x,y)]):buildingAt([...C.BL.values()],ix,iy);
 if(b&&b.k==='hut'){const L=LV[b.lv]||LV[0],nx=LV[b.lv+1];
  return`<b>🛖 ${L.n}</b> – ${b.res}/${L.cap} Bewohner<br>Braucht: ${L.need.map(n=>NEEDN[n]).join(', ')}`+(nx?`<br>Aufstieg zum ${nx.n} mit: ${nx.need.map(n=>NEEDN[n]).join(', ')}`:'')}
 if(b)return buildTip(b.k)+(BUILD[b.k].jobs?`<br>Jetzt: ${b.wk||0}/${BUILD[b.k].jobs} Arbeiter`:'');
 if(C.ZN[id(x,y)]&&C.TT[id(x,y)]!==ROAD)return'🏠 <b>Wohnzone</b> – hier entstehen Häuser, sobald ein Weg angrenzt und Nahrung da ist.';
 return TERN[C.TT[id(x,y)]]||''}
export const tipEl=document.createElement('div');tipEl.id='tip';document.body.appendChild(tipEl);
C.tipT=0;C.tipP=null;C.tipShown=false;
export function showTip(html,x,y){tipEl.innerHTML=html;tipEl.style.display='block';C.tipShown=true;
 const r=tipEl.getBoundingClientRect();tipEl.style.left=clamp(x-r.width/2,6,innerWidth-r.width-6)+'px';
 tipEl.style.top=(y-r.height-60>6?y-r.height-60:Math.min(innerHeight-r.height-6,y+50))+'px';try{navigator.vibrate&&navigator.vibrate(15)}catch{}}
addEventListener('pointerdown',e=>{tipEl.style.display='none';C.tipShown=false;clearTimeout(C.tipT);
 const el=e.target.closest&&e.target.closest('[data-tip]');if(!el)return;C.tipP=[e.clientX,e.clientY];
 C.tipT=setTimeout(()=>{if(C.dnd&&C.dnd.on)return;C.dnd=null;showTip(el.dataset.tip,C.tipP[0],C.tipP[1])},450)},true);
addEventListener('pointermove',e=>{if(C.tipP&&Math.hypot(e.clientX-C.tipP[0],e.clientY-C.tipP[1])>10){clearTimeout(C.tipT);C.tipP=null}},true);
addEventListener('pointerup',()=>{clearTimeout(C.tipT);C.tipP=null},true);
/* nach einer Erklärung löst das Loslassen nichts aus */
addEventListener('click',e=>{if(C.tipShown){e.stopPropagation();e.preventDefault()}},true);
addEventListener('contextmenu',e=>e.preventDefault());
