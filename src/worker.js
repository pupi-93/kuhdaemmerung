/* Einstieg: statische Dateien aus /public (beim Build in src/static.js gepackt),
   /api/new vergibt Raumcodes, /ws/<CODE> verbindet mit dem Durable Object des Raums. */
export {Room} from './room.js';
import FILES,{BUILD} from './static.js';
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',webmanifest:'application/manifest+json',png:'image/png'};

const TMAX=8e6; /* Ticket: 5 Min. Ton + Foto passen locker */
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export default{
 async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname==='/api/new'){
   let code='';for(const b of crypto.getRandomValues(new Uint8Array(5)))code+=ABC[b%ABC.length];
   return Response.json({code},{headers:{'cache-control':'no-store'}});
  }
  /* 🎙️ Ticket ablegen (public/client/ticket.js). Nur schreiben: gelesen wird allein über die Cloudflare-API (tools/tickets.mjs) */
  const tk=url.pathname.match(/^\/api\/ticket\/(\d{14}-[a-z0-9]{4})$/);
  if(tk&&req.method==='POST'){
   const nein=(m,status)=>Response.json({ok:false,m},{status});
   if(!env.TICKETS)return nein('Kein Ticket-Speicher.',503);
   if(req.headers.get('origin')!==url.origin)return nein('Fremde Seite.',403);
   if(+(req.headers.get('content-length')||0)>TMAX)return nein('Zu groß.',413);
   const b=await req.arrayBuffer();if(!b.byteLength||b.byteLength>TMAX)return nein('Zu groß oder leer.',413);
   let titel='';try{titel=[...decodeURIComponent(req.headers.get('x-titel')||'')].slice(0,80).join('')}catch{}
   await env.TICKETS.put('offen/'+tk[1],b,{metadata:{titel}});
   return Response.json({ok:true});
  }
  if(url.pathname==='/api/v')return Response.json({b:BUILD},{headers:{'cache-control':'no-store'}});
  /* Umzug: Stadt aus dem alten Worker kuhdaemmerung (Bindung OLD) hierher kopieren. Der alte Stand bleibt dort unverändert. */
  const im=url.pathname.match(/^\/api\/import\/([A-Z0-9]{4,8})$/);
  if(im&&env.OLD){
   const r=await env.OLD.get(env.OLD.idFromName(im[1])).fetch('https://room/export');
   if(!r.ok)return Response.json({ok:false,m:'Der alte Worker gibt keinen Spielstand heraus.'},{status:502});
   const d=await r.json();
   return env.ROOM.get(env.ROOM.idFromName(im[1])).fetch('https://room/import',{method:'POST',body:JSON.stringify({G:d.G})});
  }
  const ex=url.pathname.match(/^\/api\/export\/([A-Z0-9]{4,8})$/);
  if(ex)return env.ROOM.get(env.ROOM.idFromName(ex[1])).fetch('https://room/export');
  const mi=url.pathname.match(/^\/api\/info\/([A-Z0-9]{4,8})$/);
  if(mi)return env.ROOM.get(env.ROOM.idFromName(mi[1])).fetch('https://room/info');
  const m=url.pathname.match(/^\/ws\/([A-Z0-9]{4,8})$/);
  if(m){
   const stub=env.ROOM.get(env.ROOM.idFromName(m[1]));
   /* der Worker hat immer den neuesten Code: er sagt dem Raum, welche Version gilt */
   const r=new Request(req);r.headers.set('x-build',BUILD);
   r.headers.set('x-colo',(req.cf&&req.cf.colo)||'');
   return stub.fetch(r);
  }
  const body=FILES[url.pathname];
  if(body===undefined)return new Response('Nicht gefunden',{status:404});
  const ext=url.pathname==='/'?'html':url.pathname.split('.').pop();
  /* PNG-Bytes stehen als Latin-1-Zeichen im Bundle (build.mjs) */
  const data=ext==='png'?Uint8Array.from(body,c=>c.charCodeAt(0)):body;
  return new Response(data,{headers:{'content-type':TYPES[ext]||'text/plain','cache-control':'no-cache'}});
 }
};
