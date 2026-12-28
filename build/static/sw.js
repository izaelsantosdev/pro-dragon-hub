// Página: sempre da internet, e a tela de "sem internet" quando ela falta.
// Imagens, estilos e scripts: aparecem na hora do que já foi guardado e se atualizam por trás.
var OFF = 'pdh-offline-1', ARQ = 'pdh-arquivos-1', MAX = 700, HORA = 36e5;
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(OFF).then(function(c){ return c.add(new Request('sem-internet.html', {cache: 'reload'})); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(l){ return Promise.all(l.filter(function(k){ return k.indexOf('pdh-') === 0 && k !== OFF && k !== ARQ; }).map(function(k){ return caches.delete(k); })); })
    .then(function(){ return self.registration.navigationPreload ? self.registration.navigationPreload.enable() : null; }).then(function(){ return self.clients.claim(); }));
});
function guarda(c, req, r){
  if(!r || r.status !== 200 || r.type !== 'basic') return Promise.resolve();
  var h = new Headers(r.headers); h.set('x-pdh', String(Date.now()));
  return r.blob().then(function(b){ return c.put(req, new Response(b, {status: 200, headers: h})); }).catch(function(){});
}
var conta = 0;
function poda(c){ if(++conta % 80) return; return c.keys().then(function(k){ return Promise.all(k.slice(0, Math.max(0, k.length - MAX)).map(function(x){ return c.delete(x); })); }); }
function arquivo(e){
  var req = e.request;
  return caches.open(ARQ).then(function(c){
    return c.match(req).then(function(tem){
      if(tem){
        if(Date.now() - (+tem.headers.get('x-pdh') || 0) > HORA) e.waitUntil(fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(function(r){ return guarda(c, req, r); }).catch(function(){}));
        return tem;
      }
      return fetch(req).then(function(r){ if(r.status === 200 && r.type === 'basic') e.waitUntil(guarda(c, req, r.clone()).then(function(){ return poda(c); })); return r; });
    });
  });
}
self.addEventListener('fetch', function(e){
  var q = e.request; if(q.method !== 'GET') return;
  if(q.mode === 'navigate'){
    e.respondWith(Promise.resolve(e.preloadResponse).then(function(r){ return r || fetch(q); }).catch(function(){ return caches.match('sem-internet.html'); })); return;
  }
  var u = new URL(q.url);
  if(u.origin !== self.location.origin || q.headers.has('range') || q.cache === 'no-store' || q.cache === 'reload') return;
  if(!/\/assets\/.+\.(webp|png|jpg|svg|woff2|css|js)$/.test(u.pathname)) return;
  e.respondWith(arquivo(e));
});
