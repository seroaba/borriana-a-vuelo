// Guarda el juego en el móvil: después de la primera partida funciona sin conexión.
const V='borriana-a6c18879';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const guarda=r=>{if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r};
 const nou=e.request.mode==='navigate'||/\.(js|html|webmanifest)$/.test(u.pathname);
 e.respondWith(nou?fetch(e.request).then(guarda).catch(()=>caches.match(e.request,{ignoreSearch:true})):caches.match(e.request).then(r=>r||fetch(e.request).then(guarda)))});
