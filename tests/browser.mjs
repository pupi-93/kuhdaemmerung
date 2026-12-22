/* Rauchtest im echten Browser: Solo mit dem Spielstand vom Ende der Episode 1, Menüs durchklicken, danach jede Szene starten. Keine Fehler.
   Aufruf: npm run test:browser
   SHOT=datei.png      Bild vom Rundgang      BILDER=ordner   je Szene ein Bild <ordner>/<szene>.png
   SZENE=theke         nur diese Szene (ohne Rundgang), z. B. für das Bild am Ende einer Session */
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
const only=process.env.SZENE;
if(!only){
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
const szenen=readdirSync(new URL('../public/szenen/',import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)).filter(n=>!only||n===only);
if(only&&!szenen.length)errs.push(`Szene ${only} gibt es nicht`);
for(const sz of szenen){
 const p=await br.newPage({viewport:{width:400,height:800},deviceScaleFactor:dir||only?2:1,hasTouch:true});
 p.on('pageerror',e=>errs.push(`[${sz}] Seitenfehler: `+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(`[${sz}] Konsole: `+m.text())});
 await p.goto(`${srv.url}/?szene=${sz}`);
 try{await p.waitForSelector('body[data-szene=bereit]',{timeout:10000})}catch{errs.push(`[${sz}] wird nicht bereit`)}
 await p.waitForTimeout(800);
 if(dir)await p.screenshot({path:`${dir}/${sz}.png`});
 /* einmal antippen öffnet den Bau-Kreis und er bleibt offen (Android klickt nach dem Loslassen auf das, was dann unter dem Finger liegt) */
 if(sz==='hier-bauen'){const rd=()=>p.locator('#rad .rd').count();
  await p.locator('#rad .cx').tap();await p.waitForTimeout(400);if(await rd())errs.push('[hier-bauen] ✕ schließt den Kreis nicht');
  await p.touchscreen.tap(200,400);await p.waitForTimeout(400);if(!await rd())errs.push('[hier-bauen] Antippen: Kreis bleibt nicht offen')}
 await p.close();
}
await br.close();srv.close();
if(errs.length){console.error('❌ Rauchtest:\n'+errs.join('\n'));process.exit(1)}
console.log(`✅ Rauchtest${only?'':' + Rundgang'}: Szenen ${szenen.join(', ')}`);
