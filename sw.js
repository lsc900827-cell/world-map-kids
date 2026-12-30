// 인터넷이 되면 항상 최신 파일을 받고, 안 되면 저장해 둔 파일로 열어요.
const V='map-v15';
const FILES=['./','./index.html','./data.js','./korea.js','./canada.js','./russia.js','./france.js','./japan.js','./brazil.js','./manifest.json','./icon-192.png','./icon-512.png','./face.webp',
 './body/','./body/index.html','./body/data.js',
 './solar/','./solar/index.html','./solar/app.js','./solar/tex/callisto.webp','./solar/tex/ceres.webp','./solar/tex/charon.webp','./solar/tex/deimos.webp','./solar/tex/earth.webp','./solar/tex/enceladus.webp','./solar/tex/europa.webp','./solar/tex/ganymede.webp','./solar/tex/io.webp','./solar/tex/jupiter.webp','./solar/tex/mars.webp','./solar/tex/mercury.webp','./solar/tex/mimas.webp','./solar/tex/moon.webp','./solar/tex/neptune.webp','./solar/tex/phobos.webp','./solar/tex/pluto.webp','./solar/tex/saturn-ring.webp','./solar/tex/saturn.webp','./solar/tex/sun.webp','./solar/tex/titan.webp','./solar/tex/titania.webp','./solar/tex/triton.webp','./solar/tex/uranus.webp','./solar/tex/venus.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 와이파이는 잡혔는데 인터넷이 안 될 때 오래 기다리지 않도록, 4초 안에 답이 없으면 저장해 둔 파일을 먼저 보여줘요.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  const req=same?new Request(e.request,{cache:'no-cache'}):e.request;
  const cached=()=>caches.match(e.request,{ignoreSearch:true});
  const net=fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}return res});
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(cached).then(r=>r||net);
  e.respondWith(Promise.race([net,slow])
    .catch(()=>cached().then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
  e.waitUntil(net.catch(()=>{}));
});
