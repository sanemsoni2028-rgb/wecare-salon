'use strict';
/* Mera Calendar: the client's birthday and anniversary, the festivals and their own bookings. Only day and month are kept. */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthDays = m => [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
// the two days of their own a client can save; 'field' marks the booking that has claimed that year
const KINDS = {
  birthday:{name:'Birthday', icon:'cake', field:'bday', form:'bdf', mine:'Mera birthday', soon:'Aapka birthday aa raha hai!'},
  anniversary:{name:'Anniversary', icon:'rings', field:'anniv', form:'anf', mine:'Meri anniversary', soon:'Aapki anniversary aa rahi hai!'}
};
const firstName = () => profile.name.trim().split(' ')[0];
// Chiku's written "Namaste!" carries the client's name once it is known (the recorded voice cannot)
const withName = text => firstName() ? text.replace(/^Namaste!/, () => `Namaste ${firstName()}!`) : text;

function special(kind) {
  const v = store.get(kind, null);
  return SPECIAL.on && v && v.m >= 1 && v.m <= 12 && v.d >= 1 && v.d <= monthDays(v.m) ? v : null;
}
const dayName = v => `${v.d} ${MONTHS[v.m - 1]}`;
function dayIn(year, v) {
  const d = v.m === 2 && v.d === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1 ? 28 : v.d;   // 29 February in an ordinary year
  return `${year}-${String(v.m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
// the one nearest to a date; 'away' is how many days after that date it falls (negative: just gone)
function specialNear(kind, date) {
  const v = special(kind);
  if (!v) return null;
  const year = Number(date.slice(0, 4));
  const near = [year - 1, year, year + 1].map(y => ({date:dayIn(y, v), away:daysBetween(date, dayIn(y, v))})).sort((x, y) => Math.abs(x.away) - Math.abs(y.away))[0];
  return {...near, inWeek:near.away <= SPECIAL.before && near.away >= -SPECIAL.after};
}
// the next time it comes round, today included
const nextDay = (v, from) => [0, 1].map(n => dayIn(Number(from.slice(0, 4)) + n, v)).find(d => d >= from);
const specialToday = () => Object.keys(KINDS).some(kind => specialNear(kind, nowIST().date)?.away === 0);
const giftSet = kind => String(store.get('gifts', {})[kind] || SPECIAL.gift[kind] || '').trim();
// what the salon gives for the day: the owner's own words once they are there
const giftText = kind => giftSet(kind) || 'salon ki taraf se ek special service';

/* ---------- Home ---------- */
// during the special week
function specialCards() {
  return Object.entries(KINDS).map(([kind, k]) => {
    const n = specialNear(kind, nowIST().date);
    if (!n?.inWeek) return '';
    const title = n.away === 0 ? `Happy ${k.name}!` : n.away > 0 ? k.soon : `Belated Happy ${k.name}!`;
    return `<section><a class="bdaycard" href="#calendar"><i>${li(k.icon)}</i><span><b>${title}</b><small>Aapke liye: ${esc(giftText(kind))}</small></span><em>›</em></a></section>`;
  }).join('');
}
function calTile() {
  if (!SPECIAL.on) return '';
  const today = nowIST().date;
  const mine = Object.entries(KINDS).map(([kind, k]) => { const v = special(kind); return v && {k, v, days:daysBetween(today, nextDay(v, today))}; }).filter(Boolean).sort((a, b) => a.days - b.days)[0];
  const small = !mine ? 'Birthday daalein ›' : !mine.days ? `${mine.k.name} aaj hai! ›` : `${mine.k.name} ${dayName(mine.v)} ›`;
  return `<a class="ptile bday" href="#calendar"><i>${li('calendar')}</i><b>Mera Calendar</b><small>${small}</small></a>`;
}

/* ---------- The calendar page ---------- */
let calMonth = '', calDay = '';
function dayEvents(date) {
  const year = Number(date.slice(0, 4)), out = [];
  for (const [kind, k] of Object.entries(KINDS)) { const v = special(kind); if (v && dayIn(year, v) === date) out.push({type:kind, text:k.mine}); }
  for (const f of FESTS) if (f.day === date) out.push({type:'fest', text:f.name});
  for (const b of bookings) if (b.date === date && b.status !== 'Cancelled') out.push({type:'book', text:`Aapki booking${b.time ? ' ' + t12(b.time) : ''}`});
  return out;
}

function monthCard(month) {
  const [y, m] = month.split('-').map(Number), today = nowIST().date;
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), list = [];
  let cells = '<span></span>'.repeat(first);
  for (let d = 1; d <= days; d++) {
    const date = `${month}-${String(d).padStart(2, '0')}`, events = dayEvents(date);
    if (events.length) list.push([d, events]);
    cells += `<button type="button" class="${date === today ? 'today' : ''}${date === calDay ? ' on' : ''}" data-calday="${date}" aria-label="${d} ${MONTHS[m - 1]}${events.length ? ': ' + esc(events.map(e => e.text).join(', ')) : ''}">${d}<i>${events.map(e => `<u class="${e.type}"></u>`).join('')}</i></button>`;
  }
  const picked = calDay.startsWith(month) ? Number(calDay.slice(8)) : 0;
  return `<div class="card cal"><div class="calhead"><button type="button" data-calmove="-1" aria-label="Pichhla mahina">‹</button><h2>${MONTHS[m - 1]} ${y}</h2><button type="button" data-calmove="1" aria-label="Agla mahina">›</button></div>
    <div class="calgrid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<small>${x}</small>`).join('')}${cells}</div>
    ${picked ? `<div class="calpick"><b>${picked} ${MONTHS[m - 1]}</b> ko save karein:<div><button type="button" data-calset="birthday">${KINDS.birthday.mine}</button><button type="button" data-calset="anniversary">${KINDS.anniversary.mine}</button></div></div>`
      : '<p class="note">Kisi date ko dabakar apna birthday ya anniversary save karein.</p>'}
    ${list.length ? `<ul class="calist">${list.map(([d, events]) => `<li><b>${d}</b><span>${events.map(e => `<span><u class="${e.type}"></u>${esc(e.text)}</span>`).join('')}</span></li>`).join('')}</ul>` : ''}</div>`;
}

// a yearly note in the phone's calendar, five days before
function specialReminder(kind, v) {
  const today = nowIST().date, year = Number(today.slice(0, 4)), name = KINDS[kind].name;
  const date = [0, 1, 2].map(n => addDays(dayIn(year + n, v), -5)).find(d => d > today);
  return calendarNote(date, `We Care: ${name} look book karein`, `${name} paas hai: ${APP_URL}#calendar`) + '&recur=' + encodeURIComponent('RRULE:FREQ=YEARLY');
}

function specialForm(kind) {
  const k = KINDS[kind], v = special(kind);
  return `<form id="${k.form}" class="card sday"><p class="chead">${li(k.icon)}<b>${k.name}</b>${v ? `<span>${dayName(v)}</span>` : ''}</p>
    <div class="bdrow"><select name="d" required aria-label="${k.name}: din"><option value="">Din</option>${Array.from({length:31}, (_, i) => `<option${v?.d === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
    <select name="m" required aria-label="${k.name}: mahina"><option value="">Mahina</option>${MONTHS.map((x, i) => `<option value="${i + 1}"${v?.m === i + 1 ? ' selected' : ''}>${x}</option>`).join('')}</select>
    <button class="btn" type="submit">Save</button></div>
    ${v ? `<div class="sacts"><a href="${specialReminder(kind, v)}" ${ext}>${li('bell')}Har saal yaad dilayein</a><button type="button" data-specialclear="${kind}">Hatayein</button></div>` : ''}</form>`;
}

function giftCard() {
  const own = Object.entries(KINDS).filter(([kind]) => giftSet(kind));
  return `<div class="card giftbox"><i>${li('gift')}</i><span><b>Aapke khaas din par</b>${own.length ? own.map(([kind, k]) => `<small>${k.name}: ${esc(giftSet(kind))}</small>`).join('')
    : '<small>Birthday aur anniversary par salon ki taraf se ek special service</small>'}</span></div>`;
}

const datesMessage = () => `Hello We Care Salon,${profile.name.trim() ? ` main ${profile.name.trim()}.` : ''} ${Object.entries(KINDS).filter(([kind]) => special(kind))
  .map(([kind, k]) => `${k.mine}: ${dayName(special(kind))}`).join('. ')}. Apne calendar mein likh lijiye.`;
// With the sheet connected a saved date goes to the salon's list by itself. It waits, marked 'datesdue', while the
// name or number is missing or the internet is off. Dates saved before this was so are not sent unless saved again.
const canSend = () => profile.name.trim() && /^[6-9]\d{9}$/.test(profile.phone.replace(/\D/g, '').slice(-10));
let sendingDates = false;
function sendDates() {
  if (!SALON.apiUrl || sendingDates || !store.get('datesdue', false) || !canSend()) return;
  const code = v => v ? `${String(v.m).padStart(2, '0')}-${String(v.d).padStart(2, '0')}` : '';
  const dates = {birthday:code(special('birthday')), anniversary:code(special('anniversary'))};
  if (!dates.birthday && !dates.anniversary) return store.set('datesdue', false);
  sendingDates = true;
  api({action:'dates', name:profile.name.trim(), phone:profile.phone.replace(/\D/g, '').slice(-10), ...dates})
    .then(r => { if (r.ok) store.set('datesdue', false); }).catch(() => {}).finally(() => { sendingDates = false; });
}
window.addEventListener('hashchange', () => sendDates());   // the name or number may just have been saved
window.addEventListener('online', () => sendDates());

// every festival of the coming year, month by month
function festRows() {
  const today = nowIST().date;
  let month = '';
  return FESTS.filter(f => f.day >= today && daysBetween(today, f.day) <= 365).map(f => {
    const days = daysBetween(today, f.day), m = f.day.slice(0, 7);
    const head = m === month ? '' : `<h3 class="fmonth">${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}</h3>`;
    month = m;
    return `${head}<div class="frow"><b>${fmt(f.day, {day:'numeric', month:'short'})}</b><span>${esc(f.name)}<small>${days ? `${days} din baaki` : 'Aaj!'}</small></span><button type="button" data-preview="${f.key}">Sajawat dekhein</button></div>`;
  }).join('');
}

function calendarView() {
  if (!SPECIAL.on) return home();
  calMonth ||= nowIST().date.slice(0, 7);
  view.innerHTML = bar('Mera Calendar', '#home') + `<section>${monthCard(calMonth)}</section>
    <section><h2>Mere khaas din</h2>${specialForm('birthday')}${specialForm('anniversary')}${giftCard()}
      ${special('birthday') || special('anniversary') ? `<a class="btn" data-senddates href="${wa(SALON.whatsapp, datesMessage())}" ${ext}>${SALON.apiUrl ? 'WhatsApp par bhi bhejein' : 'Salon ko apni date bhejein'}</a>` : ''}
      ${SALON.apiUrl && (special('birthday') || special('anniversary')) && !canSend() ? '<a class="btn line" href="#account">Salon tak date pahunchane ke liye naam aur number save karein</a>' : ''}
      <p class="note">Saal nahi poochte, sirf din aur mahina. ${SALON.apiUrl ? 'Save dabate hi naam, number aur date salon ki list mein chali jaati hai, taaki salon aapko wish kar sake.' : 'Yeh isi phone mein rehte hain. Salon ko tabhi jaate hain jab aap khaas hafte mein booking karein ya upar wala button dabayein.'} Special saal mein ek baar.</p></section>
    <section><h2>Saal bhar ke tyohaar</h2><div class="card">${festRows()}</div></section>`;
}
// draw the page again without jumping to the top
function calRedraw() { const y = window.scrollY; calendarView(); window.scrollTo(0, y); }

function saveSpecial(kind, d, m) {
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= monthDays(m))) return toast('Sahi din aur mahina chunein');
  store.set(kind, {d, m});
  store.set('datesdue', true);
  sendDates();
  calDay = '';
  calRedraw();
  if (specialNear(kind, nowIST().date).away === 0 && specialParty()) return;
  FX.confetti();
  play('chime');
  toast(`${KINDS[kind].name} save ho gaya`);
}

// on the day itself, once, as the app opens or the date is saved
function specialParty() {
  for (const [kind, k] of Object.entries(KINDS)) {
    const n = specialNear(kind, nowIST().date), key = k.field + 'party';
    if (!n || n.away !== 0 || store.get(key, '') === n.date) continue;
    store.set(key, n.date);
    FX.ribbon(`HAPPY ${k.name.toUpperCase()}`, firstName() || 'We Care ki taraf se');
    FX.poppers();
    play('party');
    return true;
  }
  return false;
}

/* ---------- Bookings: one in the special week tells the salon, once a year ---------- */
function specialsFor(b) {
  if (b.pass) return [];
  return Object.entries(KINDS).map(([kind, k]) => {
    const n = specialNear(kind, b.date);
    if (!n?.inWeek) return null;
    const year = n.date.slice(0, 4);
    return bookings.some(x => x[k.field] === year && x.status !== 'Cancelled') ? null : {kind, field:k.field, year};
  }).filter(Boolean);
}
const specialNote = kind => `${KINDS[kind].name} wala hafta (${dayName(special(kind))}). ${KINDS[kind].name} special: ${giftText(kind)}`;

/* ---------- The salon's side: the gifts, whose day is coming, and the festival wish to send ---------- */
function wishText() {
  const today = nowIST().date, f = festNow() || FESTS.find(x => x.day >= today);
  return f ? `${festWish(f, today)}\n${f.line}\n\nWe Care Salon & Cosmetology Centre, Ashiyana\nBooking: ${APP_URL}` : '';
}
function wishCard() {
  const text = wishText();
  return text ? `<div class="card"><h3>Tyohaar ki wish sabko bhejein</h3><p class="wishbox">${esc(text)}</p><a class="btn" href="https://wa.me/?text=${encodeURIComponent(text)}" ${ext}>WhatsApp par bhejein</a>
    <p class="note">Sabko ek saath, free: WhatsApp Business → New broadcast → clients chunein → yeh message bhejein. Broadcast unhi ko pahunchta hai jinke phone mein salon ka number save hai.</p></div>` : '';
}
const previewCard = () => `<div class="card"><h3>Sajawat pehle se dekhein</h3><p class="note">Tyohaar ka naam dabayein, app waisa dikhega. Sirf isi phone par.</p><div class="chips wrap">${[...new Map(FESTS.map(f => [f.key, f])).values()]
  .map(f => `<button type="button" data-preview="${f.key}">${esc(f.name)}</button>`).join('')}</div></div>`;

// whose birthday or anniversary falls in the coming week, from the sheet's "Dates" tab
function comingDates(rows, today) {
  const out = [];
  for (const r of rows) for (const kind of Object.keys(KINDS)) {
    const [m, d] = String(r[kind] || '').split('-').map(Number);
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= monthDays(m))) continue;
    const date = nextDay({d, m}, today), away = daysBetween(today, date);
    if (away <= 7) out.push({...r, kind, date, away});
  }
  return out.sort((a, b) => a.away - b.away);
}
function ownerSpecial(data) {
  const gifts = data.gifts || {}, coming = comingDates(data.dates || [], nowIST().date);
  return `<form id="gf" class="card"><h3>Khaas din par kya dena hai</h3>${field('birthday', 'Birthday par', gifts.birthday || '', 'maxlength="80"')}${field('anniversary', 'Anniversary par', gifts.anniversary || '', 'maxlength="80"')}
      <button class="btn" type="submit">Save karein</button><p class="note">Jo yahan likhenge wahi client ko app mein dikhega.</p></form>
    <h2>Is hafte</h2>` + (coming.map(c => {
      const k = KINDS[c.kind], gift = gifts[c.kind];
      const msg = `Happy ${k.name} ${String(c.name).split(' ')[0]}! We Care Salon ki taraf se dher saari shubhkaamnayein. Aapke liye ${gift || 'hamari taraf se ek special service'}. Time book karein: ${APP_URL}`;
      return `<article class="card"><div class="top"><b>${esc(c.name)}</b><span>${c.away ? `${c.away} din mein` : 'Aaj'}</span></div><p>${k.name}: ${esc(niceDate(c.date))} · ${esc(c.phone)}</p><div class="acts"><a class="go" href="${wa('91' + String(c.phone).replace(/\D/g, '').slice(-10), msg)}" ${ext}>WhatsApp wish bhejein</a></div></article>`;
    }).join('') || '<p class="empty">Is hafte kisi ka birthday ya anniversary nahi hai.</p>') + wishCard() + previewCard();
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-calmove],[data-calday],[data-calset],[data-specialclear],[data-senddates]');
  if (!el) return;
  const d = el.dataset;
  if (d.senddates !== undefined) { store.set('datesdue', true); return sendDates(); }
  if (d.calmove) {
    const [y, m] = calMonth.split('-').map(Number), next = new Date(Date.UTC(y, m - 1 + Number(d.calmove), 1));
    calMonth = next.toISOString().slice(0, 7);
    calDay = '';
  } else if (d.calday) calDay = d.calday;
  else if (d.calset) { const [, m, day] = calDay.split('-').map(Number); return saveSpecial(d.calset, day, m); }
  else if (!confirmTap(el)) return;
  else { store.set(d.specialclear, null); store.set('datesdue', true); sendDates(); }
  calRedraw();
});
