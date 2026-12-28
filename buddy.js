'use strict';
/* Mini walking along the bottom of the screen. Between walks she waves, blow-dries, snips, dances, spins or dozes off;
   her eyes follow a finger, she can be picked up and dropped, and a tap opens quick help (the same free answers as the
   Help page). Her drawing and face are in doll.js. */

(() => {
  const RESTS_ON = ['help', 'admin', 'book', 'pass-new', 'pass-visit', 'privacy'];   // pages where she would be in the way
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const asleep = () => { try { return sessionStorage.getItem('wc_buddy') === 'off'; } catch { return false; } };
  const WIDE = 74;          // how much of the screen she takes, in px
  const DOZE = 45000;       // left alone this long, she nods off
  const any = list => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  // what she says on each page, and the face she says it with
  const LINES = {
    home:['wink', ['Namaste! Main Mini. Koi sawal ho to mujhe tap karein.', 'Aaj kya karwana hai? Main madad kar doon?', 'Mujhe pakad kar idhar-udhar bhi le ja sakte hain!']],
    treatments:['think', ['Kaunsa treatment sahi rahega? Mujhse poochiye.', 'Kisi treatment par tap karke poori jaankari dekhein.']],
    cart:['happy', ['Booking mein madad chahiye?', 'Din aur time chun lijiye, slot salon confirm karega.']],
    bridal:['love', ['Dulhan look plan karna hai? Main bataungi.']],
    offers:['wow', ['Koi offer samajhna ho to mujhe tap karein.']],
    calendar:['happy', ['Apna birthday save karna mat bhooliye.']],
    reviews:['love', ['Aapka experience kaisa raha?']],
    other:['smile', ['Rate ya time poochna ho to mujhe tap karein.', 'Main yahin hoon, kuch bhi poochiye.']]
  };
  // the little things she does between walks: move, face, how long
  const TRICKS = [['wave', 'happy', 2200], ['dry', 'smile', 2600], ['snip', 'wink', 2000], ['tilt', 'think', 2200], ['dance', 'happy', 2800], ['spin', 'wow', 1000], ['jump', 'happy', 1100], ['', 'love', 2200], ['', 'wink', 1200]];

  const el = document.createElement('div');
  el.id = 'buddy';
  el.hidden = true;
  el.innerHTML = `<p class="bsay" role="status"></p><button type="button" class="bgirl" aria-label="Mini se poochein. Madad chahiye?">${miniRig()}</button>`;
  const say = el.querySelector('.bsay'), girl = el.querySelector('.bgirl'), mn = el.querySelector('.mn');

  // the app is at most 480px wide, also on a big screen
  const ends = () => { const left = Math.max(0, (innerWidth - 480) / 2) + 6; return [left, left + Math.min(innerWidth, 480) - WIDE - 12]; };
  let x = null, sayTimer, talkTimer, actTimer, lookTimer, scrolled = 0, touched = performance.now(), dozing = false, drag = null, dragged = -1000, turn = 0, trick = 0, waiting = '', cheered = -1e5;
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
    if (!free() || calm.matches) return;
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
    const [move, face, ms] = f && turn % 4 === 0 ? ['dance', 'happy', 2800] : TRICKS[trick++ % TRICKS.length];
    act(move, face, ms);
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
  const lineFor = page => { const [face, list] = LINES[page] || LINES.other; return [any(list), face]; };
  // once for each page in a visit, a moment after it opens
  function greet() {
    const page = route();
    if (said.has(page)) return;
    setTimeout(() => {
      if (route() !== page || el.hidden || drag) return;
      said.add(page);
      const f = festNow();
      if (page === 'home') act(f ? 'dance' : 'wave', 'happy', 2600);
      if (page === 'home' && f) speak(`${festWish(f)} Taiyari mein madad chahiye?`, 'happy');
      else speak(...lineFor(page));
    }, 1100);
  }

  /* ---------- what she does about what happens ---------- */
  const DONE = {
    added:() => {
      act('jump', 'happy', 1100);
      if (performance.now() - cheered > 25000) { if (cheered < 0) voice('added'); cheered = performance.now(); speak('Badhiya choice!', 'happy'); }   // aloud only the first time
    },
    booked:() => {
      const sent = bookings[0]?.synced;   // without the salon's sheet the booking still has to go on WhatsApp
      act('dance', 'love', 3200);
      speak(sent ? 'Yay! Request salon ko mil gayi.' : 'Bas ek kadam aur! Booking WhatsApp par bhej dijiye.', 'love');
      setTimeout(() => voice(sent ? 'sent' : 'send'), 900);   // after the booking chime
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
    el.classList.toggle('away', performance.now() - scrolled < 700);   // she ducks while the page is being scrolled
    if (!dozing && !drag && !calm.matches && performance.now() - touched > DOZE) {
      dozing = true;
      hush();
      act('sleep', 'sleep', 1e8);
    }
  }

  /* ---------- her voice ---------- */
  // recorded clips in snd/, so she sounds the same on every phone, also one with no Hindi voice of its own
  const CLIPS = ['hello', 'welcome', 'dance', 'dry', 'spin', 'drop', 'added', 'send', 'sent'];
  const clip = name => `snd/mini-${name}.mp3`;
  const ready = {}, speaker = new Audio();
  CLIPS.forEach(name => fetch(clip(name)).then(r => r.ok ? r.blob() : null).then(b => { if (b) ready[name] = URL.createObjectURL(b); }).catch(() => {}));
  const mouths = () => document.querySelectorAll('#buddy .mn, #sheet .mn');
  const quiet = () => speaker.pause();
  // called straight from a tap: iPhones only start sound that way
  function voice(name) {
    if (!soundOn) return;
    speaker.dataset.clip = name;
    speaker.src = ready[name] || clip(name);
    speaker.play()?.catch(() => { /* she still shows the words */ });
  }
  // her mouth moves for as long as she is heard
  speaker.addEventListener('playing', () => mouths().forEach(m => m.classList.add('talking')));
  ['pause', 'ended', 'error'].forEach(t => speaker.addEventListener(t, () => { if (speaker.paused) mouths().forEach(m => m.classList.remove('talking')); }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });

  /* ---------- the quick help, with Mini herself ---------- */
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
    const fun = (move, face, ms, label) => `<button type="button" data-bshow="${move} ${face} ${ms}">${label}</button>`;
    openSheet(`<div class="shbody bhelp">
      <div class="bhead">${miniRig('happy', 'wave')}<div><h2>Namaste! Main Mini hoon. Aapki kya madad karoon?</h2><p>Turant jawab, 24 ghante</p></div></div>
      <div class="bfun">${fun('dance', 'happy', 3000, 'Dance karo')}${fun('wave', 'wink', 2200, 'Hello bolo')}${fun('dry', 'smile', 2600, 'Hair dry')}${fun('spin', 'love', 1100, 'Ghoom jao')}</div>
      ${soundOn ? '' : '<button type="button" class="linkbtn bmute" data-bsound>App ki awaaz band hai. Yahan dabakar chalu karein</button>'}
      <div class="bopts">${opt('Rate list', 'Rate jaanna hai', 'tag')}${opt('Booking kaise karein', 'Booking kaise karein?', 'calendar')}
        <a href="#quiz">${li('search')}<span>Mere liye kaunsa treatment?</span></a>${opt('Salon ka timing aur address', 'Timing aur rasta', 'pin')}
        ${opt('Offers', 'Aaj ke offers', 'gift')}<a href="#help">${li('chat')}<span>Apna sawal likhein</span></a></div>
      <a class="btn" href="${wa(SALON.whatsapp, 'Hello We Care Salon, mujhe madad chahiye.')}" ${ext}>Salon se WhatsApp par baat karein</a>
      <button type="button" class="linkbtn" data-bsleep>Abhi ke liye chhupa dein</button></div>`, 'Mini, We Care Helper');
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
      play('bubble');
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
    voice('drop');
    setTimeout(() => { act('land', 'happy', 1400); speak('Arre waah! Maza aa gaya!', 'happy'); }, 450);
  }
  girl.addEventListener('pointerup', drop);
  girl.addEventListener('pointercancel', drop);
  say.addEventListener('click', () => girl.click());

  document.addEventListener('click', e => {
    if (e.target.closest('[data-qty][data-d="1"]')) return react('added');
    const b = e.target.closest('[data-bask],[data-bsleep],[data-bshow],[data-bsound]');
    if (!b) return;
    if (b.dataset.bshow) {
      const [move, face, ms] = b.dataset.bshow.split(' ');
      play('bubble');
      show(move, face, Number(ms));
      return voice({dance:'dance', wave:'welcome', dry:'dry', spin:'spin'}[move]);
    }
    if (b.dataset.bsound !== undefined) {
      document.querySelector('[data-sound]')?.click();   // the app's own switch, so every speaker button agrees
      b.remove();
      return voice('hello');
    }
    quiet();
    if (b.dataset.bask) {
      const q = b.dataset.bask;
      chat = [...chat, {me:true, text:q}, helpReply(q)].slice(-30);
      return leaveSheet('#help');
    }
    try { sessionStorage.setItem('wc_buddy', 'off'); } catch { /* private window */ }
    closeSheet();
    check();
  });

  document.body.appendChild(el);
  const awake = e => { touched = performance.now(); wake(); if (e.clientX !== undefined) look(e); };
  addEventListener('pointerdown', awake, {passive:true});
  addEventListener('pointermove', e => { touched = performance.now(); look(e); }, {passive:true});
  addEventListener('keydown', awake);
  addEventListener('scroll', () => { scrolled = touched = performance.now(); el.classList.add('away'); wake(); }, {passive:true});
  addEventListener('hashchange', () => { hush(); quiet(); touched = performance.now(); check(); wake(); greet(); });
  addEventListener('resize', () => { if (x !== null) place(ends()[1], 0); });
  setInterval(check, 350);
  setInterval(live, 4500);
  setInterval(() => { if (free() && !document.hidden && !el.classList.contains('walking')) speak(...lineFor(route())); }, 31000);
})();
