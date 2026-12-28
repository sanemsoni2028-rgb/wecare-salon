/* Owner's "Chhutti" (a day or some times closed for booking) and "Yaad karein" (clients who have not come for a while).
   A closing travels in the sheet's Offers tab under the name below, so the sheet's code needs no change: it is taken
   out of the offers as soon as it arrives, and the sheet itself stops sending it once its day has passed. */
const CLOSED = 'BOOKING BAND';
let closed = null;   // read on first use: the store is set up by app.js, which loads after this file
const closings = () => closed ??= store.get('closed', []);
function setOffers(list) {
  const all = list || [];
  closed = all.filter(o => o.title === CLOSED);
  store.set('closed', closed);
  offers = all.filter(o => o.title !== CLOSED);
}
const closedOn = date => closings().filter(o => o.till === date);
const dayClosed = date => closedOn(date).some(o => !o.details);
const timesClosed = date => new Set(closedOn(date).flatMap(o => String(o.details).split(',')));
// what a client may choose: the salon's hours, less what has passed and what the owner has closed
function openSlots(date) {
  const all = dayClosed(date), some = timesClosed(date);
  return slots(date).map(s => ({...s, off:s.off || all || some.has(s.t)}));
}
function firstOpenDay(today) {
  for (let n = 0; n < 60; n++) if (openSlots(addDays(today, n)).some(s => !s.off)) return addDays(today, n);
  return today;
}

function ownerClosed() {
  const today = nowIST().date, list = [...closings()].filter(o => o.till >= today).sort((a, b) => a.till.localeCompare(b.till));
  return `<form id="cf" class="card" novalidate><h3>Booking band karein</h3><p class="note">Jis din ya time par salon booking nahi lena chahta, wo yahan chunein.</p>
      ${field('date', 'Tareekh', today, `type="date" min="${today}"`)}
      <label class="check"><input type="checkbox" name="whole" checked> Poora din band</label>
      <p class="note">Sirf kuch time band karna ho to upar wala tick hatayein aur time chunein.</p>
      <div class="ctimes">${slots(addDays(today, 1)).map(s => `<label><input type="checkbox" value="${s.t}"><span>${t12(s.t)}</span></label>`).join('')}</div>
      <button class="btn" type="submit">Band karein</button></form>
    <div class="card"><h3>Abhi band hai</h3>${list.length ? list.map(o => `<div class="crow"><span><b>${niceDate(o.till)}</b><small>${o.details ? o.details.split(',').map(t12).join(', ') : 'Poora din'}</small></span><button type="button" data-deloffer="${esc(o.id)}" data-unshut>Kholein</button></div>`).join('') : '<p class="note">Sab din khule hain.</p>'}</div>`;
}
async function closeSubmit(form, button) {
  const date = form.elements.date.value, whole = form.elements.whole.checked;
  const times = [...form.querySelectorAll('.ctimes input:checked')].map(i => i.value);
  if (!date || date < nowIST().date) return toast('Aaj ya aage ki tareekh chunein.');
  if (!whole && !times.length) return toast('Time chunein, ya "Poora din band" par tick karein.');
  button.disabled = true;
  if (!await ownerAction('addOffer', {offer:{title:CLOSED, details:whole ? '' : times.join(','), price:'', till:date}}, 'Booking band ho gayi')) button.disabled = false;
}

// clients whose last visit is old and who have nothing booked, the most recently missed first
function ownerMissed(all) {
  const today = nowIST().date, map = {};
  for (const b of all) {
    const phone = String(b.phone).replace(/\D/g, '');
    const c = map[phone] ||= {phone, name:b.name, last:'', coming:false};
    c.name = b.name;
    if (b.status === 'Completed' && b.date > c.last) c.last = b.date;
    if (['New', 'Confirmed'].includes(b.status) && b.date >= today) c.coming = true;
  }
  const days = d => Math.round((Date.parse(today) - Date.parse(d)) / 864e5);
  const list = Object.values(map).filter(c => c.last && !c.coming && days(c.last) >= 30).sort((a, b) => b.last.localeCompare(a.last));
  const text = c => `Hello ${c.name}, We Care Salon se. Aapko aaye kaafi din ho gaye, hum aapko yaad kar rahe hain. Apni booking yahan se karein: ${APP_URL}`;
  return `<p class="note">Jinki aakhri visit ko 30 din ya zyada ho gaye aur koi booking nahi hai.</p>` + (list.map(c => `<article class="card"><div class="top"><b>${esc(c.name)}</b><b>${days(c.last)} din</b></div><small>${esc(c.phone)} · aakhri visit ${niceDate(c.last)}</small>
    <div class="acts"><a class="go" href="${wa('91' + c.phone, text(c))}" ${ext}>WhatsApp par bulayein</a><a href="tel:+91${c.phone}">Call</a></div></article>`).join('') || '<p class="empty">Abhi aisa koi client nahi hai.</p>');
}
