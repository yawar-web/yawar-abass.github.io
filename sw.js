const N="yarbal4",add=(c,u)=>c.add(u).catch(()=>{});
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(N);for(const u of["./","index.html","game.js","models.js","vendor/three.min.js","data/overview.json"])await add(c,u);
try{const r=await fetch("data/index.json");await c.put("data/index.json",r.clone());const t=(await r.json()).tiles;for(let i=0;i<t.length;i+=20)await Promise.all(t.slice(i,i+20).map(k=>add(c,"data/"+k+".json")))}catch(x){}self.skipWaiting()})()));
self.addEventListener("fetch",e=>e.request.url.includes("maptiler")||e.respondWith(caches.open(N).then(c=>fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request)))));
