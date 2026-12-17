const C='salient-v4';const CORE=['./','./index.html','./app.js','./data.js','./manifest.json','./logo.png','./icon-192.png','./icon-512.png','./fonts/Hind-Bold.ttf','./fonts/Hind-SemiBold.ttf','./fonts/Poppins-ExtraBold.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.status===200&&r.type==='basic'&&!r.redirected){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}return r}).catch(()=>caches.match(e.request)))});
