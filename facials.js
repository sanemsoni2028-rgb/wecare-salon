/* What the Details page of a facial shows.
   The kit entries follow the brand's own product pages (kanpekicare.com, o3plus.com); nothing is added to their claims.
   The other facials get the general flow, marked as general: the salon has not given steps for each kit.
   A kit step is [product photo in img/kit ('' when the brand has none), name, what it is, how it is applied,
   facial photo in img/s, time]. A general phase is [heading, photo in img/s, [steps]].
   The facial photos are free stock pictures that show the kind of step, not this salon. */
const FACIAL = {
  'Kanpeki Anti-Tan Facial': {
    key: 3, hero: ['Tan ko kahiye bye', 'Haldi, aloe vera aur lemon'],
    points: ['Tan aur dhoop se thaki skin ke liye', '4-step kit · haldi, aloe vera, lemon'],
    about: 'Dhoop ke baad wala 4-step facial. Company ke mutabik ye tan hatane, skin ko nikhaarne, nami dene aur aaram pahunchane ke liye hai.',
    skin: 'Sabhi skin types', kit: '4-step kit', box: 'box-t',
    steps: [
      ['t1', 'Lacto Cleanse', 'Halka cleanser', 'Geeli skin par 2–4 minute. Geeli ungliyon se halki massage, phir paani se saaf.', 'wipe', '2–4 min'],
      ['t2', 'Sensi Peel', 'Tan hatane wala halka exfoliator', '10–15 minute. Geeli ungliyon se narmi se massage, phir dhona.', 'cream', '10–15 min'],
      ['t3', 'Comforting Butter', 'Aaram dene wali moisturiser aur repair cream', '30–60 second rukne ke baad poori absorb hone tak massage.', 'massage', '30–60 sec'],
      ['t4', 'Algae Mask', 'Brightening peel-off mask', 'Paani ke saath paste (1:3) banakar moti parat. 20–30 minute, phir peel off.', 'brush', '20–30 min']
    ],
    ingredients: [['Haldi', 'Nikhaar ke liye', 'haldi'], ['Aloe vera', 'Dhoop se thaki skin ko aaram', 'aloe'], ['Lemon', 'Skin ko brighten karne ke liye', 'lemon']],
    results: ['Tan aur dullness kam', 'Dhoop se thaki skin ko aaram', 'Nami aur nikhaar']
  },
  'Kanpeki Bridal Facial': {
    key: 8, hero: ['Dulhan wala glow', 'Kesar, haldi aur Vitamin C'],
    points: ['10-step bridal glow facial', 'Kesar, haldi aur Vitamin C'],
    about: 'Shaadi aur khaas din ke liye 10-step facial. Company ke mutabik ek hi baar mein bridal glow, tan aur dullness kam, dark spots par asar.',
    skin: 'Sabhi skin types. Bahut sensitive skin ho to pehle patch test', kit: '10-step kit', box: 'box-b',
    steps: [
      ['b1', 'Cleansing Lotion', 'Nami banaye rakhne wala cleanser', 'Chehre aur gale par halki massage, phir geeli cotton se saaf.', 'cream'],
      ['b2', 'Exfoliating Rinse', 'Glow dene wala gel wash', 'Beech se bahar ki taraf halke haath se, phir saaf.', 'wipe'],
      ['b3', 'Botanical Peel Vitamin C', 'Exfoliating tonic', 'Gol-gol lagate hain, aankhon se door. Laga rehne dete hain.', 'pads'],
      ['b4', 'Tanix', 'Tan hatane wala mask', '10–15 minute sukhne ke baad gungune kapde se halka scrub aur dhona.', 'brush', '10–15 min'],
      ['b5', 'Beauty Shield', 'Aankhon ke neeche ki care', 'Halke haath se thapthapa kar absorb karte hain.', 'tap'],
      ['b6', 'Souffle', 'Lightening mask', '10–15 minute, phir gungune kapde se massage karte hue saaf.', 'mask', '10–15 min'],
      ['b7', 'Fruit Butter', 'Whitening massage cream', '1 minute rukkar, absorb hone tak massage.', 'massage'],
      ['b8', 'Derma Care Drops', 'Antioxidant serum', 'Chehre aur gale par gol-gol, aankhon se door.', 'serum'],
      ['b9', 'Algues Base + Age Defying Concentrate', 'Peel-off mask (powder + gel)', 'Paste banakar turant lagate hain. 20 minute, phir peel off.', 'remove', '20 min'],
      ['b10', 'UV Filter 30', 'Dhoop se suraksha', 'Aakhir mein sunscreen.', 'cream']
    ],
    ingredients: [['Kesar', 'Dull skin ko brighten, tan kam karne mein madad', 'kesar'], ['Haldi', 'Tanning kam, skin ko aaram', 'haldi'], ['Vitamin C', 'Nikhaar, dark spots par asar', 'vitc'], ['Hyaluronic acid', 'Skin mein nami', 'drop'], ['Lactic, Glycolic & Salicylic acid', 'Halka exfoliation', 'acid']],
    results: ['Bridal jaisa glow', 'Tan aur dullness kam', 'Nami aur kasaav wali skin']
  },
  'Kanpeki Glass Glow Korean Facial': {
    key: 9, hero: ['Glass jaisi dewy skin', 'Korean skincare se inspired'],
    points: ['11-step Korean skincare jaisa facial', 'Argan oil aur hyaluronic acid · SPF 30'],
    about: 'Korean skincare se inspired 11-step facial. Company ke mutabik dull skin ko nikhaarta hai, rough texture smooth karta hai aur dewy glow deta hai.',
    skin: 'Sabhi skin types · dull ya dehydrated skin ke liye khaas', kit: '11-step kit', box: 'box-g', time: '1 ghante se zyada',
    steps: [
      ['g1', 'Milkina Crème Cleanser', 'Oil-based cleansing', 'Chehre aur gale par halke haath se, phir saaf.', 'cream'],
      ['g2', 'Glow Face Rinse', 'Gehri safai', 'Beech se bahar ki taraf, phir dhona.', 'wipe'],
      ['g3', 'Peeling Solution Concentrate', 'Conditioning tonic', 'Gol-gol lagate hain, aankhon se door. Laga rehne dete hain.', 'pads'],
      ['g4', 'Enzyme Microfoliant', 'Rice wala exfoliating mask', '10–15 minute sukhne ke baad gungune kapde se buff karke dhona.', 'brush', '10–15 min'],
      ['g5', 'Derma Care Concentrate', 'Moisturising essence', 'Gol-gol, aankhon se door. Halki garmahat ho sakti hai; jalan ho to turant batayein.', 'serum'],
      ['g6', 'Purifying Gel', 'Hydrating massage gel', 'Chehre par massage.', 'massage'],
      ['g7', 'Redensifying & Filling Concentrate', 'Anti-ageing serum', 'Massage karke skin mein utaarte hain.', 'tap'],
      ['g8', 'Argan Emulsion', 'Nami lock karne wali massage', '1 minute rukkar, absorb hone tak massage.', 'neck'],
      ['g9', 'Illuminating Face Mask', 'Hydrating aur brightening mask', '10–15 minute sukhne dete hain, hatate nahi.', 'mask', '10–15 min'],
      ['g10', 'Allure Mask + Lipid Matrix', 'Peel-off mask (paste + gel)', 'Dono milakar lagate hain. 20 minute, phir peel off.', 'remove', '20 min'],
      ['g11', 'UV Filter 30', 'SPF 30 PA++', 'Aakhir mein sunscreen.', 'cream']
    ],
    ingredients: [['Argan oil', 'Skin ko naram rakhta hai, nami bachata hai', 'oil'], ['Hyaluronic acid', 'Skin ki upari parat mein paani rokta hai', 'drop'], ['Lactic & Salicylic acid', 'Dull parat hatane mein madad', 'acid']],
    results: ['Glass jaisa dewy glow', 'Smooth texture', 'Hydrated skin']
  },
  'O3 Shine & Glow': {
    key: 5, hero: ['Instant shine aur glow', 'Lactic acid aur Alpha Arbutin'],
    points: ['7-step express glow facial', 'Lactic acid aur Alpha Arbutin'],
    about: 'O3+ ka 7-step glow facial. Company ke mutabik dead skin hatata hai, rang ek jaisa karta hai, daag-dhabbe kam karne mein madad karta hai aur shine deta hai.',
    skin: 'Sabhi skin types', kit: '7-step kit', box: 'box-o3s', brand: 'O3+',
    stepNote: 'Steps O3+ kit ke dabbe se. Company ne is kit ke har packet ki alag photo nahi di.',
    steps: [
      ['', 'Brightening Cleansing Foam', 'Cleanser', 'Gol-gol halki massage, phir dhona.', 'cream'],
      ['', 'Lactic Peel', 'Dead skin hatane wala halka peel', 'Patli parat, 3–4 minute, phir saaf.', 'brush', '3–4 min'],
      ['', 'Purifying Tonic', 'Nami dene wala tonic', 'Lagakar absorb hone tak thapthapate hain.', 'tap'],
      ['', 'Arbutin Serum', 'Daag-dhabbon ke liye serum', 'Absorb hone tak massage.', 'serum'],
      ['', 'Dermomelan Cream', 'Massage cream', 'Chehre aur gale par 10–15 minute massage.', 'massage', '10–15 min'],
      ['', 'Arbutin Powder Mask', 'Peel-off mask', 'Paani ke saath paste (1:2) banakar 10–15 minute, phir peel off.', 'mask', '10–15 min'],
      ['', 'Brightening Cream SPF 30', 'Dhoop se suraksha', 'Aakhir mein patli parat.', 'cream']
    ],
    ingredients: [['Lactic acid', 'Dead skin hatane mein madad', 'acid'], ['Alpha Arbutin', 'Dark spots kam karne mein madad', 'drop'], ['Aloe vera', 'Skin ko aaram', 'aloe'], ['Tomato', 'Rang nikhaarne ke liye', 'tomato'], ['Shea butter', 'Skin ko naram rakhta hai', 'butter']],
    results: ['Shine aur glow', 'Naram aur nami wali skin', 'Ek jaisa rang']
  },
  'O3 Youthful': {
    key: 3, hero: ['Youthful glow', 'Collagen aur shea butter'],
    points: ['4-step anti-ageing facial', 'Collagen, shea butter · peel-off mask'],
    about: 'O3+ ka 4-step anti-ageing facial. Company ke mutabik fine lines, jhurriyan aur dark spots kam karne mein madad karta hai, nami deta hai aur youthful glow deta hai.',
    skin: 'Sabhi skin types · 25 saal se upar ke liye', kit: '4-step kit', box: 'box-o3a', brand: 'O3+',
    stepNote: 'Product photos aur steps: O3+ company ki website se.',
    steps: [
      ['a1', 'Milk Wash', 'Cleanser', 'Geele chehre par gol-gol massage, phir dhona.', 'cream'],
      ['a2', 'Sugar Scrub', 'Halka scrub', 'Paani milakar 2–3 minute gol-gol massage, phir dhona.', 'massage', '2–3 min'],
      ['a3', 'Derma Melan Massage Cream', 'Massage cream', 'Poore chehre par gol-gol massage.', 'neck'],
      ['a4', 'Anti Ageing Peel Off Mask', 'Peel-off mask', 'Paani ke saath paste banakar barabar parat. 15–20 minute, phir peel off.', 'mask', '15–20 min']
    ],
    ingredients: [['Collagen', 'Skin mein kasaav aur lachak', 'drop'], ['Shea butter', 'Gehri nami', 'butter'], ['Bisabolol', 'Skin ko aaram', 'chamomile'], ['Jojoba oil', 'Nami bachakar rakhta hai', 'oil'], ['Aloe', 'Skin ko thandak aur aaram', 'aloe']],
    results: ['Fine lines kam dikhna', 'Naram aur nami wali skin', 'Youthful glow']
  }
};
const FACIAL_GENERAL = [
  ['Safai', 'wipe', ['Cleanser se chehre ki safai']],
  ['Scrub aur steam', 'cream', ['Halka scrub', 'Zarurat ho to steam aur blackhead safai']],
  ['Massage', 'massage', ['Cream ya gel se chehre ki massage']],
  ['Pack aur suraksha', 'mask', ['Face pack ya mask', 'Moisturiser aur sunscreen']]
];
const FACIAL_CARE = ['Roz moisturiser aur sunscreen lagayein', '24 ghante tak scrub aur bhaari makeup se bachein', 'Turant garam paani se chehra na dhoyein'];
const FACIAL_CAUTION = ['Face wax, bleach ya D-Tan ke turant baad facial na karwayein', 'Allergy, pimples, eczema ya skin ki koi dawa chal rahi ho to pehle batayein ya doctor se puchein', 'Pregnancy ya breastfeeding mein pehle salah lein', 'Sensitive skin ho to 24 ghante pehle patch test karwayein', 'Aage koi function hai aur facial pehli baar hai, to kaafi din pehle karwayein'];

const facialOf = i => i.cat === 'Facials & Masks' && !/Mask/.test(i.title) ? FACIAL[i.row] || {} : null;
const facialPoints = i => { const p = facialOf(i)?.points; return p ? `<ul class="pts">${p.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; };
const ticks = list => `<ul class="ticks one">${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
const num = n => String(n + 1).padStart(2, '0');
// the box on a plinth, and behind a button the products one by one, on white
const kitBlock = (i, f) => `<div class="kitban"><small>${f.brand || 'Kanpeki'}</small><h3>Aapke chehre par ye kit lagti hai</h3>
    <ul><li>${f.kit}</li><li>${f.skin}</li></ul>
    <img class="kitbox" src="img/kit/${f.box}.webp" alt="${i.row} ki kit" loading="lazy"></div>
  <details class="kitview"><summary>Kit dekhein <span>›</span></summary>
    <ol class="kitsteps">${f.steps.map(([photo, name, what], n) => `<li>${photo ? `<img src="img/kit/${photo}.webp" alt="${name}" width="92" height="92" loading="lazy">` : ''}
      <div><span class="no">${num(n)}</span><b>${name}</b><p>${what}</p></div></li>`).join('')}</ol></details>`;
// the facial as it happens: a numbered line, each step with its photo
const how = list => `<h3 class="big">Kaise hota hai</h3><ol class="how">${list.map((x, n) => `<li><span class="dot">${n + 1}</span>
    <div><b>${x.title}</b>${x.name ? `<small>${x.name}</small>` : ''}<p>${x.text}</p>
    <figure><img src="img/s/${x.shot}.webp" alt="" width="640" height="400" loading="lazy">${x.time ? `<span class="time">${x.time}</span>` : ''}${x.star ? '<span class="star">★ Khaas step</span>' : ''}</figure></div></li>`).join('')}</ol>
  <p class="note">Step wali photos samjhane ke liye hain.</p>`;
function facialDetails(i) {
  const f = facialOf(i);
  if (!f) return '';
  const steps = f.steps
    ? f.steps.map(([, name, what, text, shot, time], n) => ({title: what, name, text, shot, time, star: n === f.key}))
    : FACIAL_GENERAL.map(([title, shot, list]) => ({title, text: list.join(' · '), shot}));
  const said = reviews.filter(r => /facial/i.test(r.tags || '') || /facial/i.test(r.text || '')).slice(0, 5);
  return `${f.about ? `<div class="hl"><b>✦ Khaas baatein</b><p>${f.about}</p>${ticks([f.skin, f.kit, f.time].filter(Boolean))}</div>` : ''}
    ${f.ingredients ? `<h3 class="big">Key ingredients</h3><div class="ingr">${f.ingredients.map(([a, b, img]) => `<div><img src="img/ing/${img}.webp" alt="" width="320" height="240" loading="lazy"><b>${a}</b><small>${b}</small></div>`).join('')}</div>` : ''}
    ${f.steps ? kitBlock(i, f) : ''}
    ${!f.about ? '<p class="note">Aam taur par facial mein ye steps hote hain. Brand aur kit ke hisaab se thoda fark ho sakta hai.</p>' : ''}
    ${how(steps)}
    ${f.stepNote ? `<p class="note">${f.stepNote}</p>` : f.steps ? '<p class="note">Product photos aur steps: Kanpeki company ki website se.</p>' : ''}
    ${f.results ? `<h3 class="big">Kya fark dikhega</h3>${ticks(f.results)}<p class="note">Company ke daave hain; har skin par asar alag ho sakta hai.</p>` : ''}
    <h3 class="big">Aftercare tips</h3>${ticks(FACIAL_CARE)}
    <div class="rec"><small>Recommended</small><p>Achhe asar ke liye <b>3–4 hafte</b> mein ek baar karwayein</p></div>
    <h3 class="big">Dhyan dein</h3><ul class="dots">${FACIAL_CAUTION.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3 class="big">Clients ke reviews</h3>${said.length ? said.map(reviewCard).join('') : '<p class="note">Facial ka abhi koi review nahi hai.</p>'}
    <a class="btn line" href="#reviews">Review likhein ⭐</a>
    <button type="button" class="btn line" data-share>Saheli ko bhejein</button>`;
}
