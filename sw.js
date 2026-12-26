// Everything is saved on the first visit, so the app then opens without internet.
// Pages and code: newest first, so updates show at once. Photos, stickers and fonts: the saved copy at once.
const CACHE = 'wecare-v14';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'fx.js', 'help.js', 'doll.js', 'engage.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'CREDITS.txt', 'fonts/OFL.txt', 'fonts/jakarta-ext.woff2', 'fonts/jakarta-latin.woff2', 'fonts/pinyon-latin.woff2', 'fonts/playfair-ext.woff2', 'fonts/playfair-latin.woff2', 'img/bleach.jpg', 'img/bodywax.jpg', 'img/cleanup.jpg', 'img/color.jpg', 'img/facewax.jpg', 'img/facial.jpg', 'img/g1.jpg', 'img/g2.jpg', 'img/g3.jpg', 'img/g4.jpg', 'img/g5.jpg', 'img/g6.jpg', 'img/g7.jpg', 'img/hair.jpg', 'img/makeup.jpg', 'img/mani.jpg', 'img/mask.jpg', 'img/massage.jpg', 'img/skin.jpg', 'img/threading.jpg', 'img/treat.jpg', 'img/upi-qr.png', 'img/3d/bags.webp', 'img/3d/blossom.webp', 'img/3d/calendar.webp', 'img/3d/camera.webp', 'img/3d/crown.webp', 'img/3d/gem.webp', 'img/3d/gift.webp', 'img/3d/girl.webp', 'img/3d/glow.webp', 'img/3d/haircut.webp', 'img/3d/heart.webp', 'img/3d/honey.webp', 'img/3d/house.webp', 'img/3d/instagram.webp', 'img/3d/lipstick.webp', 'img/3d/lotion.webp', 'img/3d/lotus.webp', 'img/3d/map.webp', 'img/3d/maps.webp', 'img/3d/massage.webp', 'img/3d/nails.webp', 'img/3d/palette.webp', 'img/3d/party.webp', 'img/3d/phone.webp', 'img/3d/pin.webp', 'img/3d/ring.webp', 'img/3d/scissors.webp', 'img/3d/shower.webp', 'img/3d/soap.webp', 'img/3d/sparkles.webp', 'img/3d/star.webp', 'img/3d/sun.webp', 'img/3d/thread.webp', 'img/3d/whatsapp.webp'];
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
