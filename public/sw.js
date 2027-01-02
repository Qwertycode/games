// Written by `npm run stamp`. Everything is cached on the first visit, so the page opens with no network.
const PREFIX = 'launcher-', VERSION = PREFIX + 'da102952d86a';
const FILES = ["./","icon-180.png","icon-192.png","icon-512.png","icon-maskable.png","launcher.js","manifest.webmanifest","shell.js","last-car-running/icon-512.png","no-you-cant/icon-512.png","pug-walks-human/icon-512.png","wobbly-penguin/icon-512.png","wobbly-penguin/baloo-2-latin-700-normal.woff2","wobbly-penguin/baloo-2-latin-800-normal.woff2"];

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
  // a game that has no worker of its own yet also comes here: leave it to the network, and with no network go back to the list
  const { href } = new URL(e.request.url.split(/[?#]/)[0]), home = new URL('./', location).href;
  if (e.request.mode === 'navigate' ? href !== home : !FILES.some((f) => new URL(f, location).href === href)) {
    if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => Response.redirect(home)));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(VERSION), key = e.request.mode === 'navigate' ? './' : e.request;
    const hit = await cache.match(key, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok) e.waitUntil(cache.put(key, res.clone())); // heals a cache that something else has emptied
    return res;
  })());
});
