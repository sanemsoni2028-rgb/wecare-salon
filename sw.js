// Everything is saved on the first visit, so the app then opens without internet.
// Pages and code: newest first, so updates show at once. Photos, fonts and Chiku's voice: the saved copy at once.
const CACHE = 'wecare-v57';
const FILES = [
  './', 'index.html', 'styles.css', 'data.js', 'facials.js', 'treat.js', 'care.js', 'mypack.js', 'closed.js', 'glow.js', 'refer.js', 'plan.js',
  'fest.js', 'scene.js', 'splash.js', 'cal.js', 'loyalty.js', 'fonts/greatvibes.woff2', 'fx.js', 'help.js', 'doll.js', 'engage.js', 'app.js',
  'buddy.js', 'manifest.webmanifest', 'sheet-setup.html', 'setup-google.html', 'google-sheet/Code.gs', 'icon-192.png', 'icon-512.png', 'CREDITS.txt',
  'fonts/OFL.txt', 'fonts/jakarta-ext.woff2', 'fonts/jakarta-latin.woff2', 'fonts/playfair-500.woff2', 'fonts/OFL-Playfair.txt', 'img/facewax.jpg',
  'img/g1.jpg', 'img/g2.jpg', 'img/g3.jpg', 'img/g4.jpg', 'img/g5.jpg', 'img/g6.jpg', 'img/g7.jpg', 'img/makeup.jpg', 'img/massage.jpg',
  'img/skin.jpg', 'img/threading.jpg', 'img/upi-qr.png', 'img/c/bleach.jpg', 'img/c/bodywax.jpg', 'img/c/cleanup.jpg', 'img/c/color.jpg',
  'img/c/combos.jpg', 'img/c/dtan.jpg', 'img/c/facial.jpg', 'img/c/hair.jpg', 'img/c/mani.jpg', 'img/c/treat.jpg', 'img/kit/a1.webp',
  'img/kit/a2.webp', 'img/kit/a3.webp', 'img/kit/a4.webp', 'img/kit/b1.webp', 'img/kit/b10.webp', 'img/kit/b2.webp', 'img/kit/b3.webp',
  'img/kit/b4.webp', 'img/kit/b5.webp', 'img/kit/b6.webp', 'img/kit/b7.webp', 'img/kit/b8.webp', 'img/kit/b9.webp', 'img/kit/g1.webp',
  'img/kit/g10.webp', 'img/kit/g11.webp', 'img/kit/g2.webp', 'img/kit/g3.webp', 'img/kit/g4.webp', 'img/kit/g5.webp', 'img/kit/g6.webp',
  'img/kit/g7.webp', 'img/kit/g8.webp', 'img/kit/g9.webp', 'img/kit/s-o3bg.webp', 'img/kit/s-o3dtan.webp', 'img/kit/s-ozone.webp',
  'img/kit/s-raaga-aloe.webp', 'img/kit/s-raaga-choc.webp', 'img/kit/s-raaga-rose.webp', 'img/kit/s-raagadtan.webp', 'img/kit/s-rica-aloe.webp',
  'img/kit/s-rica-choc.webp', 'img/kit/s-rica-honey.webp', 'img/kit/s-vlcc.webp', 'img/kit/t1.webp', 'img/kit/t2.webp', 'img/kit/t3.webp',
  'img/kit/t4.webp', 'img/s/brush.webp', 'img/s/cream.webp', 'img/s/mask.webp', 'img/s/massage.webp', 'img/s/neck.webp', 'img/s/pads.webp',
  'img/s/remove.webp', 'img/s/serum.webp', 'img/s/setup.webp', 'img/s/tap.webp', 'img/s/wipe.webp', 'img/f/diff.webp', 'img/f/head-a.webp',
  'img/f/head-b.webp', 'img/f/head-g.webp', 'img/f/head-s.webp', 'img/f/head-t.webp', 'img/f/head-x.webp', 'img/f/ing-a.webp', 'img/f/ing-b.webp',
  'img/f/ing-g.webp', 'img/f/ing-s.webp', 'img/f/ing-t.webp', 'img/f/kit-a.webp', 'img/f/kit-b.webp', 'img/f/kit-g.webp', 'img/f/kit-s.webp',
  'img/f/kit-t.webp', 'img/f/one-a.webp', 'img/f/one-b.webp', 'img/f/one-g.webp', 'img/f/one-s.webp', 'img/f/one-t.webp', 'img/f/tools.webp',
  'img/f/trust.webp', 'img/t/acne-3.webp', 'img/t/blemish-3.webp', 'img/t/carbon-2.webp', 'img/t/dandruff-2.webp', 'img/t/derma-3.webp',
  'img/t/eight-2.webp', 'img/t/glass-2.webp', 'img/t/glow-2.webp', 'img/t/hand-3.webp', 'img/t/hydra-2.webp', 'img/t/keratin-2.webp',
  'img/t/lip-2.webp', 'img/t/meso-2.webp', 'img/t/nano-2.webp', 'img/t/neck-2.webp', 'img/t/oil-2.webp', 'img/t/olaplex-2.webp', 'img/t/prp-2.webp',
  'img/t/rebond-2.webp', 'img/t/underarm-2.webp', 'img/t/vampire-2.webp', 'img/p/arm.webp', 'img/p/artist-smile.webp', 'img/p/artist.webp',
  'img/p/back.webp', 'img/p/blade.webp', 'img/p/blush.webp', 'img/p/brow-artist.webp', 'img/p/brow.webp', 'img/p/browsalon.webp', 'img/p/candle.webp',
  'img/p/chin.webp', 'img/p/clay.webp', 'img/p/cleanup.webp', 'img/p/clinic-mirror.webp', 'img/p/clinic.webp', 'img/p/color.webp',
  'img/p/colourbowl.webp', 'img/p/comb-dark.webp', 'img/p/cream-side.webp', 'img/p/cream-smile.webp', 'img/p/cut.webp', 'img/p/cutwash.webp',
  'img/p/deepcond.webp', 'img/p/dtan.webp', 'img/p/face.webp', 'img/p/face3.webp', 'img/p/facial.webp', 'img/p/facial2.webp', 'img/p/filing.webp',
  'img/p/flatlay.webp', 'img/p/foil-brush.webp', 'img/p/foil-dark.webp', 'img/p/forehead-massage.webp', 'img/p/forehead.webp', 'img/p/front.webp',
  'img/p/fullbody.webp', 'img/p/gloves-care.webp', 'img/p/gloves-glow.webp', 'img/p/haircare.webp', 'img/p/halfback.webp', 'img/p/halfleg.webp',
  'img/p/hand.webp', 'img/p/handleg.webp', 'img/p/headmassage.webp', 'img/p/herbs.webp', 'img/p/highlights.webp', 'img/p/hydra1.webp',
  'img/p/hydra2.webp', 'img/p/iron.webp', 'img/p/jar.webp', 'img/p/jaw.webp', 'img/p/keratin.webp', 'img/p/kp-bridal.webp', 'img/p/kp-glass.webp',
  'img/p/kp-tan.webp', 'img/p/laser.webp', 'img/p/led.webp', 'img/p/leg.webp', 'img/p/lip.webp', 'img/p/lipbrush.webp', 'img/p/mani.webp',
  'img/p/mask-band.webp', 'img/p/massage-face.webp', 'img/p/massager.webp', 'img/p/meso.webp', 'img/p/moisturizer.webp', 'img/p/mud.webp',
  'img/p/nails-art.webp', 'img/p/nails-gloves.webp', 'img/p/nails-red.webp', 'img/p/neck.webp', 'img/p/oilbowl.webp', 'img/p/oilpump.webp',
  'img/p/owner.webp', 'img/p/palette-macro.webp', 'img/p/palettes.webp', 'img/p/pedi.webp', 'img/p/pedi2.webp', 'img/p/peel.webp',
  'img/p/peeloff.webp', 'img/p/polish.webp', 'img/p/prp.webp', 'img/p/root.webp', 'img/p/scrub.webp', 'img/p/serum.webp', 'img/p/sheet.webp',
  'img/p/side.webp', 'img/p/smooth.webp', 'img/p/spa.webp', 'img/p/spabowl.webp', 'img/p/steam.webp', 'img/p/straight.webp', 'img/p/strip.webp',
  'img/p/styling.webp', 'img/p/towelmask.webp', 'img/p/tummy.webp', 'img/p/turban.webp', 'img/p/underarm.webp', 'img/p/vampire.webp',
  'img/p/wash.webp', 'img/p/wax.webp', 'img/p/waxstrip.webp', 'img/p/whitemask.webp', 'img/mini/arml.webp', 'img/mini/armr.webp',
  'img/mini/body.webp', 'img/mini/cuff.webp', 'img/mini/head.webp', 'img/mini/legl.webp', 'img/mini/legr.webp', 'img/3d/party.webp',
  'snd/c-account.mp3', 'snd/c-added.mp3', 'snd/c-book.mp3', 'snd/c-bookings.mp3', 'snd/c-bridal.mp3', 'snd/c-calendar.mp3', 'snd/c-cart.mp3',
  'snd/c-details.mp3', 'snd/c-dulhan.mp3', 'snd/c-festive.mp3', 'snd/c-full.mp3', 'snd/c-glow.mp3', 'snd/c-hello.mp3', 'snd/c-help.mp3',
  'snd/c-home.mp3', 'snd/c-loyalty.mp3', 'snd/c-mypack.mp3', 'snd/c-offers.mp3', 'snd/c-pass.mp3', 'snd/c-pay.mp3', 'snd/c-quiz.mp3',
  'snd/c-refer.mp3', 'snd/c-reviews.mp3', 'snd/c-send.mp3', 'snd/c-sent.mp3', 'snd/c-services.mp3', 'snd/c-stamp.mp3', 'snd/c-thanks.mp3',
  'snd/c-treatments.mp3', 'snd/s-aww.mp3', 'snd/s-giggle.mp3', 'snd/s-hmm.mp3', 'snd/s-laugh.mp3', 'snd/s-sad.mp3', 'snd/s-whee.mp3', 'snd/s-wow.mp3',
  'snd/s-yawn.mp3', 'snd/s-yay.mp3'
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('wecare-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(open => open[0] ? open[0].focus() : self.clients.openWindow('./#admin')));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.headers.has('range')) return;   // a player asking for part of a sound file: the browser does that itself
  // photos and fonts hardly change. Pages, code and the payment QR are always checked with the server,
  // which would otherwise let the phone reuse an old copy for 10 minutes
  const media = /\.(jpg|png|webp|woff2|svg|mp3)$/.test(url.pathname) && !url.pathname.endsWith('upi-qr.png');
  const net = (media ? fetch(e.request) : fetch(e.request.url, {cache: 'no-cache', redirect: e.request.redirect})).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const saved = () => caches.match(e.request, {ignoreSearch: true});
  if (media) return e.respondWith(saved().then(hit => hit || net));
  e.respondWith(new Promise((resolve, reject) => {
    // a very slow network must not keep the app blank: after 4 seconds the saved copy is used
    const timer = setTimeout(() => saved().then(hit => hit && resolve(hit)), 4000);
    net.then(res => { clearTimeout(timer); resolve(res); },
      err => { clearTimeout(timer); saved().then(hit => hit ? resolve(hit) : reject(err)); });
  }));
});
