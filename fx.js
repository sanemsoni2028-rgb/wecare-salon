'use strict';
/* Sounds, sticker reactions, sparkles and confetti, brought over from the PixalPetalCo 2027 Study Planner.
   Every sound is made live by the phone itself (no audio files). Sticker licence: CREDITS.txt. */
const FX = (() => {
  let ac = null, master = null, noiseBuf = null, on = true;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const vary = (x, p = .1) => x * (1 + (Math.random() * 2 - 1) * p);

  /* ---------- sound engine ---------- */
  function ctx() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const c = ac.createDynamicsCompressor();
        c.threshold.value = -16; c.knee.value = 14; c.ratio.value = 5; c.attack.value = .003; c.release.value = .2;
        master = ac.createGain(); master.gain.value = 1.3; master.connect(c); c.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch { return null; }
  }
  // a tone: frequency f (optionally gliding to f2), starting t0 seconds from now, lasting d seconds
  function tone(f, t0, d, type = 'sine', v = .08, f2 = 0) {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), T = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, T);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
    g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + Math.min(.012, d / 3)); g.gain.exponentialRampToValueAtTime(.0001, T + d);
    o.connect(g); g.connect(master); o.start(T); o.stop(T + d + .05);
  }
  // a burst of filtered noise: clicks, splashes, sprays
  function noise(t0, d, {f = 2000, q = 1, type = 'bandpass', v = .08, f2 = 0} = {}) {
    const a = ctx(); if (!a) return;
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), T = a.currentTime + t0;
    s.buffer = noiseBuf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, T);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, T + d);
    g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + Math.min(.004, d / 3)); g.gain.exponentialRampToValueAtTime(.0001, T + d);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(T, Math.random() * .5); s.stop(T + d + .03);
  }

  const SND = {
    // booking done: a bright double bell
    booked() { [1047, 1319, 1568, 2093].forEach((f, i) => { tone(f, i * .11, .4, 'triangle', .14); tone(f, .75 + i * .11, .55, 'triangle', .14); }); },
    // the salon's alarm: two loud trills, like a phone ringing
    ring() { for (const t of [0, .5]) for (let i = 0; i < 6; i++) { tone(1568, t + i * .06, .06, 'square', .16); tone(2093, t + i * .06 + .03, .05, 'square', .12); } },
    tap() { tone(vary(1250, .04), 0, .035, 'sine', .08); },
    tick() { tone(660, 0, .12, 'triangle', .08); tone(990, .06, .14, 'triangle', .08); },
    un() { tone(330, 0, .1, 'sine', .08); },
    bloop() { const b = vary(360, .14); tone(b, 0, .1, 'sine', .17, b * 2.4); tone(b * 4, .085, .05, 'sine', .06, b * 2.6); },
    bubbles() { [0, .07, .15].forEach((t, i) => tone(vary(480 + i * 90, .12), t, .08, 'sine', .1, 1000 + i * 120)); },
    boop() { const b = vary(300, .08); tone(b, 0, .13, 'sine', .14, b * 1.75); tone(b * 2, 0, .1, 'sine', .04, b * 3.2); },
    boing() { tone(200, 0, .12, 'sine', .14, 520); tone(420, .15, .09, 'sine', .08, 220); tone(300, .27, .07, 'sine', .05, 180); },
    sparkle() { [1568, 1976, 2349, 3136].forEach((f, i) => tone(f, i * .05, .22, 'sine', .055)); },
    shine() { [1568, 1760, 2093, 2349, 2637, 3136].forEach((f, i) => tone(f, i * .045, .3, 'sine', .05)); },
    chime() { tone(vary(880, .02), 0, .5, 'triangle', .08); tone(1320, .09, .55, 'sine', .055); tone(1760, .18, .5, 'sine', .03); },
    kiss() { noise(0, .016, {f:2800, type:'highpass', v:.2}); tone(720, .01, .07, 'sine', .13, 1350); },
    spray() { noise(0, .13, {f:vary(5200, .06), q:.7, type:'highpass', v:.24}); noise(.07, .1, {f:vary(6400, .06), q:.8, type:'highpass', v:.15}); },
    splash() { noise(0, .2, {f:700, f2:2600, q:.8, v:.24}); tone(vary(520, .1), .04, .08, 'sine', .08, 900); tone(vary(640, .1), .11, .08, 'sine', .07, 1050); },
    snip() { noise(0, .018, {f:4200, q:2, v:.6}); tone(2600, 0, .03, 'triangle', .07, 3200); noise(.12, .02, {f:5200, q:2, v:.55}); tone(3100, .12, .03, 'triangle', .07, 3800); },
    zip() { for (let i = 0; i < 12; i++) noise(i * .024, .014, {f:2200 + i * 260, q:2.4, v:.18}); tone(1900, .31, .05, 'triangle', .05); },
    shutter() { noise(0, .014, {f:4200, q:1.6, v:.55}); noise(.032, .024, {f:1600, q:1.4, v:.4}); },
    door() { tone(659, 0, .8, 'sine', .1); tone(1318, 0, .5, 'sine', .028); tone(523, .3, .9, 'sine', .1); tone(1046, .3, .6, 'sine', .028); },
    jingle() { [2093, 2637, 3136].forEach((f, i) => tone(f, i * .05, .26, 'triangle', .06)); },
    clink() { tone(vary(3136, .02), 0, .16, 'sine', .1); tone(vary(4186, .02), .015, .12, 'sine', .05); tone(vary(2093, .02), .03, .2, 'triangle', .045); },
    coin() { tone(1319, 0, .06, 'triangle', .11); tone(1760, .06, .3, 'sine', .11); tone(2637, .07, .14, 'sine', .04); },
    cheer() { tone(vary(520, .03), 0, .09, 'triangle', .1, 700); tone(vary(780, .03), .08, .12, 'triangle', .1, 1050); tone(1318, .18, .26, 'sine', .08); },
    medal() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .35, 'triangle', .11)); },
    party() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .08, .5, 'triangle', .1)); for (let i = 0; i < 24; i++) noise(.3 + Math.random() * .9, .05, {f:vary(1900, .45), q:.7, v:.13}); },
    // a party popper: the pop, then a little fanfare and falling crackles
    blast() { noise(0, .09, {f:900, q:.6, v:.7}); tone(190, 0, .17, 'sine', .25, 60); noise(.04, .28, {f:3400, type:'highpass', v:.17}); [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .14 + i * .07, .5, 'triangle', .09)); for (let i = 0; i < 34; i++) noise(.2 + Math.random() * 1.3, .04, {f:vary(2600, .5), q:1, v:.12}); }
  };
  function play(name) {
    if (!on || !SND[name]) return;
    try { SND[name](); } catch { /* this phone cannot play sound */ }
  }

  /* ---------- 3D stickers ---------- */
  const st = (key, cls = '') => `<img class="st ${cls}" src="img/3d/${key}.webp" alt="" data-sk="${key}" draggable="false">`;
  // what each sticker does when touched: [movement, what flies out, sound]
  const REACT = {
    thread:['spin', 'sparkle', 'boing'], honey:['drip', 'bubble', 'bloop'], lotion:['wiggle', 'bubble', 'spray'], glow:['shine', 'star', 'shine'],
    sun:['spin', 'sparkle', 'sparkle'], soap:['wiggle', 'bubble', 'bubbles'], lotus:['sway', 'leaf', 'chime'], gem:['shine', 'sparkle', 'sparkle'],
    scissors:['snip', 'sparkle', 'snip'], palette:['flip', 'star', 'boop'], shower:['drip', 'bubble', 'splash'], nails:['wiggle', 'sparkle', 'kiss'],
    massage:['sway', 'heart', 'chime'], lipstick:['hop', 'heart', 'kiss'], crown:['shine', 'star', 'medal'], bags:['wob', 'star', 'zip'],
    gift:['hop', 'star', 'cheer'], house:['hop', 'heart', 'door'], calendar:['flip', 'star', 'tick'], girl:['happy', 'heart', 'bloop'],
    blossom:['spin', 'leaf', 'bubbles'], sparkles:['shine', 'sparkle', 'sparkle'], star:['spin', 'star', 'sparkle'], ring:['shine', 'sparkle', 'clink'],
    camera:['hop', 'sparkle', 'shutter'], pin:['hop', 'heart', 'boop'], phone:['jingle', 'sparkle', 'jingle'], map:['wob', 'sparkle', 'boop'],
    party:['hop', 'star', 'cheer'], haircut:['happy', 'sparkle', 'snip'], mirror:['flip', 'sparkle', 'shine'], heart:['beat', 'heart', 'kiss'],
    bouquet:['sway', 'leaf', 'bubbles'], whatsapp:['hop', 'heart', 'bubbles'], instagram:['happy', 'sparkle', 'shutter'],
    maps:['wob', 'sparkle', 'boop']
  };

  /* ---------- sparkles, floating text, ribbon, confetti ---------- */
  const COLS = ['#C99A3B', '#D96C87', '#8fa98c', '#4f6b50', '#E8BCC0', '#F0C94A'];
  const GLYPH = {
    sparkle:['✦', ['#E0BC63', '#C99A3B', '#8fa98c', '#f6d96b']], heart:['♥', ['#D96C87', '#E8A0AE', '#E3A27E']],
    star:['★', ['#F0C94A', '#E0BC63', '#C99A3B']], bubble:['○', ['#7fa8c9', '#b3a8d6', '#8fa98c']], leaf:['❀', ['#D96C87', '#8fa98c', '#E8A0AE']]
  };
  function add(tag, cls, css, ms) {
    const e = document.createElement(tag);
    e.className = cls; e.style.cssText = css;
    document.getElementById('fx').appendChild(e);
    setTimeout(() => e.remove(), ms);
    return e;
  }
  function burst(x, y, kind = 'sparkle', n = 10) {
    if (calm()) return;
    const [ch, cols] = GLYPH[kind] || GLYPH.sparkle;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + rnd(-.3, .3), d = rnd(30, 62);
      add('i', 'spark', `left:${x}px;top:${y}px;color:${cols[i % cols.length]};font-size:${rnd(12, 22).toFixed(0)}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 10}px`, 800).textContent = ch;
    }
    add('i', 'ringfx', `left:${x}px;top:${y}px`, 650);
  }
  function float(x, y, text) {
    if (!calm()) add('b', 'flo', `left:${x}px;top:${y}px`, 1100).textContent = text;
  }
  function ribbon(text, sub) {
    const e = add('div', 'ribbon', '', 3200);
    e.innerHTML = '<svg viewBox="0 0 640 120" aria-hidden="true"><path d="M0 34H64L46 60L64 86H0L18 60Z" fill="#22362a"/><path d="M640 34H576L594 60L576 86H640L622 60Z" fill="#22362a"/><path d="M52 16H588V104H52Z" fill="#4f6b50" stroke="#22362a" stroke-width="4" stroke-linejoin="round"/><path d="M52 16H588V42H52Z" fill="#fff" fill-opacity=".16"/></svg><div class="rt"><b></b><span></span></div>';
    e.querySelector('b').textContent = text; e.querySelector('span').textContent = sub;
    setTimeout(() => e.classList.add('out'), 2600);
  }
  // bits fly out in a circle from the middle, or in a spray when a source has a direction (a)
  function confetti(big = 1, from = [{x:innerWidth / 2, y:innerHeight * .42}], life = 2600) {
    if (calm()) return;
    const cv = document.getElementById('confetti'), g = cv.getContext('2d'), dpr = devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bits = from.flatMap(s => Array.from({length:Math.round(130 * big / Math.max(1, from.length * .7))}, (_, i) => {
      const spray = s.a !== undefined;
      const a = spray ? s.a + rnd(-.38, .38) : Math.random() * 6.2832, v = spray ? rnd(9, 25) : 4 + Math.random() * 11 * big;
      return {x:s.x, y:s.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - (spray ? 0 : 6), w:6 + Math.random() * 8, h:4 + Math.random() * 5, r:Math.random() * 6, vr:(Math.random() - .5) * .45, c:COLS[i % COLS.length], round:i % 5 === 0};
    }));
    const t0 = performance.now(), mine = cv.dataset.run = String(Number(cv.dataset.run || 0) + 1);
    (function step(t) {
      const k = Math.max(0, t - t0) / life;
      if (cv.dataset.run !== mine) return;   // a newer burst has taken over the canvas
      g.clearRect(0, 0, innerWidth, innerHeight);
      if (k >= 1) return;
      for (const p of bits) {
        p.x += p.vx; p.y += p.vy; p.vy += .33; p.vx *= .985; p.r += p.vr;
        g.save(); g.globalAlpha = 1 - k * k; g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
        if (p.round) { g.beginPath(); g.arc(0, 0, p.h, 0, 6.2832); g.fill(); } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        g.restore();
      }
      requestAnimationFrame(step);
    })(t0);
  }
  // party poppers blast from both bottom corners, with a burst in the middle
  function poppers() {
    if (calm()) return;
    const W = innerWidth, H = innerHeight;
    confetti(2, [{x:0, y:H * .9, a:-1.1}, {x:W, y:H * .9, a:-2.04}, {x:W / 2, y:H * .38}], 3400);
    for (const side of ['popl', 'popr']) add('img', 'popper ' + side, '', 2200).src = 'img/3d/party.webp';
  }

  /* the pop: the sticker inside el jumps, throws sparkles and makes its own sound */
  function pop(el, key) {
    const img = el.matches('img.st') ? el : el.querySelector('img.st');
    const [move, kind, sound] = REACT[key || img?.dataset.sk] || ['happy', 'sparkle', 'bloop'];
    const box = (img || el).getBoundingClientRect();
    if (img && !calm()) {
      img.style.animation = 'none'; void img.offsetWidth;
      img.style.animation = `rx-${move} .8s cubic-bezier(.3,.8,.4,1)`;
      clearTimeout(img._t); img._t = setTimeout(() => { img.style.animation = ''; }, 850);
    }
    burst(box.left + box.width / 2, box.top + box.height / 2, kind, 9);
    play(sound);
    try { navigator.vibrate?.(10); } catch { /* not supported */ }
  }

  // the alarm was switched on by hand, so it rings even when the app's tap sounds are off
  const ring = () => { try { SND.ring(); } catch { /* this phone cannot play sound */ } };

  return {play, ring, pop, burst, float, ribbon, confetti, poppers, st, setOn:v => { on = v; }};
})();
