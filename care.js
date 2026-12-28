/* The Details page of every other service: waxing, manicure and pedicure, threading, bleach, D-Tan, clean-up,
   masks, hair, massage and makeup. Facials are in facials.js, treatments in treat.js.
   A product with a photo says only what its brand (or, for SARA, its sellers) says about it. Where the salon's
   brand is not known the words are general and the page says so. Prices come from the rate list in data.js. */

// ---- products: what is in them, and the brand's own steps ----
const PRODUCTS = {
  vlcc: {pics:['s-vlcc'], brand:'VLCC', name:'Pedicure-Manicure Hand & Foot Kit',
    ing:[['Walnut & lemongrass', 'In the scrub, to remove dead skin cells'], ['Cocoa butter', 'In the cream, nourishes hands and feet'], ['Orange', 'In the anti-tan pack, helps lighten tanned skin'], ['Cuticle oil', 'Softens the cuticles']],
    by:'As described by VLCC.'},
  raaga: {pics:['s-raaga-rose', 's-raaga-aloe', 's-raaga-choc'], brand:'Raaga Professional', name:'6-step single-use Pedicure & Manicure Kit',
    ing:[['Rose extract', 'Rose kit: hydrates and nourishes'], ['Aloe vera extract', 'Aloe Vera kit: nourishes and soothes'], ['Cocoa butter', 'Chocolate kit: deep softening']],
    by:'As described by Raaga Professional. The variant is as per the salon’s stock.'},
  o3: {pics:['s-o3bg'], brand:'O3+', name:'Pedilogix Bubblegum Manicure Pedicure Kit',
    ing:[['Aloe vera', 'Soothes, hydrates and keeps skin moist'], ['Tea tree oil', 'Refreshes and helps remove impurities'], ['Shea butter', 'Nourishes, softens and locks in moisture'], ['Elder flower', 'For firmer, more even-looking skin']],
    by:'As described by O3+. Single-use kit.'},
  honey: {brand:'Honey wax', name:'Classic warm wax', ing:[['Honey', 'Gives the wax its smooth, sticky body'], ['Wax base', 'Grips the hair so it comes off with the strip']], by:'General description; brands differ.'},
  choco: {brand:'Chocolate wax', name:'Warm wax with cocoa', ing:[['Cocoa', 'A skin-softening ingredient with a chocolate smell'], ['Wax base', 'Grips the hair so it comes off with the strip']], by:'General description; brands differ.'},
  rica: {pics:['s-rica-choc', 's-rica-aloe', 's-rica-honey'], brand:'RICA · Made in Italy', name:'Liposoluble (oil-soluble) wax',
    ing:[['White Chocolate', 'With cacao butter, moisturises; for dry skin'], ['Aloe Vera', 'Protects, hydrates and soothes; for sensitive skin'], ['Honey', 'For sensitive skin']],
    claims:['98% natural ingredients', 'Less painful', 'Gentle on sensitive skin', 'Colophony free (Aloe, White Chocolate, Honey)'], by:'As described by RICA. The flavour is as per your skin and the salon’s stock.'},
  sara: {brand:'SARA', name:'Oxy D-Tan', ing:[['Eucalyptus leaf oil', ''], ['Camphor bark oil', ''], ['Clove flower', '']], by:'Key botanicals as listed by sellers.'},
  raagadt: {pics:['s-raagadtan'], brand:'Raaga Professional', name:'De-Tan Cream', ing:[['Kojic acid', 'Helps fade tan and dark patches'], ['Milk extracts', 'Nourishes and softens skin']], by:'As described by Raaga Professional.'},
  ozone: {pics:['s-ozone'], brand:'Ozone', name:'D-Tan Face Pack', ing:[['Arbutin', 'Helps brighten and reduce tan'], ['Kaolin clay', 'Balances excess oil'], ['Shea butter', 'Hydrates and nourishes']], by:'As described by Ozone.'},
  o3dt: {pics:['s-o3dtan'], brand:'O3+', name:'D-Tan Pack', ing:[['Lactic acid', 'Helps remove the dead, tanned layer'], ['Pea extract', 'Calms redness'], ['Mint leaves', 'Soothing, cool feel']], by:'As described by O3+.'}
};

// ---- steps: [title, words, photo in img/p, time] ----
const SPA_STEPS = [
  ['Soak and clean', 'Hands or feet rest in warm water with a cleanser.', 'pedi'],
  ['Nails and cuticles', 'Nails are cut and shaped, cuticles are softened and tidied.', 'filing'],
  ['Scrub', 'A scrub lifts dead, rough skin.', 'hand'],
  ['Massage', 'A relaxing massage with cream.', 'mani'],
  ['Pack and finish', 'A pack rests on the skin, is wiped off and moisturised.', 'spabowl']
];
const PEDI_STEPS = {
  Regular:[['Soak', 'Hands or feet soak in warm water.', 'pedi'], ['Cut and shape', 'Nails are cut and filed to your shape.', 'filing'], ['Nail cleaning', 'Cuticles and under the nails are cleaned.', 'nails-gloves'], ['Wipe dry', 'Wiped clean and dried.', 'nails-red']],
  VLCC:[['Cleanser soak', 'Pediglow Hand & Foot Cleanser in lukewarm water, then rinse and wipe with a hot towel.', 'pedi', '15–20 min'], ['Cuticle oil', 'Massaged well into the cuticles.', 'filing'], ['Walnut scrub', 'Pediglow Hand & Foot Scrub is massaged in and removed with a warm, damp towel.', 'hand'], ['Cocoa butter massage', 'The cream is massaged all over, then wiped with a hot towel.', 'mani', '10 min'], ['Orange anti-tan pack', 'Left on, then wiped or rinsed off.', 'spabowl', '20 min']],
  Raga:[['Soak', 'Warm water soak, with cuticle pushing, brushing and scraping.', 'pedi', '10 min'], ['Cuticle cream', 'Applied to soften the cuticles.', 'filing'], ['Decrystalizer', 'A powder dissolved into the soak.', 'spabowl'], ['Scrub', 'Removes dead skin and impurities.', 'hand'], ['Masque', 'Left for hydration, then rinsed off.', 'nails-gloves', '10 min'], ['Massage cream', 'Massaged in for moisture and a soothing feel.', 'mani', '10–15 min']],
  O3:[['Crystal wash scrub', 'Crystals are poured into warm water to relax hands and feet.', 'pedi'], ['Pedi mani wash', 'Mixed with water to soak and wash.', 'nails-gloves'], ['Micro peel', 'Gently scrubbed to remove dead skin.', 'hand'], ['Bubble gum soak', 'The powder turns the water gel-like to pamper and relax.', 'spabowl'], ['Massage cream', 'Massaged into the skin.', 'mani', '10 min'], ['Mask', 'Applied for soft, supple skin, then wiped off.', 'nails-red', '10–15 min']],
  dtan:[['Clean', 'Hands or feet are cleaned during your manicure or pedicure.', 'pedi'], ['D-Tan pack', 'A tan-removal pack is applied evenly.', 'spabowl'], ['Wipe and moisturise', 'Wiped off after some minutes, then moisturised.', 'hand']]
};
const WAX_STEPS = [
  ['Skin check', 'We look for cuts, sunburn or irritation before starting.', 'arm'],
  ['Clean and prep', 'The skin is cleaned and dried; pre-wax gel or powder as the wax needs.', 'halfleg'],
  ['Warm wax', 'Temperature is tested, then a thin layer goes on in the direction of hair growth.', 'wax'],
  ['Strip', 'A strip is pressed on and pulled off against the growth, with the skin held firm.', 'strip'],
  ['Soothe', 'Left-over wax is removed and a soothing lotion or oil is applied.', 'leg']
];
const FACEWAX_STEPS = [
  ['Skin check', 'Tell us about creams or medicines you use on your face.', 'face'],
  ['Clean and prep', 'The area is cleaned and dried.', 'face3'],
  ['Warm wax', 'A little warm wax goes on in the direction of hair growth.', 'wax'],
  ['Strip', 'Pressed and pulled off quickly against the growth.', 'waxstrip'],
  ['Soothe', 'Cleaned, then a calming gel or lotion.', 'moisturizer']
];
const WAX_CARE = ['No hot water bath, steam or sauna for 24 hours', 'No perfume, deodorant or strong sun on the area for a day', 'Wear loose, clean clothes', 'Exfoliate gently after 2–3 days to avoid ingrown hair'];
const WAX_CAUTION = ['Not on cuts, sunburn, rashes or an infection', 'Tell us if you use retinol or acne medicine such as isotretinoin, or are pregnant or diabetic', 'Hair should be about ¼ inch long for a clean result', 'Slight redness is normal and settles; tell us if it does not'];
const NAIL_CARE = ['Moisturise hands and feet every day', 'Dry well between the toes', 'Wear gloves for washing and cleaning', 'Cotton socks help soft heels stay soft'];
const NAIL_CAUTION = ['Tell us about cuts, a nail or skin infection, or allergies', 'If you are diabetic or have poor circulation, tell us before a pedicure', 'For cracked, bleeding heels, see a doctor first'];

const has = (row, word) => row.startsWith(word);
// each category: its words, and pick(item, row) for what belongs to one row only
const CARE = {
  'Manicure & Pedicure': {
    best:'Clean, soft and well-shaped hands and feet', care:NAIL_CARE, caution:NAIL_CAUTION,
    pick(i, row) {
      if (has(row, 'D-Tan')) return {title:row, about:'An extra tan-removal pack added to your manicure or pedicure.', ticks:['Add it with any manicure or pedicure', 'For tanned hands and feet'], steps:PEDI_STEPS.dtan,
        ing:[['Tan-removal pack', 'Lifts the dull, tanned top layer'], ['Moisturiser', 'Keeps the skin soft after']]};
      const title = `${row} Manicure & Pedicure`;
      if (row === 'Regular') return {title, about:'A simple nail cleaning and shaping. No scrub, massage or pack.', ticks:['Nail cleaning only', 'Quick and neat', 'D-Tan can be added'], steps:PEDI_STEPS.Regular};
      const known = {VLCC:'vlcc', Raga:'raaga', O3:'o3'}[row];
      if (known) return {title, about:`A spa manicure and pedicure with the ${PRODUCTS[known].brand} kit: cleanse, scrub, massage and care.`, ticks:['Branded kit', 'Scrub and massage included', 'D-Tan can be added'], products:[known], steps:PEDI_STEPS[row]};
      return {title, about:row === 'Chocolate' ? 'A spa manicure and pedicure with a cocoa-based kit, for soft, pampered hands and feet.' : `Our ${row} spa manicure and pedicure.`,
        ticks:['Scrub and massage included', 'D-Tan can be added'], steps:SPA_STEPS, ask:true,
        ing:row === 'Chocolate' ? [['Cocoa butter', 'Softens and moisturises'], ['Scrub granules', 'Remove rough, dead skin'], ['Massage cream', 'Keeps skin supple']] : [['Cleanser', 'Washes away dirt'], ['Scrub', 'Removes rough, dead skin'], ['Massage cream and pack', 'Soften and freshen']]};
    }
  },
  'Body Waxing': {
    best:'Smooth, hair-free skin that lasts for weeks', care:WAX_CARE, caution:WAX_CAUTION,
    pick:(i, row) => ({title:row === 'Full Body Wax' ? row : `${row} Waxing`, about:'Hair is removed from the root with warm wax. Choose Honey, Chocolate or RICA; the price for this area is shown above.',
      ticks:['3 wax choices', 'Removes tan-dulled dead skin too', 'Regrowth in about 3–4 weeks'], products:['honey', 'choco', 'rica'], steps:WAX_STEPS})
  },
  'Face Waxing': {
    best:'Removing facial hair quickly and neatly', care:WAX_CARE, caution:[...WAX_CAUTION, 'Not right after a peel or facial'],
    pick(i, row) {
      const type = i.title === 'Full Face Wax' && row.split(' ')[0];
      return type ? {title:`${type} Full Face Wax`, about:`The whole face waxed with ${type === 'Rica' ? 'RICA liposoluble' : type.toLowerCase()} wax.`, ticks:['Whole face', 'Smooth base for make-up', 'Regrowth in about 3–4 weeks'],
        products:[{Honey:'honey', Chocolate:'choco', Rica:'rica'}[type]], steps:FACEWAX_STEPS}
        : {title:`${row} Wax`, about:`Warm wax removes the hair on the ${row.toLowerCase()} from the root.`, ticks:['Quick', 'Neat finish', 'Regrowth in about 3–4 weeks'], steps:FACEWAX_STEPS,
          ing:[['Warm wax', 'Grips the hair so it comes out from the root'], ['Calming gel or lotion', 'Settles the skin after']]};
    }
  },
  'Threading': {
    best:'Clean shaping of brows and face', about:'A twisted cotton thread catches fine hair and pulls it out from the root. No chemicals on the skin.',
    ticks:['Cotton thread only', 'Sharp, clean shape', 'Suits most skin'],
    ing:[['Cotton thread', 'Removes even fine hair from the root'], ['Powder', 'Keeps the skin dry so the thread grips'], ['Soothing gel', 'Calms the skin after']],
    steps:[['Clean and powder', 'The area is cleaned and lightly powdered.', 'brow'], ['Shape', 'Tell us the shape you like.', 'browsalon'], ['Threading', 'Hair is removed with a twisted cotton thread while you hold the skin firm.', 'brow-artist'], ['Soothe', 'A calming gel finishes it.', 'face']],
    care:['Do not touch or scratch the area', 'No bleach, scrub or facial the same day', 'Use a little aloe vera gel if it is red'], caution:['Not on active pimples, cuts or sunburn', 'Tell us if you use acne medicine or retinol'],
    pick:(i, row) => ({title:/Combo|Membership/.test(row) ? row : `${row} Threading`})
  },
  'Bleach': {
    best:'Making fine hair less visible and brightening the look', about:'Bleach lightens the colour of fine hair so that it blends with your skin. It does not remove the hair.',
    ticks:['Instant brighter look', 'Hair is lightened, not removed', 'Patch test first'],
    ing:[['Bleach cream', 'Usually hydrogen peroxide, which lightens the hair'], ['Activator powder', 'Mixed in just before use'], ['Soothing gel', 'Calms the skin after']],
    steps:[['Clean', 'Oil and make-up are removed.', 'cream-side'], ['Patch test', 'A little is tried first.', 'hand'], ['Mix and apply', 'Cream and activator are mixed and spread evenly, away from the eyes.', 'mask-band'], ['Wipe off', 'Removed after a few minutes, as the pack says, then soothed.', 'towelmask']],
    care:['Stay out of strong sun for a day and use sunscreen', 'No scrub or hot water the same day'], caution:['Not on cuts, pimples or irritated skin, or right after waxing or threading', 'Tell us about allergies, pregnancy or skin medicines', 'Burning that does not stop: tell us at once']
  },
  'D-Tan Pack': {
    best:'Reducing sun tan and dullness', about:'A pack that helps lift tan and the dull top layer. Choose your brand; the price for this area is shown above.',
    ticks:['4 brand choices', 'No needles, no pain', 'Best with sunscreen after'], products:['sara', 'raagadt', 'ozone', 'o3dt'],
    steps:[['Clean', 'The area is cleaned.', 'cream-side'], ['Apply the pack', 'An even layer of your chosen D-Tan.', 'dtan'], ['Rest', 'It stays for the time its pack says.', 'clay'], ['Wipe and protect', 'Wiped off, then moisturiser and sunscreen.', 'moisturizer']],
    care:['Use sunscreen (SPF 30+) outdoors', 'No scrub for 24 hours', 'Repeat every 2–3 weeks if tan is heavy'], caution:['Patch test if your skin is sensitive', 'Not on cuts, sunburn or active pimples', 'Tell us if you are pregnant or use acne medicine'],
    pick:(i, row) => ({title:`${row} D-Tan`})
  },
  'Clean-up': {
    best:'A quick fresh face between facials', about:'A short face treatment: cleansing, scrubbing, blackhead removal and a pack.',
    ticks:['Quicker than a facial', 'Removes blackheads', 'Fresh, clean skin'], ask:true,
    ing:[['Cleanser', 'Removes dirt, oil and make-up'], ['Scrub', 'Lifts dead skin'], ['Face pack', 'Draws out oil and calms the skin']],
    steps:[['Cleanse', 'The face is cleaned well.', 'cream-side'], ['Scrub', 'A gentle scrub in small circles.', 'cleanup'], ['Steam and blackheads', 'Steam opens up, blackheads are removed gently.', 'steam'], ['Pack', 'A pack rests and is wiped off, then moisturiser.', 'towelmask']],
    care:['No scrub or heavy make-up for 24 hours', 'Use sunscreen outdoors', 'Once every 2–3 weeks suits most skin'], caution:['Not on active, painful pimples', 'Tell us about allergies or skin medicines'],
    pick:(i, row) => ({title:`${row} Clean-up`})
  },
  'Facials & Masks': {
    best:'An extra boost with a facial or clean-up', caution:['Patch test if your skin is sensitive', 'Tell us about allergies, pregnancy or skin medicines'], care:['Do not wash your face for a few hours', 'Use sunscreen outdoors'],
    pick(i, row) {
      const m = {
        'Sheet Mask':['A soft sheet soaked in serum rests on the face.', 'sheet', [['Serum', 'Gives the skin water and a glow'], ['Sheet', 'Holds the serum close to the skin']]],
        'Mud Mask':['A clay or mud pack that soaks up extra oil.', 'mud', [['Clay or mud', 'Absorbs oil and deep-cleans'], ['Soothing base', 'Keeps the skin from feeling tight']]],
        'Mold Mask':['A powder mixed into a paste that sets and peels off in one piece.', 'towelmask', [['Alginate (from seaweed)', 'Sets into a soft, cooling mould'], ['Added actives', 'Differ by the pack']]],
        'Thermo Mask':['A mask that turns gently warm as it sets.', 'peeloff', [['Mineral powder', 'Warms as it sets'], ['Serum underneath', 'Goes on before the mask']]],
        'LED Mask':['A light mask: you rest with your eyes covered while coloured light shines on the skin.', 'led', [['LED light', 'No products pierce the skin, no pain'], ['Eye cover', 'Protects your eyes']]]
      }[row];
      if (!m) return null;
      return {title:row, about:m[0], ticks:['Relaxing', 'Add to any facial or clean-up'], ing:m[2],
        steps:[['Cleanse', 'The face is cleaned.', 'cream-side'], [row, m[0], m[1], '15–20 min'], ['Finish', 'Removed and followed by moisturiser.', 'moisturizer']],
        ...(row === 'LED Mask' ? {caution:['Tell us if light bothers you, you have epilepsy or take medicine that makes skin light-sensitive', 'Not on sunburn']} : {})};
    }
  },
  'Hair Cut & Spa': {
    best:'Healthy, neat and fresh hair', caution:['Tell us about scalp problems, allergies or recent hair colour or chemical work'],
    pick(i, row) {
      if (i.title === 'Hair Spa') {
        const brand = row.replace(' · Hair Spa', '');
        return {title:brand === 'Hair Spa Treatment' ? brand : `${brand} Hair Spa`, about:'A deep-conditioning treatment with massage and steam for soft, smooth hair.', ticks:['Softer, shinier hair', 'Relaxing head massage', 'Helps dry, frizzy hair'], ask:true,
          ing:[['Spa cream or mask', 'Conditions and softens'], ['Shampoo', 'Cleans the scalp first'], ['Serum', 'Smooths and adds shine']],
          steps:[['Wash', 'Hair and scalp are shampooed.', 'wash'], ['Spa cream', 'Applied in sections, from the middle to the ends.', 'haircare'], ['Massage', 'A relaxing head and neck massage.', 'massager'], ['Steam', 'Steam or a warm towel helps it sink in.', 'deepcond'], ['Rinse and dry', 'Washed out and dried.', 'straight']],
          care:['Do not wash again for a day', 'Use a mild shampoo and conditioner', 'Once or twice a month suits most hair']};
      }
      return {title:row.replace(' (starting)', ''), about:/Cut/.test(row) ? 'A haircut in the style you choose. Show us a photo if you like.' : 'A salon hair wash with massage.',
        ticks:/starting/.test(row) ? ['Starting price', 'Depends on length and style'] : ['Clean, fresh hair'], ing:[['Shampoo', 'Cleans hair and scalp'], ['Conditioner', 'Softens and detangles']],
        steps:/Cut/.test(row) ? [['Talk about the style', 'Tell us what you like.', 'styling'], ...(/Wash/.test(row) ? [['Wash', 'Shampoo and conditioner.', 'wash']] : []), ['Cut', 'Sectioned and cut.', 'cut'], ['Finish', 'Dried and set.', 'cutwash']]
          : [['Wash', 'Shampoo with a gentle massage.', 'wash'], ...(/Deep/.test(row) ? [['Deep conditioning', 'A rich conditioner rests in the hair.', 'deepcond']] : []), ['Dry', 'Towel and dry.', 'styling']],
        care:['Comb gently when wet', 'Trim every 6–8 weeks to keep the shape']};
    }
  },
  'Hair Colour': {
    best:'Covering grey and giving hair a fresh shade', about:'Colour is chosen with you, applied, left to develop and washed out.', ask:true,
    ticks:['Shade chosen with you', '48-hour patch test', 'Conditioning after'],
    ing:[['Colour cream', 'Carries the shade'], ['Developer', 'Mixed in so that the colour takes'], ['Conditioner', 'Softens hair after']],
    steps:[['Patch test', 'A dot behind the ear, 48 hours before.', 'side'], ['Choose the shade', 'We match it to your hair and wish.', 'colourbowl'], ['Apply', 'Section by section.', 'root'], ['Develop', 'Left for the time the colour needs.', 'comb-dark'], ['Wash and condition', 'Rinsed well, then conditioned.', 'wash']],
    care:['Wait a day or two before shampooing', 'Use a colour-safe shampoo', 'Avoid very hot water and too much heat styling'], caution:['Always patch test 48 hours before; never skip it if you have had a reaction', 'Not on a cut or irritated scalp', 'If pregnant or breastfeeding, take advice first'],
    pick(i, row) {
      const extra = /Inova/i.test(row) ? {about:'Root touch-up with L’Oréal INOA, the brand’s ammonia-free colour.', ing:[['Ammonia-free colour (INOA)', 'No ammonia smell'], ['Oil-based system', 'Carries the colour into the hair'], ['Developer', 'Mixed in so that the colour takes']]} : {};
      if (/Highlights/.test(row)) extra.steps = [['Patch test', 'A dot behind the ear, 48 hours before.', 'side'], ['Choose shades', 'Base colour and highlight shade.', 'colourbowl'], ['Base colour', 'Applied all over.', 'root'], ['Streaks in foil', 'Chosen strands are lightened in foils.', 'foil-brush'], ['Wash and condition', 'Rinsed, conditioned and styled.', 'highlights']];
      return {title:row, ...extra};
    }
  },
  'Body Massage & Polishing': {
    best:'Relaxing the body and softening the skin', caution:['Tell us about pregnancy, heart or blood-pressure trouble, fever, recent surgery or a skin infection', 'Tell us if any oil or scent does not suit you'],
    care:['Drink water afterwards', 'Rest a little; no harsh soap the same day', 'Keep skin moisturised'],
    pick(i, row) {
      if (/Polishing/.test(row)) return {title:row.replace(' · ', ' – '), about:'Scrub, massage and pack for the whole body, for smooth, glowing skin.', ticks:['Removes dead skin', 'Smooth, soft body', 'Good before a function'], ask:true,
        ing:[['Body scrub', 'Removes dead, rough skin'], ['Massage cream', 'Softens and moisturises'], [/Herbal/.test(row) ? 'Herbal pack' : 'Body pack', 'Brightens and refreshes']],
        steps:[['Cleanse', 'The skin is cleaned.', 'back'], ['Scrub', 'A body scrub in circles.', 'scrub'], ['Massage', 'With a rich cream.', 'candle'], ['Pack and finish', 'A pack, wiped off, then lotion.', 'polish']]};
      const steam = /Steam/.test(row), scrub = /Scrubbing/.test(row);
      return {title:row, about:scrub ? 'A full body scrub followed by a cream massage.' : `A relaxing full body oil massage${steam ? ', followed by steam' : ''}.`, ticks:['Relaxes tired muscles', 'Soft, nourished skin', 'Calm, restful time'],
        ing:scrub ? [['Body scrub', 'Removes dead skin'], ['Massage cream', 'Softens and moisturises']] : [['Massage oil', 'Nourishes skin and helps the hands glide'], ...(steam ? [['Steam', 'Warms and relaxes']] : [])],
        steps:[['Settle in', 'Tell us the pressure you like.', 'back'], ...(scrub ? [['Scrub', 'A body scrub in circles.', 'scrub'], ['Cream massage', 'Long, relaxing strokes.', 'candle']] : [['Warm oil', 'Oil is warmed a little.', 'oilbowl'], ['Massage', 'Long, relaxing strokes.', 'candle']]), ...(steam ? [['Steam', 'A few minutes of steam.', 'steam']] : []), ['Finish', 'Wiped down and relaxed.', 'polish']]};
    }
  },
  'Makeup': {
    best:'Looking your best on your special day', caution:['Tell us about allergies, sensitive skin or lenses', 'Book bridal and engagement make-up early'], ask:true,
    care:['Remove with cleansing oil or milk before sleeping', 'Then wash and moisturise'],
    ing:[['Primer', 'Smooths the skin and helps make-up stay'], ['Foundation and concealer', 'An even base'], ['Eye and lip colours', 'As per your outfit'], ['Setting spray or powder', 'Helps it last']],
    pick(i, row) {
      const brand = row.replace(/ · .*/, '').replace(/ Makeup$/, ''), kind = i.title.replace(' Makeup', '');
      return {title:`${brand} ${kind} Make-up`, about:`${kind} make-up, ${/Artist/.test(brand) ? `by our ${brand.toLowerCase()}` : `in our ${brand} range`}. Share your outfit and a photo of the look you like.`,
        ticks:['Look planned with you', 'Skin prep included', kind === 'Party' ? 'For parties and functions' : 'For your big day'],
        steps:[['Plan the look', 'Outfit, jewellery and the style you like.', 'palettes'], ['Skin prep', 'Cleanse, moisturise and primer.', 'moisturizer'], ['Base', 'Foundation and concealer to match your skin.', 'blush'], ['Eyes and lips', 'The colours of your look.', 'lipbrush'], ['Set and check', 'Set, then a last look in the mirror.', 'artist-smile']]};
    }
  }
};

// the whole page: photo, price and Add button (buy and trust are built by app.js), then the details
function carePage(i, row, buy, trust) {
  const c = CARE[i.cat];
  const own = c && (c.pick ? c.pick(i, row) : {});
  if (!own) return null;
  const v = {title:row, ...c, ...own};
  const head = `<small class="shcat">${esc(i.cat)}${i.title ? ' · ' + esc(i.title) : ''}</small><h2>${esc(v.title)}</h2>`;
  const card = key => {
    const p = PRODUCTS[key];
    return `<article class="prod">${p.pics ? `<div class="shots n${p.pics.length}">${p.pics.map(x => `<img src="img/kit/${x}.webp" alt="${esc(p.brand)}" width="480" height="480" loading="lazy">`).join('')}</div>` : ''}
      <small>${p.brand}</small><b>${p.name}</b><ul>${p.ing.map(([a, b]) => `<li><strong>${a}</strong>${b ? `<span>${b}</span>` : ''}</li>`).join('')}</ul>
      ${p.claims ? `<p class="claims">${p.claims.map(x => `<em>${x}</em>`).join('')}</p>` : ''}<p class="by">${p.by}</p></article>`;
  };
  const block = (title, body, cls = '') => `<section class="fsec${cls ? ' ' + cls : ''}">${title ? `<h3>${title}</h3>` : ''}${body}</section>`;
  const shots = (v.products || []).some(k => PRODUCTS[k].pics);
  return {title:v.title, html:`<img class="shimg" src="${photoFor(i)}" alt="">
    <div class="fpage">
    <section class="fsec ftop">${head}${buy}</section>
    ${block('', `<p class="kicker">✦ HIGHLIGHTS</p><p class="best">Best for: ${v.best}</p><p>${v.about}</p><ul class="ticks one">${v.ticks.map(x => `<li>${x}</li>`).join('')}</ul>`)}
    ${v.products ? block(v.products.length > 1 ? 'Products to choose from' : 'Product we use', v.products.map(card).join(''), 'prods') : ''}
    ${v.ing && !v.products ? block('Key ingredients', `<ul class="ings">${v.ing.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>${v.ask ? '<p class="note">General list. The exact product differs by brand; ask us to show you the pack before we start.</p>' : ''}`) : ''}
    ${block('How it works', `<ol class="fhow">${v.steps.map(([title, text, shot, time], n) => `<li><span class="dot">${n + 1}</span><div><b>${title}</b><p>${text}</p>
      <figure><img src="img/p/${shot}.webp" alt="" width="360" height="360" loading="lazy">${time ? `<span class="time">${time.replace(' ', '<br>')}</span>` : ''}</figure></div></li>`).join('')}</ol>`)}
    ${block('Aftercare tips', `<ul class="ticks one">${v.care.map(x => `<li>${x}</li>`).join('')}</ul>`)}
    ${block('Please note', `<ul class="dots">${v.caution.map(x => `<li>${x}</li>`).join('')}</ul>`)}
    ${block('', trust + '<button type="button" class="btn line" data-share>Share</button>', 'share')}
    <p class="note credit">${shots ? 'Product photos belong to their brands. ' : ''}Other photos are for illustration. Results differ from person to person.</p></div>`};
}
