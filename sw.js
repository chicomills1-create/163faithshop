// 16:3 Faith — app-shell service worker.
// Wrapper filing packet (2026-11-29): minimal app-shell SW for TWA quality
// criteria + Apple 4.2 pre-cure. Same-origin GETs only; API and media hosts
// are never intercepted. Navigations are network-first with the cached shell
// as offline fallback; images/fonts are stale-while-revalidate.
// CACHE CURE (2026-12-22, v3): app code (JS/CSS) is NETWORK-FIRST — v2
// served it stale-while-revalidate, and because hub/shell URLs only change
// when build-stamp.json is bumped, any deploy that skipped the stamp left
// phones executing the previous build (founder's phone showed the old
// Label design hours after the new records.js was live). Network-first
// makes code propagate on the next load regardless of stamp discipline;
// the cache remains only as the offline fallback. The VERSION bump purges
// every v2 cache entry on activate.
const VERSION = 'faith-shell-v3';
const SHELL = [
  '/',
  '/index.html',
  '/assets/css/shell.css',
  '/manifest.json',
  '/icons/pwa-icon-192.png',
  '/icons/pwa-icon-512.png',
  '/icons/apple-touch-icon-180.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  if (/\.(?:css|js)$/.test(url.pathname)) {
    // App code: network-first. Fresh bytes win whenever the phone is
    // online; the cached copy is only the offline fallback, and a
    // successful fetch refreshes it for that fallback.
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  if (/\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const network = fetch(req)
          .then((res) => {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
            return res;
          })
          .catch(() => hit);
        return hit || network;
      })
    );
  }
});
