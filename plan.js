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
  const el = e.target.closest('[data-wedtick],[data-wedclear],[data-careadd],[data-caresnooze]');
  if (!el) return;
  const d = el.dataset;
  if (d.wedtick) {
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
