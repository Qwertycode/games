// The voice on the black screen, the reel, the run and the sound.
{
  const $ = id => document.getElementById(id), IDS = Object.keys(GAMES), GOAL = 10, ALL = IDS.length, /* ten in a row is the ending, after that it goes on */ { clamp, lerp, out } = GX;
  const pick = a => a[Math.random() * a.length | 0], wait = ms => new Promise(r => { skip = r; setTimeout(r, ms); });
  let skip = null;
  const KEY = 'no-you-cant', save = Object.assign({ best: 0, runs: 0, mute: false, seen: [], lang: null }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
  const new_ = !save.lang, store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

  // ---- what it says. The further you get, the less sure it is.
  // one NEXT and WON list per streak: after win 1, 2, 3...
  const LINES = { en: {
    FIRST: ['nothing simpler than...', 'how hard can it be?', 'even my dog is good at', 'my grandma is great at', 'you know what’s easy?', 'relax, it’s only', 'babies are born good at', 'my toaster can handle', 'nobody ever failed at', 'step one of being alive:', 'you can’t mess up'],
    ASK: ['but can YOU win?', 'but can YOU do it?', 'you, though?', 'you get one try.', 'so, obviously, you can’t.', 'my money’s on no.', 'go on. disappoint me.', 'this won’t take long.'],
    NEXT: [['how about', 'sure. now', 'cute. next:'], ['okay, then', 'moving on to'], ['fine, try', 'alright, hotshot:'], ['you’re not ready for', 'this one’s different:'], ['everyone fails at', 'careers ended at'], ['nobody survives', 'legends fell at'], ['please fail at', 'be reasonable. lose at'], ['I beg you, lose at', 'we can stop at'], ['last one:']],
    MORE: ['still here? try', 'go home. or try', 'fine. forever, then:', 'I’m out of ideas. try', 'you again. now', 'this ends at', 'my shift ended before'],
    WON: [['wow... you actually did that.', 'beginner’s luck exists. noted.', 'the bar was on the floor.'], ['huh. lucky.', 'two. alert the press.'], ['wait, twice is normal. three isn’t.', 'okay, that was almost skill.'], ['okay, who is helping you?', 'put the real player back on.'], ['halfway there. I’m not worried.', 'five. I’m fine. this is fine.'], ['I’m a little worried.', 'let me check the settings.'], ['stop it.', 'did you practice? who practices?'], ['this was not the plan.', 'they’re going to fire me.'], ['one more. you won’t.', 'nine. please. I have a family.']],
    WONMORE: ['why are you still here?', 'I have nothing left.', 'this is getting personal.', 'do you have a job?', 'I’m telling everyone you cheat.', 'the game is called NO you can’t.', 'okay. wow. okay.', 'I’m not even mad.'],
    LOST: ['no you can’t.', 'told you.', 'there it is.', 'as expected.', 'so close. no.', 'I knew it.', 'and we’re done.', 'classic.', 'balance is restored.'],
    // the notification after a run: 0-2 wins, 3-6, 7 and more
    NUDGE: [['embarrassing. drag a friend down with you.', 'surely one of your friends is worse. check.', 'losing is more fun together. challenge a friend.'], ['not bad. your friends will say “lucky”. challenge them.', 'challenge your friends. watch them fail.', 'nobody will believe you. send proof.'], ['okay, brag. you earned it.', 'ruin a friendship. send this.', 'your friends can’t. prove it.']],
    // what the friend reads above the link. # is your score, @ is theirs
    SEND0: ['I got 0. Zero. Please tell me you can’t do better.', 'I lost instantly. Surely you can win once? Surely.'],
    SEND: ['# in a row. Your turn. You can’t.', 'I did # in a row. You? Please.', '# in a row. Same games, three tries. Good luck, you’ll need it.'],
    REPLYWIN: ['You had @. I did #. Your move.', 'Remember your @? Cute. I have #.'], REPLYLOSE: ['Okay, you had @ and I got #. Enjoy it while it lasts.', '# against your @. I demand a rematch. Later.'], REPLYTIE: ['We both have #. This is awkward. Your move.'],
    DARE: ['same games. three tries. you can’t.', 'the same games are waiting. three tries. no pressure.', 'you get three tries. you’ll need more.'], PASSED: ['you just passed your friend. be gentle. or don’t.', 'your friend is behind you now. wave.'],
    RETRY: ['no you can’t.', 'told you.', 'as expected.', 'so close. no.', 'I knew it.'], DUELWON: ['ugh. you win this one.', 'fine. your friend can’t.'], DUELLOST: ['your friend wins.', 'three tries. still no.'], DUELTIE: ['a draw. boring.'], GAVEUP: ['accepted. gladly.', 'finally, some honesty.', 'I know. I told you.'], REPLYQUIT: ['I give up. You did @ and I can’t beat it.', 'You had @. I can’t. There, I said it.']
  }, uk: {
    FIRST: ['нема нічого легшого, ніж...', 'та що там складного:', 'навіть мій собака вміє', 'моя бабуся легко може', 'знаєш, що легко?', 'спокійно, треба лише', 'кожна дитина вміє', 'мій тостер, і той може', 'ще ніхто не завалив таке:', 'тут неможливо помилитися:'],
    ASK: ['але чи зможеш ТИ?', 'а ТИ зможеш?', 'ну а ти?', 'спроба лише одна.', 'отже, ти точно не зможеш.', 'ставлю на «ні».', 'ану, розчаруй мене.', 'це буде недовго.'],
    NEXT: [['а як щодо', 'добре. тепер', 'мило. далі:'], ['гаразд, тоді', 'їдемо далі:'], ['ну добре, спробуй', 'так, зірко, ану'], ['до цього тебе не готували:', 'а оце вже інше:'], ['на цьому всі сиплються:', 'тут закінчуються кар’єри:'], ['живим не вийшов ніхто:', 'тут падали легенди:'], ['будь ласка, не зумій', 'май совість, завали оце:'], ['благаю, провали оце:', 'можемо зупинитись. або'], ['останнє:']],
    MORE: ['досі тут? тоді', 'іди додому. або', 'добре, вічно то вічно:', 'ідеї скінчились. хай буде', 'знову ти. тепер', 'тут усе й закінчиться:', 'моя зміна скінчилась. але'],
    WON: [['ого... у тебе реально вийшло.', 'новачкам щастить. записано.', 'планка лежала на підлозі.'], ['хм. пощастило.', 'двічі. телефонуйте в новини.'], ['двічі це нормально. тричі вже ні.', 'гаразд, це вже схоже на вміння.'], ['так, хто тобі допомагає?', 'поверніть справжнього гравця.'], ['половина. я не хвилююся.', 'п’ять. усе під контролем. усе добре.'], ['я трохи хвилююся.', 'зараз перевірю налаштування.'], ['припини.', 'ти що, тренуєшся? хто взагалі тренується?'], ['такого в плані не було.', 'мене ж звільнять.'], ['ще одна. не зможеш.', 'дев’ять. прошу. у мене сім’я.']],
    WONMORE: ['чому ти ще тут?', 'мені вже нема чого сказати.', 'це вже особисте.', 'у тебе є робота?', 'я всім скажу, що ти махлюєш.', 'гра називається «НЕ зможеш».', 'гаразд. ого. гаразд.', 'я навіть не злюся.'],
    LOST: ['ні, не зможеш.', 'а я казав.', 'ну от і все.', 'як і очікувалось.', 'майже. але ні.', 'так і знав.', 'на цьому все.', 'класика.', 'рівновагу відновлено.'],
    NUDGE: [['соромно? потягни за собою друга.', 'комусь із друзів точно гірше. перевір.', 'разом програвати веселіше. кинь виклик другові.'], ['непогано. друзі скажуть, що пощастило. кинь їм виклик.', 'кинь виклик друзям і дивись, як вони сиплються.', 'ніхто ж не повірить. надішли доказ.'], ['гаразд, хвалися. заслужено.', 'зіпсуй комусь дружбу. надішли це.', 'друзі так не зможуть. доведи.']],
    SEND0: ['У мене 0. Нуль. Скажи, що в тебе не краще.', 'Програш із першої ж гри. Ну хоч раз ти виграєш? Мабуть.'],
    SEND: ['# поспіль. Твоя черга. Не зможеш.', 'У мене # поспіль. А в тебе? Ага, звісно.', '# поспіль. Ті самі ігри, три спроби. Удачі, знадобиться.'],
    REPLYWIN: ['У тебе було @. У мене #. Твій хід.', 'Пам’ятаєш свої @? Мило. У мене #.'], REPLYLOSE: ['Гаразд, у тебе @, а в мене #. Радій, поки можеш.', '# проти твоїх @. Вимагаю реваншу. Потім.'], REPLYTIE: ['У нас обох по #. Незручно вийшло. Твій хід.'],
    DARE: ['ті самі ігри. три спроби. не зможеш.', 'ті самі ігри вже чекають. три спроби. без тиску.', 'є три спроби. треба буде більше.'], PASSED: ['друг уже позаду. скажи йому лагідно. або ні.', 'друг тепер позаду. помахай йому.'],
    RETRY: ['ні, не зможеш.', 'а я казав.', 'як і очікувалось.', 'майже. але ні.', 'так і знав.'], DUELWON: ['тьху. ця дуель твоя.', 'ну добре. це друг не зміг.'], DUELLOST: ['друг переміг.', 'три спроби. і все одно ні.'], DUELTIE: ['нічия. нудно.'], GAVEUP: ['приймаю. із задоволенням.', 'нарешті чесно.', 'я знаю. я ж казав.'], REPLYQUIT: ['Здаюся. У тебе @, і мені цього не подолати.', 'У тебе @. Я не зможу. От, тепер це сказано.']
  } }, say = k => LINES[getLang()][k];
  const RANKS = [[0, 'Told You So'], [1, 'Beginner’s Luck'], [2, 'Not Terrible'], [3, 'Mildly Annoying'], [4, 'Suspicious'], [5, 'Actually Good'], [6, 'Show-off'], [7, 'A Problem'], [8, 'Menace'], [9, 'So Close It Hurts'], [10, 'Yes You Can'], [12, 'Overachiever'], [15, 'Unreasonable'], [18, 'Do You Sleep?'], [21, 'Not Human'], [25, 'Living Legend'], [30, 'Final Boss'], [40, 'Error 404: Limit'], [50, 'Okay, You Win']];
  const rank = n => RANKS.filter(q => q[0] <= n).pop()[1];

  // ---- sound
  let ac, noiseBuf, vol = 1; const audio = () => { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate; noiseBuf = ac.createBuffer(1, n, n); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } catch { } if (ac && ac.state !== 'running') ac.resume(); };
  const tone = (f, f2, t, v = .15, type = 'triangle', at = 0) => { if (!ac || save.mute) return; const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f2, T + t); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v * vol, T + .006); g.gain.exponentialRampToValueAtTime(.0008, T + t); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + t + .02); };
  const noise = (f, f2, t, v = .2, q = 1, at = 0) => { if (!ac || save.mute) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + at; s.buffer = noiseBuf; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(f2, T + t); g.gain.setValueAtTime(v * vol, T); g.gain.exponentialRampToValueAtTime(.0008, T + t); s.connect(b).connect(g).connect(ac.destination); s.start(T, Math.random() * .5); s.stop(T + t + .02); };
  const S = {
    reel: () => tone(420, 300, .03, .02, 'square'), n0: () => tone(262, 262, .28, .2), n1: () => tone(330, 330, .28, .2), n2: () => tone(392, 392, .28, .2), n3: () => tone(523, 523, .28, .18), land: () => { tone(190, 95, .2, .17); noise(900, 200, .07, .08); }, blip: () => tone(150 + Math.random() * 26, 120, .04, .05),
    ok: () => { tone(620, 620, .09, .13); tone(930, 930, .16, .13, 'triangle', .08); }, lose: () => { tone(220, 205, .22, .2, 'sawtooth'); tone(165, 98, .6, .2, 'sawtooth', .2); }, yes: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .35, .15, 'triangle', i * .11)),
    swish: () => noise(900, 2400, .13, .09, 2), whoosh: () => noise(500, 2200, .25, .2, 1.5), pop: () => tone(300, 620, .07, .2, 'sine'), kick: () => { tone(170, 55, .16, .5, 'sine'); noise(1500, 300, .05, .25); }, thud: () => { tone(130, 52, .2, .45, 'sine'); noise(500, 120, .1, .2); },
    net: () => noise(3200, 1400, .28, .25, .8), rim: () => { tone(880, 860, .3, .1); tone(1320, 1290, .22, .07); }, putt: () => { tone(1100, 500, .05, .25); noise(2500, 900, .04, .2); }, knock: () => tone(520, 260, .06, .2), cup: () => { tone(340, 210, .09, .3); tone(290, 180, .1, .25, 'triangle', .09); tone(620, 620, .1, .12, 'triangle', .28); tone(930, 930, .2, .12, 'triangle', .36); },
    bottle: () => { tone(230, 120, .12, .3); noise(700, 300, .18, .2, 2); }, tick: () => { noise(3500, 2500, .03, .25, 4); tone(900, 800, .03, .1); }, click: () => noise(2200, 1200, .05, .35, 3), slice: () => noise(1500, 5200, .22, .22, 1.5), clap: () => noise(1300, 500, .11, .4, .9), splat: () => { noise(900, 180, .28, .45, .8); tone(190, 70, .2, .25, 'sine'); },
    cluck: () => { tone(520, 800, .06, .13, 'sawtooth'); tone(700, 430, .09, .13, 'sawtooth', .08); }, chalk: () => noise(3800, 3200, .05, .05, 3)
  };
  let shake = 0; const fx = { snd: n => S[n] && S[n](), shake: n => { shake = Math.max(shake, n); } };

  // ---- screens
  const show = id => { document.querySelectorAll('.s').forEach(e => e.classList.toggle('on', e.id === id)); $('hud').classList.toggle('on', id === null); $('mute').classList.toggle('on', !['lang', null].includes(id)); $('mute').style.color = id === 'end' ? '#000' : ''; $('langB').classList.toggle('on', id === 'home'); $('nudge').className = ['lose', 'end'].includes(id) && !duel ? 'on' : ''; };
  const type = async (el, text, ms = 34) => { // letters already take their place, so lines never jump
    el.textContent = ''; const sp = [...text].map(ch => { const e = document.createElement('span'); e.textContent = ch; e.style.opacity = 0; el.append(e); return e; }); let fast = false;
    for (let i = 0; i < sp.length; i++) { sp[i].style.opacity = 1; if (fast || sp[i].textContent === ' ') continue; if (i % 2 === 0) S.blip(); const t = performance.now(), m = /[.,?]/.test(sp[i].textContent) ? ms * 4 : ms; await wait(m); if (performance.now() - t < m - 8) fast = true; }
  };
  addEventListener('pointerdown', e => { audio(); if (!e.target.closest('button') && skip) skip(); }, true);

  // ---- run. Everything random in it comes from its seed, so a friend can get the very same one
  const { rng, mix, pack, unpack } = DUEL, TRIES = 3, newRun = () => ({ seed: Math.random() * 0xFFFFFFFF >>> 0, ids: [] });
  let run = newRun(), duel = null; // duel: {n, seed, ids, p} from the link, plus tries used and the games won so far
  let left = [], streak = 0, last = '', cur = null, token = 0;
  const home = () => {
    token++; game = null; iris = 0; show('home'); const loose = Math.min(save.best, 9), uk = getLang() === 'uk'; /* the word that hangs by a thread: 't or не */ $('tee').style.setProperty('--a', -(loose ? uk ? 3 + loose * 2.2 : 5 + loose * 6 : 0) + 'deg'); $('tee').style.setProperty('--x', (uk ? loose * .14 : 0) + 'em'); $('tee').style.visibility = $('no').style.visibility = save.best >= GOAL ? 'hidden' : '';
    $('best').textContent = save.best ? `${tr(`best run: ${save.best} in a row.`)} ${tr(rank(save.best))}` : '';
  };
  const fresh = id => { const k = save.seen.lastIndexOf(id); return k < 0 ? 1.5 : save.seen.length - k <= 18 ? .12 : 1; }; // games you have just played stay away for a while
  const start = () => { streak = duel ? duel.got.length : 0; left = IDS.filter(i => !duel || !duel.got.includes(i)); run = duel ? { seed: duel.seed, ids: [...duel.got] } : newRun();
    save.runs++; store(); spin(); };
  const spin = async () => {
    const my = ++token, first = streak === 0, one = left.length === 1; const prog = Math.min(1, streak / (GOAL - 1)); cur = duel ? duelNext() : rig(left, prog, Math.random, fresh); last = cur; run.ids[streak] = cur;
    show('reel'); const W = $('win'), st = $('strip'); W.className = ''; st.textContent = ''; $('reelT').textContent = ''; $('ask').textContent = ''; $('try').classList.add('hid'); $('leave').hidden = true; if (duel) $('leave').textContent = tr(streak > duel.n ? 'that’s enough' : 'give up');
    const n = one ? 1 : first ? 26 : 17, names = []; let prev = null;
    for (let i = 0; i < n + 2; i++) { let o = left.filter(x => x !== prev && !(i === n - 1 && x === cur) ); let g = i === n ? cur : pick(o.length ? o : left); names.push(g); prev = g; }
    if (one) { names[0] = names[2] = null; }
    names.forEach((g, i) => { const e = document.createElement('div'); e.textContent = g ? tr(GAMES[g].name) : ''; if (i === n) e.className = 'hit'; st.append(e); });
    const row = st.firstChild.offsetHeight, end = -(n - 1) * row;
    st.style.transform = `translateY(${row * 3}px)`;
    await wait(first ? 250 : 900); if (my !== token) return; // black for a second
    const line = type($('reelT'), first ? (save.runs === 1 ? say('FIRST')[0] : pick(say('FIRST'))) : pick(say('NEXT')[streak - 1] || say('MORE')), 28);
    if (first) { await line; if (my !== token) return; }
    await new Promise(done => { // after a win the reel is already slowing down when you see it
      const dur = one ? 500 : first ? 2300 : 2000, pw = first ? 3.2 : 2.6, t0 = performance.now(); let lr = -1, sk = 0; skip = () => { sk = 1; };
      const f = now => { if (my !== token) return; const u = sk ? 1 : clamp((now - t0) / dur, 0, 1), y = lerp(row, end, 1 - (1 - u) ** pw); st.style.transform = `translateY(${y}px)`; const r = Math.round(y / row); if (r !== lr) { lr = r; S.reel(); } u < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f);
    });
    W.className = 'done'; S.land(); await wait(380); if (my !== token) return;
    if (first || streak === GOAL - 1) await type($('ask'), first ? (save.runs === 1 ? say('ASK')[0] : pick(say('ASK'))) : tr(pick(['you won’t.', 'don’t.', 'no pressure.']))); if (my !== token) return;
    $('try').classList.remove('hid'); $('leave').hidden = !duel; $('try').focus({ preventScroll: true });
  };

  // ---- game on the canvas
  const cv = $('cv'), c = cv.getContext('2d'); let game = null, V, sc, ox, oy, iris = 0, mode = '', bits = [], acc = 0, hintT = 0, intro = 0;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * r; cv.height = h * r; sc = Math.min(w / 480, h / 800); ox = (w - 480 * sc) / 2; oy = (h - 800 * sc) / 2; V = { L: -ox / sc, T: -oy / sc, R: 480 + ox / sc, B: 800 + oy / sc }; c.setTransform(r * sc, 0, 0, r * sc, r * ox, r * oy); };
  addEventListener('resize', size); size();
  const play = (id, d) => {
    token++; game = GAMES[id].make(d, run.ids[streak] === id ? rng(mix(duel && duel.fails ? mix(run.seed, duel.fails) : run.seed, IDS.indexOf(id))) : Math.random, fx); game.id = id; game.d = d; game.endT = 0; iris = 0; mode = 'open'; bits = []; acc = 0; shake = 0; show(null); S.whoosh();
    $('hint').textContent = tr(game.hint || GAMES[id].hint); $('hint').style.opacity = 1; $('hint').classList.add('mid'); hintT = 0; intro = Math.min(1.5, .75 + $('hint').textContent.length * .014); // longer lines stay a little longer
    $('dots').innerHTML = (streak >= GOAL ? `<b>${streak}</b>` : '') + dots(streak % GOAL, 'n', streak) + (duel ? `<em>${duel.n}</em>` : ''); { save.seen = [...save.seen.filter(i => i !== id), id].slice(-40); store(); }
  };
  const dots = (n, now, at = n) => Array.from({ length: GOAL }, (_, i) => `<i class="${i < n ? 'y' : i === n ? now : ''}${duel && Math.floor(at / GOAL) * GOAL + i === duel.n ? ' f' : ''}"></i>`).join(''); // f: the win that beats the friend
  const confetti = () => { for (let i = 0; i < 70; i++) bits.push({ x: 240 + (Math.random() - .5) * 120, y: 330, vx: (Math.random() - .5) * 900, vy: -250 - Math.random() * 750, r: Math.random() * 6, w: (Math.random() - .5) * 16, s: 7 + Math.random() * 8, f: pick(['#fff', '#ffc93c', '#e0245e', '#3554e8', '#4ade5b']) }); };
  const finish = () => {
    const o = game.over; game = null;
    if (o.win) { streak++; left = left.filter(i => i !== cur); if (duel) { duel.got.push(cur); duel.fails = 0; saveDuel(); } if (streak > save.best && !(duel && duel.tries)) { save.best = streak; store(); } streak === GOAL || streak === ALL ? ending() : won(o.msg); } else lost(o.msg);
  };
  const won = async msg => {
    const my = ++token, p = $('say').querySelector('p'), m = $('say').querySelector('small'); show('say'); p.textContent = m.textContent = '';
    await wait(260); if (my !== token) return; await type(p, pick(duel && streak === duel.n + 1 ? say('PASSED') : say('WON')[streak - 1] || say('WONMORE')), 46); if (my !== token) return; m.textContent = tr(msg) + ' ' + tr(duel ? `that’s ${streak}. your friend has ${duel.n}.` : streak < GOAL ? `that’s ${streak} of ${GOAL}.` : `that’s ${streak}.`); await wait(1500); if (my !== token) return; spin();
  };
  const lost = async msg => {
    if (duel) return duelLost(msg); $('again').textContent = tr('again'); $('toHome').textContent = tr('give up'); $('toHome').className = 'quiet';
    const my = ++token, h = $('lose').querySelector('h2'); show('lose'); $('why').textContent = tr(msg); $('rank').textContent = tr(rank(streak)); $('rankL').textContent = tr(streak ? `${streak} in a row. you are now` : 'you are now');
    $('row').innerHTML = streak < GOAL ? dots(streak, 'x') : `<b>${streak}</b>`; S.lose(); $('again').focus({ preventScroll: true });
    await type(h, streak === 0 || Math.random() < .5 ? say('LOST')[0] : pick(say('LOST').slice(1)), 40); if (my === token) nudge(my, 500);
  };
  const nudge = (my, ms) => { $('nudgeT').textContent = pick(say('NUDGE')[streak < 3 ? 0 : streak < 7 ? 1 : 2]); setTimeout(() => { if (my === token && $('nudge').className === 'on') { $('nudge').className = 'on open'; S.pop(); } }, ms); };

  // ---- duel: a friend's run from a link. Three tries for the whole run: a lost game is played again, the wins stay. Then an answer
  const duelKey = d => pack(d, IDS), saveDuel = () => { const { key, tries, fails, got, quit, done } = duel; save.duels = [...(save.duels || []).filter(q => q.key !== key), { key, tries, fails, got, quit, done }].slice(-20); store(); };
  const readDuel = () => { const d = unpack(location.hash, IDS); if (!d) return null; const key = duelKey(d), old = (save.duels || []).find(q => q.key === key && q.got); return { tries: 0, fails: 0, quit: false, done: false, ...old, ...d, key, got: old ? [...old.got] : [] }; }; // fails: tries lost on the current game, each one brings a new variant of it
  const duelNext = () => { const at = duel.got.length, o = IDS.filter(i => !duel.got.includes(i)), set = duel.ids[at]; return o.includes(set) ? set : rig(o, Math.min(1, at / (GOAL - 1)), rng(mix(duel.seed, 900 + at))); };
  const duelOver = () => duel.quit || duel.done || duel.tries >= TRIES || duel.got.length >= ALL;
  const triesLeft = () => tr(['three tries left', 'two tries left', 'one try left'][duel.tries]);
  const leave = () => { duel = null; try { history.replaceState(null, '', location.pathname + location.search); } catch { } home(); };
  const event = name => { try { window.goatcounter?.count?.({ path: `no-you-cant-${name}`, title: `No You Can’t: ${name}`, event: true }); } catch { } };
  const openDuel = async () => {
    const my = ++token; game = null; iris = 0; streak = duel.got.length; if (duelOver()) return duelEnd(''); const back = duel.tries || streak, up = streak > duel.n; const { n, p } = duel, ahead = duel.gave || p !== undefined && n < p; show('duel');
    $('duelRow').innerHTML = n < GOAL ? dots(n, 'x') : `<b>${n}</b>`; $('duelT').textContent = p === undefined ? n ? pick(say('DARE')) : tr('win once and you’re better. and still, you can’t.') : duel.gave ? `${tr(`you had ${p}.`)} ${tr('and they said “I can’t”. take a screenshot.')}` : `${tr(`you had ${p}.`)} ${tr(ahead ? 'you’re still better. don’t let it go to your head.' : n === p ? 'a draw. three tries to break it.' : 'so you’re losing. three tries to fix that.')}`; if (back) $('duelT').textContent = `${tr(`you have ${streak}.`)} ${triesLeft()}.`;
    $('duelGo').textContent = tr(ahead ? 'my own game' : back ? 'keep going' : 'let’s try'); $('duelNo').textContent = tr(up ? 'that’s enough' : 'give up'); $('duelNo').hidden = ahead; $('duelGo').focus({ preventScroll: true });
    await type($('duel').querySelector('h2'), tr(p === undefined ? n ? `your friend did ${n} in a row.` : 'your friend didn’t win once.' : duel.gave ? 'your friend gave up.' : `your friend answered: ${n}.`), 40); if (my !== token) return;
  };
  const duelLost = msg => { duel.tries++; duel.fails++; saveDuel(); duelEnd(msg); };
  // giving up is an admission, so it asks twice. Ahead of the friend it only ends the run
  const sure = () => { const up = streak > duel.n, q = $('sure'); q.querySelector('h2').textContent = tr(up ? 'stop here?' : 'so you admit it?'); q.querySelector('p').textContent = tr(up ? 'you’re ahead. the run ends now and that’s your answer.' : 'say it: “I can’t beat my friend.”'); $('sureNo').textContent = tr(up ? 'keep going' : 'no. one more'); $('sureYes').textContent = tr(up ? 'yes, stop' : 'I can’t. I give up'); q.classList.add('on'); S.pop(); $('sureNo').focus({ preventScroll: true }); };
  const unsure = () => $('sure').classList.remove('on');
  const giveUp = () => { const up = streak > duel.n; unsure(); duel[up ? 'done' : 'quit'] = true; saveDuel(); if (!up) event('giveup'); duelEnd(up ? '' : 'you gave up.'); };
  const duelEnd = async msg => {
    const my = ++token, h = $('lose').querySelector('h2'), over = duelOver(), n = streak, win = n > duel.n, tie = n === duel.n; show('lose'); $('why').textContent = tr(msg) + (over ? '' : ` ${triesLeft()}.`); $('row').innerHTML = n < GOAL ? dots(n, duel.done ? '' : 'x') : `<b>${n}</b>`;
    $('rankL').textContent = tr('you against your friend'); $('rank').textContent = `${n} : ${duel.n}`; $('again').textContent = tr(over ? 'my own game' : 'again'); $('toHome').textContent = tr(over ? 'send the answer' : win ? 'that’s enough' : 'give up'); $('toHome').className = over ? 'second' : 'quiet low';
    if (over && win) S.yes(); else S.lose(); $('again').focus({ preventScroll: true }); await type(h, pick(say(!over ? 'RETRY' : duel.quit ? 'GAVEUP' : win ? 'DUELWON' : tie ? 'DUELTIE' : 'DUELLOST')), 40);
  };
  // the message: a line of bragging, the run as dots, the link
  const send = () => {
    const r = duel ? { n: duel.got.length, seed: mix(duel.seed, TRIES), ids: [...duel.got, ...(duel.got.length < ALL ? [duelNext()] : [])], p: duel.n, gave: duel.quit || undefined } : { n: streak, seed: run.seed, ids: run.ids.slice(0, streak + 1) }, line = pick(say(!duel ? r.n ? 'SEND' : 'SEND0' : r.gave ? 'REPLYQUIT' : r.n > r.p ? 'REPLYWIN' : r.n < r.p ? 'REPLYLOSE' : 'REPLYTIE')).replace('#', r.n).replace('@', r.p);
    const text = `${line}\n${r.n <= GOAL ? '🟢'.repeat(r.n) + (r.ids.length > r.n && !(duel && duel.done) ? '🔴' : '') + '\n' : ''}${window.SHARE_BASE || document.querySelector('link[rel=canonical]').href}#${pack(r, IDS)}`; event(duel ? 'answer' : 'share');
    if (navigator.share && (!navigator.canShare || navigator.canShare({ text }))) navigator.share({ text }).catch(e => { if (e.name !== 'AbortError') copy(text); }); else copy(text);
  };
  const copy = async text => {
    let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { } t.remove(); }
    const t = $('toast'); t.textContent = ok ? tr('copied. now send it to a friend.') : text; t.className = ok ? 'on' : 'on raw'; clearTimeout(copy.t); copy.t = setTimeout(() => { t.className = ''; }, ok ? 2600 : 15000);
  };
  const ending = () => { token++; const e = $('end'), all = streak >= ALL; $('endT').textContent = tr(duel && duel.tries ? all ? `All ${ALL}. Not on the first try, but all ${ALL}. I have nothing else to say to you.` : `Ten. Not on the first try, but fine. There are ${ALL - GOAL} more, by the way. You can’t.` : all ? `All ${ALL}. In a row. One try each. I have nothing else to say to you.` : `Ten in a row, one try each. Fine. There are ${ALL - GOAL} more, by the way. You can’t.`); $('endB').textContent = tr(all ? 'do it again, then' : 'keep going'); show(null); $('hud').classList.remove('on'); void e.offsetWidth; show('end'); S.yes(); if (!duel) nudge(token, 4300); };

  let pt = performance.now();
  const frame = now => {
    const dt = Math.min(.05, (now - pt) / 1000); pt = now; requestAnimationFrame(frame);
    if (!game) return;
    const blind = GAMES[game.id].blind; if (mode === 'open' && !(blind && intro > 0)) { iris = Math.min(1, iris + dt / (blind ? .22 : .45)); if (iris >= 1) mode = 'run'; }
    if (intro > 0 && (intro -= dt) <= 0) $('hint').classList.remove('mid'); // the scene waits while you read
    acc += dt; while (acc >= 1 / 120) { if (intro <= 0) { const was = game.over; game.update(1 / 120); if (game.over && !was) { game.endT = 0; if (game.over.win) confetti(); } } acc -= 1 / 120; }
    if (game.over) { game.endT += dt; if (game.endT > 1.25 && mode !== 'shut') mode = 'shut'; }
    if (mode === 'shut') { iris = Math.max(0, iris - dt / .35); }
    if (intro <= 0) hintT += dt; if (hintT > 3.2 || game.over) $('hint').style.opacity = 0;
    c.save(); if (shake > .2) { c.translate((Math.random() - .5) * shake * 2, (Math.random() - .5) * shake * 2); shake *= Math.exp(-dt * 9); }
    c.save(); game.draw(c, V); c.restore();
    for (const b of bits) { b.vy += 1500 * dt; b.vx *= .985; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.f; c.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); c.restore(); }
    c.restore();
    if (iris < 1) { const R = Math.hypot(V.R - V.L, V.B - V.T) / 2 * 1.02, e = mode === 'open' ? out(iris) : iris * iris; c.fillStyle = '#000'; c.beginPath(); c.rect(V.L - 20, V.T - 20, V.R - V.L + 40, V.B - V.T + 40); c.arc(240, 400, Math.max(.01, R * e), 0, Math.PI * 2, true); c.fill(); }
    if (mode === 'shut' && iris <= 0) finish();
  };
  requestAnimationFrame(frame);

  // ---- input: every screen point maps to the 480x800 scene
  let pid = null; const P = e => [(e.clientX - ox) / sc, (e.clientY - oy) / sc, e.timeStamp / 1000], live = () => game && !game.over && intro <= 0;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (game && intro > 0 && (iris > .9 || GAMES[game.id].blind)) { intro = 1e-6; return; } if (pid !== null || !live()) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { } game.down(...P(e)); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== pid || !game || !game.move) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(q => game.move(...P(q))); });
  const up = e => { if (e.pointerId !== pid) return; pid = null; if (game && game.up) game.up(...P(e)); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  for (const ev of ['touchstart', 'touchmove']) cv.addEventListener(ev, e => e.preventDefault(), { passive: false });
  addEventListener('contextmenu', e => e.preventDefault());
  let kd = false; addEventListener('keydown', e => { if (e.code !== 'Space' || !game) return; e.preventDefault(); if (!kd && live() && GAMES[game.id].key) { kd = true; game.down(240, 400, 0); } });
  addEventListener('keyup', e => { if (e.code !== 'Space' || !kd) return; kd = false; if (game && game.up) game.up(240, 400, 0); });

  // ---- buttons
  const on = (id, f) => $(id).addEventListener('click', () => { audio(); f(); });
  on('play', start); on('again', () => !duel ? start() : duelOver() ? leave() : play(cur, lev())); on('endB', () => duel && streak >= ALL ? duelEnd('') : streak >= ALL || !streak ? start() : spin()); on('endH', () => !duel ? home() : duelOver() ? duelEnd('') : sure()); on('toHome', () => !duel ? home() : duelOver() ? send() : sure()); on('leave', sure); on('sureNo', unsure); on('sureYes', giveUp); on('nudge', send);
  on('duelGo', () => { if (duel.gave || duel.p !== undefined && duel.n < duel.p) return leave(); event('duel'); start(); }); on('duelNo', sure); const enter = () => { duel = readDuel(); duel ? openDuel() : home(); }; addEventListener('hashchange', () => { if (save.lang && unpack(location.hash, IDS)) enter(); });
  const lev = () => Math.min(1, streak / (GOAL - 1)); on('try', () => play(cur, lev()));
  on('langB', () => { token++; show('lang'); });
  const ml = () => $('mute').setAttribute('aria-pressed', save.mute); on('mute', () => { save.mute = !save.mute; store(); ml(); }); ml();
  const TITLE = { en: '<span id="no" class="f">no</span><br>you<br>can<span id="tee" class="f">’t</span>', uk: '<span id="no" class="f">ні,</span><br><span id="tee" class="f">не</span><br>зможеш' };
  const applyLang = l => { setLang(l); save.lang = l; store(); document.documentElement.lang = l; $('ttl').innerHTML = TITLE[l]; $('ttl2').innerHTML = TITLE[l].replace(/ id="\w+"/g, ''); document.querySelectorAll('[data-t]').forEach(e => { e.textContent = tr(e.dataset.t); }); $('langB').innerHTML = document.querySelector(`#lang [data-l=${l}] svg`).outerHTML; };
  document.querySelectorAll('#lang button').forEach(b => b.addEventListener('click', () => { audio(); applyLang(b.dataset.l); enter(); }));
  try { document.fonts.load('800 20px Gabarito', 'a'); document.fonts.load('800 20px Rubik', 'ї'); } catch { }
  applyLang(save.lang || 'en'); if (new_) { save.lang = null; store(); show('lang'); } else enter();
}
