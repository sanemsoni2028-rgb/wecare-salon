'use strict';
/* Reviews with the We Care doll, and the one-time lucky spin for a first-time client.
   Loaded before app.js, which calls these functions once the app is running. */

/* ---------- The doll speaks ---------- */
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let typing = 0;
function pariSays(text) {
  const box = $('#say');
  if (!box) return;
  clearInterval(typing);
  box.setAttribute('aria-label', text);
  if (calmMotion()) { box.textContent = text; return; }
  const chars = [...text];
  let n = 0;
  box.textContent = '';
  typing = setInterval(() => {
    box.textContent = chars.slice(0, ++n).join('');
    if (n >= chars.length) clearInterval(typing);
  }, 24);
}

/* ---------- Reviews ---------- */
let reviews = [...REVIEWS]; // only reviews real clients wrote and the salon chose to show (data.js and the owner's sheet)
let stars = 0;
let reviewFor = '';   // the facial whose page sent the client here
const REVIEW_TAGS = ['Facial', 'Waxing', 'Threading', 'Hair', 'Makeup', 'Bridal', 'Mani-Pedi', 'Massage'];
const PARI_ASK = 'Namaste 🙏 Aapka experience kaisa raha? Kripya apna review share karein.';
const STAR_WORDS = ['Star dabakar rating dein', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
const pariFor = n => n >= 5 ? ['happy', 'Thank you! 😊 Aapko sabse achha kya laga, zaroor batayein.']
  : n === 4 ? ['happy', 'Thank you! Hum aur behtar kya kar sakte hain?']
  : ['sorry', 'Maaf kijiye 🙏 Kripya batayein kya kami rahi, hum sudhaar karenge.'];
const starText = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
// what clients liked, each line quoted from their own review; it shows only while that review does
const likedBlock = () => {
  const items = LIKED.map(([title, name, quote]) => {
    const r = reviews.find(x => x.name === name && String(x.text).includes(quote));
    return r ? `<li><b>${esc(title)}</b><span>“${esc(quote)}”</span><small>${esc(name)}${r.source ? ` · ${esc(r.source)} review` : ''}</small></li>` : '';
  }).join('');
  return items ? `<section class="fsec liked"><h3>Clients ko kya pasand aaya</h3><ul>${items}</ul></section>` : '';
};
// score, bars and every review: all of it written by real clients
const reviewList = () => reviews.length
  ? ratingSummary(reviews, `<a class="gline" href="${GOOGLE.url}" ${ext}>Google par ★ ${GOOGLE.rating} · ${GOOGLE.count} reviews ›</a><button type="button" class="btn line" data-go="#rf">Write a review</button>`) + likedBlock() + allReviews(reviews, '<button type="button" class="btn line" data-go="#rf">Write a review</button>')
  : '<section class="fsec"><h3>All reviews</h3><p>Abhi yahan koi review nahi hai. Sabse pehla review aap dijiye ⭐</p></section>';
const reviewText = r => [`Review for We Care Salon ${'⭐'.repeat(r.rating)} (${r.rating}/5)`, `Name: ${r.name}`, r.tags && `Service: ${r.tags}`, r.text, r.consent ? 'Aap mera naam aur review app mein dikha sakte hain.' : ''].filter(Boolean).join('\n');
// a past visit this client has not reviewed from this phone yet
const reviewDue = () => bookings.find(b => b.status !== 'Cancelled' && b.date < nowIST().date && !store.get('reviews', []).some(r => r.date >= b.date));
const pariCard = () => `<section><a class="paricard" href="#reviews">${doll('wave', 'mini')}<span><b>${reviewDue() ? 'Aapki visit kaisi rahi?' : 'Apna experience share karein'}</b><small>Aapka feedback humare liye important hai.</small><i class="gold">★★★★★</i></span><em>›</em></a></section>`;

function reviewsView() {
  stars = 0;
  const some = reviews.length > 0, list = `<div id="rlist">${reviewList()}</div>`;
  const form = `
    <section><div class="pari"><div id="paribox">${doll('namaste')}</div><p class="say" id="say"></p></div></section>
    <form id="rf" class="card" novalidate>
      <div class="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star" aria-pressed="false">★</button>`).join('')}</div>
      <p class="starsay" id="starsay">${STAR_WORDS[0]}</p>
      <div class="chips wrap" role="group" aria-label="Which service">${[reviewFor, ...REVIEW_TAGS.filter(t => !(reviewFor && t === 'Facial'))].filter(Boolean).map(t => `<button type="button" data-tag="${esc(t)}" aria-pressed="${t === reviewFor}"${t === reviewFor ? ' class="on"' : ''}>${esc(t)}</button>`).join('')}</div>
      ${field('name', 'Your name', profile.name, 'autocomplete="name" maxlength="60"')}
      <label class="field">Aapka review (optional)<textarea name="text" rows="3" maxlength="400" placeholder="Aapka experience kaisa raha?"></textarea></label>
      <label class="check"><input type="checkbox" name="consent"> <span>Mera naam aur review app mein dikha sakte hain</span></label>
      <p class="err" id="err" hidden></p>
      <button class="btn shine" type="submit">Review submit karein</button>
    </form>`;
  // with reviews to read they come first; with none, the form does
  view.innerHTML = bar('Reviews', '#home') + `<div class="rpage">${some ? list + form : form + list}${ourWork()}${instaCard()}</div>`;
  if (some && reviewFor) setTimeout(() => $('#rf')?.scrollIntoView(), 0);
  reviewFor = '';
  pariSays(PARI_ASK);
}
function pickStar(n, button) {
  stars = n;
  document.querySelectorAll('[data-star]').forEach(x => { const on = Number(x.dataset.star) <= n; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
  $('#starsay').textContent = STAR_WORDS[n];
  const [pose, line] = pariFor(n);
  $('#paribox').innerHTML = doll(pose);
  window.mini?.sound(n >= 4 ? 'giggle' : 'sad');
  pariSays(line);
  const r = button.getBoundingClientRect();
  if (n >= 4) { FX.burst(r.left + r.width / 2, r.top + r.height / 2, n === 5 ? 'heart' : 'star', 6 + n); play(n === 5 ? 'shine' : 'sparkle'); } else play('boop');
  boing(`[data-star="${n}"]`);
}
async function submitReview(form) {
  const v = n => (form.elements[n]?.value || '').trim();
  const fail = m => { const e = $('#err'); e.textContent = m; e.hidden = false; };
  const r = {
    name:v('name'), text:v('text'), rating:stars, consent:form.elements.consent.checked, date:nowIST().date,
    tags:[...form.querySelectorAll('[data-tag].on')].map(x => x.dataset.tag).join(', ')
  };
  if (!r.rating) return fail('Kripya pehle rating chunein.');
  if (!r.name) return fail('Kripya apna naam likhein.');
  let saved = false;
  if (SALON.apiUrl) {
    const button = form.querySelector('[type=submit]');
    button.disabled = true; button.textContent = 'Bhej rahe hain…';
    try {
      const res = await api({action:'review', ...r, phone:profile.phone});
      if (res.ok) saved = true;
      else if (res.error && res.error !== 'Unknown request') { button.disabled = false; button.textContent = 'Review submit karein'; return fail(res.error); }
    } catch { /* sheet not reachable: WhatsApp on the next screen */ }
  }
  store.set('reviews', [r, ...store.get('reviews', [])].slice(0, 20));
  if (route() !== 'reviews') return;
  reviewThanks(r, saved);
}
function reviewThanks(r, saved) {
  const low = r.rating <= 3;
  window.mini?.sound(low ? 'sad' : 'thanks');
  view.innerHTML = bar('Reviews', '#home') + `<div class="done thanks">${doll(low ? 'sorry' : 'happy', 'big')}
    <h1>${low ? 'Aapke feedback ke liye dhanyavaad' : 'Aapke review ke liye dhanyavaad'}</h1>
    <p>${low ? 'Hum sudhaar zaroor karenge. ' : ''}${saved ? 'Aapka review salon ko mil gaya.' : 'Aakhri step: WhatsApp par <b>Send</b> dabayein, tabhi review salon tak pahunchega.'}</p></div>
    <section>${saved ? '' : `<a class="btn pulse" href="${wa(SALON.whatsapp, reviewText(r))}" ${ext}>WhatsApp par review bhejein</a>`}
    ${SALON.reviewUrl ? `<a class="btn line" href="${esc(SALON.reviewUrl)}" ${ext}>Google par bhi review dein ⭐</a>` : ''}
    <a class="btn line" href="#home">Home par jayein</a></section>`;
  window.scrollTo(0, 0);
  if (!low) { FX.poppers(); play('blast'); } else play('chime');
}

/* ---------- Lucky spin: a first-time client, once ---------- */
const savedSpin = () => store.get('spin', null);
const liveSpin = () => { const s = savedSpin(); return s && !s.used && s.till >= nowIST().date ? s : null; };
const spinPrize = () => { const s = liveSpin(); return s ? WHEEL.prizes.find(p => p.id === s.id) : null; };
const canSpin = () => WHEEL.on && !savedSpin() && !bookings.length;
const hasId = () => Boolean(profile.name && /^[6-9]\d{9}$/.test(profile.phone.replace(/\D/g, '').slice(-10)));
const spinWhen = p => p.type === 'gift' ? 'Aapki salon visit par'
  : `${p.name} (${inr(ITEMS[p.item]?.price)} wala) par`;
// what the client's spin offer is worth on this cart, or what is still missing
function spinOff(list) {
  const p = spinPrize();
  if (!p || p.type === 'none') return {off:0, hint:''};
  if (p.type === 'gift') return {off:0, hint:'', gift:list.length > 0, label:p.label};
  const line = list.find(l => l.id === p.item);
  if (!line) return {off:0, label:p.label, add:p.item, hint:`${p.name} add karein`};
  return {off:Math.max(0, line.price - p.price), label:p.label, hint:''};
}
// "use my offer": put the service in the cart and open it
function useSpin() {
  const p = spinPrize();
  if (p?.item && !cart[p.item]) setQty(p.item, 1);
  const to = count() ? 'cart' : 'home';
  if (route() === to) render(); else location.hash = to;
}
// a cancelled booking gives the offer back
function giveSpinBack(b) {
  const s = savedSpin();
  if (s && b.coupon && s.code === b.coupon && s.used) store.set('spin', {...s, used:false});
}
const spinCard = () => {
  const s = liveSpin();
  return s ? `<section><button type="button" class="coupon" data-usespin>${li('gift')}<span><b>${esc(s.label)}</b><small>Lucky spin offer · ${esc(niceDate(s.till))} tak · code ${esc(s.code)}</small></span><em>›</em></button></section>` : '';
};

let spinDemo = false, spinning = false;
function closeSpin() {
  // "not now": do not ask a visitor for an ID again; the small gift button stays
  if (!spinDemo && canSpin() && !hasId()) store.set('spinlater', true);
  $('#spinbox')?.remove();
  spinning = false;
  if (route() === 'spin-demo') location.hash = 'home';
  else spinFab();
}
function spinShell(html) {
  $('#welcome')?.remove();
  let box = $('#spinbox');
  if (!box) { box = document.createElement('div'); box.id = 'spinbox'; document.body.appendChild(box); }
  box.innerHTML = `<div class="spincard" role="dialog" aria-label="Lucky spin">${spinDemo ? '<span class="demo">DEMO · asli offer nahi</span>' : ''}${html}</div>`;
  return box;
}
// step 1: the client makes a We Care ID (name and mobile, no password)
function openJoin() {
  if (!spinDemo && hasId()) return openWheel();
  spinShell(`<button type="button" class="shut" data-spinclose aria-label="Close">✕</button>${doll('namaste', 'mid')}
    <h2>Namaste!</h2><p>Apni <b>We Care ID</b> banayein aur pehli baar ka <b>Lucky Spin</b> paayein</p>
    <form id="jf" novalidate>${field('name', 'Your name', spinDemo ? '' : profile.name, 'autocomplete="name" maxlength="60"')}
    ${field('phone', 'Mobile number', spinDemo ? '' : profile.phone, 'type="tel" inputmode="numeric" maxlength="16" autocomplete="tel-national"')}
    <p class="err" id="jerr" hidden></p><button class="btn shine" type="submit">ID banayein & spin karein</button></form>
    <button type="button" class="later" data-spinclose>Abhi nahi</button>
    <p class="fine">Koi password ya OTP nahi. Number sirf booking aur offer ke liye.</p>`);
}
function submitJoin(form) {
  const v = n => (form.elements[n]?.value || '').trim();
  const name = v('name'), phone = v('phone').replace(/\D/g, '').slice(-10);
  const fail = m => { const e = $('#jerr'); e.textContent = m; e.hidden = false; };
  if (!name) return fail('Apna naam likhein.');
  if (!/^[6-9]\d{9}$/.test(phone)) return fail('10 ank ka sahi mobile number likhein.');
  if (!spinDemo) { profile = {name, phone, address:profile.address}; store.set('profile', profile); }
  play('chime');
  openWheel();
}
function wheelSvg() {
  const n = WHEEL.prizes.length, step = 360 / n;
  const colors = [['#4f6b50', '#fff'], ['#fff1cd', '#4d3405'], ['#b83a62', '#fff'], ['#e6f0e2', '#1f3326'], ['#d9a441', '#2b1d02'], ['#fde4ea', '#7a1f37']];
  const at = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r].map(x => x.toFixed(2)).join(' ');
  return `<svg viewBox="-150 -150 300 300" aria-hidden="true"><circle r="148" fill="#22362a"/><g id="wheel">${WHEEL.prizes.map((p, i) => {
    const [fill, ink] = colors[i % colors.length];
    return `<path d="M0 0L${at(i * step, 136)}A136 136 0 0 1 ${at((i + 1) * step, 136)}Z" fill="${fill}" stroke="#fff" stroke-width="1.5"/>
      <g transform="rotate(${(i + .5) * step})" fill="${ink}" text-anchor="middle" font-weight="800"><text y="-103" font-size="${p.lines[0].length > 6 ? 15 : 20}">${esc(p.lines[0])}</text><text y="-85" font-size="13">${esc(p.lines[1])}</text></g>`;
  }).join('')}</g>${Array.from({length:12}, (_, i) => `<circle class="bulb" style="animation-delay:${i % 2 * .5}s" cx="${at(i * 30, 142).split(' ')[0]}" cy="${at(i * 30, 142).split(' ')[1]}" r="3.6" fill="#f6d779"/>`).join('')}</svg>`;
}
// step 2: the wheel
function openWheel() {
  spinShell(`<button type="button" class="shut" data-spinclose aria-label="Close">✕</button>
    <h2>Lucky Spin</h2><p>Sirf <b>ek baar</b> ka mauka. SPIN dabayein!</p>
    <div class="wheelbox"><i class="pointer" aria-hidden="true"></i>${wheelSvg()}<button type="button" class="spinbtn" data-spingo>SPIN</button></div>
    <div class="cheer">${doll('wave', 'mini')}<span>Best of luck! 🍀</span></div>
    <button type="button" class="later" data-spinclose>Baad mein</button>`);
}
const pickPrize = () => {
  let r = Math.random() * WHEEL.prizes.reduce((s, p) => s + p.weight, 0);
  return WHEEL.prizes.find(p => (r -= p.weight) < 0) || WHEEL.prizes[0];
};
async function spinNow(button) {
  if (spinning) return;
  spinning = true;
  button.disabled = true; button.textContent = '…';
  let prize = pickPrize(), code = 'WCS' + Math.floor(Math.random() * 36 ** 5).toString(36).padStart(5, '0').toUpperCase(), date = nowIST().date;
  if (!spinDemo && SALON.apiUrl) {
    // the salon's sheet remembers one spin for each mobile number
    try {
      const r = await api({action:'spin', name:profile.name, phone:profile.phone, prize:prize.id, label:prize.label});
      if (r.ok) { code = r.code; date = r.date || date; prize = WHEEL.prizes.find(p => p.id === r.prize) || prize; }
    } catch { /* offline: kept on this phone */ }
  }
  const box = $('#spinbox'), wheel = $('#wheel');
  if (!box || !wheel) { spinning = false; return; }
  const result = {id:prize.id, label:prize.label, code, date, till:addDays(date, WHEEL.days), used:prize.type === 'none'};
  if (!spinDemo) store.set('spin', result);        // kept at once, so closing the app cannot give a second spin
  const step = 360 / WHEEL.prizes.length, i = WHEEL.prizes.indexOf(prize);
  const end = 360 * 6 - (i + .5) * step + (Math.random() - .5) * step * .6;
  const took = calmMotion() ? 600 : 5200, started = performance.now();
  let last = 0;
  box.classList.add('going');
  play('zip');
  (function turn(now) {
    const k = Math.min(1, Math.max(0, now - started) / took), angle = end * (1 - Math.pow(1 - k, 4));
    wheel.setAttribute('transform', `rotate(${angle})`);
    const passed = Math.floor(angle / step);
    if (passed !== last) { last = passed; play('tap'); $('.pointer')?.animate([{rotate:'-18deg'}, {rotate:'0deg'}], {duration:110}); }
    if (k < 1) return requestAnimationFrame(turn);
    setTimeout(() => showPrize(prize, result), 450);
  })(started);
}
// step 3: party poppers and the offer
function showPrize(prize, result) {
  spinning = false;
  if (!$('#spinbox')) return;
  $('#spinbox').classList.remove('going');
  const won = prize.type !== 'none';
  setTimeout(() => window.mini?.sound(won ? 'yay' : 'sad'), won ? 700 : 100);
  spinShell(won ? `${doll('happy', 'mid')}<h2>Badhai ho!</h2><p>Aapko mila</p><p class="prize">${esc(prize.label)}</p>
    <p class="fine">${esc(spinWhen(prize))} · ${esc(niceDate(result.till))} tak</p>
    <p class="code">Code <b>${esc(result.code)}</b></p>
    <p class="fine">${spinDemo ? 'Yeh sirf dikhane ke liye hai.' : 'App se book karte waqt apne aap lag jayega, ya salon par code dikhayein.'}</p>
    <button type="button" class="btn shine" ${spinDemo ? 'data-spinclose>Demo band karein' : 'data-spinuse>Offer use karein'}</button>${spinDemo ? '' : '<button type="button" class="later" data-spinclose>Baad mein</button>'}`
    : `${doll('sorry', 'mid')}<h2>Better luck next time! 🍀</h2><p>Is baar koi offer nahi mila. We Care Salon mein aapka swagat hai.</p>
    <button type="button" class="btn" data-spinclose>${spinDemo ? 'Demo band karein' : 'Theek hai'}</button>`);
  if (won) {
    FX.poppers();
    play('blast');
    try { navigator.vibrate?.([80, 60, 160]); } catch { /* not supported */ }
  } else play('chime');
  // the offer now also shows on the Home page behind this card
  if (!spinDemo && route() === 'home' && !query) { $('#body').innerHTML = homeBody(); chrome(); }
}
// a small gift button for a new client who said "abhi nahi"
function spinFab() {
  const show = canSpin() && route() === 'home' && !$('#spinbox') && !$('#welcome');
  let fab = $('#spinfab');
  if (!show) { fab?.remove(); return; }
  if (fab) return;
  fab = document.createElement('button');
  fab.type = 'button'; fab.id = 'spinfab'; fab.dataset.spinopen = '';
  fab.innerHTML = `${li('gift')}<span>Lucky spin</span>`;
  document.body.appendChild(fab);
}
function startSpin() {
  spinDemo = false;
  store.set('seen', true);   // this greeting takes the place of the welcome card
  openJoin();
  spinFab();
}
// on opening the app: a new client with an ID gets the wheel; one without is asked once
const spinOnOpen = () => canSpin() && route() === 'home' && (hasId() || !store.get('spinlater', false));

/* ---------- Taps that belong here ---------- */
function engageClick(el, d) {
  if (d.star) { pickStar(Number(d.star), el); return true; }
  if (d.tag) { el.classList.toggle('on'); el.setAttribute('aria-pressed', String(el.classList.contains('on'))); play('tick'); return true; }
  if (d.spingo !== undefined) { spinNow(el); return true; }
  if (d.spinclose !== undefined) { play('tap'); closeSpin(); return true; }
  if (d.spinopen !== undefined) { play('jingle'); startSpin(); spinFab(); return true; }
  if (d.spinuse !== undefined) { play('coin'); closeSpin(); useSpin(); return true; }
  if (d.usespin !== undefined) { play('coin'); useSpin(); return true; }
  return false;
}
