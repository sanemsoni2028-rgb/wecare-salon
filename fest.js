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
  balloon:'<path d="M12 1.5a7 7.500 0 017 7.500c0 4-3.8 7.500-7 7.500s-7-3.5-7-7.500a7 7.500 0 017-7.500z"/><path fill="none" stroke="#fff" d="M12 16.500c-2 2 2 3 0 6"/>',
  petal:'<path d="M12 22C6 19 2 13 3.500 7.500C4.500 4 8 2.500 10.500 4c.6.4 1.100 1 1.500 1.600c.4-.6.9-1.200 1.500-1.600C16 2.500 19.500 4 20.500 7.500C22 13 18 19 12 22z"/><path fill="none" stroke="#ffffff73" stroke-width="1.400" stroke-linecap="round" d="M7.500 8c-.8 3 .4 6.500 3 9"/>',
  streamer:'<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M4 3c10 2-4 7 6 9s-4 7 6 9"/>'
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
  holi:look(['#57148a', '#c2185b'], '#ffe08a', ['#ffca3a', '#8ac926', '#4cc9f0', '#ff595e', '#ff7ac6'], ['blob'], ['blob']),
  mother:look(['#5a2148', '#9c3d72'], '#ffd6e8', ['#ffb3cd', '#fde68a', '#ffffff'], ['flower', 'heart'], ['flower']),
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
function festNow(date = nowIST().date) {
  if (festPreview) return FESTS.find(f => f.key === festPreview) || null;
  return FEST_ON ? FESTS.find(f => date >= f.from && date <= f.till) || null : null;
}
// before the day the wish says it is early
const festWish = (f, date = nowIST().date) => !festPreview && date < f.day ? `Advance mein ${f.wish}` : f.wish;

/* ---------- the decorations, drawn like the hangings in a mall: pine and marigold garlands, glass baubles, fairy lights ---------- */
// glass and metal colours: light, body, shade
const TONES = {
  gold:['#fff6cf', '#d9a93a', '#6f470b'], champagne:['#fffaf0', '#dcc39a', '#7d6343'], red:['#ffc2b6', '#b3202e', '#4d0811'],
  emerald:['#c8f0d8', '#1f7a4f', '#05291a'], silver:['#ffffff', '#c6d0da', '#5f6b78'], rose:['#ffe4e0', '#d9818a', '#6e2b39'],
  saffron:['#ffe0b0', '#f5820d', '#8a3c00'], white:['#ffffff', '#eef0f2', '#9aa3ab'], green:['#c9f2b8', '#2e9b3d', '#0c4a17'],
  blue:['#cfe8ff', '#2b7bd0', '#0a2f63']
};
// which hangings each festival gets
const DECOR = {
  newyear:['pine', ['gold', 'champagne', 'gold', 'silver']], christmas:['pine', ['red', 'gold', 'red', 'champagne']],
  diwali:['toran'], dussehra:['toran'], ganesh:['toran'], navratri:['toran'], rakhi:['toran'], janmashtami:['toran'], basant:['toran'], teej:['toran'],
  karwa:['lantern'],
  valentine:['hearts', ['rose', 'red', 'rose', 'champagne']], women:['hearts', ['rose', 'champagne', 'rose', 'gold']], mother:['hearts', ['rose', 'gold', 'rose', 'champagne']],
  holi:['colour'], freedom:['drape'], republic:['drape'], sankranti:['kites']
};
let artNo = 0;
// h is the height of the picture in a 390-wide box; 'long' hangs everything lower, for the opening screen
function decor(key, {h = 46, long = false, seed = 7} = {}) {
  const [kind, tones = ['gold', 'champagne']] = DECOR[key] || DECOR.newyear, id = `d${++artNo}`;
  let n = seed;
  const rnd = (a = 0, b = 1) => a + (n = n * 16807 % 2147483647) / 2147483647 * (b - a);
  const used = new Set();
  const paint = t => { used.add(t); return `url(#${id}${t})`; };
  const f = v => v.toFixed(1);
  // the line the garland follows: three soft swags
  const rope = x => (long ? 14 : 3) + (long ? 16 : 6) * Math.sin(Math.PI * ((x % 130) / 130));
  let out = '';

  const thread = (x, y1, y2) => `<path d="M${f(x)} ${f(y1)}V${f(y2)}" stroke="#e6cd86" stroke-width=".8" opacity=".85"/>`;
  const bauble = (x, y, r, tone) => thread(x, rope(x), y - r) +
    `<rect x="${f(x - r * .3)}" y="${f(y - r * 1.3)}" width="${f(r * .6)}" height="${f(r * .42)}" rx="1" fill="${paint('gold')}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${paint(tone)}"/>` +
    `<path d="M${f(x - r * .72)} ${f(y + r * .05)}Q${f(x)} ${f(y + r * .42)} ${f(x + r * .72)} ${f(y + r * .05)}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="${f(r * .12)}"/>` +
    `<ellipse cx="${f(x - r * .36)}" cy="${f(y - r * .4)}" rx="${f(r * .26)}" ry="${f(r * .17)}" fill="#fff" opacity=".85" transform="rotate(-38 ${f(x - r * .36)} ${f(y - r * .4)})"/>`;
  const lights = (every, dy = 3) => {
    let l = '';
    for (let x = 9; x < 390; x += every) {
      const y = rope(x) + dy + rnd(-2.5, 2.5);
      l += `<g${rnd() > .5 ? ` class="tw${rnd() > .5 ? ' tw2' : ''}"` : ''}><circle cx="${f(x)}" cy="${f(y)}" r="5.5" fill="url(#${id}glow)"/><circle cx="${f(x)}" cy="${f(y)}" r="1.5" fill="#fff6d2"/></g>`;
    }
    return l;
  };
  const pine = () => {
    const needles = {'#12321f':'', '#1d4a30':'', '#2b6a44':'', '#48895d':''}, shades = Object.keys(needles);
    for (let x = -4; x <= 394; x += long ? 1.6 : 2.1) for (let k = 0; k < (long ? 5 : 4); k++) {
      const a = rnd(0, Math.PI * 2), len = rnd(5, long ? 17 : 10);
      needles[shades[k]] += `M${f(x + rnd(-2, 2))} ${f(rope(x) + rnd(-2, 2))}l${f(Math.cos(a) * len)} ${f(Math.abs(Math.sin(a)) * len * .75 - 1.5)}`;
    }
    return shades.map(c => `<path d="${needles[c]}" stroke="${c}" stroke-width="${long ? 1.3 : 1.1}" stroke-linecap="round"/>`).join('');
  };
  const marigold = (x, y, r, deep) => {
    const layers = deep ? ['#b8470a', '#e06a10', '#f7931e'] : ['#d98200', '#f5a80c', '#ffcb2e'];
    let m = '';
    layers.forEach((c, i) => {
      const ring = r * (1 - i * .27), petals = 11 - i * 2;
      for (let p = 0; p < petals; p++) {
        const a = p / petals * 6.2832 + i * .35;
        m += `<circle cx="${f(x + Math.cos(a) * ring * .66)}" cy="${f(y + Math.sin(a) * ring * .66)}" r="${f(ring * .38)}" fill="${c}" stroke="#8a3c0055" stroke-width=".5"/>`;
      }
    });
    return m + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .24)}" fill="${layers[0]}"/>`;
  };
  const leaf = (x, y, len, tilt) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)})"><path d="M0 0C${f(len * .3)} ${f(len * .25)} ${f(len * .26)} ${f(len * .72)} 0 ${f(len)}C${f(-len * .26)} ${f(len * .72)} ${f(-len * .3)} ${f(len * .25)} 0 0z" fill="${paint('green')}"/><path d="M0 2V${f(len * .86)}" stroke="#d9f2b0" stroke-opacity=".55" stroke-width=".7"/></g>`;
  const bell = (x, y, s) => `<path d="M${f(x - s)} ${f(y + s)}q0 ${f(-s * 2)} ${f(s)} ${f(-s * 2)}t${f(s)} ${f(s * 2)}z" fill="${paint('gold')}"/><circle cx="${f(x)}" cy="${f(y + s * 1.35)}" r="${f(s * .34)}" fill="${paint('gold')}"/>`;
  const heart = (x, y, s, tone) => `<path transform="translate(${f(x - 12 * s)} ${f(y - 11 * s)}) scale(${f(s)})" d="M12 21C5 16 2.500 12.500 2.500 8.500a4.800 4.800 0 014.800-4.800c2 0 3.700 1.100 4.700 2.800 1-1.700 2.700-2.800 4.700-2.800a4.800 4.800 0 014.800 4.800c0 4-2.500 7.500-9.500 12.500z" fill="${paint(tone)}"/><ellipse cx="${f(x - 4.5 * s)}" cy="${f(y - 4 * s)}" rx="${f(2.2 * s)}" ry="${f(1.3 * s)}" fill="#fff" opacity=".6" transform="rotate(-35 ${f(x - 4.5 * s)} ${f(y - 4 * s)})"/>`;
  const lamp = (x, y, s) => thread(x, rope(x), y) +
    `<circle cx="${f(x)}" cy="${f(y + s * 11)}" r="${f(s * 14)}" fill="url(#${id}glow)"/><g transform="translate(${f(x - s * 8)} ${f(y)}) scale(${f(s)})"><path d="M5 4h6l4 6-3 11H4L1 10z" fill="#ffd97a" opacity=".9"/><path d="M5 4h6l4 6-3 11H4L1 10zM1 10h14M8 4v17M5 4l-1 6 0 11M11 4l1 6 0 11" fill="none" stroke="${paint('gold')}" stroke-width="1.2"/><path d="M4 4q4-6 8 0zM5 21h6l1 3H4z" fill="${paint('gold')}"/></g>`;

  // where the big pieces hang: left, right and a few between, never in a straight line
  const spots = long ? [[24, .62], [58, .34], [96, .2], [294, .2], [332, .4], [366, .66]] : [[22, .66], [66, .46], [112, .56], [278, .56], [324, .44], [368, .68]];

  if (kind === 'pine') {
    spots.forEach(([x, deep], i) => { out += bauble(x, h * deep + rnd(-2, 4), long ? rnd(12, 18) : rnd(4.5, 7), tones[i % tones.length]); });
    out += pine() + lights(long ? 23 : 21);
    if (!long) for (const x of [170, 195, 220]) out += bauble(x, rope(x) + 9 + rnd(0, 4), 3.6, tones[x % tones.length]);
  } else if (kind === 'toran') {
    const yellow = key === 'basant';
    for (let x = 2; x < 392; x += 26) out += leaf(x + 13, rope(x + 13) + 2, rnd(long ? 26 : 15, long ? 34 : 19), rnd(-12, 12));
    spots.forEach(([x, deep], i) => {
      const end = h * deep + rnd(0, 6), r = long ? 8 : 4.6;
      out += thread(x, rope(x), end);
      for (let y = rope(x) + r * 2; y < end; y += r * 1.75) out += marigold(x, y, r * .9, !yellow && i % 2 === 0);
      out += bell(x, end + 1, long ? 5 : 3);
    });
    for (let x = 0; x <= 394; x += long ? 17 : 13) out += marigold(x, rope(x), long ? 10 : 6.8, !yellow && x % 2 === 0);
    if (key === 'janmashtami') for (const x of [130, 195, 260]) out += `<g transform="translate(${x - 11} ${f(rope(x) + 4)}) scale(${long ? 1.5 : .95})">${SHAPES.feather}</g>`;
  } else if (kind === 'lantern') {
    spots.forEach(([x, deep], i) => {
      if (i % 3 === 1) out += thread(x, rope(x), h * deep) + `<path transform="translate(${f(x - (long ? 17 : 9))} ${f(h * deep - 3)}) scale(${long ? 1.5 : .8})" d="M15 2.500a10 10 0 106.500 14.500A8.200 8.200 0 0115 2.500z" fill="${paint('gold')}"/>`;
      else out += lamp(x, h * deep * (long ? .8 : .55), long ? rnd(1.5, 1.9) : .85);
    });
    out += `<path d="M0 ${f(rope(0))}${Array.from({length:40}, (_, i) => `L${i * 10} ${f(rope(i * 10))}`).join('')}L390 ${f(rope(390))}" fill="none" stroke="#c9a54f" stroke-width="1"/>` + lights(17, 1);
  } else if (kind === 'hearts') {
    spots.forEach(([x, deep], i) => { const y = h * deep + rnd(-2, 6); out += thread(x, rope(x), y) + heart(x, y, long ? rnd(.95, 1.5) : rnd(.42, .62), tones[i % tones.length]); });
    out += `<path d="M0 2Q65 ${long ? 30 : 17} 130 2T260 2T390 2" fill="none" stroke="${paint('rose')}" stroke-width="${long ? 7 : 4.5}" stroke-linecap="round"/><path d="M0 2Q65 ${long ? 22 : 12} 130 2T260 2T390 2" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`;
    out += lights(long ? 31 : 29, 6);
  } else if (kind === 'colour') {
    const inks = ['#ff2e88', '#ffc61a', '#1aa7ec', '#38b000', '#8e2de2', '#ff6b1a'];
    inks.forEach((c, i) => { out += `<radialGradient id="${id}c${i}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".55" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`; });
    for (let i = 0; i < 16; i++) out += `<ellipse cx="${f(i * 26 + rnd(-12, 12))}" cy="${f(rnd(-4, h * .16))}" rx="${f(rnd(26, long ? 66 : 38))}" ry="${f(rnd(h * .24, h * .5))}" fill="url(#${id}c${i % 6})"/>`;
    for (let i = 0; i < (long ? 110 : 60); i++) out += `<circle cx="${f(rnd(0, 390))}" cy="${f(rnd(0, h) * rnd(.2, 1))}" r="${f(rnd(.5, long ? 2.6 : 1.7))}" fill="${inks[i % 6]}"/>`;
  } else if (kind === 'drape') {
    const fold = (y, a, b) => `<path d="M-5 ${y}Q92 ${y + h * .34} 195 ${y + h * .06}T395 ${y}" fill="none" stroke="${a}" stroke-width="${f(h * .17)}" stroke-linecap="round"/><path d="M-5 ${f(y - h * .045)}Q92 ${f(y + h * .29)} 195 ${f(y + h * .015)}T395 ${f(y - h * .045)}" fill="none" stroke="${b}" stroke-width="1.6" stroke-opacity=".7"/>`;
    out += fold(h * .07, '#f5820d', '#ffd3a3') + fold(h * .22, '#f4f5f6', '#ffffff') + fold(h * .37, '#1f8a3a', '#9fe0ad');
    spots.forEach(([x, deep], i) => { out += bauble(x, h * deep + 8, long ? 10 : 4.5, ['saffron', 'white', 'green'][i % 3]); });
  } else {
    spots.forEach(([x, deep], i) => {
      const y = h * deep, s = long ? rnd(1.5, 2.1) : .75, tone = ['saffron', 'blue', 'green', 'red', 'gold'][i % 5];
      out += thread(x, rope(x), y - 9 * s) + `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rnd(-16, 16))}) scale(${f(s)})"><path d="M0-12L10 0 0 13-10 0z" fill="${paint(tone)}"/><path d="M0-12V13M-10 0Q0-6 10 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".9"/></g>`;
    });
    out += lights(19);
  }

  const defs = [...used].map(t => `<radialGradient id="${id}${t}" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="${TONES[t][0]}"/><stop offset=".42" stop-color="${TONES[t][1]}"/><stop offset="1" stop-color="${TONES[t][2]}"/></radialGradient>`).join('') +
    `<radialGradient id="${id}glow"><stop offset="0" stop-color="#fff0b0" stop-opacity=".85"/><stop offset=".45" stop-color="#ffd86b" stop-opacity=".28"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>`;
  return `<svg class="garland" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>${defs}</defs>${out}</svg>`;
}
// on top of Home
function festStrip() {
  const f = festNow();
  if (!f) return '';
  return `<a class="feststrip" href="#calendar">${decor(f.key, {h:34})}<b>${esc(festWish(f))}</b></a>` +
    (festPreview ? `<button type="button" class="previewoff" data-previewoff>Yeh preview hai · band karein</button>` : '');
}
// the hangings and the display, for the top of the festival page
const festArt = f => `<div class="festart">${decor(f.key, {h:92, long:true, seed:11})}${festScene(f.key)}</div>`;
// on Home: the festival's display window, like the one at a mall's entrance
function festShowcase() {
  const f = festNow();
  if (!f) return '';
  const l = LOOKS[f.key];
  return `<section><a class="showcase" href="${f.sets.length ? '#festive' : '#calendar'}" style="--l1:${l.bg[1]};--l2:${l.bg[0]}">${curtain(13)}${festScene(f.key)}` +
    `<span><small>We Care Salon</small><b>${esc(festWish(f))}</b>${f.sets.length ? '<em>Taiyari ke liye time book karein ›</em>' : ''}</span></a></section>`;
}

// the colours of the whole app follow the festival
function festDress() {
  const f = festNow(), l = f && LOOKS[f.key];
  document.body.toggleAttribute('data-fest', Boolean(f));
  for (const [name, value] of [['--f1', l?.bg[0]], ['--f2', l?.bg[1]], ['--fa', l?.acc]]) if (value) document.body.style.setProperty(name, value); else document.body.style.removeProperty(name);
  document.querySelector('meta[name="theme-color"]').content = l ? l.bg[0] : '#ffffff';
}

// what drifts down: fine gold dust and sparkles, snow, petals or soft colour; never a big cartoon shape
const DRIFT = {
  holi:['puff', ['#ff2e88', '#ffc61a', '#1aa7ec', '#38b000', '#8e2de2']], christmas:['snow', ['#ffffff', '#dbeeff']],
  valentine:['petal', ['#e0435b', '#f48fb1', '#b0123f']], women:['petal', ['#f48fb1', '#fbcfe8']], mother:['petal', ['#f48fb1', '#fbcfe8']],
  basant:['petal', ['#ffcb2e', '#ffe58a']], diwali:['dust', ['#ffd166', '#ffa41b']], republic:['dust', ['#ff9933', '#ffffff', '#3cc04a']], freedom:['dust', ['#ff9933', '#ffffff', '#3cc04a']]
};
// a short fall; it never blocks a tap
function festShower(host = document.body, many = 46) {
  const f = festNow();
  if (!f || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [kind, inks] = DRIFT[f.key] || ['dust', ['#f7dc8e', '#e2b64e', '#fff3c9']], box = document.createElement('div');
  document.querySelector('.shower')?.remove();
  box.className = 'shower';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({length:many}, (_, i) => {
    const size = kind === 'petal' ? 9 + Math.random() * 7 : kind === 'puff' ? 6 + Math.random() * 10 : 2.5 + Math.random() * (i % 7 ? 3.5 : 9);
    return `<i class="${kind}${kind === 'dust' && !(i % 7) ? ' star' : ''}" style="left:${(Math.random() * 99).toFixed(1)}%;--c:${inks[i % inks.length]};--z:${size.toFixed(1)}px;--d:${(Math.random() * 2.6).toFixed(2)}s;--t:${(4.5 + Math.random() * 3.5).toFixed(2)}s;--x:${Math.round(Math.random() * 70 - 35)}px"></i>`;
  }).join('');
  host.prepend(box);
  setTimeout(() => box.remove(), 11000);
}

// a link like #preview-holi opens the app in that festival's look
function tryPreview() {
  const [, key] = location.hash.match(/^#preview-(\w+)$/) || [];
  if (!LOOKS[key]) return false;
  festPreview = key;
  history.replaceState(null, '', '#home');
  return true;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-preview],[data-previewoff]');
  if (!el) return;
  festPreview = el.dataset.preview || '';
  if (route() === 'home') render(); else location.hash = 'home';
  window.scrollTo(0, 0);
  if (festPreview) openSplash(() => festShower(), true);   // a look being tried out opens the same way the real one will
});
