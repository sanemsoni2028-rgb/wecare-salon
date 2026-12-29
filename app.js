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
// some names mean nothing on their own ("Honey", "Regular", "MAC"), so they carry their heading
const NAMED_BY_HEADING = ['Full Face Wax', 'Hair Spa', 'Bridal Makeup', 'Engagement Makeup', 'Party Makeup'];
for (const c of CATS) {
  c.id = slug(c.name);
  for (const t of c.tables) {
    t.ids = t.rows.map(([name, ...prices]) => prices.map((price, i) => {
      const variant = t.cols ? t.cols[i] : '';
      const id = slug([c.id, t.title || '', name, variant].join(' '));
      const short = name + (variant ? ` (${variant})` : '');
      const heading = NAMED_BY_HEADING.includes(t.title) && !name.includes(t.title) ? ` · ${t.title}` : '';
      const label = short + heading;
      ITEMS[id] = {id, price, cat: c.name, title: t.title || '', label, short, row: name + heading, from: /\((from|starting)\)/i.test(name)};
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
// "was" is the real regular price, so every saving shown to a client is true
function workOutSavings() {
  const setWas = (i, was) => { if (i && was > i.price) i.was = was; };
  for (const i of Object.values(ITEMS)) delete i.was;
  for (const p of [...BRIDALS, ...COMBOPACKS]) { p.price = ITEMS[p.id].price; setWas(ITEMS[p.id], p.old); }
  // e.g. "Full Hand + Full Leg (Rica)" costs less than Full Hand (Rica) and Full Leg (Rica) taken separately
  for (const i of Object.values(ITEMS)) {
    const m = /^(?:Combo: )?([^(]+ \+ [^(]+?)( \(.+\))?$/.exec(i.label);
    const parts = m ? m[1].split(' + ').map(n => findItem(i.cat, n + (m[2] || ''))) : [];
    if (parts.length && parts.every(Boolean)) setWas(i, parts.reduce((s, x) => s + x.price, 0));
  }
}
// the salon can change prices in its Google Sheet ("Rates" tab): {id: price} replaces the price in data.js
const BASE_PRICE = Object.fromEntries(Object.values(ITEMS).map(i => [i.id, i.price]));
function applyRates(rates) {
  let changed = false;
  for (const i of Object.values(ITEMS)) {
    const price = Number(rates?.[i.id]) || BASE_PRICE[i.id];
    if (price !== i.price) { i.price = price; changed = true; }
  }
  if (changed) workOutSavings();
  return changed;
}
const rateList = () => Object.values(ITEMS).map(i => ({id:i.id, cat:i.cat, name:i.title && !i.label.includes(i.title) ? `${i.label} · ${i.title}` : i.label, price:BASE_PRICE[i.id]}));
workOutSavings();
if (SALON.apiUrl) applyRates(store.get('rates', {}));
/* ---------- A photo for every service ---------- */
// Which photo goes with which line of the rate list: the name exactly as in data.js (lines under a heading such as
// "Hair Spa" also carry the heading). A plain word is a file in img/p; a name ending in .jpg is a file in img.
// Free photos from Pexels (see CREDITS.txt); the .jpg ones (g2, g3, g5: bridal looks) are the salon's own work.
const FACE_AREAS = {'Eyebrows':'brow', 'Forehead':'forehead', 'Upper Lip':'lip', 'Chin':'chin', 'Jawline':'jaw', 'Side Lock':'side'};
const BODY_AREAS = (front, back) => ({'Full Leg':'leg', 'Half Leg':'halfleg', 'Hand':'hand', 'Full Front':front, 'Full Back':'back', 'Half Front':'tummy', 'Half Back':back});
const PHOTOS = {
  'Threading':{...FACE_AREAS, 'Combo: Eyebrows + Forehead + Upper Lip':'browsalon', 'Combo: Eyebrows + Forehead + Upper Lip + Chin':'face', '1 Year Membership: Full Face Threading (one-time)':'face3'},
  'Face Waxing':{...FACE_AREAS, 'Honey · Full Face Wax':'wax', 'Chocolate · Full Face Wax':'waxstrip', 'Rica · Full Face Wax':'strip'},
  'Body Waxing':{'Full Hand':'arm', 'Full Leg':'leg', 'Half Leg':'halfleg', 'Under Arm':'underarm', 'Front':'strip', 'Back':'back', 'Tummy':'tummy', 'Bikini':'wax', 'Full Hand + Full Leg':'handleg', 'Full Body Wax':'fullbody'},
  'Bleach':Object.fromEntries(Object.entries({...BODY_AREAS('front', 'halfback'), 'Face':'cream-smile', 'Face & Neck':'mask-band'}).map(([k, v]) => [k + ' Bleach', v])),
  'D-Tan Pack':{...BODY_AREAS('front', 'halfback'), 'Face':'dtan', 'Face & Neck':'neck'},
  'Clean-up':{'Regular':'cleanup', 'VLCC':'forehead-massage', 'Aroma':'cream-side', 'Herbal Tree':'jar', 'Lotus Radiant Gold':'cream-smile', 'Lotus Hydra-Pura':'moisturizer',
    'L’Oréal Cheryl’s':'clinic-mirror', 'O3':'mask-band', 'Fusion':'towelmask', 'Fusion Diamond':'steam'},
  'Facials & Masks':{'Fruits Regular':'facial', 'VLCC Insta Glow':'clinic-mirror', 'Aroma Mix Fruit':'clay', 'Herbal Tree':'jar', 'Lotus Whitening':'cream-smile', 'Lotus Hydra-Pura':'facial2',
    'L’Oréal':'turban', 'O3 Youthful':'cream-side', 'O3 Shine & Glow':'cleanup', 'Bridal Glow':'massage-face', 'O3 Professional':'whitemask',
    'Kanpeki Anti-Tan Facial':'kp-tan', 'Kanpeki Bridal Facial':'kp-bridal', 'Kanpeki Glass Glow Korean Facial':'kp-glass',
    'Sheet Mask':'sheet', 'Mud Mask':'mud', 'Mold Mask':'towelmask', 'Thermo Mask':'peeloff', 'LED Mask':'led'},
  'Advanced Skin Treatments':{'Hydra Facial – Basic':'hydra1', 'Hydra Facial – Advance':'hydra2', 'Vampire Facial':'vampire', 'Face PRP Treatment':'prp', 'Meso Therapy':'meso',
    '8 in 1 Medicated Facial':'clinic', 'Carbon Laser':'laser', 'Dermaplaning':'blade', 'Glow Peel':'peeloff', 'Acne Peel':'peel', 'Blemishes Peel':'serum',
    'Dark Underarms Peel':'underarm', 'Dark Lip Treatment':'lip', 'Hand Pigmentation Peel':'hand', 'Dark Neck Pigmentation':'neck'},
  'Hair Cut & Spa':{'Hair Wash':'wash', 'Hair Cut (starting)':'cut', 'Hair Cut with Wash':'cutwash', 'Hair Wash with Deep Conditioning':'deepcond',
    'Regular · Hair Spa':'spa', 'L’Oréal · Hair Spa':'massager', 'Matrix · Hair Spa':'headmassage', 'Wella · Hair Spa':'spabowl', 'Hair Spa Treatment':'haircare'},
  'Hair Colour':{'Root Touch-up · Godrej':'foil-dark', 'Root Touch-up · Matrix':'colourbowl', 'Root Touch-up · L’Oréal':'comb-dark', 'Root Touch-up · L’Oréal Inova':'root',
    'Global Hair Color':'foil-brush', 'Global Color + 10 Streak Highlights (from)':'highlights', 'Global Color + Full Head Highlights':'color'},
  'Hair Treatments':{'Glass Treatment':'straight', 'Olaplex Treatment':'styling', 'Keratin Treatment':'keratin', 'Rebonding':'iron', 'Oil Therapy':'headmassage', 'Nanoplastia':'smooth', 'High Frequency Dandruff Treatment':'wash'},
  'Manicure & Pedicure':{'Regular':'nails-red', 'VLCC':'filing', 'Raga':'nails-gloves', 'Chocolate':'mani', 'Elysian':'pedi', 'O3':'nails-art',
    'D-Tan add-on for Manicure':'hand', 'D-Tan add-on for Pedicure':'pedi2'},
  'Body Massage & Polishing':{'Oil Body Massage':'oilbowl', 'Oil with Steam Body Massage':'candle', 'Full Body Scrubbing with Cream Massage':'scrub',
    'Body Polishing · Regular':'polish', 'Body Polishing · Glow':'oilpump', 'Body Polishing · Herbal':'herbs'},
  'Makeup':{'Crylon · Bridal Makeup':'g3.jpg', 'MAC · Bridal Makeup':'g2.jpg', 'HD · Bridal Makeup':'g5.jpg', 'Airbrush Nars · Bridal Makeup':'artist-smile',
    'Crylon · Engagement Makeup':'brow-artist', 'MAC · Engagement Makeup':'palette-macro', 'Forever HD · Engagement Makeup':'blush', 'Airbrush · Engagement Makeup':'lipbrush',
    'Junior Artist · Party Makeup':'flatlay', 'Senior Makeup Artist · Party Makeup':'artist', 'HD Makeup · Party Makeup':'palettes'},
  'Bridal':{'MAC Bridal Package':'g3.jpg', 'Airbrush Bridal Package':'g2.jpg', 'Nars Bridal Package':'g5.jpg'},
  'Combo':{'Package 1':'cleanup', 'Package 2':'gloves-care', 'Package 3':'facial2', 'Classic Package':'gloves-glow', 'Premium Package':'mani', 'Luxury Package':'palettes'}
};
function photoFor(i) {
  const key = PHOTOS[i.cat]?.[i.row || i.label];
  if (!key) return `img/${CATS.find(c => c.name === i.cat)?.img || 'threading'}.jpg`;   // a new line without a photo yet
  return key.endsWith('.jpg') ? 'img/' + key : `img/p/${key}.webp`;
}
const save = i => Math.max(0, (i.was || i.price) - i.price);
const OFFER = SALON.offer || {off:0, min:0};   // extra app discount set in data.js
const SHORT = {'Face Waxing':'Face Wax','Body Waxing':'Body Wax','D-Tan Pack':'D-Tan','Facials & Masks':'Facials','Advanced Skin Treatments':'Skin Care','Hair Treatments':'Treatments','Manicure & Pedicure':'Mani Pedi','Body Massage & Polishing':'Massage'};
const TABS = [...CATS.map(c => ({hash:'cat-' + c.id, label:SHORT[c.name] || c.name, img:c.img})),
  {hash:'bridal', label:'Bridal', img:'g3'}, {hash:'combos', label:'Combos', img:'c/combos'}];

/* ---------- Sound and bounce (engine in fx.js) ---------- */
let soundOn = store.get('sound', true);
FX.setOn(soundOn);
const play = FX.play;
const soundLabel = long => li(soundOn ? 'sound' : 'mute') + (long ? ` Sound: ${soundOn ? 'On' : 'Off'}` : '');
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
let pw = '';                   // owner password: kept for this tab, or on the salon's phone if asked
try { pw = sessionStorage.getItem('wc_pw') || store.get('ownerpw', ''); } catch { /* ignore */ }
const owner = {data:null, loading:false, error:'', tab:'Bookings', filter:'New', q:'', pick:null, done:'', open:''};

const lines = () => Object.entries(cart).map(([id, qty]) => ({...ITEMS[id], qty}));
function bill() {
  const L = lines();
  const services = L.reduce((s, l) => s + l.price * l.qty, 0);
  const packSave = L.reduce((s, l) => s + save(l) * l.qty, 0);
  const offer = OFFER.off > 0 && services >= OFFER.min ? OFFER.off : 0;
  const spin = spinOff(L);
  return {services, packSave, offer, spin, regular:services + packSave, pay:services - offer - spin.off, saved:packSave + offer + spin.off};
}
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
  card:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M6.5 9.5h11"/><circle cx="8" cy="14.5" r="1.3"/><circle cx="12" cy="14.5" r="1.3"/><circle cx="16" cy="14.5" r="1.3"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.300-4.300"/>',
  home:'<path d="M3 11l9-7.5 9 7.5"/><path d="M5.5 9.5V20h13V9.5"/>',
  cake:'<path d="M3.500 20.500h17M5 20.500V13h14v7.500M5 16c1.200 1 2.300 1 3.500 0s2.300-1 3.500 0 2.300 1 3.500 0 2.300-1 3.500 0M12 9.500V13"/><path d="M12 4c-1.300 1.400-1.300 2.700 0 3.300 1.300-.6 1.300-1.900 0-3.300z"/>',
  rings:'<circle cx="9" cy="14.500" r="5.500"/><circle cx="15" cy="14.500" r="5.500"/><path d="M9 3.500l2 2.500-2 2.500-2-2.500z"/>',
  calendar:'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  wallet:'<path d="M17 7V5.5A1.5 1.5 0 0015.5 4H5a2 2 0 000 4h14a1.5 1.5 0 011.5 1.5V19a1.5 1.5 0 01-1.5 1.5H5A2 2 0 013 18V6"/><circle cx="16.5" cy="14" r="1"/>',
  pin:'<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21h.01M17 21h4v-4"/>',
  chat:'<path d="M20.500 11.500a8.500 8.500 0 01-12.300 7.6L3.500 20.500l1.400-4.700a8.500 8.500 0 1115.600-4.3z"/>',
  gift:'<rect x="3.500" y="9" width="17" height="11.500" rx="1.5"/><path d="M3.500 13h17M12 9v11.500M12 9C10 9 7.500 8 7.500 6S10.500 3.500 12 9zM12 9c2 0 4.500-1 4.500-3S13.500 3.500 12 9z"/>',
  bag:'<path d="M5.500 8.500h13l-1 12h-11z"/><path d="M9 11V7a3 3 0 016 0v4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4 3.600-6 7.500-6s7 2 7.500 6"/>',
  tag:'<path d="M3.500 11.500v-7a1 1 0 011-1h7l9 9-8 8z"/><circle cx="8" cy="8" r="1.300"/>',
  sound:'<path d="M4 9.500h3l5-4v13l-5-4H4z"/><path d="M15.500 9a4 4 0 010 6M18 6.500a7.500 7.500 0 010 11"/>',
  mute:'<path d="M4 9.500h3l5-4v13l-5-4H4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  phone:'<path d="M5 3.500h3.500l1.800 4.500-2.300 1.500a12 12 0 006.500 6.500l1.500-2.300 4.500 1.800V19a1.500 1.500 0 01-1.500 1.500A15.500 15.500 0 013.500 5 1.500 1.500 0 015 3.500z"/>',
  wa:'<path d="M3.500 20.500l1.200-4.300a8.500 8.500 0 113.100 3.100z"/><path d="M8.800 8.200c.3-.6 1.200-.7 1.500 0l.7 1.700-.8 1c.7 1.300 1.700 2.300 3 3l1-.8 1.700.7c.7.3.6 1.200 0 1.600-1 .7-2.300.7-4.100-.3a11 11 0 01-3-3c-1-1.700-.8-3 0-3.900z"/>',
  insta:'<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.800"/><path d="M17 7h.01" stroke-width="2.600"/>',
  send:'<path d="M20.500 3.500l-17 7 6.500 2.500 2.500 6.500z"/><path d="M10 13l10.500-9.500"/>',
  bell:'<path d="M6 10a6 6 0 0112 0c0 5.500 2 7 2 7H4s2-1.500 2-7z"/><path d="M10 20.500a2.200 2.200 0 004 0"/>',
  share:'<circle cx="18" cy="5.500" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="18.500" r="2.500"/><path d="M8.300 10.800l7.400-4.100M8.300 13.200l7.400 4.100"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01" stroke-width="2.400"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const li = n => `<svg class="li" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const ext = 'target="_blank" rel="noopener"';
const bar = (title, back = '#home') => `<header class="bar"><a href="${back}" aria-label="Back">${icon('back')}</a><h1>${esc(title)}</h1></header>`;
const ctl = id => cart[id]
  ? `<span class="step" data-ctl="${id}"><button type="button" data-qty="${id}" data-d="-1" aria-label="Remove one">−</button><b>${cart[id]}</b><button type="button" data-qty="${id}" data-d="1" aria-label="Add one">+</button></span>`
  : PASS.on && id === PASS.item ? '<a class="add" href="#pass">देखें ›</a>'
  : `<button type="button" class="add" data-ctl="${id}" data-qty="${id}" data-d="1">Add +</button>`;
const thumb = i => `<button type="button" class="thumb" data-info="${i.id}" aria-label="Details: ${esc(i.label)}"><img src="${photoFor(i)}" alt="" loading="lazy"></button>`;
const more = i => `<button type="button" class="more" data-info="${i.id}">Details ›</button>`;
const row = (i, showCat, photo = true) => `<div class="row${photo ? ' pic' : ''}"><div class="info"><b>${esc(showCat ? i.label : i.short || i.label)}</b><small>${showCat ? esc(i.cat) + ' · ' : ''}${i.was ? `<span class="was">${inr(i.was)}</span>` : ''}${i.from ? 'from ' : ''}${inr(i.price)}</small>${save(i) ? `<span class="savetag">Save ${inr(save(i))}</span>` : ''}${photo ? facialPoints(i) + more(i) : ''}</div>${photo ? `<div class="side">${thumb(i)}${ctl(i.id)}</div>` : ctl(i.id)}</div>`;
const packCard = (p, img) => `<article class="pack">${img ? `<img src="img/${img}.jpg" alt="" loading="lazy">` : ''}<div>${save(ITEMS[p.id]) ? `<span class="savetag">Save ${inr(save(ITEMS[p.id]))}</span>` : ''}<h3>${esc(p.name)}</h3><span class="price">${p.old > p.price ? `<s>${inr(p.old)}</s>` : ''}${inr(p.price)}</span><p class="inc">${esc(p.includes)}</p>${ctl(p.id)}</div></article>`;
const tabStrip = on => `<nav class="tabs" aria-label="Service categories">${TABS.map(t => `<a href="#${t.hash}" class="${t.hash === on ? 'on' : ''}">${esc(t.label)}</a>`).join('')}</nav>`;
const tools = `<span class="bartools"><button type="button" data-find aria-label="Search services">${icon('search')}</button><button type="button" data-share aria-label="Share the app">${icon('share')}</button></span>`;
const tabHead = (title, on) => `<div class="stick">${bar(title, '#home').replace('</header>', tools + '</header>')}${tabStrip(on)}</div>`;
const field = (name, label, value, attrs = '') => `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
// UPI goes straight from the client's UPI app to the salon: this app never sees or checks the money
const upiOn = () => Boolean(SALON.upi?.id);
// paying is offered on every booking still to come, and for a week after the visit
const payable = b => upiOn() && b.total > 0 && b.status !== 'Cancelled' && b.date >= addDays(nowIST().date, -7);
const payDue = b => b.status !== 'New' || b.date <= nowIST().date;   // highlighted once confirmed, or on the day
const quickRow = () => `<section><div class="quickrow">${upiOn() ? `<a class="paybanner" href="#pay">${li('qr')}<span>UPI Payment</span></a>` : ''}${LOYALTY.on ? `<a class="q-loyal" href="#loyalty">${li('card')}<span>Loyalty Card</span></a>` : ''}<a href="tel:+91${SALON.phones[0]}">${li('phone')}<span>Call</span></a><a class="q-wa" href="${wa(SALON.whatsapp)}" ${ext}>${li('wa')}<span>WhatsApp</span></a><a class="q-map" href="${SALON.mapUrl}" ${ext}>${li('pin')}<span>Raasta</span></a></div></section>`;
const visitCard = () => `<div class="card"><h3>${esc(SALON.name)}</h3><p>${esc(SALON.address)}<br>${esc(SALON.landmark)}</p><p class="note">Open all 7 days · ${t12(SALON.open)} – ${t12(SALON.close)}</p>
<div class="quick"><a href="tel:+91${SALON.phones[0]}">${li('phone')}Call</a><a class="q-wa" href="${wa(SALON.whatsapp)}" ${ext}>${li('wa')}WhatsApp</a><a class="q-map" href="${SALON.mapUrl}" ${ext}>${li('pin')}Map</a><a class="q-ig" href="https://www.instagram.com/${SALON.instagram}" ${ext}>${li('insta')}Instagram</a></div>
<p class="note">${SALON.phones.map(p => `<a href="tel:+91${p}">${p}</a>`).join(' &nbsp;|&nbsp; ')}</p>${upiOn() ? '<a class="btn line" href="#pay">UPI QR se payment</a>' : ''}</div>`;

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

/* ---------- Install and share ---------- */
const APP_URL = location.href.split(/[#?]/)[0];
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// shown on Home only where installing can really work, and never again after "not now"
function installCard() {
  if (isInstalled() || store.get('noinstall', false) || !(installEvent || isIOS)) return '';
  return `<section><div class="getapp"><img src="icon-192.png" alt=""><span><b>We Care app phone mein rakhein</b><small>${installEvent ? 'Free hai, ek tap mein lag jayega' : 'Safari mein Share dabayein, phir “Add to Home Screen”'}</small></span>${installEvent ? '<button type="button" class="pill" data-install>Install</button>' : ''}<button type="button" class="shut" data-noinstall aria-label="Not now">✕</button></div></section>`;
}
function showInstall() {
  const box = $('#install');
  if (box) box.innerHTML = installCard();
  $('#view .card [data-install]')?.toggleAttribute('hidden', !installEvent);
}
function shareApp() {
  const text = 'We Care Salon, Ashiyana: rate dekhein aur appointment book karein 💚';
  const viaWhatsApp = () => window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + APP_URL), '_blank', 'noopener');
  if (!navigator.share) return viaWhatsApp();
  navigator.share({title:'We Care Salon', text, url:APP_URL}).catch(e => { if (e.name !== 'AbortError') viaWhatsApp(); });
}

/* ---------- Home ---------- */
const lowest = cat => Math.min(...Object.values(ITEMS).filter(i => i.cat === cat).map(i => i.price));
// The banner at the top of Home: one offer at a time, with a line that fills up and then shows the next one.
// Every offer and number here comes from data.js (or the owner's sheet); nothing is made up.
function bannerSlides() {
  const pass = passItem(), classic = COMBOPACKS.find(p => p.old > p.price);
  const off = Math.max(0, ...BRIDALS.map(p => Math.floor(save(ITEMS[p.id]) * 100 / (ITEMS[p.id].was || p.price))));
  const party = Math.min(...Object.values(ITEMS).filter(i => i.title === 'Party Makeup').map(i => i.price));
  return [
    ...offers.map(o => ({chip:'Special offer', title:esc(o.title), sub:esc(o.details + (o.till ? ` · ${niceDate(o.till)} tak` : '')), cta:'WhatsApp par puchein',
      href:wa(SALON.whatsapp, 'Hello, I want to know about the offer: ' + o.title)})),
    festNow()?.sets.length > 0 && {cls:'festive', chip:festNow().name, title:(nowIST().date >= festNow().day && festNow().afterTitle) || festNow().title || `${festNow().name} ke liye taiyar?`, sub:festNow().sub || 'Apna time pehle se le lein', cta:'Dekhein', href:'#festive'},
    pass && {lang:'hi', chip:'ख़ास ऑफ़र', title:'पूरे साल थ्रेडिंग फ्री!', sub:passGift() ? `सिर्फ़ ${inr(pass.price)} · 31 दिसंबर तक ${inr(passGift().worth)} का फेस पैक फ्री` : `सिर्फ़ ${inr(pass.price)} एक बार, फिर जितनी बार चाहें`, cta:'अभी बुक करें', href:'#pass'},
    REFER.on && {cls:'refer', title:`${REFER.need} dost = ${inr(REFER.reward)} free`, sub:referLine(), cta:'Apna link lein', href:'#refer'},
    off > 0 && {chip:'Bridal offer', title:`Bridal packages par ${off}% tak off`, sub:`${inr(Math.min(...BRIDALS.map(p => p.price)))} se shuru`, cta:'Packages dekhein', href:'#bridal'},
    classic && {chip:'Combo deal', title:`Combo par ${inr(classic.old - classic.price)} ki bachat`, sub:`${esc(classic.name)}: ${inr(classic.old)} wala sirf ${inr(classic.price)}`, cta:'Combos dekhein', href:'#combos'},
    canSpin() ? {chip:'Pehli booking', title:'Pehli baar? Lucky spin ghumayein', sub:`Naye client ke liye ek spin · offer ${WHEEL.days} din tak`, cta:'Spin karein', spin:true}
      : {chip:'Party season', title:`Party makeup ${inr(party)} se`, sub:'Junior, Senior aur HD makeup artist', cta:'Rate dekhein', href:'#cat-makeup'}
  ].filter(Boolean);
}
function banner() {
  const list = bannerSlides();
  const inner = x => `<span class="hbtext">${x.chip ? `<span class="hbchip">${x.chip}</span>` : ''}<b>${x.title}</b><small>${x.sub}</small><em>${x.cta} ›</em></span>`;
  // one photo, the owner at work, stays put; only the words beside it change
  return `<div class="hb" data-at="0"><img class="hbphoto" src="img/p/owner.webp" alt="We Care Salon mein skin treatment" width="640" height="806"><div class="hbtrack">${list.map(x => x.spin ? `<button type="button" class="hbslide" data-spinopen>${inner(x)}</button>`
      : `<a class="hbslide${x.cls ? ' ' + x.cls : ''}" ${x.lang ? `lang="${x.lang}"` : ''} href="${x.href}" ${x.href.startsWith('https') ? ext : ''}>${inner(x)}</a>`).join('')}</div>
    <div class="hbtools"><a class="iconbtn" href="#calendar" aria-label="Mera Calendar">${li('calendar')}</a><button type="button" class="iconbtn" data-sound="" aria-label="Tap sound on or off">${soundLabel()}</button><button type="button" class="iconbtn" data-share aria-label="Share the app">${li('share')}</button></div>
    <div class="hbbars">${list.map((_, n) => `<button type="button" class="${n ? '' : 'on'}" data-slide="${n}" aria-label="Offer ${n + 1} of ${list.length}"><i></i></button>`).join('')}</div></div>`;
}
const bannerShow = (hb, n) => { const t = hb.querySelector('.hbtrack'); t.scrollTo({left:n * t.clientWidth, behavior:'smooth'}); };
function bannerMark(hb, n) {
  if (Number(hb.dataset.at) === n) return;
  hb.dataset.at = n;
  hb.querySelectorAll('.hbbars button').forEach((b, k) => { b.className = k < n ? 'done' : ''; if (k === n) { void b.offsetWidth; b.className = 'on'; } });
}
// the line is full: show the next offer
document.addEventListener('animationend', e => {
  const hb = e.animationName === 'hbfill' && e.target.closest('.hb');
  if (hb) bannerShow(hb, (Number(hb.dataset.at) + 1) % hb.querySelectorAll('.hbslide').length);
});
let slideStop;
document.addEventListener('scroll', e => {
  const t = e.target;
  if (!t.classList?.contains('hbtrack')) return;
  clearTimeout(slideStop);
  slideStop = setTimeout(() => bannerMark(t.parentElement, Math.round(t.scrollLeft / t.clientWidth)), 90);
}, true);
// a finger on the banner holds it
for (const [type, held] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]])
  document.addEventListener(type, e => { document.querySelectorAll('.hb').forEach(hb => hb.classList.toggle('hold', held && hb.contains(e.target))); });
const dealCard = i => `<article class="deal"><span class="savetag">Save ${inr(save(i))}</span><h3>${esc(i.label.replace(/^Combo: /, ''))}</h3><small>${esc(i.cat === 'Combo' ? 'Combo package' : i.cat + ' combo')}</small><div class="foot"><span class="price"><s>${inr(i.was)}</s>${inr(i.price)}</span>${ctl(i.id)}</div></article>`;
const popCard = i => `<article class="pop">${thumb(i)}<b>${esc(i.label)}</b><small>${esc(SHORT[i.cat] || i.cat)}</small><div class="foot"><span>${inr(i.price)}</span>${ctl(i.id)}</div></article>`;
function nextVisit() {
  const today = nowIST().date;
  const b = bookings.filter(x => ['New','Confirmed'].includes(x.status) && x.date >= today).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))[0];
  if (!b) return '<div id="next"></div>';
  const sure = b.status === 'Confirmed', unsent = !b.synced && b.sent === false;
  return `<div id="next"><section><a class="next ${sure ? 'sure' : ''}" href="#bookings">${li('calendar')}<span><b>${sure ? 'Your slot is confirmed' : unsent ? 'Booking abhi salon ko bheji nahi gayi' : b.synced ? 'Waiting for slot confirmation' : 'Salon will confirm on WhatsApp'}</b><small>${unsent ? 'Yahan se WhatsApp par bhejein · ' : ''}${esc(when(b))}</small></span><em>›</em></a></section></div>`;
}
// only when nothing is coming up and the cart is empty, so it never replaces what the client has picked
function againCard() {
  if (count() || bookings.some(isLive) || careDue().length) return '';
  const b = bookings.find(x => !x.pass && x.status !== 'Cancelled' && Object.keys(x.items || {}).some(id => ITEMS[id]));
  if (!b) return '';
  const names = Object.keys(b.items).filter(id => ITEMS[id]).map(id => ITEMS[id].label);
  return `<section><div class="card againcard">${li('calendar')}<span><b>Pichhli booking dobara?</b><small>${esc(names.slice(0, 2).join(', '))}${names.length > 2 ? ` +${names.length - 2} aur` : ''}</small></span><button type="button" data-again="${esc(b.id)}">Book again</button></div></section>`;
}
function homeBody() {
  const popular = [['Threading','Eyebrows'],['Hair Cut & Spa','Hair Cut with Wash'],['Clean-up','Regular'],['Bleach','Face Bleach'],['Facials & Masks','Fruits Regular'],['Body Waxing','Full Hand (Honey)'],['Manicure & Pedicure','Regular (Mani)']]
    .map(([c, l]) => findItem(c, l)).filter(Boolean);
  const savers = Object.values(ITEMS).filter(i => save(i) && i.cat !== 'Bridal').sort((a, b) => save(b) - save(a));
  const why = [SALON.homeService && ['home', 'Salon ya ghar', 'Salon aaiye, ya home service bulaiye'], ['tag', 'Rate pehle se saaf', 'Har service ka rate app mein likha hai'],
    ['calendar', 'Har din khula', `${t12(SALON.open)} se ${t12(SALON.close)} tak`], ['wallet', 'Payment baad mein', 'Service ke baad, cash ya UPI se']].filter(Boolean);
  return `${nextVisit()}${specialCards()}${brideCard()}${invitedCard()}${careCard()}${againCard()}${spinCard()}
  ${quickRow()}
  ${festShowcase()}
  <section class="band"><h2>Services</h2><div class="cats">${TABS.map(t => `<a href="#${t.hash}"><span class="pic"><img src="img/${t.img}.jpg" alt="" loading="lazy"></span>${esc(t.label)}</a>`).join('')}</div></section>
  <section>${packTile()}</section>
  ${playTiles()}
  <div id="install">${installCard()}</div>
  <section class="band"><div class="head"><h2>Save with combos</h2><a href="#offers">See all</a></div><div class="hscroll">${savers.map(dealCard).join('')}</div></section>
  <section><h2>Popular services</h2><div class="hscroll">${popular.map(popCard).join('')}</div></section>
  ${pariCard()}
  <section><a class="askcard" href="#help">${li('chat')}<span><b>Koi sawal? Chiku se puchein</b><small>Rate, timing, booking · 24 ghante turant jawab</small></span><em>›</em></a></section>
  <section class="band"><h2>Bridal packages</h2><div class="hscroll">${BRIDALS.map((p, n) => packCard(p, ['g3','g2','g5'][n])).join('')}</div></section>
  <section class="band"><h2>How booking works</h2><ol class="how"><li><b>Service chunein</b><span>Services cart mein daalein</span></li><li><b>Time bhejein</b><span>Apni pasand ka din aur time</span></li><li><b>Slot pakka</b><span>Salon khali slot confirm karta hai</span></li></ol></section>
  <section class="band"><h2>Why We Care</h2><div class="trust">${why.map(([k, t, d]) => `<div>${li(k)}<span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div></section>
  ${ourWork()}
  ${instaCard()}
  <section class="band"><h2>Visit us</h2>${visitCard()}</section>
  <footer class="brandfoot"><b>We Care Salon</b>Ashiyana, Lucknow · @${SALON.instagram}<div class="footlinks"><a href="#reviews">Write a review</a>${upiOn() ? '<a href="#pay">UPI payment</a>' : ''}<button type="button" data-share>Share the app</button><a href="#privacy">Privacy &amp; booking rules</a></div></footer>`;
}
const fold = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const CHEAP = /^(sasta|sasti|saste|cheap|budget|lowest)$/;
function results() {
  const all = helpTokens(fold(query)), cheap = all.some(w => CHEAP.test(w));
  const words = all.filter(w => !HELP_SKIP.has(w) && !CHEAP.test(w)), use = words.length || cheap ? words : all;
  if (use.includes('headmassage')) return `<section><p class="empty">Head massage rate list mein alag se nahi hai. Salon se puch lein.</p><a class="btn" href="${wa(SALON.whatsapp, 'Hello We Care Salon, head massage ka rate kya hai?')}" ${ext}>WhatsApp par puchein</a></section>`;
  const has = (text, w) => text.includes(w) || text.replace(/[^a-z0-9]+/g, '').includes(w);   // "haircut" finds "Hair Cut"
  const hits = Object.values(ITEMS).map(i => {
    const name = fold(i.label), about = fold(`${i.label} ${i.cat} ${i.title || ''}`);
    return {i, n:use.filter(w => has(about, w)).length, named:use.filter(w => has(name, w)).length};
  });
  let found = hits.filter(x => x.n === use.length), near = false;
  if (!found.length && use.length > 1) { found = hits.filter(x => x.n); near = true; }   // "kids haircut" still shows haircuts
  if (use.includes('pedi') && !use.includes('mani')) found = found.filter(x => !/\(Mani\)|for Manicure/.test(x.i.label));
  if (use.includes('mani') && !use.includes('pedi')) found = found.filter(x => !/\(Pedi\)|for Pedicure/.test(x.i.label));
  found.sort(cheap ? (a, b) => a.i.price - b.i.price : (a, b) => b.n - a.n || b.named - a.named);
  return found.length ? `<section>${near ? '<p class="note">Poora match nahi mila. Yeh milti-julti services hain:</p>' : ''}${found.slice(0, 40).map(x => row(x.i, true)).join('')}</section>`
    : '<p class="empty">No service found. Try another word, or call the salon.</p>';
}
const ourWork = () => `<section class="band"><h2>Our work</h2><div class="shots">${['g2','g3','g5','g7','g1','g6'].map(g => `<button type="button" class="shot" data-zoom="${g}" aria-label="Open photo"><img src="img/${g}.jpg" alt="Work at We Care Salon" loading="lazy"></button>`).join('')}</div></section>`;
const instaCard = () => `<section><a class="insta" href="https://www.instagram.com/${SALON.instagram}" ${ext}>${li('insta')}<span><b>Follow us on Instagram</b><small>@${SALON.instagram} · new looks and offers</small></span><em>›</em></a></section>`;

function home() {
  const first = firstName(), mine = Object.keys(KINDS).find(kind => specialNear(kind, nowIST().date)?.away === 0);
  view.innerHTML = `${festStrip()}${banner()}<header class="hero">
    <h1 class="logo">We Care Salon</h1><p class="tag">&amp; Cosmetology Centre</p>
    <a class="loc" href="${SALON.mapUrl}" ${ext}>${li('pin')}<span><b>Sec H, LDA Colony, Ashiyana, Lucknow</b><small>${t12(SALON.open)} – ${t12(SALON.close)} · Har din</small></span></a>
    <a class="grate" href="#reviews"><b>★ ${GOOGLE.rating}</b> Google · ${GOOGLE.count} reviews ›</a>
    <p class="greet">${mine ? `Happy ${KINDS[mine].name}${first ? ' ' + esc(first) : ''}!` : `Namaste${first ? ' ' + esc(first) : ''}, aaj kya karwana hai?`}</p>
    <label class="search">${icon('search')}<input id="q" type="search" placeholder="Search facial, wax, makeup…" value="${esc(query)}" aria-label="Search services"></label>
  </header><div id="body">${query ? results() : homeBody()}</div>`;
}
/* ---------- Category, bridal, combos, offers ---------- */
function category(id) {
  const c = CATS.find(x => x.id === id);
  if (!c) return home();
  const all = Object.values(ITEMS).filter(i => i.cat === c.name);
  view.innerHTML = tabHead(c.name, 'cat-' + c.id) + `<img class="cover" src="img/${c.img}.jpg" alt=""><section class="cathead"><h2>${esc(c.name)}</h2><span>${all.length} services · from ${inr(lowest(c.name))}</span></section>` + (c.name === 'Threading' ? passCard(false) : '') + c.tables.map(t => `<section>${t.title ? `<h2>${esc(t.title)}</h2>` : ''}${t.rows.map(([name], r) => t.cols
    ? `<div class="card multi"><div class="mhead"><div class="info"><b>${esc(name)}</b><small>from ${inr(Math.min(...t.ids[r].map(v => ITEMS[v].price)))}</small>${more(ITEMS[t.ids[r][0]])}</div>${thumb(ITEMS[t.ids[r][0]])}</div><div class="vars">${t.cols.map((v, i) => `<div><span>${esc(v)}</span><em>${inr(ITEMS[t.ids[r][i]].price)}</em>${ctl(t.ids[r][i])}</div>`).join('')}</div></div>`
    : row(ITEMS[t.ids[r][0]])).join('')}</section>`).join('') + (c.note ? `<section><p class="note">${esc(c.note)}</p></section>` : '');
}
// the festival's own page: services already on the rate list; it goes away when the festival is over
function festiveView() {
  const f = festNow();
  if (!f?.sets.length) return home();
  view.innerHTML = bar(f.name, '#home') + `<section><div class="card fhero">${festArt(f)}<h2>${esc(f.name)} ki taiyari</h2><p>Salon har din khula hai. Apna time pehle se le lein.</p></div></section>` +
    f.sets.map(id => { const [title, picks] = FEST_SETS[id]; return `<section><h2>${title}</h2>${picks.map(planItem).filter(Boolean).map(i => row(i, true)).join('')}</section>`; }).join('') +
    `<section><a class="btn" href="${wa(SALON.whatsapp, `Hello We Care Salon, ${f.name} ke liye taiyar hona hai. Kab ka time khali hai?`)}" ${ext}>${esc(f.name)} ka time puchein</a></section>`;
}
function bridal() {
  view.innerHTML = tabHead('Bridal Packages', 'bridal') + `<section class="list">${brideTile()}${BRIDALS.map((p, n) => packCard(p, ['g3','g2','g5'][n])).join('')}<a class="btn line" href="#cat-makeup">Bridal, engagement and party makeup rates</a></section>`;
}
function combos() {
  view.innerHTML = tabHead('Combo Offers', 'combos') + `<section>${packTile()}</section><section class="list">${COMBOPACKS.map(p => packCard(p)).join('')}</section>`;
}
function offersView() {
  const threading = Object.values(ITEMS).filter(i => i.cat === 'Threading' && /^(Combo|1 Year)/.test(i.label));
  view.innerHTML = bar('Offers', '#home') + (REFER.on ? `<section>${referTile()}</section>` : '') + passCard() +
    (offers.length ? `<section><h2>Latest offers</h2>${offers.map(o => `<article class="card"><div class="top"><h3>${esc(o.title)}</h3><span class="price">${o.price ? (/^\d+$/.test(o.price) ? inr(o.price) : esc(o.price)) : ''}</span></div><p>${esc(o.details)}</p>${o.till ? `<small>Valid till ${esc(niceDate(o.till))}</small>` : ''}<a class="btn line" href="${wa(SALON.whatsapp, 'Hello, I want to book the offer: ' + o.title)}" ${ext}>Book on WhatsApp</a></article>`).join('')}</section>` : '') +
    `<section>${packTile()}</section>
    <section class="list"><h2>Combo offers</h2>${COMBOPACKS.map(p => packCard(p)).join('')}</section>
    <section><h2>Threading offers</h2>${threading.map(i => row(i)).join('')}</section>
    <section class="list"><h2>Bridal packages</h2>${BRIDALS.map(p => packCard(p)).join('')}</section>`;
}

/* ---------- Saal bhar free threading pass ---------- */
const passItem = () => PASS.on ? ITEMS[PASS.item] : null;
const passEnd = date => { const x = new Date(date + 'T00:00:00Z'); x.setUTCMonth(x.getUTCMonth() + PASS.months); return x.toISOString().slice(0, 10); };
const hiDate = d => new Date(d + 'T00:00:00Z').toLocaleDateString('hi-IN', {timeZone:'UTC', day:'numeric', month:'long', year:'numeric'});
// a pass bought through this phone that is still running
const myPass = () => bookings.find(b => b.pass === 'new' && b.status !== 'Cancelled' && passEnd(b.date) >= nowIST().date);
const passGift = () => passItem() && PASS.gift && nowIST().date <= PASS.gift.until ? PASS.gift : null;
const GIFT_HI = 'हर्बल डीप क्लीन्ज़िंग टैन रिमूवल फेस पैक, स्क्रब के साथ';
const giftLine = () => passGift() ? `<span class="giftline">31 दिसंबर तक बुक करें: ${inr(passGift().worth)} का हर्बल टैन रिमूवल फेस पैक + स्क्रब फ्री</span>` : '';
const passGiftCard = () => passGift() ? `<div class="card passgift" lang="hi">${li('gift')}<div><b>साथ में ${inr(passGift().worth)} का तोहफ़ा बिल्कुल फ्री</b><p>${GIFT_HI}। सभी स्किन टाइप के लिए, चेहरे की गहरी सफ़ाई।</p><small>सिर्फ़ नए पास की बुकिंग 31 दिसंबर 2026 तक करने पर। पैक सैलून पर ही लगेगा।</small></div></div>` : '';
const passCard = (photo = true) => passItem() ? `<section><a class="passcard" href="#pass" lang="hi"><span class="ptxt"><small>ख़ास ऑफ़र</small><b>पूरे साल थ्रेडिंग फ्री!</b><span>सिर्फ़ ${inr(passItem().price)} एक बार, फिर जितनी बार चाहें</span>${giftLine()}<em>अभी बुक करें ›</em></span>${photo ? '<img src="img/threading.jpg" alt="थ्रेडिंग">' : ''}</a></section>` : '';
function passView() {
  const item = passItem();
  if (!item) return home();
  const mine = myPass(), price = inr(item.price);
  view.innerHTML = bar('थ्रेडिंग ऑफ़र', '#home') + `<div lang="hi">
    <div class="passhead"><img src="img/threading.jpg" alt="थ्रेडिंग करवाते हुए"><div><h2>पूरे साल थ्रेडिंग फ्री!</h2><p>सिर्फ़ एक बार ${price}</p></div></div>
    ${passGift() ? `<section>${passGiftCard()}</section>` : ''}
    <section><div class="card"><p>बार-बार पैसे देने की झंझट खत्म! बस <b>एक बार ${price}</b> दीजिए और <b>पूरे एक साल</b> तक थ्रेडिंग मुफ़्त करवाइए। महीने में चाहे जितनी बार आइए, थ्रेडिंग का कोई दूसरा चार्ज नहीं।</p></div></section>
    <section><h2>क्या-क्या शामिल है</h2><ul class="ticks">${PASS.includes.map(x => `<li>${x}</li>`).join('')}</ul></section>
    <section><h2>ऑफ़र कैसे लें</h2><ol class="howpass"><li>नीचे बटन दबाकर अपना पहला स्लॉट बुक करें।</li><li>शुरू में बस एक बार ${price} का पेमेंट करें, सैलून पर${upiOn() ? ' या UPI QR से' : ''}।</li><li>फिर साल भर हर बार सिर्फ़ स्लॉट बुक करें और आ जाइए।</li></ol></section>
    <section>${mine ? `<p class="note">आपका पास: <b>${esc(mine.id)}</b> · ${hiDate(passEnd(mine.date))} तक${mine.status === 'New' ? ' (सैलून की पुष्टि बाकी)' : ''}</p><a class="btn" href="#pass-visit">फ्री थ्रेडिंग स्लॉट बुक करें</a><a class="btn line" href="#pass-new">किसी और के लिए नया पास लें</a>`
      : `<a class="btn pulse" href="#pass-new">${price} में पास लें · स्लॉट बुक करें</a><a class="btn line" href="#pass-visit">पास पहले से है? फ्री स्लॉट बुक करें</a>`}
    <p class="note">पास 1 साल (12 महीने) के लिए है। पेमेंट मिलने पर पास चालू होता है और हर स्लॉट की पुष्टि सैलून करता है।</p></section></div>`;
}

/* ---------- Service details and menu: a sheet from the bottom ---------- */
function openSheet(html, label) {
  const already = Boolean($('#sheet'));
  $('#sheet')?.remove();
  const s = document.createElement('div');
  s.id = 'sheet';
  s.innerHTML = `<button type="button" class="scrim" data-shut aria-label="Close" tabindex="-1"></button><div class="panel" role="dialog" aria-modal="true" aria-label="${esc(label)}"><button type="button" class="shx" data-shut aria-label="Close">${icon('close')}</button><div class="shscroll">${html}</div><div class="shfoot"></div></div>`;
  document.body.appendChild(s);
  sheetFoot();
  if (!already) history.pushState({seen:true, sheet:true}, '');   // the phone's Back button closes it
  s.querySelector('.shx').focus({preventScroll:true});
}
function closeSheet() {
  if (!$('#sheet')) return;
  $('#sheet').remove();
  if (history.state?.sheet) history.back();
}
function leaveSheet(hash) {
  $('#sheet')?.remove();
  if (!history.state?.sheet) { location.hash = hash; return; }
  addEventListener('popstate', () => { if (location.hash === hash) render(); else location.hash = hash; }, {once:true});
  history.back();
}
addEventListener('popstate', () => $('#sheet')?.remove());
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
function sheetFoot() {
  const foot = $('#sheet .shfoot');
  if (!foot) return;
  const n = count();
  foot.innerHTML = n ? `<span><b>${inr(bill().pay)}</b><small>${n} service${n === 1 ? '' : 's'}</small></span><a class="btn" href="#cart">View cart →</a>` : '';
}
function infoSheet(id) {
  const i = ITEMS[id];
  if (!i) return;
  const c = CATS.find(x => x.name === i.cat);
  const t = c?.tables.find(t => t.ids.some(r => r.includes(id)));
  const line = t?.ids.findIndex(r => r.includes(id));
  const options = t?.cols ? t.ids[line] : null;   // wax type, D-Tan brand, mani or pedi
  const title = options ? t.rows[line][0] : i.label;
  const pack = [...BRIDALS, ...COMBOPACKS].find(p => p.id === id);
  const price = x => `<span class="price">${x.was ? `<s>${inr(x.was)}</s>` : ''}${x.from ? 'from ' : ''}${inr(x.price)}</span>`;
  const head = `<small class="shcat">${esc(i.cat)}${i.title ? ' · ' + esc(i.title) : ''}</small><h2>${esc(title)}</h2>`;
  const buy = options ? `<div class="choices">${options.map((v, n) => `<div><span>${esc(t.cols[n])}</span>${price(ITEMS[v])}${ctl(v)}</div>`).join('')}</div>`
    : `<div class="shprice"><div>${price(i)}${save(i) ? `<span class="savetag">Save ${inr(save(i))}</span>` : ''}</div>${ctl(id)}</div>`;
  const tr = treatmentOf(i);
  if (tr) return openSheet(treatmentPage(tr), tr.name);
  if (facialOf(i)) {   // facials get the long page (facials.js)
    const time = FACIAL_TIME[i.row] || facialOf(i).time;
    return openSheet(facialPage(i, head + buy.replace('</div>', `${time ? `<small class="mins">• ${esc(time)}</small>` : ''}</div>`)), title);
  }
  const trust = `<div class="trust">${[['calendar', 'Send your time, the salon confirms the slot'], ...(PASS.on && id === PASS.item
      ? [['wallet', `Pay ${inr(i.price)} once, free threading for ${PASS.months} months`], ['home', 'This offer is at the salon']]
      : [['wallet', 'Pay after the service, by cash or UPI'], SALON.homeService && ['home', 'For home service, the salon will confirm']])].filter(Boolean).map(([k, x]) => `<div>${li(k)}<span><b>${x}</b></span></div>`).join('')}</div>`;
  const care = !pack && !(PASS.on && id === PASS.item) && carePage(i, options ? t.rows[line][0] : i.row, buy + (c?.note ? `<p class="note">${esc(c.note)}</p>` : ''), trust);   // care.js
  if (care) return openSheet(care.html, care.title);
  openSheet(`<img class="shimg" src="${photoFor(i)}" alt="">
    <div class="shbody">${head}${buy}
    ${ABOUT[i.cat] ? `<p>${esc(ABOUT[i.cat])}</p>` : ''}
    ${pack ? `<h3>Included in this package</h3><ul class="ticks">${pack.includes.split(', ').map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${c?.note ? `<p class="note">${esc(c.note)}</p>` : ''}
    ${trust}</div>`, title);
}
function menuSheet() {
  const here = route().replace('cat-', '');
  openSheet(`<div class="shbody"><h2>Menu</h2><div class="cats">${TABS.map(t => `<a href="#${t.hash}" class="${t.hash.replace('cat-', '') === here ? 'on' : ''}"><span class="pic"><img src="img/${t.img}.jpg" alt="" loading="lazy"></span>${esc(t.label)}</a>`).join('')}</div>
    <a class="btn line" href="#mypack">Apna Package banayein</a><a class="btn line" href="#offers">Offers aur threading pass</a></div>`, 'Menu');
}
function findService() {
  const go = () => { const q = $('#q'); if (q) { q.focus(); q.scrollIntoView({block:'center'}); } };
  if (route() === 'home') return go();
  addEventListener('hashchange', () => setTimeout(go, 60), {once:true});
  location.hash = 'home';
}
function useLocation(btn) {
  const say = text => { const x = btn.querySelector('span'); if (x) x.textContent = text; };
  if (draft.loc) { draft.loc = ''; return say('Meri current location jodein'); }
  if (!navigator.geolocation) return say('Is phone se location nahi mil sakti. Address likh dein.');
  say('Location dhoondh rahe hain…');
  navigator.geolocation.getCurrentPosition(
    p => { draft.loc = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; say('Location jud gayi ✓ (hatane ke liye dabayein)'); },
    () => say('Location nahi mili. Address likh dein.'),
    {enableHighAccuracy:true, timeout:12000, maximumAge:60000});
}

/* ---------- Cart and booking ---------- */
const ADDONS = [['Threading','Eyebrows'], ['Threading','Upper Lip'], ['Bleach','Face Bleach'], ['Hair Cut & Spa','Hair Cut with Wash'], ['Clean-up','Regular'], ['Manicure & Pedicure','Regular (Mani)'], ['Body Waxing','Under Arm (Honey)'], ['Facials & Masks','Sheet Mask']];
function cartView() {
  const L = lines();
  if (!L.length) { view.innerHTML = bar('Your Cart', '#home') + '<div class="empty">' + '<p>Your cart is empty.</p><a class="btn" href="#home">Browse services</a></div>'; return; }
  const B = bill(), free = B.spin.off ? spinPrize()?.item : '';
  const plus = L.some(i => i.from && !(i.id === free && B.spin.off >= i.price * i.qty)) ? '+' : '';
  const short = OFFER.off > 0 && B.services < OFFER.min ? OFFER.min - B.services : 0;
  const line = (label, value, cls = '') => `<div class="pline ${cls}"><span>${label}</span><span>${value}</span></div>`;
  const extra = ADDONS.map(([c, l]) => findItem(c, l)).filter(i => i && !cart[i.id]).slice(0, 6);
  view.innerHTML = bar('Your Cart', '#home') + `<section>${L.map(i => row(i, true, false)).join('')}${L.length > 1 ? '<button type="button" class="btn line" data-packcart>Is list ko Apna Package banayein</button>' : ''}</section>
    ${extra.length ? `<section><h2>Saath mein add karein</h2><div class="hscroll addons">${extra.map(popCard).join('')}</div></section>` : ''}
    ${short ? `<section><div class="nudge">${li('gift')}<div><b>${inr(short)} aur add karein, ${inr(OFFER.off)} bachayein</b><div class="meter"><i style="width:${Math.round(B.services / OFFER.min * 100)}%"></i></div></div></div></section>` : ''}
    ${SALON.homeService ? `<section><h2>Where?</h2><div class="seg">${['Salon','Home'].map(m => `<button type="button" data-mode="${m}" class="${draft.mode === m ? 'on' : ''}">At ${m}</button>`).join('')}</div>${draft.mode === 'Home' ? '<p class="note">The salon will confirm whether your area is covered and any travel charge.</p>' : ''}</section>` : ''}
    <section><div class="card bill"><h3>Price details</h3>
      ${line(B.saved ? 'Regular price' : 'Service total', inr(B.regular) + plus)}
      ${B.packSave ? line('Package / combo saving', '−' + inr(B.packSave), 'good') : ''}
      ${B.offer ? line('App booking offer', '−' + inr(B.offer), 'good') : ''}
      ${B.spin.off ? line('Lucky spin offer', '−' + inr(B.spin.off), 'good') : ''}
      ${B.spin.gift ? line(esc(B.spin.label), 'FREE', 'good') : ''}
      ${B.spin.hint ? `<div class="spinhint"><span>${esc(B.spin.label)}: ${esc(B.spin.hint)}</span>${ctl(B.spin.add)}</div>` : ''}
      ${line('To pay', inr(B.pay) + plus, 'pay')}
      ${B.saved ? `<div class="saved"><span>Aap <b>${inr(B.saved)}</b> bacha rahe hain!</span></div>` : ''}
      <small>Pay after your service, by cash or UPI.</small></div><a class="btn" href="#book">Choose your time</a>${upiOn() ? '<a class="btn line" href="#pay">UPI QR se payment</a>' : ''}</section>`;
}
function picks() {
  const today = nowIST().date;
  if (!openSlots(draft.date).some(s => s.t === draft.time && !s.off)) draft.time = '';
  const days = Array.from({length:14}, (_, n) => addDays(today, n));
  const far = !days.includes(draft.date);   // picked from the calendar below
  if (far) days.push(draft.date);
  $('#dates').innerHTML = days.map(d => `<button type="button" data-date="${d}" class="${d === draft.date ? 'on' : ''}"><small>${d === today ? 'Today' : fmt(d, {weekday:'short'})}</small><b>${fmt(d, {day:'numeric'})}</b><small>${fmt(d, {month:'short'})}</small></button>`).join('');
  if (far) $('#dates').scrollLeft = $('#dates').scrollWidth;
  $('#bdate').value = draft.date;
  $('#times').innerHTML = (dayClosed(draft.date) ? '<p class="note shut">Is din booking band hai. Koi aur din chunein.</p>' : '') + openSlots(draft.date).map(s => `<button type="button" data-time="${s.t}" ${s.off ? 'disabled' : ''} class="${s.t === draft.time ? 'on' : ''}">${t12(s.t)}</button>`).join('');
}
function bookView(kind = '') {   // '' = cart, 'new' = buy the pass, 'visit' = free visit on a pass
  const pass = kind ? passItem() : null, mode = kind ? 'Salon' : draft.mode;
  if (kind && !pass) return home();
  if (!kind && !count()) { location.replace('#cart'); return; }
  const today = nowIST().date;
  if (!draft.date || draft.date < today) draft.date = firstOpenDay(today);
  if (SALON.apiUrl) api().then(r => { if (!r.ok) return; setOffers(r.offers); if ($('#times')) picks(); }).catch(() => {});   // a day may have been closed since the app opened
  const step = (n, label, cls) => `<span class="${cls}"><b>${cls === 'ok' ? '✓' : n}</b>${label}</span>`;
  view.innerHTML = (kind ? bar(kind === 'new' ? 'थ्रेडिंग पास' : 'फ्री थ्रेडिंग स्लॉट', '#pass') : bar('Book Appointment', '#cart')) + `
    <div class="steps">${step(1, kind ? 'Pass' : 'Services', 'ok')}<i></i>${step(2, 'Time', 'on')}<i></i>${step(3, 'Slot confirm', '')}</div>
    ${kind ? `<section><div class="card passsum" lang="hi"><b>${kind === 'new' ? 'पूरे साल थ्रेडिंग पास' : 'पास वाली थ्रेडिंग'}</b><span>${kind === 'new' ? inr(pass.price) + ' · एक बार' : 'फ्री · ₹0'}</span><small>${PASS.includes.join(' · ')}</small></div>${kind === 'new' ? passGiftCard() : ''}</section>` : ''}
    <section><h2>${kind ? 'दिन चुनें' : 'Preferred date'}</h2><div class="dates" id="dates"></div><label class="moredate"><span>${li('calendar')}${kind ? 'आगे की कोई भी तारीख़' : 'Aage ki koi bhi date'}</span><input type="date" id="bdate" min="${today}" max="${addDays(today, 365)}"></label></section>
    <section><h2>${kind ? 'समय चुनें' : 'Preferred time'}</h2><div class="times" id="times"></div><p class="hint">${li('calendar')}<span>${kind ? 'सैलून खाली स्लॉट देखकर समय पक्का करेगा।' : 'Yeh aapka pasand ka time hai. Salon khali slot dekh kar time pakka karega.'}</span></p></section>
    <form id="bf" class="card" data-kind="${kind}" novalidate>
      ${field('name', kind ? 'आपका नाम' : 'Your name', profile.name, 'autocomplete="name"')}
      ${field('phone', kind ? 'मोबाइल नंबर' : 'Mobile number', profile.phone, 'type="tel" inputmode="numeric" maxlength="16" autocomplete="tel-national"')}
      ${mode === 'Home' ? field('address', 'Home address', profile.address, 'autocomplete="street-address" maxlength="140"') + `<button type="button" class="locbtn" data-loc>${li('pin')}<span>${draft.loc ? 'Location jud gayi ✓ (hatane ke liye dabayein)' : 'Meri current location jodein'}</span></button>` : ''}
      ${field('note', kind ? 'कोई बात लिखनी हो तो' : 'Note (optional)', draft.note, 'maxlength="200"')}
      <p class="note">${kind ? 'आपकी जानकारी सिर्फ़ आपकी बुकिंग के लिए है। प्लान बदले तो कम से कम 2 घंटे पहले कैंसल करें।' : 'Your details are used only for your booking. If your plan changes, please cancel at least 2 hours before.'}</p>
      <p class="err" id="err" hidden></p>
      <button class="btn" type="submit" id="go">${kind === 'new' ? `स्लॉट बुक करें · ${inr(pass.price)}` : kind === 'visit' ? 'फ्री स्लॉट बुक करें' : `Send booking request · ${inr(bill().pay)}`}</button>
    </form>`;
  picks();
}
async function submitBooking(form) {
  const v = n => (form.elements[n]?.value || '').trim();
  const name = v('name'), phone = v('phone').replace(/\D/g, '').slice(-10), address = v('address');
  const fail = m => { const e = $('#err'); e.textContent = m; e.hidden = false; };
  const need = (field, m) => { form.elements[field].focus(); fail(m); };
  const kind = form.dataset.kind || '', pass = kind ? passItem() : null, mine = kind === 'visit' ? myPass() : null, mode = kind ? 'Salon' : draft.mode;
  if (mine && draft.date > passEnd(mine.date)) return fail(`आपका पास ${hiDate(passEnd(mine.date))} तक है। उससे पहले की तारीख़ चुनें।`);
  if (!draft.time || openSlots(draft.date).find(s => s.t === draft.time)?.off !== false) { $('#times').scrollIntoView({block:'center', behavior:'smooth'}); return fail('Please choose a time slot.'); }
  if (!name) return need('name', 'Please enter your name.');
  if (!/^[6-9]\d{9}$/.test(phone)) return need('phone', 'Please enter a valid 10-digit mobile number.');
  if (mode === 'Home' && !address) return need('address', 'Please enter your home address.');
  profile = {name, phone, address:address || profile.address};
  store.set('profile', profile);
  const B = bill();
  const b = {
    id:'WC' + Date.now().toString(36).slice(-6).toUpperCase(), token:'', synced:false, sent:false, status:'New',
    name, phone, mode:draft.mode, address:draft.mode === 'Home' ? address + (draft.loc ? ' · Map: ' + draft.loc : '') : '', date:draft.date, time:draft.time,
    services:[...packNotes(), ...lines().map(i => `${i.cat}: ${i.label} x${i.qty} = ${inr(i.price * i.qty)}${i.from ? '+' : ''}`), ...(B.offer ? [`App booking offer: -${inr(B.offer)}`] : []), ...(B.spin.off || B.spin.gift ? [`Lucky spin ${savedSpin().code}: ${B.spin.label}${B.spin.off ? ` (-${inr(B.spin.off)})` : ''}`] : [])].join('\n'),
    coupon:B.spin.off || B.spin.gift ? savedSpin().code : '',
    total:B.pay, saved:B.saved, note:v('note'), items:{...cart}
  };
  if (kind) Object.assign(b, {mode:'Salon', address:'', pass:kind, coupon:'', saved:0, items:{}, total:kind === 'new' ? pass.price : 0,
    services:kind === 'new' ? `NEW Threading Pass: 1 saal free threading (Eyebrows, Forehead, Upper Lip, Full Face) - ek baar ${inr(pass.price)}${passGift() ? `\nFREE GIFT: Herbal deep cleansing tan removal face pack with scrub (${inr(passGift().worth)} wala), salon par` : ''}`
      : `Threading Pass visit (FREE): Eyebrows, Forehead, Upper Lip, Full Face - ${mine ? 'Pass ID ' + mine.id : 'pass pehle se hai, mobile number se check karein'}`});
  const ref = referralFor(b);
  if (ref) { b.ref = ref; b.services += `\nReferral: ${refLabel(ref)} ke kehne par`; }
  for (const s of specialsFor(b)) { b[s.field] = s.year; b.services += '\n' + specialNote(s.kind); }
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
  if (b.coupon) store.set('spin', {...savedSpin(), used:true});
  if (!kind) { cart = {}; store.set('cart', cart); }
  draft = {mode:draft.mode, date:'', time:'', note:''};
  location.replace('#done');
  setTimeout(() => {
    FX.ribbon(b.synced ? 'REQUEST SENT' : 'ALMOST DONE', b.synced ? 'Salon aapka slot pakka karega' : 'Send it on WhatsApp');
    FX.confetti();
    window.festCelebrate?.();
    window.mini?.react('booked');
    play('booked');
    try { navigator.vibrate?.([150, 80, 150, 80, 300]); } catch { /* not supported */ }
  }, 200);
}
const bookingText = b => ['🔔 *NAYI BOOKING*', 'Hello We Care Salon, I would like to book an appointment.', `Booking ID: ${b.id}`, `Name: ${b.name}`, `Mobile: ${b.phone}`, `Preferred time: ${when(b)}`,
  b.mode === 'Home' ? `At home: ${b.address}` : 'At the salon', b.services, b.pass === 'visit' ? 'Total: FREE (threading pass)' : `Total: ${inr(b.total)}`, b.saved && `You save: ${inr(b.saved)}`, b.note && `Note: ${b.note}`, 'Please confirm my slot.'].filter(Boolean).join('\n');
function calendarLink(b) {
  const stamp = m => b.date.replace(/-/g, '') + 'T' + hhmm(m).replace(':', '') + '00';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('We Care Salon appointment') +
    `&dates=${stamp(toMin(b.time))}/${stamp(toMin(b.time) + 60)}&ctz=Asia/Kolkata&location=` + encodeURIComponent(SALON.address);
}
const badge = (status, label) => `<span class="badge ${String(status).toLowerCase()}">${esc(label || status)}</span>`;
const customerBadge = b => ['New','Confirmed'].includes(b.status) && b.date < nowIST().date ? badge('Past')
  : badge(b.status, b.status === 'New' ? (b.synced ? 'Slot pending' : b.sent === false ? 'Bheji nahi' : 'Via WhatsApp') : b.status === 'Confirmed' ? 'Slot confirmed' : b.status);
const bookingCard = (b, actions = '') => `<article class="card"><div class="top"><b>${esc(when(b))}</b>${customerBadge(b)}</div><small>${b.status === 'New' ? 'Preferred time · ' : ''}${esc(b.id)} · ${b.mode === 'Home' ? 'At home' : 'At salon'}</small><p class="pre">${esc(b.services)}</p><div class="top"><span>Total</span><b>${b.pass === 'visit' ? 'FREE' : inr(b.total)}</b></div>${b.saved ? `<p class="yousaved">You saved ${inr(b.saved)} 🎉</p>` : ''}${actions}</article>`;
function done() {
  const b = bookings[0];
  if (!b) return home();
  const other = SALON.phones.find(p => '91' + p !== SALON.whatsapp);
  view.innerHTML = `<div class="done"><div class="tickrow"><div class="tick">✓</div></div><h1>${b.synced ? 'Request sent!' : 'One last step'}</h1><p>${b.synced ? 'Now send the details to the salon on WhatsApp.' : 'Send your request on WhatsApp so that the salon receives it.'}</p><p class="note">Neeche wala button dabayein, phir WhatsApp mein <b>Send</b> karein.</p></div>
    <section><a class="btn pulse" data-sent="${esc(b.id)}" href="${wa(SALON.whatsapp, bookingText(b))}" ${ext}>${b.synced ? 'Send details on WhatsApp' : 'Send booking on WhatsApp'}</a>
    ${other ? `<a class="btn line" data-sent="${esc(b.id)}" href="${wa('91' + other, bookingText(b))}" ${ext}>Dusre number (${other}) par bhi bhejein</a>` : ''}
    <div class="quick two"><a href="tel:+${SALON.whatsapp}">${li('phone')}Call karke pakka karein</a><a href="${calendarLink(b)}" ${ext}>${li('calendar')}Reminder lagayein</a></div>
    ${careReminder(b)}
    ${upiOn() && b.total > 0 ? `<a class="btn line" href="#pay-${esc(b.id)}">${b.pass === 'new' ? `${inr(b.total)} UPI QR se pay karein` : 'UPI QR se payment (service ke baad)'}</a>` : ''}
    <ol class="timeline"><li class="ok">Request ${b.synced ? 'sent to the salon' : 'ready to send'}</li><li>Salon checks and confirms your free slot</li><li>Visit and enjoy your glow</li></ol>
    ${bookingCard(b)}<a class="btn line" href="#bookings">My bookings</a></section><section>${referTile()}</section>`;
}
const isLive = b => ['New','Confirmed'].includes(b.status) && b.date >= nowIST().date;
function bookingActions(b) {
  const link = (href, label, cls = '') => `<a class="${cls}" href="${href}" ${ext}>${label}</a>`;
  const again = `<button type="button" data-again="${esc(b.id)}">Book again</button>`;
  const pay = payable(b) ? `<a class="${payDue(b) ? 'go' : ''}" href="#pay-${esc(b.id)}">UPI se pay karein</a>` : '';
  if (!isLive(b)) {
    if (b.status === 'Cancelled') return again;
    return pay + again + '<a href="#reviews">Review dein ⭐</a>' + (SALON.reviewUrl ? link(esc(SALON.reviewUrl), 'Rate us on Google') : '');
  }
  const cancel = b.synced
    ? `<button type="button" data-cancel="${esc(b.id)}">Cancel</button>`
    : `<a data-cancel="${esc(b.id)}" href="${wa(SALON.whatsapp, `❌ *BOOKING CANCEL*\nHello, please cancel my booking ${b.id} on ${when(b)}.`)}" ${ext}>Cancel on WhatsApp</a>`;
  // if the client never pressed Send, the salon has not received the request yet
  return (b.synced ? '' : `<a class="${b.sent ? '' : 'go'}" data-sent="${esc(b.id)}" href="${wa(SALON.whatsapp, bookingText(b))}" ${ext}>Send to salon</a>`)
    + pay
    + link(calendarLink(b), 'Add reminder')
    + link(wa(SALON.whatsapp, `🕒 *TIME BADALNA HAI*\nHello, I want to change the time of my booking ${b.id} (${when(b)}).`), 'Change time')
    + cancel + again;
}
function myBookings() {
  const upcoming = bookings.filter(isLive).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
  const past = bookings.filter(b => !isLive(b));
  const group = (title, list) => list.length ? `<section><h2>${title}</h2>${list.map(b => bookingCard(b, `<div class="acts">${bookingActions(b)}</div>`)).join('')}</section>` : '';
  view.innerHTML = bar('My Bookings', '#home') + (bookings.length ? group('Upcoming', upcoming) + group('Past & cancelled', past)
    : '<div class="empty">' + '<p>No bookings yet.</p><a class="btn" href="#home">Book a service</a></div>');
}
// asks the sheet whether the salon has confirmed the slot (and for which time)
async function refreshStatus() {
  const list = bookings.filter(b => b.synced).map(b => ({id:b.id, token:b.token}));
  if (!SALON.apiUrl || !list.length) return;
  try {
    const r = await api({action:'status', list});
    if (!r.ok) return;
    let changed = false, news = null;
    for (const b of bookings) {
      const status = r.statuses[b.id], slot = r.slots?.[b.id];
      if (!status) continue;
      if (slot?.date && status !== 'New' && (slot.date !== b.date || slot.time !== b.time)) { b.date = slot.date; b.time = slot.time; changed = true; }
      if (status !== b.status) { b.status = status; changed = true; if (status === 'Confirmed') news = b; if (status === 'Cancelled') giveSpinBack(b); }
    }
    if (!changed) return;
    store.set('bookings', bookings);
    if (route() === 'bookings') myBookings();
    const next = $('#next');
    if (next) next.outerHTML = nextVisit();
    if (news) { play('chime'); toast(`Slot confirmed: ${when(news)}`); }
  } catch { /* offline */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshStatus(); });
// a second tap before something that cannot be taken back
function confirmTap(el, question = 'Pakka? Dobara dabayein') {
  if (el.dataset.sure) return true;
  el.dataset.sure = '1'; el.textContent = question;
  return false;
}
async function cancelBooking(button) {
  const b = bookings.find(x => x.id === button.dataset.cancel);
  if (!b) return;
  if (b.synced) {
    if (!confirmTap(button)) return;
    button.disabled = true;
    try {
      const r = await api({action:'cancel', id:b.id, token:b.token});
      if (!r.ok) return toast(r.error);
    } catch { button.disabled = false; return toast('Could not connect. Please call the salon.'); }
  }
  b.status = 'Cancelled';
  store.set('bookings', bookings);
  giveSpinBack(b);
  if (route() === 'bookings') myBookings();
}

/* ---------- Payment by UPI ---------- */
function payView(id) {
  if (!upiOn()) return home();
  const u = SALON.upi, b = bookings.find(x => x.id === id && x.total > 0 && x.status !== 'Cancelled');
  const more = b ? [/\+$/m.test(b.services) && 'Shuruaati rate hai, final amount salon batayega.', b.mode === 'Home' && 'Travel charge alag ho sakta hai.'].filter(Boolean).join(' ') : '';
  const sent = b ? `${inr(b.total)} ka UPI payment ho gaya hai (booking ${b.id}).` : 'UPI payment ho gaya hai.';
  const from = ['cart','done','account','offers','help','bookings'].includes(shown) ? '#' + shown : b ? '#bookings' : '#home';
  view.innerHTML = bar('UPI Payment', from) + `
    <section><div class="card paycard">
      ${b ? `<p class="payamt">${inr(b.total)}</p><p class="note">${esc(when(b))} · ${esc(b.id)}${more ? '<br>' + more : ''}</p>` : ''}
      <img src="${esc(u.qr)}" alt="UPI QR: ${esc(u.name)}" width="700" height="700">
      <h3>${esc(u.name)}</h3><p class="upiid">${esc(u.id)}</p>
      <button type="button" class="btn" data-copyupi>UPI ID copy karein</button>
      <a class="btn line" href="${esc(u.qr)}" download="WeCare-Salon-UPI-QR.png">QR phone mein save karein</a>
    </div></section>
    ${loyaltyPeek()}
    <section><div class="card doc"><h3>Apne phone se payment kaise karein</h3><ol>
      <li>Apna UPI app kholein (Google Pay, PhonePe, Paytm…).</li>
      <li>UPI ID paste karein, ya “Scan QR” mein gallery se save kiya hua QR chunein.</li>
      <li>Naam <b>${esc(u.name)}</b> dikhe, tabhi Pay dabayein.</li>
    </ol><p class="note">${b?.pass === 'new' ? 'Threading pass ka payment shuru mein ek baar hota hai.' : 'Payment service ke baad karein. Advance tabhi dein jab salon khud maange.'}</p></div></section>
    <section><a class="btn line" href="${wa(SALON.whatsapp, `Hello We Care Salon, ${sent} Screenshot saath mein bhej rahe hain.`)}" ${ext}>Payment screenshot WhatsApp par bhejein</a><p class="note" style="text-align:center">WhatsApp khulne par 📎 dabakar screenshot jodein.</p></section>`;
}
async function copyUpi() {
  let ok = false;
  try { await navigator.clipboard.writeText(SALON.upi.id); ok = true; }
  catch {   // some in-app browsers have no clipboard permission
    const t = document.createElement('textarea');
    t.value = SALON.upi.id; t.readOnly = true; t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t); t.select();
    try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
    t.remove();
  }
  toast(ok ? 'UPI ID copy ho gayi ✓' : 'Copy nahi hua. UPI ID ko der tak dabakar copy karein.');
}

/* ---------- We Care Helper (answers come from help.js) ---------- */
let chat = [];
const bubble = m => m.me ? `<div class="msg me">${esc(m.text)}</div>`
  : `<div class="msg bot">${esc(m.text)}</div>${m.ids?.length ? `<div class="msgcards">${m.ids.map(id => row(ITEMS[id], true, false)).join('')}</div>` : ''}${m.links?.length ? `<div class="msgacts">${m.links.map(l => `<a href="${esc(l.href)}" ${l.href.startsWith('https') ? ext : ''}>${esc(l.label)}</a>`).join('')}</div>` : ''}`;
const HELLO = {text:'Namaste! 🙏 Main Chiku hoon. Rate, timing, address, booking… kuch bhi puchein.'};
function drawChat(typing) {
  const box = $('#msgs');
  if (!box) return;
  box.innerHTML = [{text:withName(HELLO.text)}, ...chat].map(bubble).join('') + (typing ? '<div class="msg bot typing" aria-label="Typing"><i></i><i></i><i></i></div>' : '');
  miniThinks(typing);
  // the newest question goes to the top, so its answer reads from the start
  [...box.querySelectorAll('.msg.me')].pop()?.scrollIntoView({block:'start', behavior:'smooth'});
}
// on the chat page Chiku thinks while the answer comes, then says it
function miniThinks(thinking) {
  const m = $('.chatmini .mn');
  if (!m) return;
  m.dataset.act = thinking ? 'tilt' : '';
  m.dataset.face = thinking ? 'think' : 'smile';
  m.classList.toggle('talking', !thinking && chat.length > 0);
  if (!thinking) setTimeout(() => m.classList.remove('talking'), 1900);
}
function ask(question) {
  chat = [...chat, {me:true, text:question}].slice(-30);
  drawChat(true);
  setTimeout(() => { chat.push(helpReply(question)); drawChat(); play('bubble'); }, 500);
}
function helpView() {
  view.innerHTML = bar('Chiku · We Care Helper', '#home') + `<section class="chat"><div class="chatmini">${miniRig('smile', 'wave')}</div><p class="chatnote">Main Chiku hoon. Turant jawab, 24 ghante. Yeh automatic helper hai, salon ki rate list se.</p><div id="msgs"></div></section>
    <form id="hf" class="chatbar"><div class="chips">${HELP_CHIPS.map(c => `<button type="button" data-ask="${c}">${c}</button>`).join('')}</div>
    <div class="askrow"><input name="q" placeholder="Apna sawal likhein…" maxlength="200" autocomplete="off" aria-label="Your question" enterkeyhint="send"><button type="submit" aria-label="Send">${li('send')}</button></div></form>`;
  drawChat();
}

/* ---------- Account ---------- */
function account() {
  view.innerHTML = bar('Account', '#home') + `<form id="pf" class="card">
      ${field('name', 'Your name', profile.name, 'autocomplete="name"')}
      ${field('phone', 'Mobile number', profile.phone, 'type="tel" inputmode="numeric" maxlength="16"')}
      ${field('address', 'Address', profile.address, 'autocomplete="street-address"')}
      <button class="btn" type="submit">Save details</button></form>
    ${SPECIAL.on ? `<section><a class="reftile bday" href="#calendar"><i>${li('calendar')}</i><span><b>Mera Calendar</b><small>${special('birthday') ? `Birthday: ${dayName(special('birthday'))}` : 'Birthday, anniversary aur tyohaar'}</small></span><em>›</em></a></section>` : ''}
    ${spinCard()}
    ${pariCard()}
    <section><h2>Sound</h2><div class="card"><button type="button" class="btn line" data-sound="long">${soundLabel(true)}</button></div></section>
    <section><h2>Salon</h2>${visitCard()}</section>
    ${isInstalled() ? '' : `<section><h2>Install the app</h2><div class="card"><p>Android: open in Chrome, tap ⋮, then “Add to Home screen”.<br>iPhone: open in Safari, tap Share, then “Add to Home Screen”.</p><button type="button" class="btn line" data-install ${installEvent ? '' : 'hidden'}>Install now</button></div></section>`}
    ${REFER.on ? `<section>${referTile()}</section>` : ''}
    <section><h2>Share</h2><div class="card"><p>Saheliyon ko We Care app bhejein.</p><button type="button" class="btn line" data-share>Share the app</button></div></section>
    <p class="center"><a href="#privacy">Privacy &amp; booking rules</a></p>
    <p class="center"><a href="#admin">Owner login</a></p>`;
}

/* ---------- Privacy and booking rules ---------- */
function privacy() {
  const card = (title, points) => `<div class="card doc"><h3>${title}</h3><ul>${points.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  view.innerHTML = bar('Privacy & rules', '#account') + `<section>${card('Booking ke niyam', [
    'App mein aap apni pasand ka din aur time bhejte hain. Salon khali slot dekh kar time pakka karta hai.',
    'Payment service ke baad, cash ya UPI se. UPI ka paisa aapke UPI app se seedha salon ko jaata hai; yeh app paise nahi leta aur payment check nahi kar sakta.',
    'Plan badle to kam se kam 2 ghante pehle cancel karein.',
    'Home service mein area aur travel charge salon confirm karta hai.',
    '“From” ya “starting” wale rate shuruaati hain. Final rate salon batayega.'
  ])}${card('Aapki jaankari', [
    'App sirf naam, mobile number, booking ki details aur note leta hai. Home service ke liye address bhi.',
    'Aap “current location jodein” dabayein tabhi phone ki location li jaati hai. Woh sirf us booking ke saath salon ko jaati hai.',
    'Yeh aapke phone mein save hota hai. Salon ko WhatsApp se milta hai, jab aap Send dabate hain.',
    ...(SALON.apiUrl ? ['Booking salon ki private Google Sheet mein bhi save hoti hai.'] : []),
    'Review dene par naam, rating aur review salon ko jaata hai. App mein woh tabhi dikhta hai jab aap haan karein aur salon chune.',
    ...(WHEEL.on ? ['Lucky spin ek hi baar milta hai. Isliye uska record “data hatayein” ke baad bhi is phone mein rehta hai.'] : []),
    'Apna Package ke naam aur services sirf isi phone mein rehte hain. Booking mein package poora ho to uska naam salon ko jaata hai.',
    'Glow Challenge ki progress sirf isi phone mein rehti hai.',
    ...(LOYALTY.on ? ['Loyalty card ke stamp (date aur bill) sirf isi phone mein rehte hain.'] : []),
    'Dulhan Countdown ki date aur care reminder sirf isi phone mein rehte hain.',
    ...(SPECIAL.on ? [SALON.apiUrl ? 'Birthday aur anniversary ka sirf din aur mahina save hota hai. Save dabane par aapka naam, number aur date salon ki list (Google Sheet) mein jaati hai. List se hatwane ke liye salon se kahein.' : 'Birthday aur anniversary ka sirf din aur mahina save hota hai, isi phone mein. Us hafte ki booking ke saath, ya aap “Salon ko apni date bhejein” dabayein, tabhi salon ko jaata hai.'] : []),
    ...(REFER.on ? ['Dost bulaane wale link mein aapka pehla naam aur number ke aakhri 4 ank jaate hain.', 'Kisi ke link se aane par unka naam aapki booking ke saath salon ko jaata hai.'] : []),
    'App mein koi ads ya tracking nahi, aur aapki jaankari bechi nahi jaati.',
    'App GitHub Pages par chalta hai, jo security ke liye visitor ka IP address record kar sakta hai.',
    'WhatsApp, Instagram, Google Maps aur Calendar apni privacy policy par chalte hain.'
  ])}<div class="card doc"><h3>Apna data hatayein</h3><p>Is phone se naam, number, booking history, cart aur loyalty card ke stamp hat jayenge. Salon ko bheji hui booking isse cancel nahi hoti; salon ke record se hatwane ke liye call karein.</p>
  <button type="button" class="btn line" data-wipe>Is phone se data hatayein</button></div></section>`;
}
function wipeData(button) {
  if (!confirmTap(button)) return;
  try { Object.keys(localStorage).filter(k => k.startsWith('wc_') && k !== 'wc_spin').forEach(k => localStorage.removeItem(k)); } catch { /* private mode */ }
  signOut();
  cart = {}; bookings = []; profile = {name:'', phone:'', address:''}; chat = []; query = ''; packDraft = {id:'', name:'', picked:new Set()};
  draft = {mode:'Salon', date:'', time:'', note:''};
  location.hash = 'account';
  toast('Is phone se aapka data hata diya');
}

/* ---------- Booking alarm on the salon's own phone ---------- */
// rings like a delivery app while the app is open on that phone; needs the Google Sheet, which carries the bookings
const alarm = {on:false, seen:new Set(), list:[], timer:0, beat:0, stop:0, lock:null};
async function keepAwake() { try { alarm.lock = await navigator.wakeLock?.request('screen'); } catch { /* not supported */ } }
function setAlarm(on) {
  alarm.on = on; clearInterval(alarm.timer);
  if (on) {
    FX.ring();   // phones only allow sound after a tap: this tap switches it on
    alarm.seen = new Set((owner.data?.bookings || []).map(b => b.id));
    alarm.timer = setInterval(refreshOwner, 20000);
    keepAwake();
    try { if (window.Notification?.permission === 'default') Notification.requestPermission(); } catch { /* not supported */ }
  } else { alarm.lock?.release().catch(() => {}); alarm.lock = null; stopRinging(); }
}
function ringFor(list) {
  if (!alarm.on) return;
  const fresh = list.filter(b => b.status === 'New' && !alarm.seen.has(b.id));
  list.forEach(b => alarm.seen.add(b.id));
  if (fresh.length) startRinging(fresh);
}
function startRinging(fresh) {
  alarm.list = [...fresh, ...alarm.list];
  let box = $('#alarmbox');
  if (!box) { box = document.createElement('div'); box.id = 'alarmbox'; document.body.appendChild(box); }
  box.innerHTML = `<div class="card" role="alertdialog" aria-label="Nayi booking"><div class="bellbig">${li('bell')}</div><h2>Nayi booking!</h2>${alarm.list.map(b => `<p><b>${esc(b.name)}</b> · ${esc(b.phone)}<br>${esc(when(b))}<br><small>${esc(b.services)}</small></p>`).join('')}<button type="button" class="btn" data-alarmok>Dekh liya (ghanti band)</button></div>`;
  const beat = () => { FX.ring(); try { navigator.vibrate?.([500, 250, 500]); } catch { /* not supported */ } };
  clearInterval(alarm.beat); clearTimeout(alarm.stop);
  beat(); alarm.beat = setInterval(beat, 2200);
  alarm.stop = setTimeout(() => clearInterval(alarm.beat), 120000);
  // a phone notification too, if allowed
  if (window.Notification?.permission === 'granted') navigator.serviceWorker?.ready
    .then(r => r.showNotification('Nayi booking!', {body:`${fresh[0].name} · ${when(fresh[0])}`, tag:'wecare-booking', renotify:true, vibrate:[500, 250, 500]})).catch(() => {});
}
function stopRinging() { clearInterval(alarm.beat); clearTimeout(alarm.stop); alarm.list = []; $('#alarmbox')?.remove(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && alarm.on) keepAwake(); });

/* ---------- Owner panel ---------- */
const forgetPw = () => { try { localStorage.removeItem('wc_ownerpw'); } catch { /* private mode */ } };
function signOut(keep) {
  if (alarm.on) setAlarm(false);
  if (!keep) forgetPw();
  pw = ''; owner.data = null; owner.pick = null; owner.done = ''; owner.open = '';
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
    setOffers(r.offers);
    try { sessionStorage.setItem('wc_pw', pw); } catch { /* ignore */ }
    if (owner.remember) store.set('ownerpw', pw);
    else if (owner.remember === false) forgetPw();
  } catch (e) {
    signOut(e.message !== 'Wrong password');   // a weak network must not forget the password
    owner.error = e instanceof TypeError || e.name === 'TimeoutError' ? 'Could not connect. Check the internet and try again.' : e.message;
  }
  owner.loading = false;
  if (route() === 'admin') ownerView();
}
async function ownerAction(op, extra, message) {
  try {
    await ownerCall(op, extra);
    const r = await ownerCall('list');
    owner.data = r; setOffers(r.offers);
    ringFor(r.bookings);
    toast(message);
  } catch (e) { toast(e.message); return false; }
  if (route() === 'admin') ownerView();
  return true;
}
// new bookings appear on their own, with a sound, while the owner panel is open
async function refreshOwner() {
  const before = owner.data;
  if (!pw || !before || owner.polling || (!alarm.on && (route() !== 'admin' || document.hidden))) return;
  owner.polling = true;
  try {
    const r = await ownerCall('list');
    ringFor(r.bookings);
    if (owner.data !== before) return;   // already reloaded by a button meanwhile
    const known = new Set(before.bookings.map(b => b.id));
    const fresh = r.bookings.filter(b => b.status === 'New' && !known.has(b.id));
    const changed = JSON.stringify(r) !== JSON.stringify(before);
    owner.data = r; setOffers(r.offers);
    if (changed && route() === 'admin' && ['Bookings','Kamai','Clients','Reviews','Yaad karein'].includes(owner.tab) && document.activeElement?.tagName !== 'INPUT') ownerView();
    if (fresh.length && !alarm.on) { play('party'); toast(`New booking: ${fresh[0].name}`); try { navigator.vibrate?.(200); } catch { /* not supported */ } }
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
    <div class="acts">${['New','Confirmed'].includes(b.status) ? `<button type="button" class="${b.status === 'New' ? 'go' : ''}" data-pick="${esc(b.id)}">${b.status === 'New' ? 'Confirm slot' : 'Change slot'}</button>` + set('Completed', 'Done') + set('Cancelled', 'Cancel') : ''}
    <a href="${wa('91' + phone, ownerText(b))}" ${ext}>WhatsApp</a><a href="tel:+91${phone}">Call</a></div>${owner.pick?.id === b.id ? picker(b) : ''}</article>`;
}
// time buttons for the owner, showing how many clients already have each slot
function picker(b) {
  const {date, time} = owner.pick, taken = {};
  for (const x of owner.data.bookings) if (x.date === date && x.status === 'Confirmed' && x.id !== b.id) taken[x.time] = (taken[x.time] || 0) + 1;
  return `<div class="picker"><b>Khali slot chunein</b><input type="date" id="pdate" value="${date}" min="${nowIST().date}">
    <div class="times">${slots(date).map(s => `<button type="button" data-ptime="${s.t}" class="${s.t === time ? 'on' : ''} ${taken[s.t] ? 'busy' : ''}">${t12(s.t)}${taken[s.t] ? `<small>${taken[s.t]} booked</small>` : ''}</button>`).join('')}</div>
    <button type="button" class="btn" data-saveslot="${esc(b.id)}">${time ? 'Confirm ' + t12(time) : 'Time chunein'}</button></div>`;
}
// one line in a client's history: when, which services, how much
const visitRow = b => `<li><div class="top"><b>${esc(when(b))}</b>${badge(b.status)}</div><p class="pre">${esc(b.services)}</p>
  ${b.address ? `<p class="note">${esc(b.address)}</p>` : ''}${b.note ? `<p class="note">Note: ${esc(b.note)}</p>` : ''}
  <div class="top"><small>${b.mode === 'Home' ? 'At home' : 'At salon'} · ${esc(b.id)}</small><b>${inr(b.total)}</b></div></li>`;
function clientCards() {
  const map = {};
  for (const b of owner.data.bookings) {
    const phone = String(b.phone).replace(/\D/g, '');
    const c = map[phone] ||= {phone, name:b.name, list:[], visits:0, spent:0, last:''};
    c.name = b.name; c.list.push(b);
    if (b.status === 'Completed') { c.visits++; c.spent += Number(b.total || 0); if (b.date > c.last) c.last = b.date; }
  }
  const q = owner.q.toLowerCase();
  const list = Object.values(map).filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(q)).sort((a, b) => b.spent - a.spent);
  return list.map(c => {
    const open = owner.open === c.phone, n = c.list.length;
    const history = open ? `<ul class="history">${[...c.list].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).map(visitRow).join('')}</ul>` : '';
    const won = (owner.data.spins || []).find(x => x.phone === c.phone);
    return `<article class="card"><div class="top"><b>${esc(c.name)}</b><b>${inr(c.spent)}</b></div><small>${esc(c.phone)} · ${c.visits} visit${c.visits === 1 ? '' : 's'} · ${n} booking${n === 1 ? '' : 's'}${c.last ? ' · last ' + esc(niceDate(c.last)) : ''}</small>
${won ? `<small class="won">Lucky spin: ${esc(won.label)} · ${esc(won.code)}</small>` : ''}
    <div class="acts"><button type="button" class="go" data-history="${esc(c.phone)}" aria-expanded="${open}">${open ? 'History band karein ▴' : 'Poori history ▾'}</button><a href="${wa('91' + c.phone, `Hello ${c.name}, `)}" ${ext}>WhatsApp</a><a href="tel:+91${c.phone}">Call</a></div>${history}</article>`;
  }).join('') || '<p class="empty">No clients found.</p>';
}
// the owner's earnings, counted only from bookings marked "Done" (status Completed)
function earnReport(all) {
  const done = all.filter(b => b.status === 'Completed'), today = nowIST().date;
  const monthOf = back => { const x = new Date(today.slice(0, 7) + '-01T00:00:00Z'); x.setUTCMonth(x.getUTCMonth() - back); return x.toISOString().slice(0, 7); };
  const sum = list => list.reduce((s, b) => s + Number(b.total || 0), 0);
  const inMonth = m => done.filter(b => b.date.slice(0, 7) === m);
  const week = addDays(today, -6);
  const cards = [['Aaj', done.filter(b => b.date === today)], ['Pichhle 7 din', done.filter(b => b.date >= week && b.date <= today)],
    ['Is mahine', inMonth(monthOf(0))], ['Pichhle mahine', inMonth(monthOf(1))]];
  const months = Array.from({length:6}, (_, i) => { const m = monthOf(i), list = inMonth(m); return {m, total:sum(list), n:list.length}; });
  const top = Math.max(1, ...months.map(x => x.total));
  const monthName = m => new Date(m + '-01T00:00:00Z').toLocaleDateString('en-IN', {timeZone:'UTC', month:'short', year:'numeric'});
  // app bookings list each service as "Category: name x2 = ₹100"; visits typed by hand are free text and are not split
  const sold = {};
  for (const b of inMonth(monthOf(0))) for (const line of String(b.services).split('\n')) {
    const m = line.match(/^(.+?): (.+) x(\d+) = ₹([\d,]+)/);
    if (!m) continue;
    const s = sold[`${m[1]}: ${m[2]}`] ||= {n:0, money:0};
    s.n += Number(m[3]); s.money += Number(m[4].replace(/,/g, ''));
  }
  const best = Object.entries(sold).sort((a, b) => b[1].n - a[1].n || b[1].money - a[1].money).slice(0, 5);
  return `<div class="stats">${cards.map(([k, list]) => `<div><b>${inr(sum(list))}</b><span>${k}</span><small>${list.length} visit${list.length === 1 ? '' : 's'}</small></div>`).join('')}</div>
    <div class="card"><h3>Pichhle 6 mahine</h3>${months.map(x => `<div class="kmonth"><span>${monthName(x.m)}</span><i><u style="width:${Math.round(x.total / top * 100)}%"></u></i><b>${inr(x.total)}</b></div>`).join('')}</div>
    <div class="card"><h3>Is mahine sabse zyada</h3>${best.length ? `<ol class="kbest">${best.map(([name, s]) => `<li><span>${esc(name)}</span><b>${s.n} baar · ${inr(s.money)}</b></li>`).join('')}</ol>` : '<p class="note">Abhi koi service Done nahi hui.</p>'}</div>
    <p class="note">Sirf wahi booking gini jaati hai jis par <b>Done</b> dabaya gaya ho. Walk-in visit bhi ismein judti hai. Yeh app ke rate ka hisaab hai, asli payment alag ho sakta hai.</p>`;
}
function ownerView() {
  const head = bar('Owner Panel', '#account');
  if (!SALON.apiUrl) {
    view.innerHTML = head + `<section><div class="card"><h3>Booking par zor ki ghanti (abhi)</h3><p>Har booking salon ke WhatsApp par <b>NAYI BOOKING</b> likh kar aati hai. Salon ke phone mein WhatsApp → Settings → Notifications → Notification tone mein ek lambi ringtone chun lein. Dhyan rahe, wo har WhatsApp message par bajegi.</p></div><div class="card"><h3>Pehle Google Sheet jodni hogi</h3><p>Is panel mein bookings aur client ki details aapki apni free Google Sheet se aati hain. Sheet judne tak bookings aapke WhatsApp par aati rahengi.</p><a class="btn" href="sheet-setup.html">Sheet jodne ke steps</a></div><div class="card alarmcard"><b>${li('bell')}Booking alarm</b><p class="note">Sheet judne ke baad yahan alarm chalu hoga: nayi booking aate hi ghanti bajegi. Awaaz abhi sun sakti hain.</p><button type="button" class="btn line" data-alarmtest>Alarm ki awaaz sunein</button></div>${wishCard()}${previewCard()}</section>`;
    return;
  }
  if (!pw) {
    view.innerHTML = head + `<form id="lf" class="card">${field('password', 'Owner password', store.get('ownerpw', ''), 'type="password" autocomplete="current-password"')}<label class="check"><input type="checkbox" name="remember" checked> Is phone par yaad rakhein</label><button class="btn" type="submit">Log in</button>${owner.error ? `<p class="err">${esc(owner.error)}</p>` : ''}</form>`;
    return;
  }
  if (!owner.data) { view.innerHTML = head + '<p class="empty">Loading…</p>'; loadOwner(); return; }

  const all = owner.data.bookings, today = nowIST().date, live = all.filter(b => b.status !== 'Cancelled');
  const month = all.filter(b => b.status === 'Completed' && b.date.slice(0, 7) === today.slice(0, 7)).reduce((s, b) => s + Number(b.total || 0), 0);
  const stats = [['Today', live.filter(b => b.date === today).length], ['New requests', all.filter(b => b.status === 'New').length], ['This month', inr(month)], ['Clients', new Set(all.map(b => b.phone)).size]];
  const chips = (names, on, key, cls = '') => `<div class="chips ${cls}">${names.map(n => `<button type="button" data-${key}="${n}" class="${n === on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  let body = '';
  if (owner.tab === 'Bookings') {
    const list = all.filter(b => ({New:b.status === 'New', Today:b.date === today && b.status !== 'Cancelled', Upcoming:b.date > today && b.status !== 'Cancelled', All:true})[owner.filter])
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) * (owner.filter === 'All' ? -1 : 1));
    body = chips(['New','Today','Upcoming','All'], owner.filter, 'filter') + (list.map(ownerCard).join('') || '<p class="empty">Nothing here.</p>');
  } else if (owner.tab === 'Chhutti') {
    body = ownerClosed();
  } else if (owner.tab === 'Yaad karein') {
    body = ownerMissed(all);
  } else if (owner.tab === 'Kamai') {
    body = earnReport(all);
  } else if (owner.tab === 'Clients') {
    body = `<div class="card">${field('cq', 'Search by name or number', owner.q, 'id="cq"')}</div><div id="clients">${clientCards()}</div>`;
  } else if (owner.tab === 'Khaas din') {
    body = ownerSpecial(owner.data);
  } else if (owner.tab === 'Reviews') {
    body = (owner.data.reviews || []).map(r => `<article class="card review"><div class="top"><b>${esc(r.name)}</b><span class="gold">${starText(r.rating)}</span></div>
      <small>${[r.phone, niceDate(r.date), r.tags].filter(Boolean).map(esc).join(' · ')}</small>${r.text ? `<p>${esc(r.text)}</p>` : ''}
      <div class="acts">${r.consent ? `<button type="button" class="${r.show ? '' : 'go'}" data-showreview="${esc(r.id)}" data-show="${r.show ? '' : '1'}">${r.show ? 'App se chhupayein' : 'App mein dikhayein'}</button>` : '<span class="note">Client ne app mein dikhane ki ijazat nahi di.</span>'}</div></article>`).join('') || '<p class="empty">Abhi koi review nahi.</p>';
  } else if (owner.tab === 'Rates') {
    body = `<div class="card doc"><h3>Rate badalna, bina code ke</h3><ol><li>Neeche ka button ek baar dabayein. Saari services Google Sheet ke <b>Rates</b> tab mein aa jayengi.</li><li>Sheet mein sirf <b>Price</b> wala column badlein.</li><li>Clients ko app agli baar kholne par naya rate dikhega.</li></ol>
      <button type="button" class="btn" data-syncrates>Rate list sheet mein bhejein</button></div>`;
  } else if (owner.tab === 'Offers') {
    body = `<form id="of" class="card">${field('title', 'Offer name', '', 'maxlength="60"')}${field('details', 'Details', '', 'maxlength="200"')}${field('price', 'Price (₹)', '', 'inputmode="numeric" maxlength="10"')}${field('till', 'Valid till', '', 'type="date"')}<button class="btn" type="submit">Publish offer</button></form>` +
      offers.map(o => `<article class="card"><div class="top"><b>${esc(o.title)}</b><span>${esc(o.price)}</span></div><p>${esc(o.details)}</p>${o.till ? `<small>Till ${esc(niceDate(o.till))}</small>` : ''}<div class="acts"><button type="button" data-deloffer="${esc(o.id)}">Remove</button></div></article>`).join('');
  } else {
    body = `<form id="wf" class="card"><p class="note">Jo client app se book kiye bina aaye, unki visit yahan save karein.</p><br>${field('name', 'Client name', '')}${field('phone', 'Mobile number', '', 'type="tel" inputmode="numeric" maxlength="16"')}${field('services', 'Services done', '')}${field('total', 'Amount (₹)', '', 'inputmode="numeric" maxlength="7"')}<button class="btn" type="submit">Save visit</button></form>`;
  }
  const given = all.find(b => b.id === owner.done);
  const okbox = given ? `<div class="card okbox"><b>✓ ${esc(given.name)}: ${esc(when(given))}</b><p class="note">Slot save ho gaya. Ab client ko batayein.</p><a class="btn" href="${wa('91' + String(given.phone).replace(/\D/g, ''), ownerText(given))}" ${ext}>Send confirmation on WhatsApp</a></div>` : '';
  const alarmCard = `<div class="card alarmcard ${alarm.on ? 'on' : ''}"><b>${li('bell')}Booking alarm ${alarm.on ? 'CHALU hai' : 'band hai'}</b><p class="note">${alarm.on ? 'Nayi booking aate hi ghanti bajegi. Is phone par app khuli rakhein, charger laga rahe to behtar.' : 'Chalu karein: nayi booking aate hi is phone par zor se ghanti bajegi.'}</p><button type="button" class="btn ${alarm.on ? 'line' : ''}" data-alarm="${alarm.on ? '' : '1'}">${alarm.on ? 'Alarm band karein' : 'Alarm chalu karein'}</button></div>`;
  view.innerHTML = head + `<section>${alarmCard}<div class="stats">${stats.map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('')}</div></section>
    <section>${chips(['Bookings','Kamai','Chhutti','Yaad karein','Clients','Khaas din','Reviews','Offers','Rates','Walk-in'], owner.tab, 'tab', 'wrap')}${okbox}${body}<div class="acts"><button type="button" data-refresh>Refresh</button><button type="button" data-logout>Log out</button></div></section>`;
}

/* ---------- Welcome card, shown once on each phone ---------- */
function welcome() {
  if (store.get('seen', false) || route() !== 'home') return;
  const w = document.createElement('div');
  w.id = 'welcome';
  w.innerHTML = `<div class="wel" role="dialog" aria-label="Welcome">${doll('wave', 'mid')}
    <h2>Welcome</h2><p><b>Namaste! Main Chiku hoon.</b> <b>We Care Salon</b> mein aapka swagat hai. Kuch hi steps mein appointment book karein.</p>
    <button type="button" class="btn" data-go>Shuru karein</button></div>`;
  document.body.appendChild(w);
}
function closeWelcome(button) {
  store.set('seen', true);
  const r = button.getBoundingClientRect();
  FX.burst(r.left + r.width / 2, r.top + r.height / 2, 'heart', 14);
  FX.confetti(.7); play('party');
  $('#welcome')?.remove();
  spinFab();
}

/* ---------- Routing and events ---------- */
const route = () => location.hash.slice(1) || 'home';
const VIEWS = {home, mypack:packView, calendar:calendarView, birthday:calendarView, pass:passView, 'pass-new':() => bookView('new'), 'pass-visit':() => bookView('visit'), reviews:reviewsView, treatments:treatmentsView, 'spin-demo':() => { home(); spinDemo = true; openJoin(); }, offers:offersView, bridal, combos, cart:cartView, book:bookView, done, bookings:myBookings, account, admin:ownerView, help:helpView, privacy, glow:glowView, quiz:quizView, refer:referView, dulhan:brideView, festive:festiveView, loyalty:loyaltyView};
function chrome() {
  const h = route();
  const section = h.startsWith('pay-') ? 'bookings' : h.startsWith('cat-') || h.startsWith('pass') || ['bridal','combos','mypack','spin-demo','pay','loyalty','glow','quiz','refer','dulhan','festive','calendar','birthday'].includes(h) ? 'home' : ['admin','privacy'].includes(h) ? 'account' : h;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + section));
  const cartbar = $('#cartbar'), n = count();
  cartbar.hidden = !n || h.startsWith('pay') || h.startsWith('pass') || ['cart','book','done','admin','account','mypack','privacy','reviews','spin-demo','loyalty'].includes(h);
  document.body.classList.toggle('has-cart', !cartbar.hidden);
  document.body.classList.toggle('has-pkbar', h === 'mypack');
  $('#menufab').hidden = !(h.startsWith('cat-') || h === 'bridal' || h === 'combos');
  const B = bill();
  cartbar.innerHTML = `<span class="sum">${li('bag')}<span><span><b>${inr(B.pay)}</b>${B.saved ? `<s>${inr(B.regular)}</s>` : ''}</span><small>${n} service${n === 1 ? '' : 's'}${B.saved ? ` · You save ${inr(B.saved)}` : ''}</small></span></span><span class="go">View cart →</span>`;
}
let enterTimer;
function render() {
  const h = route(), was = $('.tabs')?.scrollLeft || 0;
  $('#zoom')?.remove();   // the phone's Back button must not leave a photo covering the page
  $('#sheet')?.remove();
  $('.shower')?.remove();
  clearInterval(typing);
  festDress();
  if (h.startsWith('cat-')) category(h.slice(4)); else if (h === 'pay' || h.startsWith('pay-')) payView(h.slice(4)); else (VIEWS[h] || home)();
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
  if (h === 'help') drawChat();
  spinFab();
  if (h === 'bookings') refreshStatus();
  if (h === 'admin') refreshOwner();
}
// Back (the phone's button or the arrow on top) returns to the same spot; new pages start at the top
const spots = {};
let shown = route(), goingBack = false;
const visited = () => { try { history.replaceState({seen:true}, ''); } catch { /* not allowed here */ } };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
visited();
addEventListener('hashchange', () => {
  spots[shown] = window.scrollY;
  const back = goingBack || Boolean(history.state?.seen);
  goingBack = false;
  visited();
  if (!spinning) { $('#spinbox')?.remove(); spinDemo = false; }
  const tried = tryPreview();
  render();
  if (tried) window.openSplash?.(() => festShower(), true);
  shown = route();
  if (back) window.scrollTo(0, spots[shown] || 0);
});

document.addEventListener('click', e => {
  const el = e.target.closest('button, a');
  if (!el) return;
  const d = el.dataset;
  // a link inside the sheet first closes the sheet, so that Back keeps working
  if (el.tagName === 'A' && el.closest('#sheet') && el.hash) { e.preventDefault(); play('tap'); leaveSheet(el.hash); return; }
  if (d.info) { play('tap'); return infoSheet(d.info); }
  if (d.menu !== undefined) { play('tap'); return menuSheet(); }
  if (d.shut !== undefined) { play('tap'); return closeSheet(); }
  if (d.find !== undefined) { play('tap'); findService(); return; }
  if (d.loc !== undefined) { play('tap'); return useLocation(el); }
  if (d.slide !== undefined) { play('tap'); return bannerShow(el.closest('.hb'), Number(d.slide)); }
  if (d.sound !== undefined) {
    soundOn = !soundOn; store.set('sound', soundOn);
    FX.setOn(soundOn);
    document.querySelectorAll('[data-sound]').forEach(x => { x.innerHTML = soundLabel(x.dataset.sound); });
    play('chime'); boing('[data-sound]');
    return;
  }
  if (el.closest('#nav') && el.hash === '#home') query = '';
  if (el.closest('#nav') && el.hash === location.hash) { e.preventDefault(); render(); }
  if (el.tagName === 'A' && el.closest('.bar')) goingBack = true;
  if (d.sent) {
    const b = bookings.find(x => x.id === d.sent);
    if (b) { b.sent = true; store.set('bookings', bookings); setTimeout(() => { if (route() === 'bookings') myBookings(); }, 600); }
  }
  if (engageClick(el, d) || loyaltyClick(el, d)) return;
  if (d.ask) { play('tick'); ask(d.ask); return; }
  if (d.go === '') return closeWelcome(el);
  if (d.zoom) {
    const z = document.createElement('div');
    z.id = 'zoom';
    z.innerHTML = `<img src="img/${d.zoom}.jpg" alt="Work at We Care Salon"><button type="button" data-close aria-label="Close">✕</button>`;
    z.onclick = () => z.remove();
    document.body.appendChild(z);
    play('shutter');
    return;
  }
  if (d.close !== undefined) return play('tap');
  if (d.qty) {
    // adding and removing have their own sounds
    play(Number(d.d) > 0 ? 'coin' : 'un');
    if (Number(d.d) > 0) {   // sparkles and the price fly from the button
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      FX.burst(x, y, 'sparkle', 8); FX.float(x, y - 26, '+' + inr(ITEMS[d.qty].price));
    }
  } else play(d.date || d.time || d.ptime || d.mode || d.tab || d.filter || d.ask ? 'tick' : 'tap');
  if (d.qty) {
    const savedBefore = bill().saved, at = el.getBoundingClientRect();
    setQty(d.qty, (cart[d.qty] || 0) + Number(d.d));
    const saved = bill().saved;
    if (saved > savedBefore) setTimeout(() => { FX.float(at.left + at.width / 2, at.top - 8, `You save ${inr(saved)}!`); FX.burst(at.left + at.width / 2, at.top, 'star', 10); play('sparkle'); }, 450);
    if (route() === 'cart') cartView();
    document.querySelectorAll(`[data-ctl="${d.qty}"]`).forEach(x => { x.outerHTML = ctl(d.qty); });
    sheetFoot();
    chrome();
    boing(`[data-ctl="${d.qty}"]`); boing('#cartbar');
  } else if (d.mode) { draft.mode = d.mode; cartView(); boing(`[data-mode="${d.mode}"]`); }
  else if (d.date) { draft.date = d.date; draft.time = ''; picks(); boing(`[data-date="${d.date}"]`); }
  else if (d.time) { draft.time = d.time; picks(); boing(`[data-time="${d.time}"]`); }
  else if (d.cancel) {
    if (el.tagName !== 'A') cancelBooking(el);
    else if (confirmTap(el)) setTimeout(() => cancelBooking(el), 300);   // lets WhatsApp open first
    else e.preventDefault();
  }
  else if (d.again) {
    const b = bookings.find(x => x.id === d.again);
    if (b?.pass) { location.hash = 'pass-visit'; return; }
    cart = Object.fromEntries(Object.entries(b?.items || {}).filter(([id]) => ITEMS[id]));
    store.set('cart', cart);
    location.hash = 'cart';
  } else if (d.install !== undefined) {
    const ask = installEvent;
    installEvent = null;   // a browser lets each prompt be used once
    ask?.prompt();
    ask?.userChoice.then(showInstall);
  }
  else if (d.noinstall !== undefined) { store.set('noinstall', true); showInstall(); }
  else if (d.share !== undefined) shareApp();
  else if (d.copyupi !== undefined) copyUpi();
  else if (d.alarm !== undefined) { setAlarm(d.alarm === '1'); ownerView(); }
  else if (d.alarmok !== undefined) stopRinging();
  else if (d.alarmtest !== undefined) FX.ring();
  else if (d.wipe !== undefined) wipeData(el);
  else if (d.syncrates !== undefined) { el.disabled = true; ownerAction('rates', {list:rateList()}, 'Rate list sheet ke Rates tab mein hai').then(() => { el.disabled = false; }); }
  else if (d.pick) {
    const b = owner.data.bookings.find(x => x.id === d.pick), today = nowIST().date;
    owner.pick = owner.pick?.id === d.pick ? null : {id:d.pick, date:b.date >= today ? b.date : today, time:b.date >= today ? b.time : ''};
    owner.done = ''; ownerView();
  } else if (d.ptime) { owner.pick.time = d.ptime; ownerView(); boing(`[data-ptime="${d.ptime}"]`); }
  else if (d.saveslot) {
    const {date, time} = owner.pick;
    if (!time) return toast('Pehle time chunein');
    el.disabled = true;
    ownerAction('confirm', {id:d.saveslot, date, time}, 'Slot confirmed').then(ok => {
      if (ok) { owner.pick = null; owner.done = d.saveslot; ownerView(); window.scrollTo(0, 0); }
      else el.disabled = false;
    });
  }
  else if (d.history !== undefined) { owner.open = owner.open === d.history ? '' : d.history; $('#clients').innerHTML = clientCards(); }
  else if (d.tab) { owner.tab = d.tab; owner.done = ''; ownerView(); boing(`[data-tab="${d.tab}"]`); }
  else if (d.filter) { owner.filter = d.filter; ownerView(); boing(`[data-filter="${d.filter}"]`); }
  else if (d.set) { if (confirmTap(el, d.set === 'Cancelled' ? 'Pakka cancel?' : 'Pakka ho gaya?')) { el.disabled = true; ownerAction('status', {id:d.id, status:d.set}, 'Marked ' + d.set); } }
  else if (d.showreview) { el.disabled = true; ownerAction('showReview', {id:d.showreview, show:d.show === '1'}, d.show === '1' ? 'Review ab app mein dikhega' : 'Review chhupa diya'); }
  else if (d.deloffer) { if (confirmTap(el, 'Pakka hatayein?')) { el.disabled = true; ownerAction('delOffer', {id:d.deloffer}, d.unshut === undefined ? 'Offer removed' : 'Booking khul gayi'); } }
  else if (d.refresh !== undefined) { owner.data = null; ownerView(); }
  else if (d.logout !== undefined) { signOut(); ownerView(); }
});

document.addEventListener('change', e => {
  if (e.target.id === 'bdate') {
    const d = e.target.value, today = nowIST().date;
    if (d > addDays(today, 365)) toast('Ek saal ke andar ki date chunein');
    else if (d >= today) { draft.date = d; draft.time = ''; picks(); }
  }
  if (e.target.id === 'pdate' && e.target.value && owner.pick) { owner.pick.date = e.target.value; owner.pick.time = ''; ownerView(); }
});

document.addEventListener('focusin', e => {
  if (e.target.id === 'q') setTimeout(() => e.target.closest('.search')?.scrollIntoView({block:'start', behavior:'smooth'}), 250);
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
  if (form.id === 'stf' || form.id === 'lcn') loyaltySubmit(form);
  else if (form.id === 'bf') submitBooking(form);
  else if (form.id === 'rf') submitReview(form);
  else if (form.id === 'jf') submitJoin(form);
  else if (form.id === 'mf') submitReferral(values);
  else if (form.id === 'wed') submitWedding(values);
  else if (form.id === 'bdf' || form.id === 'anf') saveSpecial(form.id === 'bdf' ? 'birthday' : 'anniversary', Number(values.d), Number(values.m));
  else if (form.id === 'gf') {
    button.disabled = true;
    if (!await ownerAction('gifts', {gifts:values}, 'Save ho gaya')) button.disabled = false;
    else store.set('gifts', values);
  }
  else if (form.id === 'hf') { const q = values.q.trim(); if (q) { form.reset(); ask(q); } }
  else if (form.id === 'pf') {
    if (values.phone.trim() && !/^[6-9]\d{9}$/.test(values.phone.replace(/\D/g, '').slice(-10))) { form.elements.phone.focus(); return toast('10 ank ka sahi mobile number likhein'); }
    profile = {name:values.name.trim(), phone:values.phone.trim(), address:values.address.trim()};
    store.set('profile', profile);
    toast('Saved on this phone');
    if (canSpin() && hasId()) startSpin();
  } else if (form.id === 'lf') {
    pw = values.password.trim(); owner.remember = Boolean(values.remember); owner.data = null; owner.error = ''; ownerView();
  } else if (form.id === 'cf') {
    await closeSubmit(form, button);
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
  showInstall();
});
addEventListener('appinstalled', () => { installEvent = null; store.set('noinstall', true); showInstall(); toast('App install ho gaya'); });

const showNet = () => { const note = $('#offline'); if (note) note.hidden = navigator.onLine; };
addEventListener('online', showNet);
addEventListener('offline', showNet);
showNet();

captureRef();
const tried = tryPreview();
render();
// the opening screen comes first; the greetings wait until it is gone, so nothing plays behind it
const greetings = () => {
  if (spinOnOpen()) startSpin(); else if (route() !== 'spin-demo') welcome();
  // one greeting at a time: the client's own day comes before a festival
  if (!specialParty() && route() === 'home' && !$('#spinbox') && !$('#welcome')) festShower();
};
if (window.openSplash) openSplash(greetings, tried); else { $('#splash')?.remove(); greetings(); }
refreshStatus();
sendDates();
if (SALON.apiUrl) api().then(r => {
  setOffers(r.offers);
  reviews = [...(r.reviews || []), ...REVIEWS];
  let repriced = false;
  if (r.rates) { store.set('rates', r.rates); repriced = applyRates(r.rates); }
  if (r.gifts) store.set('gifts', r.gifts);
  const h = route();
  if (h === 'reviews') { const list = $('#rlist'); if (list) list.innerHTML = reviewList(); }
  // pages with typed text (search, booking form) are left alone; they use the new price when sent
  if ((['home','offers'].includes(h) && !query) || (repriced && (['bridal','combos','cart'].includes(h) || h.startsWith('cat-')))) { const y = window.scrollY; render(); window.scrollTo(0, y); }
  else if (repriced) chrome();
}).catch(() => {});
// A new version reaches the phone by itself: look for it when the app comes back to the screen,
// and switch to it at a moment when nothing typed would be lost
if ('serviceWorker' in navigator && window.top === window.self && location.protocol === 'https:') {
  const sw = navigator.serviceWorker, hadVersion = Boolean(sw.controller);   // none on the very first visit
  let stale = false;
  const apply = () => { if (stale && !spinning && !alarm.on && !$('#sheet') && !['book','loyalty','pass-new','pass-visit','help','account','reviews','admin','quiz','refer','dulhan','calendar','birthday','mypack'].includes(route())) location.reload(); };
  sw.addEventListener('controllerchange', () => { if (hadVersion) { stale = true; if (document.hidden) apply(); } });
  sw.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => {
    if (document.hidden) apply(); else reg.update().catch(() => {});
  })).catch(() => {});
  addEventListener('hashchange', apply);
}
