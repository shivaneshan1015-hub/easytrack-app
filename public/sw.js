// App-shell service worker for the whole app (scope "/").
// - Precaches the entry pages and icons on install so the app can cold-start offline.
// - Same-origin GETs: network-first, falling back to the last cached copy. This also caches
//   the hashed /_next/static chunks as they are used, so a page works offline after one visit.
// - Never touches /api/*, non-GET requests or cross-origin requests (Supabase etc.).
// Pages are static shells; all data comes from Supabase on the client, so caching HTML is safe.
const CACHE_NAME = 'easytrack-shell-v2';
const PRECACHE = ['/login', '/agent', '/dashboard', '/manifest.json', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          // Offline navigation to a page we haven't cached: serve the agent shell.
          if (request.mode === 'navigate') return caches.match('/agent').then((r) => r || caches.match('/login'));
          return Response.error();
        })
      )
  );
});
