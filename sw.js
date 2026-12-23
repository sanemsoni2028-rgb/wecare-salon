// Network first, so updates show at once; the saved copy is used when offline.
// Everything is saved on the first visit, so the app then opens without internet.
const CACHE = 'wecare-v5';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'fx.js', 'help.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'CREDITS.txt', 'img/bleach.jpg', 'img/bodywax.jpg', 'img/cleanup.jpg', 'img/color.jpg', 'img/facewax.jpg', 'img/facial.jpg', 'img/g1.jpg', 'img/g2.jpg', 'img/g3.jpg', 'img/g4.jpg', 'img/g5.jpg', 'img/g6.jpg', 'img/g7.jpg', 'img/hair.jpg', 'img/makeup.jpg', 'img/mani.jpg', 'img/mask.jpg', 'img/massage.jpg', 'img/skin.jpg', 'img/threading.jpg', 'img/treat.jpg', 'img/3d/bags.webp', 'img/3d/blossom.webp', 'img/3d/calendar.webp', 'img/3d/camera.webp', 'img/3d/crown.webp', 'img/3d/gem.webp', 'img/3d/gift.webp', 'img/3d/girl.webp', 'img/3d/glow.webp', 'img/3d/haircut.webp', 'img/3d/heart.webp', 'img/3d/honey.webp', 'img/3d/house.webp', 'img/3d/instagram.webp', 'img/3d/maps.webp', 'img/3d/whatsapp.webp', 'img/3d/lipstick.webp', 'img/3d/lotion.webp', 'img/3d/lotus.webp', 'img/3d/map.webp', 'img/3d/massage.webp', 'img/3d/nails.webp', 'img/3d/palette.webp', 'img/3d/party.webp', 'img/3d/phone.webp', 'img/3d/pin.webp', 'img/3d/ring.webp', 'img/3d/scissors.webp', 'img/3d/shower.webp', 'img/3d/soap.webp', 'img/3d/sparkles.webp', 'img/3d/star.webp', 'img/3d/sun.webp', 'img/3d/thread.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('wecare-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
