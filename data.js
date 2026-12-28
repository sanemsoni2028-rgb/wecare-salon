// ---- Salon details: yahan badlein ----
const SALON = {
  name: 'We Care Salon & Cosmetology Centre',
  owner: 'Shraddha Soni',
  phones: ['8188812032', '8299624669'],
  whatsapp: '918188812032',
  address: 'Sector H, LDA Colony, Ashiyana, Lucknow',
  landmark: 'Near Astha Maternity Hospital',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=We+Care+Salon+%26+Cosmetology+Centre+Sector+H+LDA+Colony+Ashiyana+Lucknow',
  instagram: 'wecaresalon1',
  open: '10:30',
  close: '20:30',
  homeService: true, // false karein agar ghar par service nahi dete
  clientsServed: '', // ab tak kitni clients aa chuki hain, sahi number likhein jaise '500+'. Khali ho to number nahi dikhta
  offer: {off: 0, min: 1500}, // app booking offer: off rupaye kam, jab bill min ya zyada ho. off: 0 = band
  apiUrl: 'https://script.google.com/macros/s/AKfycbx5P5sT3WFNX55U9ev7cCWKErT16wt5zOxw6zuWVHvji6D1Fb3sF72wcSVGZtPGGN-z/exec',   // Google Apps Script web app ka /exec link
  reviewUrl: '',     // Google par review dene ka link (Google Business Profile ho to)
  // UPI payment: salon ka QR img/upi-qr.png hai. id khali ('') karein to payment page band
  upi: {id: 'shraddha29111-1@okicici', name: 'Shraddha Soni', qr: 'img/upi-qr.png'}
};

// ---- Saal bhar free threading pass: ek baar payment, 12 mahine. on: false karein to offer band ----
// daam rate list ke item se aata hai (Threading > 1 Year Membership)
// Google par salon ki listing: rating aur reviews ki ginti (27 Dec 2026 ke screenshot se). Badle to yahan badlein.
const GOOGLE = {rating: '5.0', count: 20, url: 'https://www.google.com/maps/search/?api=1&query=We+Care+Salon+%26+Cosmetology+Centre+Sector+H+LDA+Colony+Ashiyana+Lucknow'};
// Reviews jo asli clients ne diye hain, unke apne shabdon mein. Sirf asli reviews likhein.
// Ek review aise: {name: 'Naam', area: 'Area', rating: 5, text: 'Unke apne shabd', date: '2026-12-26'},
// Google wale mein date ki jagah source: 'Google'. '…' matlab poora text Google par "More" mein hai.
const REVIEWS = [
  {name: "Kritvi Tiwari", rating: 5, tags: "Makeup", source: 'Google', text: "Maine yaha se Service Or make-up kraya bhut hi acha raha Long Lasting and Awsome …"},
  {name: "Ankita Rajput", rating: 5, tags: "Herbal pack", source: 'Google', text: "Mai Apni Behen k Refrence se eai thi\nBhut acha Experience raha Specially Herbal pack Bhut hi acha Result hai Great 👍"},
  {name: "Swati Rawat", rating: 5, tags: "Facial, Massage", source: 'Google', text: "Maine waha Facial kraya the massage mujhe bhut achi lge very very relaxing the back massage and all very nice"},
  {name: "Mahadev Ji", rating: 5, source: 'Google', text: "Bahut acchi service h and owner aur staff ka behaviour bhi bahut accha hai"},
  {name: "Shalu Prajapati", rating: 5, source: 'Google', text: "Best service"},
  {name: "Isha Srivastava", rating: 5, source: 'Google', text: "One of the good parlour in Aashiyana\nStaff is so good and kind towards clients and there services are amazing"},
  {name: "Prince Singh", rating: 5, tags: "Skin & hair treatment", source: 'Google', text: "We care salon ki services bahut acchi lgi yahan k skin and hair treatment se bahut accha result mila mujhe"},
  {name: "Anshika Upadhyay", rating: 5, tags: "Skin care", source: 'Google', text: "Skin care products very good. …"},
  {name: "Mayank Rai", rating: 5, tags: "Haircut", source: 'Google', text: "Hair cut bahut accha kiya mujhe bahut pasand aaya"},
  {name: "Mahvish Khan", rating: 5, source: 'Google', text: "I’m visiting since last three Years AND I really loves IT …"},
  {name: "Pooja Mistry", rating: 5, tags: "Facial", source: 'Google', text: "Facial service was awesome and very relaxing. Great service"},
  {name: "Khushboo Verma", rating: 5, tags: "Threading", source: 'Google', text: "Very nice experience threading m koi pain nhi hai bahut light hand hai awsm"},
  {name: "Multitaskar Shlok", rating: 5, source: 'Google', text: "Ma'am I personally liked it ."},
  {name: "Nisha Rajpoot", rating: 5, source: 'Google', text: "Kafi achi thi services much better than I previously visited the other salons n yeahh I'll surely like to visit soon . …"},
  {name: "shreshtha tripathi", rating: 5, source: 'Google', text: "Awsome experience of all the services"},
  {name: "Techno Game", rating: 5, source: 'Google', text: "Very nice services"},
  {name: "Kirti Shukla", rating: 5, source: 'Google', text: "Mujhe aapke salon ki services bahut acchi lgi first time aai thi bahut accha lga tbse main yhin aane lgi\nThank you so much ma'am"},
];
// Review page ka 'Clients ko kya pasand aaya': [heading, client, unke review ki line jaisi likhi hai]
const LIKED = [
  ["Staff ka behaviour", "Isha Srivastava", "Staff is so good and kind towards clients"],
  ["Relaxing facial aur massage", "Swati Rawat", "very very relaxing the back massage"],
  ["Threading mein light hand", "Khushboo Verma", "threading m koi pain nhi hai bahut light hand hai"],
  ["Long lasting make-up", "Kritvi Tiwari", "Long Lasting and Awsome"],
  ["Skin aur hair ke results", "Prince Singh", "skin and hair treatment se bahut accha result mila mujhe"],
  ["Dobara aane ka mann", "Kirti Shukla", "tbse main yhin aane lgi"],
];
// 7 din Glow Challenge poora karne ka inaam. Salon ki haan ke baad hi likhein, jaise 'Eyebrow threading free'.
// Khali rahe to sirf "Glow Star" badge dikhta hai.
const GLOW = {reward: ''};
// Dost bulaayein (referral): 'need' naye dost, har ek ka bill kam se kam 'min' ka ho, to 'reward' tak ki service free.
// Salon ki haan ke saath rakhein. on: false se offer poori app se chhup jayega.
const REFER = {on: true, need: 5, min: 500, reward: 1500};
// Loyalty card (salon ke niyam): 'gift' gole salon ki taraf se pehle se bhare; kam se kam 'min' ke bill par ek stamp; 'offAt' visit par 'off'% kam;
// 'visits' poori hone par Facial ya Hair Spa ('worth' wali) free. on: false karein to card app se chhup jayega.
// 'code' salon ke 4 ank wale stamp code ka chhupa roop (SHA-256) hai, code khud yahan nahi likha jata.
const LOYALTY = {on: true, visits: 10, gift: 2, min: 500, offAt: 5, off: 10, worth: 1500,
  code: '7e68a05cc0f316993cb542b5d4258814529fa525295325bca3ca2e2deaa7640e'};
// Dulhan Countdown: shaadi se kitne din pehle kya karwana hai. Yeh aam salah hai, salon apne hisaab se badal sakta hai.
// 'from' se 'to' = shaadi se kitne din pehle tak. 'pick' = rate list ki category aur service ka naam.
const BRIDE_PLAN = [
  {id:'plan', from:999, to:61, title:'Salon se milein, plan banayein', note:'Skin aur baal dikha kar plan banwayein. Har mahine ek facial aur hair spa shuru karein.',
    pick:[['Clean-up', 'Regular'], ['Facials & Masks', 'Fruits Regular'], ['Hair Cut & Spa', 'Regular · Hair Spa']]},
  {id:'hair', from:60, to:31, title:'Baalon ka treatment', note:'Keratin jaisa koi bada treatment karwana ho to abhi, shaadi se kaafi pehle.',
    pick:[['Hair Treatments', 'Keratin Treatment'], ['Hair Treatments', 'Glass Treatment'], ['Hair Cut & Spa', 'Matrix · Hair Spa']]},
  {id:'package', from:30, to:15, title:'Package aur makeup trial', note:'Bridal package pakka karein, aur makeup trial ke baare mein salon se baat karein.', pick:[], link:['Bridal packages dekhein', '#bridal']},
  {id:'colour', from:14, to:8, title:'Hair colour aur D-Tan', note:'Colour ya D-Tan se pehle patch test karwayein. Shaadi ke paas koi naya product pehli baar na lagwayein.',
    pick:[['Hair Colour', 'Root Touch-up · L’Oréal'], ['D-Tan Pack', 'Face & Neck (Raga)'], ['D-Tan Pack', 'Full Front (Raga)']]},
  {id:'facial', from:7, to:4, title:'Bridal facial', note:'4 se 7 din pehle, taaki skin ko settle hone ka time mile.',
    pick:[['Facials & Masks', 'Kanpeki Bridal Facial'], ['Facials & Masks', 'Bridal Glow']]},
  {id:'finish', from:3, to:1, title:'Waxing, threading, mani-pedi', note:'Waxing 2 se 3 din pehle karayein, taaki laali utar jaye.',
    pick:[['Body Waxing', 'Full Hand + Full Leg (Rica)'], ['Threading', 'Combo: Eyebrows + Forehead + Upper Lip'], ['Manicure & Pedicure', 'Raga (Mani)'], ['Manicure & Pedicure', 'Raga (Pedi)']]},
  {id:'day', from:0, to:0, title:'Shaadi ka din', note:'Bridal makeup, aur aap tayyar. Bahut saari badhai!', pick:[], link:['Bridal makeup ke rate', '#cat-makeup']}
];
// "Care ka time ho gaya?" yaad dilana: pichhli booking ke kitne din baad. Yeh bhi aam salah hai, salon badal sakta hai.
const CARE_CYCLE = {'Threading':21, 'Face Waxing':25, 'Body Waxing':28, 'Bleach':30, 'D-Tan Pack':30, 'Clean-up':30, 'Facials & Masks':30,
  'Hair Cut & Spa':35, 'Hair Colour':35, 'Manicure & Pedicure':25, 'Body Massage & Polishing':30};
// Tyohaar ki sajawat: 'from' se 'till' tak app apne aap us tyohaar ke rang mein aa jata hai aur wish dikhata hai.
// 'day' = tyohaar ki date. Har saal badalne wali dates India ki 2027 holiday list se hain (Teej, Navratri panchang se);
// 2028 ki dates yahan jodni hongi. Isme koi discount nahi likha hai. FEST_ON=false se sajawat band.
const FEST_ON = true;
// sirf tyohaar ke dino mein (FESTS): kuch bhi tap karne par New Year par gulaab ki pankhudiyan, party, snow, phool,
// Holi par rang, Diwali par patakhe. Baaki dino mein kuch nahi. false se poora band.
const TAP_FX = true;
// wishFrom: us din se app khulte hi badhai wali screen (till tak). Na likha ho to 'from' se.
// tyohaar wale page par dikhne wali services, sab rate list se
const FEST_SETS = {
  makeup:['Party makeup', [['Makeup', 'Junior Artist · Party Makeup'], ['Makeup', 'Senior Makeup Artist · Party Makeup'], ['Makeup', 'HD Makeup · Party Makeup']]],
  hair:['Baal', [['Hair Cut & Spa', 'Hair Cut with Wash'], ['Hair Cut & Spa', 'Regular · Hair Spa'], ['Hair Colour', 'Root Touch-up · L’Oréal']]],
  face:['Chehre par glow', [['Advanced Skin Treatments', 'Hydra Facial – Basic'], ['Facials & Masks', 'O3 Shine & Glow']]],
  hands:['Haath aur pair', [['Manicure & Pedicure', 'Regular (Mani)'], ['Manicure & Pedicure', 'Regular (Pedi)']]],
  color:['Rang khelne ke baad', [['D-Tan Pack', 'Face (O3)'], ['Clean-up', 'Regular'], ['Hair Cut & Spa', 'Hair Wash with Deep Conditioning'], ['Hair Cut & Spa', 'Regular · Hair Spa']]],
  relax:['Aaram ke liye', [['Body Massage & Polishing', 'Oil Body Massage'], ['Body Massage & Polishing', 'Body Polishing · Regular']]]
};
const FESTS = [
  {key:'christmas', name:'Christmas', day:'2026-12-25', from:'2026-12-20', till:'2026-12-25', wish:'Merry Christmas!', line:'Khushiyon bhara din ho.', sets:['makeup', 'hair', 'hands']},
  {key:'newyear', name:'New Year', day:'2027-01-01', from:'2026-12-20', wishFrom:'2027-01-01', till:'2027-01-07', wish:'Happy New Year 2027!', line:'Naya saal aapke liye khushiyan, sehat aur glow laaye.',
    title:'Party look ke liye taiyar?', afterTitle:'Naye saal mein naya look!', sub:'Makeup, hair aur nails ka time pehle se lein', sets:['makeup', 'hair', 'face', 'hands']},
  {key:'sankranti', name:'Makar Sankranti', day:'2027-01-14', from:'2027-01-12', till:'2027-01-14', wish:'Happy Makar Sankranti!', line:'Til-gud si mithaas aur patang si udaan ho.', sets:['face', 'hair']},
  {key:'republic', name:'Republic Day', day:'2027-01-26', from:'2027-01-25', till:'2027-01-26', wish:'Happy Republic Day!', line:'Jai Hind!', sets:[]},
  {key:'basant', name:'Basant Panchami', day:'2027-02-11', from:'2027-02-10', till:'2027-02-11', wish:'Happy Basant Panchami!', line:'Peele rang si khushiyan aapke ghar aayein.', sets:['face', 'hands']},
  {key:'valentine', name:'Valentine’s Day', day:'2027-02-14', from:'2027-02-07', till:'2027-02-14', wish:'Happy Valentine’s Day!', line:'Khud se pyaar bhi zaroori hai.', sets:['makeup', 'face', 'hands']},
  {key:'women', name:'Women’s Day', day:'2027-03-08', from:'2027-03-06', till:'2027-03-08', wish:'Happy Women’s Day!', line:'Aaj ka din aapke naam.', sets:['relax', 'face', 'hands']},
  {key:'holi', name:'Holi', day:'2027-03-23', from:'2027-03-18', till:'2027-03-23', wish:'Happy Holi!', line:'Rang khelein, skin aur baalon ka dhyaan bhi rakhein.', sets:['color', 'face']},
  {key:'mother', name:'Mother’s Day', day:'2027-05-09', from:'2027-05-07', till:'2027-05-09', wish:'Happy Mother’s Day!', line:'Maa ke liye ek pyara sa din.', sets:['relax', 'face', 'hands']},
  {key:'teej', name:'Hariyali Teej', day:'2027-08-04', from:'2027-08-01', till:'2027-08-04', wish:'Happy Hariyali Teej!', line:'Hariyali, jhoole aur solah shringaar ka tyohaar.', sets:['makeup', 'hands', 'face']},
  {key:'freedom', name:'Independence Day', day:'2027-08-15', from:'2027-08-13', till:'2027-08-15', wish:'Happy Independence Day!', line:'Jai Hind!', sets:[]},
  {key:'rakhi', name:'Raksha Bandhan', day:'2027-08-17', from:'2027-08-09', till:'2027-08-17', wish:'Happy Raksha Bandhan!', line:'Bhai-behen ke pyaar ka tyohaar.', sets:['face', 'hands', 'hair']},
  {key:'janmashtami', name:'Janmashtami', day:'2027-08-25', from:'2027-08-23', till:'2027-08-25', wish:'Happy Janmashtami!', line:'Jai Shri Krishna!', sets:['face', 'hands']},
  {key:'ganesh', name:'Ganesh Chaturthi', day:'2027-09-04', from:'2027-09-02', till:'2027-09-04', wish:'Happy Ganesh Chaturthi!', line:'Ganpati Bappa Morya!', sets:['face', 'hands']},
  {key:'navratri', name:'Navratri', day:'2027-09-30', from:'2027-09-29', till:'2027-10-08', wish:'Shubh Navratri!', line:'Nau din aapke liye mangalmay hon.', sets:['makeup', 'face', 'hands']},
  {key:'dussehra', name:'Dussehra', day:'2027-10-09', from:'2027-10-09', till:'2027-10-10', wish:'Happy Dussehra!', line:'Achchhai ki jeet ho, khushiyan aapke saath rahein.', sets:['face', 'hair']},
  {key:'karwa', name:'Karwa Chauth', day:'2027-10-18', from:'2027-10-12', till:'2027-10-18', wish:'Happy Karwa Chauth!', line:'Aapka solah shringaar khil uthe.', sets:['makeup', 'hands', 'face', 'hair']},
  {key:'diwali', name:'Diwali', day:'2027-10-29', from:'2027-10-22', till:'2027-10-31', wish:'Shubh Deepawali!', line:'Diyon si roshni aapke ghar aur chehre par rahe.', sets:['face', 'makeup', 'hair', 'hands']},
  {key:'christmas', name:'Christmas', day:'2027-12-25', from:'2027-12-20', till:'2027-12-25', wish:'Merry Christmas!', line:'Khushiyon bhara din ho.', sets:['makeup', 'hair', 'hands']},
  {key:'newyear', name:'New Year', day:'2028-01-01', from:'2027-12-26', wishFrom:'2028-01-01', till:'2028-01-07', wish:'Happy New Year 2028!', line:'Naya saal aapke liye khushiyan, sehat aur glow laaye.',
    title:'Party look ke liye taiyar?', afterTitle:'Naye saal mein naya look!', sub:'Makeup, hair aur nails ka time pehle se lein', sets:['makeup', 'hair', 'face', 'hands']}
];
// Mera Calendar: birthday aur anniversary. 'gift' khaali ho to app “salon ki taraf se ek special service” likhta hai.
// Owner jo batayein wahi yahan likhein; Google Sheet judne ke baad owner app se khud likh sakte hain.
// Khaas hafta = 'before' din pehle se 'after' din baad tak. on: false se calendar band.
const SPECIAL = {on: true, gift: {birthday: '', anniversary: ''}, before: 3, after: 3};
const PASS = {on: true, months: 12, item: 'threading-1-year-membership-full-face-threading-one-time',
  includes: ['आइब्रो', 'फ़ोरहेड (माथा)', 'अपर लिप', 'फुल फेस थ्रेडिंग'],
  // free gift with a new pass booked up to and including `until`; after that day it disappears by itself
  gift: {until: '2026-12-31', worth: 350}};

// ---- Lucky spin: pehli baar ID banane wale client ko, sirf ek baar ----
// on: true = chalu, false = band. Wheel ke hisse yahin badlein. weight = kitni baar aaye (sab barabar = 1).
// type: 'item' = rate list ki service price rupaye mein (0 = free), 'gift' = salon par free, 'none' = koi offer nahi.
const WHEEL = {
  on: true,
  days: 30,    // offer itne din tak chalega
  prizes: [
    {id:'cleanup', lines:['FREE', 'Clean-up'], label:'Free Clean-up', type:'item', item:'clean-up-regular', name:'Regular Clean-up', price:0, weight:1},
    {id:'massage', lines:['FREE', 'Head Massage'], label:'Free Head Massage', type:'gift', weight:1},
    {id:'spa', lines:['₹300', 'Hair Spa'], label:'₹1000 wala Hair Spa sirf ₹300 mein', type:'item', item:'hair-cut-spa-hair-spa-matrix', name:'Matrix Hair Spa', price:300, weight:1},
    {id:'haircut', lines:['FREE', 'Haircut'], label:'Free Haircut', type:'item', item:'hair-cut-spa-wash-cut-hair-cut-starting', name:'Hair Cut', price:0, weight:1},
    {id:'none', lines:['Better luck', 'next time'], label:'Better luck next time', type:'none', weight:1}
  ]
};

// ---- "Details" par dikhne wali chhoti jaankari (salon ke hisaab se badal sakte hain) ----
// Har facial mein kitna time lagta hai. Likhne par daam ke saath dikhega, jaise 'Kanpeki Bridal Facial': '1 hr 15 min',
const FACIAL_TIME = {};
// Apni client ki asli before/after photo (unse pooch kar), jaise 'Kanpeki Bridal Facial': ['img/ba-before.webp', 'img/ba-after.webp'],
const RESULT_PHOTOS = {};

const ABOUT = {
  'Threading':'Removes unwanted hair with a thread and gives shape.',
  'Face Waxing':'Removes unwanted facial hair with wax.',
  'Body Waxing':'Removes unwanted hair from the root with wax. Choose your wax: Honey, Choco or Rica.',
  'Bleach':'Lightens the colour of facial and body hair so the tone looks even.',
  'D-Tan Pack':'A pack that helps reduce sun tan. Choose your brand.',
  'Clean-up':'A quick cleanse to freshen up the face.',
  'Facials & Masks':'A face mask for a fresh, glowing feel.',
  'Advanced Skin Treatments':'Please talk to the salon before you book.',
  'Hair Cut & Spa':'Hair wash, cutting and spa.',
  'Hair Colour':'Root touch-up, global colour and highlights.',
  'Hair Treatments':'Special treatments for your hair. Ask the salon which one suits you.',
  'Manicure & Pedicure':'Care for the nails and skin of your hands and feet.',
  'Body Massage & Polishing':'A relaxing body massage and skin polishing.',
  'Makeup':'Bridal, engagement and party make-up.',
  'Bridal':'A complete package for the bride.',
  'Combo':'Several services in one package.'
};

// ---- Rates: edit here. [name, price, price, ...] ----
const CATS = [
 {name:'Threading', img:'threading', tables:[{rows:[['Eyebrows',30],['Forehead',20],['Upper Lip',20],['Chin',20],['Jawline',50],['Side Lock',50],['Combo: Eyebrows + Forehead + Upper Lip',50],['Combo: Eyebrows + Forehead + Upper Lip + Chin',70],['1 Year Membership: Full Face Threading (one-time)',499]]}]},
 {name:'Face Waxing', img:'facewax', tables:[{rows:[['Eyebrows',100],['Forehead',70],['Upper Lip',50],['Chin',50],['Jawline',100],['Side Lock',100]]},{title:'Full Face Wax',rows:[['Honey',250],['Chocolate',350],['Rica',550]]}]},
 {name:'Body Waxing', img:'c/bodywax', tables:[{cols:['Honey','Choco','Rica'],rows:[['Full Hand',250,350,550],['Full Leg',500,700,1000],['Half Leg',300,400,550],['Under Arm',100,120,150],['Front',200,250,350],['Back',250,350,500],['Tummy',250,350,500],['Bikini',1000,1500,2500],['Full Hand + Full Leg',600,800,1200],['Full Body Wax',1000,1500,2000]]}]},
 {name:'Bleach', img:'c/bleach', tables:[{rows:[['Face Bleach',100],['Face & Neck Bleach',200],['Hand Bleach',300],['Full Leg Bleach',500],['Half Leg Bleach',300],['Full Front Bleach',500],['Full Back Bleach',500],['Half Front Bleach',300],['Half Back Bleach',300]]}]},
 {name:'D-Tan Pack', img:'c/dtan', tables:[{cols:['Sara','Raga','Ozone','O3'],rows:[['Face',200,300,400,550],['Face & Neck',300,400,500,650],['Hand',500,600,700,1000],['Full Leg',700,800,900,1200],['Half Leg',500,600,700,1000],['Full Front',700,800,900,1000],['Full Back',700,800,900,1000],['Half Front',350,450,450,550],['Half Back',350,400,450,550]]}]},
 {name:'Clean-up', img:'c/cleanup', tables:[{rows:[['Regular',350],['VLCC',550],['Aroma',450],['Herbal Tree',650],['Lotus Radiant Gold',850],['Lotus Hydra-Pura',1000],['L’Oréal Cheryl’s',800],['O3',1500],['Fusion',1200],['Fusion Diamond',1800]]}]},
 {name:'Facials & Masks', img:'c/facial', tables:[{title:'Kanpeki Special Facials',rows:[['Kanpeki Anti-Tan Facial',3000],['Kanpeki Bridal Facial',3500],['Kanpeki Glass Glow Korean Facial',5000]]},{title:'Facials',rows:[['Fruits Regular',500],['VLCC Insta Glow',1000],['Aroma Mix Fruit',800],['Herbal Tree',1000],['Lotus Whitening',1800],['Lotus Hydra-Pura',1500],['L’Oréal',1500],['O3 Youthful',1500],['O3 Shine & Glow',1800],['Bridal Glow',2000],['O3 Professional',2500]]},{title:'Facial Masks',rows:[['Sheet Mask',250],['Mud Mask',500],['Mold Mask',700],['Thermo Mask',1000],['LED Mask',1200]]}]},
 {name:'Advanced Skin Treatments', img:'skin', note:'Results vary by skin type. Multiple sessions may be required.', tables:[{rows:[['Hydra Facial – Basic',1500],['Hydra Facial – Advance',3000],['Vampire Facial',5000],['Face PRP Treatment',5000],['Meso Therapy',3500],['8 in 1 Medicated Facial',5000],['Carbon Laser',2500],['Dermaplaning',550],['Glow Peel',1500],['Acne Peel',1500],['Blemishes Peel',2500],['Dark Underarms Peel',1500],['Dark Lip Treatment',1000],['Hand Pigmentation Peel',2500],['Dark Neck Pigmentation',2000]]}]},
 {name:'Hair Cut & Spa', img:'c/hair', tables:[{title:'Wash & Cut',rows:[['Hair Wash',100],['Hair Cut (starting)',150],['Hair Cut with Wash',250],['Hair Wash with Deep Conditioning',300]]},{title:'Hair Spa',rows:[['Regular',500],['L’Oréal',800],['Matrix',1000],['Wella',1200],['Hair Spa Treatment',1500]]}]},
 {name:'Hair Colour', img:'c/color', tables:[{rows:[['Root Touch-up · Godrej',500],['Root Touch-up · Matrix',800],['Root Touch-up · L’Oréal',800],['Root Touch-up · L’Oréal Inova',1000],['Global Hair Color',3000],['Global Color + 10 Streak Highlights (from)',3999],['Global Color + Full Head Highlights',4999]]}]},
 {name:'Hair Treatments', img:'c/treat', tables:[{rows:[['Glass Treatment',3999],['Olaplex Treatment',4999],['Keratin Treatment',4999],['Rebonding',3999],['Oil Therapy',5999],['Nanoplastia',4999],['High Frequency Dandruff Treatment',1500]]}]},
 {name:'Manicure & Pedicure', img:'c/mani', note:'Regular is nail cleaning only. D-Tan add-on: Manicure +₹300, Pedicure +₹500.', tables:[{cols:['Mani','Pedi'],rows:[['Regular',250,350],['VLCC',500,500],['Raga',700,1000],['Chocolate',800,1200],['Elysian',1000,1400],['O3',1200,1500]]}]},
 {name:'Body Massage & Polishing', img:'massage', tables:[{rows:[['Oil Body Massage',1500],['Oil with Steam Body Massage',1800],['Full Body Scrubbing with Cream Massage',2500],['Body Polishing · Regular',2500],['Body Polishing · Glow',3500],['Body Polishing · Herbal',5000]]}]},
 {name:'Makeup', img:'makeup', tables:[{title:'Bridal Makeup',rows:[['Crylon',10000],['MAC',12000],['HD',15000],['Airbrush Nars',18000]]},{title:'Engagement Makeup',rows:[['Crylon',5000],['MAC',7500],['Forever HD',10000],['Airbrush',12000]]},{title:'Party Makeup',rows:[['Junior Artist',1500],['Senior Makeup Artist',2500],['HD Makeup',3500]]}]}
];
// [name, price, old price or 0, what is included]
const BRIDAL = [
 ['MAC Bridal Package',11999,16000,'Mac Bridal Makeup, Aroma Blossom Kochar Bridal Glow Facial, O3+ Facial, Face Bleach, Face D-Tan, Regular Manicure, Regular Pedicure, Full Hand, Full Leg, Full Front and Full Back Waxing, Body Massage'],
 ['Airbrush Bridal Package',15999,21000,'Air Brush Makeup, Vitamin C Facial, O3+ Facial, Full Body Wax, Regular Manicure & Pedicure, D-Tan Manicure & Pedicure, Hair Spa (L’Oréal / Matrix), Full Body Bleach / D-Tan'],
 ['Nars Bridal Package',25000,40000,'Nars Bridal Makeup, Luxury Hydra Facial, O3+ Facial, Face D-Tan, Face Bleach, Rica / Gel Body Wax, Crystal Manicure & Pedicure, D-Tan Manicure & Pedicure, Matrix & L’Oréal Hair Spa, Full Body Bleach / D-Tan, Ozone Body Polishing']
];
const COMBOS = [
 ['Package 1',399,0,'Threading, Clean-up, Face Bleach'],
 ['Package 2',699,0,'Threading (Upper Lip & Forehead), Bleach, Clean-up, Hand Wax, Basic Hair Cut'],
 ['Package 3',999,0,'Threading, Whitening Facial, Bleach / D-Tan, Full Hand Wax, Half Leg Wax, Basic Hair Cut'],
 ['Classic Package',2500,5000,'D-Tan, Facial, Basic Hair Cut, Hair Spa, Manicure, Pedicure, Hand Wax, Leg Wax, Threading, Forehead, Upper Lip'],
 ['Premium Package',3500,0,'Threading, Face D-Tan, O3 Facial, O3 Manicure, O3 Pedicure, Matrix Hair Spa'],
 ['Luxury Package',5000,0,'Face D-Tan, Hydra Facial, Body Massage, O3 Bubble Gum Manicure & Pedicure']
];

CATS.find(c => c.name === 'Manicure & Pedicure').tables.push({title:'D-Tan Add-on', rows:[['D-Tan add-on for Manicure',300],['D-Tan add-on for Pedicure',500]]});
