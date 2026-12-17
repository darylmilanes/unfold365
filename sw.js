const cacheName='unfold365-1.3'
const shell=['./','index.html','styles.css?v=1.3','year.js?v=1.3','app.js?v=1.3','manifest.json','favicon.ico','icon-192.png','icon-512.png','apple-touch-icon.png']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)))
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('unfold365-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 if(e.request.method!=='GET')return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request)||fetch(e.request)))
}
