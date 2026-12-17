/* Episode 1 bleibt spielbar: alter Code-Stand (tools/episode1.mjs) lädt den Endstand und startet ein neues Köln. Aufruf: npm run test:episode1 */
import {createRequire} from 'node:module';
import {serve as ep1} from '../tools/episode1.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const s1=await ep1(0),br=await chromium.launch(),errs=[];const U=s1.url;
const ctx=await br.newContext({viewport:{width:400,height:800}});const page=await ctx.newPage();
page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await page.goto(U+'/laden.html');await page.waitForURL(U+'/');await page.locator('#cont').click();await page.waitForTimeout(4000);
const top1=await page.locator('#top').innerText();console.log('Endstand:',top1.match(/👥\s*\d+/)?.[0], '| Epoche-Text:',(top1.match(/\d+ (v|n)\. Chr\./)||[''])[0]);
await page.evaluate(()=>localStorage.clear());await page.goto(U+'/');await page.locator('#solo').click();await page.waitForTimeout(3000);
for(let i=0;i<4;i++){const b=page.locator('#intro button, .ov button').first();if(await b.count()&&await b.isVisible())await b.click().catch(()=>{});await page.waitForTimeout(300)}
const top2=await page.locator('#top').innerText();console.log('Neu:',top2.match(/👥\s*\d+/)?.[0],(top2.match(/\d+ (v|n)\. Chr\./)||[''])[0]);

const ok=!errs.length&&/1036/.test(top1)&&/v\. Chr/.test(top2);console.log(ok?'✅ Episode 1: Endstand lädt, Neustart läuft':'❌ Episode 1 kaputt',errs);await br.close();s1.close();process.exit(ok?0:1)
