const C="ha-v29";
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* Los videos van directo a la red: piden por partes (Range) y no se guardan en caché. */
  if(/\.mp4(\?|$)/.test(e.request.url))return;
  e.respondWith(
    fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return res;})
    .catch(()=>caches.match(e.request))
  );
});
