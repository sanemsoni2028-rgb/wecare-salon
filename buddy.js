'use strict';
/* Chiku walking along the bottom of the screen. Between walks she waves, blow-dries, snips, dances, spins or dozes off;
   her eyes follow a finger, she can be picked up and dropped, and a tap opens quick help (the same free answers as the
   Help page). Her drawing and face are in doll.js. */

(() => {
  const RESTS_ON = ['help', 'admin', 'book', 'pass-new', 'pass-visit', 'privacy', 'loyalty'];   // pages where she would be in the way
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const asleep = () => { try { return sessionStorage.getItem('wc_buddy') === 'off'; } catch { return false; } };
  const WIDE = 74;          // how much of the screen she takes, in px
  const DOZE = 45000;       // left alone this long, she nods off
  const any = list => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  // what she says for a page or a happening: the face, and the same words as in snd/c-<name>.mp3
  const SAY = {
    hello:['wink', 'Namaste! Main Chiku hoon. Aapko kya chahiye?'],
    home:['happy', 'Namaste! Main Chiku hoon. Aapka swagat hai!'],
    reviews:['love', 'Apna review dijiye! Service kaisi lagi?'],
    treatments:['happy', 'Kisi bhi treatment ko touch karke poori jaankari lijiye.'],
    details:['think', 'Iski poori jaankari yahan padhiye.'],
    help:['happy', 'Koi bhi sawal ho, yahan poochiye. Main madad karoongi!'],
    offers:['wow', 'Yeh rahe aaj ke offers! Jo pasand aaye, touch kijiye.'],
    bookings:['smile', 'Aapki saari bookings yahan hain.'],
    account:['smile', 'Yahan apna naam aur number save kijiye.'],
    services:['happy', 'Apni service chuniye aur Add dabaiye!'],
    bridal:['love', 'Waah! Dulhan ke packages yahan dekhiye.'],
    pay:['smile', 'QR code scan karke payment kijiye.'],
    loyalty:['love', 'Aapka loyalty card! 2 stamp salon ki taraf se gift.'],
    cart:['happy', 'Yeh rahi aapki list. Ab time chun lijiye.'],
    book:['smile', 'Apna din aur time chuniye.'],
    calendar:['happy', 'Apna birthday yahan save kijiye!'],
    pass:['wow', 'Saal bhar free threading wala offer dekhiye!'],
    quiz:['think', 'Chaliye, aapke liye sahi treatment dhoondhte hain!'],
    refer:['happy', 'Apne doston ko bhi bulaiye!'],
    glow:['happy', 'Chaliye, Glow Challenge shuru karein!'],
    dulhan:['love', 'Shaadi ki taiyari ka plan yahan dekhiye.'],
    festive:['happy', 'Tyohaar ke liye taiyar ho jaiye!'],
    mypack:['happy', 'Apni pasand ki services chuniye, aur apna package banaiye!'],
    added:['happy', 'Waah! Badhiya pasand!'],
    send:['love', 'Apni booking WhatsApp par bhej dijiye.'],
    sent:['love', 'Aapki request salon ko mil gayi hai.'],
    stamp:['happy', 'Waah! Aapka stamp lag gaya!'],
    full:['love', 'Badhai ho! Aapki free service taiyar hai!'],
    thanks:['happy', 'Thank you! Aapka review mil gaya.']
  };
  const pageKey = page => page.startsWith('cat-') || page === 'combos' ? 'services' : page === 'pay' || page.startsWith('pay-') ? 'pay'
    : page.startsWith('pass') ? 'pass' : page === 'birthday' ? 'calendar' : page === 'done' ? 'bookings' : page;
  const TIPS = ['Koi sawal ho to mujhe tap karein.', 'Aaj kya karwana hai?', 'Mujhe pakad kar idhar-udhar bhi le ja sakte hain!'];
  // the little things she does between walks: move, face, how long, and the sound that goes with it
  const TRICKS = [['wave', 'happy', 2200, 'giggle'], ['dry', 'smile', 2600], ['snip', 'wink', 2000, 'giggle'], ['tilt', 'think', 2200, 'hmm'], ['dance', 'happy', 2800, 'laugh'],
    ['spin', 'wow', 1000, 'whee'], ['jump', 'happy', 1100, 'yay'], ['', 'love', 2200, 'aww'], ['', 'wink', 1200, 'giggle']];

  const el = document.createElement('div');
  el.id = 'buddy';
  el.hidden = true;
  el.innerHTML = `<p class="bsay" role="status"></p><button type="button" class="bgirl" aria-label="Chiku se poochein. Madad chahiye?">${miniRig()}</button>`;
  const say = el.querySelector('.bsay'), girl = el.querySelector('.bgirl'), mn = el.querySelector('.mn');

  // the app is at most 480px wide, also on a big screen
  const ends = () => { const left = Math.max(0, (innerWidth - 480) / 2) + 6; return [left, left + Math.min(innerWidth, 480) - WIDE - 12]; };
  let x = null, echo, sayTimer, talkTimer, actTimer, lookTimer, scrolled = 0, touched = performance.now(), dozing = false, drag = null, dragged = -1000, turn = 0, trick = 0, waiting = '', cheered = -1e5;
  const said = new Set();

  function place(to, ms) {
    el.style.setProperty('--walk', ms ? ms + 'ms' : '0ms');
    el.style.setProperty('--x', Math.round(to) + 'px');
    el.classList.toggle('lefty', to + WIDE / 2 < innerWidth / 2);   // the words open towards the middle
    x = to;
  }
  const rest = () => { mn.dataset.act = ''; mn.dataset.face = 'smile'; el.classList.remove('walking', 'turned'); };
  function act(move, face = 'smile', ms = 2000) {
    clearTimeout(actTimer);
    el.classList.remove('walking', 'turned');
    mn.dataset.act = '';
    void mn.offsetWidth;   // the same move can then start again
    mn.dataset.act = move;
    mn.dataset.face = face;
    actTimer = setTimeout(rest, ms);
  }
  const free = () => !el.hidden && !dozing && !drag && !el.classList.contains('away') && !el.classList.contains('talking');

  // to one side or the other, never parked in the middle where the buttons are
  function walk() {
    if (!free() || calm.matches || el.classList.contains('tucked')) return;
    const [min, max] = ends(), spin = document.querySelector('#spinfab');
    const goLeft = spin ? true : x > (min + max) / 2;
    const to = goLeft ? min + Math.random() * 40 : max - Math.random() * 40;
    const ms = Math.max(600, Math.abs(to - x) / 80 * 1000);
    act('walk', 'smile', ms);
    el.classList.add('walking');
    el.classList.toggle('turned', to > x);
    place(to, ms);
  }
  // walk, then a trick, then walk again
  function live() {
    if (!free() || document.hidden) return;
    if (turn++ % 2 === 0) return walk();
    const f = festNow();
    const [move, face, ms, sound] = f && turn % 4 === 0 ? ['dance', 'happy', 2800, 'laugh'] : TRICKS[trick++ % TRICKS.length];
    act(move, face, ms);
    murmur(sound);
  }

  function speak(text, face) {
    if (el.hidden || !text) return;
    say.textContent = text;
    el.classList.add('talking');
    mn.classList.add('talking');
    if (face) mn.dataset.face = face;
    clearTimeout(sayTimer);
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => { if (speaker.paused) mn.classList.remove('talking'); }, Math.min(2800, text.length * 55));
    sayTimer = setTimeout(() => { el.classList.remove('talking'); if (!mn.dataset.act) mn.dataset.face = 'smile'; }, 4200);
  }
  const hush = () => { el.classList.remove('talking'); mn.classList.remove('talking'); };
  const lineFor = key => { const [face, text] = SAY[key] || ['smile', 'Main yahin hoon, kuch bhi poochiye.']; return [withName(text), face]; };
  // once for each page in a visit, a moment after it opens
  function greet() {
    const page = route(), key = pageKey(page);
    if (said.has(key)) return;
    setTimeout(() => {
      if (route() !== page || el.hidden || drag || said.has(key)) return;
      said.add(key);
      const f = festNow();
      if (page === 'home') act(f ? 'dance' : 'wave', 'happy', 2600);
      if (page === 'home' && f) speak(`${withName('Namaste!')} ${festWish(f)} Taiyari mein madad chahiye?`, 'happy');
      else speak(...lineFor(key));
    }, 1100);
  }

  /* ---------- what she does about what happens ---------- */
  const DONE = {
    added:() => {
      act('jump', 'happy', 1100);
      if (performance.now() - cheered > 8000) { cheered = performance.now(); voice('added'); speak(...lineFor('added')); }
      else voice('giggle');
    },
    removed:() => { act('', 'sad', 1800); voice('sad'); },
    booked:() => {
      const key = bookings[0]?.synced ? 'sent' : 'send';   // without the salon's sheet the booking still has to go on WhatsApp
      act('dance', 'love', 3200);
      speak(...lineFor(key));
      setTimeout(() => voice(key), 900);   // after the booking chime
    }
  };
  function react(kind) {
    if (el.hidden) { waiting = kind; return; }   // she does it as soon as she is back
    DONE[kind]?.();
  }
  window.mini = {react};

  function wake() {
    if (!dozing) return;
    dozing = false;
    act('jump', 'wow', 1100);
    voice('wow');
    speak('Arre! Aap aa gaye? Boliye.', 'wow');
  }
  // her eyes turn to the finger
  function look(e) {
    if (el.hidden) return;
    const box = mn.getBoundingClientRect(), dx = e.clientX - (box.left + box.width * .54), dy = e.clientY - (box.top + box.height * .29), far = Math.hypot(dx, dy) || 1;
    const k = Math.min(far, 90) / 90;
    el.style.setProperty('--lx', (dx / far * k * 5 * (el.classList.contains('turned') ? -1 : 1)).toFixed(1) + 'px');
    el.style.setProperty('--ly', (dy / far * k * 4.5).toFixed(1) + 'px');
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => { el.style.removeProperty('--lx'); el.style.removeProperty('--ly'); }, 2600);
  }

  // pages with Add buttons, boxes or cards down the right side
  const TUCKS = /^(cat-.*|combos|bridal|offers|treatments|festive|cart|pay|pay-.*|refer|glow|calendar|mypack)$/;

  // is something else on the screen that she must not cover?
  const busy = () => asleep() || RESTS_ON.includes(route()) || document.querySelector('#sheet, #splash, .wel, #spinbox, #zoom, #alarmbox:not(:empty)')
    || document.activeElement?.matches('input, textarea, select');
  function check() {
    if (!soundOn && !speaker.paused) quiet();
    const hide = Boolean(busy());
    if (hide !== el.hidden) {
      el.hidden = hide;
      if (!hide) {
        if (x === null) place(ends()[1], 0);
        touched = performance.now();
        greet();
        if (waiting) { const kind = waiting; waiting = ''; setTimeout(() => react(kind), 500); }
      }
    }
    if (hide) return;
    const tuck = TUCKS.test(route());
    el.classList.toggle('tucked', tuck);
    if (tuck && !drag) {   // flush to the nearer side
      const [min, max] = ends(), side = x + WIDE / 2 < innerWidth / 2 ? min : max;
      if (Math.abs(x - side) > 1) place(side, 400);
    }
    el.classList.toggle('away', performance.now() - scrolled < 700);   // she ducks while the page is being scrolled
    if (!dozing && !drag && !calm.matches && performance.now() - touched > DOZE) {
      dozing = true;
      hush();
      act('sleep', 'sleep', 1e8);
      voice('yawn');
    }
  }

  /* ---------- her voice and sounds ---------- */
  // snd/c-*.mp3 are her lines (SAY), snd/s-*.mp3 the little noises that go with her face
  const CLIPS = [...Object.keys(SAY), 'giggle', 'laugh', 'whee', 'yay', 'wow', 'sad', 'aww', 'hmm', 'yawn'];
  const clip = name => `snd/${SAY[name] ? 'c' : 's'}-${name}.mp3`;
  const ready = {}, speaker = new Audio();
  CLIPS.forEach(name => fetch(clip(name)).then(r => r.ok ? r.blob() : null).then(b => { if (b) ready[name] = URL.createObjectURL(b); }).catch(() => {}));
  const mouths = () => document.querySelectorAll('#buddy .mn, #sheet .mn');
  const quiet = () => speaker.pause();
  // called straight from a tap: iPhones only start sound that way
  function voice(name) {
    if (!soundOn || !name || name === 'giggle' || name === 'laugh') return;   // she never laughs out loud
    sounded = performance.now();
    speaker.dataset.clip = name;
    speaker.src = ready[name] || clip(name);
    speaker.play()?.catch(() => { /* she still shows the words */ });
  }
  // on her own she is heard only now and then, and never before the screen has been touched
  let sounded = -1e5;
  const murmur = name => { if (performance.now() - sounded > 14000 && navigator.userActivation?.hasBeenActive !== false) voice(name); };
  window.mini.sound = voice;
  // her mouth moves for as long as a happy sound is heard
  speaker.addEventListener('playing', () => mouths().forEach(m => m.classList.toggle('talking', ['smile', 'happy', 'wink', 'love'].includes(m.dataset.face))));
  ['pause', 'ended', 'error'].forEach(t => speaker.addEventListener(t, () => { if (speaker.paused) mouths().forEach(m => m.classList.remove('talking')); }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });

  // her words for a page or a thing touched: heard at once, and shown in her bubble when the page is up
  function talk(key) {
    if (!SAY[key] || asleep()) return;
    said.add(key);
    voice(key);
    clearTimeout(echo);
    echo = setTimeout(() => speak(...lineFor(key)), 450);
  }
  // whatever tab, tile or card is touched, she says something about it (not for the arrow that goes back)
  document.addEventListener('click', e => {
    if (e.target.closest('[data-treat], [data-info]')) return talk('details');
    if (e.target.closest('[data-go=""]')) return talk('home');   // "Shuru karein" on the welcome card
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.closest('.bar')) talk(pageKey(a.getAttribute('href').slice(1) || 'home'));
  }, true);

  /* ---------- the quick help, with Chiku herself ---------- */
  let showTimer;
  // one of her moves, in the help sheet
  function show(move, face, ms) {
    const m = document.querySelector('#sheet .mn');
    if (!m) return;
    clearTimeout(showTimer);
    m.classList.remove('talking');
    m.dataset.act = '';
    void m.offsetWidth;
    m.dataset.act = move;
    m.dataset.face = face;
    showTimer = setTimeout(() => { m.dataset.act = ''; m.dataset.face = 'smile'; }, ms);
  }
  function helpSheet() {
    const opt = (q, label, icon) => `<button type="button" data-bask="${esc(q)}">${li(icon)}<span>${label}</span></button>`;
    const fun = (move, face, ms, sound, label) => `<button type="button" data-bshow="${move} ${face} ${ms} ${sound}">${label}</button>`;
    openSheet(`<div class="shbody bhelp">
      <div class="bhead">${miniRig('happy', 'wave')}<div><h2>${esc(withName('Namaste! Main Chiku hoon. Aapki kya madad karoon?'))}</h2><p>Turant jawab, 24 ghante</p></div></div>
      <div class="bfun">${fun('wave', 'smile', 2200, 'hello', 'Namaste')}${fun('dance', 'happy', 3000, 'yay', 'Dance')}${fun('spin', 'love', 1100, 'whee', 'Ghoomo')}
      ${fun('', 'wow', 1800, 'wow', 'Waah!')}${fun('dry', 'smile', 2600, 'giggle', 'Hair dry')}${fun('', 'sad', 2200, 'sad', 'Udaas')}</div>
      ${soundOn ? '' : '<button type="button" class="linkbtn bmute" data-bsound>App ki awaaz band hai. Yahan dabakar chalu karein</button>'}
      <div class="bopts">${opt('Rate list', 'Rate jaanna hai', 'tag')}${opt('Booking kaise karein', 'Booking kaise karein?', 'calendar')}
        <a href="#quiz">${li('search')}<span>Mere liye kaunsa treatment?</span></a>${opt('Salon ka timing aur address', 'Timing aur rasta', 'pin')}
        ${opt('Offers', 'Aaj ke offers', 'gift')}<a href="#help">${li('chat')}<span>Apna sawal likhein</span></a></div>
      <a class="btn" href="${wa(SALON.whatsapp, 'Hello We Care Salon, mujhe madad chahiye.')}" ${ext}>Salon se WhatsApp par baat karein</a>
      <button type="button" class="linkbtn" data-bsleep>Abhi ke liye chhupa dein</button></div>`, 'Chiku, We Care Helper');
    const m = document.querySelector('#sheet .mn');
    m.classList.add('talking');
    showTimer = setTimeout(() => { if (speaker.paused) m.classList.remove('talking'); m.dataset.act = ''; m.dataset.face = 'smile'; }, 2600);
  }

  /* ---------- tap, or pick her up ---------- */
  let opening = false;
  girl.addEventListener('click', () => {
    if (performance.now() - dragged < 400 || opening) return;   // she was only being moved
    opening = true;
    dozing = false;
    play('bubble');
    hush();
    act('jump', 'wink', 900);
    voice('hello');
    setTimeout(() => { opening = false; if (!el.hidden) helpSheet(); }, 280);
  });
  girl.addEventListener('pointerdown', e => { drag = {from:x, at:[e.clientX, e.clientY], moved:false}; girl.setPointerCapture?.(e.pointerId); });
  girl.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.at[0], dy = e.clientY - drag.at[1];
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 10) return;
      drag.moved = true;
      dozing = false;
      hush();
      el.classList.add('dragging');
      act('drag', 'wow', 1e8);
      voice('wow');
    }
    const [min, max] = ends();
    place(clamp(drag.from + dx, min, max), 0);
    el.style.setProperty('--lift', Math.round(clamp(dy, -innerHeight * .65, 0)) + 'px');
  });
  function drop() {
    if (!drag) return;
    const {moved} = drag;
    drag = null;
    if (!moved) return;
    dragged = touched = performance.now();
    el.classList.remove('dragging');
    el.style.setProperty('--lift', '0px');
    const [min, max] = ends();
    place(x > (min + max) / 2 ? max : min, 450);
    rest();
    voice('whee');
    setTimeout(() => { act('land', 'happy', 1400); speak('Arre waah! Maza aa gaya!', 'happy'); }, 450);
  }
  girl.addEventListener('pointerup', drop);
  girl.addEventListener('pointercancel', drop);
  say.addEventListener('click', () => girl.click());

  document.addEventListener('click', e => {
    const step = e.target.closest('[data-qty]');
    if (step) return react(step.dataset.d === '1' ? 'added' : 'removed');
    const b = e.target.closest('[data-bask],[data-bsleep],[data-bshow],[data-bsound]');
    if (!b) return;
    if (b.dataset.bshow) {
      const [move, face, ms, sound] = b.dataset.bshow.split(' ');
      show(move, face, Number(ms));
      return voice(sound);
    }
    if (b.dataset.bsound !== undefined) {
      document.querySelector('[data-sound]')?.click();   // the app's own switch, so every speaker button agrees
      b.remove();
      return voice('giggle');
    }
    quiet();
    if (b.dataset.bask) {
      const q = b.dataset.bask;
      chat = [...chat, {me:true, text:q}, helpReply(q)].slice(-30);
      return leaveSheet('#help');
    }
    try { sessionStorage.setItem('wc_buddy', 'off'); } catch { /* private window */ }
    voice('sad');
    closeSheet();
    check();
  });

  document.body.appendChild(el);
  const awake = e => { touched = performance.now(); wake(); if (e.clientX !== undefined) look(e); };
  addEventListener('pointerdown', awake, {passive:true});
  addEventListener('pointermove', e => { touched = performance.now(); look(e); }, {passive:true});
  addEventListener('keydown', awake);
  addEventListener('scroll', () => { scrolled = touched = performance.now(); el.classList.add('away'); wake(); }, {passive:true});
  addEventListener('hashchange', () => { hush(); if (performance.now() - sounded > 700) quiet(); touched = performance.now(); check(); wake(); greet(); });
  addEventListener('resize', () => { if (x !== null) place(ends()[1], 0); });
  setInterval(check, 350);
  setInterval(live, 4500);
  setInterval(() => { if (free() && !document.hidden && !el.classList.contains('walking')) speak(any(TIPS)); }, 31000);
})();
