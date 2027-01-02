// Service Worker ligero para Chispazo v11.4.0
// Permite carga casi instantánea y Mesa de amigos 100% offline sin interceptar /api/* ni el hub.

const CACHE_NAME = 'chispazo-v11.4.0';
const CORE_ASSETS = [
  '/duelo/',
  '/duelo/css/duelo.css?v=11.4.0',
  '/duelo/js/app.js?v=11.4.0',
  '/duelo/js/audio.js?v=10.0',
  '/duelo/js/characters.js?v=11.4.0',
  '/duelo/js/modes.js?v=11.4.0',
  '/duelo/js/online.js?v=11.4.0',
  '/duelo/js/personality.js?v=11.4.0',
  '/duelo/js/questions.js?v=11.4.0',
  '/duelo/js/storage.js?v=11.4.0',
  '/duelo/icons/icon.svg',
  '/duelo/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('chispazo-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/') || !url.pathname.startsWith('/duelo/')) return;

  const isHtml = req.mode === 'navigate' || url.pathname === '/duelo/' || url.pathname.endsWith('/index.html');
  if (isHtml) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then((c) => c || caches.match('/duelo/')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached || caches.match('/duelo/'));
    })
  );
});
