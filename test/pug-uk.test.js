// Every line the pug game can show has a Ukrainian version.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../public/pug-walks-human/', import.meta.url);
const html = readFileSync(new URL('index.html', dir), 'utf8');
const { UK, FOOD, tr, count, setLang } = new Function('globalThis', 'module', `${readFileSync(new URL('i18n.js', dir), 'utf8')};return globalThis.PugText`)({}, undefined);
const key = (s) => s.replace(/\d+(\.\d+)?/g, '#');
const all = (re, s = html) => [...s.matchAll(re)].map((m) => m[1]);

test('pug-walks-human: every food has four Ukrainian forms', () => {
  const kinds = all(/\b([a-z]+)[:=]\{lv:[^}]*?n:\[/g);
  assert.ok(kinds.length > 95);
  for (const k of kinds) assert.equal(FOOD[k]?.length, 4, k);
});

test('pug-walks-human: every line is translated', () => {
  const lines = [
    ...all(/(?:tip|pop|talk)\('([^']+)'/g), ...all(/once\((?:'[^']+'|[^,']+\+b),(?:b<2\?)?'([^']+)'/g), ...all(/\btr\((?:[\w.]+\?)?'([^']+)'/g),
    ...all(/aria-label="([^"]+)"/g).filter((s) => !s.startsWith('Language')),
    ...all(/(?:name|note):'([^']+)'/g), ...all(/\['([^']+)',w=>/g), ...all(/\['([A-Z][^']+)',(?:\d|'#)/g),
    ...all(/talk\((?:a\?)?pick\((.+?)\)[,;)]/g).flatMap((s) => all(/'([A-Z][^']+)'/g, s)),
    ...all(/'([^']+)'/g, html.match(/const TIPS=\[(.+?)\];/)[1]),
  ];
  assert.ok(lines.length > 200, String(lines.length));
  assert.deepEqual(lines.filter((s) => /[a-z]/i.test(s) && !(key(s) in UK)), []);
});

test('pug-walks-human: numbers and plural forms', () => {
  assert.equal(tr('Opens at 1 star, you have 0'), 'Opens at 1 star, you have 0');
  setLang('uk');
  assert.equal(tr('Opens at 4 stars, you have 1'), 'Треба 4 зірки, у тебе 1');
  assert.equal(tr('12.5 kg'), '12,5 кг');
  assert.deepEqual([1, 3, 11, 25].map((n) => count('apple', {}, n)), ['1 яблуко', '3 яблука', '11 яблук', '25 яблук']);
});
