self.addEventListener("fetch",e=>e.respondWith(caches.open("yarbal1").then(c=>fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request)))));
