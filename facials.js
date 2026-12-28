/* The Details page of a facial.
   Kit entries follow the brand's own product pages (kanpekicare.com, o3plus.com); nothing is added to their claims.
   The other facials get the general flow, marked as general: the salon has not given steps for each kit.
   A kit step is [product photo in img/kit ('' when the brand has none), product name, what it is, how it is applied,
   facial photo in img/s, time]. A general step is [title, text, facial photo in img/s].
   Model, ingredient and step photos are free stock pictures (CREDITS.txt), not this salon or its clients. */
const FACIAL = {
  'Kanpeki Anti-Tan Facial': {
    k: 't', brand: 'Kanpeki', key: 3,
    hero: ['Say bye to tan', 'Turmeric, aloe vera & lemon'],
    points: ['For tanned, sun-stressed skin', '4-step kit · turmeric, aloe vera, lemon'],
    best: 'Tan removal, calming sun-stressed skin',
    about: 'A 4-step after-sun facial. According to the brand, it is made to lift tan, brighten, hydrate and soothe the skin.',
    skin: 'For all skin types', kit: '4-step facial', extra: 'Includes an algae peel-off mask', box: 'box-t',
    ing: [['Aloe Vera', 'Soothes sun-stressed skin'], ['Turmeric', 'For a brighter look'], ['Lemon', 'Helps brighten the skin']],
    claims: ['4-step after-sun care', 'For all skin types', 'Cruelty-free'],
    steps: [
      ['t1', 'Lacto Cleanse', 'Cleansing', 'A gentle cleanser is massaged on damp skin with wet fingers for 2–4 minutes, then rinsed off.', 'wipe', '2–4 min'],
      ['t2', 'Sensi Peel', 'Tan-removing exfoliation', 'A mild exfoliator is massaged in gently with wet fingers for 10–15 minutes, then washed off.', 'cream', '10–15 min'],
      ['t3', 'Comforting Butter', 'Soothing massage', 'A moisturising repair cream rests for 30–60 seconds and is massaged until fully absorbed.', 'massage', '30–60 sec'],
      ['t4', 'Algae Mask', 'Brightening peel-off mask', 'The powder is mixed with water (1:3), applied in a thick layer and peeled off after 20–30 minutes.', 'brush', '20–30 min']
    ],
    before: ['Visible tan', 'Dull look', 'Dryness'], after: ['Less tan and dullness', 'Calmer skin', 'Hydrated glow']
  },
  'Kanpeki Bridal Facial': {
    k: 'b', brand: 'Kanpeki', key: 8,
    hero: ['For your bridal glow', 'Saffron, turmeric & Vitamin C'],
    points: ['10-step bridal glow facial', 'Saffron, turmeric and Vitamin C'],
    best: 'Bridal glow, tan and dullness',
    about: 'A 10-step facial for weddings and special days. According to the brand, it gives a bridal glow in one sitting, reduces tan and dullness and works on dark spots.',
    skin: 'For all skin types (patch test first if very sensitive)', kit: '10-step facial', extra: 'Also has Hyaluronic, Lactic, Glycolic & Salicylic acid', box: 'box-b',
    ing: [['Saffron', 'Brightens dull skin, helps with tan'], ['Turmeric', 'Reduces tanning and calms'], ['Vitamin C', 'Adds radiance, works on dark spots']],
    claims: ['Pre-dosed, single-use sachets', 'For all skin types', 'Cruelty-free'],
    steps: [
      ['b1', 'Cleansing Lotion', 'Cleansing', 'A hydrating cleanser is massaged lightly on face and neck, then wiped off with damp cotton.', 'cream'],
      ['b2', 'Exfoliating Rinse', 'Gel face wash', 'Worked from the centre of the face outwards with light hands, then cleaned.', 'wipe'],
      ['b3', 'Botanical Peel Vitamin C', 'Exfoliating tonic', 'Applied in circles, away from the eyes, and left on the skin.', 'pads'],
      ['b4', 'Tanix', 'De-tan mask', 'Dries for 10–15 minutes, then is scrubbed off gently with a warm cloth and washed.', 'brush', '10–15 min'],
      ['b5', 'Beauty Shield', 'Under-eye care', 'Patted in with a light touch until absorbed.', 'tap'],
      ['b6', 'Souffle', 'Lightening mask', 'Stays for 10–15 minutes, then is massaged off with a warm cloth.', 'mask', '10–15 min'],
      ['b7', 'Fruit Butter', 'Cream massage', 'Rests for 1 minute, then is massaged until absorbed.', 'massage'],
      ['b8', 'Derma Care Drops', 'Antioxidant serum', 'Applied in circles on face and neck, away from the eyes.', 'serum'],
      ['b9', 'Algues Base + Age Defying Concentrate', 'Peel-off mask', 'Powder and gel are mixed into a paste, applied at once and peeled off after 20 minutes.', 'remove', '20 min'],
      ['b10', 'UV Filter 30', 'Sun protection', 'Sunscreen to finish.', 'cream']
    ],
    before: ['Tan and dullness', 'Dark spots', 'Tired look'], after: ['Bridal-like glow', 'Less tan and dullness', 'Hydrated, firmer feel']
  },
  'Kanpeki Glass Glow Korean Facial': {
    k: 'g', brand: 'Kanpeki', key: 9, time: '1 hr+',
    hero: ['For a glass-like glow', 'Inspired by Korean skincare'],
    points: ['11-step Korean-style facial', 'Argan oil and hyaluronic acid · SPF 30'],
    best: 'Dewy glow, smooth texture',
    about: 'An 11-step facial inspired by Korean skincare. According to the brand, it brightens dull skin, smooths rough texture and gives a dewy glow.',
    skin: 'For all skin types, best for dull or dehydrated skin', kit: '11-step facial', extra: 'Finishes with SPF 30 sunscreen', box: 'box-g',
    ing: [['Argan Oil', 'Softens and locks in moisture'], ['Hyaluronic Acid', 'Holds water in the upper skin'], ['Lactic & Salicylic Acid', 'Help lift the dull layer']],
    claims: ['Inspired by Korean skincare rituals', 'For all skin types', 'Cruelty-free'],
    steps: [
      ['g1', 'Milkina Crème Cleanser', 'Oil-based cleansing', 'Massaged on face and neck with light hands, then cleaned off.', 'cream'],
      ['g2', 'Glow Face Rinse', 'Deep cleansing', 'Worked from the centre outwards, then washed off.', 'wipe'],
      ['g3', 'Peeling Solution Concentrate', 'Conditioning tonic', 'Applied in circles, away from the eyes, and left on the skin.', 'pads'],
      ['g4', 'Enzyme Microfoliant', 'Rice exfoliating mask', 'Dries for 10–15 minutes, then is buffed off with a warm cloth and washed.', 'brush', '10–15 min'],
      ['g5', 'Derma Care Concentrate', 'Moisturising essence', 'Applied in circles, away from the eyes. It may feel warm; say so at once if it burns.', 'serum'],
      ['g6', 'Purifying Gel', 'Hydrating gel massage', 'A gel massage over the face.', 'massage'],
      ['g7', 'Redensifying & Filling Concentrate', 'Anti-ageing serum', 'Massaged into the skin.', 'tap'],
      ['g8', 'Argan Emulsion', 'Moisture-lock massage', 'Rests for 1 minute, then is massaged until absorbed.', 'neck'],
      ['g9', 'Illuminating Face Mask', 'Brightening mask', 'Left to dry for 10–15 minutes and not removed.', 'mask', '10–15 min'],
      ['g10', 'Allure Mask + Lipid Matrix', 'Peel-off mask', 'Paste and gel are mixed, applied and peeled off after 20 minutes.', 'remove', '20 min'],
      ['g11', 'UV Filter 30', 'Sun protection (SPF 30 PA++)', 'Sunscreen to finish.', 'cream']
    ],
    before: ['Dull look', 'Rough texture', 'Dehydrated skin'], after: ['Dewy, glass-like glow', 'Smoother texture', 'Hydrated skin']
  },
  'O3 Shine & Glow': {
    k: 's', brand: 'O3+', key: 5,
    hero: ['For instant shine', 'Lactic acid & Alpha Arbutin'],
    points: ['7-step express glow facial', 'Lactic acid and Alpha Arbutin'],
    best: 'Instant glow, even-looking tone',
    about: 'A 7-step glow facial by O3+. According to the brand, it removes dead skin, evens the tone, helps reduce dark spots and adds shine.',
    skin: 'For all skin types', kit: '7-step facial', extra: 'Also has Alpha Arbutin and shea butter', box: 'box-o3s',
    ing: [['Aloe Vera', 'Calms the skin'], ['Lactic Acid', 'Helps remove dead skin'], ['Tomato', 'Brightens and evens tone']],
    claims: ['Single-use kit', 'For all skin types', 'Designed and developed in Italy'],
    note: 'Steps are from the O3+ kit box. The brand has no separate photos of the sachets in this kit.',
    steps: [
      ['', 'Brightening Cleansing Foam', 'Cleansing', 'A light circular massage, then washed off.', 'cream'],
      ['', 'Lactic Peel', 'Gentle peel', 'A thin layer stays for 3–4 minutes to lift dead skin, then is cleaned off.', 'brush', '3–4 min'],
      ['', 'Purifying Tonic', 'Toning', 'Patted on until absorbed.', 'tap'],
      ['', 'Arbutin Serum', 'Serum for dark spots', 'Massaged until absorbed.', 'serum'],
      ['', 'Dermomelan Cream', 'Cream massage', 'Massaged on face and neck for 10–15 minutes.', 'massage', '10–15 min'],
      ['', 'Arbutin Powder Mask', 'Peel-off mask', 'Mixed with water (1:2), left for 10–15 minutes and peeled off.', 'mask', '10–15 min'],
      ['', 'Brightening Cream SPF 30', 'Sun protection', 'A thin layer to finish.', 'cream']
    ],
    before: ['Dull look', 'Dead skin build-up', 'Uneven tone'], after: ['Shine and glow', 'Softer, hydrated skin', 'More even-looking tone']
  },
  'O3 Youthful': {
    k: 'a', brand: 'O3+', key: 3,
    hero: ['For a youthful glow', 'Shea butter & peel-off mask'],
    points: ['4-step anti-ageing facial', 'Shea butter, jojoba · peel-off mask'],
    best: 'Fine lines, hydration, youthful glow',
    about: 'A 4-step anti-ageing facial by O3+. According to the brand, it helps reduce fine lines, wrinkles and dark spots, hydrates and gives a youthful glow.',
    skin: 'For all skin types, ages 25 and above', kit: '4-step facial', extra: 'Also has collagen and jojoba oil', box: 'box-o3a',
    ing: [['Bisabolol', 'Calms and keeps skin supple'], ['Shea Butter', 'Deep moisture'], ['Aloe', 'Cools and soothes']],
    claims: ['Single-use kit', 'Dermatologically tested', 'Paraben-free and cruelty-free'],
    steps: [
      ['a1', 'Milk Wash', 'Cleansing', 'Massaged in circles on a damp face, then washed off.', 'cream'],
      ['a2', 'Sugar Scrub', 'Gentle scrub', 'Mixed with water, massaged in circles for 2–3 minutes, then washed off.', 'massage', '2–3 min'],
      ['a3', 'Derma Melan Massage Cream', 'Cream massage', 'A circular massage over the whole face.', 'neck'],
      ['a4', 'Anti Ageing Peel Off Mask', 'Peel-off mask', 'Mixed with water into a paste, spread evenly and peeled off after 15–20 minutes.', 'mask', '15–20 min']
    ],
    before: ['Visible fine lines', 'Dryness', 'Tired look'], after: ['Fine lines look softer', 'Soft, hydrated skin', 'Youthful glow']
  }
};
// every other facial: what is common to all of them
const FACIAL_GENERAL = {
  k: 'x', key: -1,
  hero: ['Time for your glow', 'Cleanse, massage and relax'],
  best: 'Clean, fresh and relaxed skin',
  about: 'A classic salon facial to cleanse, relax and freshen up your skin.',
  skin: 'Tell us your skin type before the facial', kit: 'Cleansing, massage and face pack', extra: 'Steps can differ a little with the brand',
  steps: [
    ['Cleansing', 'A cleanser removes dirt, oil and make-up.', 'wipe'],
    ['Scrub and steam', 'A light scrub, with steam and blackhead removal if your skin needs it.', 'cream'],
    ['Face massage', 'A relaxing massage with cream or gel.', 'massage'],
    ['Pack and protection', 'A face pack or mask, then moisturiser and sunscreen.', 'mask']
  ],
  before: ['Dirt and oil', 'Tired look', 'Stress'], after: ['Clean, fresh skin', 'Soft feel', 'Relaxed you']
};
const SETUP_STEP = {title: 'Setup', text: 'Products and tools are laid out and your hair is tied back with a headband.', shot: 'setup'};
const FACIAL_CARE = ['Apply moisturiser and sunscreen regularly', 'Avoid scrubs and heavy make-up for 24 hours', 'Do not wash your face with hot water right away'];
const FACIAL_CAUTION = ['Avoid a facial right after face wax, bleach or D-Tan', 'If you have allergy, pimples, eczema or skin medicines, tell us first or ask your doctor', 'If you are pregnant or breastfeeding, take advice before booking', 'Sensitive skin: do a patch test 24 hours before', 'Function coming up and first time trying this facial? Book it well in advance'];
const TOOLS = [
  ['Disposables: towel, cotton pads, headband, spatula, face swab, napkins', 'Mirror', 'Blackhead remover'],
  ['Face brush', 'Fan brush', 'Face roller', 'Steam machine', 'Scalp brush', 'Scissors']
];

const facialOf = i => i.cat === 'Facials & Masks' && !/Mask/.test(i.title) ? FACIAL[i.row] || {} : null;
const facialPoints = i => { const p = facialOf(i)?.points; return p ? `<ul class="pts">${p.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; };
const ticks = list => `<ul class="ticks one">${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
const num = n => String(n + 1).padStart(2, '0');
const pic = (src, w, h, alt = '', cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="img/${src}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy">`;
const block = (title, body, cls = '') => `<section class="fsec${cls ? ' ' + cls : ''}">${title ? `<h3>${title}</h3>` : ''}${body}</section>`;

// ---- the slides on top: what the facial does, its ingredient, its kit, what to expect ----
function facialStory(f) {
  const x = f.k === 'x';
  const slides = [
    ['dark', `f/head-${f.k}`, `<small>${f.brand || 'We Care'}</small><b>${f.hero[0]}</b><span>${f.hero[1]}</span>`],
    ...(x ? [] : [
      ['light', `f/one-${f.k}`, `<small>Key ingredient</small><b>${f.ing[1][0]}</b><span>${f.ing[1][1]}</span>`],
      ['dark kit', `f/kit-${f.k}`, `<small>${f.brand}</small><b>${f.kit.replace('facial', 'kit')}</b><span>${f.claims[0]}</span>`]
    ]),
    ['dark shade', `s/${x ? 'cream' : 'mask'}`, `<small>What to expect</small><b>${f.after[0]}</b><span>${f.after.slice(1).join(' · ')}</span>`]
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<div class="story${still ? ' still' : ''}" data-story>${slides.map(([tone, src, words], n) => `<div class="slide ${tone}${n ? '' : ' on'}"><img src="img/${src}.webp" alt=""><p>${words}</p></div>`).join('')}
    <div class="bars">${slides.map((_, n) => `<i${n ? '' : ' class="on"'}><u></u></i>`).join('')}</div></div>`;
}
function storyStep(el) {
  const slides = [...el.querySelectorAll('.slide')], bars = [...el.querySelectorAll('.bars i')];
  const next = (slides.findIndex(s => s.classList.contains('on')) + 1) % slides.length;
  slides.forEach((s, n) => s.classList.toggle('on', n === next));
  bars.forEach((b, n) => { b.className = n < next ? 'done' : n === next ? 'on' : ''; });
}

// ---- ratings: only what real clients wrote ----
const facialReviews = () => reviews.filter(r => /facial/i.test(`${r.tags || ''} ${r.text || ''}`));
const avg = list => (list.reduce((a, r) => a + Number(r.rating || 0), 0) / list.length).toFixed(2);
const day = d => { const t = d && new Date(d + 'T12:00:00'); return t && !isNaN(t) ? t.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}) : ''; };
const reviewRow = r => `<article class="rv" data-stars="${Number(r.rating)}"><div><b>${esc(r.name)}${r.area ? `, ${esc(r.area)}` : ''}</b><span class="badge">★ ${Number(r.rating)}</span></div>
  <small>${[day(r.date), r.source && `${esc(r.source)} review`, r.tags && `For ${esc(r.tags)}`].filter(Boolean).join(' • ')}</small>${r.text ? `<p>${esc(r.text)}</p>` : ''}</article>`;
const ratingSummary = (list, extra = '') => {
  const n = list.length;
  const bars = [5, 4, 3, 2, 1].map(s => { const c = list.filter(r => Number(r.rating) === s).length;
    return `<li><span>★ ${s}</span><i><u style="width:${n ? Math.round(c / n * 100) : 0}%"></u></i><em>${c}</em></li>`; }).join('');
  return `<section class="fsec" id="frate"><p class="score">★ ${n ? avg(list) : '—'}</p><p class="count">${n ? `${n} review${n === 1 ? '' : 's'}` : 'No reviews yet'}</p><ul class="bars5">${bars}</ul>${extra}</section>`;
};
const allReviews = (list, foot, title = 'All reviews') => block('', `<div class="rvhead"><h3>${title}</h3>${list.length ? '<button type="button" data-rfilter aria-pressed="false">Filter</button>' : ''}</div>
  ${list.length ? `<div class="rfilter" hidden>${[0, 5, 4, 3].map(s => `<button type="button" data-rstars="${s}"${s ? '' : ' class="on"'}>${s ? '★ ' + s : 'All'}</button>`).join('')}</div>${list.slice(0, 30).map(reviewRow).join('')}`
    : '<p>Had this facial with us? Be the first to share how it went.</p>'}${foot}`);
function ratingBlocks(i) {
  const list = facialReviews();
  return ratingSummary(list) + allReviews(list, `<a class="btn line" href="#reviews" data-review-for="${esc(i.row)}">Write a review</a>`, 'Facial reviews');
}

const HOMESETUP = `<svg class="setup" viewBox="0 0 360 215" role="img" aria-label="A beautician seated at the head of a bed with a power point nearby">
  <g fill="none" stroke="#222" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#e6e6e6" d="M112 128h190v-44h14v110h-9l-6-46H130l-6 46h-12z"/><path d="M112 116h190v12H112z" fill="#fff"/>
    <path fill="#fff" d="M128 116c0-12 4-20 14-21 8-1 13 4 14 11l20-4c14-3 22 5 40 5 24 0 46-4 62 8 8 1 8-14 16-12 6 2 6 9 4 13z"/><circle cx="140" cy="103" r="11" fill="#fff"/>
    <circle cx="86" cy="36" r="14" fill="#fff"/><circle cx="72" cy="28" r="8" fill="#fff"/>
    <path fill="#fff" d="M72 54c14-6 26 0 30 14l8 26 24 6v9l-33-6-8-20-4 44h30l4 62h-10l-8-50H76c-14 0-24-8-24-20 0-26 6-56 20-65z"/>
    <path d="M54 142h52M62 142l-8 52M98 142l8 52M22 108h30v82H22zM22 130h30M27 108V96h7v12M39 108v-8h7v8M27 197a4 4 0 1 0 .1 0M47 197a4 4 0 1 0 .1 0"/>
    <rect x="330" y="96" width="11" height="17" rx="2" fill="#fff"/><path d="M335 96V66h-8M214 40v78" stroke-width="1"/></g>
  <g fill="#d22"><circle cx="208" cy="30" r="3.5"/><circle cx="262" cy="66" r="3.5"/></g>
  <g font-size="13" font-weight="600" fill="#18221b" stroke="none"><text x="216" y="35">Bed</text><text x="270" y="71">Power point</text></g></svg>`;

// the whole page; top is the name, price and Add button, built by app.js
function facialPage(i, top) {
  const f = facialOf(i).steps ? facialOf(i) : FACIAL_GENERAL;
  const kit = f !== FACIAL_GENERAL;
  const steps = [SETUP_STEP, ...(kit
    ? f.steps.map(([, name, title, text, shot, time], n) => ({title, name, text, shot, time, star: n === f.key}))
    : f.steps.map(([title, text, shot]) => ({title, text, shot})))];
  const mine = RESULT_PHOTOS[i.row];
  const list = facialReviews();
  return `${facialStory(f)}
    <div class="fpage">
    <section class="fsec ftop">${top}<button type="button" class="stars1" data-go="#frate">${list.length ? `★ <u>${avg(list)} (${list.length} facial review${list.length === 1 ? '' : 's'})</u>` : '☆ <u>No ratings yet</u>'}</button></section>
    ${block('', `<p class="kicker">✦ HIGHLIGHTS</p><p class="best">Best for: ${f.best}</p><p>${f.about}</p>${ticks([f.skin, f.kit, f.extra])}`)}
    <section class="diff">${pic('f/diff', 900, 470)}<div><h3>We Care difference</h3><ul>
      <li>${li('calendar')}Time confirmed by the salon</li><li>${li('wallet')}Price shown before you book</li><li>${li('home')}${SALON.homeService ? 'Salon or home visit' : 'Open all 7 days'}</li></ul></div></section>
    ${kit ? `<section class="scene"><h3>Key ingredients</h3><div>${pic(`f/ing-${f.k}`, 900, 1000)}${f.ing.map(([a, b], n) => `<p class="at${n}"><b>${a}</b><span>${b}</span></p>`).join('')}</div></section>
    <section class="kitban"><img src="img/f/kit-${f.k}.webp" alt="${i.row} kit" width="900" height="1020" loading="lazy">
      <div class="kittext"><small>${f.brand}</small><h3>Products made for your skin</h3><ul>${f.claims.map(c => `<li>${c}</li>`).join('')}</ul></div>
      <button type="button" data-kit aria-expanded="false">View kit ›</button></section>
    <section class="fsec kitlist" hidden><h3>${f.brand}<br>${f.kit.replace('facial', 'facial kit')}</h3>
      <ol class="kitsteps">${f.steps.map(([photo, name, title], n) => `<li>${photo ? pic(`kit/${photo}`, 92, 92, name) : ''}<div><span class="no">${num(n)}</span><b>${name}</b><p>${title}</p></div></li>`).join('')}</ol></section>` : ''}
    ${block('How it works', `<ol class="fhow">${steps.map((x, n) => `<li><span class="dot">${n + 1}</span><div><b>${x.title}</b>${x.name ? `<small>${x.name}</small>` : ''}<p>${x.text}</p>
      <figure>${pic(`s/${x.shot}`, 640, 400)}${x.time ? `<span class="time">${x.time.replace(' ', '<br>')}</span>` : ''}${x.star ? '<span class="star">★ Key step</span>' : ''}</figure></div></li>`).join('')}</ol>
      ${f.note ? `<p class="note">${f.note}</p>` : ''}`)}
    ${block('Things we use', `${pic('f/tools', 900, 760, 'Mirror, brushes, scissors, towel, cotton pads and other tools')}<div class="tools">${TOOLS.map(col => `<ul>${col.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}</div>`)}
    ${SALON.homeService ? block('Setup at home', `${HOMESETUP}<p class="mine"><b>•</b> To be provided by you, for home visits</p>`) : ''}
    ${block('Aftercare tips', `${ticks(FACIAL_CARE)}<div class="rec"><small>Recommended</small><p>Repeat every <b>3–4 weeks</b> for better results</p></div>`)}
    ${block('Please note', `<ul class="dots">${FACIAL_CAUTION.map(x => `<li>${x}</li>`).join('')}</ul>`)}
    ${block('Results to expect', `${mine ? `<div class="rshots"><figure><img src="${mine[0]}" alt="Before"><figcaption>Before</figcaption></figure><figure><img src="${mine[1]}" alt="After"><figcaption>After</figcaption></figure></div>` : ''}
      <div class="ba"><div><span>Before</span><ul>${f.before.map(x => `<li>${x}</li>`).join('')}</ul></div><div><span>After</span><ul>${f.after.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
      <p class="note">${kit ? 'Based on the brand’s description. ' : ''}Results differ from skin to skin.</p>`)}
    <section class="trustcard"><img src="img/f/trust.webp" alt="" width="900" height="640" loading="lazy"><div>
      <h3>${SALON.clientsServed ? `Trusted by ${SALON.clientsServed} women` : 'Why women choose We Care'}</h3>${ticks(['Clear prices', kit ? 'Branded facial kits' : 'Branded products', 'Open all 7 days', 'Sector H, LDA Colony, Ashiyana'])}</div></section>
    ${block('', '<p class="ask">Share this service with your loved ones</p><button type="button" class="btn line" data-share>Share</button>', 'share')}
    ${ratingBlocks(i)}
    <p class="note credit">Model, ingredient and step photos are for illustration.</p></div>`;
}

document.addEventListener('click', e => {
  const story = e.target.closest('[data-story]');
  if (story) return storyStep(story);
  const el = e.target.closest('[data-kit], [data-go], [data-rfilter], [data-rstars], [data-review-for]');
  if (!el) return;
  if (el.dataset.go) $(el.dataset.go)?.scrollIntoView({behavior: 'smooth'});
  else if (el.dataset.kit !== undefined) {
    const box = $('#sheet .kitlist'), open = box.hidden;
    box.hidden = !open; el.textContent = open ? 'Hide kit' : 'View kit ›'; el.setAttribute('aria-expanded', String(open));
    if (open) box.scrollIntoView({behavior: 'smooth'});
  } else if (el.dataset.rfilter !== undefined) {
    const bar = el.closest('section').querySelector('.rfilter'); bar.hidden = !bar.hidden; el.setAttribute('aria-pressed', String(!bar.hidden));
  } else if (el.dataset.rstars !== undefined) {
    const want = Number(el.dataset.rstars);
    el.closest('section').querySelectorAll('[data-rstars]').forEach(x => x.classList.toggle('on', x === el));
    el.closest('section').querySelectorAll('.rv').forEach(x => { x.hidden = want > 0 && Number(x.dataset.stars) !== want; });
  } else reviewFor = el.dataset.reviewFor;
}, true);
document.addEventListener('animationend', e => {
  const bar = e.target.closest?.('[data-story] .bars i');
  if (bar) storyStep(bar.closest('[data-story]'));
});
