'use strict';
/* We Care Salon app. Salon details and rates live in data.js. */

const $ = s => document.querySelector(s);
const view = $('#view');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('wc_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wc_' + k, JSON.stringify(v)); } catch { /* private mode */ } }
};

/* ---------- Catalogue ---------- */
const ITEMS = {};
for (const c of CATS) {
  c.id = slug(c.name);
  for (const t of c.tables) {
    t.ids = t.rows.map(([name, ...prices]) => prices.map((price, i) => {
      const variant = t.cols ? t.cols[i] : '';
      const id = slug([c.id, t.title || '', name, variant].join(' '));
      ITEMS[id] = {id, price, cat: c.name, label: name + (variant ? ` (${variant})` : ''), from: /\((from|starting)\)/i.test(name)};
      return id;
    }));
  }
}
const makePacks = (list, type) => list.map(([name, price, old, includes]) => {
  const id = slug(type + ' ' + name);
  ITEMS[id] = {id, price, cat: type, label: name, from: false};
  return {id, name, price, old, includes};
});
const BRIDALS = makePacks(BRIDAL, 'Bridal');
const COMBOPACKS = makePacks(COMBOS, 'Combo');
const findItem = (cat, label) => Object.values(ITEMS).find(i => i.cat === cat && i.label === label);
const MEMBERSHIP = findItem('Threading', '1 Year Membership: Full Face Threading (one-time)');
const SHORT = {'Face Waxing':'Face Wax','Body Waxing':'Body Wax','D-Tan Pack':'D-Tan','Facials & Masks':'Facials','Advanced Skin Treatments':'Skin Care','Hair Treatments':'Treatments','Manicure & Pedicure':'Mani Pedi','Body Massage & Polishing':'Massage'};
const STICK = {'Threading':'thread','Face Waxing':'honey','Body Waxing':'lotion','Bleach':'glow','D-Tan Pack':'sun','Clean-up':'soap','Facials & Masks':'lotus','Advanced Skin Treatments':'gem','Hair Cut & Spa':'scissors','Hair Colour':'palette','Hair Treatments':'shower','Manicure & Pedicure':'nails','Body Massage & Polishing':'massage','Makeup':'lipstick'};
const TABS = [...CATS.map(c => ({hash:'cat-' + c.id, sk:STICK[c.name] || 'blossom', label:SHORT[c.name] || c.name, img:c.img})),
  {hash:'bridal', sk:'crown', label:'Bridal', img:'g3'}, {hash:'combos', sk:'bags', label:'Combos', img:'g1'}];
const st = FX.st;
const FLOATERS = ['lipstick', 'nails', 'scissors', 'massage', 'crown', 'blossom'];
const floaters = keys => `<div class="floaters">${keys.map((k, i) => `<button type="button" class="fsk" data-sticker="${k}" style="--d:${(-i * .45).toFixed(2)}s" aria-label="Sticker, tap to pop">${st(k)}</button>`).join('')}</div>`;

/* ---------- Sound and bounce (engine in fx.js) ---------- */
let soundOn = store.get('sound', true);
FX.setOn(soundOn);
const play = FX.play;
const soundLabel = long => (soundOn ? '🔊' : '🔇') + (long ? ` Sound: ${soundOn ? 'On' : 'Off'}` : '');
function boing(selector) {
  document.querySelectorAll(selector).forEach(x => { x.classList.remove('boing'); void x.offsetWidth; x.classList.add('boing'); });
}

/* ---------- State ---------- */
let cart = store.get('cart', {});
for (const id of Object.keys(cart)) if (!ITEMS[id]) delete cart[id];
let bookings = store.get('bookings', []);
let profile = store.get('profile', {name:'', phone:'', address:''});
let draft = {mode:'Salon', date:'', time:'', note:''};
let offers = [];               // added by the owner from the owner panel
let query = '';
let installEvent = null;
let pw = '';                   // owner password, kept for this browser tab only
try { pw = sessionStorage.getItem('wc_pw') || ''; } catch { /* ignore */ }
const owner = {data:null, loading:false, error:'', tab:'Bookings', filter:'New', q:''};

const lines = () => Object.entries(cart).map(([id, qty]) => ({...ITEMS[id], qty}));
const total = () => lines().reduce((s, l) => s + l.price * l.qty, 0);
const count = () => lines().reduce((s, l) => s + l.qty, 0);
function setQty(id, q) {
  if (q <= 0) delete cart[id]; else cart[id] = Math.min(q, 10);
  store.set('cart', cart);
}

/* ---------- Date and time (India) ---------- */
function nowIST() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).formatToParts(new Date()).map(x => [x.type, x.value]));
  return {date:`${p.year}-${p.month}-${p.day}`, min:Number(p.hour) * 60 + Number(p.minute)};
}
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const t12 = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const fmt = (d, o) => { const x = new Date(d + 'T00:00:00Z'); return isNaN(x) ? d : x.toLocaleDateString('en-IN', {timeZone:'UTC', ...o}); };
const niceDate = d => fmt(d, {weekday:'short', day:'numeric', month:'short'});
const when = b => niceDate(b.date) + (b.time ? ', ' + t12(b.time) : '');
function slots(date) {
  const now = nowIST(), out = [];
  for (let m = toMin(SALON.open); m <= toMin(SALON.close) - 30; m += 30)
    out.push({t:hhmm(m), off:date < now.date || (date === now.date && m < now.min + 60)});
  return out;
}

/* ---------- Links, icons, small pieces ---------- */
const wa = (num, text) => `https://wa.me/${num}` + (text ? '?text=' + encodeURIComponent(text) : '');
const ICONS = {
  back:'<path d="M15 5l-7 7 7 7"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.300-4.300"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const ext = 'target="_blank" rel="noopener"';
const bar = (title, back = '#home', sk = '') => `<header class="bar"><a href="${back}" aria-label="Back">${icon('back')}</a><h1>${sk ? st(sk) : ''}${esc(title)}</h1></header>`;
const ctl = id => cart[id]
  ? `<span class="step" data-ctl="${id}"><button type="button" data-qty="${id}" data-d="-1" aria-label="Remove one">−</button><b>${cart[id]}</b><button type="button" data-qty="${id}" data-d="1" aria-label="Add one">+</button></span>`
  : `<button type="button" class="add" data-ctl="${id}" data-qty="${id}" data-d="1">Add +</button>`;
const row = (i, showCat) => `<div class="row"><div><b>${esc(i.label)}</b><small>${showCat ? esc(i.cat) + ' · ' : ''}${i.from ? 'from ' : ''}${inr(i.price)}</small></div>${ctl(i.id)}</div>`;
const packCard = (p, img) => `<article class="pack">${img ? `<img src="img/${img}.jpg" alt="" loading="lazy">` : ''}<div><h3>${esc(p.name)}</h3><span class="price">${p.old ? `<s>${inr(p.old)}</s>` : ''}${inr(p.price)}</span><p class="inc">${esc(p.includes)}</p>${ctl(p.id)}</div></article>`;
const tabStrip = on => `<nav class="tabs" aria-label="Service categories">${TABS.map(t => `<a href="#${t.hash}" class="${t.hash === on ? 'on' : ''}">${st(t.sk)}${esc(t.label)}</a>`).join('')}</nav>`;
const tabHead = (title, on) => `<div class="stick">${bar(title, '#home', TABS.find(t => t.hash === on)?.sk)}${tabStrip(on)}</div>`;
const field = (name, label, value, attrs = '') => `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
function openChip() {
  const m = nowIST().min, open = m >= toMin(SALON.open) && m < toMin(SALON.close);
  return `<span class="chip">${open ? 'Open now · till ' + t12(SALON.close) : 'Opens ' + t12(SALON.open)}</span>`;
}
const visitCard = () => `<div class="card"><h3>${esc(SALON.name)}</h3><p>${esc(SALON.address)}<br>${esc(SALON.landmark)}</p><p class="note">Open all 7 days · ${t12(SALON.open)} – ${t12(SALON.close)}</p>
<div class="quick"><a href="tel:+91${SALON.phones[0]}">${st('phone')}Call</a><a href="${wa(SALON.whatsapp)}" ${ext}>${st('heart')}WhatsApp</a><a href="${SALON.mapUrl}" ${ext}>${st('map')}Map</a><a href="https://www.instagram.com/${SALON.instagram}" ${ext}>${st('camera')}Instagram</a></div>
<p class="note">${SALON.phones.map(p => `<a href="tel:+91${p}">${p}</a>`).join(' &nbsp;|&nbsp; ')}</p></div>`;

let toastTimer;
function toast(message) {
  const t = $('#toast');
  t.textContent = message;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ---------- Server (the owner's Google Sheet) ---------- */
async function api(body) {
  const options = body ? {method:'POST', body:JSON.stringify(body)} : {};
  if (AbortSignal.timeout) options.signal = AbortSignal.timeout(20000);
  const res = await fetch(SALON.apiUrl, options);
  return res.json();
}

/* ---------- Home ---------- */
function banners() {
  const own = offers.map(o => ({tag:'Offer', sk:'party', title:o.title, text:o.details + (o.till ? ` · till ${niceDate(o.till)}` : ''), price:o.price}));
  const fixed = [
    {tag:'Bridal package', sk:'crown', title:BRIDALS[2].name, item:BRIDALS[2]},
    {tag:'Combo offer', sk:'gift', title:COMBOPACKS[3].name, item:COMBOPACKS[3]},
    {tag:'1 year membership', sk:'thread', title:'Full Face Threading', item:{...MEMBERSHIP}},
    {tag:'Combo offer', sk:'sparkles', title:COMBOPACKS[0].name, item:COMBOPACKS[0]}
  ];
  return [...own, ...fixed].map(b => `<article class="banner"><button type="button" class="bsk" data-sticker="${b.sk}" aria-label="Sticker, tap to pop">${st(b.sk)}</button><small>${b.tag}</small><h3>${esc(b.title)}</h3>${b.text ? `<p>${esc(b.text)}</p>` : ''}
    <div class="foot">${b.item ? `<span class="price">${b.item.old ? `<s>${inr(b.item.old)}</s>` : ''}${inr(b.item.price)}</span>${ctl(b.item.id)}`
      : `<span class="price">${b.price ? (/^\d+$/.test(b.price) ? inr(b.price) : esc(b.price)) : ''}</span><a class="add" href="${wa(SALON.whatsapp, 'Hello, I want to know about the offer: ' + b.title)}" ${ext}>Ask on WhatsApp</a>`}</div></article>`).join('');
}
function homeBody() {
  const essentials = [['Threading','Eyebrows'],['Hair Cut & Spa','Hair Cut with Wash'],['Clean-up','Regular'],['Bleach','Face Bleach'],['Facials & Masks','Fruits Regular'],['Body Waxing','Full Hand (Honey)'],['Manicure & Pedicure','Regular (Mani)']]
    .map(([c, l]) => findItem(c, l)).filter(Boolean);
  return `<section><div class="hscroll">${banners()}</div></section>
  <section><h2>Categories ${st('blossom')}</h2><div class="cats">${TABS.map(t => `<a href="#${t.hash}"><span class="pic"><img src="img/${t.img}.jpg" alt="" loading="lazy"><i>${st(t.sk)}</i></span>${esc(t.label)}</a>`).join('')}</div></section>
  <section><h2>Everyday essentials ${st('star')}</h2>${essentials.map(i => row(i, true)).join('')}</section>
  <section><h2>Bridal packages ${st('ring')}</h2><div class="hscroll">${BRIDALS.map((p, n) => packCard(p, ['g3','g2','g5'][n])).join('')}</div></section>
  <section><h2>Our work ${st('camera')}</h2><div class="hscroll gallery">${['g2','g3','g5','g7','g4','g6'].map(g => `<img src="img/${g}.jpg" alt="Work at We Care Salon" loading="lazy">`).join('')}</div></section>
  <section><h2>Visit us ${st('pin')}</h2>${visitCard()}</section>`;
}
function results() {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = Object.values(ITEMS).filter(i => words.every(w => `${i.label} ${i.cat}`.toLowerCase().includes(w))).slice(0, 40);
  return found.length ? `<section>${found.map(i => row(i, true)).join('')}</section>`
    : '<p class="empty">No service found. Try another word, or call the salon.</p>';
}
function home() {
  view.innerHTML = `<header class="hero">
    <div class="topline"><a class="loc" href="${SALON.mapUrl}" ${ext}>📍 Ashiyana, Lucknow</a><span class="tools">${openChip()}<button type="button" class="chip" data-sound="" aria-label="Tap sound on or off">${soundLabel()}</button></span></div>
    <h1 class="logo">We Care Salon</h1><p class="tag">&amp; Cosmetology Centre</p>
    ${floaters(FLOATERS)}
    <label class="search">${icon('search')}<input id="q" type="search" placeholder="Search facial, wax, makeup…" value="${esc(query)}" aria-label="Search services"></label>
  </header><div id="body">${query ? results() : homeBody()}</div>`;
}

/* ---------- Category, bridal, combos, offers ---------- */
function category(id) {
  const c = CATS.find(x => x.id === id);
  if (!c) return home();
  view.innerHTML = tabHead(c.name, 'cat-' + c.id) + `<img class="cover" src="img/${c.img}.jpg" alt="">` + c.tables.map(t => `<section>${t.title ? `<h2>${esc(t.title)}</h2>` : ''}${t.rows.map(([name], r) => t.cols
    ? `<div class="card multi"><b>${esc(name)}</b><div class="vars">${t.cols.map((v, i) => `<div><span>${esc(v)}</span><em>${inr(ITEMS[t.ids[r][i]].price)}</em>${ctl(t.ids[r][i])}</div>`).join('')}</div></div>`
    : row(ITEMS[t.ids[r][0]])).join('')}</section>`).join('') + (c.note ? `<section><p class="note">${esc(c.note)}</p></section>` : '');
}
function bridal() {
  view.innerHTML = tabHead('Bridal Packages', 'bridal') + `<section class="list">${BRIDALS.map((p, n) => packCard(p, ['g3','g2','g5'][n])).join('')}<a class="btn line" href="#cat-makeup">Bridal, engagement and party makeup rates</a></section>`;
}
function combos() {
  view.innerHTML = tabHead('Combo Offers', 'combos') + `<section class="list">${COMBOPACKS.map(p => packCard(p)).join('')}</section>`;
}
function offersView() {
  const threading = Object.values(ITEMS).filter(i => i.cat === 'Threading' && /^(Combo|1 Year)/.test(i.label));
  view.innerHTML = bar('Offers', '#home', 'gift') +
    (offers.length ? `<section><h2>Latest offers</h2>${offers.map(o => `<article class="card"><div class="top"><h3>${esc(o.title)}</h3><span class="price">${o.price ? (/^\d+$/.test(o.price) ? inr(o.price) : esc(o.price)) : ''}</span></div><p>${esc(o.details)}</p>${o.till ? `<small>Valid till ${esc(niceDate(o.till))}</small>` : ''}<a class="btn line" href="${wa(SALON.whatsapp, 'Hello, I want to book the offer: ' + o.title)}" ${ext}>Book on WhatsApp</a></article>`).join('')}</section>` : '') +
    `<section class="list"><h2>Combo offers</h2>${COMBOPACKS.map(p => packCard(p)).join('')}</section>
    <section><h2>Threading offers</h2>${threading.map(i => row(i)).join('')}</section>
    <section class="list"><h2>Bridal packages</h2>${BRIDALS.map(p => packCard(p)).join('')}</section>`;
}

/* ---------- Cart and booking ---------- */
function cartView() {
  const L = lines();
  if (!L.length) { view.innerHTML = bar('Your Cart', '#home', 'bags') + '<div class="empty">' + floaters(['bags']) + '<p>Your cart is empty.</p><a class="btn" href="#home">Browse services</a></div>'; return; }
  const plus = L.some(i => i.from) ? '+' : '';
  view.innerHTML = bar('Your Cart', '#home', 'bags') + `<section>${L.map(i => row(i, true)).join('')}</section>
    ${SALON.homeService ? `<section><h2>Where?</h2><div class="seg">${['Salon','Home'].map(m => `<button type="button" data-mode="${m}" class="${draft.mode === m ? 'on' : ''}">At ${m}</button>`).join('')}</div>${draft.mode === 'Home' ? '<p class="note">The salon will confirm whether your area is covered and any travel charge.</p>' : ''}</section>` : ''}
    <section><div class="card"><div class="top"><b>Total</b><span class="price">${inr(total())}${plus}</span></div><small>Pay after your service, by cash or UPI.</small></div><a class="btn" href="#book">Choose date and time</a></section>`;
}
function picks() {
  const today = nowIST().date;
  if (!slots(draft.date).some(s => s.t === draft.time && !s.off)) draft.time = '';
  $('#dates').innerHTML = Array.from({length:14}, (_, n) => {
    const d = addDays(today, n);
    return `<button type="button" data-date="${d}" class="${d === draft.date ? 'on' : ''}"><small>${n === 0 ? 'Today' : fmt(d, {weekday:'short'})}</small><b>${fmt(d, {day:'numeric'})}</b><small>${fmt(d, {month:'short'})}</small></button>`;
  }).join('');
  $('#times').innerHTML = slots(draft.date).map(s => `<button type="button" data-time="${s.t}" ${s.off ? 'disabled' : ''} class="${s.t === draft.time ? 'on' : ''}">${t12(s.t)}</button>`).join('');
}
function bookView() {
  if (!count()) { location.hash = 'cart'; return; }
  const today = nowIST().date;
  if (!draft.date || draft.date < today) draft.date = slots(today).some(s => !s.off) ? today : addDays(today, 1);
  view.innerHTML = bar('Book Appointment', '#cart', 'calendar') + `
    <section><h2>Date</h2><div class="dates" id="dates"></div></section>
    <section><h2>Time</h2><div class="times" id="times"></div></section>
    <form id="bf" class="card" novalidate>
      ${field('name', 'Your name', profile.name, 'autocomplete="name"')}
      ${field('phone', 'Mobile number', profile.phone, 'type="tel" inputmode="numeric" maxlength="16" autocomplete="tel-national"')}
      ${draft.mode === 'Home' ? field('address', 'Home address', profile.address, 'autocomplete="street-address"') : ''}
      ${field('note', 'Note (optional)', draft.note, 'maxlength="200"')}
      <p class="note">Your details are used only for your booking. If your plan changes, please cancel at least 2 hours before.</p>
      <p class="err" id="err" hidden></p>
      <button class="btn" type="submit" id="go">Confirm booking · ${inr(total())}</button>
    </form>`;
  picks();
}
async function submitBooking(form) {
  const v = n => (form.elements[n]?.value || '').trim();
  const name = v('name'), phone = v('phone').replace(/\D/g, '').slice(-10), address = v('address');
  const fail = m => { const e = $('#err'); e.textContent = m; e.hidden = false; };
  if (!draft.time || slots(draft.date).find(s => s.t === draft.time)?.off !== false) return fail('Please choose a time slot.');
  if (!name) return fail('Please enter your name.');
  if (!/^[6-9]\d{9}$/.test(phone)) return fail('Please enter a valid 10-digit mobile number.');
  if (draft.mode === 'Home' && !address) return fail('Please enter your home address.');
  profile = {name, phone, address:address || profile.address};
  store.set('profile', profile);
  const b = {
    id:'WC' + Date.now().toString(36).slice(-6).toUpperCase(), token:'', synced:false, status:'New',
    name, phone, mode:draft.mode, address:draft.mode === 'Home' ? address : '', date:draft.date, time:draft.time,
    services:lines().map(i => `${i.cat}: ${i.label} x${i.qty} = ${inr(i.price * i.qty)}${i.from ? '+' : ''}`).join('\n'),
    total:total(), note:v('note'), items:{...cart}
  };
  if (SALON.apiUrl) {
    const go = $('#go'), label = go.textContent;
    go.disabled = true; go.textContent = 'Sending…';
    try {
      const r = await api({...b, action:'book', items:undefined});
      if (!r.ok) { go.disabled = false; go.textContent = label; return fail(r.error); }
      Object.assign(b, {id:r.id, token:r.token, synced:true});
    } catch { /* sheet not reachable: the WhatsApp step on the next screen still books it */ }
  }
  bookings = [b, ...bookings].slice(0, 30);
  store.set('bookings', bookings);
  cart = {}; store.set('cart', cart);
  draft = {mode:draft.mode, date:'', time:'', note:''};
  location.hash = 'done';
  setTimeout(() => {
    FX.ribbon(b.synced ? 'BOOKING SAVED' : 'ALMOST DONE', b.synced ? 'Ab WhatsApp par Send dabayein' : 'Send it on WhatsApp');
    FX.confetti();
    play('party');
  }, 200);
}
const bookingText = b => ['Hello We Care Salon, I would like to book an appointment.', `Booking ID: ${b.id}`, `Name: ${b.name}`, `Mobile: ${b.phone}`, `When: ${when(b)}`,
  b.mode === 'Home' ? `At home: ${b.address}` : 'At the salon', b.services, `Total: ${inr(b.total)}`, b.note && `Note: ${b.note}`].filter(Boolean).join('\n');
function calendarLink(b) {
  const stamp = m => b.date.replace(/-/g, '') + 'T' + hhmm(m).replace(':', '') + '00';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('We Care Salon appointment') +
    `&dates=${stamp(toMin(b.time))}/${stamp(toMin(b.time) + 60)}&ctz=Asia/Kolkata&location=` + encodeURIComponent(SALON.address);
}
const badge = (status, label) => `<span class="badge ${String(status).toLowerCase()}">${esc(label || status)}</span>`;
const customerBadge = b => badge(b.status, b.status === 'New' ? (b.synced ? 'Requested' : 'Via WhatsApp') : b.status);
const bookingCard = (b, actions = '') => `<article class="card"><div class="top"><b>${esc(when(b))}</b>${customerBadge(b)}</div><small>${esc(b.id)} · ${b.mode === 'Home' ? 'At home' : 'At salon'}</small><p class="pre">${esc(b.services)}</p><div class="top"><span>Total</span><b>${inr(b.total)}</b></div>${actions}</article>`;
function done() {
  const b = bookings[0];
  if (!b) return home();
  view.innerHTML = `<div class="done"><div class="tickrow">${floaters(['party'])}<div class="tick">✓</div>${floaters(['gift'])}</div><h1>${b.synced ? 'Booking saved! 🎉' : 'One last step ✨'}</h1><p>${b.synced ? 'Now send the details to the salon on WhatsApp.' : 'Send your booking on WhatsApp so that the salon receives it.'}</p><p class="note">Neeche wala button dabayein, phir WhatsApp mein <b>Send</b> karein.</p></div>
    <section><a class="btn pulse" href="${wa(SALON.whatsapp, bookingText(b))}" ${ext}>${b.synced ? 'Send details on WhatsApp' : 'Send booking on WhatsApp'}</a><br>${bookingCard(b)}<a class="btn line" href="${calendarLink(b)}" ${ext}>Add to calendar</a><a class="btn line" href="#bookings">My bookings</a></section>`;
}
function myBookings() {
  const today = nowIST().date;
  view.innerHTML = bar('My Bookings', '#home', 'calendar') + (bookings.length ? `<section>${bookings.map(b => {
    const live = ['New','Confirmed'].includes(b.status) && b.date >= today;
    const cancel = !live ? '' : b.synced
      ? `<button type="button" data-cancel="${esc(b.id)}">Cancel</button>`
      : `<a data-cancel="${esc(b.id)}" href="${wa(SALON.whatsapp, `Hello, please cancel my booking ${b.id} on ${when(b)}.`)}" ${ext}>Cancel on WhatsApp</a>`;
    return bookingCard(b, `<div class="acts">${cancel}<button type="button" data-again="${esc(b.id)}">Book again</button><a href="${wa(SALON.whatsapp, 'Hello, about my booking ' + b.id)}" ${ext}>WhatsApp</a></div>`);
  }).join('')}</section>` : '<div class="empty">' + floaters(['haircut']) + '<p>No bookings yet.</p><a class="btn" href="#home">Book a service</a></div>');
}
async function refreshStatus() {
  const list = bookings.filter(b => b.synced).map(b => ({id:b.id, token:b.token}));
  if (!SALON.apiUrl || !list.length) return;
  try {
    const r = await api({action:'status', list});
    if (!r.ok) return;
    let changed = false;
    for (const b of bookings) if (r.statuses[b.id] && r.statuses[b.id] !== b.status) { b.status = r.statuses[b.id]; changed = true; }
    if (changed) { store.set('bookings', bookings); if (route() === 'bookings') myBookings(); }
  } catch { /* offline */ }
}
async function cancelBooking(button) {
  const b = bookings.find(x => x.id === button.dataset.cancel);
  if (!b) return;
  if (b.synced) {
    if (!button.dataset.sure) { button.dataset.sure = '1'; button.textContent = 'Tap again to cancel'; return; }
    button.disabled = true;
    try {
      const r = await api({action:'cancel', id:b.id, token:b.token});
      if (!r.ok) return toast(r.error);
    } catch { button.disabled = false; return toast('Could not connect. Please call the salon.'); }
  }
  b.status = 'Cancelled';
  store.set('bookings', bookings);
  if (route() === 'bookings') myBookings();
}

/* ---------- Account ---------- */
function account() {
  view.innerHTML = bar('Account', '#home', 'girl') + `<form id="pf" class="card">
      ${field('name', 'Your name', profile.name, 'autocomplete="name"')}
      ${field('phone', 'Mobile number', profile.phone, 'type="tel" inputmode="numeric" maxlength="16"')}
      ${field('address', 'Address', profile.address, 'autocomplete="street-address"')}
      <button class="btn" type="submit">Save details</button></form>
    <section><h2>Sound ${st('party')}</h2><div class="card"><button type="button" class="btn line" data-sound="long">${soundLabel(true)}</button></div></section>
    <section><h2>Salon ${st('pin')}</h2>${visitCard()}</section>
    <section><h2>Install the app</h2><div class="card"><p>Android: open in Chrome, tap ⋮, then “Add to Home screen”.<br>iPhone: open in Safari, tap Share, then “Add to Home Screen”.</p><button type="button" class="btn line" data-install ${installEvent ? '' : 'hidden'}>Install now</button></div></section>
    <p class="center"><a href="#admin">Owner login</a></p>`;
}

/* ---------- Owner panel ---------- */
function signOut() {
  pw = ''; owner.data = null;
  try { sessionStorage.removeItem('wc_pw'); } catch { /* ignore */ }
}
const ownerCall = async (op, extra) => {
  const r = await api({action:'admin', password:pw, op, ...extra});
  if (!r.ok) throw new Error(r.error);
  return r;
};
async function loadOwner() {
  if (owner.loading) return;
  owner.loading = true; owner.error = '';
  try {
    const r = await ownerCall('list');
    owner.data = r;
    offers = r.offers;
    try { sessionStorage.setItem('wc_pw', pw); } catch { /* ignore */ }
  } catch (e) {
    signOut();
    owner.error = e instanceof TypeError || e.name === 'TimeoutError' ? 'Could not connect. Check the internet and try again.' : e.message;
  }
  owner.loading = false;
  if (route() === 'admin') ownerView();
}
async function ownerAction(op, extra, message) {
  try {
    await ownerCall(op, extra);
    const r = await ownerCall('list');
    owner.data = r; offers = r.offers;
    toast(message);
  } catch (e) { toast(e.message); return false; }
  if (route() === 'admin') ownerView();
  return true;
}
// new bookings appear on their own, with a sound, while the owner panel is open
async function refreshOwner() {
  const before = owner.data;
  if (route() !== 'admin' || !pw || !before || owner.polling || document.hidden) return;
  owner.polling = true;
  try {
    const r = await ownerCall('list');
    if (owner.data !== before) return;   // already reloaded by a button meanwhile
    const known = new Set(before.bookings.map(b => b.id));
    const fresh = r.bookings.filter(b => b.status === 'New' && !known.has(b.id));
    const changed = JSON.stringify(r) !== JSON.stringify(before);
    owner.data = r; offers = r.offers;
    if (changed && route() === 'admin' && ['Bookings','Clients'].includes(owner.tab) && document.activeElement?.tagName !== 'INPUT') ownerView();
    if (fresh.length) { play('party'); toast(`New booking: ${fresh[0].name}`); try { navigator.vibrate?.(200); } catch { /* not supported */ } }
  } catch (e) {
    if (e.message === 'Wrong password') { signOut(); if (route() === 'admin') ownerView(); }
  } finally { owner.polling = false; }
}
setInterval(refreshOwner, 45000);
document.addEventListener('visibilitychange', refreshOwner);
const ownerText = b => ({
  New:`Hello ${b.name}, we have received your booking request for ${when(b)} at We Care Salon.`,
  Confirmed:`Hello ${b.name}, your appointment at We Care Salon is confirmed for ${when(b)}. See you!`,
  Completed:`Hello ${b.name}, thank you for visiting We Care Salon. See you again!`,
  Cancelled:`Hello ${b.name}, your booking for ${when(b)} is cancelled. Please message us to choose another time.`
}[b.status]);
function ownerCard(b) {
  const phone = String(b.phone).replace(/\D/g, '');
  const set = (status, label) => `<button type="button" data-set="${status}" data-id="${esc(b.id)}">${label}</button>`;
  return `<article class="card"><div class="top"><b>${esc(b.name)}</b>${badge(b.status)}</div><small>${esc(when(b))} · ${b.mode === 'Home' ? 'At home' : 'At salon'} · ${esc(b.id)}</small>
    ${b.address ? `<p class="note">${esc(b.address)}</p>` : ''}<p class="pre">${esc(b.services)}</p>${b.note ? `<p class="note">Note: ${esc(b.note)}</p>` : ''}
    <div class="top"><span>${esc(phone)}</span><b>${inr(b.total)}</b></div>
    <div class="acts">${b.status === 'New' ? set('Confirmed', 'Confirm') : ''}${['New','Confirmed'].includes(b.status) ? set('Completed', 'Done') + set('Cancelled', 'Cancel') : ''}
    <a href="${wa('91' + phone, ownerText(b))}" ${ext}>WhatsApp</a><a href="tel:+91${phone}">Call</a></div></article>`;
}
function clientCards() {
  const map = {};
  for (const b of owner.data.bookings) {
    const c = map[b.phone] ||= {phone:String(b.phone).replace(/\D/g, ''), name:b.name, bookings:0, visits:0, spent:0, last:''};
    c.name = b.name; c.bookings++;
    if (b.status === 'Completed') { c.visits++; c.spent += Number(b.total || 0); if (b.date > c.last) c.last = b.date; }
  }
  const q = owner.q.toLowerCase();
  const list = Object.values(map).filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(q)).sort((a, b) => b.spent - a.spent);
  return list.map(c => `<article class="card"><div class="top"><b>${esc(c.name)}</b><b>${inr(c.spent)}</b></div><small>${esc(c.phone)} · ${c.visits} visit${c.visits === 1 ? '' : 's'} · ${c.bookings} booking${c.bookings === 1 ? '' : 's'}${c.last ? ' · last ' + esc(niceDate(c.last)) : ''}</small>
    <div class="acts"><a href="${wa('91' + c.phone, `Hello ${c.name}, `)}" ${ext}>WhatsApp</a><a href="tel:+91${c.phone}">Call</a></div></article>`).join('') || '<p class="empty">No clients found.</p>';
}
function ownerView() {
  const head = bar('Owner Panel', '#account');
  if (!SALON.apiUrl) {
    view.innerHTML = head + '<section><div class="card"><h3>Connect your Google Sheet first</h3><p>Bookings and client details are saved in your own free Google Sheet. Follow the steps in the setup file, then get the web app link added to this app. Until then, bookings reach you on WhatsApp.</p></div></section>';
    return;
  }
  if (!pw) {
    view.innerHTML = head + `<form id="lf" class="card">${field('password', 'Owner password', '', 'type="password" autocomplete="current-password"')}<button class="btn" type="submit">Log in</button>${owner.error ? `<p class="err">${esc(owner.error)}</p>` : ''}</form>`;
    return;
  }
  if (!owner.data) { view.innerHTML = head + '<p class="empty">Loading…</p>'; loadOwner(); return; }

  const all = owner.data.bookings, today = nowIST().date, live = all.filter(b => b.status !== 'Cancelled');
  const month = all.filter(b => b.status === 'Completed' && b.date.slice(0, 7) === today.slice(0, 7)).reduce((s, b) => s + Number(b.total || 0), 0);
  const stats = [['Today', live.filter(b => b.date === today).length], ['New requests', all.filter(b => b.status === 'New').length], ['This month', inr(month)], ['Clients', new Set(all.map(b => b.phone)).size]];
  const chips = (names, on, key) => `<div class="chips">${names.map(n => `<button type="button" data-${key}="${n}" class="${n === on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  let body = '';
  if (owner.tab === 'Bookings') {
    const list = all.filter(b => ({New:b.status === 'New', Today:b.date === today && b.status !== 'Cancelled', Upcoming:b.date > today && b.status !== 'Cancelled', All:true})[owner.filter])
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) * (owner.filter === 'All' ? -1 : 1));
    body = chips(['New','Today','Upcoming','All'], owner.filter, 'filter') + (list.map(ownerCard).join('') || '<p class="empty">Nothing here.</p>');
  } else if (owner.tab === 'Clients') {
    body = `<div class="card">${field('cq', 'Search by name or number', owner.q, 'id="cq"')}</div><div id="clients">${clientCards()}</div>`;
  } else if (owner.tab === 'Offers') {
    body = `<form id="of" class="card">${field('title', 'Offer name', '', 'maxlength="60"')}${field('details', 'Details', '', 'maxlength="200"')}${field('price', 'Price (₹)', '', 'inputmode="numeric" maxlength="10"')}${field('till', 'Valid till', '', 'type="date"')}<button class="btn" type="submit">Publish offer</button></form>` +
      offers.map(o => `<article class="card"><div class="top"><b>${esc(o.title)}</b><span>${esc(o.price)}</span></div><p>${esc(o.details)}</p>${o.till ? `<small>Till ${esc(niceDate(o.till))}</small>` : ''}<div class="acts"><button type="button" data-deloffer="${esc(o.id)}">Remove</button></div></article>`).join('');
  } else {
    body = `<form id="wf" class="card"><p class="note">Save a walk-in client who did not book in the app.</p><br>${field('name', 'Client name', '')}${field('phone', 'Mobile number', '', 'type="tel" inputmode="numeric" maxlength="16"')}${field('services', 'Services done', '')}${field('total', 'Amount (₹)', '', 'inputmode="numeric" maxlength="7"')}<button class="btn" type="submit">Save visit</button></form>`;
  }
  view.innerHTML = head + `<section><div class="stats">${stats.map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('')}</div></section>
    <section>${chips(['Bookings','Clients','Offers','Walk-in'], owner.tab, 'tab')}${body}<div class="acts"><button type="button" data-refresh>Refresh</button><button type="button" data-logout>Log out</button></div></section>`;
}

/* ---------- Welcome card, shown once on each phone ---------- */
function welcome() {
  if (store.get('seen', false) || route() !== 'home') return;
  const w = document.createElement('div');
  w.id = 'welcome';
  w.innerHTML = `<div class="wel" role="dialog" aria-label="Welcome">${floaters(['lipstick', 'nails', 'massage', 'scissors', 'crown'])}
    <h2>Welcome! ✨</h2><p>Book your glow at <b>We Care Salon</b> in a minute. Tap the stickers, they pop!</p>
    <button type="button" class="btn" data-go>Let’s go</button></div>`;
  document.body.appendChild(w);
}
function closeWelcome(button) {
  store.set('seen', true);
  const r = button.getBoundingClientRect();
  FX.burst(r.left + r.width / 2, r.top + r.height / 2, 'heart', 14);
  FX.confetti(.7); play('party');
  $('#welcome')?.remove();
}

/* ---------- Routing and events ---------- */
const route = () => location.hash.slice(1) || 'home';
const VIEWS = {home, offers:offersView, bridal, combos, cart:cartView, book:bookView, done, bookings:myBookings, account, admin:ownerView};
function chrome() {
  const h = route();
  const section = h.startsWith('cat-') || ['bridal','combos'].includes(h) ? 'home' : h === 'admin' ? 'account' : h;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + section));
  const cartbar = $('#cartbar'), n = count();
  cartbar.hidden = !n || ['cart','book','done','admin','account'].includes(h);
  cartbar.innerHTML = `<span>${st('bags')} ${n} service${n === 1 ? '' : 's'} · <b>${inr(total())}</b></span><span>View cart →</span>`;
}
let enterTimer;
function render() {
  const h = route(), was = $('.tabs')?.scrollLeft || 0;
  if (h.startsWith('cat-')) category(h.slice(4)); else (VIEWS[h] || home)();
  chrome();
  const strip = $('.tabs'), on = strip?.querySelector('.on');
  if (on) {   // glide the chosen tab to the middle, then bounce it
    strip.scrollLeft = was;
    strip.scrollTo({left:on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2, behavior:'smooth'});
    boing('.tabs a.on');
  }
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  clearTimeout(enterTimer);
  enterTimer = setTimeout(() => view.classList.remove('enter'), 700);
  window.scrollTo(0, 0);
  if (h === 'bookings') refreshStatus();
  if (h === 'admin') refreshOwner();
}
addEventListener('hashchange', render);

document.addEventListener('click', e => {
  const el = e.target.closest('button, a');
  if (!el) return;
  const d = el.dataset;
  if (d.sound !== undefined) {
    soundOn = !soundOn; store.set('sound', soundOn);
    FX.setOn(soundOn);
    document.querySelectorAll('[data-sound]').forEach(x => { x.textContent = soundLabel(x.dataset.sound); });
    play('chime'); boing('[data-sound]');
    return;
  }
  if (d.sticker) { FX.pop(el, d.sticker); return; }
  if (d.go !== undefined) return closeWelcome(el);
  if (el.querySelector('img.st') && el.id !== 'cartbar') FX.pop(el);
  else if (d.qty) {
    play(Number(d.d) > 0 ? 'coin' : 'un');
    if (Number(d.d) > 0) {   // sparkles and the price fly from the button
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      FX.burst(x, y, 'sparkle', 8); FX.float(x, y - 26, '+' + inr(ITEMS[d.qty].price));
    }
  } else play(d.date || d.time || d.mode || d.tab || d.filter ? 'tick' : 'tap');
  if (d.qty) {
    setQty(d.qty, (cart[d.qty] || 0) + Number(d.d));
    if (route() === 'cart') cartView();
    else document.querySelectorAll(`[data-ctl="${d.qty}"]`).forEach(x => { x.outerHTML = ctl(d.qty); });
    chrome();
    boing(`[data-ctl="${d.qty}"]`); boing('#cartbar');
  } else if (d.mode) { draft.mode = d.mode; cartView(); boing(`[data-mode="${d.mode}"]`); }
  else if (d.date) { draft.date = d.date; draft.time = ''; picks(); boing(`[data-date="${d.date}"]`); }
  else if (d.time) { draft.time = d.time; picks(); boing(`[data-time="${d.time}"]`); }
  else if (d.cancel) { if (el.tagName === 'A') setTimeout(() => cancelBooking(el), 300); else cancelBooking(el); }
  else if (d.again) {
    const b = bookings.find(x => x.id === d.again);
    cart = Object.fromEntries(Object.entries(b?.items || {}).filter(([id]) => ITEMS[id]));
    store.set('cart', cart);
    location.hash = 'cart';
  } else if (d.install !== undefined) { installEvent?.prompt(); }
  else if (d.tab) { owner.tab = d.tab; ownerView(); boing(`[data-tab="${d.tab}"]`); }
  else if (d.filter) { owner.filter = d.filter; ownerView(); boing(`[data-filter="${d.filter}"]`); }
  else if (d.set) { el.disabled = true; ownerAction('status', {id:d.id, status:d.set}, 'Marked ' + d.set); }
  else if (d.deloffer) { el.disabled = true; ownerAction('delOffer', {id:d.deloffer}, 'Offer removed'); }
  else if (d.refresh !== undefined) { owner.data = null; ownerView(); }
  else if (d.logout !== undefined) { signOut(); ownerView(); }
});

document.addEventListener('input', e => {
  if (e.target.id === 'q') { query = e.target.value.trim(); $('#body').innerHTML = query ? results() : homeBody(); }
  else if (e.target.id === 'cq') { owner.q = e.target.value; $('#clients').innerHTML = clientCards(); }
  else if (e.target.name === 'note') draft.note = e.target.value;
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, values = Object.fromEntries(new FormData(form));
  const button = form.querySelector('[type=submit]');
  if (form.id === 'bf') submitBooking(form);
  else if (form.id === 'pf') {
    profile = {name:values.name.trim(), phone:values.phone.trim(), address:values.address.trim()};
    store.set('profile', profile);
    toast('Saved on this phone');
  } else if (form.id === 'lf') {
    pw = values.password; owner.data = null; owner.error = ''; ownerView();
  } else if (form.id === 'of') {
    if (!values.title.trim()) return toast('Enter the offer name');
    button.disabled = true;
    if (!await ownerAction('addOffer', {offer:values}, 'Offer published')) button.disabled = false;
  } else if (form.id === 'wf') {
    const phone = values.phone.replace(/\D/g, '').slice(-10);
    if (!values.name.trim() || !/^[6-9]\d{9}$/.test(phone) || !values.services.trim()) return toast('Enter name, 10-digit number and services');
    button.disabled = true;
    const booking = {...values, phone, total:Number(values.total.replace(/\D/g, '')) || 0, date:nowIST().date, time:'', mode:'Salon'};
    if (!await ownerAction('walkin', {booking}, 'Visit saved')) button.disabled = false;
    else form.reset();
  }
});

// lets iPhones show the pressed (squeezed) state while a finger is on a button
document.addEventListener('touchstart', () => {}, {passive:true});

addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEvent = e;
  $('[data-install]')?.removeAttribute('hidden');
});

render();
welcome();
if (SALON.apiUrl) api().then(r => {
  offers = r.offers || [];
  if (['home','offers'].includes(route()) && !query) { const y = window.scrollY; render(); window.scrollTo(0, y); }
}).catch(() => {});
if ('serviceWorker' in navigator && window.top === window.self && location.protocol === 'https:')
  navigator.serviceWorker.register('sw.js').catch(() => {});
