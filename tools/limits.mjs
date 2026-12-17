// Cloudflare-Verbrauch von heute (UTC) gegen die Grenzen des kostenlosen Workers-Plans.
// Aufruf: CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… node tools/limits.mjs
// (Token mit „Account Analytics: Read“.) Exit-Code 2, wenn etwas über WARN liegt.
const A=process.env.CLOUDFLARE_ACCOUNT_ID||'969c5da0847652626bad62a5f9a05d05';
const T=process.env.CLOUDFLARE_API_TOKEN;
const WARN=+(process.env.WARN||50);   // Warnschwelle in %
const day=process.argv[2]||new Date().toISOString().slice(0,10); /* node tools/limits.mjs [JJJJ-MM-TT] */
const q=`query{viewer{accounts(filter:{accountTag:"${A}"}){
 w:workersInvocationsAdaptive(limit:50,filter:{date:"${day}"}){sum{requests}dimensions{scriptName}}
 d:durableObjectsInvocationsAdaptiveGroups(limit:1,filter:{date:"${day}"}){sum{requests}}
 p:durableObjectsPeriodicGroups(limit:1,filter:{date:"${day}"}){sum{activeTime inboundWebsocketMsgCount storageWriteUnits storageReadUnits}}
 s:durableObjectsStorageGroups(limit:1,filter:{date:"${day}"}){max{storedBytes}}}}}`;
const r=await fetch('https://api.cloudflare.com/client/v4/graphql',{method:'POST',headers:{'Content-Type':'application/json',...(T?{Authorization:'Bearer '+T}:{})},body:JSON.stringify({query:q})});
const j=await r.json();
if(j.errors&&j.errors.length){console.error(JSON.stringify(j.errors));process.exit(1)}
const a=j.data.viewer.accounts[0],sum=(x,k)=>(x||[]).reduce((s,e)=>s+(e.sum[k]||0),0);
const wReq=sum(a.w,'requests'),p=(a.p[0]||{sum:{}}).sum;
// Durable Objects: eingehende WebSocket-Nachrichten zählen 20:1 als Anfrage; Dauer = aktive Sekunden × 128 MB
const doReq=sum(a.d,'requests')+Math.ceil((p.inboundWebsocketMsgCount||0)/20);
const gbs=(p.activeTime||0)/1e6*0.128;
const rows=[
 ['Worker-Anfragen',wReq,100000],
 ['Durable-Object-Anfragen',doReq,100000],
 ['Durable-Object-Dauer (GB-s)',Math.round(gbs),13000],
 ['Speicher geschrieben (Zeilen)',p.storageWriteUnits||0,100000],
 ['Speicher gelesen (Zeilen)',p.storageReadUnits||0,5000000],
 ['Gespeichert (MB)',Math.round(((a.s[0]||{max:{}}).max.storedBytes||0)/1e6),5000],
];
let worst=0;
console.log(`Cloudflare heute (${day}, UTC):`);
for(const [n,v,l] of rows){const pc=v/l*100;worst=Math.max(worst,pc);console.log(`${pc>=WARN?'⚠️ ':'✅'} ${n}: ${v.toLocaleString('de-DE')} / ${l.toLocaleString('de-DE')} (${pc.toFixed(1)} %)`)}
console.log('Pro Worker:',(a.w||[]).map(e=>`${e.dimensions.scriptName} ${e.sum.requests}`).join(', ')||'–');
process.exit(worst>=WARN?2:0);
