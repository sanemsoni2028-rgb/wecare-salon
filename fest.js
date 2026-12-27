'use strict';
/* Festival looks: between two dates the app dresses up by itself, like the big shopping apps do: a garland on top,
   the festival's colours, falling shapes and a wish. The dates are in data.js (FESTS). Everything is drawn here. */

// shapes for the garland and the falling shower, each in a 24x24 box; currentColor takes the look's colour
const SHAPES = {
  flower:'<circle cx="12" cy="5.5" r="4"/><circle cx="18.2" cy="10" r="4"/><circle cx="15.8" cy="17.3" r="4"/><circle cx="8.2" cy="17.3" r="4"/><circle cx="5.8" cy="10" r="4"/><circle cx="12" cy="12" r="3.4" fill="#fff3b0"/>',
  marigold:'<circle cx="12" cy="12" r="10"/><path fill="none" stroke="#0000002e" stroke-width="1.4" d="M4 12h16M12 4v16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/><circle cx="12" cy="12" r="4" fill="#ff8a00"/>',
  leaf:'<path fill="#43a047" d="M12 1.5C6 7 4.5 13 12 22.5 19.5 13 18 7 12 1.5z"/><path fill="none" stroke="#1b5e20" d="M12 4v17"/>',
  diya:'<path fill="#ffd166" d="M12 1c2.6 3.4 3.4 6 0 9-3.400-3-2.6-5.600 0-9z"/><path fill="#d0631f" d="M2 12h20c-1 5.500-5.200 9-10 9s-9-3.5-10-9z"/><path fill="#ffb703" d="M2.200 12h19.600v1.8H2.2z"/>',
  bulb:'<path fill="#d7dfdb" d="M9.500 1h5v6h-5z"/><path d="M12 6.500c4 0 6 3 6 6.500 0 4.200-3 9-6 9s-6-4.8-6-9c0-3.500 2-6.500 6-6.500z"/>',
  flag:'<path d="M3 1h18L12 22z"/>',
  heart:'<path d="M12 21C5 16 2.500 12.500 2.500 8.500a4.800 4.800 0 014.800-4.800c2 0 3.700 1.100 4.700 2.800 1-1.700 2.700-2.800 4.700-2.800a4.800 4.800 0 014.800 4.8c0 4-2.500 7.500-9.5 12.5z"/>',
  star:'<path d="M12 2l2.9 6.4 7 .7-5.2 4.700 1.500 6.9L12 17.200 5.8 20.7l1.500-6.9L2.100 9.1l7-.700z"/>',
  spark:'<path d="M12 1c1.2 6.500 4.5 9.8 11 11-6.500 1.200-9.8 4.5-11 11-1.200-6.500-4.500-9.800-11-11 6.500-1.200 9.8-4.500 11-11z"/>',
  snow:'<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M12 2v20M3.3 7l17.400 10M3.300 17L20.700 7M9 3.5l3 2.500 3-2.500M9 20.500l3-2.500 3 2.5"/>',
  blob:'<path d="M12 2c3 0 3 3.500 6 4s5 2 3.500 5.500S22 18 18 19s-3.500 4-7 3-4-3.500-7-4.500S0 13 2 10s1-6 4.500-6.500S9 2 12 2z"/>',
  kite:'<path d="M12 1l9 9-9 12-9-12z"/><path fill="none" stroke="#fff" d="M12 1v21M3 10c5-3 13-3 18 0"/>',
  moon:'<path d="M15 2.500a10 10 0 106.500 14.5A8.200 8.200 0 0115 2.500z"/>',
  lantern:'<path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 0v4"/><path d="M8 4h8l3 7-3 8H8l-3-8zM9 19h6v3H9z"/><path fill="#fff3b0" d="M10 7.5h4l1.200 4-1.2 4h-4l-1.200-4z"/>',
  feather:'<path fill="#14a39f" d="M12 1c6 3 7.5 9.5 4 14-1.5 2-4 2.5-4 2.500s-2.500-.5-4-2.5c-3.500-4.5-2-11 4-14z"/><ellipse cx="12" cy="9" rx="3.6" ry="4.6" fill="#ffd166"/><ellipse cx="12" cy="9.500" rx="2" ry="2.7" fill="#1e3a8a"/><path fill="none" stroke="#a7f3d0" stroke-width="1.2" d="M12 17.500V23"/>',
  rakhi:'<path fill="none" stroke="currentColor" stroke-width="1.8" d="M0 12h6M18 12h6"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="4" fill="#fff3b0"/><circle cx="12" cy="12" r="1.7" fill="#c2185b"/>',
  balloon:'<path d="M12 1.5a7 7.500 0 017 7.500c0 4-3.8 7.500-7 7.500s-7-3.5-7-7.500a7 7.500 0 017-7.500z"/><path fill="none" stroke="#fff" d="M12 16.500c-2 2 2 3 0 6"/>'
};
const shape = (name, color) => `<svg class="shp" viewBox="0 0 24 24" aria-hidden="true" style="color:${color}">${SHAPES[name]}</svg>`;

// each festival's two background colours, its bright colour, what hangs in the garland and what falls
const look = (bg, acc, inks, hang, fall) => ({bg, acc, inks, hang, fall});
const LOOKS = {
  newyear:look(['#141f19', '#33533c'], '#f4cd62', ['#f4cd62', '#ff8fa3', '#9ad0ff', '#c8f09a'], ['bulb', 'star', 'bulb', 'flag'], ['star', 'spark', 'balloon']),
  sankranti:look(['#0d4a73', '#2979a8'], '#ffd166', ['#ffd166', '#ff6b8b', '#4be3b0', '#ffffff'], ['kite', 'flag'], ['kite']),
  republic:look(['#0b3b2c', '#17603f'], '#ffd9a8', ['#ff9933', '#ffffff', '#3cc04a'], ['flag'], ['flag', 'spark']),
  basant:look(['#6b4e00', '#9a7000'], '#ffe766', ['#ffe766', '#fff3b0', '#ffc300'], ['flower', 'leaf'], ['flower']),
  valentine:look(['#6d1436', '#b0185a'], '#ffc2d1', ['#ff6b8b', '#ffc2d1', '#ffffff'], ['heart'], ['heart']),
  women:look(['#4b206f', '#8e3b8c'], '#ffd6e8', ['#ffd6e8', '#f9a8d4', '#fde68a'], ['flower', 'heart'], ['flower', 'heart']),
  eid:look(['#08302f', '#13615c'], '#f4d58d', ['#f4d58d', '#ffffff'], ['moon', 'star', 'lantern', 'star'], ['star', 'moon']),
  holi:look(['#57148a', '#c2185b'], '#ffe08a', ['#ffca3a', '#8ac926', '#4cc9f0', '#ff595e', '#ff7ac6'], ['blob'], ['blob']),
  mother:look(['#5a2148', '#9c3d72'], '#ffd6e8', ['#ffb3cd', '#fde68a', '#ffffff'], ['flower', 'heart'], ['flower']),
  bakrid:look(['#08302f', '#13615c'], '#f4d58d', ['#f4d58d', '#ffffff'], ['moon', 'star', 'lantern', 'star'], ['star']),
  teej:look(['#0f3d1f', '#2e7d32'], '#ffe27a', ['#ffd54f', '#f48fb1', '#ffffff'], ['leaf', 'flower'], ['leaf', 'flower']),
  freedom:look(['#0b3b2c', '#17603f'], '#ffd9a8', ['#ff9933', '#ffffff', '#3cc04a'], ['flag'], ['flag', 'spark']),
  rakhi:look(['#6e2409', '#c2410c'], '#ffe08a', ['#ffd166', '#ff8fab', '#ffffff'], ['rakhi', 'flower'], ['flower', 'spark']),
  janmashtami:look(['#082a4d', '#1459a8'], '#ffe08a', ['#4fd1c5', '#ffd166', '#a3e635'], ['feather', 'flower'], ['feather', 'spark']),
  ganesh:look(['#7a2508', '#c2550a'], '#ffe08a', ['#ffb703', '#ffd166', '#8ac926'], ['marigold', 'leaf'], ['marigold']),
  navratri:look(['#5b1878', '#b71c4a'], '#ffe08a', ['#ffb703', '#ff5d8f', '#80ed99'], ['marigold', 'leaf', 'flag'], ['marigold', 'spark']),
  dussehra:look(['#6b1414', '#a4470a'], '#ffe08a', ['#ffb703', '#ffd166'], ['marigold', 'leaf'], ['spark', 'marigold']),
  karwa:look(['#4a0819', '#9f1239'], '#f4d58d', ['#f4d58d', '#ffffff', '#ff8fa3'], ['moon', 'star', 'flower', 'star'], ['spark', 'star']),
  diwali:look(['#35092a', '#7a2e0e'], '#ffd166', ['#ffb703', '#ffd166', '#ff7b00'], ['marigold', 'leaf', 'marigold', 'diya'], ['spark', 'diya']),
  christmas:look(['#0e3324', '#7a1f24'], '#ffe08a', ['#ff6b6f', '#ffd166', '#7ee081', '#9fd2ff'], ['bulb', 'leaf'], ['snow'])
};

let festPreview = '';   // any festival's look can be tried ahead of time; it lasts until switched off or the app restarts
let festFresh = false;
function festNow(date = nowIST().date) {
  if (festPreview) return FESTS.find(f => f.key === festPreview) || null;
  return FEST_ON ? FESTS.find(f => date >= f.from && date <= f.till) || null : null;
}
// before the day the wish says it is early
const festWish = (f, date = nowIST().date) => !festPreview && date < f.day ? `Advance mein ${f.wish}` : f.wish;

// the garland: a thread in small swags with a shape hanging from it every 30 points
function garland(l) {
  let out = `<path d="M0 2${Array.from({length:6}, (_, i) => ` Q${i * 65 + 32.5} 9 ${i * 65 + 65} 2`).join('')}" fill="none" stroke="#f3e3b3" stroke-width="1.2" opacity=".7"/>`;
  for (let i = 0; i < 13; i++) {
    const x = 15 + i * 30, t = (x % 65) / 65, y = 2 + 14 * t * (1 - t);
    out += `<g transform="translate(${x - 7.5} ${(y - 0.5).toFixed(1)}) scale(.62)" fill="currentColor" style="color:${l.inks[i % l.inks.length]}"${i % 2 ? ` class="tw${i % 4 === 1 ? ' tw2' : ''}"` : ''}>${SHAPES[l.hang[i % l.hang.length]]}</g>`;
  }
  return `<svg class="garland" viewBox="0 0 390 22" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${out}</svg>`;
}
// on top of Home
function festStrip() {
  const f = festNow();
  if (!f) return '';
  return `<a class="feststrip" href="#calendar">${garland(LOOKS[f.key])}<b>${esc(festWish(f))}</b></a>` +
    (festPreview ? `<button type="button" class="previewoff" data-previewoff>Yeh preview hai · band karein</button>` : '');
}
// three big shapes, for the wish card and the festival page
const festArt = f => { const l = LOOKS[f.key]; return `<div class="festart">${[0, 1, 2].map(i => `<i${i === 1 ? ' class="big"' : ''}>${shape(l.fall[i % l.fall.length], l.inks[i % l.inks.length])}</i>`).join('')}</div>`; };

// the colours of the whole app follow the festival
function festDress() {
  const f = festNow(), l = f && LOOKS[f.key];
  document.body.toggleAttribute('data-fest', Boolean(f));
  for (const [name, value] of [['--f1', l?.bg[0]], ['--f2', l?.bg[1]], ['--fa', l?.acc]]) if (value) document.body.style.setProperty(name, value); else document.body.style.removeProperty(name);
  document.querySelector('meta[name="theme-color"]').content = l ? l.bg[0] : '#ffffff';
}

// a short fall of shapes; it never blocks a tap. Inside the wish card's backdrop it falls behind the card.
function festShower(host = document.body) {
  const f = festNow();
  if (!f || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const l = LOOKS[f.key], box = document.createElement('div');
  document.querySelector('.shower')?.remove();
  box.className = 'shower';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({length:22}, (_, i) => `<i style="left:${(i * 4.4 + Math.random() * 4).toFixed(1)}%;--d:${(Math.random() * 2.4).toFixed(2)}s;--t:${(3.6 + Math.random() * 2.4).toFixed(2)}s;--z:${13 + Math.round(Math.random() * 13)}px">${shape(l.fall[i % l.fall.length], l.inks[i % l.inks.length])}</i>`).join('');
  host.prepend(box);
  setTimeout(() => box.remove(), 9000);
}

// the wish pops up once before the day and once on the day; it keeps out of the way of the welcome card and the wheel
function festSplash() {
  const f = festNow();
  if (!f || route() !== 'home' || $('#welcome') || $('#spinbox') || $('#sheet') || $('#festpop')) return false;
  const today = nowIST().date, stamp = f.key + f.day + (today >= f.day ? ' day' : '');
  if (!festPreview) {
    if (store.get('festseen', '') === stamp) return false;
    store.set('festseen', stamp);
  }
  const name = firstName(), w = document.createElement('div');
  w.id = 'festpop';
  w.innerHTML = `<div class="festcard" role="dialog" aria-label="${esc(f.name)}">${festArt(f)}<h2>${esc(festWish(f))}${name ? `<span>${esc(name)}</span>` : ''}</h2><p>${esc(f.line)}</p>
    ${f.sets.length ? `<a class="btn" href="#festive">${esc(f.name)} ki taiyari dekhein</a>` : ''}<button type="button" class="linkbtn" data-festshut>Band karein</button></div>`;
  document.body.appendChild(w);
  festShower(w);
  play('chime');
  return true;
}

document.addEventListener('click', e => {
  if (e.target.id === 'festpop' || e.target.closest('[data-festshut], #festpop a')) $('#festpop')?.remove();
  const el = e.target.closest('[data-preview],[data-previewoff]');
  if (!el) return;
  festPreview = el.dataset.preview || '';
  festFresh = Boolean(festPreview);
  if (route() === 'home') render(); else location.hash = 'home';
  window.scrollTo(0, 0);
});
