/* Rauchtest im echten Browser: Solo mit dem Spielstand vom Ende der Episode 1, Menüs durchklicken, danach jede Szene starten. Keine Fehler.
   Aufruf: npm run test:browser
   SHOT=datei.png      Bild vom Rundgang      BILDER=ordner   je Szene ein Bild <ordner>/<szene>.png
   SZENE=theke         nur diese Szene (ohne Rundgang), z. B. für das Bild am Ende einer Session. Mehrere mit Komma,
                       dazu die Teile „rundgang“ und „online“ (zwei Handys) – so laufen Teile gleichzeitig */
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'); /* vorinstalliert, sonst: npm i -D playwright */
import {readFileSync,readdirSync,mkdirSync} from 'node:fs';
import {serve} from './serve.mjs';
const save=JSON.parse(readFileSync(new URL('../saves/CCAA-2026-12-16.json',import.meta.url))).G;save.paused=0;
const srv=await serve(),br=await chromium.launch({args:['--enable-unsafe-swiftshader']}) /* WebGL2 auch ohne Grafikkarte */,errs=[];
const page=await br.newPage({viewport:{width:400,height:800},deviceScaleFactor:1,hasTouch:true});
page.on('pageerror',e=>errs.push('Seitenfehler: '+e.message));
page.on('console',m=>{if(m.type()==='error')errs.push('Konsole: '+m.text())});
await page.addInitScript(s=>{if(!sessionStorage.done){localStorage.ek_solo=s;localStorage.kd_name='Test';localStorage.ek_fly='0';sessionStorage.done=1}},JSON.stringify(save));
const only=process.env.SZENE?.split(',').filter(Boolean),teil=t=>!only||only.includes(t);
if(teil('rundgang')){
await page.goto(srv.url);
const click=async(sel,what)=>{try{await page.locator(sel).first().click({timeout:4000});await page.waitForTimeout(350)}catch(e){errs.push(`nicht klickbar: ${what||sel}`)}};
const btn=t=>`#btns button:has-text("${t}")`;
await click('#cont','Allein weiterspielen');
await page.waitForTimeout(1500);
await click('#menuBtn','Menü');
const steps=[['Gebäude'],['Zurück'],['Militär'],['Zurück'],['#cityBtn'],['Ziele'],['#closeTree'],['#cityBtn'],['#cityBtn'],['Ansicht'],['#cityBtn']];
for(const [t] of steps)await click(t.startsWith('#')?t:btn(t),t);
await click('#roles .rq','Rollenleiste');await click('#closeTree','Rollen zu');
await page.mouse.click(200,300);await page.waitForTimeout(300);
/* Rolle Köbes → Theke auf und zu; Vogelflug an und aus; Grafikmenü; Tasten */
await click('#roles .rq','Rollenleiste');await click('button[data-r=koebes]','Rolle Köbes');
await click('#menuBtn','Menü');await click(btn('Theke'),'Theke');await click('#theke .tk-x','Theke zu');
await click('#roles .rq','Rollenleiste');await click('button[data-m=fly]','Vogelflug an');await page.waitForTimeout(500);
await click('#roles .rq','Rollenleiste');await click('button[data-m=fly]','Vogelflug aus');
await click('#roles .rq','Rollenleiste');await click('button[data-m=gfx]','Grafikmenü');await click('#gfxX','Grafikmenü zu');
for(const k of ['KeyQ','Escape','KeyP','KeyP'])await page.keyboard.press(k);
await click('#roles .rq','Rollenleiste');await click('button[data-r=bau]','Rolle Baumeister');
const n=await page.locator('#menuBtn').count();if(!n)errs.push('kein Menü-Knopf');
const pop=await page.locator('#top').innerText();if(!/\d+/.test(pop))errs.push('keine Einwohnerzahl oben');
if(!await page.evaluate(async()=>!!(await import('/client/common.js')).C.gl))errs.push('WebGL-Boden nicht aktiv');
if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
/* Solo speichert Köln und die Welt drumherum; nach dem Neuladen geht beides weiter */
const zeit=()=>page.evaluate(async()=>{const n=(await import('/client/common.js')).C.net;n.save();return[n.W.time,n.G.time,localStorage.ek_solo.length>1000]});
const z0=await zeit();await page.reload();await click('#cont','Weiterspielen nach Neuladen');const z1=await zeit();
if(!(z0[0]>1&&z1[0]>=z0[0]&&z1[1]>=z0[1]&&z1[2]))errs.push('Solo-Stand nach Neuladen falsch: '+JSON.stringify([z0,z1]));
}
/* Szenen: jede startet, wird „bereit“, ohne Fehler */
const dir=process.env.BILDER;if(dir)mkdirSync(dir,{recursive:true});
const szenen=readdirSync(new URL('../public/szenen/',import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)).filter(teil);
for(const n of only||[])if(!szenen.includes(n)&&!['rundgang','online'].includes(n))errs.push(`Szene ${n} gibt es nicht`);
for(const sz of szenen){
 const p=await br.newPage({viewport:{width:400,height:800},deviceScaleFactor:dir||only?2:1,hasTouch:true});
 p.on('pageerror',e=>errs.push(`[${sz}] Seitenfehler: `+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(`[${sz}] Konsole: `+m.text())});
 p.setDefaultTimeout(10000);
 await p.goto(`${srv.url}/?szene=${sz}`);
 try{await p.waitForSelector('body[data-szene=bereit]',{timeout:10000})}catch{errs.push(`[${sz}] wird nicht bereit`)}
 await p.waitForTimeout(800);
 if(dir)await p.screenshot({path:`${dir}/${sz}.png`});
 /* einmal antippen öffnet den Bau-Kreis und er bleibt offen (Android klickt nach dem Loslassen auf das, was dann unter dem Finger liegt) */
 if(sz==='hier-bauen'){const rd=()=>p.locator('#rad .rd').count();
  await p.locator('#rad .cx').tap();await p.waitForTimeout(400);if(await rd())errs.push('[hier-bauen] ✕ schließt den Kreis nicht');
  await p.touchscreen.tap(200,400);await p.waitForTimeout(400);if(!await rd())errs.push('[hier-bauen] Antippen: Kreis bleibt nicht offen')}
 /* Gebäude bleibt nach dem Bauen gewählt; ✓ Fertig führt in die Gebäude-Liste */
 if(sz==='weiterbauen'){const n=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js');return{n:[...C.BL.values()].filter(b=>b.k==='lager').length,mode:C.mode,menu:C.menu}});
  const baue=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js'),{placeErr}=await import('/client/view.js'),{placeGhost}=await import('/client/input.js'),l=[...C.BL.values()].find(b=>b.k==='lager');
   for(let r=2;r<30;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(!placeErr('lager',l.x+x,l.y+y)){C.gh={k:'lager',x:l.x+x,y:l.y+y};placeGhost();return}});
  const a=await n();for(let i=0;i<2;i++){await baue();await p.waitForTimeout(1200)}const b=await n();
  if(b.n!==a.n+2||b.mode!=='lager')errs.push('[weiterbauen] Gebäude bleibt nicht gewählt: '+JSON.stringify([a,b]));
  await p.locator('#btns button:has-text("Fertig")').click();const c=await n();if(c.mode||c.menu!=='build')errs.push('[weiterbauen] Fertig führt nicht zur Liste')}
 /* Weltkarte: Knopf in der Stadt, Ort antippen, Blatt schließen, zurück; Tasten K und Esc; die Stadt läuft weiter */
 if(sz==='weltkarte'){const z=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js');return{o:C.wOpen,s:C.wSel,t:C.net.G.time,i:document.querySelector('#welt .w-info').innerText}});
  const tipp=async k=>{const [x,y]=await p.evaluate(async k=>{const {ORTE}=await import('/sim.js'),W=await import('/client/weltkarte.js');return W.platz(ORTE[k].x,ORTE[k].y)},k);await p.touchscreen.tap(x,y);await p.waitForTimeout(250)};
  const a=await z();if(!a.o||a.s!=='l_sieg'||!/Germanenlager/.test(a.i))errs.push('[weltkarte] Szene zeigt das Lager nicht: '+JSON.stringify(a));
  await p.locator('#wStadt').tap();if((await z()).o)errs.push('[weltkarte] 🏛️ führt nicht zurück');
  if(dir)await p.screenshot({path:`${dir}/${sz}-stadt.png`});
  await p.locator('#weltBtn').tap();await p.waitForTimeout(250);await p.locator('#wMitte').tap();await tipp('neuss');const b=await z();if(b.s!=='neuss'||!/Novaesium/.test(b.i))errs.push('[weltkarte] Neuss antippen: '+JSON.stringify(b));
  await p.locator('#welt .w-x').tap();if((await z()).s)errs.push('[weltkarte] ✕ schließt das Blatt nicht');
  await tipp('koeln');await p.locator('#welt .w-go').tap();const c=await z();if(c.o||!(c.t>a.t))errs.push('[weltkarte] „In die Stadt“ oder Zeit falsch: '+JSON.stringify([a.t,c]));
  await p.keyboard.press('KeyK');if(!(await z()).o)errs.push('[weltkarte] Taste K öffnet nicht');await p.keyboard.press('Escape');if((await z()).o)errs.push('[weltkarte] Esc schließt nicht')}
 /* Handel mit dem Finger: zwei Karren schicken, in der Liste umkehren lassen, Rolle wechseln, Späher schicken */
 if(sz==='handel'){const z=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js'),w=C.net.W;return{n:w.zuege.length,l:w.zuege.at(-1),st:w.staedte.koeln.st.grain,ber:w.ber.length,i:document.querySelector('#welt .w-info').innerText}});
  const k=async s=>{await p.locator('#welt .w-info '+s).first().tap();await p.waitForTimeout(250)},a=await z();
  if(!/2/.test(await p.locator('#wListe').getAttribute('data-n')))errs.push('[handel] keine Zahl für neue Berichte');
  await k('[data-a="n:1"]');await k('[data-a="tausch:0"]');const b=await z();
  if(b.n!==a.n+1||b.l.last.n!==2||b.l.nach!=='andernach'||b.l.last.g.grain!==40)errs.push('[handel] Karren fahren nicht los: '+JSON.stringify(b));
  await p.locator('#wListe').tap();await p.waitForTimeout(250);if(await p.locator('#wListe').getAttribute('data-n'))errs.push('[handel] Berichte bleiben ungelesen');
  await k(`[data-a="kehr:${b.l.id}"]`);const c=await p.evaluate(async i=>{const w=(await import('/client/common.js')).C.net.W;return w.zuege.some(z=>z.id===i&&!z.heim)},b.l.id);if(c)errs.push('[handel] Umkehren wirkt nicht');
  await p.evaluate(async()=>{const w=(await import('/client/common.js')).C.net.W;w.zuege=w.zuege.filter(z=>z.art!=='spaeh');w._neu=1;(await import('/client/weltkarte.js')).waehle('l_sieg')});await k('[data-a="rolle:feld"]');await k('[data-a="spaeh"]');const d=await z();
  if(d.l.art!=='spaeh'||d.l.nach!=='l_sieg')errs.push('[handel] Späher bricht nicht auf: '+JSON.stringify(d))}
 /* Lager: Überfall ist angekündigt, Regimenter wählen und losschicken, in der Stadt fehlen sie */
 if(sz==='lager'){const z=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js'),w=C.net.W;return{n:w.staedte.koeln.regs.filter(r=>r.side===0).length,l:w.zuege.filter(z=>z.art==='angriff'&&!z.heim).at(-1),raid:w.zuege.some(z=>z.art==='raid'),i:document.querySelector('#welt .w-info').innerText,t:document.getElementById('app').innerText}});
  const k=async s=>{await p.locator('#welt .w-info '+s).first().tap();await p.waitForTimeout(250)},a=await z();
  if(!a.raid||!/Germanen in \d:\d\d/.test(a.t))errs.push('[lager] Überfall nicht angekündigt');if(!/Aussicht/.test(a.i))errs.push('[lager] keine Aussicht: '+a.i);
  await k('[data-a="f:0"]');await k('[data-a="f:0"]');await k('[data-a="f:1"]');await k('[data-a="f:1"]'); /* alle, keins, zwei */ await k('[data-a="angriff"]');const b=await z();
  if(!b.l||b.l.last.regs.length!==2||b.n!==a.n-2)errs.push('[lager] Heer zieht nicht los: '+JSON.stringify([a.n,b.n,b.l]));
  await p.locator('#wListe').tap();await k(`[data-a="kehr:${b.l&&b.l.id}"]`);await p.waitForTimeout(1500);const c=await z();if(c.n!==a.n)errs.push('[lager] Heer kommt nach dem Umkehren nicht zurück: '+[a.n,c.n])}
 /* Menüsteuerung: nur ☰ = kein Kreis; nur Karte = kein ☰, dafür „Mehr“ im Kreis */
 if(sz==='steuerung'){const rd=()=>p.locator('#rad .rd').count(),um=async k=>{await p.locator(`[data-steuer=${k}]`).click();await p.locator('#gfxX').click();await p.waitForTimeout(300);await p.touchscreen.tap(190,185);await p.waitForTimeout(400)};
  await um('menu');if(await rd())errs.push('[steuerung] ☰: Kreis geht trotzdem auf');if(!await p.locator('#menuBtn').isVisible())errs.push('[steuerung] ☰ fehlt');
  await p.evaluate(async()=>{const {C}=await import('/client/common.js');C.sel={t:'b',id:[...C.BL.values()].find(b=>b.k==='lager').id};C.lastUI=''});await p.waitForTimeout(400);
  if(await rd()||!await p.locator('#btns button:has-text("Abreißen")').isVisible())errs.push('[steuerung] ☰: Gebäude-Aktionen nicht unten');
  if(dir)await p.screenshot({path:`${dir}/${sz}-menu.png`});
  await p.locator('#btns button:has-text("Abwählen")').click();await p.evaluate(()=>document.getElementById('gfxBtn').click());
  await um('pin');if(await p.locator('#menuBtn').isVisible())errs.push('[steuerung] Karte: ☰ noch da');if(!await rd())errs.push('[steuerung] Karte: kein Kreis');
  if(dir)await p.screenshot({path:`${dir}/${sz}-karte.png`});
  await p.locator('#rad .rd:has-text("Mehr")').tap();await p.waitForTimeout(300);if(!await p.locator('#btns button:has-text("Gebäude")').isVisible())errs.push('[steuerung] Mehr öffnet das Menü nicht')}
 /* laufende Schicht: Baumeister steigt am Brauhaus ein und spielt mit */
 if(sz==='mitmachen'){const rein=async()=>{await p.locator('#rad button:has-text("Mitmachen")').click({timeout:4000});await p.waitForSelector('#schicht .sc-wer span[data-i="1"]',{timeout:4000});await p.waitForTimeout(1200)};
  try{await rein();if(dir)await p.screenshot({path:`${dir}/${sz}-drin.png`});
   if(await p.evaluate(async()=>{const S=(await import('/client/common.js')).C.schicht.S;return S.n!==2||S.t<30||S.pl[1].off}))errs.push('[mitmachen] nicht richtig in der Schicht');
   p.once('dialog',d=>d.accept());await p.locator('#schicht .sc-x').click();await rein()}
  catch(e){errs.push('[mitmachen] Einstieg klappt nicht: '+e.message.split('\n')[0])}}
 await p.close();
}
/* Zwei Handys online (Raum nachgestellt): der Köbes spielt schon allein, der andere kommt später dazu */
if(teil('online')){
 const SIM=await import('../public/sim.js'),G=SIM.unpack(structuredClone(save)),{stelleBrauhaus}=await import('../public/szenen/schicht.js');G.paused=0;
 G.roles=['koebes','bau'];stelleBrauhaus(G);const id=G.blds.find(b=>b.k==='brauhaus').id,ws=[],seiten=[];
 const an=(o,ohne)=>ws.forEach((w,i)=>i!==ohne&&w.send(JSON.stringify(o)));
 /* waitForFunction wartet nicht auf async-Funktionen, darum selbst abfragen */
 const bis=async(p,fn,arg)=>{for(let i=0;i<40;i++){if(await p.evaluate(fn,arg))return;await p.waitForTimeout(200)}throw Error('dauert zu lange: '+fn)};
 const handy=async seat=>{const c=await br.newContext({viewport:{width:400,height:800},hasTouch:true}),p=await c.newPage();seiten[seat]=p;
  p.on('pageerror',e=>errs.push(`[online ${seat}] Seitenfehler: `+e.message));
  await p.addInitScript(()=>{localStorage.ek_schicht_tut='1';localStorage.kd_name='Test';localStorage.ek_fly='0'});
  await p.routeWebSocket(/\/ws\//,w=>{ws[seat]=w;w.onMessage(d=>{if(d==='p'){w.send('q');return}const m=JSON.parse(d);
    if(m.t==='kn')ws.forEach((x,i)=>{if(i!==seat&&(!m.to||m.to.includes(i)))x.send(JSON.stringify({t:'kn',s:seat,d:m.d}))});
    if(m.t==='cmd')SIM.command(G,seat,m,[true,true])});
   w.send(JSON.stringify({t:'hello',seat}));an({t:'lobby',seats:['Köbes','Später'].map((name,i)=>({name,on:!!ws[i]})),started:true});w.send(JSON.stringify(SIM.snapshot(G,true)))});
  await p.goto(srv.url);await p.evaluate(async()=>{const{C}=await import('/client/common.js'),{Online}=await import('/client/net.js'),{hideOv}=await import('/client/screens.js');C.introShown=true;hideOv();C.net=new Online('TESTX')});
  await bis(p,async()=>!!(await import('/client/common.js')).C.S);return p};
 try{
  const a=await handy(0);await a.evaluate(async id=>{(await import('/client/brauhaus.js')).schichtStart(id)},id);await a.waitForSelector('#schicht',{timeout:6000});await a.waitForTimeout(1000);
  const b=await handy(1);await bis(b,async id=>!!(await import('/client/brauhaus.js')).offen(id),id);
  /* Weltkarte: nur der zweite sieht sie, Neues vom Server kommt dort trotzdem an */
  await b.evaluate(async()=>(await import('/client/weltkarte.js')).openWelt('koeln'));an({...SIM.snapshot(G,true),pop:777});
  await bis(b,()=>/777 Einwohner/.test(document.querySelector('#welt .w-info').innerText));
  /* ein Zug läuft auf dem Handy von selbst weiter, ohne neue Nachrichten */
  {const w=SIM.newWelt(G);G.roles=['handel','bau'];SIM.weltBefehl(w,0,{c:'handel',o:'bonn',i:0,n:1});an(SIM.weltSnap(w));G.roles=['koebes','bau'];
   const wz=()=>b.evaluate(async()=>[(await import('/client/reise.js')).weltZeit(),(await import('/client/common.js')).C.W.zuege.length]);await b.waitForTimeout(300);const [t0,n]=await wz();await b.waitForTimeout(1000);const [t1]=await wz();
   if(n!==1||t1-t0<.8||t1-t0>2.5)errs.push('[online] Zug steht: '+[n,t0,t1])}
  if(await a.evaluate(async()=>(await import('/client/common.js')).C.wOpen))errs.push('[online] Weltkarte öffnet sich auch beim Mitspieler');
  await b.locator('#wStadt').tap();
  await b.evaluate(async id=>{(await import('/client/brauhaus.js')).mitmachen(id)},id);await b.waitForSelector('#schicht',{timeout:6000});await b.waitForTimeout(1500);
  for(const p of [a,b]){const r=await p.evaluate(async()=>{const S=(await import('/client/common.js')).C.schicht.S;return[S.n,S.namen,S.pl[1].off??false]});if(JSON.stringify(r)!=='[2,["Köbes","Später"],false]')errs.push('[online] Besetzung falsch: '+JSON.stringify(r))}
 }catch(e){errs.push('[online] '+e.message.split('\n')[0]);if(dir)for(const[i,p]of seiten.entries())await p?.screenshot({path:`${dir}/online-${i}.png`})}
}
await br.close();srv.close();
if(errs.length){console.error('❌ Rauchtest:\n'+errs.join('\n'));process.exit(1)}
console.log(`✅ Rauchtest${teil('rundgang')?' + Rundgang':''}${teil('online')?' + online':''}: Szenen ${szenen.join(', ')}`);
