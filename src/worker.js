/* Einstieg: statische Dateien aus /public (beim Build in src/static.js gepackt),
   /api/new vergibt Raumcodes, /ws/<CODE> verbindet mit dem Durable Object des Raums. */
export {Room} from './room.js';
import FILES from './static.js';
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8'};

const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export default{
 async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname==='/api/new'){
   let code='';for(const b of crypto.getRandomValues(new Uint8Array(5)))code+=ABC[b%ABC.length];
   return Response.json({code},{headers:{'cache-control':'no-store'}});
  }
  const m=url.pathname.match(/^\/ws\/([A-Z0-9]{4,8})$/);
  if(m){
   const stub=env.ROOM.get(env.ROOM.idFromName(m[1]));
   return stub.fetch(req);
  }
  const body=FILES[url.pathname];
  if(body===undefined)return new Response('Nicht gefunden',{status:404});
  const ext=url.pathname==='/'?'html':url.pathname.split('.').pop();
  return new Response(body,{headers:{'content-type':TYPES[ext]||'text/plain','cache-control':'no-cache'}});
 }
};
