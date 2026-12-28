'use strict';
/* The opening screen, like the big apps have: the salon's name, and on a festival its wish with a picture.
   Also what flies out when something is tapped on festival days: petals, party poppers, snow and flowers around
   New Year, colours on Holi, crackers on Diwali. Everything is drawn in the code. */

const between = (a, b) => a + Math.random() * (b - a);
const calmPhone = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the pictures of the opening screen ---------- */
const BRAND_SPLASH = '<div class="splogo"><b>We Care</b><i>SALON</i></div><p class="sp-foot">SALON &amp; COSMETOLOGY CENTRE · LUCKNOW</p>';

// the two big words of a festival's picture: "Happy / Holi", "Shubh / Navratri", "Merry / Christmas"
const bigWords = f => {
  const m = f.wish.replace('!', '').match(/^(Happy|Shubh|Merry) (.+)$/);
  return m ? [m[1], m[2]] : [f.name, 'Mubarak'];
};
const greeting = f => f.key === 'newyear' ? `a very happy new year ${f.day.slice(0, 4)}`
  : f.key === 'christmas' ? 'a very merry Christmas' : `a very happy ${f.name}`;
const splashLine = (f, preview) => `${SALON.name} wishing you ${greeting(f)}${!preview && nowIST().date < f.day ? ' in advance' : ''}`;

// the background of each festival's poster: middle, outside and edge
const LUX = {
  newyear:['#1f5a43', '#0b2a1e', '#040f0a'], christmas:['#8e1d29', '#47090f', '#1c0206'], diwali:['#8a2b1c', '#440d2d', '#170411'],
  valentine:['#a01d4a', '#54092b', '#240310'], women:['#7d4292', '#3f1855', '#1c0928'], mother:['#9c3d72', '#511a3d', '#24091b'],
  holi:['#ffffff', '#fcf5ec', '#f2e5d6']
};
const typeBox = '<p class="sp-type" aria-hidden="true"></p>';
// one poster for all: the hangings on top, a fine gold frame and the wish in gold lettering
const poster = f => {
  const look = LOOKS[f.key], [a, b, c] = LUX[f.key] || [look.bg[1], look.bg[0], '#07090b'];
  const [script, big] = f.key === 'newyear' ? ['Happy', 'New Year'] : bigWords(f);
  const bokeh = Array.from({length:14}, (_, i) => `<i style="left:${(i * 37 + 9) % 97}%;top:${(i * 53 + 17) % 93}%;--z:${8 + (i * 7) % 22}px;--d:${(i % 6) * .7}s"></i>`).join('');
  return {top:c, html:`<div class="lux${f.key === 'holi' ? ' day' : ''}" style="--l1:${a};--l2:${b};--l3:${c}">
    <div class="lux-bokeh" aria-hidden="true">${bokeh}</div>${f.key === 'holi' ? '' : curtain()}<div class="lux-hang">${decor(f.key, {h:200, long:true, seed:5})}</div><i class="lux-frame"></i>
    <div class="sp-words"><p class="lux-brand">We Care Salon</p><p class="sp-script">${esc(script)}</p><p class="sp-big${big.length > 12 ? ' long' : ''}">${esc(big)}</p>${
      f.key === 'newyear' ? foilNumber(f.day.slice(0, 4)) : ''}<p class="lux-rule"><i></i></p></div>${typeBox}<div class="lux-scene">${festScene(f.key)}</div></div>`};
};

// the wish appears letter by letter, like on a typewriter; the space for it is kept from the start
function typeIn(box, text, wait, step) {
  box.innerHTML = '<span></span><span class="unseen"></span>';
  const [shown, rest] = box.children;
  let i = calmPhone() ? text.length : 0;
  const put = () => { shown.textContent = text.slice(0, i); rest.textContent = text.slice(i); };
  const tick = () => { if (!box.isConnected || i >= text.length) return; i++; put(); setTimeout(tick, step); };
  put();
  setTimeout(tick, wait);
}

// Shown once each time the app is opened; a tap closes it early. 'done' runs when it goes.
function openSplash(done = () => {}, preview = false) {
  let el = $('#splash'), seen = false;
  try { seen = !preview && sessionStorage.getItem('wc_splash') === '1'; sessionStorage.setItem('wc_splash', '1'); } catch { /* private window */ }
  if (seen) { el?.remove(); return done(); }
  if (preview || !el) {
    el?.remove();
    el = Object.assign(document.createElement('div'), {id:'splash', className:'sp', innerHTML:BRAND_SPLASH});
    document.body.appendChild(el);
  }
  el.classList.add('live');   // the page's own timer takes over from the styles' safety net
  const f = festNow(), wish = f && (preview || nowIST().date >= (f.wishFrom || f.from));
  let timer, open = true;
  const close = () => {
    if (!open) return;
    open = false;
    clearTimeout(timer);
    el.classList.add('out');
    setTimeout(() => el.remove(), 400);
    festDress();   // gives the phone's top bar its own colour back
    done();
  };
  const theme = document.querySelector('meta[name="theme-color"]');
  let stay = 1300;
  if (wish) {
    festDress();   // the plain pictures use the festival's colours
    const pic = poster(f), line = splashLine(f, preview);
    el.className = `sp live wish sp-${f.key}`;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', line);
    el.innerHTML = `${pic.html}<p class="sp-skip">Tap karke app kholein</p>`;
    typeIn(el.querySelector('.sp-type'), line, 600, 28);
    festShower(el.querySelector('.lux'), 30);
    fireworks(el.querySelector('.lux'), f.key);
    theme.content = pic.top;
    stay = 600 + line.length * 28 + 3000;
  } else theme.content = '#0f1712';
  timer = setTimeout(close, stay);
  el.addEventListener('click', close);
}

/* ---------- taps ---------- */
// what flies out on festival days: these, or else the festival's own shapes; on other days nothing does
const TAP_KINDS = {newyear:['petals', 'party', 'snow', 'flowers'], holi:['colors'], diwali:['crackers'], dussehra:['crackers', 'flowers'], christmas:['snow', 'party'], valentine:['petals', 'hearts']};
const tapKinds = f => TAP_KINDS[f.key] || ['own'];
const HOLI_INKS = ['#ff2e88', '#ffc61a', '#1aa7ec', '#38b000', '#ff6b1a', '#8e2de2'];
const FIRE_INKS = ['#ffb703', '#ff5d00', '#ff2e88', '#10b981', '#38bdf8', '#f4b400'];

function tapFx(x, y, kind, quiet = false) {
  const layer = $('#fx');
  if (!layer || calmPhone()) return;
  const f = festNow(), look = f && LOOKS[f.key], any = list => list[Math.floor(Math.random() * list.length)];
  const put = (cls, html, css, frames, ms, delay = 0, at = [x, y]) => {
    const p = document.createElement('i');
    p.className = 'tp ' + cls;
    p.innerHTML = html;
    p.style.cssText = `left:${at[0]}px;top:${at[1]}px;${css}`;
    layer.appendChild(p);
    p.animate(frames, {duration:ms, delay, easing:'cubic-bezier(.2,.6,.4,1)', fill:'both'});
    setTimeout(() => p.remove(), ms + delay + 60);
  };
  const piece = (name, color, size) => ['', shape(name, color), `width:${size}px;height:${size}px`];
  const dot = (color, size) => ['dot', '', `width:${size}px;height:${size}px;background:${color}`];
  const up = -Math.PI / 2, low = y > innerHeight - 160;   // from the bottom bar everything shoots upwards
  // out from the finger, then down (or further up, when fall is negative)
  const toss = (n, make, {aim = 0, spread = 6.2832, near = 40, far = 100, fall = 60, spin = 200, ms = 1100} = {}) => {
    if (low) { aim = up; spread = Math.min(spread, 2.3); near *= 1.8; far *= 2.1; fall *= .55; ms *= 1.15; }
    for (let i = 0; i < n; i++) {
      const a = aim + (i / n - .5) * spread + between(-.2, .2), d = between(near, far), dx = Math.cos(a) * d, dy = Math.sin(a) * d, turn = between(-spin, spin);
      const [cls, html, css] = make(i);
      put(cls, html, css, [
        {transform:'translate(0,0) rotate(0deg) scale(.3)', opacity:1},
        {transform:`translate(${dx * .8}px,${dy}px) rotate(${turn / 2}deg) scale(1)`, opacity:1, offset:.4},
        {transform:`translate(${dx}px,${dy + fall * between(.6, 1.4)}px) rotate(${turn}deg) scale(.85)`, opacity:0}
      ], ms * between(.85, 1.15));
    }
  };
  if (kind === 'petals') toss(20, i => piece('petal', ['#c2185b', '#e0435b', '#f06292', '#b0123f', '#f48fb1'][i % 5], between(15, 25)), {aim:up, spread:4, near:35, far:115, fall:110, spin:320, ms:1400});
  else if (kind === 'flowers') toss(15, i => piece(i % 3 ? 'flower' : 'marigold', ['#f06292', '#ff8a00', '#ffc300', '#ab47bc', '#ff6f61'][i % 5], between(14, 22)), {near:35, far:90, fall:45, spin:220});
  else if (kind === 'party') toss(36, i => {
    const c = HOLI_INKS[i % 6];
    return i % 3 ? ['bit', '', `background:${['#f7d774', '#e2ac3d', '#fff0bd', '#ff8fab', '#8ecdf5', '#f7d774'][i % 6]}`] : dot(i % 2 ? '#f3c75a' : c, 6);
  }, {aim:up, spread:2.8, near:60, far:150, fall:150, spin:600, ms:1300});
  else if (kind === 'snow') toss(24, i => i % 4 ? dot(any(['#9fd0f5', '#cfe9fd', '#7fbdee']), between(4, 9)) : piece('snow', any(['#4a9fdc', '#86c5f2']), between(13, 19)), {near:30, far:110, fall:120, spin:180, ms:1600});
  else if (kind === 'hearts') toss(11, i => piece('heart', ['#d1123f', '#ff5d8f', '#ff8fa3'][i % 3], between(15, 26)), {aim:up, spread:2.2, near:50, far:120, fall:-45, spin:40, ms:1200});
  else if (kind === 'colors') {
    // clouds of powder around the finger (above it, on the bottom bar); the brightest colours go on top
    ['#8e2de2', '#1aa7ec', '#38b000', '#ff6b1a', '#ff2e88', '#ffc61a'].forEach((c, i) => {
      const a = low ? up + (i / 5 - .5) * 2.4 : i / 6 * 6.2832 + between(-.3, .3), d = low ? between(60, 150) : between(20, 75);
      const size = between(80, 135), dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      put('puff', '', `width:${size}px;height:${size}px;background:radial-gradient(circle,${c} 0,${c}c8 36%,${c}00 70%)`, [
        {transform:'translate(0,0) scale(.15)', opacity:0},
        {transform:`translate(${dx * .7}px,${dy * .7}px) scale(.95)`, opacity:.92, offset:.3},
        {transform:`translate(${dx}px,${dy}px) scale(1.35)`, opacity:0}
      ], between(900, 1150), i * 35);
    });
    toss(26, i => dot(HOLI_INKS[i % 6], between(5, 12)), {near:50, far:140, fall:45, ms:950});
  } else if (kind === 'crackers') {
    const cracker = (at, color, delay, size) => {
      put('flash', '', `width:${size}px;height:${size}px`, [{transform:'scale(.2)', opacity:1}, {transform:'scale(1.25)', opacity:0}], 360, delay, at);
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * 6.2832 + between(-.1, .1), d = between(size * .75, size * 1.25), turn = a * 180 / Math.PI + 90;
        const to = (r, drop = 0) => `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + drop}px) rotate(${turn}deg)`;
        put('dot', '', `width:6px;height:6px;background:${color}`, [
          {transform:`${to(10)}`, opacity:1},
          {transform:`${to(d * 1.12)}`, opacity:1, offset:.55},
          {transform:`${to(d * 1.3, 24)} scale(.4)`, opacity:0}
        ], 820, delay, at);
        put('streak', '', `background:linear-gradient(${color},${color}00)`, [
          {transform:`${to(8)} scaleY(.5)`, opacity:1},
          {transform:`${to(d * .85)} scaleY(1.2)`, opacity:1, offset:.55},
          {transform:`${to(d, 16)} scaleY(.2)`, opacity:0}
        ], 760, delay, at);
      }
    };
    // on the bottom bar the crackers burst higher up, where they can be seen
    const cx = Math.min(Math.max(x, 90), innerWidth - 90), cy = low ? y - 130 : y;
    cracker([cx, cy], any(FIRE_INKS), 0, 82);
    cracker([cx + between(-80, 80), cy - between(70, 130)], any(FIRE_INKS), 220, 64);
    toss(10, () => piece('spark', any(['#ffd166', '#ffb703']), between(8, 14)), {near:30, far:110, fall:90, ms:1200});
  } else if (look) toss(14, i => piece(look.fall[i % look.fall.length], look.inks[i % look.inks.length], between(17, 28)), {near:40, far:100, fall:60, spin:180, ms:1200});
  if (!quiet && kind === 'crackers') play('cracker');
  if (!quiet && kind === 'colors') play('splash');
}

// a booking on a festival day gets the festival all over the screen
function festCelebrate() {
  const f = festNow();
  if (!f || !TAP_FX) return;
  const kinds = tapKinds(f);
  for (let i = 0; i < 5; i++) setTimeout(() => tapFx(between(.15, .85) * innerWidth, between(.2, .65) * innerHeight, kinds[i % kinds.length], i > 1), 250 + i * 300);
}

let tappedAt = -1000;
// runs before the page changes, while what was tapped is still there
document.addEventListener('click', e => {
  const f = festNow();
  if (!TAP_FX || !f || route() === 'admin') return;
  const el = e.target.closest('a[href], button');
  if (!el || el.matches('[data-qty], [data-sound], [data-shut], [data-close], [data-go]') || el.closest('#splash')) return;
  const now = performance.now();
  if (now - tappedAt < 350) return;
  tappedAt = now;
  const box = el.getBoundingClientRect(), kinds = tapKinds(f), nav = el.closest('#nav');
  // the same button always lets out the same thing
  const seed = nav ? [...nav.children].indexOf(el) : [...(el.getAttribute('href') || el.textContent.trim())].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  tapFx(e.clientX || box.left + box.width / 2, e.clientY || box.top + box.height / 2, kinds[seed % kinds.length]);
}, true);
