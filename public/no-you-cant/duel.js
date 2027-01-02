// A challenge link carries a whole run: how many wins, which games and the seed of their variants.
// #c-<wins>-<seed>-<one letter per game>[-<wins it answers>[x if the friend gave up]]. Letters follow the order of GAMES: add new games at the end.
(function (root) {
  const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, b) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 1, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); return (h ^ h >>> 13) >>> 0; };
  const pack = (r, all) => `c-${r.n}-${r.seed.toString(36)}-${r.ids.map(i => A[all.indexOf(i)]).join('')}${r.p === undefined ? '' : '-' + r.p + (r.gave ? 'x' : '')}`;
  const unpack = (s, all) => {
    const m = /^#?c-(\d{1,2})-([0-9a-z]{1,7})-([0-9A-Za-z]{1,62})(?:-(\d{1,2})(x)?)?$/.exec(s || ''); if (!m) return null;
    const n = +m[1], seed = parseInt(m[2], 36), ids = [...m[3]].map(q => all[A.indexOf(q)]), p = m[4] === undefined ? undefined : +m[4];
    return n <= all.length && seed <= 0xFFFFFFFF && ids.every(Boolean) && new Set(ids).size === ids.length && (ids.length === n || ids.length === n + 1) && !(p > all.length) ? { n, seed, ids, p, ...(m[5] && { gave: true }) } : null;
  };
  root.DUEL = { rng, mix, pack, unpack };
})(typeof module === 'undefined' ? window : module.exports);
