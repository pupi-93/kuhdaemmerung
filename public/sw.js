/* Service Worker: Spiel offline öffnen. Netz zuerst, bei Funkloch der Zwischenspeicher.
   Raum-Verbindungen (/ws, /api) werden nie zwischengespeichert. */
const CACHE='ewig-koelle-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(
 caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(u.pathname.startsWith('/api/')||u.pathname.startsWith('/ws/'))return;
 e.respondWith(fetch(e.request).then(r=>{
  if(r.ok){const c=r.clone();caches.open(CACHE).then(k=>k.put(e.request,c))}
  return r;
 }).catch(()=>caches.match(e.request).then(m=>m||(e.request.mode==='navigate'?caches.match('/index.html'):undefined))));
});
