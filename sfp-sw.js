/* Cache only this game's public static shell. Firebase traffic is never intercepted. */
const CACHE='sfp-natal-shell-406';
const FILES=['jogo.html','sfp-manifest.webmanifest','sfp-icon-192.png','sfp-icon-512.png'];
const URLS=FILES.map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('sfp-natal-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);url.search='';url.hash='';
 if(!URLS.includes(url.href))return;
 // Always try the published version first; the cache is only a fallback.
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const response=await fetch(event.request,{cache:'no-cache'});if(response.ok){await cache.put(url.href,response.clone());return response}const old=await cache.match(url.href);return old||response}
  catch(e){const old=await cache.match(url.href);if(old)return old;throw e}
 })());
});
