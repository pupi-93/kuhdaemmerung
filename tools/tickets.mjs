/* Tickets aus dem Spiel (🎙️, public/client/ticket.js) lesen und abschließen. Siehe docs/TICKETS.md
   npm run tickets                      offene Tickets auflisten
   npm run tickets -- holen [id …]      Foto, Ton und Prompt nach tickets/<id>/ holen, Ton aufschreiben (ohne id: alle offenen)
   npm run tickets -- fertig <id …>     abschließen (bleibt noch 90 Tage gespeichert) */
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
const ACC=process.env.CLOUDFLARE_ACCOUNT_ID||'969c5da0847652626bad62a5f9a05d05',NS=readFileSync('wrangler.ewig.toml','utf8').match(/binding = "TICKETS"\s+id = "(\w+)"/)[1];
const kv=async(p,o={})=>{const r=await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/storage/kv/namespaces/${NS}${p}`,{...o,headers:{...(process.env.CLOUDFLARE_API_TOKEN?{authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN}:{})}});if(!r.ok)throw Error(`Cloudflare ${r.status}: ${(await r.text()).slice(0,300)}`);return r};
const wert=k=>'/values/'+encodeURIComponent(k);
async function offene(){const o=[];let c='';do{const r=await kv(`/keys?prefix=offen/&limit=1000${c?'&cursor='+encodeURIComponent(c):''}`).then(r=>r.json());o.push(...r.result);c=r.result_info?.cursor}while(c);return o.map(k=>({id:k.name.slice(6),titel:k.metadata?.titel||''}))}
const lies=async id=>(await kv(wert('offen/'+id))).json();
const leg=(k,t,q='')=>{const f=new FormData();f.append('value',JSON.stringify(t));f.append('metadata',JSON.stringify({titel:t.titel}));return kv(wert(k)+q,{method:'PUT',body:f})};
/* Whisper beim ersten Mal einrichten (~560 MB, dauert 1–3 Min.) */
function whisper(){
 const D=homedir()+'/.cache/ewig-koelle-whisper',M=D+'/sherpa-onnx-whisper-turbo',py=D+'/venv/bin/python',sh=(c,a)=>execFileSync(c,a,{stdio:['ignore','ignore','inherit']});
 if(!existsSync(D+'/bereit')){console.error('Whisper wird eingerichtet (einmal je Rechner) …');rmSync(D,{recursive:true,force:true});mkdirSync(D,{recursive:true});
  sh('python3',['-m','venv',D+'/venv']);sh(py,['-m','pip','install','-q','--disable-pip-version-check','sherpa-onnx','numpy','indexed_bzip2']);
  sh('curl',['-fsSL','--retry','3','-o',D+'/m.tar.bz2','https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2']);
  sh(py,['-c',`import indexed_bzip2 as b,tarfile,sys
with b.open(sys.argv[1],parallelization=0) as f,tarfile.open(fileobj=f,mode='r|') as t:t.extractall(sys.argv[2],filter='data')`,D+'/m.tar.bz2',D]);
  rmSync(D+'/m.tar.bz2');writeFileSync(D+'/bereit','')}
 return f=>execFileSync(py,['tools/transkript.py',M,...f],{encoding:'utf8',stdio:['ignore','pipe','inherit'],maxBuffer:1e8}).trim().split('\n').map(l=>JSON.parse(l));
}
const prompt=t=>{const k=t.kontext||{};return`# Ticket ${t.id}: ${t.titel}

Beschreibt einen Fehler oder eine Idee für Ewig Kölle. Foto des Augenblicks: tickets/${t.id}/bild.jpg

## Gesagt${t.transkript?'\n\n'+t.transkript:t.ton?'\n\n(noch nicht aufgeschrieben: ton-Datei im Ordner)':'\n\n–'}

## Getippt

${t.text||'–'}

## Lage im Spiel

| | |
|---|---|
| Zeit | ${t.zeit} |
${Object.entries(k).filter(([,v])=>v!==null&&v!==''&&!(Array.isArray(v)&&!v.length)).map(([n,v])=>`| ${n} | ${(Array.isArray(v)?v.join(n==='fehler'?' / ':', '):String(v)).replace(/[|\n]/g,' ')} |`).join('\n')}
`};
const [cmd='liste',...ids]=process.argv.slice(2);
if(ids.some(i=>!/^\d{14}-[a-z0-9]{4}$/.test(i))){console.log('Keine gültige Ticket-Nummer.');process.exit(1)}
if(cmd==='liste'){const o=await offene();console.log(o.length?`${o.length} offen:\n`+o.map(t=>`${t.id}  ${t.titel}`).join('\n'):'Keine offenen Tickets.')}
else if(cmd==='holen'){
 const T=[];for(const id of ids.length?ids:(await offene()).map(o=>o.id)){const t=await lies(id);t.id=id;t.d=`tickets/${id}`;mkdirSync(t.d,{recursive:true});T.push(t);
  if(t.bild)writeFileSync(t.d+'/bild.jpg',Buffer.from(t.bild.split(',')[1]||'','base64'));
  if(t.ton){t.f=`${t.d}/ton.${/mp4/.test(t.ton.typ)?'m4a':'webm'}`;writeFileSync(t.f,Buffer.from(t.ton.b64,'base64'))}}
 const neu=T.filter(t=>t.f&&t.transkript===undefined);
 if(neu.length)try{for(const r of whisper()(neu.map(t=>t.f))){const t=neu.find(t=>t.f===r.datei);if(r.fehler){console.error(`⚠️ ${t.id}: Ton nicht lesbar: ${r.fehler}`);continue}
  /* aufgeschriebenen Text am Ticket merken, dann muss das nur einmal passieren */
  t.transkript=r.text||'(nichts zu verstehen)';if(!t.text&&r.text)t.titel=[...r.text].slice(0,80).join('');const {d,f,...rein}=t;await leg('offen/'+t.id,rein)}}
 catch(e){console.error('⚠️ Aufschreiben ging nicht:',e.message)}
 for(const t of T){writeFileSync(t.d+'/prompt.md',prompt(t));console.log(prompt(t)+'\n---\n')}
 if(!T.length)console.log('Keine offenen Tickets.');
}
else if(cmd==='fertig'&&ids.length)for(const id of ids){const t=await lies(id);await leg('fertig/'+id,t,'?expiration_ttl='+90*86400);await kv(wert('offen/'+id),{method:'DELETE'});console.log('✅ fertig: '+id)}
else{console.log('liste | holen [id …] | fertig <id …>');process.exit(1)}
