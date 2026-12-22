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
}
/* Szenen: jede startet, wird „bereit“, ohne Fehler */
const dir=process.env.BILDER;if(dir)mkdirSync(dir,{recursive:true});
const szenen=readdirSync(new URL('../public/szenen/',import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)).filter(teil);
for(const n of only||[])if(!szenen.includes(n)&&!['rundgang','online'].includes(n))errs.push(`Szene ${n} gibt es nicht`);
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
