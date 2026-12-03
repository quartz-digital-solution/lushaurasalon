const CACHE='lush-aura-export-v4-'+self.registration.scope;
const ROOT=new URL(self.registration.scope);
const absolute=path=>new URL(path.replace(/^\//,''),ROOT).href;
const PAGES=['/','/about/','/services/','/reviews/','/contact/','/enquiry/','/privacy/'].map(absolute);
const pageURL=url=>new URL(url.pathname.replace(/index\.html$/,'').replace(/(?<!\/)$/,'/'),url.origin).href;
const ASSETS=['/assets/style.css','/assets/app.js','/assets/hero.webp','/assets/styling.webp','/assets/logo-full.webp','/assets/hair-colour.webp','/assets/facial.webp','/assets/nails.webp','/assets/grooming.webp','/assets/occasion.webp','/assets/icon-192.png','/assets/icon-512.png','/manifest.webmanifest'].map(absolute);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.allSettled([...PAGES,...ASSETS].map(async path=>{
      const response=await fetch(path,{cache:'reload',credentials:'same-origin'});
      if(response.ok&&!response.redirected) await cache.put(path,response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key!==CACHE&&(key==='lush-aura-v3' && ROOT.pathname==='/' || key.startsWith('lush-aura-export-')&&key.endsWith(self.registration.scope))) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(event.request.mode==='navigate' && PAGES.includes(pageURL(url))){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(event.request);
        if(response.ok&&!response.redirected)await cache.put(pageURL(url),response.clone());
        return response;
      }catch{
        return await cache.match(event.request,{ignoreSearch:true})||await cache.match(pageURL(url))||await cache.match(ROOT.href)||new Response('You are offline. Please reconnect to open Lush Aura.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());return;
  }
  if(ASSETS.includes(new URL(url.pathname,url.origin).href)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const saved=await cache.match(event.request);
      if(saved)return saved;
      const response=await fetch(event.request);
      if(response.ok&&!response.redirected)await cache.put(event.request,response.clone());
      return response;
    })());
  }
});
