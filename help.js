'use strict';
/* We Care Helper: instant answers from the salon's own rate list and details (data.js).
   It runs on the client's phone: no cost, no key, works offline, and it never makes up a price.
   app.js shows the chat; helpReply() here decides what to say. */

const HELP_CHIPS = ['Threading offer', 'Rate list', 'Timing', 'Address', 'Offers', 'Bridal package', 'Apna package', 'Home service', 'Booking kaise karein', 'Review dena hai'];

// the way clients actually type: Hinglish and spelling slips, turned into rate-list words
const HELP_WORDS = {
  haath:'hand', hath:'hand', hands:'hand', haathon:'hand', pair:'leg', pairon:'leg', paer:'leg', paon:'leg', tang:'leg', legs:'leg',
  bagal:'underarm', eyebrow:'eyebrows', ibrow:'eyebrows', aibrow:'eyebrows', eyebro:'eyebrows', bhau:'eyebrows', bhaunh:'eyebrows', bhonh:'eyebrows',
  thread:'threading', waxing:'wax', vax:'wax', facials:'facial', fecial:'facial', feshial:'facial',
  baal:'hair', bal:'hair', balon:'hair',
  color:'colour', coloring:'colour', colouring:'colour', rang:'colour', highlight:'highlights', streaks:'streak',
  smoothening:'rebonding', smoothing:'rebonding', straightening:'rebonding', straight:'rebonding',
  manicure:'mani', pedicure:'pedi', nail:'mani', nails:'mani', maalish:'massage', malish:'massage', massaj:'massage',
  polish:'polishing', scrub:'scrubbing', dulhan:'bridal', bride:'bridal', shaadi:'bridal', shadi:'bridal', wedding:'bridal', bridle:'bridal',
  sagai:'engagement', mangni:'engagement', tan:'dtan', detan:'dtan', blich:'bleach', bleaching:'bleach', makup:'makeup', mekup:'makeup', mekap:'makeup',
  masks:'mask', treatments:'treatment', peels:'peel',
  'रेट':'rate', 'कीमत':'rate', 'दाम':'rate', 'वैक्स':'wax', 'फेशियल':'facial', 'थ्रेडिंग':'threading', 'ब्लीच':'bleach', 'मेकअप':'makeup',
  'दुल्हन':'bridal', 'बाल':'hair', 'मसाज':'massage', 'आइब्रो':'eyebrows', 'समय':'timing', 'टाइम':'timing', 'पता':'address', 'बुकिंग':'booking', 'ऑफर':'offer'
};
const HELP_ASKED = {cut:'haircut', cutting:'haircut', katwana:'haircut', katvana:'haircut'};
// words that do not name a service
const HELP_SKIP = new Set('a an and are at be can do for from have i in is it me my of on or the to we what with you your price rate cost charge kitna kitne kitni ka ki ke ko kya hai hain h ho hota hoga karna karwana krna karvana chahiye please plz pls ji aap salon service services batao bataiye bataye bata mein se par pe aur bhi sakta sakti milega milegi available kuch koi wala wali time one combo combos package packages offer offers'.split(' '));
// words that help to narrow down, but are too vague to pick a service alone
const HELP_WEAK = new Set(['full', 'face', 'body', 'half', 'front', 'back', 'regular', 'basic', 'advance', 'treatment', 'pack', 'starting', 'dark', 'new']);

const HELP_INTENTS = {
  greet: / (hi|hii|hello|hey|hlo|namaste|namaskar|नमस्ते) /,
  thanks: / (thanks|thank|thankyou|dhanyavad|shukriya|ok|okay) /,
  duration: / duration | kitn[ai] (der|time|samay|timing) | der lag/,
  time: / (timing|timings|time|kab|khula|khulta|khulte|khul|band|open|close|closed|baje|hours|sunday|holiday|chutti) /,
  where: / (address|location|kahan|kaha|kidhar|map|direction|reach|landmark|jagah|nearby) /,
  contact: / (phone|number|call|contact|whatsapp|mobile) /,
  book: / (book|booking|appointment|slot|reserve) /,
  cancel: / (cancel|reschedule|postpone|badalna) /,
  home: / (home|ghar|doorstep) /,
  pass: / (pass|membership|member|yearly|saal|annual|पास|साल) /,
  pay: / (pay|payment|upi|cash|card|paytm|gpay|phonepe|advance|online|qr|scan|scanner) /,
  mypack: / (apna|apni|khud|custom) (.* )?(package|packages|packege|pkg) | (package|packages|packege) (.* )?(banana|banaye|banayein|banao|bana|banaun|banwana) /,
  offer: / (offer|offers|discount|deal|combo|combos|package|packages|saving|savings) /,
  cheap: / (sasta|sasti|saste|cheap|budget|lowest) /,
  insta: / (insta|instagram|photo|photos|work|portfolio|video|reel) /,
  review: / (review|reviews|rating|feedback|tareef) /,
  refer: / (refer|referal|referral|reffer|refferal|रेफर|रेफरल) | (dost|dosto|doston|saheli|saheliyon|saheliyan|friend|friends|दोस्त|दोस्तों|सहेली) (\S+ )*?(bula\S*|bulwa\S*|laane|bhej\S*|suggest|recommend|बुला\S*) | 1500 (\S+ )*?free | free (\S+ )*?1500 /,
  spin: / (spin|wheel|lucky|coupon) /,
  list: / (list|menu|rates|rate|price|prices|kharcha|kitna|kitne|kitni|sab|saari|sari) /,
  visit: / (aana|aau|aaun|aaungi|aaunga|walkin|walk) | aa (sakti|sakta|sakte|jau|jaun|jaungi) /,
  complaint: / (complaint|kharab|bekar|refund|shikayat|worst|angry) /,
  safety: / (pregnant|pregnancy|allergy|allergic|infection|burn|rash|rashes|medicine) | skin problem /,
  unlisted: / (headmassage|mehendi|mehndi|henna|art|nailart|extension|extensions|lash|lashes|eyelash|microblading|tattoo|piercing|saree|draping) /,
  bday: / (birthday|bday|janamdin|janmadin|anniversary|saalgirah|calendar|calender|जन्मदिन|बर्थडे|सालगिरह) /,
  bot: / (bot|robot|human|insaan) | kaun ho | are you /
};

// common skin and hair worries -> services from the rate list (category, name)
const HELP_CONCERNS = [
  [/ (pimple|pimples|acne|muhase|muhaase|keel) /, 'Pimples ke liye', [['Advanced Skin Treatments', 'Acne Peel'], ['Clean-up', 'O3']]],
  [/ (pigmentation|jhai|jhaiyan|daag|dhabbe|blemish|blemishes|kalapan) /, 'Daag aur pigmentation ke liye', [['Advanced Skin Treatments', 'Blemishes Peel'], ['Advanced Skin Treatments', 'Dark Neck Pigmentation'], ['Advanced Skin Treatments', 'Hand Pigmentation Peel']]],
  [/ (glow|dull|chamak|rangat) /, 'Glow ke liye', [['Facials & Masks', 'O3 Shine & Glow'], ['Facials & Masks', 'VLCC Insta Glow'], ['Advanced Skin Treatments', 'Glow Peel']]],
  [/ (dandruff|rusi|russi) /, 'Dandruff ke liye', [['Hair Treatments', 'High Frequency Dandruff Treatment']]],
  [/ (hairfall|jhad|jhadna|jhadte|dry|rukhe|damaged|frizz|frizzy) /, 'Baalon ki care ke liye', [['Hair Cut & Spa', 'Hair Spa Treatment'], ['Hair Treatments', 'Oil Therapy']]]
];

function helpTokens(text) {
  return String(text).toLowerCase().replace(/[’']/g, '')
    .replace(/\bd[\s-]+tan/g, 'dtan').replace(/clean[\s-]*up/g, 'cleanup').replace(/hair[\s-]*cut/g, 'haircut').replace(/hair[\s-]*fall/g, 'hairfall')
    .replace(/head[\s-]*massage|champi|\b(?:sir|sar)(?: ki)? (?:maalish|malish|massage)/g, 'headmassage').replace(/full[\s-]*body/g, 'fullbody').replace(/upper[\s-]*lips?/g, 'upperlip').replace(/under[\s-]*arms?/g, 'underarm').replace(/make[\s-]*up/g, 'makeup')
    .split(/[^a-z0-9\u0900-\u097f]+/).filter(Boolean).map(w => HELP_WORDS[w] || w);
}

let helpIndex = null;
// services that match the most words of the question, in rate-list order
function helpServices(words) {
  helpIndex ||= Object.values(ITEMS).filter(i => i.cat !== 'Bridal' && i.cat !== 'Combo')
    .map(i => ({i, tokens:new Set(helpTokens(`${i.label} ${i.title || i.cat}`))}));
  let wanted = [...new Set(words.filter(w => w.length > 1 && !/^\d+$/.test(w) && !HELP_SKIP.has(w)))];
  if (wanted.includes('haircut')) wanted = wanted.filter(w => w !== 'hair');
  const scored = [];
  for (const {i, tokens} of helpIndex) {
    const hit = wanted.filter(w => tokens.has(w));
    if (hit.some(w => !HELP_WEAK.has(w))) scored.push({i, n:hit.length});
  }
  const best = Math.max(0, ...scored.map(x => x.n));
  let found = scored.filter(x => x.n === best).map(x => x.i);
  // "pedicure" alone should not list manicure, and the other way round
  if (wanted.includes('pedi') && !wanted.includes('mani')) found = found.filter(i => !/\(Mani\)|for Manicure/.test(i.label));
  if (wanted.includes('mani') && !wanted.includes('pedi')) found = found.filter(i => !/\(Pedi\)|for Pedicure/.test(i.label));
  return found;
}

function helpReply(question) {
  const words = helpTokens(question).map(w => HELP_ASKED[w] || w), line = ` ${words.join(' ')} `;
  const is = k => HELP_INTENTS[k].test(line);
  const out = {text:[], ids:[], links:[]};
  const say = t => out.text.push(t);
  const link = (label, href) => { if (!out.links.some(l => l.href === href)) out.links.push({label, href}); };
  const askSalon = () => link('WhatsApp par puchein', wa(SALON.whatsapp, 'Hello We Care Salon, ' + question.trim()));
  const call = () => link('Call salon', 'tel:+91' + SALON.phones[0]);
  const reply = () => ({text:out.text.join('\n\n'), ids:[...new Set(out.ids)].slice(0, 6), links:out.links.slice(0, 4)});

  if (is('complaint')) { say('Aapko pareshani hui, iske liye maafi. Salon se seedha baat karein, turant dekha jayega.'); askSalon(); call(); return reply(); }
  if (is('bot')) { say('Main Chiku hoon, We Care ka automatic helper, insaan nahi. Jawab salon ki rate list aur details se aate hain. Insaan se baat karni ho to WhatsApp ya call karein.'); askSalon(); call(); return reply(); }

  if (is('safety')) { say('Pregnancy, allergy ya koi skin problem ho to service se pehle salon ko zaroor batayein. Naya product lagwane se pehle patch test karwayein, aur medical baat ke liye doctor se salah lein.'); askSalon(); }

  const asked = passItem();
  if (asked && (is('pass') || (words.includes('threading') && (is('offer') || words.includes('free'))))) {
    say(`पूरे साल थ्रेडिंग फ्री! सिर्फ़ एक बार ${inr(asked.price)} दीजिए, फिर 1 साल तक आइब्रो, फ़ोरहेड, अपर लिप और फुल फेस थ्रेडिंग जितनी बार चाहें करवाइए।`);
    if (passGift()) say(`31 दिसंबर तक नया पास बुक करने पर ${inr(passGift().worth)} का ${GIFT_HI} सैलून पर बिल्कुल फ्री।`);
    link('ऑफ़र देखें और बुक करें', '#pass');
    return reply();
  }

  if (is('mypack')) {
    say('"Apna Package" page par apni pasand ki services par tick kijiye, total wahin dikhega. Naam dekar save kijiye, phir ek tap mein cart mein daal kar book kar lijiye.');
    link('Apna Package banayein', '#mypack');
    return reply();
  }

  const unlisted = is('unlisted');
  if (unlisted) { say('Yeh service rate list mein nahi hai. Salon se WhatsApp par puch lein.'); askSalon(); call(); }

  const bridal = words.includes('bridal');
  if (bridal) {
    if (words.includes('makeup')) {
      say('Yeh hain bridal makeup ke rate. Poore bridal packages bhi hain, neeche dekhein.');
      out.ids.push(...helpServices(['bridal', 'makeup']).map(i => i.id));
    } else {
      say('Yeh hain bridal packages. Har package mein kya milta hai, "Bridal packages" page par likha hai.');
      out.ids.push(...BRIDALS.map(p => p.id));
    }
    link('Bridal packages', '#bridal'); link('Makeup rates', '#cat-makeup'); link('Dulhan Countdown', '#dulhan');
  }

  let concern = false;
  for (const [re, title, list] of HELP_CONCERNS) {
    if (!re.test(line)) continue;
    concern = true;
    say(`${title} yeh services hain. Aapki skin ya baal dekh kar salon sahi wali batayega; zyada dikkat ho to doctor se milein.`);
    out.ids.push(...list.map(([cat, name]) => Object.values(ITEMS).find(i => i.cat === cat && i.short === name)?.id).filter(Boolean));
  }

  if (is('duration')) { say('Kitna time lagega yeh service aur aapke baalon ya skin par depend karta hai. Salon se puch lein.'); askSalon(); }
  else if (is('time') || is('visit')) {
    say(`Salon saaton din khula rehta hai, ${t12(SALON.open)} se ${t12(SALON.close)} tak.`);
    if (is('visit')) { say('Pehle se time lena ho to service ke aage "Add +" dabakar book karein.'); link('Services dekhein', '#home'); }
  }
  if (is('where')) { say(`Salon ka pata:\n${SALON.address}\n${SALON.landmark}`); link('Map par dekhein', SALON.mapUrl); }
  if (is('contact')) { say(`Phone / WhatsApp: ${SALON.phones.join(', ')}`); call(); link('WhatsApp', wa(SALON.whatsapp)); }
  if (is('cancel')) { say('Booking "Bookings" tab se cancel kar sakte hain, kam se kam 2 ghante pehle. Time badalna ho to salon ko WhatsApp karein.'); link('My bookings', '#bookings'); askSalon(); }
  else if (is('book')) { say('Booking aise karein:\n1. Service ke aage "Add +" dabayein\n2. Cart kholein, din aur pasand ka time chunein\n3. Naam aur number likh kar WhatsApp par Send karein\nSalon khali slot dekh kar time pakka karega.'); link('Services dekhein', '#home'); }
  if (is('home')) {
    say(SALON.homeService ? 'Haan, ghar par service milti hai. Cart mein "At Home" chunein aur address likhein. Area aur travel charge salon confirm karega.' : 'Abhi service salon mein hi hoti hai.');
  }
  if (is('pay')) {
    say(`Payment service ke baad, cash ya UPI se.${upiOn() ? ' Salon ka UPI QR yahan hai.' : ''} Bridal advance ke baare mein salon se puchein.`);
    if (upiOn()) link('UPI QR dekhein', '#pay');
  }
  if (is('insta')) { say(`Salon ka kaam Instagram par dekhein: @${SALON.instagram}`); link('Instagram kholein', `https://www.instagram.com/${SALON.instagram}`); }
  if (is('review')) { say('Aapka review humare liye important hai. Neeche button dabayein, ek minute lagega.'); link('Review likhein', '#reviews'); }
  if (SPECIAL.on && is('bday')) {
    say(`Birthday ya anniversary “Mera Calendar” mein daalein. Us din aapke liye: ${giftText('birthday')}. Booking ke saath salon ko bhi pata chalega.`);
    link('Mera Calendar kholein', '#calendar');
  }
  if (REFER.on && is('refer')) {
    say(`${REFER.need} dost bulaayein: har dost minimum ${inr(REFER.min)}/- ki service le, to aapko ${inr(REFER.reward)} tak ki service free. Apna link yahan se bhejein.`);
    link('Dost bulaayein', '#refer');
  }
  if (is('spin')) {
    const won = liveSpin();
    say(won ? `Aapka lucky spin offer: ${won.label}, ${niceDate(won.till)} tak (code ${won.code}).`
      : savedSpin() ? 'Aapka lucky spin ho chuka hai. Yeh ek hi baar milta hai.'
      : WHEEL.on ? 'Pehli baar We Care ID banane wale client ko ek Lucky Spin milta hai, sirf ek baar.'
      : 'Abhi koi lucky spin chalu nahi hai. Offers yahan dekhein.');
    link(won ? 'Cart dekhein' : 'Saare offers', won ? '#cart' : '#offers');
  }

  if ((is('offer') || (is('cheap') && !helpServices(words).length)) && !bridal) {
    const lines = offers.map(o => `• ${o.title}${o.details ? ': ' + o.details : ''}`);
    if (REFER.on) lines.push(`• ${REFER.need} dost bulaayein, ${inr(REFER.reward)} ki service free`);
    if (OFFER.off > 0) lines.push(`• ${inr(OFFER.min)} ya usse upar ke bill par ${inr(OFFER.off)} kam`);
    const best = COMBOPACKS.filter(p => p.old > p.price);
    lines.push(...best.map(p => `• ${p.name}: ${inr(p.old)} ki jagah ${inr(p.price)}`), '• Waxing aur threading combos par bhi bachat');
    say(`Abhi ke offers aur combos:\n${lines.join('\n')}`);
    out.ids.push(...best.map(p => p.id), ...COMBOPACKS.filter(p => !(p.old > p.price)).map(p => p.id));
    link('Saare offers', '#offers');
  }

  const found = bridal || concern || unlisted || is('review') || is('spin') ? [] : helpServices(words);
  if (is('cheap')) found.sort((a, b) => a.price - b.price);
  if (found.length && is('safety')) {
    // no "Add +" next to a health question: only a way to the rate list
    for (const cat of [...new Set(found.map(i => i.cat))].slice(0, 2)) link(`${cat} ki list`, '#cat-' + CATS.find(c => c.name === cat).id);
  } else if (found.length) {
    const prices = found.map(i => i.price), low = Math.min(...prices), high = Math.max(...prices);
    say(found.length === 1 ? `${found[0].label}: ${found[0].from ? 'shuru ' : ''}${inr(low)}${found[0].from ? ' se' : ''}`
      : `${found.length} services mili, ${inr(low)} se ${inr(high)} tak. "Add +" se seedha cart mein daalein.`);
    out.ids.push(...found.map(i => i.id));
    for (const cat of [...new Set(found.map(i => i.cat))].slice(0, 2)) link(`${cat} ki list`, '#cat-' + CATS.find(c => c.name === cat).id);
  } else if (is('list') && !out.text.length) {
    say('Rate list ki categories:\n' + CATS.map(c => `• ${c.name}: ${inr(lowest(c.name))} se`).join('\n'));
    link('Saari services', '#home');
  }

  if (!out.text.length) {
    if (is('greet')) say('Namaste! 🙏 Kis service ya jaankari ke baare mein puchna hai?');
    else if (is('thanks')) say('Aapka swagat hai! 💚');
    else { say('Is sawal ka pakka jawab yahan nahi hai. Salon se WhatsApp par puchein, aapka sawal pehle se likha hua aayega.'); askSalon(); call(); }
  }
  return reply();
}
