import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { build, current, games } from '../scripts/stamp.js';

const pub = new URL('../public/', import.meta.url);
for (const g of games) {
  test(`${g}: stamp is fresh (npm run stamp)`, () => assert.equal(current(g), build(g)));
  test(`${g}: page is complete and loads nothing from other sites`, () => {
    const html = readFileSync(new URL(`${g}/index.html`, pub), 'utf8');
    assert.ok(html.includes(`data-game="${g}"`));
    assert.ok(html.includes('src="../shell.js"'));
    assert.doesNotMatch(html, /(src=|href=|url\()"?https?:\/\/(?!qwertycode\.github\.io)/);
    const m = JSON.parse(readFileSync(new URL(`${g}/manifest.webmanifest`, pub), 'utf8'));
    for (const i of m.icons) assert.ok(existsSync(new URL(`${g}/${i.src}`, pub)), i.src);
    for (const f of ['icon-180.png', 'og.png']) assert.ok(existsSync(new URL(`${g}/${f}`, pub)), f);
  });
}

test('games page: stamp is fresh (npm run stamp)', () => assert.equal(current(''), build('')));
test('games page: shows every game and can be installed', () => {
  const html = readFileSync(new URL('index.html', pub), 'utf8');
  for (const g of games) assert.ok(html.includes(`<a href="${g}/"><picture>`) && html.includes(`srcset="${g}/icon-512.png"`), g);
  const m = JSON.parse(readFileSync(new URL('manifest.webmanifest', pub), 'utf8'));
  for (const f of [...m.icons.map((i) => i.src), 'icon-180.png', 'og.png']) assert.ok(existsSync(new URL(f, pub)), f);
});
