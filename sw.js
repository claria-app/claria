/* ClarIA · service worker: funciona sin conexión. No guarda datos personales: solo los archivos de la aplicación. */
const V = 'claria-v1';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // la propia app: red primero (así se actualiza sola) y, sin conexión, la copia guardada
    e.respondWith(fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(V).then(h => h.put(r, c)); } return x; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
  } else if (u.hostname === 'cdnjs.cloudflare.com') {
    // lector de PDF: se guarda la primera vez para poder usarlo sin conexión
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { if (x.ok || x.type === 'opaque') { const c = x.clone(); caches.open(V).then(h => h.put(r, c)); } return x; })));
  }
});
