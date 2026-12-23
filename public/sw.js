// Van Lam Academy — Offline-Ready PWA Service Worker
const CACHE_NAME = 'vanlam-academy-cache-v2';
const CORE_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/map-bg.jpg',
  '/assets/map-suna.jpg',
  '/assets/map-ame.jpg',
  '/assets/icons/pwa-192.png',
  '/assets/icons/pwa-512.png',
  '/assets/icons/icon-ramen.png',
  '/assets/icons/icon-tower.png',
  '/assets/icons/icon-library.png',
  '/assets/icons/node-normal.png',
  '/assets/icons/node-active.png',
  '/assets/icons/node-locked.png',
  '/assets/icons/node-boss.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL).catch(() => {})),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Skip API calls and Vite dev HMR endpoints
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/@')) return;

  // Network-first for HTML navigation so updates land quickly, fallback to cache offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  // Cache-first for static game assets (images, audio, JS/CSS bundles)
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res.ok && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
        }
        return res;
      });
    }),
  );
});
