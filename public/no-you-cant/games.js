// Ten one-try mini games. Each make(d, rnd, fx) returns a small state object.
// d: 0 (first game of a run) .. 1 (last). Logic never touches the page, so bots can play it in node.
// A game ends by setting s.over = {win, msg}. Scene is 480x800; V is the visible area around it.
(function (root) {
  const I = typeof module === 'undefined' ? root : require('./i18n.js');
  const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, atan2, sqrt, PI } = Math;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), out = t => 1 - (1 - t) ** 3;
  const tri = t => { t = t % 1; return t < .5 ? t * 2 : 2 - t * 2; };

  // ---- drawing helpers
  const C = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); };
  const E = (c, x, y, a, b, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU); c.fill(); };
  const R = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const L = (c, x1, y1, x2, y2, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const P = (c, pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const T = (c, s, x, y, size, f, w = 800, al = 'center') => { s = I.tr(s); c.fillStyle = f; c.font = `${w} ${size}px Gabarito, Rubik, system-ui, sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; if (s.length > 9) { const q = c.measureText(s).width, m = al === 'center' ? 440 : 290; if (q > m) c.font = `${w} ${size * m / q}px Gabarito, Rubik, system-ui, sans-serif`; } c.fillText(s, x, y); };
  const BG = (c, V, f) => { c.fillStyle = f; c.fillRect(V.L, V.T, V.R - V.L, V.B - V.T); };
  const at = (c, x, y, rot, fn) => { c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore(); };

  const G = {};

  // ---------------------------------------------------------------- 1. cups
  G.cups = {
    name: 'the cup trick', hint: 'follow the ball, then tap its cup', tier: 2,
    make(d, rnd, fx) {
      const X = [92, 240, 388], Y = 470;
      const cups = [0, 1, 2].map(i => ({ slot: i, x: X[i], y: Y, lift: 0 }));
      const ball = cups[rnd() * 3 | 0];
      const n = 8 + Math.round(6 * d), trick = lerp(.1, .6, d); // trick: share of feints and three-cup turns
      const s = {
        t: 0, phase: 'show', k: 0, n, cups, ball, picked: null, over: null, mv: null,
        dur(k) { return lerp(lerp(.40, .27, d), lerp(.25, .165, d), k / (n - 1)); },
        next() {
          const at = i => cups.find(q => q.slot === i), a = rnd() * 3 | 0, r = rnd(), T = s.dur(s.k);
          if (r < trick / 2) { const q = rnd() < .5 ? 1 : 2; return { t: 0, T: T * 1.3, all: [0, 1, 2].map(i => ({ c: at(i), a: i, b: (i + q) % 3 })) }; }
          const b = (a + 1 + (rnd() * 2 | 0)) % 3; return { t: 0, T: r < trick ? T * .95 : T, fake: r < trick, all: [{ c: at(a), a, b, h: 52 }, { c: at(b), a: b, b: a, h: -44 }] };
        },
        update(dt) {
          s.t += dt;
          if (s.phase === 'show') {
            ball.lift = s.t < .25 ? out(s.t / .25) : s.t > .95 ? 1 - out(clamp((s.t - .95) / .25, 0, 1)) : 1;
            if (s.t > 1.35) { s.phase = 'mix'; s.t = 0; }
          } else if (s.phase === 'mix') {
            if (!s.mv) { if (s.k >= n) { s.phase = 'pick'; s.t = 0; fx.snd('ok'); return; } s.mv = s.next(); fx.snd('swish'); }
            const w = s.mv; w.t += dt; const u = clamp(w.t / w.T, 0, 1), h = sin(u * PI), e = w.fake ? .4 * h : ease(u);
            for (const q of w.all) { q.c.x = lerp(X[q.a], X[q.b], e); q.c.y = Y + (q.h ?? (abs(q.a - q.b) === 2 ? 56 : -40)) * h * (w.fake ? .6 : 1); }
            if (u >= 1) { for (const q of w.all) { if (!w.fake) q.c.slot = q.b; q.c.x = X[q.c.slot]; q.c.y = Y; } s.mv = null; s.k++; }
          } else if (s.picked) {
            s.picked.lift = min(1, s.picked.lift + dt * 5);
            if (s.picked !== ball && s.t > .55) ball.lift = min(1, ball.lift + dt * 5);
            if (!s.over && s.t > .35) {
              const win = s.picked === ball;
              s.over = { win, msg: win ? 'right under there.' : 'it was the other one.' };
            }
          }
        },
        down(x, y) {
          if (s.phase !== 'pick' || s.picked || y < 250 || y > 640) return;
          s.picked = cups.reduce((a, b) => abs(a.x - x) < abs(b.x - x) ? a : b); s.t = 0; fx.snd('pop');
        },
        draw(c, V) {
          BG(c, V, '#ffc93c'); E(c, 240, 250, 330, 250, '#ffd65e');
          c.fillStyle = '#d9532c'; c.fillRect(V.L, 400, V.R - V.L, V.B - 400);
          c.fillStyle = '#ee6b3b'; c.fillRect(V.L, 400, V.R - V.L, 200);
          c.fillStyle = '#b8421f'; c.fillRect(V.L, 600, V.R - V.L, 12);
          const order = [...cups].sort((a, b) => a.y - b.y);
          for (const q of order) E(c, q.x + 12, q.y + 46, 62, 15, 'rgba(90,20,0,.28)');
          if (ball.lift > .02) { E(c, ball.x + 6, ball.y + 46, 24, 7, 'rgba(90,20,0,.35)'); C(c, ball.x, ball.y + 24, 23, '#e0245e'); C(c, ball.x - 7, ball.y + 16, 7, '#ff7fa5'); }
          for (const q of order) at(c, q.x, q.y - q.lift * 120, q.lift * .22, () => {
            P(c, [[-40, -78], [40, -78], [58, 44], [-58, 44]], '#3554e8');
            c.save(); c.beginPath(); c.moveTo(-40, -78); c.lineTo(40, -78); c.lineTo(58, 44); c.lineTo(-58, 44); c.clip();
            P(c, [[14, -80], [60, -80], [60, 46], [24, 46]], '#233cb8'); P(c, [[-34, -80], [-24, -80], [-34, 46], [-50, 46]], '#6d88ff');
            c.fillStyle = '#fff'; c.fillRect(-60, -10, 120, 16); c.fillStyle = 'rgba(0,0,60,.16)'; c.fillRect(18, -10, 50, 16); c.restore();
            E(c, 0, 44, 58, 11, '#233cb8'); E(c, 0, -78, 40, 8, '#6d88ff');
          });
          if (s.phase === 'pick' && !s.picked) T(c, 'which one?', 240, 690 + 4 * sin(s.t * 6), 34, '#fff');
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 2. top corner
  G.corner = {
    name: 'hitting the top corner', hint: 'tap to aim. then tap again.', key: true, tier: 3,
    make(d, rnd, fx) {
      const g = { x: 62, y: 190, w: 356, h: 200 }, size = lerp(68, 56, d), side = rnd() < .5 ? 0 : 1;
      const box = { x: side ? g.x + g.w - size : g.x, y: g.y, s: size };
      const v = lerp(470, 640, d), o = rnd(), sg = lerp(0, .5, d), w = t => t + sg * sin(t * 3.4) / 3.4; // the line surges and brakes
      const s = {
        t: 0, step: 0, ax: null, ay: null, box, over: null, ball: null, kt: 0,
        px: t => 30 + 420 * tri(w(t) * v / 840 + o), py: t => 140 + 290 * tri(w(t) * v / 580 + o),
        update(dt) {
          s.t += dt;
          if (s.step === 2) {
            s.kt = min(1.6, s.kt + dt);
            if (s.kt > .42 && !s.over) {
              const ix = s.ax - box.x, iy = s.ay - box.y, win = ix > 0 && ix < size && iy > 0 && iy < size;
              const inGoal = s.ax > g.x && s.ax < g.x + g.w && s.ay > g.y && s.ay < g.y + g.h;
              const post = !inGoal && s.ax > g.x - 22 && s.ax < g.x + g.w + 22 && s.ay > g.y - 22 && s.ay < g.y + g.h;
              s.kind = win ? 'goal' : inGoal ? 'save' : post ? 'post' : 'out';
              s.over = { win, msg: win ? 'top corner.' : inGoal ? 'right at the keeper.' : post ? 'the post says no.' : s.ay < g.y ? 'somebody go get that ball.' : 'that is not the goal.' };
              fx.snd(win ? 'net' : post ? 'rim' : inGoal ? 'thud' : 'swish'); if (win || post) fx.shake(8);
            }
          }
        },
        down() {
          if (s.t < .15 || s.step > 1) return;
          if (s.step === 0) { s.ax = s.px(s.t); s.step = 1; s.t = .15; s.t0 = 0; fx.snd('pop'); s.t = 0; }
          else { s.ay = s.py(s.t); s.step = 2; fx.snd('kick'); }
        },
        draw(c, V) {
          BG(c, V, '#8fdcff'); E(c, 90, 90, 120, 34, '#c8efff'); E(c, 380, 60, 150, 36, '#c8efff');
          c.fillStyle = '#2e5fa8'; c.fillRect(V.L, 255, V.R - V.L, 140);
          for (let x = Math.floor(V.L / 26) * 26, i = 0; x < V.R; x += 26, i++) for (let r = 0; r < 4; r++)
            C(c, x + (r % 2) * 13, 274 + r * 27, 9, ['#ffd166', '#ff7a6b', '#fff', '#7fb2ff', '#ffb1c8'][abs((x * 7 + r * 3) | 0) % 5]);
          for (let i = 0, y = 390; y < V.B; i++) { const h = 34 + i * 20; c.fillStyle = i % 2 ? '#4fb548' : '#5fc657'; c.fillRect(V.L, y, V.R - V.L, h + 1); y += h; }
          c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.beginPath();
          for (let x = g.x; x <= g.x + g.w; x += 17.8) { c.moveTo(x, g.y); c.lineTo(x, g.y + g.h); }
          for (let y = g.y; y <= g.y + g.h; y += 20) { c.moveTo(g.x, y); c.lineTo(g.x + g.w, y); } c.stroke();
          R(c, box.x, box.y, size, size, 6, s.kind === 'goal' ? 'rgba(255,214,60,.95)' : `rgba(255,214,60,${.62 + .2 * sin(s.t * 7)})`);
          // keeper
          const k = s.step === 2 ? out(clamp(s.kt / .45, 0, 1)) : 0, tx = s.step === 2 ? clamp(s.ax, 120, 360) : 240, miss = s.kind === 'goal' || s.kind === undefined;
          const kx = lerp(240, tx, k * .8) + (s.step < 2 ? sin(s.t * 3) * 14 : 0), ky = lerp(322, s.step === 2 ? clamp(s.ay + 46, 250, 330) : 322, k);
          E(c, kx, 394, 40, 7, 'rgba(0,50,0,.3)');
          at(c, kx, ky, k * clamp((tx - 240) / 110, -1.1, 1.1), () => {
            L(c, -12, 34, -16, 66, 14, '#1d2a55'); L(c, 12, 34, 16, 66, 14, '#1d2a55');
            const up = s.step === 2 ? -58 : -6 + sin(s.t * 6) * 6;
            L(c, -20, -6, -44, up, 13, '#ff6b2c'); L(c, 20, -6, 44, up, 13, '#ff6b2c'); C(c, -46, up - 4, 12, '#fff'); C(c, 46, up - 4, 12, '#fff');
            R(c, -24, -18, 48, 56, 14, '#ff6b2c'); R(c, 4, -18, 20, 56, 14, '#dd4f14');
            C(c, 0, -36, 19, '#ffcf9f'); c.fillStyle = '#5a3217'; c.beginPath(); c.arc(0, -39, 19, PI, TAU); c.fill();
            C(c, -6, -34, 2.6, '#222'); C(c, 7, -34, 2.6, '#222');
          });
          // frame
          c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineJoin = 'round'; c.lineCap = 'butt'; c.beginPath(); c.moveTo(g.x - 5, g.y + g.h + 4); c.lineTo(g.x - 5, g.y - 5); c.lineTo(g.x + g.w + 5, g.y - 5); c.lineTo(g.x + g.w + 5, g.y + g.h + 4); c.stroke();
          const X = s.step ? s.ax : s.px(s.t);
          if (s.step < 2) { L(c, X, 130, X, 440, 6, '#e0245e'); if (s.step === 1) { const Y = s.py(s.t); L(c, 20, Y, 460, Y, 6, '#e0245e'); C(c, X, Y, 11, '#fff'); C(c, X, Y, 6, '#e0245e'); } }
          // ball
          let bx = 240, by = 660, r = 38;
          if (s.step === 2) {
            const u = clamp(s.kt / .42, 0, 1); bx = lerp(240, s.ax, u); by = lerp(660, s.ay, u) - 30 * sin(u * PI); r = lerp(38, 14, u);
            const q = clamp((s.kt - .42) / .7, 0, 1);
            if (q && s.kind === 'goal') by = lerp(s.ay, 376, min(1, q * q * 1.6)); else if (q && s.kind === 'save') { bx += (s.ax - 240) * .0 + 0; by += 6; }
            else if (q && s.kind === 'post') { bx = lerp(s.ax, 240, out(q)); by = lerp(s.ay, 560, out(q)); r = lerp(14, 30, q); }
            else if (q) { by -= q * 90; bx += (s.ax - 240) * q; r = lerp(14, 5, q); }
          } else E(c, 246, 696, 40, 9, 'rgba(0,50,0,.3)');
          at(c, bx, by, s.kt * 14, () => { C(c, 0, 0, r, '#fff'); P(c, [0, 1, 2, 3, 4].map(i => [cos(i * TAU / 5) * r * .38, sin(i * TAU / 5) * r * .38]), '#25304f'); for (let i = 0; i < 5; i++) E(c, cos(i * TAU / 5) * r * .86, sin(i * TAU / 5) * r * .86, r * .13, r * .24, '#25304f', i * TAU / 5); });
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 3. hole in one
  G.golf = {
    name: 'a hole in one', hint: 'pull back and let go', tier: 2,
    make(d, rnd, fx) {
      const B = { l: 40, r: 440, t: 92, b: 742 }, br = 9, A = 380;
      // gate: one sliding bar. two: two bars. move: the hole itself slides. bank: wall in the way, play off the side.
      const kind = rnd() < lerp(.12, .95, d) ? ['two', 'move', 'bank'][rnd() * 3 | 0] : 'gate', bank = kind === 'bank';
      const hr = bank ? 20 : kind === 'move' ? lerp(18, 15.5, d) : lerp(16, 13, d), cap = bank ? 420 : lerp(370, 320, d), shakeA = lerp(.6, 2.4, d) * PI / 180;
      const hx = bank ? 205 + rnd() * 70 : kind === 'move' ? 240 : 110 + rnd() * 260, hole = { x: hx, y: bank ? 175 : 165 + rnd() * 40 };
      const bw = bank ? 220 : lerp(112, 140, d), per = lerp(2.8, 2.1, d), o = rnd() * 9;
      const s = {
        t: 0, kind, hole, hr, cap, bank, ball: { x: 240, y: 655, vx: 0, vy: 0 }, aim: null, shot: false, over: null, sink: 0, near: 1e9, A, shakeA,
        holeX: t => kind === 'move' ? 240 + lerp(80, 120, d) * sin(t * lerp(1.3, 1.9, d) + o) : hx,
        sway: t => shakeA * (sin(t * 3.1 + o) + .5 * sin(t * 5.3)), // nervous hands
        bars(t) {
          if (bank) return [{ x: 240, y: 395, w: bw, h: 26 }]; const q = 120 * sin(t * TAU / per + o);
          return kind === 'two' ? [{ x: 240 + q, y: 470, w: bw, h: 26 }, { x: 240 - 120 * sin(t * TAU / per * .8 + o), y: 320, w: bw, h: 26 }] : [{ x: 240 + q, y: 395, w: bw, h: 26 }];
        },
        // one physics step; also used for the aim preview
        step(b, t, h) {
          b.x += b.vx * h; b.y += b.vy * h; let hit = false;
          if (b.x < B.l + br) { b.x = B.l + br; b.vx = abs(b.vx); hit = true; } if (b.x > B.r - br) { b.x = B.r - br; b.vx = -abs(b.vx); hit = true; }
          if (b.y < B.t + br) { b.y = B.t + br; b.vy = abs(b.vy); hit = true; } if (b.y > B.b - br) { b.y = B.b - br; b.vy = -abs(b.vy); hit = true; }
          if (hit) { b.vx *= .92; b.vy *= .92; }
          if (t !== null) for (const q of s.bars(t)) {
            const qx = clamp(b.x, q.x - q.w / 2, q.x + q.w / 2), qy = clamp(b.y, q.y - q.h / 2, q.y + q.h / 2), dx = b.x - qx, dy = b.y - qy, D = hypot(dx, dy);
            if (D < br) { const nx = D ? dx / D : 0, ny = D ? dy / D : 1, vn = b.vx * nx + b.vy * ny; b.x = qx + nx * br; b.y = qy + ny * br; if (vn < 0) { b.vx -= 1.75 * vn * nx; b.vy -= 1.75 * vn * ny; } hit = true; }
          }
          const v = hypot(b.vx, b.vy), k = max(0, v - A * h) / (v || 1); b.vx *= k; b.vy *= k; return hit;
        },
        shoot(px, py) { const l = hypot(px, py), m = min(l, 215) * 5.1, a = atan2(py, px) + s.sway(s.t); s.ball.vx = cos(a) * m; s.ball.vy = sin(a) * m; s.shot = true; s.aim = null; fx.snd('putt'); },
        update(dt) {
          s.t += dt; const b = s.ball; if (!s.sink && !s.over) hole.x = s.holeX(s.t);
          if (s.sink) { s.sink = min(1, s.sink + dt * 4); b.x = lerp(b.x, hole.x, .2); b.y = lerp(b.y, hole.y, .2); return; }
          if (!s.shot || s.over) return;
          for (let i = 0; i < 6; i++) {
            if (s.step(b, s.t, dt / 6)) fx.snd('knock');
            const D = hypot(b.x - hole.x, b.y - hole.y), v = hypot(b.vx, b.vy); s.near = min(s.near, D);
            if (D < hr) { if (v < cap) { s.sink = .01; s.over = { win: true, msg: 'in one.' }; fx.snd('cup'); return; } s.flew = true; }
            if (v < 1) {
              const q = hypot(b.x - hole.x, b.y - hole.y) / 9;
              s.over = { win: false, msg: s.flew ? 'too fast. it flew right over.' : q < 6 ? `${q.toFixed(1)} inches away. ouch.` : b.y > hole.y + 40 ? 'not even close.' : 'a hole in two, then.' }; return;
            }
          }
        },
        down(x, y) { if (!s.shot) s.aim = { x0: x, y0: y, x, y }; },
        move(x, y) { if (s.aim) { s.aim.x = x; s.aim.y = y; } },
        up() { const a = s.aim; if (!a) return; const px = a.x0 - a.x, py = a.y0 - a.y; if (hypot(px, py) < 24) { s.aim = null; return; } s.shoot(px, py); },
        draw(c, V) {
          BG(c, V, '#3f9a3c'); for (let i = 0; i < 26; i++) { const x = V.L + ((i * 97) % (V.R - V.L)), y = V.T + ((i * 173) % (V.B - V.T)); E(c, x, y, 26, 10, '#48a844'); }
          R(c, B.l - 16, B.t - 10, 432, B.b - B.t + 32, 24, '#7a4a26'); R(c, B.l - 16, B.t - 18, 432, B.b - B.t + 34, 24, '#b9793f'); R(c, B.l, B.t, 400, B.b - B.t, 10, '#7ed35c');
          c.save(); c.beginPath(); c.roundRect(B.l, B.t, 400, B.b - B.t, 10); c.clip(); for (let y = B.t; y < B.b; y += 92) { c.fillStyle = '#8bdd69'; c.fillRect(B.l, y, 400, 46); } c.fillStyle = 'rgba(20,80,10,.22)'; c.fillRect(B.l, B.t, 400, 9); c.restore();
          E(c, hole.x, hole.y, hr + 5, hr + 5, '#a5ec85'); C(c, hole.x, hole.y, hr, '#173d16'); E(c, hole.x, hole.y + 4, hr - 3, hr - 5, '#0c260c');
          const b = s.ball;
          if (s.aim) {
            const a = s.aim, l = hypot(a.x0 - a.x, a.y0 - a.y), an = atan2(a.y0 - a.y, a.x0 - a.x) + s.sway(s.t), px = cos(an) * l, py = sin(an) * l;
            if (l > 24) {
              const m = min(l, 215), g = { x: b.x, y: b.y, vx: px / l * 600, vy: py / l * 600 }; let run = 0;
              for (let i = 0; run < (bank ? 440 : lerp(260, 130, d)) && i < 400; i++) { const ox = g.x, oy = g.y; s.step(g, bank ? 0 : null, 1 / 120); const sp = hypot(g.vx, g.vy); g.vx *= 600 / sp; g.vy *= 600 / sp; run += hypot(g.x - ox, g.y - oy); if (i % 4 === 3) C(c, g.x, g.y, 3.4 - run / 180, '#fff'); }
              L(c, b.x, b.y, b.x - px / l * m * .5, b.y - py / l * m * .5, 9, '#fff'); L(c, b.x, b.y, b.x - px / l * m * .5, b.y - py / l * m * .5, 5, m > 170 ? '#e0245e' : m > 95 ? '#ff9f1c' : '#3554e8');
              T(c, Math.round(m / 2.15) + '%', b.x + (b.x < 360 ? 46 : -46), b.y, 24, '#fff');
            }
          }
          if (s.sink < 1) { const z = 1 - s.sink * .5; E(c, b.x + 4, b.y + 6, br * z, br * .7 * z, 'rgba(10,60,10,.3)'); C(c, b.x, b.y, br * z, '#fff'); C(c, b.x - 2, b.y - 3, 3 * z, '#fff'); C(c, b.x + 2, b.y + 3, br * .5 * z, '#e4efe0'); }
          for (const q of s.bars(s.t)) { R(c, q.x - q.w / 2 + 6, q.y - q.h / 2 + 10, q.w, q.h, 8, 'rgba(10,60,10,.3)'); R(c, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, 8, '#c9302c'); R(c, q.x - q.w / 2, q.y - q.h / 2 - 7, q.w, q.h, 8, '#ff5a4f');
          for (let x = q.x - q.w / 2 + 16; x < q.x + q.w / 2 - 14; x += 34) P(c, [[x, q.y - 20], [x + 14, q.y - 20], [x + 6, q.y + 6], [x - 8, q.y + 6]], '#fff'); }
          if (!s.sink) { L(c, hole.x, hole.y, hole.x, hole.y - 66, 4, '#fff'); P(c, [[hole.x + 2, hole.y - 68], [hole.x + 40, hole.y - 55 + 3 * sin(s.t * 5)], [hole.x + 2, hole.y - 42]], '#ffc93c'); }
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 4. three-pointer
  const RIM = { a: 352, b: 414, y: 330, bx: 430 }, BR = 17, ANG = 61 * PI / 180;
  function simShot(v, x, y) { // full path of a shot, with rim and board bounces
    const h = 1 / 240, path = []; let vx = v * cos(ANG), vy = -v * sin(ANG), win = false, touch = null;
    for (let i = 0; i < 600 && y < 625; i++) {
      const oy = y; vy += 1500 * h; x += vx * h; y += vy * h;
      if (x > RIM.bx - BR && x < RIM.bx + 12 && y > 232 && y < 352 && vx > 0) { x = RIM.bx - BR; vx *= -.55; touch ??= i; }
      for (const rx of [RIM.a, RIM.b]) { const dx = x - rx, dy = y - RIM.y, D = hypot(dx, dy); if (D < BR + 3) { const nx = dx / D, ny = dy / D, vn = vx * nx + vy * ny; if (vn < 0) { vx -= 1.55 * vn * nx; vy -= 1.55 * vn * ny; } x = rx + nx * (BR + 3); y = RIM.y + ny * (BR + 3); touch ??= i; } }
      if (!win && oy < RIM.y + 6 && y >= RIM.y + 6 && x > RIM.a && x < RIM.b) { win = true; path.score = i; }
      if (win && y < 400) { vx *= .97; x = clamp(x, RIM.a + 12, RIM.b - 12); }
      if (i % 2 === 0) path.push([x, y]);
    }
    return { path, win, touch };
  }
  G.three = {
    name: 'a three-pointer', hint: 'hold, then let go in the green', key: true, tier: 1,
    make(d, rnd, fx) {
      const px = 78 + rnd() * 46, rx = px + 22, ry = 470, v0 = 560, v1 = 1120, N = 240, ok = [];
      for (let i = 0; i <= N; i++) ok.push(simShot(lerp(v0, v1, i / N), rx, ry).win);
      let best = [0, 0], a = -1; ok.push(false); ok.forEach((w, i) => { if (w && a < 0) a = i; if (!w && a >= 0) { if (i - a > best[1] - best[0]) best = [a, i - 1]; a = -1; } });
      const z = [best[0] / N, best[1] / N], dur = clamp(lerp(.125, .066, d) / (z[1] - z[0]), .6, 2.6);
      const s = {
        t: 0, z, dur, p: 0, hold: false, shot: null, st: 0, over: null,
        update(dt) {
          s.t += dt;
          if (s.hold) { s.p = min(1, s.p + dt / dur); if (s.p >= 1) s.up(); }
          if (s.shot) {
            const a = s.st * 120 | 0; s.st += dt; const S = s.shot, i = s.st * 120;
            if (S.touch !== null && !s.rang && i * 2 > S.touch) { s.rang = true; fx.snd('rim'); }
            if (!s.over && (S.win ? i * 2 > S.path.score + 8 : i >= S.path.length - 1)) {
              if (S.win) { fx.snd('net'); fx.shake(5); }
              s.over = { win: S.win, msg: S.win ? 'nothing but net. mostly.' : s.p < z[0] ? 'a bit weak.' : 'a bit strong.' };
            }
          }
        },
        down() { if (!s.shot) s.hold = true; },
        up() { if (!s.hold) return; s.hold = false; if (s.p < .05) { s.p = 0; return; } s.shot = simShot(lerp(v0, v1, s.p), rx, ry); fx.snd('whoosh'); },
        draw(c, V) {
          BG(c, V, '#5b3fd6'); E(c, 380, 300, 260, 260, '#6b50e6');
          c.fillStyle = '#4a30bd'; for (let x = Math.floor(V.L / 80) * 80; x < V.R; x += 80) c.fillRect(x, 560, 6, 70);
          c.fillStyle = '#4a30bd'; c.fillRect(V.L, 550, V.R - V.L, 12);
          c.fillStyle = '#ffb25c'; c.fillRect(V.L, 625, V.R - V.L, V.B - 625); c.fillStyle = '#f59a3e'; for (let y = 655, k = 0; y < V.B; y += 38, k++) c.fillRect(V.L, y, V.R - V.L, 5);
          E(c, 440, 668, 250, 26, '#ffe2b8'); E(c, 440, 668, 242, 21, '#ffb25c');
          // hoop
          R(c, 452, 300, 16, 332, 4, '#25304f'); R(c, 436, 318, 26, 12, 3, '#25304f'); R(c, RIM.bx, 228, 12, 126, 4, '#fff'); R(c, RIM.bx + 8, 228, 6, 126, 3, '#c9c3ee');
          // player
          const cr = s.hold ? out(min(1, s.p * 3)) * 20 : 0, j = s.shot ? sin(clamp(s.st / .55, 0, 1) * PI) * 46 : 0, y = 560 - j + cr;
          E(c, px, 634, 40 - j * .3, 8, 'rgba(90,40,0,.35)');
          L(c, px - 12, y + 30, px - 15, 622 - j, 15, '#c98556'); L(c, px + 12, y + 30, px + 14, 622 - j, 15, '#c98556'); R(c, px - 30, 614 - j, 26, 16, 7, '#fff'); R(c, px + 2, 614 - j, 26, 16, 7, '#fff');
          R(c, px - 27, y - 28, 54, 54, 16, '#ffc93c'); R(c, px + 6, y - 28, 21, 54, 14, '#f0a81c'); R(c, px - 27, y + 14, 54, 26, 9, '#e0245e'); T(c, '3', px - 3, y - 1, 28, '#5b3fd6');
          C(c, px, y - 50, 24, '#d99564'); c.fillStyle = '#2b1a12'; c.beginPath(); c.arc(px, y - 53, 25, PI * .95, TAU + .1); c.fill(); R(c, px - 24, y - 58, 48, 8, 4, '#e0245e'); C(c, px + 8, y - 46, 2.8, '#111'); C(c, px + 18, y - 46, 2.8, '#111');
          const hx = s.shot ? px + 32 : px + 20, hy = s.shot ? y - 82 : y - 66 + cr * .4; L(c, px + 16, y - 16, hx, hy, 13, '#d99564');
          // ball
          let bx = hx + 2, by = hy - 18, S = s.shot; if (S) { const i = min(S.path.length - 1, s.st * 120 | 0);[bx, by] = S.path[i]; if (i === S.path.length - 1) by = 608; }
          const ballAt = () => at(c, bx, by, s.st * 6, () => { C(c, 0, 0, BR, '#ff7a1a'); c.strokeStyle = '#7a2e05'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, BR - 1, 0, TAU); c.moveTo(-BR, 0); c.lineTo(BR, 0); c.moveTo(0, -BR); c.lineTo(0, BR); c.stroke(); });
          E(c, 383, RIM.y, 31, 7, '#b3260d'); ballAt();
          c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); const sw = s.over && s.over.win ? 6 * sin(s.t * 22) : 0; for (let i = 0; i <= 5; i++) { const x = RIM.a + i * 12.4; c.moveTo(x, RIM.y + 4); c.lineTo(lerp(x, 383, .42) + sw, RIM.y + 56); c.moveTo(x, RIM.y + 4); c.lineTo(lerp(x + 12 * (i < 5), 383, .2), RIM.y + 30); } c.stroke();
          c.strokeStyle = '#ff4b2b'; c.lineWidth = 6; c.beginPath(); c.ellipse(383, RIM.y, 31, 7, 0, 0, PI); c.stroke();
          // meter
          const mx = 220, my = 430, mh = 250, mw = 34; R(c, mx - 6, my - 6, mw + 12, mh + 12, 14, '#25304f'); R(c, mx, my, mw, mh, 8, '#3b4a78'); c.fillStyle = '#4ade5b'; c.fillRect(mx, my + mh * (1 - z[1]), mw, mh * (z[1] - z[0]));
          if (s.p > 0) { const ty = my + mh * (1 - s.p); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(mx, ty, mw, mh * s.p); R(c, mx - 10, ty - 3, mw + 20, 7, 3, '#fff'); }
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 5. bottle flip
  G.flip = {
    name: 'a bottle flip', hint: 'flick it up', tier: 2,
    make(d, rnd, fx) {
      const HH = 66, HW = 23, TY = 606, tol = lerp(38, 26, d), sup = a => abs(cos(a)) * HH + abs(sin(a)) * HW;
      const s = {
        t: 0, st: 0, tol, a: 0, y: TY - HH, x: 240, phase: 'wait', pts: [], over: null,
        power: v => clamp(Math.log(v / 400) / Math.log(8), 0, 1), rot: p => lerp(235, 835, p),
        launch(v, side) {
          const p = s.power(v); s.R = s.rot(p) * PI / 180; s.h = lerp(150, 440, p); s.T = 2 * sqrt(2 * s.h / 2600); s.dir = side < 0 ? -1 : 1; s.phase = 'air'; s.st = 0; fx.snd('whoosh');
        },
        update(dt) {
          s.t += dt; s.st += dt;
          if (s.phase === 'air') {
            const u = min(1, s.st / s.T), a = s.R * u; s.a = a * s.dir;
            s.y = TY - lerp(HH, sup(s.R), u) - s.h * 4 * u * (1 - u);
            if (u >= 1) {
              let e = s.R * 180 / PI % 360; if (e > 180) e -= 360; s.e = e; const win = abs(e) < tol; s.phase = win ? 'stand' : 'fall'; s.st = 0; fx.snd('bottle'); fx.shake(win ? 3 : 7);
              s.res = { win, msg: win ? (abs(e) > tol * .7 ? 'barely. but it stands.' : 'it stands.') : abs(e) > 140 ? 'on its head. so close to genius.' : e > 0 ? 'too much spin.' : 'not enough spin.' };
            }
          } else if (s.phase === 'stand') {
            const w = s.e * PI / 180 * Math.exp(-s.st * 4.2) * cos(s.st * 15); s.a = w * s.dir; s.y = TY - sup(w); if (s.st > .75 && !s.over) { s.over = s.res; fx.snd('ok'); }
          } else if (s.phase === 'fall') {
            const e = s.e * PI / 180, to = (abs(s.e) > 140 ? (e > 0 ? PI * .5 : -PI * .5) : e > 0 ? PI / 2 : -PI / 2), u = clamp(s.st / .38, 0, 1); const w = lerp(e, to, u * u); s.a = w * s.dir; s.y = TY - sup(w) - (s.st < .38 ? 20 * sin(u * PI) : 0); s.x = 240 + s.dir * sign(to) * 46 * out(clamp(s.st / .8, 0, 1)); if (s.st > .38 && !s.over) { s.over = s.res; fx.snd('bottle'); }
          }
        },
        down(x, y, t) { if (s.phase === 'wait') s.pts = [{ x, y, t }]; },
        move(x, y, t) { if (s.phase === 'wait' && s.pts.length) s.pts.push({ x, y, t }); },
        up(x, y, t) {
          if (s.phase !== 'wait' || !s.pts.length) return; const q = s.pts; let v = 0, side = 0;
          for (let i = 1; i < q.length; i++) { let j = i - 1; while (j > 0 && q[i].t - q[j].t < .05) j--; const dt = q[i].t - q[j].t; if (dt > .012) { const w = (q[j].y - q[i].y) / dt; if (w > v) { v = w; side = q[i].x - q[j].x; } } }
          const len = q[0].y - min(...q.map(a => a.y)); s.pts = []; if (len > 40 && v > 260) s.launch(v, side);
        },
        draw(c, V) {
          BG(c, V, '#ff8fb3'); for (let x = Math.floor(V.L / 90) * 90; x < V.R; x += 90) { c.fillStyle = '#ff9ebd'; c.fillRect(x, V.T, 45, 606 - V.T); }
          R(c, 300, 130, 120, 150, 10, '#fff'); R(c, 312, 142, 96, 126, 4, '#7fd8ff'); E(c, 340, 250, 50, 30, '#5fc657'); c.fillStyle = '#fff'; c.fillRect(356, 142, 8, 126); c.fillRect(312, 200, 96, 8);
          c.fillStyle = '#fff3e6'; c.fillRect(V.L, TY - 6, V.R - V.L, 46); c.fillStyle = '#e3cdb8'; c.fillRect(V.L, TY + 40, V.R - V.L, 12); c.fillStyle = '#d9628b'; c.fillRect(V.L, TY + 52, V.R - V.L, V.B - TY);
          const air = clamp((TY - s.y - 60) / 400, 0, 1); E(c, s.x + 8, TY + 6, lerp(34, 16, air), lerp(8, 4, air), `rgba(120,40,70,${lerp(.35, .12, air)})`);
          const wob = s.phase === 'wait' ? sin(s.t * 3) * .02 : 0;
          at(c, s.x, s.y, s.a + wob, () => {
            const body = () => { c.beginPath(); c.moveTo(-9, -58); c.lineTo(9, -58); c.lineTo(9, -46); c.quadraticCurveTo(HW, -38, HW, -20); c.lineTo(HW, HH - 8); c.quadraticCurveTo(HW, HH, HW - 8, HH); c.lineTo(-HW + 8, HH); c.quadraticCurveTo(-HW, HH, -HW, HH - 8); c.lineTo(-HW, -20); c.quadraticCurveTo(-HW, -38, -9, -46); c.closePath(); };
            c.fillStyle = '#d8f6ff'; body(); c.fill(); c.save(); body(); c.clip();
            const lev = s.phase === 'air' ? 20 + 12 * sin(s.st * 20) : 24; c.fillStyle = '#35b5f2'; c.fillRect(-40, lev, 80, 80); c.fillStyle = '#1f93d6'; c.fillRect(8, lev, 40, 80); c.fillStyle = '#e0245e'; c.fillRect(-40, -14, 80, 28); c.fillStyle = '#b81649'; c.fillRect(8, -14, 40, 28); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-17, -36, 6, 92); c.restore();
            R(c, -12, -HH, 24, 12, 4, '#3554e8'); R(c, 3, -HH, 9, 12, 4, '#233cb8');
          });
          if (s.phase === 'wait' && !s.pts.length) { const k = (s.t * .9) % 1; c.globalAlpha = sin(k * PI) * .9; const yy = 760 - k * 70; c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(216, yy); c.lineTo(240, yy - 22); c.lineTo(264, yy); c.stroke(); c.globalAlpha = 1; }
        }
      };
      return s;
    }
  };
  const sign = v => v < 0 ? -1 : 1;

  // ---------------------------------------------------------------- 6. stop the clock
  G.clock = {
    name: 'stopping a clock', hint: '', key: true, tier: 1,
    make(d, rnd, fx) {
      const step = d < .3 ? 1 : d < .65 ? .5 : .1, goal = Math.round((3 + rnd() * lerp(3, 5, d)) / step) * step; // 5.00, then 6.50, then 7.30
      const hide = max(.9, goal - lerp(1.8, 3.4, d)), tol = .15, G0 = goal.toFixed(2);
      const s = {
        t: -1, goal, hint: `stop it at ${G0}`, hide, tol, stop: null, st: 0, over: null, last: 0,
        update(dt) {
          if (s.stop === null) {
            s.t += dt; const k = Math.floor(s.t); if (k !== s.last && s.t > 0 && s.t < hide) { s.last = k; fx.snd('tick'); }
            if (s.t > goal + 3) { s.stop = s.t; s.over = { win: false, msg: 'still waiting?' }; }
          } else s.st += dt;
          if (s.stop !== null && !s.over && s.st > .45) {
            const e = s.stop - goal, win = abs(e) <= tol; fx.snd(win ? 'ok' : 'thud');
            s.over = { win, msg: win ? (abs(e) < .035 ? 'are you a clock?' : `off by ${abs(e).toFixed(2)}. it counts.`) : `${abs(e).toFixed(2)} seconds too ${e > 0 ? 'late' : 'early'}.` };
          }
        },
        down() { if (s.t > .3 && s.stop === null) { s.stop = s.t; fx.snd('click'); } },
        draw(c, V) {
          BG(c, V, '#ff5a4f'); c.save(); c.translate(240, 420); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); P(c, [[0, 0], [-110, -900], [110, -900]], i % 2 ? '#ff5a4f' : '#ff6e63'); } c.restore();
          const press = s.stop !== null ? 10 : 0;
          E(c, 256, 640, 150, 20, 'rgba(110,0,0,.25)'); R(c, 214, 196 + press, 52, 50, 10, '#ffc93c'); R(c, 244, 196 + press, 22, 50, 8, '#e0a51a'); R(c, 204, 232, 72, 30, 8, '#25304f');
          C(c, 240, 430, 192, '#25304f'); C(c, 240, 430, 170, '#fff'); E(c, 240, 430, 170, 170, '#fff'); c.save(); c.beginPath(); c.arc(240, 430, 170, 0, TAU); c.clip(); C(c, 262, 452, 176, 'rgba(0,0,0,0)');
          const hid = s.stop === null ? clamp((s.t - hide) / .18, 0, 1) : 1 - clamp(s.st / .25, 0, 1), v = s.stop === null ? max(0, s.t) : s.stop;
          for (let i = 0; i < 60; i++) at(c, 240, 430, i * TAU / 60, () => { c.fillStyle = i % 5 ? '#cfd5e6' : '#25304f'; c.fillRect(-2, -160, i % 5 ? 3 : 5, i % 5 ? 10 : 18); });
          at(c, 240, 430, v * TAU / 10, () => R(c, -4, -146, 8, 160, 4, '#e0245e')); C(c, 240, 430, 13, '#e0245e');
          T(c, v.toFixed(2), 240, 510, 62, '#25304f');
          if (hid > 0) { c.fillStyle = '#3554e8'; c.fillRect(60, 250, 360, 372 * hid); c.fillStyle = '#4a68f5'; for (let y = 250; y < 250 + 372 * hid - 14; y += 36) c.fillRect(60, y, 360, 14); if (hid === 1) T(c, 'no peeking', 240, 430, 44, '#fff'); }
          c.restore(); T(c, G0, 240, 705, 66, '#fff'); T(c, `${(goal - tol).toFixed(2)} to ${(goal + tol).toFixed(2)} counts`, 240, 752, 22, '#ffd9d5', 600);
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 7. thread the needle
  G.needle = {
    name: 'threading a needle', hint: 'hold to go up, let go to go down', key: true, tier: 3,
    make(d, rnd, fx) {
      const NX = 372, gap = lerp(27, 21, d), T0 = lerp(3.6, 2.9, d), base = 300 + rnd() * 180, amp = lerp(6, 30, d), o = rnd() * 9;
      // sudden jumps, counted from the start of the thread. The last one leaves time to react.
      const nj = Math.round(lerp(0, 2.6, d) + rnd() * .9), jumps = []; let off = 0;
      for (let i = 0; i < nj; i++) { const last = i === nj - 1, m = last ? 55 + rnd() * 45 : 70 + rnd() * 80; let to = off + (rnd() < .5 ? -m : m); if (base + to < 210 || base + to > 590) to = 2 * off - to; jumps.push({ t: lerp(.5, T0 - 1.05, nj === 1 ? .4 + rnd() * .6 : i / (nj - 1)), from: off, to }); off = to; }
      const s = {
        t: 0, go: false, x: 40, y: 420, vy: 0, on: false, gap, NX, trail: [], over: null, et: 0,
        g0: null, jumps, jk: 0,
        eye(t) { let y = 0; if (s.g0 !== null) for (const j of jumps) { const u = (t - s.g0 - j.t) / .14; if (u > 0) y = lerp(j.from, j.to, out(min(1, u))); } return base + y + amp * sin(t * 2.1 + o); },
        update(dt) {
          s.t += dt; if (!s.go && s.t > 1.6) s.go = true;
          if (!s.go) { s.y = 420 + 5 * sin(s.t * 4); return; }
          s.g0 ??= s.t; if (s.jk < nj && s.t - s.g0 > jumps[s.jk].t) { s.jk++; fx.snd('whoosh'); fx.shake(4); }
          if (s.over) { s.et += dt; if (s.over.win && s.x < 560) { s.x += 260 * dt; s.y = lerp(s.y, s.eye(s.t), .2); s.trail.push([s.x, s.y]); } return; }
          s.vy = clamp(s.vy + (s.on ? -620 : 620) * dt, -250, 250); s.y = clamp(s.y + s.vy * dt, 110, 700); if (s.y <= 110 || s.y >= 700) s.vy = 0;
          s.x += (NX - 40) / T0 * dt; s.trail.push([s.x, s.y]);
          if (s.x >= NX - 6) { const e = s.y - s.eye(s.t), win = abs(e) < gap - 3; fx.snd(win ? 'ok' : 'thud'); s.miss = e; s.over = { win, msg: win ? 'straight through.' : abs(e) < gap + 14 ? 'it touched the edge.' : e < 0 ? 'too high.' : 'too low.' }; }
        },
        down() { s.on = true; s.go = true; }, up() { s.on = false; },
        draw(c, V) {
          BG(c, V, '#1fb6a6'); c.strokeStyle = '#35c4b5'; c.lineWidth = 3; for (let x = Math.floor(V.L / 48) * 48; x < V.R; x += 48) { c.setLineDash([12, 12]); c.beginPath(); c.moveTo(x, V.T); c.lineTo(x, V.B); c.stroke(); } c.setLineDash([]);
          const ey = s.eye(s.t), half = f => { // needle: back half, then thread, then front half
            c.save(); c.beginPath(); f ? c.rect(NX, V.T, 200, V.B - V.T) : c.rect(NX - 200, V.T, 200, V.B - V.T); c.clip();
            c.beginPath(); c.moveTo(NX - 17, ey); c.quadraticCurveTo(NX - 19, ey - gap - 40, NX, ey - gap - 42); c.quadraticCurveTo(NX + 19, ey - gap - 40, NX + 17, ey); c.lineTo(NX + 15, ey + gap + 30); c.lineTo(NX + 3, V.B + 40); c.lineTo(NX - 3, V.B + 40); c.lineTo(NX - 15, ey + gap + 30); c.closePath();
            c.roundRect(NX - 8, ey - gap, 16, gap * 2, 8); c.fillStyle = f ? '#b9c6da' : '#f4f8ff'; c.fill('evenodd'); c.restore();
          };
          E(c, NX + 18, ey + 20, 14, gap + 50, 'rgba(0,70,62,.18)');
          half(!0);
          const sag = s.over && !s.over.win ? min(1, s.et * 3) : 0, tr = [[V.L - 20, 420], ...(s.go ? s.trail : [[s.x, s.y]])];
          const line = (w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); tr.forEach((p, i) => { const k = i / tr.length, y = p[1] + sag * 110 * k * k + sag * sin(i * .35) * 12 * k; i ? c.lineTo(p[0] - sag * 30 * k, y) : c.moveTo(p[0], y); }); c.stroke(); };
          line(13, '#b81649'); line(7, '#ff4f86');
          half(!1); if (s.over && s.over.win) { c.save(); c.beginPath(); c.rect(NX, V.T, 300, V.B); c.clip(); line(13, '#b81649'); line(7, '#ff4f86'); c.restore(); }
          C(c, 62, 740, 26, s.on ? '#ffc93c' : '#168a7e'); P(c, [[50, 746], [62, 728], [74, 746]], s.on ? '#25304f' : '#1fb6a6');
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 8. cut in half
  const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return abs(a / 2); };
  const clipSide = (p, x, y, nx, ny) => { const r = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[0] - x) * nx + (a[1] - y) * ny, db = (b[0] - x) * nx + (b[1] - y) * ny; if (da >= 0) r.push(a); if (da * db < 0) { const k = da / (da - db); r.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); } } return r; };
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU)), polar = f => ring(150, a => [f(a) * cos(a), f(a) * sin(a)]);
  const dense = p => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / .05)); return Array.from({ length: n }, (_, j) => [lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); });
  const inside = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  const arc = (a, b, f) => Array.from({ length: 41 }, (_, i) => f(lerp(a, b, i / 40)));
  // skin: edge colour, side: underside, w: edge width, warp: how lopsided, dot: what lies on top
  const FOOD = {
    pizza: { pts: () => polar(() => 1), skin: '#e79a3c', side: '#b8651b', fill: '#ffd24d', w: 24, warp: 1.5, dot: [10, 19, '#d6352b', '#f26a5a'] },
    heart: { pts: () => ring(150, t => [sin(t) ** 3, -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16]), skin: '#c98345', side: '#96592a', fill: '#ff7fa9', w: 13, warp: 1, dot: [16, 5, '#fff', '#ffe3ec'] },
    star: { pts: () => polar(a => 1 + .3 * cos(5 * a)), skin: '#c98345', side: '#96592a', fill: '#8be0f5', w: 13, warp: 1.1, dot: [18, 5, '#3554e8', '#7f97ff'] },
    cheese: { pts: () => dense([[-1, .55], [1, .7], [.35, -.75]]), skin: '#ff9f1c', side: '#d97a06', fill: '#ffc93c', w: 9, warp: .5, dot: [7, 17, '#f0a81c', '#e0930c'] },
    melon: { pts: () => dense([...arc(0, PI, a => [cos(a), sin(a)])]), skin: '#3f9a3c', side: '#26702a', fill: '#ff4f5e', w: 20, warp: .9, dot: [14, 6, '#3a1a1f', '#6b3a40'] },
    banana: { pts: () => dense([...arc(.1 * PI, .9 * PI, a => [cos(a), sin(a)]), ...arc(.9 * PI, .1 * PI, a => [cos(a) * .97, .31 + (sin(a) - .31) * .36])]), skin: '#f2b61f', side: '#c98c0a', fill: '#ffdb4d', w: 9, warp: .9, dot: [6, 5, '#a8701a', '#a8701a'] },
    egg: { pts: () => polar(() => 1), skin: '#fff', side: '#c9d2ea', fill: '#fff', w: 2, warp: 1.9, big: [44, '#ff9f1c', '#ffc35c'] },
    avocado: { pts: () => polar(a => 1 + .26 * cos(a) + .07 * cos(2 * a)), skin: '#2f6b2c', side: '#1d4a1d', fill: '#cfe88a', w: 12, warp: .8, big: [46, '#8a5228', '#b5794a'] }
  };
  const mid = p => { let a = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length], k = p[i][0] * q[1] - q[0] * p[i][1]; a += k; x += (p[i][0] + q[0]) * k; y += (p[i][1] + q[1]) * k; } return [x / 3 / a, y / 3 / a]; };
  G.half = {
    name: 'cutting it in half', hint: 'swipe across to cut it in half', tier: 3,
    make(d, rnd, fx, only) {
      const ids = Object.keys(FOOD), id = only || ids[rnd() * ids.length | 0], F = FOOD[id], turn = rnd() * TAU, tol = lerp(2.5, 1.7, d);
      const k = [1, 2, 3, 4].map(n => [n, lerp(.06, .11, d) * F.warp / sqrt(n) * (.6 + rnd() * .6), rnd() * TAU]);
      let q = F.pts().map(([x, y]) => { const a = atan2(y, x), m = 1 + k.reduce((t, w) => t + w[1] * cos(w[0] * a + w[2]), 0); x *= m; y *= m; return [x * cos(turn) - y * sin(turn), x * sin(turn) + y * cos(turn)]; });
      const m0 = mid(q); q = q.map(a => [a[0] - m0[0], a[1] - m0[1]]); const z = 160 / max(...q.map(a => hypot(a[0], a[1]))), loc = q.map(a => [a[0] * z, a[1] * z]);
      const room = (x, y, r) => ring(8, a => inside(loc, x + r * cos(a), y + r * sin(a))).every(Boolean), dots = [];
      if (F.dot) for (let i = 0; i < 400 && dots.length < F.dot[0]; i++) { const x = (rnd() - .5) * 320, y = (rnd() - .5) * 320, r = F.dot[1] * (id === 'cheese' ? .6 + rnd() * .6 : 1); if (room(x, y, r + F.w * .8) && dots.every(w => hypot(w[0] - x, w[1] - y) > r * 2.5)) dots.push([x, y, r]); }
      else { let best = [0, 0, F.big[0]]; for (let i = 0; i < 300; i++) { const x = (rnd() - .5) * 180, y = (rnd() - .5) * 180; if (room(x, y, F.big[0] + 14) && hypot(x, y) > hypot(best[0], best[1]) * .8) { best = [x, y, F.big[0]]; } } dots.push(best); } // yolk or stone off centre, to fool the eye
      const spin = rnd() < lerp(-.15, .65, d) ? (rnd() < .5 ? -1 : 1) * lerp(.15, .5, d) : 0;
      const world = g => loc.map(([x, y]) => [240 + x * cos(g) - y * sin(g), 400 + x * sin(g) + y * cos(g)]);
      const s = {
        t: 0, id, ang: 0, spin, poly: world(0), tol, line: null, cut: null, ct: 0, over: null, hint: spin ? 'one fair cut. ignore the plate.' : undefined,
        update(dt) { s.t += dt; if (s.cut) { s.ct += dt; if (s.ct > .7 && !s.over) { const q = s.cut, win = abs(q.pa - 50) <= tol; fx.snd(win ? 'ok' : 'thud'); s.over = { win, msg: `${q.pa.toFixed(1)}% and ${(100 - q.pa).toFixed(1)}%.` + (win ? '' : ' not a half.') }; } } else if (spin) { s.ang += spin * dt; s.poly = world(s.ang); } },
        down(x, y) { if (!s.cut) s.line = [x, y, x, y]; }, move(x, y) { if (s.line) { s.line[2] = x; s.line[3] = y; } },
        up() {
          const l = s.line; s.line = null; if (!l || s.cut) return; const dx = l[2] - l[0], dy = l[3] - l[1], m = hypot(dx, dy); if (m < 90) return;
          const nx = -dy / m, ny = dx / m, A = clipSide(s.poly, l[0], l[1], nx, ny), B = clipSide(s.poly, l[0], l[1], -nx, -ny), a = A.length > 2 ? area(A) : 0, b = B.length > 2 ? area(B) : 0, pa = a / (a + b) * 100;
          if (pa < 4 || pa > 96) return; s.cut = { A, B, nx, ny, pa, l }; fx.snd('slice');
        },
        draw(c, V) {
          BG(c, V, '#3554e8'); for (let y = Math.floor(V.T / 60) * 60, r = 0; y < V.B; y += 60, r++) for (let x = Math.floor(V.L / 120) * 120 + (r & 1) * 60; x < V.R; x += 120) { c.fillStyle = '#4463f2'; c.fillRect(x, y, 60, 60); }
          const dark = id === 'egg', pl = dark ? ['#ffb3c9', '#ff8fb3', '#ff9ebd'] : ['#fff', '#e6ebfb', '#f6f8ff'];
          E(c, 252, 420, 214, 214, 'rgba(10,20,90,.3)'); C(c, 240, 400, 212, pl[0]); C(c, 240, 400, 186, pl[1]); C(c, 240, 403, 183, pl[2]);
          if (spin) for (let i = 0; i < 8; i++) C(c, 240 + 199 * cos(s.ang + i * TAU / 8), 400 + 199 * sin(s.ang + i * TAU / 8), 6, '#3554e8');
          const path = (p, oy = 0) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1] + oy) : c.moveTo(q[0], q[1] + oy)); c.closePath(); };
          const food = p => {
            c.fillStyle = 'rgba(40,20,60,.2)'; path(p, 13); c.fill(); c.fillStyle = F.side; path(p, 7); c.fill(); c.fillStyle = F.fill; path(p); c.fill(); c.save(); path(p); c.clip();
            c.translate(240, 400); c.rotate(s.ang); path(loc); c.lineJoin = 'round'; if (id === 'pizza') { c.strokeStyle = '#e03c2e'; c.lineWidth = F.w * 2 + 10; c.stroke(); } if (id === 'melon') { c.strokeStyle = '#e9f7c8'; c.lineWidth = F.w * 2 + 12; c.stroke(); } c.strokeStyle = F.skin; c.lineWidth = F.w * 2; c.stroke();
            const [f, hi] = F.dot ? [F.dot[2], F.dot[3]] : [F.big[1], F.big[2]]; for (const w of dots) { if (w[2] > 12 && id !== 'cheese') C(c, w[0] + 2, w[1] + 4, w[2], 'rgba(90,40,0,.2)'); C(c, w[0], w[1], w[2], f); C(c, w[0] - w[2] * .25, w[1] - w[2] * .28, w[2] * .34, hi); } c.restore();
          };
          if (!s.cut) food(s.poly); else { const q = s.cut, o = 16 * out(clamp(s.ct / .4, 0, 1)); c.save(); c.translate(q.nx * o, q.ny * o); c.save(); food(q.A); c.restore(); c.restore(); c.save(); c.translate(-q.nx * o, -q.ny * o); food(q.B); c.restore();
            if (s.ct > .35) { const z = out(clamp((s.ct - .35) / .25, 0, 1)), lab = (v, n) => { const x = 240 + q.nx * n * 118, y = 400 + q.ny * n * 118; R(c, x - 62 * z, y - 26 * z, 124 * z, 52 * z, 26 * z, '#25304f'); T(c, v.toFixed(1) + '%', x, y + 2, 32 * z, '#fff'); }; lab(q.pa, 1); lab(100 - q.pa, -1); } }
          if (s.line) { const l = s.line, m = hypot(l[2] - l[0], l[3] - l[1]); if (m > 6) { c.setLineDash([14, 12]); L(c, l[0], l[1], l[2], l[3], 9, '#25304f'); L(c, l[0], l[1], l[2], l[3], 5, '#fff'); c.setLineDash([]); at(c, l[2], l[3], atan2(l[3] - l[1], l[2] - l[0]), () => { c.translate(-84, 0); c.scale(-1, 1); P(c, [[0, 0], [-16, -13], [-74, -13], [-74, 4], [-20, 4]], '#dfe6f5'); R(c, -124, -15, 54, 21, 8, '#25304f'); }); } }
          T(c, `${(50 - tol).toFixed(1)} to ${(50 + tol).toFixed(1)}% counts`, 240, 690, 24, '#cfd8ff', 600);
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 9. catch the egg
  G.egg = {
    name: 'catching an egg', hint: 'tap to catch. not too early.', key: true, tier: 1,
    make(d, rnd, fx) {
      const nf = Math.round(lerp(.4, 2.4, d) + rnd()), decoy = nf && rnd() < lerp(.05, .75, d) ? rnd() * nf | 0 : -1; // a tomato comes first
      const fall = lerp(.46, .375, d) + (decoy >= 0 ? .035 : 0), g = 2 * 405 / fall ** 2, Y0 = 232, ev = []; let w = .9 + rnd() * 1.1;
      for (let i = 0; i < nf; i++) { ev.push(w); w += (i === decoy ? 1.1 : .55) + rnd() * 1.1; }
      const s = {
        t: 0, drop: w, ev, decoy, ty: null, tsp: 0, fall, y: Y0, clap: null, ct: 0, over: null, wig: 0, k: 0, splat: 0,
        update(dt) {
          s.t += dt; s.wig = max(0, s.wig - dt * 3.2); if (s.k < ev.length && s.t > ev[s.k]) { if (s.k === decoy) { s.ty = Y0; fx.snd('pop'); } else { s.wig = 1; fx.snd('cluck'); } s.k++; }
          if (s.ty !== null && !(s.clap !== null && s.tom)) { const q = s.t - ev[decoy]; s.ty = min(700, Y0 + g * q * q / 2); if (s.ty >= 700) { if (!s.tsp) fx.snd('splat'); s.tsp = min(1, s.tsp + dt * 7 + .01); } }
          if (s.clap !== null) { s.ct += dt; if (!s.over && s.ct > .12) { if (s.early) { s.over = { win: false, msg: s.tom ? 'that was a tomato.' : 'there was no egg yet.' }; } else { s.over = { win: true, msg: `${Math.round((s.clap - s.drop) * 1000)} ms. quick hands.` }; fx.snd('ok'); } } return; }
          if (s.t > s.drop) { if (!s.dropped) { s.dropped = true; fx.snd('pop'); } const q = s.t - s.drop; s.y = min(700, Y0 + g * q * q / 2); if (s.y >= 700 && !s.over) { s.splat = .01; s.over = { win: false, msg: 'scrambled.' }; fx.snd('splat'); fx.shake(6); } }
          if (s.splat) s.splat = min(1, s.splat + dt * 7);
        },
        down() { if (s.clap !== null || s.over || s.t < .3) return; if (s.y > 637) return; s.clap = s.t; s.early = s.t < s.drop; s.tom = s.early && s.ty !== null && s.ty < 637; fx.snd('clap'); },
        draw(c, V) {
          BG(c, V, '#ffd65e'); c.fillStyle = '#ffcb3d'; for (let x = Math.floor(V.L / 96) * 96; x < V.R; x += 96) c.fillRect(x, V.T, 48, 690 - V.T);
          c.fillStyle = '#9b5a2a'; c.fillRect(V.L, 690, V.R - V.L, V.B - 690); c.fillStyle = '#b86e36'; c.fillRect(V.L, 690, V.R - V.L, 16);
          const wig = sin(s.t * 46) * 5 * s.wig, lay = s.dropped ? max(0, 1 - (s.t - s.drop) * 4) : 0;
          // egg behind hen first
          const egg = (x, y) => { E(c, x, y, 21, 27, '#fffaf0'); c.save(); c.beginPath(); c.ellipse(x, y, 21, 27, 0, 0, TAU); c.clip(); E(c, x + 12, y + 8, 21, 28, '#eadfca'); E(c, x - 2, y - 4, 18, 23, '#fffaf0'); c.restore(); };
          const tom = (x, y) => { C(c, x, y, 25, '#e5342b'); c.save(); c.beginPath(); c.arc(x, y, 25, 0, TAU); c.clip(); C(c, x + 12, y + 10, 25, '#c0231d'); C(c, x - 2, y - 3, 23, '#e5342b'); c.restore(); C(c, x - 9, y - 9, 5, '#ff8b7d'); for (let i = 0; i < 5; i++) E(c, x + cos(i * 1.257 - 1.57) * 9, y - 20 + sin(i * 1.257 - 1.57) * 4, 8, 3.4, '#3f9a3c', i * 1.257 - 1.57); };
          if (s.ty !== null && !s.tsp) tom(240, s.ty);
          if (s.tsp) { const z = out(s.tsp); E(c, 240, 703, 62 * z, 13 * z, '#e5342b'); E(c, 292, 712, 20 * z, 6 * z, '#e5342b'); E(c, 232, 700, 22 * z, 6 * z, '#ff8b7d'); E(c, 250, 695, 14 * z, 5 * z, '#3f9a3c', .3); }
          if (s.dropped && !s.splat) egg(240, s.y);
          R(c, V.L, 226, V.R - V.L, 20, 0, '#b86e36'); R(c, V.L, 240, V.R - V.L, 8, 0, '#8d4c20'); if (s.dropped || true) { R(c, 206, 226, 68, 22, 6, '#6e3714'); } if (s.dropped && !s.splat && s.y < 290) { c.save(); c.beginPath(); c.rect(190, 232, 100, 200); c.clip(); egg(240, s.y); c.restore(); }
          at(c, 240 + wig, 226, 0, () => { c.scale(1 + lay * .06, 1 - lay * .1 + s.wig * .04 * sin(s.t * 30));
            P(c, [[-60, -60], [-112, -116], [-104, -70], [-124, -66], [-92, -36]], '#e9e3f7'); E(c, 0, -46, 78, 52, '#fff'); c.save(); c.beginPath(); c.ellipse(0, -46, 78, 52, 0, 0, TAU); c.clip(); E(c, 18, -8, 84, 40, '#e9e3f7'); c.restore();
            E(c, 52, -92, 30, 40, '#fff', .2); C(c, 42, -134, 10, '#e0245e'); C(c, 56, -140, 12, '#e0245e'); C(c, 70, -132, 9, '#e0245e'); P(c, [[78, -104], [104, -94], [78, -86]], '#ff9f1c'); E(c, 76, -78, 7, 11, '#e0245e'); C(c, 62, -102, 4.6, '#25304f'); C(c, 60.5, -104, 1.6, '#fff'); E(c, -16, -46, 36, 24, '#d9d0f0', .25); E(c, -18, -51, 34, 21, '#f4f0ff', .25); });
          // mitts
          const u = s.clap !== null ? out(clamp(s.ct / .09, 0, 1)) : 0, my = s.clap !== null && (!s.early || s.tom) ? lerp(560, clamp(s.tom ? s.ty : s.y, 340, 600), u) : 560, gapx = lerp(118, 42, u);
          if (s.clap !== null && !s.early) egg(240, s.y);
          for (const q of [-1, 1]) { c.save(); c.translate(240 + q * gapx, my); c.scale(q, 1); L(c, 60, 30, 330, 120, 54, '#3554e8'); R(c, 34, -8, 34, 64, 12, '#fff'); E(c, 12, 10, 42, 52, '#e0245e', .1); E(c, 22, 20, 30, 40, '#b81649', .1); E(c, 10, 6, 38, 46, '#f0386f', .1); E(c, -4, -30, 15, 27, '#f0386f', -.5); c.restore(); }
          if (s.splat) { const z = out(s.splat); E(c, 240, 702, 74 * z, 15 * z, '#fff'); E(c, 205, 708, 26 * z, 8 * z, '#fff'); E(c, 246, 698, 25 * z, 11 * z, '#ff9f1c'); P(c, [[180, 698], [196, 676], [204, 694], [214, 700]], '#fffaf0'); P(c, [[282, 700], [290, 680], [304, 690], [300, 702]], '#eadfca'); }
        }
      };
      return s;
    }
  };

  // ---------------------------------------------------------------- 10. draw a circle
  function roundness(p) {
    const q = []; let len = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.ceil(m / 4)); len += m; for (let j = 0; j < n; j++) q.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }
    // least squares circle
    let mx = 0, my = 0; q.forEach(a => { mx += a[0]; my += a[1]; }); mx /= q.length; my /= q.length; let uu = 0, vv = 0, uv = 0, u3 = 0, v3 = 0; q.forEach(a => { const u = a[0] - mx, v = a[1] - my, z = u * u + v * v; uu += u * u; vv += v * v; uv += u * v; u3 += u * z; v3 += v * z; });
    const D = uu * vv - uv * uv || 1, x = mx + (u3 * vv - v3 * uv) / 2 / D, y = my + (v3 * uu - u3 * uv) / 2 / D, r = sqrt((x - mx) ** 2 + (y - my) ** 2 + (uu + vv) / q.length);
    let e = 0, turn = 0; q.forEach(a => e += (hypot(a[0] - x, a[1] - y) - r) ** 2); for (let i = 1; i < p.length; i++) { let w = atan2(p[i][1] - y, p[i][0] - x) - atan2(p[i - 1][1] - y, p[i - 1][0] - x); if (w > PI) w -= TAU; if (w < -PI) w += TAU; turn += w; }
    return { x, y, r, turn: abs(turn), score: clamp(100 - 230 * sqrt(e / q.length) / r, 0, 100) };
  }
  G.circle = {
    name: 'drawing a circle', hint: 'draw a circle. don’t lift your finger', tier: 2,
    make(d, rnd, fx) {
      const ghost = rnd() < lerp(-.1, .7, d), need = Math.round(lerp(87, 92, d)) - (ghost ? 2 : 0); // ghost: the line fades behind your finger
      const s = {
        t: 0, need, ghost, hint: ghost ? 'disappearing chalk. sorry.' : undefined, p: [], on: false, res: null, rt: 0, over: null,
        update(dt) { s.t += dt; if (s.res) { s.rt += dt; if (s.rt > .8 && !s.over) { const r = s.res, win = !r.bad && r.score >= need; fx.snd(win ? 'ok' : 'thud'); s.over = { win, msg: r.bad || (win ? `${r.score.toFixed(1)}% round.` : `${r.score.toFixed(1)}% round. ${r.score > 80 ? 'a potato.' : 'is that a country?'}`) }; } } },
        down(x, y) { if (!s.res) { s.on = true; s.p = [[x, y]]; } },
        move(x, y) { if (!s.on) return; const l = s.p[s.p.length - 1]; if (hypot(x - l[0], y - l[1]) > 3) { s.p.push([x, y]); if (s.p.length % 5 === 0) fx.snd('chalk'); } const a = s.p[0]; if (s.p.length > 25) { const r = roundness(s.p); if (r.turn > 6.1 && hypot(x - a[0], y - a[1]) < 16 || r.turn > 7.2) s.up(); } },
        up() {
          if (!s.on) return; s.on = false; let len = 0; for (let i = 1; i < s.p.length; i++) len += hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]); if (len < 70 || s.p.length < 6) { s.p = []; return; }
          const r = roundness(s.p); if (r.turn < 5.5) r.bad = 'that isn’t even closed.'; else if (r.r < 55) r.bad = 'bigger. no cheating.'; s.res = r;
        },
        draw(c, V) {
          BG(c, V, '#8a5a34'); for (let x = Math.floor(V.L / 70) * 70; x < V.R; x += 70) { c.fillStyle = '#7d4f2c'; c.fillRect(x, V.T, 4, V.B - V.T); }
          R(c, 14, 96, 452, 606, 12, '#5c3819'); R(c, 14, 90, 452, 604, 12, '#d79a5b'); R(c, 30, 106, 420, 572, 6, '#1f5d4c'); E(c, 150, 220, 90, 34, '#256957', -.3); E(c, 320, 560, 110, 40, '#256957', -.2);
          R(c, 60, 690, 360, 16, 5, '#e8b377'); R(c, 300, 680, 46, 11, 4, '#fff'); R(c, 356, 681, 30, 10, 4, '#ffd65e');
          T(c, `${need}% round or better`, 240, 138, 24, '#a9d3c4', 600);
          if (!s.p.length) { c.setLineDash([4, 16]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(240, 400, 130, 0, TAU); c.stroke(); c.setLineDash([]); const a = s.t * 1.7; C(c, 240 + 130 * cos(a), 400 + 130 * sin(a), 11, '#fff'); }
          if (s.res && !s.res.bad) { const r = s.res; c.strokeStyle = '#ffc93c'; c.lineWidth = 4; c.setLineDash([10, 9]); c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU * out(clamp(s.rt / .5, 0, 1))); c.stroke(); c.setLineDash([]); if (s.rt > .3) T(c, r.score.toFixed(1) + '%', clamp(r.x, 120, 360), r.y, 58 * out(clamp((s.rt - .3) / .25, 0, 1)), r.score >= need ? '#8df09a' : '#ffb0a8'); }
          if (s.p.length > 1) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); (ghost && !s.res ? s.p.slice(-14) : s.p).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); if (ghost && !s.res) { const q = s.p[0]; C(c, q[0], q[1], 8, '#ffc93c'); } }
        }
      };
      return s;
    }
  };

  // The rigged reel. Hard games get likelier with progress, but can turn up at any point.
  const ODDS = { 1: [3, .6], 2: [2, 2], 3: [.7, 4.5] };
  const rig = (left, prog, rnd = Math.random, boost = () => 1) => { const hard = left.filter(i => G[i].tier === 3).length, w = left.map(i => { const o = ODDS[G[i].tier]; return boost(i) * lerp(o[0], o[1], prog) * (hard === 1 && left.length > 1 && G[i].tier === 3 ? .12 : 1); }); /* the last hard one is kept for the finale */ let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < left.length; i++) if ((r -= w[i]) <= 0) return left[i]; return left[left.length - 1]; };
  root.rig = rig; root.GAMES = G; root.GX = { area, clipSide, lang: I.getLang, roundness, simShot, clamp, lerp, C, E, R, L, P, T, out, BG, at, ease, tri, TAU };
})(typeof module === 'undefined' ? window : module.exports);
