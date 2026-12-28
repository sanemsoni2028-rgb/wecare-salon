'use strict';
/* Loyalty card: one stamp for each visit with a bill of at least ₹500. The salon stamps it on the client's own phone with
   its 4-digit code, and the card is kept on that phone. The numbers are in data.js (LOYALTY). */

const loyalty = () => { const c = store.get('loyalty', null); return c && Array.isArray(c.stamps) ? c : {stamps:[], used:0}; };
const nth = n => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

// circles filled: the salon's gift and then one for each stamped visit
const filled = c => Math.min(LOYALTY.gift + c.stamps.length, LOYALTY.visits);

// the salon's gift and its own six rules
const loyaltyRules = () => [
  `Card ke pehle <b>${LOYALTY.gift} gole salon ki taraf se</b> bhare hue milte hain.`,
  `${LOYALTY.visits} gole poore hone par <b>Facial ya Hair Spa bilkul FREE</b>.`,
  `${nth(LOYALTY.offAt)} gole wali visit par jo bhi service lein, us par <b>${LOYALTY.off}% off</b>.`,
  `Free Facial: <b>VLCC ya Blossom Kochhar</b> (${inr(LOYALTY.worth)} wala), D-Tan ke saath.`,
  `Free Hair Spa: <b>Streax ya Matrix</b> (${inr(LOYALTY.worth)} wala).`,
  'Ye services badli nahi jayengi. Aapki jagah ghar ka koi member bhi le sakta hai.',
  `Har visit par <b>minimum ${inr(LOYALTY.min)}/-</b> ki service lena zaroori hai.`
];

// the card itself, in the colours of the salon's sample, with Chiku on it
function loyaltyArt(c = loyalty()) {
  const n = filled(c), name = profile.name.trim();
  const dot = i => {
    if (i <= LOYALTY.gift) return '<li class="full gift"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10h14v10H5zM4 7h16v3H4zM12 7v13M12 7C9 7 7.500 3.500 10 3.500c1.500 0 2 2 2 3.500 0-1.500.5-3.500 2-3.500 2.500 0 1 3.500-2 3.500"/></svg></li>';
    if (i <= n) return '<li class="full"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></li>';
    if (i === LOYALTY.offAt) return `<li class="mark">${LOYALTY.off}%<br>OFF</li>`;
    if (i === LOYALTY.visits) return '<li class="mark">FREE</li>';
    return '<li></li>';
  };
  return `<div class="lcard" role="img" aria-label="We Care Loyalty Card${name ? `, ${esc(name)}` : ''}: ${n} of ${LOYALTY.visits}">
    <div class="lc-in">
      <div class="lc-left">
        <span class="lc-brand">WE CARE</span>
        <span class="lc-title">Loyalty<br>Card</span>
        <span class="lc-girl"><svg class="lc-spark" viewBox="0 0 100 100" aria-hidden="true"><path d="M17 36l-11-7M15 48H3M18 59L8 66M83 28l10-9M86 40l12-3"/><path d="M70 92c10-4 18-12 22-24M76 87c0-7 3-9 8-10-1 6-3 9-8 10M84 78c-2-6 0-10 5-13 1 6-1 10-5 13M80 84c6-2 10 0 13 3-6 2-10 1-13-3"/></svg>${miniRig('happy')}</span>
        <span class="lc-tag">@${esc(SALON.instagram)}</span>
      </div>
      <div class="lc-right">
        <div class="lc-top"><p class="lc-head">${LOYALTY.visits} gole poore,<br>1 service <b>FREE</b></p><span class="lc-badge">FREE<br>FACIAL /<br>HAIR SPA</span></div>
        <p class="lc-name${name.length > 16 ? ' long' : ''}"><small>Naam</small><b>${esc(name)}</b></p>
        <ol class="lc-dots">${Array.from({length:LOYALTY.visits}, (_, i) => dot(i + 1)).join('')}</ol>
      </div>
    </div></div>`;
}

function loyaltyNext(n) {
  if (n >= LOYALTY.visits) return '<b>Badhai ho!</b> Aapki FREE Facial ya Hair Spa taiyar hai.';
  if (n === LOYALTY.offAt - 1) return `<b>Agli visit par ${LOYALTY.off}% off!</b>`;
  if (n < LOYALTY.offAt - 1) return `${n}/${LOYALTY.visits} bhare · ${nth(LOYALTY.offAt)} gole par ${LOYALTY.off}% off`;
  return `${n}/${LOYALTY.visits} bhare · bas ${LOYALTY.visits - n} aur, phir FREE Facial / Hair Spa`;
}

// beside the payment: the card, small, as a way to its page
const loyaltyPeek = () => LOYALTY.on ? `<section><a class="lc-link" href="#loyalty">${loyaltyArt()}<span>${loyaltyNext(filled(loyalty()))} <em>›</em></span></a></section>` : '';

function loyaltyView() {
  if (!LOYALTY.on) return home();
  const c = loyalty(), full = filled(c) >= LOYALTY.visits;
  view.innerHTML = bar('Loyalty Card', shown === 'pay' ? '#pay' : '#home') + `
    <section>${loyaltyArt(c)}<p class="lc-next">${loyaltyNext(filled(c))}</p>
      ${profile.name.trim() ? '' : `<form id="lcn" class="card" novalidate>${field('name', 'Apna naam likhein (card par aayega)', '', 'maxlength="60" autocomplete="name"')}<button type="submit" class="btn">Card par naam likhein</button></form>`}
      <button type="button" class="btn" data-stamp>${full ? 'Free service mil gayi? Naya card' : 'Salon stamp lagayein'}</button>
      <p class="note lc-only">Stamp salon wale hi lagate hain, apne code se.</p></section>
    ${c.stamps.length ? `<section><div class="card doc"><h3>Aapki visits</h3><ul class="lc-log">${c.stamps.map((s, i) => `<li><b>Visit ${i + 1}</b><span>${niceDate(s.date)}</span><span>${inr(s.amount)}</span></li>`).join('')}</ul></div></section>` : ''}
    <section><div class="card doc"><h3>Card ke niyam</h3><ol>${loyaltyRules().map(r => `<li>${r}</li>`).join('')}</ol>
      <p class="note">Card isi phone mein save rehta hai. Phone badalne ya app ka data hatane par card khali ho jata hai.</p></div></section>`;
}

function stampSheet() {
  const n = loyalty().stamps.length, full = filled(loyalty()) >= LOYALTY.visits;
  openSheet(`<div class="shbody"><h2>${full ? 'Naya card' : `Visit ${n + 1} ka stamp`}</h2><p class="note">Yeh hissa salon wale bharte hain.</p>
    <form id="stf" class="lc-form" novalidate>
      ${full ? '' : field('amount', 'Aaj ka bill (₹)', '', 'inputmode="numeric" maxlength="6" autocomplete="off"')}
      ${field('code', 'Salon code (4 ank)', '', 'type="password" inputmode="numeric" maxlength="4" autocomplete="off"')}
      <p class="err" role="alert" hidden></p>
      <button type="submit" class="btn">${full ? 'Free service de di, naya card' : 'Stamp lagayein'}</button>
      ${n ? '<button type="button" class="linkbtn" data-unstamp>Galti se laga aakhri stamp hatayein</button>' : ''}
    </form></div>`, 'Salon stamp');
}

async function salonCode(code) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wecare-loyalty:' + code));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('') === LOYALTY.code;
}
function stampError(form, text) {
  const p = form.querySelector('.err');
  p.textContent = text;
  p.hidden = false;
  play('boop');
}
// five wrong codes: wait ten minutes
async function codeOk(form) {
  const tries = store.get('codetry', {n:0, until:0});
  if (Date.now() < tries.until) { stampError(form, 'Bahut baar galat code. 10 minute baad try karein.'); return false; }
  if (await salonCode(form.elements.code.value.trim())) { store.set('codetry', {n:0, until:0}); return true; }
  const n = tries.n + 1;
  store.set('codetry', n >= 5 ? {n:0, until:Date.now() + 600000} : {n, until:0});
  stampError(form, 'Salon code galat hai.');
  return false;
}

let stamping = false;   // a second tap while the code is being checked must not stamp twice
async function stampCard(form, undo) {
  if (stamping) return;
  stamping = true;
  try {
    const before = loyalty(), full = filled(before) >= LOYALTY.visits, today = nowIST().date;
    let amount = 0;
    if (!undo && !full) {
      amount = Number(form.elements.amount.value.replace(/[^\d]/g, ''));
      if (!amount) return stampError(form, 'Aaj ka bill likhein.');
      if (amount < LOYALTY.min) return stampError(form, `Stamp ke liye bill minimum ${inr(LOYALTY.min)}/- ka hona chahiye.`);
      if (before.stamps.at(-1)?.date === today) return stampError(form, 'Aaj ka stamp lag chuka hai.');
    }
    if (!await codeOk(form)) return;
    const c = loyalty();
    if (undo) c.stamps.pop();
    else if (full) { c.stamps = []; c.used = (c.used || 0) + 1; }
    else c.stamps.push({date:today, amount});
    store.set('loyalty', c);
    closeSheet();
    if (route() === 'loyalty') loyaltyView();
    if (undo) return toast('Aakhri stamp hata diya');
    stampParty(filled(c), c.stamps.length);
  } finally { stamping = false; }
}

// a stamp is a small celebration, and Chiku on the card joins in
function stampParty(n, visits) {
  const full = n >= LOYALTY.visits;
  FX.confetti(full ? 1 : .6);
  FX.ribbon(full ? 'CARD POORA' : visits ? 'STAMP LAG GAYA' : 'NAYA CARD', full ? 'Facial / Hair Spa FREE' : visits ? `${n} / ${LOYALTY.visits}` : `${LOYALTY.gift} stamp salon ki taraf se`);
  play('party');
  $$('.lc-dots li.full').at(-1)?.classList.add('new');
  const m = $('.lcard .mn');
  if (m) { m.dataset.act = 'dance'; setTimeout(() => { m.dataset.act = ''; }, 3000); }
  setTimeout(() => window.mini?.sound(full ? 'full' : 'stamp'), 500);
}
const $$ = q => [...document.querySelectorAll(q)];

function loyaltySubmit(form) {
  if (form.id === 'stf') return stampCard(form);
  const name = form.elements.name.value.trim();
  if (!name) return form.elements.name.focus();
  profile = {...profile, name};
  store.set('profile', profile);
  toast('Card par aapka naam aa gaya');
  loyaltyView();
}
function loyaltyClick(el, d) {
  if (d.stamp !== undefined) { play('tap'); stampSheet(); return true; }
  if (d.unstamp !== undefined) { play('tap'); stampCard(el.closest('form'), true); return true; }
  return false;
}
