/* Rauchtest im echten Browser: Solo mit dem Spielstand vom Ende der Episode 1, Menüs durchklicken, danach jede Szene starten. Keine Fehler.
   Aufruf: npm run test:browser
   SHOT=datei.png      Bild vom Rundgang      BILDER=ordner   je Szene ein Bild <ordner>/<szene>.png
   SZENE=theke         nur diese Szene (ohne Rundgang), z. B. für das Bild am Ende einer Session. Mehrere mit Komma,
                       dazu die Teile „rundgang“ und „online“ (zwei Handys) – so laufen Teile gleichzeitig */
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'); /* vorinstalliert, sonst: npm i -D playwright */
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {serve} from './serve.mjs';
const save=JSON.parse(readFileSync(new URL('../saves/CCAA-2026-12-16.json',import.meta.url))).G;save.paused=0;
const srv=await serve(),br=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',...(process.env.TON?['--use-file-for-fake-audio-capture='+process.env.TON]:[])]}) /* WebGL2 auch ohne Grafikkarte */,errs=[];
const page=await br.newPage({viewport:{width:400,height:800},deviceScaleFactor:1,hasTouch:true});
page.on('pageerror',e=>errs.push('Seitenfehler: '+e.message));
page.on('console',m=>{if(m.type()==='error')errs.push('Konsole: '+m.text())});
await page.addInitScript(s=>{if(!sessionStorage.done){localStorage.ek_solo=s;localStorage.kd_name='Test';localStorage.ek_fly='0';sessionStorage.done=1}},JSON.stringify(save));
const only=process.env.SZENE?.split(',').filter(Boolean),teil=t=>!only||only.includes(t);
if(teil('rundgang')){
await page.goto(srv.url);
/* Prüfen und Klicken in einem Zug: das Menü baut sich mehrmals pro Sekunde neu, dazwischen verschwand der Knopf. Verdeckte Knöpfe gelten weiter als Fehler */
const click=async(sel,what)=>{let g='fehlt';for(let i=0;i<40;i++){
 g=await page.locator(sel).evaluateAll(l=>{const e=l[0];if(!e)return'fehlt';e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();if(!r.width||e.disabled)return'unsichtbar oder gesperrt';
  const o=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!o||!e.contains(o))return'verdeckt von '+(o?.closest('[id]')?.id||'?');o.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));(o.click?o:e).click();return''});
 if(!g){await page.waitForTimeout(350);return}await page.waitForTimeout(100)}errs.push(`nicht klickbar: ${what||sel} (${g})`)};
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
 /* Ticket: Foto + Ton; im Funkloch bleibt es auf dem Gerät und geht später raus. TON=datei.wav spricht, TICKET=datei.json speichert das Ergebnis */
 if(sz==='ticket'){let netz=false,t=null;await p.route('**/api/ticket/*',r=>{if(!netz)return r.fulfill({status:503});t=r.request().postDataJSON();return r.fulfill({json:{ok:true}})});
  p.removeAllListeners('console'); /* 503 ist hier Absicht */
  try{await p.locator('#ticket .tk0').tap();await p.waitForFunction(()=>document.querySelector('#ticket .tkt').textContent.startsWith('🔴')&&document.querySelector('#ticket img').src);
   await p.waitForTimeout(+(process.env.DAUER||1500));if(dir)await p.screenshot({path:`${dir}/${sz}-aufnahme.png`});
   await p.locator('#ticket input').fill('Knopf klemmt Q');await p.locator('#ticket .ja').tap();await p.waitForSelector('#ticket .tkm:has-text("später gesendet")');
   netz=true;await p.evaluate(()=>dispatchEvent(new Event('online')));for(let i=0;i<30&&!t;i++)await p.waitForTimeout(100);
   if(!t||t.text!=='Knopf klemmt Q'||!(t.ton?.b64.length>1000)||!(t.bild?.length>20000)||!/^lager/.test(t.kontext.gewaehlt)||t.kontext.rolle!=='bau')errs.push('[ticket] Inhalt falsch: '+JSON.stringify({...t,ton:t?.ton?.b64.length,bild:t?.bild?.length}));
   if(process.env.TICKET&&t)writeFileSync(process.env.TICKET,JSON.stringify(t));if(dir&&t)writeFileSync(`${dir}/ticket-foto.jpg`,Buffer.from(t.bild.split(',')[1],'base64'))}
  catch(e){errs.push('[ticket] '+e.message.split('\n')[0])}}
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
  await b.evaluate(async id=>{(await import('/client/brauhaus.js')).mitmachen(id)},id);await b.waitForSelector('#schicht',{timeout:6000});await b.waitForTimeout(1500);
  for(const p of [a,b]){const r=await p.evaluate(async()=>{const S=(await import('/client/common.js')).C.schicht.S;return[S.n,S.namen,S.pl[1].off??false]});if(JSON.stringify(r)!=='[2,["Köbes","Später"],false]')errs.push('[online] Besetzung falsch: '+JSON.stringify(r))}
 }catch(e){errs.push('[online] '+e.message.split('\n')[0]);if(dir)for(const[i,p]of seiten.entries())await p?.screenshot({path:`${dir}/online-${i}.png`})}
}
await br.close();srv.close();
if(errs.length){console.error('❌ Rauchtest:\n'+errs.join('\n'));process.exit(1)}
console.log(`✅ Rauchtest${teil('rundgang')?' + Rundgang':''}${teil('online')?' + online':''}: Szenen ${szenen.join(', ')}`);
