/* Episode 1 wieder spielen (Solo im Browser, ohne Cloudflare): npm run episode1
   Holt den Code-Stand vom Ende der Episode 1 (Commit c5d9543 auf main, 16.12.2026) nach .episode-1/ und startet ihn:
   http://localhost:8787/            → „Allein spielen“ = Episode 1 von vorn (neues Ubier-Köln)
   http://localhost:8787/laden.html  → Endstand saves/episode-1-ende.json allein weiterspielen */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {execSync} from 'node:child_process';
export const EPISODE1='c5d95430bb22a58bfb719ab15c543e579cf9ace1';
const repo=new URL('../',import.meta.url),dir=new URL('.episode-1/',repo);
if(!existsSync(dir))execSync(`git worktree add --detach .episode-1 ${EPISODE1}`,{cwd:repo,stdio:'inherit'});
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',css:'text/css',png:'image/png'};
const LADEN=`<!DOCTYPE html><meta charset="utf-8"><title>Episode 1 laden</title><p>Lade Endstand von Episode 1 …</p>
<script>fetch('/saves/episode-1-ende.json').then(r=>r.json()).then(d=>{const G=d.G;G.paused=0;localStorage.ek_solo=JSON.stringify(G);location.href='/'})</script>`;
export function serve(port=8787){
 const s=createServer(async(q,r)=>{
  let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';
  if(p==='/laden.html'){r.writeHead(200,{'content-type':T.html});r.end(LADEN);return}
  if(p==='/api/v'){r.writeHead(200,{'content-type':T.json});r.end('{}');return}
  try{const b=await readFile(p.startsWith('/saves/')?new URL('.'+p,repo):new URL('./public'+p,dir));r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/plain'});r.end(b)}
  catch{r.writeHead(404);r.end('Nicht gefunden')}
 });
 return new Promise(ok=>s.listen(port,()=>ok({url:`http://localhost:${s.address().port}`,close:()=>s.close()})));
}
if(import.meta.url===`file://${process.argv[1]}`)serve(+process.argv[2]||8787).then(s=>console.log(`Episode 1: ${s.url}/  ·  Endstand weiterspielen: ${s.url}/laden.html`));
