// Everything is saved on the first visit, so the app then opens without internet.
// Pages and code: newest first, so updates show at once. Photos, stickers and fonts: the saved copy at once.
const CACHE = 'wecare-v16';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'fx.js', 'help.js', 'doll.js', 'engage.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'CREDITS.txt', 'fonts/OFL.txt', 'fonts/jakarta-ext.woff2', 'fonts/jakarta-latin.woff2', 'img/facewax.jpg', 'img/g1.jpg', 'img/g2.jpg', 'img/g3.jpg', 'img/g4.jpg', 'img/g5.jpg', 'img/g6.jpg', 'img/g7.jpg', 'img/makeup.jpg', 'img/massage.jpg', 'img/skin.jpg', 'img/threading.jpg', 'img/upi-qr.png', 'img/c/bleach.jpg', 'img/c/bodywax.jpg', 'img/c/cleanup.jpg', 'img/c/color.jpg', 'img/c/dtan.jpg', 'img/c/facial.jpg', 'img/c/hair.jpg', 'img/c/mani.jpg', 'img/c/treat.jpg', 'img/p/arm.webp', 'img/p/back.webp', 'img/p/bleach.webp', 'img/p/brow.webp', 'img/p/chin.webp', 'img/p/cleanup.webp', 'img/p/clinic.webp', 'img/p/color.webp', 'img/p/cut.webp', 'img/p/dtan.webp', 'img/p/face.webp', 'img/p/facial.webp', 'img/p/facial2.webp', 'img/p/facial3.webp', 'img/p/forehead.webp', 'img/p/fullbody.webp', 'img/p/halfleg.webp', 'img/p/hand.webp', 'img/p/handleg.webp', 'img/p/highlights.webp', 'img/p/jaw.webp', 'img/p/led.webp', 'img/p/leg.webp', 'img/p/lip.webp', 'img/p/mani.webp', 'img/p/mud.webp', 'img/p/neck.webp', 'img/p/pedi.webp', 'img/p/peel.webp', 'img/p/polish.webp', 'img/p/root.webp', 'img/p/scrub.webp', 'img/p/sheet.webp', 'img/p/side.webp', 'img/p/spa.webp', 'img/p/straight.webp', 'img/p/strip.webp', 'img/p/underarm.webp', 'img/p/wash.webp', 'img/p/wax.webp', 'img/3d/party.webp'];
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
  // photos and fonts hardly change. Pages, code and the payment QR are always checked with the server,
  // which would otherwise let the phone reuse an old copy for 10 minutes
  const media = /\.(jpg|png|webp|woff2)$/.test(url.pathname) && !url.pathname.endsWith('upi-qr.png');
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
