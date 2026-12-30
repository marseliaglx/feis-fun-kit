/* Offline files are installed only after the visitor selects Enable offline play. */
const CACHE="feis-fun-kit-offline-v8";
const ROOT=new URL("./",self.location.href);
const FILES=["./","index.html","styles.css?v=8","scrapbook.css?v=8","dancers.js","games.js?v=8","app.js?v=8","offline.js?v=8","privacy.html","manifest.webmanifest","icon.svg"];
const urls=FILES.map(f=>new URL(f,ROOT).href);
self.addEventListener("install",e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(urls);await self.skipWaiting();})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("feis-fun-kit-offline-")&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=="GET"||!url.href.startsWith(ROOT.href))return;
 if(e.request.mode==="navigate"){
 const key=url.pathname===ROOT.pathname+"privacy.html"?new URL("privacy.html",ROOT).href:(url.pathname===ROOT.pathname||url.pathname===ROOT.pathname+"index.html")?ROOT.href:null;
 if(!key)return;
 e.respondWith(fetch(e.request).catch(async()=>await caches.match(key,{cacheName:CACHE})||new Response("Open Feis Fun Kit online to download the games.",{status:503,headers:{"Content-Type":"text/plain"}})));return;
 }
 if(urls.includes(url.href))e.respondWith((async()=>await caches.match(e.request,{cacheName:CACHE})||fetch(e.request))());
});
