/* ---------- Khelo aur jaano: the 7 din Glow Challenge and the Skin and Hair Quizzes ----------
   Everyday care habits, not medical advice. Challenge progress stays on this phone, and one day can be finished per date.
   The quizzes suggest services from the rate list; reasons come from the salon booklet, the brands' pages and
   what each treatment is generally done for. */
const GLOW_DAYS = [
  ['Paani aur safai', ['8 glass paani piyein', 'Chehra din mein do baar dhoyein', 'Raat ko make-up hata kar soyein'], 'Paani kam ho to skin rookhi lag sakti hai.'],
  ['Dhoop se bachav', ['Bahar jaane se 15 minute pehle sunscreen lagayein', 'Chehre par baar-baar haath na lagayein', 'Koi ek phal khayein'], 'Sunscreen badalon wale din bhi lagayein.'],
  ['Baalon ki care', ['Tel se baalon ki halki maalish karein', 'Halke shampoo se baal dhoyein', 'Geele baalon ko ragdein nahi'], 'Geele baal zyada aasani se tootte hain.'],
  ['Achhi neend', ['Sone se pehle moisturiser lagayein', 'Phone jaldi rakh kar 7–8 ghante soyein', 'Takiye ka cover badlein'], 'Saaf takiya cover chehre ke liye achha hai.'],
  ['Haath aur pair', ['Haath-pair par cream lagayein', 'Nakhun saaf karein', 'Paani ki botal saath rakhein'], 'Sunscreen haathon par lagana na bhoolein.'],
  ['Honth aur aankhein', ['Lip balm lagayein', 'Screen se thodi der break lein', 'Aankhon par thande kheere ke slice rakhein'], 'Honth chaatne se aur rookhe ho jaate hain.'],
  ['Khud ke liye time', ['10 minute walk ya yoga karein', 'Chehre ki halke haathon se maalish karein', 'Apni agli salon visit plan karein'], 'Apne liye nikala time bhi care hai.']
];
const GLOW_BADGES = [[1, 'Shuruaat'], [3, 'Glow Getter'], [7, 'Glow Star']];
const PLAY_ICONS = {
  spark:'<path d="M11 3l1.800 5.200L18 10l-5.200 1.800L11 17l-1.800-5.200L4 10l5.200-1.800zM18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>',
  face:'<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1 1.300 2.200 2 3.500 2s2.500-.7 3.500-2M9 9.500h.010M15 9.500h.010"/>',
  hair:'<circle cx="6" cy="7" r="2.800"/><circle cx="6" cy="17" r="2.800"/><path d="M8.300 8.600L20 17.500M8.300 15.400L20 6.500"/>',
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
  return `<section class="band"><h2>Khelo aur jaano</h2>${referTile()}${wedding()?.left >= 0 ? '' : brideTile()}<div class="playtiles">
    <a class="ptile" href="#glow"><i>${playIcon('spark')}</i><b>7 din Glow Challenge</b><small>${status}</small></a>
    <a class="ptile alt" href="#quiz" data-quizhub><i>${playIcon('face')}</i><b>Skin &amp; Hair Quiz</b><small>Aapke liye kya sahi? ›</small></a></div></section>`;
}

// a daily nudge in the phone's own calendar, from tomorrow, for the days that are left
function glowReminder(left) {
  const day = addDays(nowIST().date, 1).replace(/-/g, '');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('We Care Glow Challenge') +
    `&dates=${day}T090000/${day}T091500&ctz=Asia/Kolkata&recur=` + encodeURIComponent(`RRULE:FREQ=DAILY;COUNT=${left}`) +
    '&details=' + encodeURIComponent('Aaj ke 3 chhote kaam: ' + APP_URL + '#glow');
}

function glowRing(n, part) {
  const c = 2 * Math.PI * 52, frac = Math.min(1, (n + part) / GLOW_DAYS.length);
  return `<div class="gring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - frac)).toFixed(1)}"/></svg><span><b>${n}</b><small>/7 din</small></span></div>`;
}

function glowView() {
  const g = glowState(), n = g.done.length, over = n >= GLOW_DAYS.length;
  const day = over ? GLOW_DAYS.length - 1 : g.doneToday ? n - 1 : n;
  const [title, tasks, tip] = GLOW_DAYS[day];
  const head = `<div class="card glowhead">${glowRing(n, over || g.doneToday ? 0 : g.ticks.length / tasks.length)}<div><h2>Roz 3 chhote kaam</h2><p>Din chhoot jaye to koi baat nahi, wahin se jaari rahega.</p></div></div>
    <div class="gbadges">${GLOW_BADGES.map(([d, name]) => `<div class="${n >= d ? 'ok' : ''}"><i>${playIcon('star')}</i><b>${name}</b><small>Day ${d}</small></div>`).join('')}</div>`;
  const body = over ? `<div class="card glowwin"><h2>Badhai ho! Aap Glow Star hain</h2>
      <img class="gcert" alt="Aapka Glow Star certificate" hidden>
      ${GLOW.reward ? `<p class="greward">Salon mein yeh screen dikhaiye aur paaiye: <b>${esc(GLOW.reward)}</b></p>` : ''}
      <button type="button" class="btn" data-glowcard>Certificate share karein</button>
      <a class="btn line" href="#home">Apni glow ke liye service chunein</a>
      <button type="button" class="linkbtn" data-glowrestart>Dobara shuru karein</button></div>${referTile()}`
    : `<div class="card glowday"><b class="gtitle">Day ${day + 1} · ${title}</b>
      ${tasks.map((t, i) => { const on = g.doneToday || g.ticks.includes(i); return `<button type="button" class="gtask${on ? ' on' : ''}" data-glowtick="${i}" aria-pressed="${on}" ${g.doneToday ? 'disabled' : ''}><i>${on ? '✓' : ''}</i><span>${t}</span></button>`; }).join('')}
      ${g.doneToday ? `<p class="gdone">Aaj ka challenge ho gaya! Kal Day ${n + 1} khulega.</p>` : '<p class="note">Jo kaam ho jaye, us par tap karein. Teeno hote hi din poora.</p>'}
      <p class="gtip">${playIcon('spark')}<span><b>Aaj ka tip:</b> ${tip}</span></p></div>
      <a class="btn line" href="${glowReminder(GLOW_DAYS.length - n)}" ${ext}>Roz yaad dilayein</a>
      <button type="button" class="btn line" data-glowshare>Saheliyon ko bhi bulayein</button>`;
  view.innerHTML = bar('Glow Challenge', '#home') + `<section>${head}</section><section>${body}</section>`;
  if (over) showCertificate(g);
}

function glowTick(i, el) {
  const g = glowState();
  if (g.doneToday || g.done.length >= GLOW_DAYS.length) return;
  const adding = !g.ticks.includes(i), at = el.getBoundingClientRect();
  const ticks = adding ? [...g.ticks, i] : g.ticks.filter(x => x !== i);
  const full = ticks.length === GLOW_DAYS[g.done.length][1].length;
  const done = full ? [...g.done, g.today] : g.done;
  store.set('glow', {done, date:g.today, ticks});
  glowView();
  if (adding) FX.burst(at.left + 30, at.top + at.height / 2, 'sparkle', 8);
  if (!full) return;
  const badge = GLOW_BADGES.find(([d]) => d === done.length);
  play(done.length >= GLOW_DAYS.length ? 'party' : 'booked');
  if (done.length >= GLOW_DAYS.length) { window.scrollTo(0, 0); FX.ribbon('GLOW STAR', 'Saaton din poore!'); FX.poppers(); }
  else { FX.confetti(); if (badge) FX.ribbon(badge[1].toUpperCase(), 'Naya badge mila!'); else toast(`Day ${done.length} poora! Kal milte hain`); }
}

function glowShare() {
  const text = 'We Care Salon ka 7 din Glow Challenge, mere saath karein:', url = APP_URL + '#glow';
  const viaWhatsApp = () => window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
  if (!navigator.share) return viaWhatsApp();
  navigator.share({title:'Glow Challenge', text, url}).catch(e => { if (e.name !== 'AbortError') viaWhatsApp(); });
}

/* The Glow Star certificate: a picture drawn on this phone, to keep or share */
let certBlob = null;
async function drawCertificate(g) {
  try { await Promise.all([document.fonts.load('800 60px "Plus Jakarta Sans"'), document.fonts.load('500 150px Playfair')]); } catch { /* system fonts */ }
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 1080; c.height = 1350;
  const sans = (w, size) => `${w} ${size}px "Plus Jakarta Sans", sans-serif`;
  const center = (text, y, font, color) => { x.font = font; x.fillStyle = color; x.fillText(text, 540, y, 900); };
  x.textAlign = 'center';
  x.fillStyle = '#2f3626'; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = '#d9b25f'; x.lineWidth = 8; x.strokeRect(36, 36, 1008, 1278); x.lineWidth = 2; x.strokeRect(58, 58, 964, 1234);
  center('WE CARE SALON', 170, sans(800, 62), '#fff');
  center('& COSMETOLOGY CENTRE', 224, sans(700, 30), '#c9d3c2');
  x.beginPath();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 62 : 140, a = -Math.PI / 2 + k * Math.PI / 5;
    x[k ? 'lineTo' : 'moveTo'](540 + r * Math.cos(a), 450 + r * Math.sin(a));
  }
  x.closePath(); x.fillStyle = '#e9c46a'; x.fill();
  center('Glow Star', 750, '500 156px Playfair, serif', '#fff');
  if (profile.name.trim()) center(profile.name.trim(), 865, sans(800, 64), '#e9c46a');
  center('7 din ka Glow Challenge poora kiya', 965, sans(700, 44), '#fff');
  center(`${niceDate(g.done[0])} – ${niceDate(g.done[g.done.length - 1])}`, 1030, sans(600, 34), '#c9d3c2');
  center(`Ashiyana, Lucknow · @${SALON.instagram}`, 1240, sans(700, 34), '#c9d3c2');
  return new Promise(done => c.toBlob(done, 'image/png'));
}
async function showCertificate(g) {
  certBlob = null;
  const blob = await drawCertificate(g), img = $('.gcert');
  certBlob = blob;
  if (!img || !blob) return;
  img.onload = () => URL.revokeObjectURL(img.src);
  img.src = URL.createObjectURL(blob);
  img.hidden = false;
}
function shareCertificate() {
  if (!certBlob) return toast('Ek second, certificate ban raha hai');
  const file = new File([certBlob], 'glow-star.png', {type:'image/png'});
  const save = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(certBlob); a.download = 'glow-star.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Certificate save ho gaya');
  };
  if (!navigator.canShare?.({files:[file]})) return save();
  navigator.share({files:[file], text:'Maine We Care Salon ka 7 din Glow Challenge poora kiya! Aap bhi try karein: ' + APP_URL + '#glow'})
    .catch(e => { if (e.name !== 'AbortError') save(); });
}

/* ---------- Skin and Hair Quizzes ---------- */
const QUIZZES = {
  skin:{title:'Skin Quiz', icon:'face', about:'Facial aur skin treatment', limits:{low:1000, mid:2500}, q:[
    {q:'Aapki skin kaisi hai?', a:[['oily', 'Oily', 'Jaldi chipchipi ho jaati hai'], ['dry', 'Dry', 'Rookhi, khinchi-khinchi'], ['normal', 'Normal ya mixed', 'Zyada dikkat nahi'], ['sensitive', 'Sensitive', 'Jaldi lal ho jaati hai']]},
    {q:'Sabse zyada kya theek karna hai?', a:[['tan', 'Tanning'], ['acne', 'Pimples / acne'], ['spots', 'Daag-dhabbe'], ['dull', 'Dull, thaki skin'], ['lines', 'Fine lines'], ['bride', 'Shaadi ya function ka glow']]},
    {q:'Budget kitna hai?', a:[['low', '₹1,000 tak'], ['mid', '₹2,500 tak'], ['any', 'Budget ki fikr nahi']]}
  ]},
  hair:{title:'Hair Quiz', icon:'hair', about:'Hair treatment aur spa', limits:{low:1000, mid:2000}, q:[
    {q:'Baalon ki sabse badi pareshani?', a:[['frizz', 'Frizzy, ulajhte hain'], ['dry', 'Rookhe aur bejaan'], ['damaged', 'Colour ya heat se damaged'], ['curly', 'Ghungrale, seedhe chahiye'], ['dull', 'Chamak nahi hai'], ['dandruff', 'Dandruff ya khujli']]},
    {q:'Baalon par colour ya koi chemical treatment karwaya hai?', a:[['yes', 'Haan'], ['no', 'Nahi']]},
    {q:'Budget kitna hai?', a:[['low', '₹1,000 tak'], ['mid', '₹2,000 tak'], ['any', 'Budget ki fikr nahi']]}
  ]}
};
// [name in the rate list, why, strong]. Strong ones are left out for sensitive skin, or for hair already treated.
const HYDRA = ['Hydra Facial – Basic', 'Rookhi, pyaasi skin ko nami'];
const QUIZ_PICKS = {
  skin:{
    tan:[['Face (Raga)', 'D-Tan pack, tanning ke liye'], ['Glow Peel', 'Tanned aur uneven skin ke liye', true], ['Kanpeki Anti-Tan Facial', 'Brand ke mutabik tanned, dhoop se thaki skin ke liye']],
    acne:[['Regular', 'Clean-up: pores ki safai'], ['Acne Peel', 'Oily, acne wali skin ke liye', true], ['Carbon Laser', 'Oily skin aur khule pores ke liye', true], ['8 in 1 Medicated Facial', 'Band pores aur acne wali skin ke liye']],
    spots:[['Glow Peel', 'Uneven skin tone ke liye', true], ['Blemishes Peel', 'Daag aur pigmentation ke liye', true], ['Meso Therapy', 'Pigmentation aur uneven tone ke liye', true]],
    dull:[['Fruits Regular', 'Fruit facial, taazgi ke liye'], ['Hydra Facial – Basic', 'Dull, thaki skin ko nami aur glow'], ['O3 Shine & Glow', 'Brand ke mutabik turant glow'], ['Kanpeki Glass Glow Korean Facial', 'Brand ke mutabik dull, rookhi skin ke liye']],
    lines:[['O3 Youthful', 'Brand ke mutabik fine lines ke liye (25+ umar)'], ['Meso Therapy', 'Shuruaati fine lines ke liye', true], ['Face PRP Treatment', 'Shuruaati fine lines ke liye', true]],
    bride:[['Bridal Glow', 'Shaadi-function wala facial'], ['Kanpeki Bridal Facial', 'Brand ke mutabik bridal glow, tan aur dullness ke liye'], ['Hydra Facial – Basic', 'Function se pehle nami aur glow']]
  },
  hair:{
    frizz:[['Regular · Hair Spa', 'Hair spa: baalon ko nami'], ['Glass Treatment', 'Frizz kam karne aur chamak ke liye'], ['Keratin Treatment', 'Frizzy baalon ko smooth karne ke liye'], ['Nanoplastia', 'Wavy ya frizzy baalon ke liye']],
    dry:[['Regular · Hair Spa', 'Hair spa: rookhe baalon ko nami'], ['Matrix · Hair Spa', 'Hair spa: conditioning aur poshan'], ['Keratin Treatment', 'Rookhe, khurdure baalon ke liye']],
    damaged:[['Hair Spa Treatment', 'Damaged baalon ko poshan'], ['Olaplex Treatment', 'Colour ya bleach se tootte baalon ke liye']],
    curly:[['Rebonding', 'Baal seedhe karne ke liye', true], ['Nanoplastia', 'Wavy baalon ko seedha aur smooth']],
    dull:[['Regular · Hair Spa', 'Hair spa se taazgi'], ['Glass Treatment', 'Chamak ke liye'], ['Nanoplastia', 'Dull baalon ko smooth aur chamakdaar']],
    dandruff:[['High Frequency Dandruff Treatment', 'Dandruff aur khujli wali scalp ke liye']]
  }
};
const QUIZ_TIPS = {
  skin:{oily:['Din mein do baar halke face wash se chehra dhoyein', 'Oil-free moisturiser lagayein, chhodein nahi'],
    dry:['Bahut garam paani se chehra na dhoyein', 'Dhone ke turant baad moisturiser lagayein'],
    normal:['Subah-shaam halka cleanser aur moisturiser', 'Hafte mein ek baar halka scrub'],
    sensitive:['Khushbu (fragrance) wale product se bachein', 'Zor se scrub na karein']},
  hair:{frizz:['Geele baalon ko taulie se ragdein nahi, dabakar sukhayein', 'Chaude daanton wali kanghi use karein'],
    dry:['Har shampoo ke baad conditioner lagayein', 'Bahut garam paani se baal na dhoyein'],
    damaged:['Straightener aur dryer kam use karein', 'Heat se pehle heat protectant lagayein'],
    curly:['Treatment ke baad salon ki batayi care zaroor follow karein', 'Kuch din baalon ko zor se na baandhein'],
    dull:['Conditioner lambai par lagayein, jad par nahi', 'Heat styling kam karein'],
    dandruff:['Dandruff wale shampoo se baal dhoyein', 'Khujli ya lali zyada ho to doctor ko dikhayein']}
};
let quiz = {type:'', a:[]};

function quizPicks() {
  const {type, a:[first, second, budget]} = quiz, concern = type === 'skin' ? second : first;
  let list = QUIZ_PICKS[type][concern] || [];
  if (type === 'skin' && first === 'dry' && !['acne', 'spots'].includes(concern)) list = [HYDRA, ...list.filter(x => x[0] !== HYDRA[0])];
  if (type === 'skin' ? first === 'sensitive' : second === 'yes') list = list.filter(x => !x[2]);
  const items = list.map(([name, why]) => ({i:Object.values(ITEMS).find(x => x.label === name), why})).filter(x => x.i);
  const limit = QUIZZES[type].limits[budget] || Infinity;
  const fit = items.filter(x => x.i.price <= limit);
  return fit.length ? {list:fit.slice(0, 3), over:false} : {list:[...items].sort((x, y) => x.i.price - y.i.price).slice(0, 2), over:items.length > 0};
}

function quizView() {
  const def = QUIZZES[quiz.type];
  if (!def) {
    view.innerHTML = bar('Quiz', '#home') + `<section><h2>Kis cheez ke liye salah chahiye?</h2><div class="quizhub">${Object.entries(QUIZZES).map(([k, q]) =>
      `<button type="button" data-quiztype="${k}"><i>${playIcon(q.icon)}</i><span><b>${q.title}</b><small>${q.about} · ${q.q.length} sawal</small></span><em>›</em></button>`).join('')}</div></section>`;
    return;
  }
  const step = quiz.a.length;
  if (step < def.q.length) {
    const {q, a} = def.q[step];
    view.innerHTML = bar(def.title, '#home') + `<section><div class="card quizcard"><div class="qbar"><i style="width:${(step + 1) / def.q.length * 100}%"></i></div>
      <small>Sawal ${step + 1} of ${def.q.length}</small><h2>${q}</h2>${a.map(([k, label, hint]) => `<button type="button" class="qopt" data-quiz="${k}">${label}${hint ? `<small>${hint}</small>` : ''}</button>`).join('')}
      <button type="button" class="linkbtn" data-quizback>‹ Peeche</button></div></section>`;
    return;
  }
  const skin = quiz.type === 'skin', {list, over} = quizPicks();
  const label = n => def.q[n].a.find(x => x[0] === quiz.a[n])[1];
  const chips = skin ? [`${label(0)} skin`, label(1)] : [label(0), ...(quiz.a[1] === 'yes' ? ['Colour / treated baal'] : [])];
  const tips = QUIZ_TIPS[quiz.type][quiz.a[0]] || [];
  const note = skin ? [quiz.a[0] === 'sensitive' && 'Sensitive skin ke liye pehle 24 ghante ka patch test karayein.',
      quiz.a[1] === 'bride' && 'Koi naya facial pehli baar ho to function se kaafi pehle karayein.', quiz.a[1] === 'acne' && 'Pimples pake hue hon to pehle salon ko dikhayein.']
    : [quiz.a[1] === 'yes' && 'Purane colour ya treatment ke baare mein salon ko pehle batayein.'];
  const ask = skin ? `Hello We Care Salon, skin quiz: meri skin ${label(0)}, pareshani ${label(1)}. Mere liye kya sahi rahega?`
    : `Hello We Care Salon, hair quiz: ${label(0)}${quiz.a[1] === 'yes' ? ', baal pehle se colour/treated' : ''}. Mere liye kya sahi rahega?`;
  const other = skin ? 'hair' : 'skin';
  view.innerHTML = bar(def.title, '#home') + `<section><div class="card qprofile"><small>Aapki profile</small><div class="qchips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>
      <b>Ghar par dhyan rakhein</b><ul>${[...tips, ...(skin ? ['Bahar jaane se pehle sunscreen zaroor'] : [])].map(t => `<li>${t}</li>`).join('')}</ul></div></section>
    <section><h2>${list.length ? 'Aapke liye yeh sahi lagte hain' : 'Aapke liye salon se salah lena sahi rahega'}</h2>
      ${over ? '<p class="note">Is budget mein seedha option nahi mila. Sabse kam rate wale yeh hain:</p>' : ''}
      ${note.filter(Boolean).map(t => `<p class="note">${t}</p>`).join('')}
      ${list.map((x, n) => `<div class="qpick" style="--n:${n}"><p>${esc(x.why)}</p>${row(x.i, true)}</div>`).join('')}</section>
    <section><a class="btn" href="${wa(SALON.whatsapp, ask)}" ${ext}>Salon se WhatsApp par puchein</a>
      <button type="button" class="btn line" data-quiztype="${other}">${QUIZZES[other].title} bhi karein</button>
      <button type="button" class="linkbtn" data-quizagain>Yeh quiz dobara karein</button>
      <p class="note">Yeh sirf shuruaati sujhav hai, ilaaj nahi. Allergy, pregnancy ya koi dawai chal rahi ho to salon ko pehle batayein.</p></section>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-glowtick],[data-glowshare],[data-glowcard],[data-glowrestart],[data-quiz],[data-quizback],[data-quizagain],[data-quiztype],[data-quizhub],[data-quizstart]');
  if (!el) return;
  const d = el.dataset;
  if (d.glowtick !== undefined) glowTick(Number(d.glowtick), el);
  else if (d.glowshare !== undefined) glowShare();
  else if (d.glowcard !== undefined) shareCertificate();
  else if (d.glowrestart !== undefined) { if (confirmTap(el)) { store.set('glow', {}); glowView(); window.scrollTo(0, 0); } }
  else if (d.quizhub !== undefined) quiz = {type:'', a:[]};   // the link itself opens the quiz page
  else if (d.quizstart !== undefined) quiz = {type:d.quizstart, a:[]};
  else {
    if (d.quiztype !== undefined) quiz = {type:d.quiztype, a:[]};
    else if (d.quiz !== undefined) quiz.a.push(d.quiz);
    else if (d.quizback !== undefined) { if (quiz.a.length) quiz.a.pop(); else quiz.type = ''; }
    else quiz.a = [];
    quizView();
    window.scrollTo(0, 0);
    if (d.quiz !== undefined && quiz.a.length === QUIZZES[quiz.type].q.length) { play('chime'); FX.confetti(); }
  }
});
