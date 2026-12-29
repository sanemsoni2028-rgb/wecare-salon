/**
 * We Care Salon: free booking system (Google Sheet + Apps Script)
 *
 * SETUP: saare steps, code copy button ke saath, is page par hain:
 *   https://sanemsoni2028-rgb.github.io/wecare-salon/setup-google.html
 * 1. Salon wale Gmail se script.new kholein, yeh POORA code paste karein aur Save karein.
 * 2. Run dabayein ("setup" pehle se chuna hai) aur permission Allow karein.
 *    Sheet apne aap ban jayegi aur neeche log mein owner password dikhega.
 *    Password kisi ko na bhejein.
 * 3. Deploy > New deployment > gear icon > Web app
 *    Execute as: Me    Who has access: Anyone    > Deploy
 * 4. "Web app URL" (/exec par khatam) copy karke app mein jodne ko bhejein.
 *
 * Baad mein code badlein to: Deploy > Manage deployments > pencil > Version: New version > Deploy
 * PASSWORD BADALNA: sheet ke "Password" tab mein likh dein (8 ya zyada akshar, sirf number nahi).
 * RATE BADALNA: app mein Account > Owner login > Rates > "Rate list sheet mein bhejein".
 * BIRTHDAY/ANNIVERSARY GIFT: app mein Account > Owner login > Khaas din.
 * Phir sheet ke "Rates" tab mein sirf Price wala column badlein. App apne aap naya rate dikhata hai.
 */
const TZ = 'Asia/Kolkata';
const HEAD = ['ID', 'Token', 'Created', 'Status', 'Name', 'Phone', 'Mode', 'Address', 'Date', 'Time', 'Services', 'Total', 'Note'];
const OFFER_HEAD = ['ID', 'Title', 'Details', 'Price', 'Valid till'];
const STATUSES = ['New', 'Confirmed', 'Completed', 'Cancelled'];
const RATE_HEAD = ['ID (mat badlein)', 'Category', 'Service', 'Price (yahan badlein)'];
const REVIEW_HEAD = ['ID', 'Date', 'Name', 'Phone', 'Stars', 'Service', 'Review', 'Client ki ijazat', 'App mein dikhayein (yes)'];
const SPIN_HEAD = ['Code', 'Date', 'Name', 'Phone', 'Prize', 'Offer'];
const PASS_HEAD = ['Owner password (badalna ho to neeche likhein)'];
const GIFT_HEAD = ['Khaas din (mat badlein)', 'Gift (yahan likhein)'];
const DATE_HEAD = ['Phone', 'Name', 'Birthday (mahina-din)', 'Anniversary (mahina-din)', 'Updated'];
const GIFT_KINDS = ['birthday', 'anniversary'];

// Run once by the owner: makes the sheet, its tabs and a password nobody else knows.
function setup() {
  sheet_('Bookings', HEAD);
  sheet_('Offers', OFFER_HEAD);
  sheet_('Reviews', REVIEW_HEAD);
  sheet_('Spins', SPIN_HEAD);
  sheet_('Gifts', GIFT_HEAD);
  sheet_('Dates', DATE_HEAD);
  const sh = sheet_('Password', PASS_HEAD);
  if (!password_()) write_(sh, 2, ['wc' + Utilities.getUuid().replace(/-/g, '').slice(0, 6)]);
  const ss = ss_();
  const blank = ss.getSheetByName('Sheet1');
  if (blank && !blank.getLastRow()) ss.deleteSheet(blank);
  PropertiesService.getScriptProperties().setProperty('READY', '1');
  Logger.log('Owner password: ' + password_());
  Logger.log('Aapki sheet: ' + ss.getUrl());
}

// A script made at script.new has no sheet of its own: it makes one the first time and remembers it.
function ss_() {
  const bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('We Care Bookings');
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

function password_() {
  return String(sheet_('Password', PASS_HEAD).getRange(2, 1).getDisplayValues()[0][0]).trim();
}

function doGet() {
  const ready = Boolean(PropertiesService.getScriptProperties().getProperty('READY'));   // has setup been run?
  return json_({ok: true, ready: ready, offers: offers_(), rates: rates_(), reviews: reviews_(), gifts: gifts_()});
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ok: false, error: 'Bad request'}); }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ok: false, error: 'Busy right now. Please try again.'});
  try {
    if (d.action === 'book') return json_(book_(d, false));
    if (d.action === 'status') return json_(status_(d));
    if (d.action === 'cancel') return json_(cancel_(d));
    if (d.action === 'review') return json_(review_(d));
    if (d.action === 'spin') return json_(spin_(d));
    if (d.action === 'dates') return json_(dates_(d));
    if (d.action === 'admin') return json_(admin_(d));
    return json_({ok: false, error: 'Unknown request'});
  } finally {
    lock.releaseLock();
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name, head) {
  const ss = ss_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    write_(sh, 1, head);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Cells are saved as plain text, so dates and phone numbers stay exactly as typed.
function write_(sh, row, values) {
  if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500);
  sh.getRange(row, 1, 1, values.length).setNumberFormat('@').setValues([values]);
}

function rows_(sh) {
  const n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, sh.getLastColumn()).getDisplayValues();
}

// Stops text typed by the public from being run as a spreadsheet formula.
function clean_(v, max) {
  const s = String(v === undefined || v === null ? '' : v).trim().slice(0, max || 100);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function book_(d, byOwner) {
  const phone = String(d.phone || '').replace(/\D/g, '').slice(-10);
  const name = clean_(d.name, 60);
  const services = clean_(d.services, 2000);
  if (!name || !services || !/^[6-9]\d{9}$/.test(phone) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) {
    return {ok: false, error: 'Please check your name, mobile number, date and services.'};
  }
  const sh = sheet_('Bookings', HEAD);
  const cache = CacheService.getScriptCache();
  const hourKey = 'bookings-' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHH');
  const thisHour = Number(cache.get(hourKey) || 0);
  if (!byOwner) {
    const pending = rows_(sh).filter(r => r[5] === phone && r[3] === 'New').length;
    if (pending >= 5 || thisHour >= 40) return {ok: false, error: 'Too many pending requests. Please call the salon.'};
    cache.put(hourKey, String(thisHour + 1), 3600);
  }
  const id = 'WC' + Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
  const token = Utilities.getUuid();
  const total = Math.max(0, Math.min(Number(d.total) || 0, 1000000));
  const mode = d.mode === 'Home' ? 'Home' : 'Salon';
  const time = /^\d{2}:\d{2}$/.test(d.time) ? d.time : '';
  const row = sh.getLastRow() + 1;
  write_(sh, row, [id, token, Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), byOwner ? 'Completed' : 'New',
    name, phone, mode, clean_(d.address, 200), d.date, time, services, String(total), clean_(d.note, 200)]);
  sh.getRange(row, HEAD.indexOf('Total') + 1).setNumberFormat('0').setValue(total);
  return {ok: true, id: id, token: token};
}

function status_(d) {
  const want = {};
  (d.list || []).slice(0, 30).forEach(x => { want[x.id] = x.token; });
  const statuses = {}, slots = {};
  rows_(sheet_('Bookings', HEAD)).forEach(r => {
    if (want[r[0]] === r[1]) { statuses[r[0]] = r[3]; slots[r[0]] = {date: r[8], time: r[9]}; }
  });
  return {ok: true, statuses: statuses, slots: slots};
}

function cancel_(d) {
  const sh = sheet_('Bookings', HEAD);
  const all = rows_(sh);
  const i = all.findIndex(r => r[0] === d.id && r[1] === d.token);
  if (i < 0) return {ok: false, error: 'Booking not found'};
  if (all[i][3] !== 'New' && all[i][3] !== 'Confirmed') return {ok: false, error: 'This booking can no longer be cancelled.'};
  sh.getRange(i + 2, 4).setValue('Cancelled');
  return {ok: true};
}

function admin_(d) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fails') || 0);
  const password = password_();
  if (password.length < 8 || /^\d+$/.test(password)) {
    return {ok: false, error: 'In the sheet, "Password" tab, set 8 or more characters, not only numbers.'};
  }
  if (fails >= 10) return {ok: false, error: 'Too many wrong attempts. Try again after 15 minutes.'};
  if (String(d.password || '').trim() !== password) {
    cache.put('fails', String(fails + 1), 900);
    return {ok: false, error: 'Wrong password'};
  }
  cache.remove('fails');

  if (d.op === 'list') {
    const bookings = rows_(sheet_('Bookings', HEAD)).map(r => ({
      id: r[0], status: r[3], name: r[4], phone: r[5], mode: r[6], address: r[7],
      date: r[8], time: r[9], services: r[10], total: Number(r[11]) || 0, note: r[12]
    }));
    return {ok: true, bookings: bookings, offers: offers_(), reviews: allReviews_(), spins: spins_(), gifts: gifts_(), dates: allDates_()};
  }
  if (d.op === 'status') {
    const sh = sheet_('Bookings', HEAD);
    const i = rows_(sh).findIndex(r => r[0] === d.id);
    if (i < 0 || STATUSES.indexOf(d.status) < 0) return {ok: false, error: 'Booking not found'};
    sh.getRange(i + 2, 4).setValue(d.status);
    return {ok: true};
  }
  // the salon gives the client a free slot
  if (d.op === 'confirm') {
    const sh = sheet_('Bookings', HEAD);
    const i = rows_(sh).findIndex(r => r[0] === d.id);
    if (i < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !/^\d{2}:\d{2}$/.test(d.time)) return {ok: false, error: 'Booking not found'};
    sh.getRange(i + 2, 4).setValue('Confirmed');
    sh.getRange(i + 2, 9, 1, 2).setNumberFormat('@').setValues([[d.date, d.time]]);
    return {ok: true};
  }
  if (d.op === 'walkin') return book_(d.booking || {}, true);
  if (d.op === 'showReview') {
    const sh = sheet_('Reviews', REVIEW_HEAD);
    const i = rows_(sh).findIndex(r => r[0] === d.id);
    if (i < 0) return {ok: false, error: 'Review not found'};
    if (d.show && rows_(sh)[i][7] !== 'yes') return {ok: false, error: 'The client did not allow this review to be shown.'};
    sh.getRange(i + 2, 9).setValue(d.show ? 'yes' : '');
    return {ok: true};
  }
  if (d.op === 'addOffer') {
    const o = d.offer || {};
    if (!clean_(o.title, 60)) return {ok: false, error: 'Enter the offer name'};
    const sh = sheet_('Offers', OFFER_HEAD);
    write_(sh, sh.getLastRow() + 1, ['OF' + Utilities.getUuid().slice(0, 8), clean_(o.title, 60), clean_(o.details, 200),
      clean_(o.price, 10), /^\d{4}-\d{2}-\d{2}$/.test(o.till) ? o.till : '']);
    return {ok: true};
  }
  if (d.op === 'rates') return addRates_(d.list);
  if (d.op === 'gifts') return saveGifts_(d.gifts || {});
  if (d.op === 'delOffer') {
    const sh = sheet_('Offers', OFFER_HEAD);
    const i = rows_(sh).findIndex(r => r[0] === d.id);
    if (i >= 0) sh.deleteRow(i + 2);
    return {ok: true};
  }
  return {ok: false, error: 'Unknown request'};
}

// The owner's prices from the "Rates" tab, as {id: price}. A blank or odd cell keeps the app's price.
function rates_() {
  const sh = ss_().getSheetByName('Rates');
  const out = {};
  if (!sh) return out;
  rows_(sh).forEach(r => {
    const price = Number(String(r[3]).replace(/[₹,\s]/g, ''));
    if (r[0] && price % 1 === 0 && price >= 1 && price <= 200000) out[r[0]] = price;
  });
  return out;
}

// Adds the services the "Rates" tab does not have yet. Prices already typed there stay as they are.
function addRates_(list) {
  const sh = sheet_('Rates', RATE_HEAD);
  const have = {};
  rows_(sh).forEach(r => { have[r[0]] = true; });
  const add = (list || []).slice(0, 500).filter(x => x && x.id && !have[x.id])
    .map(x => [clean_(x.id, 150), clean_(x.cat, 60), clean_(x.name, 150), String(Number(x.price) || '')]);
  if (add.length) {
    const row = sh.getLastRow() + 1, short = row + add.length - 1 - sh.getMaxRows();
    if (short > 0) sh.insertRowsAfter(sh.getMaxRows(), short);
    sh.getRange(row, 1, add.length, RATE_HEAD.length).setNumberFormat('@').setValues(add);
  }
  return {ok: true, added: add.length};
}

function today_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
}

function phone_(v) {
  const p = String(v || '').replace(/\D/g, '').slice(-10);
  return /^[6-9]\d{9}$/.test(p) ? p : '';
}

// true when this kind of public request has not passed its limit for the hour
function allow_(kind, limit) {
  const cache = CacheService.getScriptCache();
  const key = kind + '-' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHH');
  const n = Number(cache.get(key) || 0);
  if (n >= limit) return false;
  cache.put(key, String(n + 1), 3600);
  return true;
}

function review_(d) {
  const name = clean_(d.name, 60), stars = Number(d.rating);
  if (!name || [1, 2, 3, 4, 5].indexOf(stars) < 0) return {ok: false, error: 'Please add your name and stars.'};
  if (!allow_('reviews', 20)) return {ok: false, error: 'Too many reviews right now. Please try later.'};
  const sh = sheet_('Reviews', REVIEW_HEAD);
  write_(sh, sh.getLastRow() + 1, ['RV' + Utilities.getUuid().replace(/-/g, '').slice(0, 8), today_(), name, phone_(d.phone),
    String(stars), clean_(d.tags, 100), clean_(d.text, 400), d.consent === true ? 'yes' : 'no', '']);
  return {ok: true};
}

function allReviews_() {
  return rows_(sheet_('Reviews', REVIEW_HEAD)).map(r => ({
    id: r[0], date: r[1], name: r[2], phone: r[3], rating: Number(r[4]) || 0, tags: r[5], text: r[6],
    consent: r[7] === 'yes', show: String(r[8]).trim().toLowerCase() === 'yes'
  })).reverse().slice(0, 100);
}

// What everyone sees: only reviews the client allowed AND the salon chose, with the first name only.
function reviews_() {
  if (!ss_().getSheetByName('Reviews')) return [];
  return allReviews_().filter(r => r.consent && r.show).slice(0, 30)
    .map(r => ({name: r.name.split(' ')[0], rating: r.rating, text: r.text, date: r.date}));
}

// One lucky spin for each mobile number: a second try gets the first result back.
function spin_(d) {
  const phone = phone_(d.phone);
  if (!phone || !/^[a-z0-9]{1,20}$/.test(d.prize)) return {ok: false, error: 'Please check your mobile number.'};
  const sh = sheet_('Spins', SPIN_HEAD);
  const had = rows_(sh).filter(r => r[3] === phone)[0];
  if (had) return {ok: true, already: true, code: had[0], date: had[1], prize: had[4]};
  if (!allow_('spins', 40)) return {ok: false, error: 'Too many spins right now. Please try later.'};
  const code = 'WCS' + Utilities.getUuid().replace(/-/g, '').slice(0, 5).toUpperCase();
  write_(sh, sh.getLastRow() + 1, [code, today_(), clean_(d.name, 60), phone, d.prize, clean_(d.label, 80)]);
  return {ok: true, already: false, code: code, date: today_(), prize: d.prize};
}

function spins_() {
  return rows_(sheet_('Spins', SPIN_HEAD)).map(r => ({code: r[0], date: r[1], name: r[2], phone: r[3], label: r[5]}));
}

// The owner's own words for what a client gets on a birthday or an anniversary. Blank until the owner writes it.
function gifts_() {
  const sh = ss_().getSheetByName('Gifts');
  const out = {birthday: '', anniversary: ''};
  if (!sh) return out;
  rows_(sh).forEach(r => { if (GIFT_KINDS.indexOf(r[0]) >= 0) out[r[0]] = String(r[1] || ''); });
  return out;
}

function saveGifts_(gifts) {
  const sh = sheet_('Gifts', GIFT_HEAD);
  GIFT_KINDS.forEach(kind => {
    const i = rows_(sh).findIndex(r => r[0] === kind);
    write_(sh, i < 0 ? sh.getLastRow() + 1 : i + 2, [kind, clean_(gifts[kind], 80)]);
  });
  return {ok: true};
}

// A client sends their own dates (day and month only). One row for each mobile number.
function dates_(d) {
  const phone = phone_(d.phone), name = clean_(d.name, 60);
  const day = v => /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) ? v : '';
  const birthday = day(d.birthday), anniversary = day(d.anniversary);
  if (!phone || !name || (!birthday && !anniversary)) return {ok: false, error: 'Please check your name, mobile number and dates.'};
  if (!allow_('dates', 60)) return {ok: false, error: 'Too many requests right now. Please try later.'};
  const sh = sheet_('Dates', DATE_HEAD);
  const i = rows_(sh).findIndex(r => r[0] === phone);
  write_(sh, i < 0 ? sh.getLastRow() + 1 : i + 2, [phone, name, birthday, anniversary, today_()]);
  return {ok: true};
}

function allDates_() {
  return rows_(sheet_('Dates', DATE_HEAD)).map(r => ({phone: r[0], name: r[1], birthday: r[2], anniversary: r[3]}));
}

function offers_() {
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  return rows_(sheet_('Offers', OFFER_HEAD))
    .filter(r => r[1] && (!r[4] || r[4] >= today))
    .map(r => ({id: r[0], title: r[1], details: r[2], price: r[3], till: r[4]}))
    .reverse();
}
