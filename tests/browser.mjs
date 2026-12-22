/* Rauchtest im echten Browser: Solo mit dem Spielstand vom Ende der Episode 1, Menüs durchklicken, danach jede Szene starten. Keine Fehler.
   Aufruf: npm run test:browser
   SHOT=datei.png      Bild vom Rundgang      BILDER=ordner   je Szene ein Bild <ordner>/<szene>.png
   SZENE=theke         nur diese Szene (ohne Rundgang), z. B. für das Bild am Ende einer Session.
                       Mehrere mit Komma, „rundgang“ zählt mit – so lässt sich der Test auf mehrere Prozesse aufteilen */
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
const only=process.env.SZENE?.split(',');
if(!only||only.includes('rundgang')){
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
}
/* Szenen: jede startet, wird „bereit“, ohne Fehler */
const dir=process.env.BILDER;if(dir)mkdirSync(dir,{recursive:true});
const szenen=readdirSync(new URL('../public/szenen/',import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)).filter(n=>!only||only.includes(n));
for(const n of only||[])if(n!=='rundgang'&&!szenen.includes(n))errs.push(`Szene ${n} gibt es nicht`);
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
 /* Gebäude bleibt nach dem Bauen gewählt; ↩ Zurück führt in die Gebäude-Liste */
 if(sz==='weiterbauen'){const n=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js');return{n:[...C.BL.values()].filter(b=>b.k==='lager').length,mode:C.mode,menu:C.menu}});
  const baue=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js'),{placeErr}=await import('/client/view.js'),{placeGhost}=await import('/client/input.js'),l=[...C.BL.values()].find(b=>b.k==='lager');
   for(let r=2;r<30;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(!placeErr('lager',l.x+x,l.y+y)){C.gh={k:'lager',x:l.x+x,y:l.y+y};placeGhost();return}});
  const a=await n();for(let i=0;i<2;i++){await baue();await p.waitForTimeout(1200)}const b=await n();
  if(b.n!==a.n+2||b.mode!=='lager')errs.push('[weiterbauen] Gebäude bleibt nicht gewählt: '+JSON.stringify([a,b]));
  await p.locator('#btns button:has-text("Zurück")').click();const c=await n();if(c.mode||c.menu!=='build')errs.push('[weiterbauen] Zurück führt nicht zur Liste')}
 /* Baumenü: Tippen daneben und ✕ schließen ganz; nach dem Bauen (Tippen, Ziehen, Kreis) bleibt das Gebäude in der Hand */
 if(sz==='baumenue'){const z=()=>p.evaluate(async()=>{const {C}=await import('/client/common.js');return{offen:document.getElementById('panel').classList.contains('on'),mode:C.mode,sel:!!C.sel,spot:!!C.spot,x:document.getElementById('menuBtn').textContent}});
  const soll=async(was,o)=>{await p.waitForTimeout(350);const i=await z();for(const k in o)if(i[k]!==o[k])errs.push(`[baumenue] ${was}: ${JSON.stringify(i)}`)};
  const zu={offen:false,mode:null,sel:false,spot:false,x:'☰'},hof=p.locator('#btns button:has-text("Speicher")'),liste=async()=>{await p.locator('#menuBtn').click();await p.locator('#btns button:has-text("Gebäude")').click()};
  await p.touchscreen.tap(200,300);await soll('Tippen daneben schließt nicht',zu);
  await liste();await hof.tap();await soll('Gebäude wählen',{offen:true,mode:'lager',x:'✕'});
  if(dir)await p.screenshot({path:`${dir}/${sz}-leiste.png`});
  await p.touchscreen.tap(200,300);await soll('nach dem Bauen',{offen:true,mode:'lager',x:'✕'});
  await p.locator('#menuBtn').click();await soll('✕ schließt nicht alles',zu);
  await liste();const b=await p.evaluate(()=>{const e=[...document.querySelectorAll('#btns button')].find(e=>e.textContent.includes('Speicher'));e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{x:r.x,y:r.y}});await p.mouse.move(b.x+30,b.y+30);await p.mouse.down();await p.mouse.move(b.x+30,b.y-60,{steps:4});await p.mouse.move(150,300,{steps:4});await p.mouse.up();await soll('nach dem Ziehen',{offen:true,mode:'lager'});
  await p.locator('#btns button:has-text("Zurück")').click();await soll('Zurück',{offen:true,mode:null});await p.locator('#menuBtn').click();await soll('✕ in der Liste',zu);
  await liste();await p.locator('#btns button:has-text("Zurück")').click();await p.locator('#btns button:has-text("Weg")').first().click();await soll('Weg wählen',{offen:true,mode:'road',x:'✕'});
  if(dir)await p.screenshot({path:`${dir}/${sz}-weg.png`});
  await p.mouse.move(200,300);await p.mouse.down();await p.mouse.move(200,360,{steps:4});await p.mouse.up();await p.waitForTimeout(300);if(dir)await p.screenshot({path:`${dir}/${sz}-plan.png`});
  await p.locator('#menuBtn').click();await soll('✕ im Plan',zu)}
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
 await p.close();
}
await br.close();srv.close();
if(errs.length){console.error('❌ Rauchtest:\n'+errs.join('\n'));process.exit(1)}
console.log(`✅ Rauchtest${only?'':' + Rundgang'}: Szenen ${szenen.join(', ')}`);
