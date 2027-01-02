// Written by `npm run stamp`. Everything is cached on the first visit, so the game opens with no network.
const PREFIX = 'pug-walks-human-', VERSION = PREFIX + '5fca97c0fd6a';
const FILES = ["./","../shell.js","baloo-2-latin-700-normal.woff2","baloo-2-latin-800-normal.woff2","i18n.js","icon-180.png","icon-192.png","icon-512.png","manifest.webmanifest","nunito-cyr.woff2","three.min.js"];

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  await cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
})()));

// other games live on the same address: touch only this game's caches
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== VERSION) await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION), key = e.request.mode === 'navigate' ? './' : e.request;
    const hit = await cache.match(key, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok) e.waitUntil(cache.put(key, res.clone())); // heals a cache that something else has emptied
    return res;
  })());
});
