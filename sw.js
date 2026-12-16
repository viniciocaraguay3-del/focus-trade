// Guarda la app en el celular para que abra sin señal.
const CACHE = 'focustrade-v19';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Solo la app, las letras y la librería de la nube; los datos de la nube
// los maneja Firebase. Primero intenta internet; sin señal, usa la copia.
const OK = h => h === location.host || h === 'fonts.googleapis.com' || h === 'fonts.gstatic.com' || h === 'www.gstatic.com';
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !OK(new URL(e.request.url).host)) return;
  e.respondWith(
    fetch(e.request, new URL(e.request.url).host === location.host ? { cache: 'no-cache' } : undefined)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })
        .then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
