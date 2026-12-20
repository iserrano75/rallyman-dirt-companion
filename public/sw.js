const CACHE_NAME = 'rallyman-dirt-v2';
const BASE_URL = self.registration.scope;
const STATIC_ASSETS = [
  BASE_URL,
  new URL('index.html', BASE_URL).href,
  new URL('manifest.webmanifest', BASE_URL).href,
  new URL('assets/cover-bg.jpg', BASE_URL).href,
  new URL('assets/favicon.png', BASE_URL).href,
  new URL('assets/icon-192.png', BASE_URL).href,
  new URL('assets/icon-512.png', BASE_URL).href,
  new URL('assets/apple-touch-icon.png', BASE_URL).href,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
          .catch(() => caches.match(new URL('index.html', BASE_URL).href));
    })
  );
});
