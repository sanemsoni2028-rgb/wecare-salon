/* ---------- Khelo aur jaano: the 7 din Glow Challenge and the Skin Quiz ----------
   Everyday care habits, not medical advice. Challenge progress stays on this phone, and one day can be finished per date.
   The quiz suggests services from the rate list, with reasons from the salon booklet and the brands' own pages. */
const GLOW_DAYS = [
  ['Paani aur safai', ['8 glass paani piyein', 'Chehra din mein do baar dhoyein', 'Raat ko make-up hata kar soyein']],
  ['Dhoop se bachav', ['Bahar jaane se 15 minute pehle sunscreen lagayein', 'Chehre par baar-baar haath na lagayein', 'Koi ek phal khayein']],
  ['Baalon ki care', ['Tel se baalon ki halki maalish karein', 'Halke shampoo se baal dhoyein', 'Geele baalon ko ragdein nahi']],
  ['Achhi neend', ['Sone se pehle moisturiser lagayein', 'Phone jaldi rakh kar 7–8 ghante soyein', 'Takiye ka cover badlein']],
  ['Haath aur pair', ['Haath-pair par cream lagayein', 'Nakhun saaf karein', 'Paani ki botal saath rakhein']],
  ['Honth aur aankhein', ['Lip balm lagayein', 'Screen se thodi der break lein', 'Aankhon par thande kheere ke slice rakhein']],
  ['Khud ke liye time', ['10 minute walk ya yoga karein', 'Chehre ki halke haathon se maalish karein', 'Apni agli salon visit plan karein']]
];
const PLAY_ICONS = {
  spark:'<path d="M11 3l1.800 5.200L18 10l-5.200 1.800L11 17l-1.800-5.200L4 10l5.200-1.800zM18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>',
  face:'<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1 1.300 2.200 2 3.500 2s2.500-.7 3.500-2M9 9.500h.010M15 9.500h.010"/>',
  star:'<path d="M12 3l2.600 5.600 6.100.7-4.500 4.200 1.200 6L12 16.500l-5.400 3 1.200-6-4.500-4.200 6.100-.7z"/>'
};
const playIcon = n => `<svg class="li" viewBox="0 0 24 24" aria-hidden="true">${PLAY_ICONS[n]}</svg>`;

/* ---------- Glow Challenge ---------- */
function glowState() {
  const s = store.get('glow', {}), today = nowIST().date;
  const done = Array.isArray(s.done) ? s.done.slice(0, GLOW_DAYS.length) : [];
  const ticks = s.date === today && Array.isArray(s.ticks) ? s.ticks : [];
  return {done, ticks, today, doneToday:done.includes(today)};
}

function playTiles() {
  const g = glowState(), n = g.done.length;
  const status = n >= GLOW_DAYS.length ? 'Poora ho gaya! ★' : !n ? 'Shuru karein ›' : g.doneToday ? `Day ${n}/7 ho gaya ✓` : `Day ${n + 1}/7 baaki hai ›`;
  return `<section class="band"><h2>Khelo aur jaano</h2><div class="playtiles">
    <a class="ptile" href="#glow"><i>${playIcon('spark')}</i><b>7 din Glow Challenge</b><small>${status}</small></a>
    <a class="ptile alt" href="#quiz"><i>${playIcon('face')}</i><b>Skin Quiz</b><small>Aapke liye kya sahi? ›</small></a></div></section>`;
}

// a daily nudge in the phone's own calendar, from tomorrow, for the days that are left
function glowReminder(left) {
  const day = addDays(nowIST().date, 1).replace(/-/g, '');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('We Care Glow Challenge') +
    `&dates=${day}T090000/${day}T091500&ctz=Asia/Kolkata&recur=` + encodeURIComponent(`RRULE:FREQ=DAILY;COUNT=${left}`) +
    '&details=' + encodeURIComponent('Aaj ke 3 chhote kaam: ' + APP_URL + '#glow');
}

function glowView() {
  const g = glowState(), n = g.done.length, over = n >= GLOW_DAYS.length;
  const day = over ? GLOW_DAYS.length - 1 : g.doneToday ? n - 1 : n;
  const [title, tasks] = GLOW_DAYS[day];
  const dots = `<ol class="gdots" aria-label="${n} of 7 din poore">${GLOW_DAYS.map((_, i) => `<li class="${i < n ? 'ok' : i === n && !g.doneToday ? 'now' : ''}">${i < n ? '✓' : i + 1}</li>`).join('')}</ol>`;
  const body = over ? `<div class="card glowwin"><i>${playIcon('star')}</i><h2>Badhai ho! Aap Glow Star hain</h2>
      <p>Saaton din poore kiye, ${niceDate(g.done[0])} se ${niceDate(g.done[n - 1])} tak.</p>
      ${GLOW.reward ? `<p class="greward">Salon mein yeh screen dikhaiye aur paaiye: <b>${esc(GLOW.reward)}</b></p>` : ''}
      <button type="button" class="btn" data-glowshare>Saheliyon ko challenge bhejein</button>
      <a class="btn line" href="#home">Apni glow ke liye service chunein</a>
      <button type="button" class="linkbtn" data-glowrestart>Dobara shuru karein</button></div>`
    : `<div class="card glowday"><b class="gtitle">Day ${day + 1} · ${title}</b>
      ${tasks.map((t, i) => { const on = g.doneToday || g.ticks.includes(i); return `<button type="button" class="gtask${on ? ' on' : ''}" data-glowtick="${i}" aria-pressed="${on}" ${g.doneToday ? 'disabled' : ''}><i>${on ? '✓' : ''}</i><span>${t}</span></button>`; }).join('')}
      ${g.doneToday ? `<p class="gdone">Aaj ka challenge ho gaya! Kal Day ${n + 1} khulega.</p>` : '<p class="note">Jo kaam ho jaye, us par tap karein. Teeno hote hi din poora.</p>'}</div>
      <a class="btn line" href="${glowReminder(GLOW_DAYS.length - n)}" ${ext}>Roz yaad dilayein</a>
      <button type="button" class="btn line" data-glowshare>Saheliyon ko bhi bulayein</button>`;
  view.innerHTML = bar('Glow Challenge', '#home') + `<section><div class="card glowhead"><h2>7 din, roz 3 chhote kaam</h2><p>Din chhoot jaye to koi baat nahi, agli baar wahin se jaari rahega.</p>${dots}</div></section><section>${body}</section>`;
}

function glowTick(i) {
  const g = glowState();
  if (g.doneToday || g.done.length >= GLOW_DAYS.length) return;
  const ticks = g.ticks.includes(i) ? g.ticks.filter(x => x !== i) : [...g.ticks, i];
  const full = ticks.length === GLOW_DAYS[g.done.length][1].length;
  const done = full ? [...g.done, g.today] : g.done;
  store.set('glow', {done, date:g.today, ticks});
  glowView();
  if (!full) return;
  const last = done.length >= GLOW_DAYS.length;
  play(last ? 'party' : 'booked');
  if (last) { window.scrollTo(0, 0); FX.ribbon('GLOW STAR', 'Saaton din poore!'); FX.poppers(); } else { FX.confetti(); toast(`Day ${done.length} poora! Kal milte hain`); }
}

function glowShare() {
  const n = glowState().done.length;
  const text = n >= GLOW_DAYS.length ? 'Maine We Care Salon ka 7 din Glow Challenge poora kiya! Aap bhi try karein:' : 'We Care Salon ka 7 din Glow Challenge, mere saath karein:';
  const url = APP_URL + '#glow';
  const viaWhatsApp = () => window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
  if (!navigator.share) return viaWhatsApp();
  navigator.share({title:'Glow Challenge', text, url}).catch(e => { if (e.name !== 'AbortError') viaWhatsApp(); });
}

/* ---------- Skin Quiz ---------- */
const QUIZ = [
  {q:'Aapki skin kaisi hai?', a:[['oily', 'Oily (chipchipi)'], ['dry', 'Dry (rookhi)'], ['normal', 'Normal ya mixed'], ['sensitive', 'Sensitive (jaldi lal hoti hai)']]},
  {q:'Sabse zyada kya theek karna hai?', a:[['tan', 'Tanning'], ['acne', 'Pimples / acne'], ['spots', 'Daag-dhabbe'], ['dull', 'Dull, thaki skin'], ['lines', 'Fine lines'], ['bride', 'Shaadi ya function ka glow']]},
  {q:'Budget kitna hai?', a:[['low', '₹1,000 tak'], ['mid', '₹2,500 tak'], ['any', 'Budget ki fikr nahi']]}
];
// [name in the rate list, why, strong]. Strong (peels, laser, needles) is left out for sensitive skin.
const QUIZ_PICKS = {
  tan:[['Face (Raga)', 'D-Tan pack, tanning ke liye'], ['Glow Peel', 'Tanned aur uneven skin ke liye', true], ['Kanpeki Anti-Tan Facial', 'Brand ke mutabik tanned, dhoop se thaki skin ke liye']],
  acne:[['Regular', 'Clean-up: pores ki safai'], ['Acne Peel', 'Oily, acne wali skin ke liye', true], ['Carbon Laser', 'Oily skin aur khule pores ke liye', true], ['8 in 1 Medicated Facial', 'Band pores aur acne wali skin ke liye']],
  spots:[['Glow Peel', 'Uneven skin tone ke liye', true], ['Blemishes Peel', 'Daag aur pigmentation ke liye', true], ['Meso Therapy', 'Pigmentation aur uneven tone ke liye', true]],
  dull:[['Fruits Regular', 'Fruit facial, taazgi ke liye'], ['Hydra Facial – Basic', 'Dull, thaki skin ko nami aur glow'], ['O3 Shine & Glow', 'Brand ke mutabik turant glow'], ['Kanpeki Glass Glow Korean Facial', 'Brand ke mutabik dull, rookhi skin ke liye']],
  lines:[['O3 Youthful', 'Brand ke mutabik fine lines ke liye (25+ umar)'], ['Meso Therapy', 'Shuruaati fine lines ke liye', true], ['Face PRP Treatment', 'Shuruaati fine lines ke liye', true]],
  bride:[['Bridal Glow', 'Shaadi-function wala facial'], ['Kanpeki Bridal Facial', 'Brand ke mutabik bridal glow, tan aur dullness ke liye'], ['Hydra Facial – Basic', 'Function se pehle nami aur glow']]
};
let quiz = [];

function quizPicks() {
  const [skin, concern, budget] = quiz;
  let list = QUIZ_PICKS[concern] || [];
  if (skin === 'dry' && !['acne', 'spots'].includes(concern)) list = [['Hydra Facial – Basic', 'Rookhi, pyaasi skin ko nami'], ...list.filter(x => x[0] !== 'Hydra Facial – Basic')];
  if (skin === 'sensitive') list = list.filter(x => !x[2]);
  const items = list.map(([name, why]) => ({i:Object.values(ITEMS).find(x => x.label === name), why})).filter(x => x.i);
  const limit = budget === 'low' ? 1000 : budget === 'mid' ? 2500 : Infinity;
  const fit = items.filter(x => x.i.price <= limit);
  return fit.length ? {list:fit.slice(0, 3), over:false} : {list:[...items].sort((a, b) => a.i.price - b.i.price).slice(0, 2), over:items.length > 0};
}

function quizView() {
  const step = quiz.length;
  if (step < QUIZ.length) {
    const {q, a} = QUIZ[step];
    view.innerHTML = bar('Skin Quiz', '#home') + `<section><div class="card quizcard"><div class="qbar"><i style="width:${(step + 1) / QUIZ.length * 100}%"></i></div>
      <small>Sawal ${step + 1} of ${QUIZ.length}</small><h2>${q}</h2>${a.map(([k, label]) => `<button type="button" class="qopt" data-quiz="${k}">${label}</button>`).join('')}
      ${step ? '<button type="button" class="linkbtn" data-quizback>‹ Pichla sawal</button>' : ''}</div></section>`;
    return;
  }
  const {list, over} = quizPicks(), label = n => QUIZ[n].a.find(x => x[0] === quiz[n])[1];
  const ask = `Hello We Care Salon, skin quiz: meri skin ${label(0)}, pareshani ${label(1)}. Mere liye kya sahi rahega?`;
  view.innerHTML = bar('Skin Quiz', '#home') + `<section><div class="card quizcard"><small>${esc(label(0))} · ${esc(label(1))}</small><h2>${list.length ? 'Aapke liye yeh sahi lagte hain' : 'Aapke liye salon se salah lena sahi rahega'}</h2>
      ${over ? '<p class="note">Is budget mein seedha option nahi mila. Sabse kam rate wale yeh hain:</p>' : ''}
      ${quiz[0] === 'sensitive' ? '<p class="note">Sensitive skin ke liye pehle 24 ghante ka patch test karayein.</p>' : ''}
      ${quiz[1] === 'bride' ? '<p class="note">Koi naya facial pehli baar ho to function se kaafi pehle karayein.</p>' : ''}
      ${quiz[1] === 'acne' ? '<p class="note">Pimples pake hue hon to pehle salon ko dikhayein.</p>' : ''}</div></section>
    ${list.length ? `<section>${list.map(x => `<div class="qpick"><p>${esc(x.why)}</p>${row(x.i, true)}</div>`).join('')}</section>` : ''}
    <section><a class="btn" href="${wa(SALON.whatsapp, ask)}" ${ext}>Salon se WhatsApp par puchein</a><button type="button" class="btn line" data-quizagain>Quiz dobara karein</button>
      <p class="note">Yeh sirf shuruaati sujhav hai, ilaaj nahi. Allergy, pregnancy ya skin ki dawai ho to salon ko pehle batayein.</p></section>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-glowtick],[data-glowshare],[data-glowrestart],[data-quiz],[data-quizback],[data-quizagain]');
  if (!el) return;
  const d = el.dataset;
  if (d.glowtick !== undefined) glowTick(Number(d.glowtick));
  else if (d.glowshare !== undefined) glowShare();
  else if (d.glowrestart !== undefined) { if (confirmTap(el)) { store.set('glow', {}); glowView(); window.scrollTo(0, 0); } }
  else {
    if (d.quiz !== undefined) quiz.push(d.quiz);
    else if (d.quizback !== undefined) quiz.pop();
    else quiz = [];
    quizView();
    window.scrollTo(0, 0);
    if (quiz.length === QUIZ.length) { play('chime'); FX.confetti(); }
  }
});
