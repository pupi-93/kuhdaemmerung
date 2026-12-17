/* Vorschau-Welten: je Branch ein eigener Worker ewig-koelle-<branch> mit eigenen Durable Objects (das echte Köln bleibt unberührt).
   node tools/preview.mjs deploy        Branch-Worker bauen und hochladen (läuft automatisch in Workers Builds bei jedem Push außer main)
   node tools/preview.mjs link [szene]  Link ausgeben und warten, bis genau dieser Stand online ist (Session-Ende)
   node tools/preview.mjs prune         Vorschau-Worker löschen, deren Branch es nicht mehr gibt
   Der Workers-Builds-Auslöser „Vorschau je Branch“ hängt am Platzhalter-Worker ewig-koelle-vorschau (nicht am Live-Worker). */
import {readFileSync,writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
const SUB='gta-7',ACC=process.env.CLOUDFLARE_ACCOUNT_ID||'969c5da0847652626bad62a5f9a05d05',PRE='ewig-koelle-',LIVE='ewig-koelle',HUB='ewig-koelle-vorschau'; /* HUB: Platzhalter-Worker, an dem der Vorschau-Auslöser hängt */
const sh=c=>execSync(c,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
const branch=()=>process.env.WORKERS_CI_BRANCH||sh('git rev-parse --abbrev-ref HEAD');
const slug=b=>b.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const nameOf=b=>(PRE+slug(b)).slice(0,54).replace(/-$/,''); /* Worker-Name ≤ 63, mit Reserve */
const urlOf=b=>`https://${nameOf(b)}.${SUB}.workers.dev`;
const api=(p,o={})=>fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}${p}`,{...o,headers:{...(process.env.CLOUDFLARE_API_TOKEN?{authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN}:{})}}).then(r=>r.json());
const buildId=()=>{execSync('node build.mjs',{stdio:'ignore'});return readFileSync('src/static.js','utf8').match(/BUILD="(\w+)"/)[1]};
const [cmd='link',arg]=process.argv.slice(2);

if(cmd==='deploy'){
 const b=branch();if(b==='main'||b==='HEAD'){console.log('main deployt live, keine Vorschau.');process.exit(0)}
 /* Konfiguration wie live, nur anderer Name und ohne Zugriff auf den alten Kuhdämmerung-Worker */
 const t=readFileSync('wrangler.ewig.toml','utf8').replace(/^name = .*$/m,`name = "${nameOf(b)}"`)
  .replace(/\n# alte Kuhdämmerung[^\n]*\n\[\[durable_objects\.bindings\]\]\nname = "OLD"\nclass_name = "Room"\nscript_name = "kuhdaemmerung"\n/,'\n');
 writeFileSync('wrangler.preview.toml',t);
 /* Workers Builds erzwingt sonst über WRANGLER_CI_OVERRIDE_NAME den Namen des verbundenen Workers – nie live überschreiben */
 const n=nameOf(b);if(!n.startsWith(PRE)||n===LIVE||n===HUB)throw new Error('Vorschau-Name unzulässig: '+n);
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith("WRANGLER_CI_"))); /* auch WRANGLER_CI_MATCH_TAG: Namensprüfung gegen den verbundenen Worker */
 /* Build-Kennung als Nachricht am Deploy: daran erkennt „link“ über die API, dass genau dieser Stand läuft */
 execSync(`npx wrangler deploy -c wrangler.preview.toml --name ${n} --message build:${buildId()}`,{stdio:'inherit',env});
 console.log(`\n🔗 Vorschau: ${urlOf(b)}`);
}
else if(cmd==='link'){
 /* gleiche Build-Kennung wie lokal = genau dieser Stand ist online. Geprüft über die Cloudflare-API
    (die Sandbox darf *.workers.dev der Vorschau nicht direkt aufrufen) */
 const b=branch(),want=buildId(),u=urlOf(b);
 let ok=false;
 for(let i=0;i<60&&!ok;i++){try{const r=await api(`/workers/scripts/${nameOf(b)}/deployments`);ok=r.result.deployments[0].annotations['workers/message']==='build:'+want}catch{}if(!ok)await new Promise(r=>setTimeout(r,10000))}
 console.log(ok?`🔗 Testen: ${u}/${arg?'?szene='+arg:''}`:`⚠️ Vorschau ${u} zeigt nach 10 Min. noch nicht diesen Stand (${want}). Gepusht? Build in Cloudflare fehlgeschlagen?`);
 process.exit(ok?0:1);
}
else if(cmd==='prune'){
 const heads=new Set(sh('git ls-remote --heads origin').split('\n').map(l=>l.split('refs/heads/')[1]).filter(Boolean).map(nameOf));
 const r=await api('/workers/scripts');if(!r.success){console.log('⚠️ Worker-Liste nicht lesbar:',JSON.stringify(r.errors));process.exit(0)}
 for(const s of r.result)if(s.id.startsWith(PRE)&&s.id!==HUB&&!heads.has(s.id)){
  const d=await api(`/workers/scripts/${s.id}?force=true`,{method:'DELETE'});console.log(d.success?`🧹 gelöscht: ${s.id}`:`⚠️ ${s.id}: ${JSON.stringify(d.errors)}`)}
}
else{console.log('deploy | link [szene] | prune');process.exit(1)}
