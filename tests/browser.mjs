/* Rauchtest im echten Browser: Solo mit dem Spielstand vom Ende der Folge 1, Menüs durchklicken, keine Fehler.
   Aufruf: npm run test:browser   (SHOT=datei.png speichert ein Bild) */
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'); /* vorinstalliert, sonst: npm i -D playwright */
import {readFileSync} from 'node:fs';
import {serve} from './serve.mjs';
const save=JSON.parse(readFileSync(new URL('../saves/CCAA-2026-12-16.json',import.meta.url))).G;save.paused=0;
const srv=await serve(),br=await chromium.launch(),errs=[];
const page=await br.newPage({viewport:{width:400,height:800},deviceScaleFactor:1,hasTouch:true});
page.on('pageerror',e=>errs.push('Seitenfehler: '+e.message));
page.on('console',m=>{if(m.type()==='error')errs.push('Konsole: '+m.text())});
await page.addInitScript(s=>{if(!sessionStorage.done){localStorage.ek_solo=s;localStorage.kd_name='Test';localStorage.ek_fly='0';sessionStorage.done=1}},JSON.stringify(save));
await page.goto(srv.url);
const click=async(sel,what)=>{try{await page.locator(sel).first().click({timeout:4000});await page.waitForTimeout(350)}catch(e){errs.push(`nicht klickbar: ${what||sel}`)}};
const btn=t=>`#btns button:has-text("${t}")`;
await click('#cont','Allein weiterspielen');
await page.waitForTimeout(1500);
const steps=[['☰','Menü'],['Gebäude'],['Zurück'],['Ziele'],['#closeTree'],['Ansicht'],['Militär'],['Zurück'],['Menü zu']];
for(const [t] of steps)await click(t.startsWith('#')?t:btn(t),t);
await click('#roles .rq','Rollenleiste');await click('#closeTree','Rollen zu');
await page.mouse.click(200,300);await page.waitForTimeout(300);
/* Rolle Köbes → Theke auf und zu; Vogelflug an und aus; Grafikmenü; Tasten */
await click('#roles .rq','Rollenleiste');await click('button[data-r=koebes]','Rolle Köbes');
await click(btn('Theke'),'Theke');await click('#theke .tk-x','Theke zu');
await click('#flyBtn','Vogelflug an');await page.waitForTimeout(500);await click('#flyBtn','Vogelflug aus');
await click('#gfxBtn','Grafikmenü');await click('#gfxX','Grafikmenü zu');
for(const k of ['KeyQ','Escape','KeyP','KeyP'])await page.keyboard.press(k);
await click('#roles .rq','Rollenleiste');await click('button[data-r=bau]','Rolle Baumeister');
const n=await page.locator('#btns button').count();if(!n)errs.push('keine Knöpfe unten');
const pop=await page.locator('#top').innerText();if(!/👥\s*\d+/.test(pop))errs.push('keine Einwohnerzahl oben');
if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
await br.close();srv.close();
if(errs.length){console.error('❌ Rauchtest:\n'+errs.join('\n'));process.exit(1)}
console.log(`✅ Rauchtest: ${n} Knöpfe, ${pop.split('\n')[0].slice(0,60)}`);
