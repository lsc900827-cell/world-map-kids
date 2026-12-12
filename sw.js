// 인터넷이 되면 항상 최신 파일을 받고, 안 되면 저장해 둔 파일로 열어요.
const V='map-v5';
const FILES=['./','./index.html','./data.js','./manifest.json','./icon-192.png','./icon-512.png','./face.webp',
 './solar/','./solar/index.html','./solar/app.js','./solar/tex/callisto.webp','./solar/tex/ceres.webp','./solar/tex/charon.webp','./solar/tex/deimos.webp','./solar/tex/earth.webp','./solar/tex/enceladus.webp','./solar/tex/europa.webp','./solar/tex/ganymede.webp','./solar/tex/io.webp','./solar/tex/jupiter.webp','./solar/tex/mars.webp','./solar/tex/mercury.webp','./solar/tex/mimas.webp','./solar/tex/moon.webp','./solar/tex/neptune.webp','./solar/tex/phobos.webp','./solar/tex/pluto.webp','./solar/tex/saturn-ring.webp','./solar/tex/saturn.webp','./solar/tex/sun.webp','./solar/tex/titan.webp','./solar/tex/titania.webp','./solar/tex/triton.webp','./solar/tex/uranus.webp','./solar/tex/venus.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  const req=same?new Request(e.request,{cache:'no-cache'}):e.request;
  e.respondWith(fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}return res})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
});
