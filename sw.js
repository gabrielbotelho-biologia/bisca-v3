/* Bisca — cache offline do pacote de publicação */
const CACHE='bisca-v15';
const ARQUIVOS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(chaves=>Promise.all(
  chaves.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return; /* MQTT/CDN sempre da rede */
 e.respondWith(
  fetch(e.request).then(resposta=>{
   const copia=resposta.clone();
   caches.open(CACHE).then(c=>c.put(e.request,copia));
   return resposta;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})
   .then(r=>r||caches.match('./index.html'))));
});
