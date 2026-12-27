// A cada versão enviada, mude o número de V: o app avisa que há novidade.
const V=11,C='central-v'+V,M='central-midia';
const F=['./','index.html','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','sons/sino.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('central-')&&x!==C&&x!==M).map(x=>caches.delete(x)))).then(()=>caches.open(M)).then(async c=>{for(const q of await c.keys())if(q.url.endsWith('.mp3')&&!q.url.endsWith('-2.mp3'))await c.delete(q)}).then(()=>self.clients.claim())));
// O iPhone pede áudio em pedaços (Range): guarda o arquivo inteiro e responde só o trecho.
async function audio(req){
  const c=await caches.open(M),key=req.url.split('?')[0];
  let r=await caches.match(key);
  if(!r){if(req.headers.has('range'))return fetch(req);r=await fetch(key);if(r.status!==200)return r;await c.put(key,r.clone())}
  const g=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'');if(!g||(!g[1]&&!g[2]))return r;
  const b=await r.arrayBuffer(),n=b.byteLength,s=g[1]?+g[1]:Math.max(0,n-g[2]),e=g[1]&&g[2]?Math.min(+g[2],n-1):n-1;
  if(s>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${s}-${e}/${n}`,'Content-Length':String(e-s+1)}})}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  if(e.request.method!=='GET')return;
  if(own&&u.pathname.endsWith('.mp3'))return e.respondWith(audio(e.request));
  if(!own&&e.request.destination!=='image')return;
  e.respondWith((async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:own});if(hit)return hit;
    const r=await fetch(e.request);if(r.ok||r.type==='opaque')(await caches.open(own?C:M)).put(e.request,r.clone());return r})());
});
