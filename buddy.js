'use strict';
/* The salon girl who walks along the bottom of the screen. She says what she can help with and a tap opens quick help;
   the answers are the same free ones as on the Help page. Her picture: img/p/helper.webp, eyes closed: helper-blink.webp. */

(() => {
  const RESTS_ON = ['help', 'admin', 'book', 'pass-new', 'pass-visit', 'privacy'];   // pages where she would be in the way
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const asleep = () => { try { return sessionStorage.getItem('wc_buddy') === 'off'; } catch { return false; } };
  const WIDE = 66;   // how much of the screen she takes, in px

  const LINES = {
    home:['Namaste! Koi sawal ho to mujhe tap karein.', 'Aaj kya karwana hai? Main madad kar doon?'],
    treatments:['Kaunsa treatment sahi rahega? Mujhse poochiye.', 'Kisi treatment par tap karke poori jaankari dekhein.'],
    cart:['Booking mein madad chahiye?', 'Din aur time chun lijiye, slot salon confirm karega.'],
    bridal:['Dulhan look plan karna hai? Main bataungi.'],
    offers:['Koi offer samajhna ho to mujhe tap karein.'],
    calendar:['Apna birthday save karna mat bhooliye.'],
    reviews:['Aapka experience kaisa raha?'],
    other:['Rate ya time poochna ho to mujhe tap karein.', 'Main yahin hoon, kuch bhi poochiye.']
  };

  const el = document.createElement('div');
  el.id = 'buddy';
  el.hidden = true;
  el.innerHTML = `<p class="bsay" role="status"></p><button type="button" class="bgirl" aria-label="Madad chahiye? We Care Helper se poochein">
    <span class="bbody"><img src="img/p/helper.webp" alt="" width="415" height="520"><img class="beyes" src="img/p/helper-blink.webp" alt="" width="415" height="520">
    <svg class="bwind" viewBox="0 0 30 26" aria-hidden="true"><path d="M28 6Q18 2 4 4"/><path d="M28 13Q16 13 1 14"/><path d="M28 20Q18 23 5 23"/></svg></span></button>`;
  const say = el.querySelector('.bsay'), girl = el.querySelector('.bgirl');

  // the app is at most 480px wide, also on a big screen
  const ends = () => { const left = Math.max(0, (innerWidth - 480) / 2) + 6; return [left, left + Math.min(innerWidth, 480) - WIDE - 12]; };
  let x = null, sayTimer, scrolled = 0;
  const said = new Set();

  function place(to, ms) {
    el.style.setProperty('--walk', ms ? ms + 'ms' : '0ms');
    el.style.setProperty('--x', Math.round(to) + 'px');
    el.classList.toggle('lefty', to + WIDE / 2 < innerWidth / 2);   // the words open towards the middle
    x = to;
  }

  // to one side or the other, never parked in the middle where the buttons are
  function walk() {
    if (el.hidden || calm.matches || el.classList.contains('talking') || el.classList.contains('away')) return;
    const [min, max] = ends(), spin = document.querySelector('#spinfab');
    const goLeft = spin ? true : x > (min + max) / 2;
    const to = goLeft ? min + Math.random() * 50 : max - Math.random() * 50;
    const ms = Math.max(600, Math.abs(to - x) / 85 * 1000);
    el.classList.add('walking');
    el.classList.toggle('turned', to > x);
    place(to, ms);
    setTimeout(() => el.classList.remove('walking', 'turned'), ms);
  }

  function speak(text) {
    if (el.hidden || !text) return;
    say.textContent = text;
    el.classList.add('talking');
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => el.classList.remove('talking'), 4200);
  }
  const lineFor = page => {
    const list = LINES[page] || LINES.other;
    return list[Math.floor(Math.random() * list.length)];
  };
  // once for each page in a visit, a moment after it opens
  function greet() {
    const page = route();
    if (said.has(page)) return;
    setTimeout(() => {
      if (route() !== page || el.hidden) return;
      said.add(page);
      const f = festNow();
      speak(page === 'home' && f ? `${festWish(f)} Taiyari mein madad chahiye?` : lineFor(page));
    }, 1100);
  }

  // is something else on the screen that she must not cover?
  const busy = () => asleep() || RESTS_ON.includes(route()) || document.querySelector('#sheet, #splash, .wel, #spinbox, #zoom, #alarmbox:not(:empty)')
    || document.activeElement?.matches('input, textarea, select');
  function check() {
    const hide = Boolean(busy());
    if (hide !== el.hidden) {
      el.hidden = hide;
      if (!hide) { if (x === null) place(ends()[1], 0); greet(); }
    }
    if (!hide) el.classList.toggle('away', performance.now() - scrolled < 700);   // she ducks while the page is being scrolled
  }

  function helpSheet() {
    const opt = (q, label, icon) => `<button type="button" data-bask="${esc(q)}">${li(icon)}<span>${label}</span></button>`;
    openSheet(`<div class="shbody bhelp">
      <div class="bhead"><img src="img/p/helper.webp" alt=""><div><h2>Namaste! Main aapki kya madad karoon?</h2><p>Turant jawab, 24 ghante</p></div></div>
      <div class="bopts">${opt('Rate list', 'Rate jaanna hai', 'tag')}${opt('Booking kaise karein', 'Booking kaise karein?', 'calendar')}
        <a href="#quiz">${li('search')}<span>Mere liye kaunsa treatment?</span></a>${opt('Salon ka timing aur address', 'Timing aur rasta', 'pin')}
        ${opt('Offers', 'Aaj ke offers', 'gift')}<a href="#help">${li('chat')}<span>Apna sawal likhein</span></a></div>
      <a class="btn" href="${wa(SALON.whatsapp, 'Hello We Care Salon, mujhe madad chahiye.')}" ${ext}>Salon se WhatsApp par baat karein</a>
      <button type="button" class="linkbtn" data-bsleep>Abhi ke liye chhupa dein</button></div>`, 'We Care Helper');
  }

  girl.addEventListener('click', () => { play('bubble'); el.classList.remove('talking'); helpSheet(); });
  say.addEventListener('click', () => girl.click());
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-bask],[data-bsleep]');
    if (!b) return;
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
  addEventListener('scroll', () => { scrolled = performance.now(); el.classList.add('away'); }, {passive:true});
  addEventListener('hashchange', () => { el.classList.remove('talking'); check(); greet(); });
  addEventListener('resize', () => { if (x !== null) place(ends()[1], 0); });
  setInterval(check, 350);
  setInterval(walk, 9000);
  setInterval(() => { if (!el.hidden && !document.hidden && !el.classList.contains('walking')) speak(lineFor(route())); }, 31000);
})();
