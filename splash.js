'use strict';
/* The opening screen, like the big apps have: the salon's name, and on a festival its wish with a picture.
   Also what flies out when something is tapped on festival days: petals, party poppers, snow and flowers around
   New Year, colours on Holi, crackers on Diwali. Everything is drawn here or in img/fest. */

const between = (a, b) => a + Math.random() * (b - a);
const calmPhone = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the pictures of the opening screen ---------- */
const BRAND_SPLASH = '<div class="splogo"><b>We Care</b><i>SALON</i></div><p class="sp-foot">SALON &amp; COSMETOLOGY CENTRE · LUCKNOW</p>';

// the two big words of a festival's picture: "Happy / Holi", "Shubh / Navratri", "Eid / Mubarak"
const bigWords = f => {
  const m = f.wish.replace('!', '').match(/^(Happy|Shubh|Merry) (.+)$/);
  return m ? [m[1], m[2]] : [f.name, 'Mubarak'];
};
const greeting = f => f.key === 'newyear' ? `a very happy new year ${f.day.slice(0, 4)}`
  : f.key === 'christmas' ? 'a very merry Christmas' : `a very happy ${f.name}`;
const splashLine = (f, preview) => `${SALON.name} wishing you ${greeting(f)}${!preview && nowIST().date < f.day ? ' in advance' : ''}`;

// a bowl heaped with colour powder
const bowl = (powder, light, cls = '') => `<svg class="sp-bowl ${cls}" viewBox="0 0 100 86" aria-hidden="true">
  <ellipse cx="50" cy="79" rx="42" ry="5" fill="#00000017"/>
  <path d="M7 42C9 66 26 80 50 80s41-14 43-38z" fill="#fff" stroke="#d8d2c8" stroke-width="1.5"/>
  <path d="M12 56c8 10 22 17 38 17s30-7 38-17" fill="none" stroke="#e8e3da" stroke-width="3"/>
  <ellipse cx="50" cy="42" rx="43" ry="10.5" fill="#f1ede6" stroke="#d8d2c8"/>
  <path d="M12 42C18 40 24 34 29 27C36 14 43 5 50 5s14 9 21 22c5 7 11 13 17 15C76 49 63 51 50 51S24 49 12 42z" fill="${powder}"/>
  <path d="M50 8c-6 2-11 11-15 19-3 5-7 9-11 11 10 1 16-4 21-12 3-6 5-12 11-15-2-2-4-3-6-3z" fill="${light}" opacity=".85"/>
  <g fill="${powder}"><circle cx="5" cy="66" r="2.6"/><circle cx="14" cy="80" r="1.8"/><circle cx="91" cy="70" r="2.2"/><circle cx="82" cy="83" r="2.8"/><circle cx="96" cy="53" r="1.4"/></g>
</svg>`;

// a splash of colour thrown on the wall
const splat = (cls, colors) => `<svg class="sp-splat ${cls}" viewBox="0 0 200 200" aria-hidden="true">${
  [[20, 16, 4.8, 0], [74, -8, 3.4, 40], [-6, 74, 3.6, 75], [58, 54, 2.1, 20]].map(([x, y, s, turn], i) =>
    `<g transform="translate(${x} ${y}) scale(${s}) rotate(${turn} 12 12)" fill="${colors[i]}" opacity=".9">${SHAPES.blob}</g>`).join('')}${
  [[150, 34, 7, 0], [166, 62, 3.5, 1], [128, 8, 4, 3], [120, 112, 6, 2], [96, 148, 3, 0], [46, 160, 7.5, 1], [22, 184, 3, 2], [182, 16, 2.6, 2], [140, 76, 2.4, 3], [70, 138, 2.2, 1], [176, 104, 2, 0]].map(([x, y, r, c]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${colors[c]}"/>`).join('')}</svg>`;

const firework = (color, cls) => `<svg class="sp-fw ${cls}" viewBox="-50 -50 100 100" aria-hidden="true">${Array.from({length:14}, (_, i) => {
  const a = i / 14 * 6.2832, at = r => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  return `<path d="M${at(13)}L${at(36)}" stroke="${color}" stroke-width="2.200" stroke-linecap="round"/><circle cx="${at(44).split(' ')[0]}" cy="${at(44).split(' ')[1]}" r="2.300" fill="${color}"/>`;
}).join('')}</svg>`;

const bigDiya = () => `<svg class="sp-diya" viewBox="0 0 60 56" aria-hidden="true">
  <g class="flame"><path d="M30 0c9 10 10 19 0 27-10-8-9-17 0-27z" fill="#ffb703"/><path d="M30 11c4 6 5 11 0 15-5-4-4-9 0-15z" fill="#fff3b0"/></g>
  <path d="M4 29h52c-3 15-13 25-26 25S7 44 4 29z" fill="#b5471b"/><path d="M4 29h52l-1 5H5z" fill="#ffb703"/>
  <path d="M13 41q17 9 34 0" fill="none" stroke="#ffd166" stroke-width="2"/><circle cx="30" cy="48" r="1.600" fill="#ffd166"/></svg>`;

const bigHeart = cls => `<svg class="sp-heart ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 16 2.500 12.500 2.500 8.500a4.800 4.800 0 014.800-4.800c2 0 3.700 1.100 4.700 2.800c1-1.700 2.700-2.800 4.700-2.800a4.800 4.800 0 014.800 4.800c0 4-2.500 7.500-9.500 12.500z" fill="#cf1240"/><path d="M5.300 8.600c0-1.800 1.100-3 2.600-3.200" fill="none" stroke="#ffc2d1" stroke-width="1.300" stroke-linecap="round"/></svg>`;

const words = (script, big, small = '') => `<div class="sp-words"><p class="sp-script">${esc(script)}</p><p class="sp-big">${esc(big)}</p>${small && `<p class="sp-small">${esc(small)}</p>`}</div>`;
const typeBox = '<p class="sp-type" aria-hidden="true"></p>';

// each entry: the picture, what falls over it, and the colour of the phone's top bar
const PICTURES = {
  newyear:f => ({top:'#f4ecdd', fall:['snow', 'spark'], inks:['#8db4d6', '#c9a24a', '#a9c8e4'],
    html:`<img class="sp-pine" src="img/fest/pine.svg" alt="">${words('happy', 'NEW YEAR', `WELCOME ${f.day.slice(0, 4)}`)}<div class="sp-paper">${typeBox}</div><div class="sp-roll"></div><img class="sp-pine two" src="img/fest/pine.svg" alt="">`}),
  holi:() => ({top:'#fbf8f3', fall:['blob'], inks:['#ff2e88', '#ffc61a', '#1aa7ec', '#38b000'],
    html:`${splat('one', ['#ff2e88', '#ffc61a', '#1aa7ec', '#38b000'])}${splat('two', ['#8e2de2', '#ff6b1a', '#ff2e88', '#1aa7ec'])}
      <div class="sp-words"><p class="sp-script">Happy</p><p class="sp-big">H${bowl('#1791d6', '#7fd0fa', 'o')}li</p>
      <div class="sp-bowls">${bowl('#ff2e88', '#ff9cc6')}${bowl('#ffc61a', '#ffe58a')}${bowl('#38b000', '#97e356')}</div></div>${typeBox}`}),
  diwali:f => ({top:'#5a1530', fall:['spark'], inks:['#ffd166', '#ffb703'],
    html:`${garland(LOOKS.diwali)}${firework('#ffd166', 'one')}${firework('#ff5d8f', 'two')}${firework('#5eead4', 'three')}
      ${words(...bigWords(f))}<div class="sp-diyas">${bigDiya().repeat(5)}</div>${typeBox}`}),
  valentine:f => ({top:'#f3e9db', fall:['petal', 'heart'], inks:['#c8102e', '#e02b4a', '#ef5366'],
    html:`<img class="sp-vines" src="img/fest/blossoms.svg" alt=""><div class="sp-hearts">${bigHeart('left')}${bigHeart('right')}</div>${words('Happy', 'VALENTINE’S DAY')}${typeBox}`})
};
// every other festival: what hangs in its garland, shown big between two of its falling shapes
const plainArt = ({hang, fall, inks}) => `<div class="festart">${[fall[0], hang[0], fall[1] || fall[0]].map((name, i) => `<i${i === 1 ? ' class="big"' : ''}>${shape(name, inks[i % inks.length])}</i>`).join('')}</div>`;
const plainPicture = f => ({top:LOOKS[f.key].bg[0], fall:null, inks:null,
  html:`${garland(LOOKS[f.key])}<div class="sp-mid">${plainArt(LOOKS[f.key])}${words(...bigWords(f))}</div>${typeBox}`});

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
    const pic = (PICTURES[f.key] || plainPicture)(f), line = splashLine(f, preview);
    el.className = `sp live wish sp-${f.key}${PICTURES[f.key] ? '' : ' sp-plain'}`;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', line);
    el.innerHTML = `${pic.html}<p class="sp-skip">Tap karke app kholein</p>`;
    typeIn(el.querySelector('.sp-type'), line, 600, 28);
    festShower(el, pic.fall, pic.inks, 14);
    theme.content = pic.top;
    stay = 600 + line.length * 28 + 2200;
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
  else if (kind === 'flowers') toss(15, i => piece(i % 3 ? 'flower' : 'marigold', ['#f06292', '#ff8a00', '#ffc300', '#ab47bc', '#ff6f61'][i % 5], between(17, 28)), {near:35, far:90, fall:45, spin:220});
  else if (kind === 'party') toss(36, i => {
    const c = HOLI_INKS[i % 6];
    return i % 6 === 0 ? piece('streamer', c, 26) : i % 7 === 0 ? piece('star', c, 16) : i % 3 ? ['bit', '', `background:${c}`] : dot(c, 8);
  }, {aim:up, spread:2.8, near:60, far:150, fall:150, spin:600, ms:1300});
  else if (kind === 'snow') toss(22, i => i % 4 ? piece('snow', any(['#3f97d6', '#6cb8ee', '#8ecbf5']), between(15, 27)) : dot('#a9d8fa', 8), {near:30, far:110, fall:120, spin:180, ms:1600});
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
