const CACHE='ums-v11';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png','./vendor/html2canvas.min.js','./sync.js'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==location.origin)return;
 if(req.mode==='navigate'){
  e.respondWith(fetch(req).then(res=>{
   const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp)).catch(()=>{});
   return res;
  }).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./'))));
  return;
 }
 e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{
  const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{});
  return res;
 })).catch(()=>new Response('',{status:504,statusText:'offline'})));
});
