// Writes each game's sw.js with the list of its files and a version made from their contents.
// Run after any change in public/, or phones will keep the old game. `--check` only compares (used by the test).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
export const games = readdirSync(pub, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

export function build(game) {
  const files = readdirSync(pub + game).filter((f) => !f.startsWith('.') && f !== 'sw.js' && f !== 'og.png').sort();
  const hash = createHash('sha256');
  for (const f of [...files.map((f) => `${game}/${f}`), 'shell.js']) hash.update(f).update(readFileSync(pub + f));
  const list = ['./', '../shell.js', ...files.filter((f) => f !== 'index.html')];
  return `// Written by \`npm run stamp\`. Everything is cached on the first visit, so the game opens with no network.
const PREFIX = '${game}-', VERSION = PREFIX + '${hash.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(list)};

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
`;
}

export const current = (game) => existsSync(`${pub}${game}/sw.js`) ? readFileSync(`${pub}${game}/sw.js`, 'utf8') : '';
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const g of games) { writeFileSync(`${pub}${g}/sw.js`, build(g)); console.log('stamped', g); }
