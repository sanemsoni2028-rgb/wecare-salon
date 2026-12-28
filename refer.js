/* ---------- Dost bulaayein: the referral offer ----------
   A client's link carries their first name and the last 4 digits of their number. A friend who opens it and books
   sends that along with the booking. The salon counts friends from its own records; the app never counts for it. */
const REF_CODE = /^[\p{L}\p{M}]{1,20}-\d{4}$/u;
const refName = code => code.slice(0, -5);
const refLabel = code => `${refName(code)} (number …${code.slice(-4)})`;

function myRefCode() {
  const words = profile.name.trim().split(/\s+/).map(w => w.replace(/[^\p{L}\p{M}]/gu, '')).filter(Boolean);
  const first = (words.find(w => !/^(mr|mrs|ms|miss|dr|smt|km|sri|shri)$/i.test(w)) || words[0] || '').slice(0, 20);
  const phone = profile.phone.replace(/\D/g, '');
  return first && /[6-9]\d{9}$/.test(phone) ? `${first}-${phone.slice(-4)}` : '';
}

// run once as the app opens: remember who invited a new visitor, then tidy the address
function captureRef() {
  const code = (new URLSearchParams(location.search).get('ref') || '').trim();
  if (!code) return;
  history.replaceState(null, '', location.pathname + location.hash);
  if (REFER.on && REF_CODE.test(code) && !bookings.length && code !== myRefCode() && !store.get('ref', '')) store.set('ref', code);
}

// the invite travels with the friend's bookings until one big enough to count has carried it
function referralFor(b) {
  const code = store.get('ref', '');
  if (!REFER.on || !REF_CODE.test(code) || b.pass === 'visit' || code === myRefCode()) return '';
  return bookings.some(x => x.ref === code && x.status !== 'Cancelled' && x.total >= REFER.min) ? '' : code;
}

function invitedCard() {
  const code = store.get('ref', '');
  if (!REFER.on || !REF_CODE.test(code) || bookings.length) return '';
  return `<section><div class="card invited">${li('gift')}<span><b>${esc(refName(code))} ne aapko We Care bulaya hai</b><small>App se book karein, unka naam salon tak apne aap pahunch jayega.</small></span></div></section>`;
}

// poora offer ek line mein, jahan bhi dikhe
const referLine = () => `Aap ${REFER.need} naye dost ko refer karein aur wo minimum ${inr(REFER.min)}/- ki service lein, to aapko ${inr(REFER.reward)} tak ki service FREE.`;
const referTile = () => REFER.on ? `<a class="reftile" href="#refer"><i>${li('gift')}</i><span><b>${REFER.need} dost bulaayein</b><small>${referLine()}</small></span><em>›</em></a>` : '';

function referView() {
  if (!REFER.on) return home();
  const code = myRefCode();
  const steps = [['Apna link bhejein', 'WhatsApp par apne doston ko'], ['Dost service lein', `Har dost minimum ${inr(REFER.min)}/- ki service le`],
    [`${REFER.need} dost poore karein`, `${inr(REFER.reward)} tak ki ek service aapko free`]];
  const terms = ['Dost naye client hon, yaani We Care mein pehli baar aayein.', `Har dost ka bill minimum ${inr(REFER.min)}/- ho. Ek dost ek hi baar gina jaata hai.`,
    'Dost aapke link se book karein, ya salon mein aapka naam aur number batayein.', 'Ginti salon apne record se karta hai.'];
  view.innerHTML = bar('Dost bulaayein', '#home') + `
    <section><div class="card refhero"><i>${li('gift')}</i><h2>${REFER.need} dost bulaayein,<br>${inr(REFER.reward)} ki service FREE</h2><p>${referLine()}</p></div></section>
    <section><ol class="how">${steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol></section>
    <section>${code ? `<div class="card"><h3>Aapka link taiyaar hai</h3><p class="note">Is link se aaye dost ki booking ke saath aapka naam salon tak jaata hai.</p>
        <button type="button" class="btn" data-refwa>WhatsApp par dost ko bhejein</button><button type="button" class="btn line" data-refcopy>Link copy karein</button></div>`
      : `<form id="mf" class="card"><h3>Apna link banayein</h3>${field('name', 'Aapka naam', profile.name, 'maxlength="60" autocomplete="name"')}${field('phone', 'Mobile number', profile.phone, 'type="tel" inputmode="numeric" maxlength="16" autocomplete="tel"')}<button class="btn" type="submit">Mera link banayein</button></form>`}
      <p class="note">Link mein aapka pehla naam aur number ke aakhri 4 ank jaate hain, taaki salon aapko pehchaan sake.</p>
      ${code ? `<a class="btn line" href="${wa(SALON.whatsapp, `Hello We Care Salon, meri referral ginti batayein. ${refLabel(code)}`)}" ${ext}>Salon se apni ginti puchein</a>` : ''}</section>
    <section><div class="card doc"><h3>Shartein</h3><ul>${terms.map(x => `<li>${x}</li>`).join('')}</ul></div></section>`;
}

function submitReferral(values) {
  const name = values.name.trim(), phone = values.phone.replace(/\D/g, '').slice(-10);
  if (!/\p{L}/u.test(name)) return toast('Apna naam likhein');
  if (!/^[6-9]\d{9}$/.test(phone)) return toast('10 ank ka sahi mobile number likhein');
  profile = {...profile, name, phone};
  store.set('profile', profile);
  referView();
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-refwa],[data-refcopy]');
  const code = el && myRefCode();
  if (!code) return;
  const url = APP_URL + '?ref=' + encodeURIComponent(code);
  if (el.dataset.refcopy !== undefined) return void (navigator.clipboard ? navigator.clipboard.writeText(url).then(() => toast('Link copy ho gaya'), () => toast(url)) : toast(url));
  window.open('https://wa.me/?text=' + encodeURIComponent('We Care Salon, Ashiyana try karein! Rate dekhein aur is link se book karein:\n' + url), '_blank', 'noopener');
});
