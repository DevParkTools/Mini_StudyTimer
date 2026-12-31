const PREFIX='Mini_StudyTimer-';
const CACHE=PREFIX+'v1';
const CORE=["./","css/style.css","js/app.js","js/art.js","manifest.json","img/icon192.png","img/e_1f330.webp","img/e_1f331.webp","img/e_1f332.webp","img/e_1f333.webp","img/e_1f338.webp","img/e_1f33f.webp","img/e_1f343.webp","img/e_1f345.webp","img/e_1f389.webp","img/e_1f3a7.webp","img/e_1f3a8.webp","img/e_1f3af.webp","img/e_1f3b2.webp","img/e_1f3c5.webp","img/e_1f3c6.webp","img/e_1f3e0.webp","img/e_1f3eb.webp","img/e_1f451.webp","img/e_1f4a4.webp","img/e_1f4aa.webp","img/e_1f4be.webp","img/e_1f4c5.webp","img/e_1f4c6.webp","img/e_1f4ca.webp","img/e_1f4d6.webp","img/e_1f4da.webp","img/e_1f4f2.webp","img/e_1f4f8.webp","img/e_1f508.webp","img/e_1f525.webp","img/e_1f5bc.webp","img/e_1f5d3.webp","img/e_1f9ee.webp","img/e_1f9f0.webp","img/e_23f1.webp","img/e_23f3.webp","img/e_26a1.webp","img/e_2705.webp","img/e_2728.webp","img/e_2753.webp","img/e_2b50.webp","img/ui_073ce9.png"];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

async function store(req,res){
  if(res.ok||res.type==='opaque'){
    const c=await caches.open(CACHE);
    await c.put(req,res.clone());
  }
  return res;
}

async function fresh(req){
  try{
    return await store(req,await fetch(req));
  }catch(err){
    const hit=await caches.match(req,{ignoreSearch:true});
    if(hit)return hit;
    throw err;
  }
}

async function cached(req){
  const hit=await caches.match(req);
  return hit||store(req,await fetch(req));
}

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  const own=u.origin===location.origin;
  if(!own&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  e.respondWith(!own||req.destination==='image'?cached(req):fresh(req));
});
