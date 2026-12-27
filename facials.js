/* What the Details page of a facial shows.
   The kit entries follow the brand's own product pages (kanpekicare.com, o3plus.com); nothing is added to their claims.
   The other facials get the general flow, marked as general: the salon has not given steps for each kit.
   A kit step is [photo in img/kit (or p/... for an illustration from img/p), name, what it is, how it is applied].
   A general phase is [heading, photo in img/p, [steps]]. */
const FACIAL = {
  'Kanpeki Anti-Tan Facial': {
    points: ['Tan aur dhoop se thaki skin ke liye', '4-step kit · haldi, aloe vera, lemon'],
    about: 'Dhoop ke baad wala 4-step facial. Company ke mutabik ye tan hatane, skin ko nikhaarne, nami dene aur aaram pahunchane ke liye hai.',
    skin: 'Sabhi skin types', kit: '4-step kit', box: 'box-t',
    steps: [
      ['t1', 'Lacto Cleanse', 'Halka cleanser', 'Geeli skin par 2–4 minute. Geeli ungliyon se halki massage, phir paani se saaf.'],
      ['t2', 'Sensi Peel', 'Tan hatane wala halka exfoliator', '10–15 minute. Geeli ungliyon se narmi se massage, phir dhona.'],
      ['t3', 'Comforting Butter', 'Aaram dene wali moisturiser aur repair cream', '30–60 second rukne ke baad poori absorb hone tak massage.'],
      ['t4', 'Algae Mask', 'Brightening peel-off mask', 'Paani ke saath paste (1:3) banakar moti parat. 20–30 minute, phir peel off.']
    ],
    ingredients: [['Haldi', 'Nikhaar ke liye'], ['Aloe vera', 'Dhoop se thaki skin ko aaram'], ['Lemon', 'Skin ko brighten karne ke liye']],
    results: ['Tan aur dullness kam', 'Dhoop se thaki skin ko aaram', 'Nami aur nikhaar']
  },
  'Kanpeki Bridal Facial': {
    points: ['10-step bridal glow facial', 'Kesar, haldi aur Vitamin C'],
    about: 'Shaadi aur khaas din ke liye 10-step facial. Company ke mutabik ek hi baar mein bridal glow, tan aur dullness kam, dark spots par asar.',
    skin: 'Sabhi skin types. Bahut sensitive skin ho to pehle patch test', kit: '10-step kit', box: 'box-b',
    steps: [
      ['b1', 'Cleansing Lotion', 'Nami banaye rakhne wala cleanser', 'Chehre aur gale par halki massage, phir geeli cotton se saaf.'],
      ['b2', 'Exfoliating Rinse', 'Glow dene wala gel wash', 'Beech se bahar ki taraf halke haath se, phir saaf.'],
      ['b3', 'Botanical Peel Vitamin C', 'Exfoliating tonic', 'Gol-gol lagate hain, aankhon se door. Laga rehne dete hain.'],
      ['b4', 'Tanix', 'Tan hatane wala mask', '10–15 minute sukhne ke baad gungune kapde se halka scrub aur dhona.'],
      ['b5', 'Beauty Shield', 'Aankhon ke neeche ki care', 'Halke haath se thapthapa kar absorb karte hain.'],
      ['b6', 'Souffle', 'Lightening mask', '10–15 minute, phir gungune kapde se massage karte hue saaf.'],
      ['b7', 'Fruit Butter', 'Whitening massage cream', '1 minute rukkar, absorb hone tak massage.'],
      ['b8', 'Derma Care Drops', 'Antioxidant serum', 'Chehre aur gale par gol-gol, aankhon se door.'],
      ['b9', 'Algues Base + Age Defying Concentrate', 'Peel-off mask (powder + gel)', 'Paste banakar turant lagate hain. 20 minute, phir peel off.'],
      ['b10', 'UV Filter 30', 'Dhoop se suraksha', 'Aakhir mein sunscreen.']
    ],
    ingredients: [['Kesar', 'Dull skin ko brighten, tan kam karne mein madad'], ['Haldi', 'Tanning kam, skin ko aaram'], ['Vitamin C', 'Nikhaar, dark spots par asar'], ['Hyaluronic acid', 'Skin mein nami'], ['Lactic, Glycolic & Salicylic acid', 'Halka exfoliation']],
    results: ['Bridal jaisa glow', 'Tan aur dullness kam', 'Nami aur kasaav wali skin']
  },
  'Kanpeki Glass Glow Korean Facial': {
    points: ['11-step Korean skincare jaisa facial', 'Argan oil aur hyaluronic acid · SPF 30'],
    about: 'Korean skincare se inspired 11-step facial. Company ke mutabik dull skin ko nikhaarta hai, rough texture smooth karta hai aur dewy glow deta hai.',
    skin: 'Sabhi skin types · dull ya dehydrated skin ke liye khaas', kit: '11-step kit', box: 'box-g', time: '1 ghante se zyada',
    steps: [
      ['g1', 'Milkina Crème Cleanser', 'Oil-based cleansing', 'Chehre aur gale par halke haath se, phir saaf.'],
      ['g2', 'Glow Face Rinse', 'Gehri safai', 'Beech se bahar ki taraf, phir dhona.'],
      ['g3', 'Peeling Solution Concentrate', 'Conditioning tonic', 'Gol-gol lagate hain, aankhon se door. Laga rehne dete hain.'],
      ['g4', 'Enzyme Microfoliant', 'Rice wala exfoliating mask', '10–15 minute sukhne ke baad gungune kapde se buff karke dhona.'],
      ['g5', 'Derma Care Concentrate', 'Moisturising essence', 'Gol-gol, aankhon se door. Halki garmahat ho sakti hai; jalan ho to turant batayein.'],
      ['g6', 'Purifying Gel', 'Hydrating massage gel', 'Chehre par massage.'],
      ['g7', 'Redensifying & Filling Concentrate', 'Anti-ageing serum', 'Massage karke skin mein utaarte hain.'],
      ['g8', 'Argan Emulsion', 'Nami lock karne wali massage', '1 minute rukkar, absorb hone tak massage.'],
      ['g9', 'Illuminating Face Mask', 'Hydrating aur brightening mask', '10–15 minute sukhne dete hain, hatate nahi.'],
      ['g10', 'Allure Mask + Lipid Matrix', 'Peel-off mask (paste + gel)', 'Dono milakar lagate hain. 20 minute, phir peel off.'],
      ['g11', 'UV Filter 30', 'SPF 30 PA++', 'Aakhir mein sunscreen.']
    ],
    ingredients: [['Argan oil', 'Skin ko naram rakhta hai, nami bachata hai'], ['Hyaluronic acid', 'Skin ki upari parat mein paani rokta hai'], ['Lactic & Salicylic acid', 'Dull parat hatane mein madad']],
    results: ['Glass jaisa dewy glow', 'Smooth texture', 'Hydrated skin']
  },
  'O3 Shine & Glow': {
    points: ['7-step express glow facial', 'Lactic acid aur Alpha Arbutin'],
    about: 'O3+ ka 7-step glow facial. Company ke mutabik dead skin hatata hai, rang ek jaisa karta hai, daag-dhabbe kam karne mein madad karta hai aur shine deta hai.',
    skin: 'Sabhi skin types', kit: '7-step kit', box: 'box-o3s', brand: 'O3+',
    stepNote: 'Steps O3+ kit ke dabbe se. Company ne har packet ki alag photo nahi di, isliye step wali photos sirf samjhane ke liye hain.',
    steps: [
      ['p/cream-smile', 'Brightening Cleansing Foam', 'Cleanser', 'Gol-gol halki massage, phir dhona.'],
      ['p/peel', 'Lactic Peel', 'Dead skin hatane wala halka peel', 'Patli parat, 3–4 minute, phir saaf.'],
      ['p/cream-side', 'Purifying Tonic', 'Nami dene wala tonic', 'Lagakar absorb hone tak thapthapate hain.'],
      ['p/serum', 'Arbutin Serum', 'Daag-dhabbon ke liye serum', 'Absorb hone tak massage.'],
      ['p/massage-face', 'Dermomelan Cream', 'Massage cream', 'Chehre aur gale par 10–15 minute massage.'],
      ['p/peeloff', 'Arbutin Powder Mask', 'Peel-off mask', 'Paani ke saath paste (1:2) banakar 10–15 minute, phir peel off.'],
      ['p/moisturizer', 'Brightening Cream SPF 30', 'Dhoop se suraksha', 'Aakhir mein patli parat.']
    ],
    ingredients: [['Lactic acid', 'Dead skin hatane mein madad'], ['Alpha Arbutin', 'Dark spots kam karne mein madad'], ['Aloe vera', 'Skin ko aaram'], ['Tomato', 'Rang nikhaarne ke liye'], ['Shea butter', 'Skin ko naram rakhta hai']],
    results: ['Shine aur glow', 'Naram aur nami wali skin', 'Ek jaisa rang']
  },
  'O3 Youthful': {
    points: ['4-step anti-ageing facial', 'Collagen, shea butter · peel-off mask'],
    about: 'O3+ ka 4-step anti-ageing facial. Company ke mutabik fine lines, jhurriyan aur dark spots kam karne mein madad karta hai, nami deta hai aur youthful glow deta hai.',
    skin: 'Sabhi skin types · 25 saal se upar ke liye', kit: '4-step kit', box: 'box-o3a', brand: 'O3+',
    stepNote: 'Product photos aur steps: O3+ company ki website se.',
    steps: [
      ['a1', 'Milk Wash', 'Cleanser', 'Geele chehre par gol-gol massage, phir dhona.'],
      ['a2', 'Sugar Scrub', 'Halka scrub', 'Paani milakar 2–3 minute gol-gol massage, phir dhona.'],
      ['a3', 'Derma Melan Massage Cream', 'Massage cream', 'Poore chehre par gol-gol massage.'],
      ['a4', 'Anti Ageing Peel Off Mask', 'Peel-off mask', 'Paani ke saath paste banakar barabar parat. 15–20 minute, phir peel off.']
    ],
    ingredients: [['Collagen', 'Skin mein kasaav aur lachak'], ['Shea butter', 'Gehri nami'], ['Bisabolol', 'Skin ko aaram'], ['Jojoba oil', 'Nami bachakar rakhta hai'], ['Aloe', 'Skin ko thandak aur aaram']],
    results: ['Fine lines kam dikhna', 'Naram aur nami wali skin', 'Youthful glow']
  }
};
const FACIAL_GENERAL = [
  ['Safai', 'forehead-massage', ['Cleanser se chehre ki safai']],
  ['Scrub aur steam', 'steam', ['Halka scrub', 'Zarurat ho to steam aur blackhead safai']],
  ['Massage', 'massage-face', ['Cream ya gel se chehre ki massage']],
  ['Pack aur suraksha', 'towelmask', ['Face pack ya mask', 'Moisturiser aur sunscreen']]
];
const FACIAL_CARE = ['Roz moisturiser aur sunscreen lagayein', '24 ghante tak scrub aur bhaari makeup se bachein', 'Turant garam paani se chehra na dhoyein', '3–4 hafte mein ek baar karwana achha rehta hai'];
const FACIAL_CAUTION = ['Face wax, bleach ya D-Tan ke turant baad facial na karwayein', 'Allergy, pimples, eczema ya skin ki koi dawa chal rahi ho to pehle batayein ya doctor se puchein', 'Pregnancy ya breastfeeding mein pehle salah lein', 'Sensitive skin ho to 24 ghante pehle patch test karwayein', 'Aage koi function hai aur facial pehli baar hai, to kaafi din pehle karwayein'];

const facialOf = i => i.cat === 'Facials & Masks' && !/Mask/.test(i.title) ? FACIAL[i.row] || {} : null;
const facialPoints = i => { const p = facialOf(i)?.points; return p ? `<ul class="pts">${p.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; };
const ticks = list => `<ul class="ticks one">${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
const kitSteps = (i, f) => `<h3>Kit aur products</h3>
  <img class="kitbox" src="img/kit/${f.box}.webp" alt="${i.row} ki kit" loading="lazy">
  <h3>Kaise hota hai · ${f.kit}</h3>
  <ol class="kitsteps">${f.steps.map(([photo, name, what, how], n) => `<li><img src="img/${photo.includes('/') ? photo : 'kit/' + photo}.webp" alt="${name}" width="84" height="84" loading="lazy">
    <div><small>Step ${n + 1}</small><b>${name}</b><i>${what}</i><p>${how}</p></div></li>`).join('')}</ol>
  <p class="note">${f.stepNote || 'Product photos aur steps: Kanpeki company ki website se.'}</p>`;
function facialDetails(i) {
  const f = facialOf(i);
  if (!f) return '';
  let n = 0;
  const phases = f.steps ? null : FACIAL_GENERAL;
  const said = reviews.filter(r => /facial/i.test(r.tags || '') || /facial/i.test(r.text || '')).slice(0, 5);
  return `${f.about ? `<div class="hl"><b>✦ Khaas baatein</b><p>${f.about}</p>${ticks([f.skin, f.kit, f.time].filter(Boolean))}</div>` : ''}
    ${f.ingredients ? `<h3>Key ingredients</h3><div class="ingr">${f.ingredients.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>` : ''}
    ${f.steps ? kitSteps(i, f) : '<h3>Kaise hota hai</h3>'}
    ${!f.about ? '<p class="note">Aam taur par facial mein ye steps hote hain. Brand aur kit ke hisaab se thoda fark ho sakta hai.</p>' : ''}
    ${phases ? phases.map(([head, photo, steps]) => `<div class="phase"><h4>${head}</h4><ol start="${n + 1}">${steps.map(s => { n++; return `<li>${s}</li>`; }).join('')}</ol><img src="img/p/${photo}.webp" alt="" loading="lazy"></div>`).join('') : ''}
    ${f.results ? `<h3>Kya fark dikhega</h3>${ticks(f.results)}<p class="note">Company ke daave hain; har skin par asar alag ho sakta hai.</p>` : ''}
    <h3>Aftercare tips</h3>${ticks(FACIAL_CARE)}
    <h3>Dhyan dein</h3><ul class="dots">${FACIAL_CAUTION.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3>Clients ke reviews</h3>${said.length ? said.map(reviewCard).join('') : '<p class="note">Facial ka abhi koi review nahi hai.</p>'}
    <a class="btn line" href="#reviews">Review likhein ⭐</a>`;
}
