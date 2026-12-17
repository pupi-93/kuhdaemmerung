/* Kleiner Server für Tests und Szenen: liefert /public aus wie der Worker (ohne Online-Modus). */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json'};
export function serve(port=0){
 const root=new URL('../public/',import.meta.url);
 const s=createServer(async(q,r)=>{
  let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';
  if(p==='/api/v'){r.writeHead(200,{'content-type':T.json});r.end('{}');return}
  try{const b=await readFile(p.startsWith('/saves/')?new URL('..'+p,root):new URL('.'+p,root));r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/plain'});r.end(b)}
  catch{r.writeHead(404);r.end('Nicht gefunden')}
 });
 return new Promise(ok=>s.listen(port,()=>ok({url:`http://localhost:${s.address().port}`,close:()=>s.close()})));
}
if(import.meta.url===`file://${process.argv[1]}`)serve(+process.argv[2]||8787).then(s=>console.log(s.url));
