// Brainee service worker: lets the app open and run offline once visited.
// v44: the page itself is now NETWORK-FIRST (always the newest version when online, cached copy only when offline).
// Before, it was cache-first, so GitHub kept showing an old saved copy of the page and new updates never appeared.
const V='brainee-v44';
const HOSTS=['cdn.jsdelivr.net','cdnjs.cloudflare.com','esm.run','fonts.googleapis.com','fonts.gstatic.com','storage.googleapis.com','tfhub.dev','www.kaggle.com'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','./index.html']).catch(()=>{})));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin&&!HOSTS.includes(u.hostname))return;
  const isPage=r.mode==='navigate'||(u.origin===location.origin&&/(\/|\.html?)$/.test(u.pathname));
  if(isPage){
    e.respondWith(caches.open(V).then(async c=>{
      try{const res=await fetch(r,{cache:'no-cache'});if(res&&res.ok)c.put(r,res.clone());return res;}
      catch(err){const hit=await c.match(r,{ignoreSearch:true});return hit||c.match('./index.html')||Response.error();}
    }));
    return;
  }
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res;}).catch(()=>hit);
    return hit||net;
  }));
});
