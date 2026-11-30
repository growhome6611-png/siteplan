const CACHE_NAME = '__CACHE_NAME__';
const APP_PATHS = __APP_PATHS__;
const appPaths = new Set(APP_PATHS);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_PATHS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then((keys) => Promise.all(keys
      .filter((key) => key.startsWith('siteplan-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key))))
  ]));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(caches.open(CACHE_NAME).then(async (cache) =>
      (await cache.match('/index.html')) || fetch(request)));
  } else if (appPaths.has(url.pathname)) {
    event.respondWith(caches.open(CACHE_NAME).then(async (cache) =>
      (await cache.match(url.pathname)) || fetch(request)));
  }
});

self.addEventListener('message', (event) => {
  if (event.data === 'SITEPLAN_ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
