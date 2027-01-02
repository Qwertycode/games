// Shared parts for the later games: a wrapper with a time limit, answer buttons, little people and hands.
(function (root) {
  const { GAMES: G, GX } = typeof module === 'undefined' ? root : require('./games.js'), { clamp, lerp, C, E, R, L, P, T, BG, at, out, TAU } = GX, { sin, cos, PI, min, max, abs } = Math;
  // make() returns {update, draw, down, move, up, limit, t0, ...}. s.end(win, msg) finishes the game.
  const def = (id, name, hint, tier, key, make) => {
    G[id] = {
      name, hint, tier, key, make(d, rnd, fx) {
        const s = { t: 0, over: null, d, t0: 0, late: 'too slow.', end(win, msg) { if (s.over) return; s.over = { win, msg }; fx.snd(win ? 'ok' : 'thud'); if (!win) fx.shake(5); } };
        const o = make(s, d, rnd, fx), up = o.update || (() => { }), dr = o.draw; Object.assign(s, o);
        s.update = dt => { s.t += dt; up(dt); if (s.limit && s.t0 !== null && !s.over && !s.hold && s.t - s.t0 > s.limit) s.end(false, s.late); };
        s.draw = (c, V) => { dr(c, V); if (s.limit && s.t0 !== null && !s.over) { const u = clamp(1 - (s.t - s.t0) / s.limit, 0, 1); R(c, 90, 768, 300, 14, 7, 'rgba(0,0,0,.28)'); if (u > .03) R(c, 90, 768, 300 * u, 14, 7, u < .3 ? '#ff3b5c' : '#fff'); } };
        for (const k of ['down', 'move', 'up']) { const f = o[k]; if (f) s[k] = (x, y, t) => { if (!s.over) f(x, y, t); }; }
        return s;
      }
    };
  };
  const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const one = (a, rnd) => a[rnd() * a.length | 0];
  // a row (or column) of answer buttons
  const row = (labels, y = 640, w = 132, h = 96, gap = 16) => labels.map((label, i) => ({ label, w, h, x: 240 + (i - (labels.length - 1) / 2) * (w + gap), y }));
  const col = (labels, y, w = 380, h = 84, gap = 16) => labels.map((label, i) => ({ label, w, h, x: 240, y: y + i * (h + gap) }));
  const hit = (b, x, y) => b.findIndex(q => abs(x - q.x) < q.w / 2 + 6 && abs(y - q.y) < q.h / 2 + 6);
  const btns = (c, b, s, right, size = 38, ink = '#25304f') => b.forEach((q, i) => {
    const on = s.sel !== undefined, f = !on ? '#fff' : i === right ? '#4ade5b' : i === s.sel ? '#ff3b5c' : '#fff'; R(c, q.x - q.w / 2, q.y - q.h / 2 + 7, q.w, q.h, 20, 'rgba(0,0,0,.25)'); R(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 20, f); if (typeof q.label === 'function') q.label(q.x, q.y); else T(c, q.label, q.x, q.y + 2, size, ink);
  });
  const face = (c, x, y, r, f, mood = 1, look = 0) => { C(c, x, y, r, f); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); E(c, x + r * .5, y + r * .35, r, r * 1.05, 'rgba(0,0,0,.1)'); C(c, x - r * .12, y - r * .1, r * .9, f); c.restore(); C(c, x - r * .32 + look * r * .12, y - r * .1, r * .1, '#25304f'); C(c, x + r * .32 + look * r * .12, y - r * .1, r * .1, '#25304f'); c.strokeStyle = '#25304f'; c.lineWidth = max(2, r * .09); c.lineCap = 'round'; c.beginPath(); if (mood > 0) c.arc(x, y + r * .15, r * .36, .25, PI - .25); else if (mood < 0) c.arc(x, y + r * .72, r * .36, PI + .35, TAU - .35); else { c.moveTo(x - r * .3, y + r * .4); c.lineTo(x + r * .3, y + r * .4); } c.stroke(); };
  // a small person. o: shirt, pants, skin, hair, arm (raise 0..1), step (leg phase), mood
  const guy = (c, x, y, z, o = {}) => at(c, x, y, o.rot || 0, () => {
    c.scale(z * (o.flip ? -1 : 1), z); const st = o.step || 0, sk = o.skin || '#ffcf9f', sh = o.shirt || '#e0245e';
    L(c, -9, -42, -11 + st * 16, -4, 13, o.pants || '#25304f'); L(c, 9, -42, 11 - st * 16, -4, 13, o.pants || '#25304f'); E(c, -7 + st * 16, -3, 12, 6, '#fff'); E(c, 15 - st * 16, -3, 12, 6, '#fff');
    const ar = o.arm ?? 0; L(c, -18, -84, -30 - ar * 6, lerp(-54, -124, ar), 11, sk); R(c, -23, -94, 46, 56, 15, sh); c.save(); c.beginPath(); c.roundRect(-23, -94, 46, 56, 15); c.clip(); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(6, -94, 30, 60); c.restore(); L(c, 18, -84, 30 + ar * 6, lerp(-54, -124, ar), 11, sk);
    face(c, 0, -116, 23, sk, o.mood ?? 1, .8); c.fillStyle = o.hair || '#5a3217'; c.beginPath(); c.arc(0, -119, 24, PI * .98, TAU); c.fill();
  });
  const hand = (c, k, x, y, z, f = '#ffcf9f', rot = 0) => at(c, x, y, rot, () => { // 0 rock, 1 paper, 2 scissors
    c.scale(z, z); const sh = 'rgba(120,50,0,.28)'; R(c, -18, 24, 36, 34, 8, '#3554e8');
    if (k === 1) [-27, -10, 8, 25].forEach((q, i) => R(c, q - 8, [-52, -64, -62, -48][i], 16, 60, 8, f)); if (k === 2) { at(c, -10, -14, -.28, () => R(c, -8, -50, 16, 56, 8, f)); at(c, 10, -14, .28, () => R(c, -8, -50, 16, 56, 8, f)); }
    R(c, -36, -16, 72, 50, 20, f); if (k !== 1) for (const q of k ? [8, 25] : [-25, -8, 8, 25]) R(c, q - 8, -24, 16, 30, 8, f), L(c, q + 9, -14, q + 9, 2, 2, sh); at(c, -34, 8, k === 1 ? -.9 : .5, () => R(c, -8, -24, 16, 38, 8, f)); c.fillStyle = sh; c.fillRect(-18, 28, 36, 4);
  });
  const stripes = (c, V, a, b, w = 96, y1 = null) => { BG(c, V, a); c.fillStyle = b; for (let x = Math.floor(V.L / w) * w; x < V.R; x += w) c.fillRect(x, V.T, w / 2, (y1 ?? V.B) - V.T); };
  const floor = (c, V, y, a, b) => { c.fillStyle = a; c.fillRect(V.L, y, V.R - V.L, V.B - y); c.fillStyle = b; c.fillRect(V.L, y, V.R - V.L, 14); };
  const say = (c, s, x, y, size, f = '#fff') => T(c, s, x, y, size, f, 800);
  Object.assign(GX, { def, shuffle, one, row, col, hit, btns, face, guy, hand, stripes, floor, say });
})(typeof module === 'undefined' ? window : module.exports);
