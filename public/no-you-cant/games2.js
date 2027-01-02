// Games 11 to 30.
(function (root) {
  const { GX } = typeof module === 'undefined' ? root : require('./games.js'); if (typeof module !== 'undefined') require('./kit.js');
  const { def, clamp, lerp, C, E, R, L, P, T, BG, at, out, ease, tri, TAU, shuffle, one, row, col, hit, btns, face, guy, hand, stripes, floor, say } = GX, { sin, cos, PI, min, max, abs, hypot, atan2, sqrt, round } = Math;

  def('darts', 'hitting a bullseye', 'tap to throw', 2, true, (s, d, rnd, fx) => {
    const o = rnd() * 9, w = lerp(2.3, 3.2, d), A = 125, br = lerp(31, 24, d), cx = 240, cy = 370;
    return {
      br, aim: t => [cx + A * sin(t * w + o), cy + A * sin(t * w * 1.37 + o * 2)], hx: 0, hy: 0, f: 0,
      down() { if (s.f || s.t < .2) return;[s.hx, s.hy] = s.aim(s.t); s.f = .001; fx.snd('whoosh'); },
      update(dt) { if (s.f) { s.f += dt; if (s.f > .22 && !s.over) { const q = hypot(s.hx - cx, s.hy - cy); fx.snd('knock'); s.end(q < br, q < br ? 'dead centre.' : q < 60 ? 'the ring next to it.' : q > 175 ? 'the wall is fine, thanks.' : 'that hit the board, at least.'); } } },
      draw(c, V) {
        stripes(c, V, '#7a2f4f', '#853759', 80); C(c, cx + 10, cy + 16, 200, 'rgba(40,0,20,.35)'); C(c, cx, cy, 198, '#25304f');
        [[170, '#fff3dc'], [132, '#e0245e'], [96, '#fff3dc'], [62, '#1fb6a6'], [br, '#ffc93c']].forEach(q => C(c, cx, cy, q[0], q[1])); c.strokeStyle = 'rgba(37,48,79,.3)'; c.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .31; c.beginPath(); c.moveTo(cx + 62 * cos(a), cy + 62 * sin(a)); c.lineTo(cx + 170 * cos(a), cy + 170 * sin(a)); c.stroke(); }
        const dart = (x, y, z) => at(c, x, y, .5, () => { c.scale(z, z); P(c, [[-15, 66], [0, 44], [15, 66], [15, 96], [0, 82], [-15, 96]], '#3554e8'); R(c, -4, 24, 8, 50, 3, '#dfe6f5'); R(c, -7, 10, 14, 26, 5, '#ff9f1c'); P(c, [[-2, 12], [2, 12], [0, 0]], '#fff'); });
        if (!s.f) { const [x, y] = s.aim(s.t); c.strokeStyle = '#25304f'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, 21, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 21, 0, TAU); c.stroke(); C(c, x, y, 5, '#fff'); dart(240, 660, 1.2); } else { const u = min(1, s.f / .22); dart(lerp(240, s.hx, u), lerp(660, s.hy, u) - 60 * sin(u * PI), lerp(1.2, .8, u)); }
      }
    };
  });

  def('park', 'parking a car', 'hold to drive, let go to brake', 3, true, (s, d, rnd, fx) => {
    const D = 760 + rnd() * 500, m = lerp(25, 15, d), vm = lerp(400, 480, d), br = 460;
    return {
      D, m, vm, br, x: 0, v: 0, on: false, st: 0, limit: 9, t0: null, late: 'the lot is closing.',
      down() { if (s.st === 0) { s.st = 1; s.on = true; s.t0 = s.t; fx.snd('whoosh'); } }, up() { if (s.st !== 1) return; if (s.x < 14) { s.st = 0; s.x = s.v = 0; return; } s.st = 2; s.on = false; fx.snd('swish'); },
      update(dt) {
        if (s.st === 1) s.v = min(vm, s.v + 520 * dt); else if (s.st === 2) s.v = max(0, s.v - br * dt); s.x += s.v * dt; const e = s.x - D;
        if (e > m + 26 && !s.over) { s.v = 0; s.x = D + m + 26; s.bump = 1; fx.snd('bottle'); s.end(false, 'that was somebody’s car.'); } else if (s.st === 2 && s.v === 0) s.end(abs(e) <= m, abs(e) <= m ? 'perfectly parked.' : e < 0 ? (e > -130 ? 'sticking out a bit.' : 'that’s the road.') : 'kissed the bumper.');
      },
      draw(c, V) {
        BG(c, V, '#8fdcff'); const cam = s.x - 130; E(c, 400, 200, 140, 40, '#c8efff'); for (let i = Math.floor((V.L + cam * .4) / 130); i * 130 - cam * .4 < V.R; i++) { const h = 130 + (i * 71 % 5 + 5) % 5 * 34, x = i * 130 - cam * .4; R(c, x, 470 - h, 104, h + 10, 6, ['#ff9f7a', '#ffc98a', '#f27d9b'][(i % 3 + 3) % 3]); for (let k = 0; k < 6; k++) R(c, x + 18 + k % 2 * 42, 486 - h + (k >> 1) * 40, 26, 22, 3, '#fff6d8'); }
        floor(c, V, 470, '#5a6275', '#c9cede'); const X = x => x - cam;
        R(c, X(D) - 74 - m, 556, 148 + m * 2, 12, 2, '#fff'); R(c, X(D) - 74 - m, 490, 7, 76, 2, '#fff'); R(c, X(D) + 67 + m, 490, 7, 76, 2, '#fff'); T(c, 'P', X(D), 610, 44, '#fff');
        const car = (x, f, f2) => { E(c, x + 6, 552, 72, 9, 'rgba(0,0,0,.25)'); R(c, x - 64, 500, 128, 40, 14, f); c.fillStyle = f; c.beginPath(); c.moveTo(x - 42, 504); c.quadraticCurveTo(x - 34, 466, x - 12, 466); c.lineTo(x + 18, 466); c.quadraticCurveTo(x + 34, 470, x + 46, 504); c.fill(); R(c, x - 64, 524, 128, 16, 8, f2); P(c, [[x - 30, 500], [x - 20, 476], [x - 2, 476], [x - 2, 500]], '#d8f6ff'); P(c, [[x + 5, 500], [x + 5, 476], [x + 18, 476], [x + 32, 500]], '#d8f6ff'); for (const q of [-36, 36]) { C(c, x + q, 540, 16, '#25304f'); C(c, x + q, 540, 7, '#c9cede'); } C(c, x + 58, 514, 5, '#ffe9a8'); };
        car(X(D) - 150 - m, '#9aa4bd', '#7f89a3'); car(X(D) + 150 + m, '#4a9df0', '#2f7ccc'); car(X(s.x), '#e0245e', '#b81649');
        for (let i = Math.floor((V.L + cam) / 120); i * 120 - cam < V.R; i++) R(c, i * 120 - cam, 690, 60, 9, 3, '#fff'); const left = max(0, D - s.x); if (X(D) > 440) { R(c, 330, 380, 126, 52, 12, '#3554e8'); T(c, `P  ${round(left / 20)} m`, 393, 407, 26, '#fff'); }
      }
    };
  });

  def('pour', 'pouring a drink', 'hold to pour. stop at the line.', 2, true, (s, d, rnd, fx) => {
    const goal = .5 + rnd() * .36, tol = lerp(.036, .024, d), T0 = lerp(2.5, 1.7, d), drip = .05;
    return {
      goal, tol, lv: 0, v: 0, st: 0, drip, rate: 1 / T0,
      down() { if (s.st === 0) { s.st = 1; s.p0 = s.t; } }, up() { if (s.st !== 1) return; if (s.t - s.p0 < .2) { s.st = 0; return; } s.st = 2; s.rest = drip; },
      update(dt) { if (s.st === 1) { if (s.t - s.p0 > .18) s.lv += dt / T0; if (s.lv > 1) { s.lv = 1; s.st = 3; s.end(false, 'it’s on the floor now.'); } } else if (s.st === 2) { const q = min(s.rest, dt / T0); s.rest -= q; s.lv += q; if (s.rest <= 0) { s.st = 3; s.w = s.t; } } else if (s.st === 3 && s.w && s.t - s.w > .3) { const e = s.lv - goal; s.end(abs(e) <= tol, abs(e) <= tol ? 'a professional.' : e < 0 ? 'I paid for a full one.' : 'over the line.'); } },
      draw(c, V) {
        stripes(c, V, '#1d6b73', '#20767f', 70, 660); floor(c, V, 660, '#a85f2e', '#c87a42'); const gx = 150, gw = 180, gt = 330, gh = 320, y = gt + gh - 14 - (gh - 24) * s.lv, tp = s.st === 1 ? 1 : 0;
        at(c, 330, 210, lerp(.25, -1.95, s.pt = lerp(s.pt ?? 0, tp, .2)), () => { R(c, -30, -60, 60, 150, 14, '#e0245e'); R(c, 4, -60, 26, 150, 12, '#b81649'); R(c, -14, -100, 28, 50, 6, '#e0245e'); R(c, -17, -112, 34, 14, 4, '#ffc93c'); R(c, -30, -14, 60, 50, 0, '#fff3dc'); });
        if (s.st === 1 && s.t - s.p0 > .12) R(c, 226, 250, 12, y - 246, 4, '#ff9f1c'); if (s.st === 2) R(c, 226, lerp(y, 260, s.rest / drip), 12, 30, 5, '#ff9f1c');
        E(c, 250, 664, 110, 12, 'rgba(60,20,0,.3)'); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(gx, gt, gw, gh, [6, 6, 22, 22]); c.fill(); c.save(); c.beginPath(); c.roundRect(gx + 10, gt, gw - 20, gh - 12, [0, 0, 16, 16]); c.clip(); if (s.lv > 0) { c.fillStyle = '#ffb02e'; c.fillRect(gx, y, gw, 400); c.fillStyle = '#f29412'; c.fillRect(gx + 120, y, gw, 400); c.fillStyle = '#fff3dc'; c.fillRect(gx, y, gw, min(16, s.lv * 90)); for (let i = 0; i < 8; i++) { const q = (s.t * .5 + i * .37) % 1; C(c, gx + 30 + i * 53 % 120, lerp(640, y + 20, q), 4, 'rgba(255,255,255,.6)'); } } c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(gx + 18, gt + 12, 8, gh - 50);
        const ly = gt + gh - 14 - (gh - 24) * goal, th = (gh - 24) * tol; R(c, gx - 22, ly - th, gw + 44, th * 2, 3, 'rgba(255,255,255,.55)'); R(c, gx - 30, ly - 2, gw + 60, 4, 2, '#fff'); P(c, [[gx - 34, ly], [gx - 56, ly - 13], [gx - 56, ly + 13]], '#fff');
      }
    };
  });

  def('stack', 'stacking three boxes', 'tap to drop', 2, true, (s, d, rnd, fx) => {
    const tol = lerp(36, 25, d), w = 120, h = 84, F = ['#ff7a4d', '#3554e8', '#1fb6a6', '#ffc93c'];
    return {
      n: 1, tow: [240], fall: null, lean: null, tol, sp: () => lerp(2.1, 2.9, d) + s.n * .22, cx: t => 240 + 150 * sin(t * s.sp()), by: 690,
      down() { if (s.fall || s.lean || s.t < .25) return; s.fall = { x: s.cx(s.t), y: 210 }; fx.snd('pop'); },
      update(dt) { const f = s.fall; if (f) { f.v = (f.v || 200) + 2600 * dt; f.y += f.v * dt; const top = s.by - h * (s.n + .5); if (f.y >= top) { const e = f.x - s.tow[s.n - 1]; fx.snd('kick'); fx.shake(4); if (abs(e) > tol) { s.lean = { x: f.x, y: top, a: 0, k: abs(e) < w ? e < 0 ? -1 : 1 : 0 }; s.fall = null; s.end(false, abs(e) < w ? 'it wobbled. it fell.' : 'you missed the whole tower.'); } else { s.tow.push(f.x); s.n++; s.fall = null; s.t = rnd() * 3; if (s.n === 4) s.end(true, 'and it holds.'); } } } if (s.lean) { const q = s.lean; q.a += q.k * dt * 4; q.x += q.k * dt * 170; q.v = (q.v || 0) + 1400 * dt; q.y = min(760, q.y + q.v * dt); } },
      draw(c, V) {
        BG(c, V, '#ffd9a0'); E(c, 240, 420, 400, 260, '#ffe3b5'); floor(c, V, s.by, '#8a5a8c', '#a06fa2'); const box = (x, y, i, a = 0) => at(c, x, y, a, () => { R(c, -w / 2, -h / 2, w, h, 6, F[i]); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(w / 2 - 34, -h / 2 + 2, 34, h - 4); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(-12, -h / 2, 24, h); face(c, 0, 4, 18, '#fff3dc', s.lean ? -1 : 0); });
        E(c, 250, s.by + 4, 90, 10, 'rgba(50,10,50,.3)'); s.tow.forEach((x, i) => box(x, s.by - h * (i + .5), i)); const x = s.cx(s.t); L(c, V.L, 128, V.R, 128, 12, '#25304f'); if (s.n < 4 && !s.lean) { const q = s.fall ? s.fall.x : x; R(c, q - 26, 118, 52, 22, 6, '#e0245e'); L(c, q, 138, q, 166, 5, '#25304f'); if (s.fall) box(q, s.fall.y, s.n); else box(q, 210, s.n); } if (s.lean) box(s.lean.x, s.lean.y, s.n, s.lean.a);
      }
    };
  });

  def('toast', 'making toast', 'tap when it’s golden', 1, true, (s, d, rnd, fx) => {
    const T0 = lerp(5, 3.4, d) * (.85 + rnd() * .35), a = .56, b = a + lerp(.15, .11, d), mix = (p, q, u) => `rgb(${p.map((v, i) => round(lerp(v, q[i], u))).join()})`, tone = u => u < .6 ? mix([255, 244, 220], [226, 150, 62], u / .6) : mix([226, 150, 62], [38, 24, 20], (u - .6) / .4);
    return {
      T0, a, b, q: 0, pop: 0,
      down() { if (s.pop || s.t < .4) return; s.pop = .001; fx.snd('bottle'); },
      update(dt) { if (!s.pop) { s.q = min(1, (s.t / T0) ** 1.25); if (s.q >= 1) { s.pop = .001; fx.snd('bottle'); } } else { s.pop += dt; if (s.pop > .5) s.end(s.q >= a && s.q <= b, s.q < a ? 'that’s just warm bread.' : s.q <= b ? 'golden.' : s.q < .85 ? 'a bit too done.' : 'that’s coal.'); } },
      draw(c, V) {
        stripes(c, V, '#a7e3d3', '#b5eadb', 60, 620); floor(c, V, 620, '#f4f8ff', '#fff'); const up = s.pop ? 150 * sin(min(1, s.pop / .5) * PI * .62) : 0;
        const slice = (x, y, z, f) => { R(c, x - 74 * z, y - 50 * z, 148 * z, 130 * z, 18 * z, '#a8652a'); C(c, x - 44 * z, y - 46 * z, 32 * z, '#a8652a'); C(c, x + 44 * z, y - 46 * z, 32 * z, '#a8652a'); R(c, x - 50 * z, y - 76 * z, 100 * z, 40 * z, 10 * z, '#a8652a'); R(c, x - 62 * z, y - 42 * z, 124 * z, 112 * z, 12 * z, f); C(c, x - 42 * z, y - 42 * z, 22 * z, f); C(c, x + 42 * z, y - 42 * z, 22 * z, f); R(c, x - 44 * z, y - 63 * z, 88 * z, 40 * z, 8 * z, f); };
        E(c, 252, 636, 180, 16, 'rgba(0,60,60,.2)'); R(c, 90, 350, 300, 276, 40, '#e0245e'); slice(240, 480 - up, 1.06, tone(s.q)); if (!s.pop) for (const y of [440, 490, 540]) { c.globalAlpha = .75; R(c, 168, y, 144, 5, 2, '#ff7a1a'); c.globalAlpha = 1; } c.fillStyle = '#e0245e'; c.beginPath(); c.roundRect(90, 350, 300, 276, 40); c.roundRect(150, 394, 180, 176, 16); c.fill('evenodd'); R(c, 330, 380, 40, 210, 16, '#b81649'); R(c, 372, 430 + (s.pop ? 0 : 60), 34, 22, 8, '#25304f'); c.strokeStyle = '#ffd0dc'; c.lineWidth = 6; c.beginPath(); c.roundRect(150, 394, 180, 176, 16); c.stroke();
        R(c, 30, 200, 128, 118, 16, '#fff'); slice(94, 252, .42, tone((a + b) / 2)); T(c, 'like this', 94, 302, 20, '#25304f'); if (s.q > .72) for (let i = 0; i < 4; i++) { const k = (s.t * .7 + i * .25) % 1; C(c, 210 + i * 20 + 12 * sin(s.t * 3 + i), 370 - k * 130, 12 + k * 16, `rgba(70,80,90,${(1 - k) * .4})`); }
      }
    };
  });

  def('odd', 'spotting the odd one', 'tap the one that’s different', 1, false, (s, d, rnd, fx) => {
    const n = d < .35 ? 4 : 5, k = rnd() * n * n | 0, kind = rnd() * 3 | 0, z = 400 / n, pos = i => [40 + z * (i % n + .5), 210 + z * ((i / n | 0) + .5)];
    return {
      k, pos, n, limit: lerp(4.2, 3, d), late: 'it was right there.',
      down(x, y) { const i = Math.floor((x - 40) / z), j = Math.floor((y - 210) / z); if (i < 0 || j < 0 || i >= n || j >= n || s.t < .1) return; s.sel = j * n + i; s.end(s.sel === k, s.sel === k ? 'good eyes.' : 'that one is perfectly normal.'); },
      draw(c, V) { BG(c, V, '#ff8f5a'); for (let i = -2; i < 14; i++) E(c, V.L + i * 90, V.T + (i % 3) * 300 + 80, 60, 60, '#ff9d6d'); R(c, 24, 194, 432, 432, 30, 'rgba(120,40,0,.16)'); for (let i = 0; i < n * n; i++) { const [x, y] = pos(i), q = i === k, show = s.over && q; if (show) C(c, x, y, z * .5, '#fff'); face(c, x, y, z * .38 + (show ? 3 * sin(s.t * 12) : 0), '#ffc93c', kind === 0 && q ? 0 : 1, kind === 1 ? (q ? -1 : 1) : 0); if (kind === 2) { const g = q ? -1 : 1; L(c, x - g * z * .2, y - z * .2, x - g * z * .06, y - z * .17, 3.5, '#25304f'); } } }
    };
  });

  def('simon', 'repeating after me', 'watch, then repeat', 2, false, (s, d, rnd, fx) => {
    const n = round(lerp(4, 6, d)), st = lerp(.5, .33, d), seq = []; while (seq.length < n) { const q = rnd() * 4 | 0; if (q !== seq[seq.length - 1] || rnd() < .25) seq.push(q); } const F = [['#e0245e', '#ff86a8'], ['#3554e8', '#93a8ff'], ['#ffc93c', '#fff0b8'], ['#1fb6a6', '#8df0e2']], pos = i => [145 + i % 2 * 190, 325 + (i >> 1) * 190];
    return {
      seq, pos, i: 0, lit: -1, lt: 0, go: false, k: -1,
      down(x, y) { if (!s.go) return; const q = [0, 1, 2, 3].find(i => abs(pos(i)[0] - x) < 95 && abs(pos(i)[1] - y) < 95); if (q === undefined) return; s.lit = q; s.lt = .2; if (q !== seq[s.i]) return s.end(false, `it was ${['red', 'blue', 'yellow', 'green'][seq[s.i]]}.`); fx.snd('n' + q); s.i++; if (s.i === n) s.end(true, `${n} out of ${n}.`); },
      update(dt) { s.lt -= dt; if (s.lt < 0 && s.go) s.lit = -1; if (!s.go) { const k = Math.floor((s.t - .5) / st); if (k !== s.k && k >= 0) { s.k = k; if (k < n) { s.lit = seq[k]; fx.snd('n' + s.lit); } else { s.lit = -1; s.go = true; s.t0 = s.t; s.limit = n * .9 + 1.5; } } if (k >= 0 && k < n && (s.t - .5) % st > st * .72) s.lit = -1; } }, t0: null,
      draw(c, V) { BG(c, V, '#2b2350'); C(c, 240, 420, 235, '#3a3068'); for (let i = 0; i < 4; i++) { const [x, y] = pos(i), on = s.lit === i; R(c, x - 86, y - 78, 172, 172, 34, 'rgba(0,0,0,.35)'); R(c, x - 86, y - 86 + (on ? 5 : 0), 172, 172, 34, on ? F[i][1] : F[i][0]); if (!on) R(c, x - 70, y - 72, 60, 14, 7, 'rgba(255,255,255,.28)'); } C(c, 240, 420, 46, '#2b2350'); T(c, s.go ? `${s.i}/${n}` : 'watch', 240, 422, s.go ? 32 : 24, '#fff'); }
    };
  });

  def('sheep', 'counting sheep', 'count the jumps, then tap the number', 2, false, (s, d, rnd, fx) => {
    const bl = d > .4 && rnd() < .7, n = round(lerp(7, 12, d) + rnd() * 2), js = []; let t = .5; for (let i = 0; i < n; i++) { js.push({ t, b: bl && rnd() < .35, h: 130 + rnd() * 90 }); t += lerp(.42, .28, d) * (.45 + rnd() * 1.1); }
    const N = js.filter(q => !q.b).length, endT = t + .9, o = rnd() * 3 | 0, lab = [0, 1, 2].map(i => String(N + i - o)), B = row(lab);
    return {
      N, B, right: o, hint: bl ? 'count only the white ones' : undefined, t0: null,
      down(x, y) { if (s.t < endT) return; const i = hit(B, x, y); if (i < 0) return; s.sel = i; s.end(i === o, i === o ? `${N}. and still awake.` : `there were ${N}.`); },
      update() { const k = js.filter(q => q.t < s.t).length; if (k !== s.k) { s.k = k; if (k) fx.snd('swish'); } if (s.t > endT && s.t0 === null) { s.t0 = s.t; s.limit = 3.5; } },
      draw(c, V) {
        BG(c, V, '#1c2a5e'); C(c, 390, 200, 46, '#fff3c4'); C(c, 372, 190, 40, '#1c2a5e'); for (let i = 0; i < 30; i++) C(c, V.L + (i * 137) % (V.R - V.L), V.T + (i * 89) % 420, 1.5 + i % 3 * .7, '#c8d4ff'); E(c, 240, 760, 460, 260, '#2c5f4a'); E(c, 240, 790, 480, 250, '#357256');
        for (const x of [180, 240, 300]) R(c, x - 9, 440, 18, 90, 5, '#d79a5b'); R(c, 160, 458, 160, 14, 5, '#e8b377'); R(c, 160, 494, 160, 14, 5, '#e8b377');
        for (const q of js) { const u = (s.t - q.t) / .9; if (u < 0 || u > 1) continue; const x = lerp(-70, 550, u), y = 480 - q.h * 4 * u * (1 - u), f = q.b ? '#7a83ad' : '#fff', g = q.b ? '#5f6893' : '#dfe6f5'; at(c, x, y, lerp(-.35, .35, u), () => { for (const l of [-22, -8, 12, 24]) L(c, l, 14, l + (u < .5 ? -8 : 8), 36, 7, '#25304f'); E(c, 3, 5, 42, 28, g); for (const a of [[-26, -2, 18], [-8, -14, 20], [14, -12, 20], [28, 0, 16], [0, 4, 24]]) C(c, a[0], a[1], a[2], f); E(c, 46, -10, 15, 12, '#25304f', .3); C(c, 50, -13, 3, '#fff'); }); }
        if (s.t > endT) { say(c, bl ? 'how many white ones?' : 'how many?', 240, 330, 40); btns(c, B, s, o, 46); }
      }
    };
  });

  def('sneak', 'sneaking past a dog', 'hold to walk. freeze when it wakes.', 1, true, (s, d, rnd, fx) => {
    const ph = []; let t = .9 + rnd() * .5; const tell = lerp(.42, .27, d); for (let i = 0; i < 14; i++) { const w = .7 + rnd() * .6; ph.push([t, t + tell, t + tell + w]); t += tell + w + lerp(1, .65, d) + rnd() * 1.1; }
    return {
      ph, x: 30, on: false, goal: 440, limit: 13, late: 'the dog had time to grow old.', mode: t => { for (const p of ph) { if (t < p[0]) return 0; if (t < p[1]) return 1; if (t < p[2]) return 2; } return 0; },
      down() { s.on = true; }, up() { s.on = false; },
      update(dt) { const m = s.mode(s.t); if (m !== s.m) { s.m = m; if (m === 1) fx.snd('tick'); if (m === 2) fx.snd('thud'); s.g = 0; } if (s.over) return; if (s.on) { s.x += 100 * dt; if (m === 2 && (s.g += dt) > .05) s.end(false, 'it saw you move.'); } if (s.x > s.goal) s.end(true, 'not a sound.'); },
      draw(c, V) {
        BG(c, V, '#37306b'); R(c, 60, 170, 130, 170, 8, '#4c4390'); R(c, 72, 182, 106, 146, 4, '#8fa0ff'); c.fillStyle = '#4c4390'; c.fillRect(120, 182, 9, 146); c.fillRect(72, 250, 106, 9); floor(c, V, 600, '#a8652a', '#c07d3c'); R(c, 404, 330, 120, 272, 8, '#ffc93c'); R(c, 416, 344, 110, 258, 4, '#fff0b8'); E(c, 240, 616, 170, 18, '#e0245e'); const m = s.mode(s.t);
        at(c, 250, 560, 0, () => { E(c, 0, 20, 96, 42, '#c98345'); E(c, 20, 32, 84, 28, '#b06d33'); L(c, 88, 14, 120, 4 + (m ? 0 : 6 * sin(s.t * 3)), 14, '#c98345'); const hy = m === 2 ? -44 : m === 1 ? -16 : 2 + 3 * sin(s.t * 2.4); E(c, -62, hy, 42, 36, '#dd9a58'); E(c, -86, hy + 12, 24, 17, '#f2c48f'); E(c, -104, hy + 5, 8, 6, '#25304f'); E(c, -36, hy - 4 - (m ? 16 : 0), 13, 26, '#8a5228', m ? -.5 : .3); if (m === 2) { C(c, -74, hy - 8, 8, '#fff'); C(c, -52, hy - 8, 8, '#fff'); C(c, -76, hy - 8, 4, '#111'); C(c, -54, hy - 8, 4, '#111'); } else { L(c, -80, hy - 8, -68, hy - 8, 3.5, '#25304f'); L(c, -58, hy - 8, -46, hy - 8, 3.5, '#25304f'); } });
        if (m === 0) { const k = s.t % 1.6 / 1.6; T(c, 'z', 176 - k * 26, 500 - k * 70, 30 + k * 20, `rgba(255,255,255,${1 - k})`); } if (m === 1) T(c, '?', 190, 480, 62, '#ffc93c'); if (m === 2) T(c, '!', 190, 450, 76, '#ff3b5c');
        guy(c, s.x, 690 + (s.on ? 0 : 0), 1.15, { shirt: '#25304f', pants: '#111a33', hair: '#111a33', step: s.on && !s.over ? sin(s.t * 13) : 0, mood: s.over && !s.over.win ? -1 : 0 });
      }
    };
  });

  def('wire', 'having a steady hand', 'drag the ring. don’t touch the wire.', 3, false, (s, d, rnd, fx) => {
    const a = lerp(62, 82, d), b = lerp(12, 24, d), o = rnd() * 6, o2 = rnd() * 6, Y0 = 690, Y1 = 190, rr = lerp(32, 25, d), w = y => { const e = clamp((Y0 - y) / 60, 0, 1) * clamp((y - Y1) / 40, 0, 1); return 240 + e * (a * sin(y / 74 + o) + b * sin(y / 29 + o2)); };
    return {
      w, rr, Y0, Y1, x: 240, y: Y0, g: null, limit: lerp(10, 7.5, d), t0: null, late: 'steady, but slow.',
      down(x, y) { s.g = [x, y]; s.t0 ??= s.t; }, up() { s.g = null; },
      move(x, y) { if (!s.g) return; const dx = x - s.g[0], dy = y - s.g[1], n = max(1, Math.ceil(hypot(dx, dy) / 4)); s.g = [x, y]; for (let i = 0; i < n; i++) { s.x += dx / n; s.y = min(Y0, s.y + dy / n); if (s.y <= Y1) { s.end(true, 'surgeon.'); return; } let m = 1e9; for (let k = -14; k <= 14; k += 2) m = min(m, hypot(s.x - w(s.y + k), k)); if (m > rr - 6) { s.zap = 1; fx.snd('bottle'); s.end(false, 'bzzt.'); return; } } },
      draw(c, V) {
        BG(c, V, '#16324f'); c.strokeStyle = '#1d3f62'; c.lineWidth = 2; for (let x = Math.floor(V.L / 40) * 40; x < V.R; x += 40) { c.beginPath(); c.moveTo(x, V.T); c.lineTo(x, V.B); c.stroke(); } for (let y = Math.floor(V.T / 40) * 40; y < V.B; y += 40) { c.beginPath(); c.moveTo(V.L, y); c.lineTo(V.R, y); c.stroke(); }
        R(c, 190, 700, 100, 34, 8, '#ffc93c'); R(c, 190, 146, 100, 34, 8, '#4ade5b'); const ln = (q, f) => { c.strokeStyle = f; c.lineWidth = q; c.lineCap = 'round'; c.beginPath(); for (let y = 710; y >= 170; y -= 5) y === 710 ? c.moveTo(w(y), y) : c.lineTo(w(y), y); c.stroke(); }; ln(13, '#8d4c20'); ln(8, '#ff9f5a');
        const z = s.zap && s.t % .1 < .05; c.strokeStyle = z ? '#fff' : '#e0245e'; c.lineWidth = 8; c.beginPath(); c.ellipse(s.x, s.y, rr + 2, rr * .55, 0, 0, TAU); c.stroke(); L(c, s.x + rr, s.y, s.x + rr + 44, s.y + 26, 12, z ? '#fff' : '#b81649'); if (s.zap) for (let i = 0; i < 7; i++) { const g = i * .9 + s.t * 20; L(c, s.x + 30 * cos(g), s.y + 30 * sin(g), s.x + 58 * cos(g + .2), s.y + 58 * sin(g + .2), 5, '#ffe14d'); }
      }
    };
  });

  def('road', 'crossing a road', 'tap to hop', 2, true, (s, d, rnd, fx) => {
    const H = 84, Y0 = 690, lanes = [0, 1, 2, 3, 4].map(i => ({ v: (i % 2 ? -1 : 1) * lerp(110, 200, d) * (.75 + rnd() * .8), gap: lerp(390, 320, d) * (.9 + rnd() * .35), o: rnd() * 400, f: one(['#e0245e', '#3554e8', '#ffc93c', '#fff', '#ff7a4d'], rnd) }));
    return {
      lanes, n: 0, p: 0, H, near(i, t, m) { const q = lanes[i], x = ((240 - q.o - q.v * t) % q.gap + q.gap) % q.gap; return min(x, q.gap - x) < m; }, limit: lerp(11, 9, d), late: 'rush hour won.',
      down() { if (s.p < s.n || s.n >= 6 || s.t < .15) return; s.n++; fx.snd('pop'); },
      update(dt) { if (s.over) return; s.p = min(s.n, s.p + dt / .11); const l = round(s.p) - 1; if (l >= 0 && l < 5 && s.near(l, s.t, 54)) { s.flat = true; fx.snd('splat'); s.end(false, 'flat.'); } else if (s.p >= 6) s.end(true, 'why, though?'); },
      draw(c, V) {
        BG(c, V, '#6fce5e'); c.fillStyle = '#565d70'; c.fillRect(V.L, Y0 - H * 5.5, V.R - V.L, H * 5); for (let i = 1; i < 5; i++) for (let x = Math.floor(V.L / 70) * 70; x < V.R; x += 70) R(c, x, Y0 - H * (i + .5) - 3, 36, 6, 2, '#fff'); for (let i = 0; i < 14; i++) E(c, V.L + i * 97 % (V.R - V.L), i % 2 ? 748 : 160, 18, 8, '#5cb94c');
        const bird = () => at(c, 240, Y0 - H * s.p - 16 * sin((s.p % 1) * PI), 0, () => { if (s.flat) { E(c, 0, 0, 40, 16, '#fff'); C(c, 0, -2, 9, '#e0245e'); return; } E(c, 4, 10, 24, 18, 'rgba(0,0,0,.22)'); E(c, 0, 0, 23, 25, '#fff'); E(c, -20, 2, 9, 15, '#dfe6f5'); E(c, 20, 2, 9, 15, '#dfe6f5'); C(c, 0, -14, 13, '#fff'); P(c, [[-6, -24], [6, -24], [0, -36]], '#ff9f1c'); E(c, 0, -12, 4, 10, '#e0245e'); });
        if (s.flat) bird(); lanes.forEach((q, i) => { const y = Y0 - H * (i + 1); for (let x = ((q.o + q.v * s.t) % q.gap + q.gap) % q.gap - q.gap * 3; x < V.R + 80; x += q.gap) { if (x < V.L - 80) continue; at(c, x, y, 0, () => { c.scale(q.v < 0 ? -1 : 1, 1); R(c, -46, -20, 96, 48, 14, 'rgba(0,0,0,.25)'); R(c, -48, -25, 96, 48, 14, q.f); R(c, -48, 6, 96, 17, 8, 'rgba(0,0,0,.14)'); R(c, 8, -19, 18, 36, 6, '#25304f'); R(c, -32, -17, 12, 32, 5, '#25304f'); C(c, 44, -15, 5, '#fff6c8'); C(c, 44, 13, 5, '#fff6c8'); }); } }); if (!s.flat) bird();
      }
    };
  });

  def('rps', 'rock, paper, scissors', 'wait for the hand, then beat it', 1, false, (s, d, rnd, fx) => {
    const k = rnd() * 3 | 0, lose = d > .3 && rnd() < lerp(.3, .6, d), right = lose ? (k + 2) % 3 : (k + 1) % 3, t1 = 1.75 + rnd() * .5; let B = null; const nm = ['rock', 'paper', 'scissors'];
    return {
      k, right, t1, hint: lose ? 'wait for the hand, then LOSE' : undefined, t0: null, limit: lerp(1.25, .9, d), late: 'say something!', B: B = row(['', '', ''], 650, 136, 130),
      down(x, y) { const i = hit(B, x, y); if (i < 0) return; s.sel = i; if (s.t < t1) return s.end(false, 'too early. that’s cheating.'); s.end(i === right, i === right ? (lose ? 'a perfect loss.' : `${nm[i]}. yes.`) : lose ? 'I said lose.' : `${nm[i]} against ${nm[k]}?`); },
      update() { if (s.t > t1 && s.t0 === null) { s.t0 = s.t; fx.snd('clap'); } const q = Math.floor(s.t / .55); if (q !== s.q && s.t < t1) { s.q = q; fx.snd('tick'); } },
      draw(c, V) { stripes(c, V, '#8b5cf6', '#986df8', 120); C(c, 240, 340, 170, '#a985fb'); const sh = s.t > t1, b = sh ? 0 : abs(sin(s.t / .55 * PI)) * 46; hand(c, sh ? k : 0, 240, 330 - b, 2.5, '#d99564', PI); if (lose) say(c, 'LOSE this one', 240, 548, 36, '#ffe14d'); B.forEach((q, i) => q.label = (x, y) => hand(c, i, x, y + 12, .82)); btns(c, B, s, s.over ? right : -1); }
    };
  });

  def('rope', 'skipping a rope', 'tap to jump', 1, true, (s, d, rnd, fx) => {
    const n = round(lerp(5, 8, d)), P0 = lerp(1.1, .85, d), hits = []; let t = P0 * 1.25; for (let i = 0; i < n; i++) { hits.push(t); t += P0 * lerp(1, .68, i / n) * (d > .5 && rnd() < .3 ? .88 : 1); }
    return {
      hits, n, k: 0, j: null, jl: .41, ph(t) { let a = hits[0] - P0, i = 0; while (i < n && hits[i] < t) a = hits[i++]; return i < n ? (t - a) / (hits[i] - a) : 1; },
      down() { if (s.j === null || s.t - s.j > s.jl) { s.j = s.t; fx.snd('pop'); } },
      update() { if (s.over || s.k >= n) return; if (s.t >= hits[s.k]) { const u = s.j === null ? -1 : (s.t - s.j) / s.jl; fx.snd('swish'); if (u > .1 && u < .9) { s.k++; if (s.k === n) s.end(true, `${n} jumps.`); } else s.end(false, s.k ? `tripped after ${s.k}.` : 'the rope won.'); } },
      draw(c, V) {
        BG(c, V, '#5fd0f5'); C(c, 400, 190, 54, '#ffe14d'); E(c, 120, 230, 90, 28, '#a5e6fb'); floor(c, V, 620, '#ff9a8a', '#ffb3a6'); c.fillStyle = '#ff8b7a'; for (let x = Math.floor(V.L / 110) * 110; x < V.R; x += 110) c.fillRect(x, 634, 8, 300);
        const a = s.over ? 0 : s.ph(s.t) * TAU, y = 500 + 130 * cos(a), fr = cos(a) > 0 ? sin(a) < 0 : false, rp = () => { c.strokeStyle = '#e0245e'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(66, 530); c.bezierCurveTo(130, 530 + (y - 500) * 1.35, 350, 530 + (y - 500) * 1.35, 414, 530); c.stroke(); };
        guy(c, 44, 650, 1.1, { shirt: '#ffc93c' }); guy(c, 436, 650, 1.1, { shirt: '#1fb6a6', flip: true, hair: '#2b1a12', skin: '#c98556' }); const u = s.j === null ? 2 : (s.t - s.j) / s.jl, h = u < 1 ? 74 * sin(u * PI) : 0; if (sin(a) > 0) rp(); E(c, 244, 650, 34 - h * .15, 8, 'rgba(120,30,20,.3)'); guy(c, 240, 650 - h, 1.3, { shirt: '#3554e8', arm: h / 90, hair: '#e07b2c', mood: s.over && !s.over.win ? -1 : 1 }); if (sin(a) <= 0) rp(); say(c, `${s.k}/${n}`, 240, 290, 64);
      }
    };
  });

  def('nothing', 'doing nothing', 'don’t touch the screen', 1, false, (s, d, rnd, fx) => {
    const T0 = lerp(7, 9.5, d), baits = shuffle([0, 1, 2, 3], rnd).slice(0, d < .4 ? 2 : 3), seg = (T0 - 2.9) / baits.length;
    return {
      T0, down() { if (s.t < .5) return; s.end(false, s.t > T0 - 2.3 ? 'that was still the game.' : 'you had one job.'); }, update() { if (s.t > T0) s.end(true, 'a natural talent.'); const k = Math.floor((s.t - .7) / seg); if (k !== s.k) { s.k = k; if (k >= 0 && k < baits.length) fx.snd('pop'); } },
      draw(c, V) {
        BG(c, V, '#f3d9ff'); E(c, 240, 500, 330, 300, '#f9e9ff'); floor(c, V, 620, '#c79be0', '#d6b0ea'); E(c, 240, 640, 120, 14, 'rgba(70,20,90,.2)'); R(c, 130, 470, 220, 130, 40, '#ff7a4d'); R(c, 110, 530, 260, 90, 34, '#ff8f66'); E(c, 240, 470, 46, 40, '#fff'); C(c, 240, 430, 36, '#ffcf9f'); L(c, 224, 428, 234, 428, 4, '#25304f'); L(c, 246, 428, 256, 428, 4, '#25304f'); E(c, 240, 446, 7, 4 + 3 * sin(s.t * 2), '#b0553a'); R(c, 160, 486, 160, 90, 30, '#3554e8');
        const k = Math.floor((s.t - .7) / seg), u = ((s.t - .7) % seg) / seg, in_ = out(min(1, u * 6)) * (u > .88 ? 1 - (u - .88) / .12 : 1); if (k >= 0 && k < baits.length && s.t < T0 - 2.3) { const b = baits[k], y = 260;
          if (b === 0) { const z = in_ * (1 + .05 * sin(s.t * 9)); R(c, 240 - 120 * z, y - 50 * z + 8, 240 * z, 100 * z, 50 * z, '#8a1038'); R(c, 240 - 120 * z, y - 50 * z, 240 * z, 100 * z, 50 * z, '#e0245e'); T(c, 'TAP ME', 240, y + 2, 42 * z, '#fff'); }
          if (b === 1) { const yy = lerp(-120, 190, in_); R(c, 30, yy, 420, 100, 24, '#fff'); R(c, 50, yy + 20, 60, 60, 16, '#4ade5b'); T(c, 'Mom', 128, yy + 34, 26, '#25304f', 800, 'left'); T(c, 'tap here, it’s urgent', 128, yy + 68, 24, '#5a6275', 500, 'left'); }
          if (b === 2) { c.globalAlpha = in_; for (let i = 0; i < 8; i++) C(c, 240 + 34 * cos(i * .785 + s.t * 6), y - 20 + 34 * sin(i * .785 + s.t * 6), 4 + i * .8, '#25304f'); T(c, 'tap to skip', 240, y + 58, 32, '#25304f'); c.globalAlpha = 1; }
          if (b === 3) { const x = lerp(40, 440, u) + 20 * sin(s.t * 9), yy = y + 50 * sin(s.t * 3.3); for (let i = 0; i < 6; i++) L(c, x, yy, x + 30 * cos(i * 1.05 + sin(s.t * 20 + i) * .2), yy + 26 * sin(i * 1.05), 4, '#25304f'); C(c, x, yy, 17, '#25304f'); C(c, x - 6, yy - 5, 5, '#fff'); C(c, x + 6, yy - 5, 5, '#fff'); } }
        if (s.t > T0 - 2.3 && !s.over) { BG(c, V, '#000'); T(c, 'wow... you actually', 240, 330, 42, '#fff'); T(c, 'did that.', 240, 378, 42, '#fff'); if (s.t > T0 - 1.9) { R(c, 160, 470, 160, 74, 37, '#fff'); T(c, 'next', 240, 508, 34, '#000'); } }
      }
    };
  });

  def('bomb', 'defusing a bomb', 'read it. tap a wire.', 2, false, (s, d, rnd, fx) => {
    const F = { red: '#ff3b4e', blue: '#3f7bff', green: '#34c759', yellow: '#ffd23c', white: '#fff', pink: '#ff8fd0' }, w = shuffle(Object.keys(F), rnd).slice(0, 4), lv = d < .25 ? 0 : d < .65 ? 1 + (rnd() * 1 | 0) : 2; let k = rnd() * 4 | 0, a, b = '';
    if (lv === 0) a = `cut the ${w[k]} one`; else if (lv === 1) { if (rnd() < .5) { k = 1 + rnd() * 3 | 0; a = `cut the one`; b = `below ${w[k - 1]}`; } else { k = rnd() * 3 | 0; a = 'cut the one'; b = `above ${w[k + 1]}`; } } else { const r = shuffle([0, 1, 2, 3].filter(i => i !== k), rnd), e = r.find(i => i === 0 || i === 3), q = r.filter(i => i !== e); a = `not ${w[q[0]]}. not ${w[q[1]]}.`; b = `not the ${e === 0 ? 'top' : 'bottom'} one.`; }
    const ink = d > .35 ? F[one(Object.keys(F), rnd)] : '#7dff9a', wy = i => 480 + i * 62;
    return {
      k, wy, limit: lerp(5, 3.9, d), late: 'boom.',
      down(x, y) { const i = round((y - 480) / 62); if (i < 0 || i > 3 || y < 440 || s.t < .2) return; s.sel = i; fx.snd('slice'); if (i !== k) { s.boom = true; fx.snd('splat'); fx.shake(14); } s.end(i === k, i === k ? 'everyone lives.' : 'boom.'); }, update() { if (s.over && !s.over.win && !s.boom) { s.boom = true; fx.shake(14); fx.snd('splat'); } const q = Math.ceil((s.limit - s.t) * 2); if (q !== s.q && !s.over) { s.q = q; fx.snd('tick'); } },
      draw(c, V) {
        BG(c, V, '#3d4460'); for (let i = -6; i < 20; i++) P(c, [[i * 80 + V.L, V.B], [i * 80 + 40 + V.L, V.B], [i * 80 + 440 + V.L, V.T], [i * 80 + 400 + V.L, V.T]], '#434b6a'); R(c, 40, 170, 400, 570, 34, '#1c2136'); R(c, 40, 160, 400, 564, 34, '#2b3250'); R(c, 66, 186, 348, 210, 18, '#0d1424'); T(c, a, 240, b ? 226 : 246, 36, ink); if (b) T(c, b, 240, 270, 36, ink); T(c, max(0, s.limit - s.t).toFixed(1), 240, 346, 62, '#ff3b4e');
        w.forEach((q, i) => { const y = wy(i); R(c, 62, y - 16, 34, 32, 6, '#8b93b5'); R(c, 384, y - 16, 34, 32, 6, '#8b93b5'); const cut = s.sel === i; c.strokeStyle = F[q]; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); if (cut) { c.moveTo(92, y); c.quadraticCurveTo(160, y + 8, 200, y + 24); c.moveTo(388, y); c.quadraticCurveTo(320, y + 8, 280, y + 24); } else { c.moveTo(92, y); c.bezierCurveTo(190, y - 18, 290, y + 18, 388, y); } c.stroke(); }); if (s.boom) { const z = out(min(1, (s.bt = (s.bt || 0) + .06))); C(c, 240, 430, 420 * z, '#ffc93c'); C(c, 240, 430, 320 * z, '#ff7a1a'); C(c, 240, 430, 190 * z, '#fff3dc'); T(c, 'boom', 240, 430, 90 * z, '#e0245e'); }
      }
    };
  });

  def('fly', 'swatting a fly', 'tap the fly. you get one swing.', 2, false, (s, d, rnd, fx) => {
    const rr = lerp(50, 40, d), pts = [[240, 300, 0, 0]]; let t = .7; for (let i = 0; i < 40; i++) { const l = pts[pts.length - 1]; let x, y; do { x = 70 + rnd() * 340; y = 190 + rnd() * 400; } while (hypot(x - l[0], y - l[1]) < 90); const fl = .2; pts.push([x, y, t, t + fl]); t += fl + lerp(.62, .42, d) + rnd() * .35; }
    return {
      rr, at2(t) { let i = 0; while (i < 40 && pts[i + 1] && pts[i + 1][2] < t) i++; const q = pts[i], p = pts[max(0, i - 1)], u = i ? clamp((t - q[2]) / (q[3] - q[2]), 0, 1) : 1; return [lerp(p[0], q[0], u) + 26 * sin(u * 9) * (1 - u), lerp(p[1], q[1], u), u]; }, h: null, limit: 9, late: 'it lives here now.',
      down(x, y) { if (s.h || s.t < .3) return; s.h = [x, y]; s.ht = s.t; fx.snd('swish'); },
      update() { if (s.h && !s.over && s.t - s.ht > .07) { const [x, y] = s.at2(s.t), q = hypot(x - s.h[0], y - s.h[1]); s.dead = q < rr + 14 ? [x, y] : null; fx.snd('clap'); fx.shake(6); s.end(!!s.dead, s.dead ? 'rest in peace.' : q < 110 ? 'so close. it’s laughing.' : 'you hit the wall.'); } },
      draw(c, V) {
        stripes(c, V, '#ffe08f', '#ffe7a6', 64, 650); floor(c, V, 650, '#58a89a', '#6fbfb0'); R(c, 290, 200, 140, 170, 6, '#c98345'); R(c, 302, 212, 116, 146, 2, '#8fdcff'); face(c, 360, 290, 40, '#ffb3c9', 1); E(c, 110, 560, 70, 18, 'rgba(0,0,0,.08)');
        const fly = (x, y, u, dead) => at(c, x, y, dead ? PI : .2 * sin(s.t * 3), () => { const f = u < 1 && !dead ? sin(s.t * 90) * .7 : .3; E(c, -12, -9, 15, 7, 'rgba(255,255,255,.85)', -.6 - f); E(c, 12, -9, 15, 7, 'rgba(255,255,255,.85)', .6 + f); E(c, 0, 0, 10, 14, '#25304f'); C(c, -5, -13, 5, '#e0245e'); C(c, 5, -13, 5, '#e0245e'); }); if (!s.dead) { const [x, y, u] = s.at2(s.t); fly(x, y, u); }
        if (s.h) { const [x, y] = s.h, z = lerp(1.5, 1, out(min(1, (s.t - s.ht) / .07))); at(c, x, y, -.25, () => { c.scale(z, z); R(c, -7, 50, 14, 420, 7, '#25304f'); R(c, -rr, -rr, rr * 2, rr * 2 + 14, 16, 'rgba(224,36,94,.9)'); c.strokeStyle = '#ff8fb3'; c.lineWidth = 3; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 16, -rr + 8); c.lineTo(i * 16, rr + 4); c.moveTo(-rr + 8, i * 16); c.lineTo(rr - 8, i * 16); c.stroke(); } }); if (s.dead) fly(...s.dead, 1, true); }
      }
    };
  });

  def('strike', 'bowling a strike', 'tap to place. tap to roll.', 3, true, (s, d, rnd, fx) => {
    const pr = 10, BR = 23, o = rnd(), w = lerp(.62, .85, d);
    const pins = []; for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) pins.push({ x: 240 + (j - i / 2) * 46, y: 300 - i * 40, vx: 0, vy: 0, k: false });
    return {
      pins, st: 0, b: { x: 240, y: 690, vx: 0, vy: 0 }, px: t => 160 + 160 * tri(t * w + o), pa: t => lerp(-.17, .17, tri(t * w * 1.25 + o)),
      down() { if (s.t < .2) return; if (s.st === 0) { s.b.x = s.px(s.t); s.st = 1; s.t = .2; fx.snd('pop'); } else if (s.st === 1) { s.a = s.pa(s.t); s.b.vx = 950 * sin(s.a); s.b.vy = -950 * cos(s.a); s.st = 2; s.rt = 0; fx.snd('whoosh'); } },
      update(dt) {
        if (s.st !== 2) return; s.rt += dt; const b = s.b; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > 330 && (b.x < 130 || b.x > 350)) { b.vx = 0; b.x = b.x < 240 ? 118 : 362; }
        const col = (p, q, r, m) => { const dx = q.x - p.x, dy = q.y - p.y, D = hypot(dx, dy); if (D >= r || !D) return; const nx = dx / D, ny = dy / D, v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v <= 0) return; const J = 1.75 * v / (1 / m + 1); p.vx -= J / m * nx; p.vy -= J / m * ny; q.vx += J * nx; q.vy += J * ny; if (!q.k) { q.k = true; q.sp = rnd() * 2 - 1; fx.snd('knock'); } if (m === 1 && !p.k) { p.k = true; p.sp = 1; } };
        for (const q of pins) { col(b, q, BR + pr, 5); } for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i !== j && pins[i].k) col(pins[i], pins[j], pins[j].k ? 22 : 25, 1);
        for (const q of pins) if (q.k) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 118 || q.x > 362) q.vx *= -.6, q.x = clamp(q.x, 118, 362); const f = max(0, 1 - 1.6 * dt); q.vx *= f; q.vy *= f; q.r = (q.r || 0) + dt * q.sp * 12; }
        if (s.rt > 1.75) { const n = pins.filter(q => q.k).length; s.end(n === 10, n === 10 ? 'all ten.' : n ? `${n} out of 10.` : 'gutter ball.'); }
      },
      draw(c, V) {
        BG(c, V, '#2a1f5c'); R(c, 92, V.T - 20, 296, V.B - V.T + 40, 0, '#1b143f'); R(c, 130, V.T - 20, 220, V.B - V.T + 40, 0, '#f2b872'); for (let x = 130; x < 350; x += 27.5) { c.fillStyle = (x / 27.5 | 0) % 2 ? '#eeb068' : '#f6c284'; c.fillRect(x, V.T, 27.5, V.B - V.T); } for (let i = -2; i < 3; i++) P(c, [[240 + i * 36 - 7, 520 + abs(i) * 16], [240 + i * 36 + 7, 520 + abs(i) * 16], [240 + i * 36, 498 + abs(i) * 16]], '#c8641e'); c.fillStyle = '#25304f'; c.fillRect(130, 628, 220, 6);
        const ball = () => { const b = s.b, x = s.st ? b.x : s.px(s.t); E(c, x + 7, b.y + 9, BR, BR, 'rgba(80,30,0,.3)'); C(c, x, b.y, BR, '#3554e8'); C(c, x - 7, b.y - 8, 7, '#7f97ff'); const r = b.y / 9; C(c, x + 5, b.y + 6 * sin(r), 3.5, '#1a2a80'); C(c, x - 3, b.y + 6 * sin(r + .9), 3.5, '#1a2a80'); };
        if (s.st < 2) { const x = s.st ? s.b.x : s.px(s.t), a = s.st ? s.pa(s.t) : 0; if (s.st) at(c, x, 690, a, () => { for (let i = 0; i < 6; i++) C(c, 0, -50 - i * 34, 5, '#e0245e'); P(c, [[-15, -248], [15, -248], [0, -276]], '#e0245e'); }); } for (const q of [...pins].sort((a, b) => a.y - b.y)) { E(c, q.x + 4, q.y + 5, 13, 9, 'rgba(80,30,0,.28)'); at(c, q.x, q.y, q.k ? 1.4 + (q.r || 0) : 0, () => { E(c, 0, -8, 11, 17, '#fff'); E(c, 0, -28, 7, 10, '#fff'); R(c, -6, -23, 12, 5, 1, '#e0245e'); E(c, 5, -6, 5, 13, '#dfe3f2'); }); } ball();
      }
    };
  });

  def('bin', 'a wastebasket shot', 'flick it in. mind the wind.', 1, false, (s, d, rnd, fx) => {
    const wind = (rnd() < .5 ? -1 : 1) * lerp(1, 5, d) * (.6 + rnd() * .6), bx = 130 + rnd() * 220, hw = lerp(33, 24, d), W = wind * 17, Y = 330;
    return {
      bx, hw, W, pts: [], f: 0, land: a => 240 + Math.tan(a) * (690 - Y) + W,
      throw(a) { s.a = a; s.x1 = clamp(s.land(a), -100, 580); s.f = .001; fx.snd('whoosh'); },
      down(x, y) { if (!s.f) s.pts = [[x, y]]; }, move(x, y) { if (!s.f && s.pts.length) s.pts.push([x, y]); }, up() { const q = s.pts; s.pts = []; if (s.f || q.length < 2) return; const a = q[0], b = q[q.length - 1]; if (a[1] - b[1] < 50) return; s.throw(atan2(b[0] - a[0], a[1] - b[1])); },
      update(dt) { if (s.f) { s.f += dt; if (s.f > .8 && !s.over) { const e = s.x1 - bx, w = abs(e) < hw; fx.snd(w ? 'net' : 'knock'); s.end(w, w ? 'two points.' : abs(e) < hw + 16 ? 'off the rim.' : (e > 0) === (wind > 0) ? 'blame the wind.' : 'you overdid it.'); } } },
      draw(c, V) {
        stripes(c, V, '#9ad7c5', '#a6dfce', 110, 430); floor(c, V, 430, '#e7cfa8', '#f1ddbc'); const fx_ = wind > 0 ? 42 : 438, g = wind > 0 ? 1 : -1; R(c, fx_ - 6, 250, 12, 190, 4, '#25304f'); E(c, fx_, 442, 34, 9, '#25304f'); C(c, fx_, 230, 46, '#dfe6f5'); C(c, fx_, 230, 38, '#b9c6da'); for (let i = 0; i < 3; i++) at(c, fx_, 230, s.t * 14 * g + i * 2.09, () => E(c, 0, -19, 10, 18, '#3554e8')); C(c, fx_, 230, 8, '#25304f');
        for (let i = 0; i < 4; i++) { const u = (s.t * (.5 + abs(wind) * .14) + i * .27) % 1, x = lerp(fx_ + 50 * g, fx_ + 380 * g, u); c.globalAlpha = sin(u * PI) * .8; L(c, x, 200 + i * 26, x + 34 * g, 200 + i * 26, 4, '#fff'); c.globalAlpha = 1; } T(c, `${wind > 0 ? '→' : '←'} ${abs(wind).toFixed(1)}`, 240, 160, 44, '#25304f');
        const bin = k => { if (k) { E(c, bx, Y, hw + 6, 14, '#5a1230'); return; } P(c, [[bx - hw - 6, Y], [bx + hw + 6, Y], [bx + hw - 4, Y + 100], [bx - hw + 4, Y + 100]], '#e0245e'); P(c, [[bx + 8, Y], [bx + hw + 6, Y], [bx + hw - 4, Y + 100], [bx + 6, Y + 100]], '#b81649'); c.strokeStyle = '#ff86a8'; c.lineWidth = 6; c.beginPath(); c.ellipse(bx, Y, hw + 6, 14, 0, 0, PI); c.stroke(); };
        const u = clamp(s.f / .8, 0, 1), z = lerp(1, .55, u), x = s.f ? lerp(240, s.x1 - W, u) + W * u * u : 240, w = s.over && s.over.win, y = s.f ? lerp(690, Y, u) - 240 * sin(u * PI) * .9 + (s.f > .8 ? min(w ? 70 : 100, (s.f - .8) * 520) : 0) : 690, pap = () => at(c, x, y, s.f * 9, () => { c.scale(z, z); P(c, [[-34, -8], [-20, -32], [6, -36], [32, -18], [35, 12], [14, 34], [-16, 32], [-36, 14]], '#fff'); P(c, [[6, -36], [32, -18], [35, 12], [14, 34], [10, 2]], '#dfe3ee'); L(c, -20, -10, 4, 2, 3, '#c5cbdb'); L(c, 2, 4, -8, 22, 3, '#c5cbdb'); });
        E(c, bx + 8, Y + 102, hw + 10, 9, 'rgba(90,50,0,.25)'); bin(1); if (w) { pap(); bin(0); } else { bin(0); pap(); }
      }
    };
  });

  def('coin', 'sliding a coin', 'flick it to the edge, not off it', 2, false, (s, d, rnd, fx) => {
    const Z = lerp(96, 68, d), Y0 = 680, E0 = 180, mu = 900;
    return {
      Z, Y0, E0, y: Y0, x: 240, v: 0, st: 0, pts: [], dist: v => 110 + 640 * clamp(Math.log(v / 400) / Math.log(8), 0, 1.05),
      go(v) { s.to = Y0 - s.dist(v); s.T = lerp(.5, .95, clamp(v / 3000, 0, 1)); s.st = 1; s.k = 0; fx.snd('putt'); },
      down(x, y, t) { if (!s.st) s.pts = [[x, y, t]]; }, move(x, y, t) { if (!s.st && s.pts.length) s.pts.push([x, y, t]); },
      up() { const q = s.pts; s.pts = []; if (s.st || q.length < 2) return; let v = 0; for (let i = 1; i < q.length; i++) { let j = i - 1; while (j > 0 && q[i][2] - q[j][2] < .05) j--; const dt = q[i][2] - q[j][2]; if (dt > .012) v = max(v, (q[j][1] - q[i][1]) / dt); } if (v > 260 && q[0][1] - min(...q.map(a => a[1])) > 40) s.go(v); },
      update(dt) { if (s.st === 1) { s.k = min(1, s.k + dt / s.T); s.y = lerp(Y0, s.to, 1 - (1 - s.k) ** 2); if (s.y < E0) { s.st = 2; s.fv = 0; fx.snd('whoosh'); } else if (s.k >= 1) { const q = s.y - E0; s.st = 3; s.end(q < Z, q < Z ? 'right on the edge.' : `${round((q - Z) / 9) || 1} inches short.`); } } if (s.st === 2) { s.fv += dt; if (s.fv > .35) s.end(false, 'and it’s gone.'); } },
      draw(c, V) { BG(c, V, '#26335e'); E(c, 240, 130, 300, 60, '#2e3d6e'); P(c, [[70, E0], [410, E0], [480, V.B], [0, V.B]], '#b86e36'); P(c, [[70, E0], [410, E0], [416, E0 + 20], [64, E0 + 20]], '#d58a4c'); for (let i = 0; i < 5; i++) L(c, 130 + i * 55, E0 + 26, 60 + i * 90, V.B, 3, '#a65f2b'); const w = y => 170 + 70 * (y - E0) / 620; P(c, [[240 - w(E0), E0], [240 + w(E0), E0], [240 + w(E0 + Z), E0 + Z], [240 - w(E0 + Z), E0 + Z]], 'rgba(255,201,60,.85)'); const f = s.st === 2 ? s.fv : 0, r = lerp(40, 27, (Y0 - s.y) / 500) * (1 - f); if (s.st !== 2) E(c, s.x + 5, s.y + 9, r, r * .62, 'rgba(60,20,0,.35)'); at(c, s.x, s.y - 120 * f + 600 * f * f, 0, () => { E(c, 0, 6, r, r * .62, '#c98c0a'); E(c, 0, 0, r, r * .62, '#ffd23c'); E(c, 0, 0, r * .74, r * .44, '#f2b61f'); T(c, '1', 0, 1, r * .72, '#fff3c4'); }); }
    };
  });

  def('broom', 'balancing a broom', 'drag left and right to keep it up', 3, false, (s, d, rnd, fx) => {
    const K = lerp(3.2, 4.1, d), T0 = lerp(5, 7, d);
    return {
      T0, a: (rnd() < .5 ? -1 : 1) * .07, w: 0, x: 240, tx: 240, v: 0, g: null, go: 0, kick: 1.6 + rnd(),
      down(x) { s.g = x; s.go = s.go || s.t; }, move(x) { if (s.g !== null) { s.tx = clamp(s.tx + x - s.g, 50, 430); s.g = x; } }, up() { s.g = null; },
      update(dt) { if (!s.go) { if (s.t > 1.6) s.go = s.t; return; } const v = (s.tx - s.x) * 15, ac = clamp((v - s.v) / dt, -9000, 9000); s.v = v; s.x += v * dt; s.w += (K * sin(s.a) - ac / 330 * cos(s.a)) * dt; s.w *= 1 - .35 * dt; s.a += s.w * dt; if (s.t - s.go > s.kick) { s.kick += 1.7; s.w += (rnd() < .5 ? -1 : 1) * lerp(.09, .17, d); } if (s.over) return; if (abs(s.a) > 1.05) { fx.snd('bottle'); s.end(false, `${(s.t - s.go).toFixed(1)} seconds of glory.`); } else if (s.t - s.go > T0) s.end(true, 'the broom respects you.'); },
      draw(c, V) { stripes(c, V, '#ffb3c9', '#ffc0d3', 100, 690); floor(c, V, 690, '#7d6bd6', '#9484e3'); const u = s.go ? clamp((s.t - s.go) / T0, 0, 1) : 0; c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(240, 190, 44, 0, TAU); c.stroke(); c.strokeStyle = '#3554e8'; c.beginPath(); c.arc(240, 190, 44, -PI / 2, -PI / 2 + TAU * u); c.stroke(); T(c, max(0, T0 - (s.go ? s.t - s.go : 0)).toFixed(0), 240, 192, 36, '#25304f'); at(c, s.x, 636, clamp(s.a, -1.5, 1.5), () => { R(c, -6, -330, 12, 330, 5, '#c98345'); R(c, 1, -330, 5, 330, 3, '#a8652a'); R(c, -40, -356, 80, 34, 10, '#e0245e'); P(c, [[-40, -352], [40, -352], [56, -430], [-56, -430]], '#ffc93c'); for (let i = -2; i < 3; i++) L(c, i * 15, -358, i * 21, -424, 3, '#e0a51a'); }); E(c, s.x + 4, 700, 60, 9, 'rgba(40,20,90,.25)'); at(c, s.x, 672, 0, () => { R(c, -30, -6, 60, 50, 22, '#ffcf9f'); R(c, -7, -38, 15, 44, 7, '#ffcf9f'); R(c, -34, 34, 68, 90, 10, '#3554e8'); }); }
    };
  });
})(typeof module === 'undefined' ? window : module.exports);
