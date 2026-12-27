/* ---------- Aapke liye: Dulhan Countdown and care reminders ----------
   BRIDE_PLAN and CARE_CYCLE are in data.js. The wedding date and the reminders stay on this phone. */
const planItem = ([cat, label]) => Object.values(ITEMS).find(i => i.cat === cat && i.label === label);
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const longDate = d => fmt(d, {day:'numeric', month:'long', year:'numeric'});
// an event in the phone's own calendar
const calendarNote = (date, title, details) => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) +
  `&dates=${date.replace(/-/g, '')}T110000/${date.replace(/-/g, '')}T113000&ctz=Asia/Kolkata&details=` + encodeURIComponent(details);

/* ---------- Dulhan Countdown ---------- */
function wedding() {
  const w = store.get('wedding', null);
  return w && /^\d{4}-\d\d-\d\d$/.test(w.date) ? {date:w.date, done:Array.isArray(w.done) ? w.done : [], left:daysBetween(nowIST().date, w.date)} : null;
}
const stepState = (s, w) => w.done.includes(s.id) ? 'done' : w.left > s.from ? 'soon' : w.left >= s.to ? 'now' : 'late';

function brideTile() {
  const w = wedding(), set = w && w.left >= 0;
  return `<a class="reftile bride" href="#dulhan"><i>${li('rings')}</i><span><b>Dulhan Countdown</b><small>${!set ? 'Shaadi ki date daalein, plan paayein' : w.left ? `${w.left} din baaki · plan dekhein` : 'Aaj shaadi hai!'}</small></span><em>›</em></a>`;
}

// the square tile beside the challenge and the quiz
function bridePtile() {
  const w = wedding(), set = w && w.left >= 0;
  return `<a class="ptile bride" href="#dulhan"><i>${li('rings')}</i><b>Dulhan Countdown</b><small>${!set ? 'Date daalein ›' : w.left ? `${w.left} din baaki ›` : 'Aaj shaadi hai! ›'}</small></a>`;
}

// on Home, once a date is saved
function brideCard() {
  const w = wedding();
  if (!w || w.left < 0) return '';
  const now = BRIDE_PLAN.find(s => stepState(s, w) === 'now'), next = BRIDE_PLAN.find(s => stepState(s, w) === 'soon');
  const line = !w.left ? 'Bahut bahut badhai!' : now ? `Abhi: ${now.title}` : next ? `Agla: ${next.title}` : 'Taiyari poori!';
  return `<section><a class="bridecard" href="#dulhan"><i>${w.left ? `<b>${w.left}</b><small>din</small>` : li('rings')}</i><span><b>${w.left ? 'Shaadi ka countdown' : 'Aaj shaadi hai!'}</b><small>${line}</small></span><em>›</em></a></section>`;
}

const wedForm = (value, cta) => `<form id="wed" class="card"><label class="field">Shaadi ki date<input type="date" name="date" required min="${nowIST().date}" max="${addDays(nowIST().date, 730)}" value="${value}"></label><button class="btn" type="submit">${cta}</button></form>`;

function planStep(s, w) {
  const state = stepState(s, w), start = addDays(w.date, -s.from), end = addDays(w.date, -s.to), day = s.id === 'day';
  const range = day ? longDate(w.date) : s.from > 730 ? `${niceDate(end)} tak` : `${niceDate(start)} – ${niceDate(end)}`;
  const tag = {done:'Ho gaya ✓', now:'Abhi', soon:`${w.left - s.from} din baad`, late:'Salon se puchein'}[state];
  // nothing to add to the cart for a step whose time has passed: late treatments need the salon's advice first
  const rows = state === 'now' || state === 'soon' ? s.pick.map(planItem).filter(Boolean).map(i => row(i, true)).join('') : '';
  return `<li class="${state}"><details ${state === 'now' ? 'open' : ''}><summary><span><b>${s.title}</b><small>${range}</small></span><em>${tag}</em></summary>
    <p class="note">${s.note}${state === 'late' && !day ? ' Is kaam ka time nikal gaya hai, zaroori ho to salon se puchein.' : ''}</p>${rows}
    ${s.link ? `<a class="btn line" href="${s.link[1]}">${s.link[0]}</a>` : ''}
    ${day ? '' : state === 'soon' ? `<a class="btn line" href="${calendarNote(start, 'We Care: ' + s.title, 'Dulhan Countdown: ' + APP_URL + '#dulhan')}" ${ext}>${li('bell')} Yaad dilayein</a>`
      : `<button type="button" class="btn line" data-wedtick="${s.id}">${state === 'done' ? 'Tick hatayein' : 'Yeh ho gaya'}</button>`}</details></li>`;
}

function brideView() {
  const w = wedding();
  if (!w || w.left < 0) {
    view.innerHTML = bar('Dulhan Countdown', '#home') + `<section><div class="card bridehero"><i>${li('rings')}</i><h2>${w ? 'Shaadi mubarak!' : 'Shaadi kab hai?'}</h2>
      <p>${w ? 'Naya countdown banana ho to nayi date daalein.' : 'Date daalein. App batayega kab facial, waxing aur makeup trial karwana hai.'}</p></div>${wedForm('', 'Countdown banayein')}</section>`;
    return;
  }
  const steps = BRIDE_PLAN.filter(s => s.id !== 'day'), done = steps.filter(s => w.done.includes(s.id)).length;
  view.innerHTML = bar('Dulhan Countdown', '#home') + `<section><div class="card bridehero">${w.left
      ? `<small>Aapki shaadi mein</small><b class="days">${w.left}</b><span>din baaki · ${longDate(w.date)}</span>` : `<i>${li('rings')}</i><h2>Aaj shaadi hai!</h2><p>Bahut bahut badhai!</p>`}
      <div class="qbar"><i style="width:${done / steps.length * 100}%"></i></div><small>Taiyari: ${done}/${steps.length}</small></div></section>
    <section><h2>Aapka plan</h2><ol class="plan">${BRIDE_PLAN.map(s => planStep(s, w)).join('')}</ol></section>
    <section><a class="btn" href="${wa(SALON.whatsapp, `Hello We Care Salon, meri shaadi ${longDate(w.date)} ko hai. Bridal plan aur makeup trial ke liye baat karni hai.`)}" ${ext}>Salon se plan pakka karein</a>
      <details class="redate"><summary>Date badlein</summary>${wedForm(w.date, 'Nayi date save karein')}</details>
      <button type="button" class="linkbtn" data-wedclear>Countdown hatayein</button>
      <p class="note">Yeh aam salah hai; salon aapki skin aur baalon ke hisaab se badal sakta hai. Allergy, pregnancy ya koi dawai chal rahi ho to pehle batayein.</p></section>`;
}

function submitWedding(values) {
  const today = nowIST().date, date = values.date;
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || date < today || date > addDays(today, 730)) return toast('Aage ki sahi date chunein');
  const old = wedding();
  store.set('wedding', {date, done:old && old.left >= 0 ? old.done : []});   // a moved date keeps the ticks
  brideView();
  window.scrollTo(0, 0);
  FX.confetti();
  play('chime');
}

/* ---------- Birthday: a wish in the birthday week, and the salon's gift if it has one (BIRTHDAY in data.js) ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthDays = m => [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

function birthday() {
  const b = store.get('birthday', null);
  return BIRTHDAY.on && b && b.m >= 1 && b.m <= 12 && b.d >= 1 && b.d <= monthDays(b.m) ? b : null;
}
const birthdayName = b => `${b.d} ${MONTHS[b.m - 1]}`;
function birthdayIn(year, b) {
  const d = b.m === 2 && b.d === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1 ? 28 : b.d;   // 29 February in an ordinary year
  return `${year}-${String(b.m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
// the birthday closest to a date; 'away' is how many days after that date it falls (negative: just gone)
function birthdayNear(date) {
  const b = birthday();
  if (!b) return null;
  const year = Number(date.slice(0, 4));
  const near = [year - 1, year, year + 1].map(y => ({date:birthdayIn(y, b), away:daysBetween(date, birthdayIn(y, b))})).sort((x, y) => Math.abs(x.away) - Math.abs(y.away))[0];
  return {...near, inWeek:near.away <= BIRTHDAY.before && near.away >= -BIRTHDAY.after};
}
const firstName = () => profile.name.trim().split(' ')[0];

function birthdayTile() {
  if (!BIRTHDAY.on) return '';
  const b = birthday();
  return `<a class="ptile bday" href="#birthday"><i>${li('cake')}</i><b>Birthday</b><small>${!b ? 'Date bataayein ›' : birthdayNear(nowIST().date).away === 0 ? 'Aaj hai! ›' : birthdayName(b) + ' ›'}</small></a>`;
}

// on Home, during the birthday week
function birthdayCard() {
  const n = birthdayNear(nowIST().date);
  if (!n?.inWeek) return '';
  const title = n.away === 0 ? 'Happy Birthday!' : n.away > 0 ? 'Aapka birthday aa raha hai!' : 'Belated Happy Birthday!';
  return `<section><a class="bdaycard" href="#birthday"><i>${li('cake')}</i><span><b>${title}</b><small>${BIRTHDAY.gift ? `Aapka gift: ${esc(BIRTHDAY.gift)}` : 'Birthday look book karein'}</small></span><em>›</em></a></section>`;
}

// a yearly note in the phone's calendar, five days before the birthday
function birthdayReminder(b) {
  const today = nowIST().date, year = Number(today.slice(0, 4));
  const date = [year, year + 1, year + 2].map(y => addDays(birthdayIn(y, b), -5)).find(d => d > today);
  return calendarNote(date, 'We Care: birthday look book karein', 'Birthday aa raha hai: ' + APP_URL + '#birthday') + '&recur=' + encodeURIComponent('RRULE:FREQ=YEARLY');
}

function birthdayView() {
  if (!BIRTHDAY.on) return home();
  const b = birthday(), n = b && birthdayNear(nowIST().date), name = firstName();
  const title = !b ? 'Aapka birthday kab hai?' : !n.inWeek ? `Birthday: ${birthdayName(b)}`
    : n.away === 0 ? `Happy Birthday${name ? ' ' + esc(name) : ''}!` : n.away > 0 ? 'Aapka birthday aa raha hai!' : 'Belated Happy Birthday!';
  const ask = `Hello We Care Salon, mera birthday ${b ? birthdayName(b) : ''} ko hai. ${BIRTHDAY.gift ? `Birthday gift (${BIRTHDAY.gift}) ke saath` : 'Birthday look ke liye'} time chahiye.`;
  view.innerHTML = bar('Birthday', '#home') + `<section><div class="card bdayhero"><i>${li('cake')}</i><h2>${title}</h2>
      <p>${BIRTHDAY.gift ? `Birthday wale hafte mein aapka gift: <b>${esc(BIRTHDAY.gift)}</b>` : !b ? 'Date bataiye, birthday wale hafte mein app aapko wish karega.'
        : n.inWeek ? 'We Care ki taraf se dher saari shubhkaamnayein!' : 'Birthday wale hafte mein app aapko wish karega.'}</p></div></section>` +
    (n?.inWeek ? `<section><a class="btn" href="${wa(SALON.whatsapp, ask)}" ${ext}>${BIRTHDAY.gift ? 'Gift ke saath time puchein' : 'Birthday look ka time puchein'}</a><a class="btn line" href="#cat-makeup">Party makeup dekhein</a></section>` : '') +
    `<section><form id="bdf" class="card"><h3>${b ? 'Date badlein' : 'Din aur mahina chunein'}</h3>
        <div class="bdrow"><select name="d" required aria-label="Din"><option value="">Din</option>${Array.from({length:31}, (_, i) => `<option${b?.d === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
        <select name="m" required aria-label="Mahina"><option value="">Mahina</option>${MONTHS.map((m, i) => `<option value="${i + 1}"${b?.m === i + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select></div>
        <button class="btn" type="submit">Save karein</button></form>
      ${b ? `<a class="btn line" href="${birthdayReminder(b)}" ${ext}>${li('bell')} Har saal yaad dilayein</a><button type="button" class="linkbtn" data-bdayclear>Birthday hatayein</button>` : ''}
      <p class="note">Saal nahi poochte, sirf din aur mahina. Birthday wale hafte mein booking karne par salon ko bhi pata chalta hai.${BIRTHDAY.gift ? ' Gift saal mein ek baar.' : ''}</p></section>`;
}

function submitBirthday(values) {
  const d = Number(values.d), m = Number(values.m);
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= monthDays(m))) return toast('Sahi din aur mahina chunein');
  store.set('birthday', {d, m});
  birthdayView();
  window.scrollTo(0, 0);
  if (birthdayNear(nowIST().date).away === 0) return birthdayParty();
  FX.confetti();
  play('chime');
  toast('Birthday save ho gaya');
}

// on the day itself, once, as the app opens
function birthdayParty() {
  const n = birthdayNear(nowIST().date);
  if (!n || n.away !== 0 || store.get('bdayparty', '') === n.date) return;
  store.set('bdayparty', n.date);
  FX.ribbon('HAPPY BIRTHDAY', firstName() || 'We Care ki taraf se');
  FX.poppers();
  play('party');
}

// a booking inside the birthday week tells the salon; the year is returned so that one birthday is claimed once
function birthdayFor(b) {
  const n = birthdayNear(b.date);
  if (!n?.inWeek || b.pass) return '';
  const year = n.date.slice(0, 4);
  return bookings.some(x => x.bday === year && x.status !== 'Cancelled') ? '' : year;
}
const birthdayNote = () => `Birthday wala hafta (birthday ${birthdayName(birthday())})${BIRTHDAY.gift ? `. Birthday gift: ${BIRTHDAY.gift}` : ''}`;

/* ---------- Care reminders: what was booked before and may be due again ---------- */
const careSkip = /Membership|^Hair Wash/;
const careItem = id => { const i = ITEMS[id]; return i && CARE_CYCLE[i.cat] && !careSkip.test(i.label) ? i : null; };

function careDue() {
  const today = nowIST().date, snooze = store.get('caresnooze', {}), seen = {};
  // what is already in the cart or booked for later needs no reminder
  const covered = new Set([...Object.keys(cart), ...bookings.filter(isLive).flatMap(b => Object.keys(b.items || {}))].map(id => ITEMS[id]?.cat));
  const past = bookings.filter(b => b.status !== 'Cancelled' && !(b.synced === false && b.sent === false) && b.date < today).sort((x, y) => y.date.localeCompare(x.date));
  for (const b of past) for (const [id, qty] of Object.entries(b.items || {})) {
    const i = careItem(id);
    if (!i) continue;
    seen[i.cat] ||= {cat:i.cat, date:b.date, days:daysBetween(b.date, today), ids:{}};   // the latest visit counts
    if (seen[i.cat].date === b.date) seen[i.cat].ids[id] = qty;
  }
  return Object.values(seen).filter(d => d.days >= CARE_CYCLE[d.cat] && !covered.has(d.cat) && !(snooze[d.cat] > today))
    .sort((a, b) => (b.days - CARE_CYCLE[b.cat]) - (a.days - CARE_CYCLE[a.cat])).slice(0, 3);
}
const ago = days => days >= 60 ? `${Math.floor(days / 30)} mahine` : days >= 14 ? `${Math.round(days / 7)} hafte` : `${days} din`;

function careCard() {
  const due = careDue();
  if (!due.length) return '';
  return `<section><div class="card carecard"><p class="chead">${li('bell')}<b>Care ka time ho gaya?</b></p>
    <ul>${due.map(d => `<li><b>${esc(SHORT[d.cat] || d.cat)}</b><span>pichhli booking ${ago(d.days)} pehle</span></li>`).join('')}</ul>
    <div class="careacts"><button type="button" data-careadd>Dobara book karein</button><button type="button" data-caresnooze>Abhi nahi</button></div></div></section>`;
}

// on the "request sent" page: a calendar note for the next round
function careReminder(b) {
  const items = Object.keys(b.items || {}).map(careItem).filter(Boolean);
  if (!items.length) return '';
  const first = items.reduce((a, i) => CARE_CYCLE[i.cat] < CARE_CYCLE[a.cat] ? i : a), days = CARE_CYCLE[first.cat], name = SHORT[first.cat] || first.cat;
  return `<a class="btn line" href="${calendarNote(addDays(b.date, days), `We Care: ${name} ka time`, 'Dobara book karein: ' + APP_URL)}" ${ext}>${li('bell')} ${days} din baad ${esc(name)} yaad dilayein</a>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-wedtick],[data-wedclear],[data-careadd],[data-caresnooze],[data-bdayclear]');
  if (!el) return;
  const d = el.dataset;
  if (d.bdayclear !== undefined) {
    if (confirmTap(el)) { store.set('birthday', null); birthdayView(); window.scrollTo(0, 0); }
  } else if (d.wedtick) {
    const w = wedding();
    if (!w) return;
    const on = !w.done.includes(d.wedtick), at = el.getBoundingClientRect();
    store.set('wedding', {date:w.date, done:on ? [...w.done, d.wedtick] : w.done.filter(x => x !== d.wedtick)});
    brideView();
    if (!on) return;
    FX.burst(at.left + at.width / 2, at.top + at.height / 2, 'sparkle', 14);
    if (BRIDE_PLAN.every(s => s.id === 'day' || wedding().done.includes(s.id))) { FX.ribbon('TAIYARI POORI', 'Ab bas aaram karein!'); FX.confetti(); play('party'); }
    else play('chime');
  } else if (d.wedclear !== undefined) {
    if (confirmTap(el)) { store.set('wedding', null); brideView(); window.scrollTo(0, 0); }
  } else if (d.careadd !== undefined) {
    for (const x of careDue()) Object.assign(cart, x.ids);
    store.set('cart', cart);
    location.hash = 'cart';
  } else {
    const snooze = store.get('caresnooze', {});
    for (const x of careDue()) snooze[x.cat] = addDays(nowIST().date, 7);
    store.set('caresnooze', snooze);
    home();
    toast('Theek hai, baad mein yaad dilayenge');
  }
});
