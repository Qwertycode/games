// Writes sw.js of each game and of the games page ('') with the list of its files and a version made from their contents.
// Run after any change in public/, or phones will keep the old game. `--check` only compares (used by the test).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
// public/lab/ holds rough trials: published, but not games yet, so no list, no cache, no launcher
export const games = readdirSync(pub, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'lab').map((d) => d.name).sort();

const own = (dir) => readdirSync(pub + dir, { withFileTypes: true }).filter((d) => d.isFile() && !d.name.startsWith('.') && !['sw.js', 'og.png'].includes(d.name)).map((d) => d.name).sort();

export function build(game) {
  const files = own(game);
  // the games page also shows the icons of all games and borrows a font
  if (!game) files.push(...games.map((g) => `${g}/icon-512.png`), ...own('wobbly-penguin').filter((f) => f.endsWith('.woff2')).map((f) => `wobbly-penguin/${f}`));
  const hash = createHash('sha256');
  for (const f of game ? [...files.map((f) => `${game}/${f}`), 'shell.js'] : files) hash.update(f).update(readFileSync(pub + f));
  const list = ['./', ...(game ? ['../shell.js'] : []), ...files.filter((f) => f !== 'index.html')];
  return `// Written by \`npm run stamp\`. Everything is cached on the first visit, so the ${game ? 'game' : 'page'} opens with no network.
const PREFIX = '${game || 'launcher'}-', VERSION = PREFIX + '${hash.digest('hex').slice(0, 12)}';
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
${game ? '' : `  // a game that has no worker of its own yet also comes here: leave it to the network, and with no network go back to the list
  const { href } = new URL(e.request.url.split(/[?#]/)[0]), home = new URL('./', location).href;
  if (e.request.mode === 'navigate' ? href !== home : !FILES.some((f) => new URL(f, location).href === href)) {
    if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => Response.redirect(home)));
    return;
  }
`}  e.respondWith((async () => {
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

const sw = (game) => `${pub}${game ? `${game}/` : ''}sw.js`;
export const current = (game) => existsSync(sw(game)) ? readFileSync(sw(game), 'utf8') : '';
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const g of [...games, '']) { writeFileSync(sw(g), build(g)); console.log('stamped', g || 'games page'); }
