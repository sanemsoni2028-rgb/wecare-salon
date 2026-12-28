/* ---------- Treatments: the salon's price booklet, one page each ---------- */
const PEEL_CARE = ['Do not pick or pull flaking skin', 'Use a gentle cleanser and moisturiser', 'Apply sunscreen (SPF 30+) every 3 hours outdoors',
  'No scrubs, retinol or acid products for 5 to 7 days', 'Avoid strong sun, steam and sauna for 48 hours'];
const PEEL_NOTE = ['Tell us first if you are pregnant or breastfeeding, or take acne tablets such as isotretinoin', 'Not on sunburn, cuts or an active infection',
  'Sensitive skin: ask for a patch test first'];
const NEEDLE_CARE = ['Do not touch or wash your face for the first few hours, or as advised', 'No make-up for 24 hours', 'No gym, steam, sauna or swimming for 24 to 48 hours',
  'From the next day use sunscreen; no scrubs or strong creams for 3 to 5 days', 'Mild redness is common. See a doctor if pain, swelling or pus increases'];
const NEEDLE_NOTE = ['A consultation is needed first', 'Tell us if you are pregnant or diabetic, have a blood disorder, take blood thinners, or have an infection or cold sores',
  'Ask for a new sealed needle to be opened in front of you'];

// items = names exactly as in the rate list (data.js). Photos: img/t/<k>-2.webp, one whole 4:5 picture each.
// A replaced photo needs a new number (RENEWED), or phones go on showing the saved old one.
const TREATMENTS = [
  {k:'hydra', g:'skin', name:'Hydra Facial', items:['Hydra Facial – Basic', 'Hydra Facial – Advance'], sizes:['Basic', 'Advance'], tag:'Hydrate. Cleanse. Glow.',
    good:['Deep cleansing & gentle exfoliation', 'Intense hydration & moisture', 'Unclogs pores & removes blackheads', 'Smoother, softer skin texture', 'Instant glow, no downtime'],
    best:['Dry, dehydrated skin', 'Dull, tired skin', 'Clogged pores & blackheads', 'All skin types'],
    care:['Apply sunscreen every day', 'Moisturise and drink enough water', 'No scrubs or peels for 48 hours', 'Skip make-up for the rest of the day', 'No steam or sauna for 24 hours'],
    note:['Tell us about any allergy, rash or active acne before we start', 'Not on sunburn or broken skin']},
  {k:'vampire', g:'skin', name:'Vampire Facial', items:['Vampire Facial'], tag:'Renew. Rejuvenate. Glow.',
    good:['Boosts natural collagen', 'Improves skin texture & firmness', 'Reduces acne scars', 'Fades pigmentation & dark spots', 'Youthful, radiant glow'],
    best:['Dull, tired skin', 'Acne scars', 'Uneven skin tone', 'Early fine lines'], care:NEEDLE_CARE, note:NEEDLE_NOTE},
  {k:'prp', g:'skin', name:'Face PRP Treatment', items:['Face PRP Treatment'], tag:'Natural renewal. Healthy glow.',
    good:['Stimulates natural collagen', 'Improves skin texture & tone', 'Reduces acne scars & pigmentation', 'Softens fine lines', 'Youthful, healthy glow'],
    best:['Dull, tired skin', 'Acne scars', 'Pigmentation & uneven tone', 'Early fine lines'], care:NEEDLE_CARE, note:NEEDLE_NOTE},
  {k:'meso', g:'skin', name:'Meso Therapy Treatment', items:['Meso Therapy'], tag:'Nourish. Repair. Glow.',
    good:['Deep skin nourishment & hydration', 'Improves skin tone & texture', 'Fades pigmentation & dark spots', 'Reduces dullness & fine lines', 'Fresh, healthy glow'],
    best:['Dull, tired skin', 'Pigmentation & uneven tone', 'Dehydrated skin', 'Early fine lines'], care:NEEDLE_CARE, note:NEEDLE_NOTE},
  {k:'eight', g:'skin', name:'8 in 1 Medicated Facial Treatment', items:['8 in 1 Medicated Facial'], tag:'Eight steps. One radiant glow.',
    good:['Deep cleansing & exfoliation', 'Intense hydration & nourishment', 'Unclogs pores & clears impurities', 'Brighter, even-toned skin', 'Smooth, fresh, radiant glow'],
    best:['Dull, tired skin', 'Clogged pores & acne-prone skin', 'Uneven skin tone', 'Dehydrated skin'],
    care:['Use a gentle cleanser and moisturiser', 'Apply sunscreen every day', 'No make-up for 12 hours', 'No scrubs or peels for 48 hours', 'Avoid strong sun and steam for 24 hours'],
    note:['Some steps may use devices: tell us first if you are pregnant, have epilepsy or a pacemaker', 'Tell us about any allergy or skin infection']},
  {k:'glow', g:'skin', name:'Glow Peel Treatment', items:['Glow Peel'], tag:'Peel away dullness. Reveal the glow.',
    good:['Gentle exfoliation of dead skin cells', 'Brighter, more even skin tone', 'Fades tan & dullness', 'Smoother, softer skin texture', 'Fresh, radiant glow'],
    best:['Dull, tired skin', 'Tanned skin', 'Uneven skin tone', 'Rough skin texture'], care:PEEL_CARE, note:PEEL_NOTE},
  {k:'acne', g:'skin', name:'Acne Peel Treatment', items:['Acne Peel'], tag:'Clearer skin. Fresh confidence.',
    good:['Helps reduce active acne & breakouts', 'Unclogs pores & controls excess oil', 'Fades acne marks & dark spots', 'Smoother, clearer skin texture', 'Fresh, healthy-looking skin'],
    best:['Acne-prone skin', 'Oily skin', 'Acne marks & spots', 'Clogged pores'], care:PEEL_CARE, note:PEEL_NOTE},
  {k:'blemish', g:'skin', name:'Blemishes Peel Treatment', items:['Blemishes Peel'], tag:'Even tone. Spotless glow.',
    good:['Helps fade blemishes & dark spots', 'Reduces pigmentation & uneven tone', 'Lightens acne marks', 'Smoother, clearer skin texture', 'Brighter, even-toned glow'],
    best:['Blemished skin', 'Pigmentation & dark spots', 'Acne marks', 'Uneven skin tone'], care:PEEL_CARE, note:PEEL_NOTE},
  {k:'underarm', g:'skin', name:'Dark Underarms Peel Treatment', items:['Dark Underarms Peel'], tag:'Smooth, even, confident.',
    good:['Helps lighten dark underarms', 'Evens out skin tone', 'Reduces pigmentation & dullness', 'Smoother, softer skin', 'Fresh, clean look'],
    best:['Dark underarms', 'Pigmented skin', 'Uneven skin tone', 'Rough, dull skin'],
    care:['No deodorant or perfume for 24 to 48 hours', 'No shaving or waxing for a week', 'Wear loose cotton clothes', 'No scrubbing; moisturise gently', 'Do not pick peeling skin'], note:PEEL_NOTE},
  {k:'lip', g:'skin', name:'Dark Lip Treatment', items:['Dark Lip Treatment'], tag:'Soft, even, rosy lips.',
    good:['Helps lighten dark lips', 'Evens out lip tone', 'Reduces pigmentation & dullness', 'Softer, smoother lips', 'Natural pink look'],
    best:['Dark or pigmented lips', 'Uneven lip tone', 'Dull, dry lips', 'Smoker or tea/coffee-stained lips'],
    care:['Use a lip balm with SPF', 'Do not lick or peel your lips', 'Avoid very hot or spicy food for a day', 'Do not smoke; it darkens lips again', 'No lipstick for 24 hours'],
    note:['Not on cold sores or cracked lips', 'Tell us if you are pregnant or have allergies']},
  {k:'hand', g:'skin', name:'Hand Pigmentation Peel Treatment', items:['Hand Pigmentation Peel'], tag:'Smooth, even, youthful hands.',
    good:['Helps lighten hand pigmentation', 'Evens out skin tone', 'Fades dark spots & tan', 'Smoother, softer skin', 'Fresh, youthful look'],
    best:['Pigmented hands', 'Tanned skin', 'Dark spots', 'Dull, rough skin'],
    care:['Sunscreen on your hands, again after washing', 'Moisturise often', 'Wear gloves for dishes and cleaning for a few days', 'Do not pick peeling skin', 'Avoid strong sun for 48 hours'], note:PEEL_NOTE},
  {k:'neck', g:'skin', name:'Dark Neck Pigmentation Treatment', items:['Dark Neck Pigmentation'], tag:'Clear, even, radiant neck.',
    good:['Helps lighten dark neck pigmentation', 'Evens out skin tone', 'Fades dark patches & tan', 'Smoother, softer skin', 'Fresh, clean look'],
    best:['Dark or pigmented neck', 'Tanned skin', 'Dark patches', 'Dull, rough skin'],
    care:['Apply sunscreen on your neck', 'No perfume on the neck for 48 hours', 'No scrubbing for a week', 'Avoid tight collars and rubbing jewellery', 'Moisturise and do not pick peeling skin'],
    note:['A dark, thick neck can be linked to blood sugar or hormones: get it checked by a doctor too', ...PEEL_NOTE]},
  {k:'carbon', g:'skin', name:'Carbon Laser Treatment', items:['Carbon Laser'], tag:'Deep clean. Fresh, radiant skin.',
    good:['Deep cleansing of oil, dirt & impurities', 'Controls excess oil', 'Reduces acne & breakouts', 'Minimizes enlarged pores', 'Instant glow & brighter skin'],
    best:['Oily skin', 'Acne-prone skin', 'Enlarged pores', 'Dull, uneven texture'],
    care:['Sunscreen is a must; apply again outdoors', 'No strong sun, steam or sauna for 48 hours', 'No scrubs, peels or retinol for 5 days', 'Use only a gentle cleanser and moisturiser'],
    note:['Tell us if you are pregnant or take isotretinoin or medicines that make skin sensitive to light', 'Not on freshly tanned or sunburnt skin', 'Ask for eye protection during the laser']},
  {k:'derma', g:'skin', name:'Dermaplaning Treatment', items:['Dermaplaning'], tag:'Smooth. Fresh. Glowing skin.',
    good:['Gently removes dead skin cells', 'Removes fine facial hair (peach fuzz)', 'Smoother, softer skin texture', 'Brighter, fresher complexion', 'Makeup & skincare apply better'],
    best:['Dull, rough skin', 'Peach fuzz on face', 'Uneven skin texture', 'Before makeup or events'],
    care:['Apply moisturiser and sunscreen', 'No scrubs, acids or retinol for 48 hours', 'Skip heavy make-up for the day', 'Touch your face only with clean hands and towels'],
    note:['Not on active acne, rash or infection', 'Hair grows back as before, not thicker']},

  {k:'glass', g:'hair', name:'Glass Treatment', items:['Glass Treatment'], tag:'Mirror-like shine.',
    good:['Glossy, mirror-like shine', 'Smoother hair surface', 'Less frizz', 'Softer feel', 'Easier to style'],
    best:['Dull hair', 'Frizzy hair', 'Hair that lacks shine'],
    care:['Use a sulphate-free shampoo', 'Condition after every wash', 'Use heat protection before styling', 'Avoid pool and salt water for a few days'],
    note:['Shine fades slowly with washes', 'Tell us about allergies and earlier hair treatments']},
  {k:'olaplex', g:'hair', name:'Olaplex Treatment', items:['Olaplex Treatment'], tag:'Repair. Strengthen.',
    good:['Helps repair hair damaged by colour or bleach', 'Less breakage', 'Stronger, softer hair', 'Helps coloured hair stay healthy', 'Can be done along with colouring'],
    best:['Coloured or bleached hair', 'Chemically treated hair', 'Damaged, breaking hair'],
    care:['Use a gentle, sulphate-free shampoo', 'Condition regularly', 'Limit heat styling', 'Ask us about care at home'],
    note:['Tell us about allergies and earlier hair treatments']},
  {k:'keratin', g:'hair', name:'Keratin Treatment', items:['Keratin Treatment'], tag:'Smooth. Frizz-free.',
    good:['Much less frizz', 'Smoother, shinier hair', 'Easier to manage', 'Quicker to blow-dry', 'Lasts for a few months'],
    best:['Frizzy hair', 'Dry, rough hair', 'Hard-to-manage hair'],
    care:['Do not wash or tie your hair for as long as your stylist says', 'Use a sulphate-free shampoo', 'Avoid pool and salt water', 'Use heat protection'],
    note:['Tell us if you are pregnant or breastfeeding, or have breathing or scalp problems', 'Ask for a strand test first']},
  {k:'rebond', g:'hair', name:'Rebonding', items:['Rebonding'], tag:'Straight. Sleek.',
    good:['Straight, sleek hair', 'Much less frizz', 'Easy daily styling', 'Shinier look', 'Stays until new hair grows'],
    best:['Curly or wavy hair', 'Very frizzy hair', 'If you want a straight look'],
    care:['No washing for 3 days', 'No tying, clips or tucking behind the ears for 3 days', 'Use a sulphate-free shampoo and conditioner', 'Wait a few weeks before colouring'],
    note:['Not for very damaged or bleached hair', 'Ask for a strand test first', 'Tell us if you are pregnant or breastfeeding']},
  {k:'oil', g:'hair', name:'Oil Therapy', items:['Oil Therapy'], tag:'Relax. Nourish.',
    good:['Relaxing scalp massage', 'Soothes a dry scalp', 'Softer, smoother hair', 'Adds shine', 'Helps you unwind'],
    best:['Dry hair', 'Dry scalp', 'Tired, stressful days'],
    care:['Leave the oil on for as long as advised', 'Wash with a mild shampoo', 'Condition the lengths', 'Repeat every few weeks'],
    note:['Tell us about any oil allergy', 'Not on an irritated or infected scalp']},
  {k:'nano', g:'hair', name:'Nanoplastia', items:['Nanoplastia'], tag:'Smooth. Shiny.',
    good:['Smoother, straighter hair', 'Less frizz', 'Extra shine', 'Softer feel', 'Lasts for a few months'],
    best:['Wavy or frizzy hair', 'Dull hair', 'Hard-to-manage hair'],
    care:['Wash only when your stylist says', 'Use a sulphate-free shampoo', 'Use heat protection', 'Avoid pool and salt water'],
    note:['Ask what is in the product, and tell us about allergies, pregnancy or breastfeeding', 'Ask for a strand test first']},
  {k:'dandruff', g:'hair', name:'High Frequency Dandruff Treatment', items:['High Frequency Dandruff Treatment'], tag:'Clean scalp. Healthy hair.',
    good:['Helps reduce dandruff & flakes', 'Soothes itchy, irritated scalp', 'Deep cleans the scalp', 'Balances excess oil', 'Healthier, fresher-feeling hair'],
    best:['Dandruff & flaky scalp', 'Itchy scalp', 'Oily scalp'],
    care:['Wash your hair only when we advise', 'Use the shampoo we suggest, or a mild one', 'Keep combs and pillow covers clean', 'Do not scratch your scalp', 'Dandruff can return; regular care helps'],
    note:['It uses a small electrical device: not in pregnancy, with epilepsy, a pacemaker or heart problems', 'Tell us if your scalp has cuts or sores']}
];

const trItem = (t, label) => findItem(t.g === 'hair' ? 'Hair Treatments' : 'Advanced Skin Treatments', label);
const treatmentOf = i => TREATMENTS.find(t => t.items.some(label => trItem(t, label)?.id === i.id));
const RENEWED = {acne:3, blemish:3, hand:3, derma:3};
const trPhoto = k => `img/t/${k}-${RENEWED[k] || 2}.webp`;
const trCard = t => `<button type="button" class="trcard" data-treat="${t.k}"><img src="${trPhoto(t.k)}" alt="" width="880" height="1100" loading="lazy">
  <b>${esc(t.name)}</b><span>${esc(t.tag)}</span><em>${t.items.map(label => inr(trItem(t, label).price)).join(' / ')}</em></button>`;

function treatmentsView() {
  const group = (g, title) => `<section class="trlist" id="tr-${g}"><h2>${title}</h2><div class="trgrid">${TREATMENTS.filter(t => t.g === g).map(trCard).join('')}</div></section>`;
  const jump = (g, label) => `<button type="button" data-go="#tr-${g}">${label} (${TREATMENTS.filter(t => t.g === g).length})</button>`;
  view.innerHTML = bar('Treatments', '#home') + `<section><div class="trjump">${jump('skin', 'Skin')}${jump('hair', 'Hair')}</div>
    <p class="note">Tap a treatment for benefits, who it suits, aftercare and price.</p><a class="btn line" href="#quiz" data-quizstart="skin">Kaunsa sahi hai? Skin Quiz karein</a></section>${group('skin', 'Skin Treatments')}${group('hair', 'Hair Treatments')}`;
}

function treatmentPage(t) {
  const list = (items, cls) => `<ul class="${cls}">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const buy = t.items.map((label, n) => { const i = trItem(t, label);
    return `<div class="trbuy"><span><small>${t.sizes ? esc(t.sizes[n]) : 'Treatment price'}</small><b>${inr(i.price)}/-</b></span>${ctl(i.id)}</div>`; }).join('');
  return `<img class="trimg" src="${trPhoto(t.k)}" alt="${esc(t.name)}" width="880" height="1100">
    <div class="trpage"><header><h2>${esc(t.name)}</h2><small>We Care Salon &amp; Cosmetology Centre</small><p>${esc(t.tag)}</p></header>
    <h3>5 key benefits</h3>${list(t.good, 'trgood')}
    <div class="trbest"><h3>Best suited for</h3>${list(t.best, '')}</div>
    ${buy}
    <h3>Aftercare</h3>${list(t.care, 'trcare')}
    <h3>Please note</h3>${list(t.note, 'trcare')}
    <p class="trfoot">Results vary by ${t.g === 'hair' ? 'hair' : 'skin'} type. Multiple sessions may be required.</p></div>`;
}

document.addEventListener('click', e => {
  const t = TREATMENTS.find(t => t.k === e.target.closest('[data-treat]')?.dataset.treat);
  if (t) openSheet(treatmentPage(t), t.name);
});
