/* What the Details page of a facial shows.
   The Kanpeki entries follow the brand's own product pages (kanpekicare.com); nothing is added to their claims.
   The other facials get the general flow, marked as general: the salon has not given steps for each kit.
   A phase is [heading, photo in img/p, [steps]]. */
const FACIAL = {
  'Kanpeki Anti-Tan Facial': {
    points: ['Tan aur dhoop se thaki skin ke liye', 'Aloe vera, haldi aur lemon (Vitamin C)'],
    about: 'Dhoop ke baad wala 4-step facial. Company ke mutabik ye tan hatane, skin ko nikhaarne, nami dene aur aaram pahunchane ke liye hai.',
    skin: 'Sabhi skin types', kit: '4-step kit',
    ingredients: [['Aloe vera', 'Dhoop se thaki skin ko aaram'], ['Haldi', 'Nikhaar ke liye'], ['Lemon (Vitamin C)', 'Skin ko brighten karne ke liye']],
    note: 'Is kit ke chaaron steps ke naam company ne apni site par nahi diye. Salon mein beautician aapko batayengi.',
    results: ['Tan halka dikhna', 'Taazi aur nami wali skin']
  },
  'Kanpeki Bridal Facial': {
    points: ['10-step bridal glow facial', 'Kesar, haldi aur Vitamin C'],
    about: 'Shaadi aur khaas din ke liye 10-step facial. Company ke mutabik ek hi baar mein bridal glow, tan aur dullness kam, dark spots par asar.',
    skin: 'Sabhi skin types. Bahut sensitive skin ho to pehle patch test', kit: '10-step kit',
    phases: [
      ['Skin taiyaar karna', 'forehead-massage', ['Cleansing Lotion', 'Exfoliating Rinse']],
      ['Upar ki rough parat hatana', 'peel', ['Botanical Peel Vitamin C', 'Tanix (10–15 minute sukhne ke baad scrub)']],
      ['Skin ko poshan', 'massage-face', ['Redensifying & Filling Concentrate', 'Souffle', 'Fruit Butter']],
      ['Mask aur suraksha', 'towelmask', ['Derma Care Drops', 'Algues Base + Age Defying Concentrate mask (20 minute, phir peel off)', 'UV Filter 30 (sun protection)']]
    ],
    ingredients: [['Kesar', 'Dull skin ko brighten, tan kam karne mein madad'], ['Haldi', 'Tanning kam, skin ko aaram'], ['Vitamin C', 'Nikhaar, dark spots par asar'], ['Hyaluronic acid', 'Skin mein nami'], ['Lactic, Glycolic & Salicylic acid', 'Halka exfoliation']],
    results: ['Bridal jaisa glow', 'Tan aur dullness kam', 'Nami aur kasaav wali skin']
  },
  'Kanpeki Glass Glow Korean Facial': {
    points: ['11-step Korean skincare jaisa facial', 'Argan oil aur hyaluronic acid · SPF 30'],
    about: 'Korean skincare se inspired 11-step facial. Company ke mutabik dull skin ko nikhaarta hai, rough texture smooth karta hai aur dewy glow deta hai.',
    skin: 'Sabhi skin types · dull ya dehydrated skin ke liye khaas', kit: '11-step kit', time: '1 ghante se zyada',
    phases: [
      ['Din bhar ki gandagi saaf', 'cream-smile', ['Milkina Crème Cleanser', 'Glow Face Rinse']],
      ['Texture smooth karna', 'peel', ['Peeling Solution Concentrate', 'Enzyme Microfoliant (10–15 minute, phir buff off)']],
      ['Parat dar parat nami', 'moisturizer', ['Derma Care Concentrate', 'Purifying Gel', 'Redensifying & Filling Concentrate', 'Argan Emulsion']],
      ['Mask aur suraksha', 'towelmask', ['Illuminating Face Mask', 'Allure Mask + Lipid Matrix (20 minute, phir peel off)', 'UV Filter 30 (SPF 30 PA++)']]
    ],
    ingredients: [['Argan oil', 'Skin ko naram rakhta hai, nami bachata hai'], ['Hyaluronic acid', 'Skin ki upari parat mein paani rokta hai'], ['Lactic & Salicylic acid', 'Dull parat hatane mein madad']],
    results: ['Glass jaisa dewy glow', 'Smooth texture', 'Hydrated skin']
  }
};
const FACIAL_GENERAL = [
  ['Safai', 'forehead-massage', ['Cleanser se chehre ki safai']],
  ['Scrub aur steam', 'steam', ['Halka scrub', 'Zarurat ho to steam aur blackhead safai']],
  ['Massage', 'massage-face', ['Cream ya gel se chehre ki massage']],
  ['Pack aur suraksha', 'towelmask', ['Face pack ya mask', 'Moisturiser aur sunscreen']]
];
const FACIAL_CARE = ['Roz moisturiser aur sunscreen lagayein', '24 ghante tak scrub aur bhaari makeup se bachein', 'Turant garam paani se chehra na dhoyein', '3–4 hafte mein ek baar karwana achha rehta hai'];
const FACIAL_CAUTION = ['Face wax, bleach ya D-Tan ke turant baad facial na karwayein', 'Allergy, pimples, eczema ya skin ki koi dawa chal rahi ho to pehle batayein ya doctor se puchein', 'Pregnancy ya breastfeeding mein pehle salah lein', 'Sensitive skin ho to 24 ghante pehle patch test karwayein'];

const facialOf = i => i.cat === 'Facials & Masks' && !/Mask/.test(i.title) ? FACIAL[i.row] || {} : null;
const facialPoints = i => { const p = facialOf(i)?.points; return p ? `<ul class="pts">${p.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; };
const ticks = list => `<ul class="ticks one">${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
function facialDetails(i) {
  const f = facialOf(i);
  if (!f) return '';
  let n = 0;
  const phases = f.phases || (f.note ? null : FACIAL_GENERAL);
  const said = reviews.filter(r => /facial/i.test(r.tags || '') || /facial/i.test(r.text || '')).slice(0, 5);
  return `${f.about ? `<div class="hl"><b>✦ Khaas baatein</b><p>${f.about}</p>${ticks([f.skin, f.kit, f.time].filter(Boolean))}</div>` : ''}
    ${f.ingredients ? `<h3>Key ingredients</h3><div class="ingr">${f.ingredients.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>` : ''}
    <h3>${f.phases ? `Kaise hota hai · ${f.kit}` : 'Kaise hota hai'}</h3>
    ${f.note ? `<p class="note">${f.note}</p>` : ''}
    ${!f.about ? '<p class="note">Aam taur par facial mein ye steps hote hain. Brand aur kit ke hisaab se thoda fark ho sakta hai.</p>' : ''}
    ${phases ? phases.map(([head, photo, steps]) => `<div class="phase"><h4>${head}</h4><ol start="${n + 1}">${steps.map(s => { n++; return `<li>${s}</li>`; }).join('')}</ol><img src="img/p/${photo}.webp" alt="" loading="lazy"></div>`).join('') : ''}
    ${f.results ? `<h3>Kya fark dikhega</h3>${ticks(f.results)}<p class="note">Company ke daave hain; har skin par asar alag ho sakta hai.</p>` : ''}
    <h3>Aftercare tips</h3>${ticks(FACIAL_CARE)}
    <h3>Dhyan dein</h3><ul class="dots">${FACIAL_CAUTION.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3>Clients ke reviews</h3>${said.length ? said.map(reviewCard).join('') : '<p class="note">Facial ka abhi koi review nahi hai.</p>'}
    <a class="btn line" href="#reviews">Review likhein ⭐</a>`;
}
