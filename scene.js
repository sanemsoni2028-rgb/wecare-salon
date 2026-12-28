'use strict';
/* The big displays of a festival, the way a mall sets them up: a lit tree with gifts, foil balloon numbers, brass lamps
   around a rangoli, a curtain of fairy lights and fireworks. Everything is drawn here; no pictures are loaded. */

const SCENE_OF = {
  newyear:'party', christmas:'xmas', valentine:'love', women:'love', mother:'love', holi:'holi', freedom:'flag', republic:'flag', sankranti:'kites', karwa:'moon'
};   // every other festival gets the lamps and the rangoli

function festScene(key, {h = 230} = {}) {
  const kind = SCENE_OF[key] || 'lamps', id = `s${++artNo}`, used = new Set(), f = v => v.toFixed(1);
  let n = 17;
  const rnd = (a = 0, b = 1) => a + (n = n * 16807 % 2147483647) / 2147483647 * (b - a);
  const paint = t => { used.add(t); return `url(#${id}${t})`; };
  const glow = (x, y, r, cls = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id}glow)"${cls ? ` class="${cls}"` : ''}/>`;
  const shadow = (x, y, w) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * .16)}" fill="#000" opacity=".28"/>`;
  const shine = (x, y, rx, ry) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" opacity=".75" transform="rotate(-35 ${f(x)} ${f(y)})"/>`;

  const balloon = (x, y, r, tone, tx, ty) => `<g class="float" style="animation-delay:${f(-rnd(0, 4))}s"><path d="M${f(x)} ${f(y + r * 1.2)}Q${f((x + tx) / 2 + rnd(-14, 14))} ${f((y + ty) / 2)} ${f(tx)} ${f(ty)}" fill="none" stroke="#e8d08a" stroke-width=".8" opacity=".8"/>` +
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 1.18)}" fill="${paint(tone)}"/><path d="M${f(x - 3)} ${f(y + r * 1.27)}l3-5 3 5z" fill="${paint(tone)}"/>${shine(x - r * .38, y - r * .48, r * .22, r * .36)}</g>`;
  const heartBalloon = (x, y, s, tone, tx, ty) => `<g class="float" style="animation-delay:${f(-rnd(0, 4))}s"><path d="M${f(x)} ${f(y + s * 10)}Q${f((x + tx) / 2 + rnd(-14, 14))} ${f((y + ty) / 2)} ${f(tx)} ${f(ty)}" fill="none" stroke="#f3d9a6" stroke-width=".8" opacity=".8"/>` +
    `<path transform="translate(${f(x - 12 * s)} ${f(y - 11 * s)}) scale(${f(s)})" d="M12 21C5 16 2.500 12.500 2.500 8.500a4.800 4.800 0 014.800-4.800c2 0 3.700 1.100 4.700 2.800 1-1.700 2.700-2.800 4.700-2.800a4.800 4.800 0 014.800 4.800c0 4-2.500 7.500-9.500 12.500z" fill="${paint(tone)}"/>${shine(x - s * 4.6, y - s * 4.2, s * 1.4, s * 2.4)}</g>`;

  const gift = (x, base, w, hh, tone, ribbon) => shadow(x + w / 2, base, w * .72) +
    `<rect x="${f(x)}" y="${f(base - hh)}" width="${f(w)}" height="${f(hh)}" rx="2" fill="${paint(tone)}"/>` +
    `<rect x="${f(x - 3)}" y="${f(base - hh - 7)}" width="${f(w + 6)}" height="10" rx="2" fill="${paint(tone)}"/><rect x="${f(x)}" y="${f(base - hh + 3)}" width="${f(w)}" height="3" fill="#000" opacity=".22"/>` +
    `<rect x="${f(x + w * .42)}" y="${f(base - hh - 7)}" width="${f(w * .16)}" height="${f(hh + 7)}" fill="${paint(ribbon)}"/>` +
    `<path d="M${f(x + w / 2)} ${f(base - hh - 7)}c-6-14-22-14-17-4 3 6 11 5 17 4zm0 0c6-14 22-14 17-4-3 6-11 5-17 4z" fill="${paint(ribbon)}" stroke="#00000030" stroke-width=".6"/><circle cx="${f(x + w / 2)}" cy="${f(base - hh - 8)}" r="3.2" fill="${paint(ribbon)}"/>`;

  const star = (x, y, r) => glow(x, y, r * 3.4, 'tw') + `<path d="${Array.from({length:10}, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .44 : r; return `${i ? 'L' : 'M'}${f(x + Math.cos(a) * q)} ${f(y + Math.sin(a) * q)}`; }).join('')}z" fill="${paint('gold')}" stroke="#fff3c4" stroke-width=".7"/>`;

  // a tree built up in tiers: a dark body, hundreds of needles, strings of light and glass baubles
  const tree = (cx, base, ht, wd, tones) => {
    const top = base - ht, needles = ['', '', '', ''], shades = ['#0f3a24', '#1c5434', '#2f7a4b', '#5aa06c'];
    let body = shadow(cx, base, wd * .62) + `<rect x="${f(cx - wd * .07)}" y="${f(base - ht * .12)}" width="${f(wd * .14)}" height="${f(ht * .12)}" fill="#4a2c18"/>`, lights = '', balls = '';
    const tiers = 5;
    for (let t = tiers - 1; t >= 0; t--) {
      const y0 = top + ht * .15 * t, y1 = top + ht * (.3 + .145 * t), half = wd * (.17 + .0825 * t);
      body += `<path d="M${f(cx)} ${f(y0)}L${f(cx + half)} ${f(y1)}Q${f(cx)} ${f(y1 + ht * .05)} ${f(cx - half)} ${f(y1)}z" fill="#123d27"/>`;
      for (let i = 0; i < half * 5; i++) {
        const k = Math.sqrt(rnd()), y = y0 + (y1 - y0) * k, x = cx + rnd(-1, 1) * half * k, len = rnd(3, ht * .05);
        needles[i % 4] += `M${f(x)} ${f(y)}l${f((x < cx ? -1 : 1) * len * rnd(.3, 1))} ${f(len * rnd(.25, .8))}`;
      }
      body += needles.map((d, i) => d ? `<path d="${d}" stroke="${shades[i]}" stroke-width="1.3" stroke-linecap="round"/>` : '').join('');
      needles.fill('');
      for (let i = 0; i <= 8; i++) {
        const k = i / 8 * 2 - 1, x = cx + k * half * .84, y = y1 - ht * .075 + (1 - k * k) * ht * .06;
        lights += glow(x, y, ht * .03, i % 2 ? 'tw' : 'tw tw2') + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(ht * .007)}" fill="#fff6d2"/>`;
      }
      const count = 2 + (t > 1) + (t > 3);
      for (let i = 0; i < count; i++) {
        const x = cx + ((i + .5) / count * 2 - 1) * half * .72 + rnd(-4, 4), y = y1 - ht * rnd(.012, .045), r = ht * .027;
        balls += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${paint(tones[(i + t) % tones.length])}"/>${shine(x - r * .35, y - r * .4, r * .2, r * .3)}`;
      }
    }
    return body + lights + balls + star(cx, top, ht * .06);
  };

  const flame = (x, y, s) => glow(x, y - 9 * s, 24 * s, 'tw') + `<g class="flame" style="animation-delay:${f(-rnd())}s"><path d="M${f(x)} ${f(y - 22 * s)}c${f(8 * s)} ${f(9 * s)} ${f(8 * s)} ${f(20 * s)} 0 ${f(22 * s)}c${f(-8 * s)} ${f(-2 * s)} ${f(-8 * s)} ${f(-13 * s)} 0 ${f(-22 * s)}z" fill="#ffb21e"/>` +
    `<path d="M${f(x)} ${f(y - 13 * s)}c${f(4 * s)} ${f(5 * s)} ${f(4 * s)} ${f(12 * s)} 0 ${f(13 * s)}c${f(-4 * s)} ${f(-1 * s)} ${f(-4 * s)} ${f(-8 * s)} 0 ${f(-13 * s)}z" fill="#fff5c2"/></g>`;
  const diya = (x, y, s) => shadow(x, y + 13 * s, 20 * s) + flame(x, y + s, s) +
    `<path d="M${f(x - 19 * s)} ${f(y)}Q${f(x)} ${f(y + 7 * s)} ${f(x + 19 * s)} ${f(y)}C${f(x + 16 * s)} ${f(y + 17 * s)} ${f(x - 16 * s)} ${f(y + 17 * s)} ${f(x - 19 * s)} ${f(y)}z" fill="${paint('gold')}"/>` +
    `<path d="M${f(x - 19 * s)} ${f(y)}Q${f(x)} ${f(y + 7 * s)} ${f(x + 19 * s)} ${f(y)}" fill="none" stroke="#fff0b8" stroke-width="${f(1.4 * s)}"/>` +
    Array.from({length:5}, (_, i) => `<circle cx="${f(x + (i - 2) * 6 * s)}" cy="${f(y + (8.4 - Math.abs(i - 2) * .9) * s)}" r="${f(1.3 * s)}" fill="#fff0b8" opacity=".8"/>`).join('');
  // the tall brass lamp that stands at either side of a doorway
  const samai = (x, base, ht) => shadow(x, base, 24) +
    `<path d="M${f(x - 20)} ${base}q20 -13 40 0z" fill="${paint('gold')}"/><rect x="${f(x - 3)}" y="${f(base - ht)}" width="6" height="${f(ht - 4)}" rx="3" fill="${paint('gold')}"/>` +
    [.3, .62].map(k => `<ellipse cx="${f(x)}" cy="${f(base - ht * k)}" rx="8" ry="5" fill="${paint('gold')}"/>`).join('') +
    `<path d="M${f(x - 21)} ${f(base - ht)}Q${f(x)} ${f(base - ht + 19)} ${f(x + 21)} ${f(base - ht)}z" fill="${paint('gold')}"/><path d="M${f(x - 21)} ${f(base - ht)}h42" stroke="#fff0b8" stroke-width="1.6"/>` +
    [-15, 0, 15].map(d => flame(x + d, base - ht - 1, d ? .7 : .95)).join('');

  const rangoli = (cx, cy, r) => {
    const ring = (count, len, wide, fill, at, turn = 0) => Array.from({length:count}, (_, i) => `<path transform="rotate(${f(i * 360 / count + turn)})" d="M0 ${f(-at)}Q${f(wide)} ${f(-at - len / 2)} 0 ${f(-at - len)}Q${f(-wide)} ${f(-at - len / 2)} 0 ${f(-at)}z" fill="${fill}" stroke="#fff4cf" stroke-width="1"/>`).join('');
    const dots = (count, at, size, fill) => Array.from({length:count}, (_, i) => { const a = i / count * 6.2832; return `<circle cx="${f(Math.cos(a) * at)}" cy="${f(Math.sin(a) * at)}" r="${size}" fill="${fill}"/>`; }).join('');
    return `<g transform="translate(${cx} ${cy}) scale(1 .34)"><circle r="${r * 1.06}" fill="url(#${id}glow)"/><g class="spin">${dots(36, r, 3.2, '#ffd166')}${ring(16, r * .36, r * .13, '#d81b60', r * .56)}${ring(16, r * .25, r * .09, '#ff9f1c', r * .6, 11.25)}` +
      `<circle r="${r * .58}" fill="#4a0f5c" stroke="#ffd166" stroke-width="2.5"/>${ring(8, r * .5, r * .2, '#12a594', r * .06)}${ring(8, r * .34, r * .11, '#ffcb2e', r * .08, 22.5)}${dots(16, r * .5, 2.4, '#fff')}<circle r="${r * .13}" fill="#e63946" stroke="#fff4cf" stroke-width="2"/></g></g>`;
  };

  // a brass bowl heaped with colour
  const bowl = (x, y, w, color) => {
    let grains = '';
    for (let i = 0; i < 40; i++) { const a = rnd(0, Math.PI), d = Math.sqrt(rnd()); grains += `<circle cx="${f(x + Math.cos(a) * w * .8 * d)}" cy="${f(y - Math.sin(a) * w * .62 * d)}" r="${f(rnd(.6, 1.6))}" fill="${i % 3 ? '#fff' : '#000'}" opacity=".3"/>`; }
    return shadow(x, y + w * .55, w) + `<path d="M${f(x - w * .86)} ${f(y)}C${f(x - w * .5)} ${f(y - w * .2)} ${f(x - w * .26)} ${f(y - w * .86)} ${f(x)} ${f(y - w * .86)}S${f(x + w * .5)} ${f(y - w * .2)} ${f(x + w * .86)} ${f(y)}z" fill="${color}"/>${grains}` +
      `<path d="M${f(x - w)} ${f(y - 2)}h${f(w * 2)}C${f(x + w * .8)} ${f(y + w * .75)} ${f(x - w * .8)} ${f(y + w * .75)} ${f(x - w)} ${f(y - 2)}z" fill="${paint('gold')}"/><path d="M${f(x - w)} ${f(y - 2)}h${f(w * 2)}" stroke="#fff0b8" stroke-width="2"/>`;
  };
  const splash = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity=".16"/>` +
    Array.from({length:34}, () => { const a = rnd(0, 6.28), d = rnd(r * .2, r * 1.15); return `<circle cx="${f(x + Math.cos(a) * d)}" cy="${f(y + Math.sin(a) * d * .8)}" r="${f(rnd(1, r * .13))}" fill="${color}" opacity="${f(rnd(.45, .95))}"/>`; }).join('');
  const kite = (x, y, s, tone, turn, tx, ty) => `<g class="float" style="animation-delay:${f(-rnd(0, 4))}s"><path d="M${f(x)} ${f(y + 13 * s)}Q${f((x + tx) / 2 + 18)} ${f((y + ty) / 2)} ${tx} ${ty}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/><g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M0-14L12 0 0 15-12 0z" fill="${paint(tone)}"/><path d="M0-14V15M-12 0Q0-9 12 0" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".8"/><path d="M0 15l-4 6h8z" fill="${paint(tone)}"/></g></g>`;

  const base = h - 14;
  let out = `<ellipse cx="195" cy="${base}" rx="190" ry="24" fill="url(#${id}glow)" opacity=".7"/>`;
  if (kind === 'party') {
    [[34, 66, 24, 'gold', 62], [72, 34, 20, 'champagne', 70], [88, 92, 17, 'silver', 74], [356, 66, 24, 'gold', 328], [318, 34, 20, 'silver', 320], [302, 92, 17, 'champagne', 316]].forEach(([x, y, r, t, tx]) => { out += balloon(x, y, r, t, tx, base - 40); });
    out += gift(30, base, 52, 46, 'emerald', 'gold') + gift(78, base, 34, 28, 'champagne', 'red') + gift(308, base, 52, 46, 'emerald', 'gold') + gift(278, base, 34, 30, 'champagne', 'red') +
      tree(195, base, h * .76, 108, ['gold', 'champagne', 'silver']) + gift(140, base + 6, 36, 30, 'red', 'gold') + gift(216, base + 6, 42, 26, 'gold', 'white');
  } else if (kind === 'xmas') {
    out += tree(56, base - 6, h * .6, 84, ['gold', 'red']) + tree(334, base - 6, h * .6, 84, ['red', 'gold']) + tree(195, base, h * .9, 150, ['red', 'gold', 'champagne']) +
      gift(102, base + 4, 44, 36, 'red', 'gold') + gift(140, base + 7, 28, 24, 'emerald', 'red') + gift(246, base + 4, 46, 40, 'gold', 'red') + gift(222, base + 8, 30, 22, 'white', 'red') +
      `<path d="M0 ${base + 4}Q70 ${base - 8} 130 ${base + 6}T260 ${base + 4}T390 ${base + 2}V${h}H0z" fill="#fff" opacity=".9"/>`;
  } else if (kind === 'love') {
    [[44, 70, 2.3, 'red', 66], [82, 30, 1.9, 'rose', 74], [96, 104, 1.5, 'champagne', 82], [346, 70, 2.3, 'red', 324], [308, 30, 1.9, 'rose', 316], [294, 104, 1.5, 'gold', 308]].forEach(([x, y, s, t, tx]) => { out += heartBalloon(x, y, s, t, tx, base - 34); });
    // a box of roses between two presents
    out += gift(46, base, 48, 40, 'rose', 'gold') + gift(296, base, 48, 40, 'rose', 'gold');
    const rose = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${paint('red')}"/>` + [[.68, .2], [.42, 2.3], [.2, 4.1]].map(([k, a]) => `<path d="M${f(x + Math.cos(a) * r * k)} ${f(y + Math.sin(a) * r * k)}A${f(r * k)} ${f(r * k)} 0 1 1 ${f(x + Math.cos(a + 4.6) * r * k)} ${f(y + Math.sin(a + 4.6) * r * k)}" fill="none" stroke="#ff9aa8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`).join('');
    for (let i = 0; i < 16; i++) out += `<path d="M195 ${base - 44}Q${f(195 + rnd(-80, 80))} ${f(base - rnd(70, 110))} ${f(195 + rnd(-74, 74))} ${f(base - rnd(52, 92))}" fill="none" stroke="#2f7a4b" stroke-width="3" stroke-linecap="round"/>`;
    [[195, 104, 20], [163, 90, 17], [228, 91, 17], [142, 62, 15], [249, 62, 15], [180, 68, 18], [214, 68, 18], [197, 130, 14], [160, 58, 14], [232, 57, 14]].forEach(([x, up, r]) => { out += rose(x, base - up, r); });
    out += shadow(195, base, 58) + `<path d="M150 ${base - 52}h90l-12 52h-66z" fill="${paint('champagne')}"/><rect x="146" y="${base - 58}" width="98" height="11" rx="3" fill="${paint('gold')}"/><rect x="190" y="${base - 47}" width="10" height="47" fill="${paint('gold')}"/>`;
  } else if (kind === 'holi') {
    out += splash(70, 76, 52, '#ff2e88') + splash(322, 70, 54, '#1aa7ec') + splash(196, 52, 46, '#8e2de2') + splash(132, 108, 30, '#38b000') + splash(266, 112, 30, '#ff6b1a') +
      bowl(70, base - 40, 38, '#ff2e88') + bowl(320, base - 40, 38, '#1aa7ec') + bowl(140, base - 30, 36, '#ffc61a') + bowl(252, base - 30, 36, '#38b000') + bowl(196, base - 18, 42, '#8e2de2');
  } else if (kind === 'flag') {
    [[40, 72, 24, 'saffron', 66], [78, 36, 21, 'white', 72], [96, 98, 18, 'green', 80], [350, 72, 24, 'green', 324], [312, 36, 21, 'white', 318], [294, 98, 18, 'saffron', 310]].forEach(([x, y, r, t, tx]) => { out += balloon(x, y, r, t, tx, base - 6); });
    out += ['#f5820d', '#f4f5f6', '#1f8a3a'].map((c, i) => `<path d="M96 ${base - 78 + i * 20}q49 -26 99 0t99 0" fill="none" stroke="${c}" stroke-width="20"/>`).join('') +
      `<g transform="translate(195 ${base - 58})" stroke="#1a3a8f" fill="none" stroke-width="1.4"><circle r="9"/>${Array.from({length:12}, (_, i) => `<path transform="rotate(${i * 15})" d="M-9 0H9"/>`).join('')}</g>`;
  } else if (kind === 'kites') {
    [[62, 62, 2.2, 'saffron', -18], [130, 112, 1.6, 'blue', 12], [196, 56, 2.6, 'red', 6], [268, 116, 1.6, 'green', -10], [330, 58, 2.1, 'gold', 20], [96, 158, 1.1, 'green', 14], [300, 160, 1.1, 'saffron', -16]]
      .forEach(([x, y, s, t, turn]) => { out += kite(x, y, s, t, turn, 195, base); });
  } else {
    if (kind === 'moon') out += glow(195, 70, 78, 'tw') + `<path transform="translate(150 18) scale(4.4)" d="M15 2.500a10 10 0 106.500 14.500A8.200 8.200 0 0115 2.500z" fill="${paint('champagne')}"/>`;
    out += rangoli(195, base - 34, 112) + samai(34, base - 4, h * .5) + samai(356, base - 4, h * .5) +
      diya(84, base - 26, .9) + diya(306, base - 26, .9) + diya(128, base - 8, 1.15) + diya(262, base - 8, 1.15) + diya(195, base - 2, 1.4);
  }

  const defs = [...used].map(t => `<radialGradient id="${id}${t}" cx=".34" cy=".3" r=".9"><stop offset="0" stop-color="${TONES[t][0]}"/><stop offset=".45" stop-color="${TONES[t][1]}"/><stop offset="1" stop-color="${TONES[t][2]}"/></radialGradient>`).join('') +
    `<radialGradient id="${id}glow"><stop offset="0" stop-color="#fff0b0" stop-opacity=".8"/><stop offset=".42" stop-color="#ffd86b" stop-opacity=".25"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>`;
  return `<svg class="fscene" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${defs}</defs>${out}</svg>`;
}

/* ---------- foil balloon numbers, like the ones every mall puts up for the New Year ---------- */
const DIGITS = {
  0:'M30 13C17 13 13 28 13 45S17 77 30 77 47 62 47 45 43 13 30 13Z',
  2:'M14 29C15 18 22 13 31 13C42 13 48 20 48 29C48 39 40 46 30 56L14 76H49',
  7:'M13 14H48C38 33 31 54 27 77',
  8:'M30 13C20 13 15 19 15 28S21 43 30 43 45 37 45 28 40 13 30 13ZM30 43C19 43 13 51 13 60S20 77 30 77 47 69 47 60 41 43 30 43Z'
};
function foilNumber(text) {
  if (![...text].every(c => DIGITS[c])) return `<p class="lux-year">${esc(text)}</p>`;
  const id = `f${++artNo}`;
  const one = (c, i) => `<g transform="translate(${i * 66} ${i % 2 ? 7 : 1})"><g class="float" style="animation-delay:${-i * .7}s" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M30 86q${i % 2 ? -9 : 9} 12 0 26" stroke="#e8d08a" stroke-width=".9"/>
    <path d="${DIGITS[c]}" stroke="#6b4408" stroke-width="23"/><path d="${DIGITS[c]}" stroke="url(#${id}a)" stroke-width="21"/><path d="${DIGITS[c]}" stroke="url(#${id}b)" stroke-width="12"/>
    <path d="${DIGITS[c]}" transform="translate(-3.500 -3.500)" stroke="#fffbe6" stroke-width="3" opacity=".85" stroke-dasharray="17 26 7 48"/></g></g>`;
  return `<svg class="foil" viewBox="-4 -4 ${text.length * 66 + 2} 122" role="img" aria-label="${esc(text)}"><defs>
    <linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="34" y2="90"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".38" stop-color="#d8a32f"/><stop offset=".58" stop-color="#9a6a12"/><stop offset=".8" stop-color="#e9bd50"/><stop offset="1" stop-color="#8a5c0c"/></linearGradient>
    <linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="50" y2="90"><stop offset="0" stop-color="#fff8d2"/><stop offset=".4" stop-color="#f6d374"/><stop offset=".62" stop-color="#c8931f"/><stop offset=".85" stop-color="#ffe59a"/><stop offset="1" stop-color="#c08a1c"/></linearGradient>
    </defs>${[...text].map(one).join('')}</svg>`;
}

// strings of fairy lights let down from the top: long at the sides and short in the middle, like an arch
function curtain(count = 17) {
  return `<div class="curtain" aria-hidden="true">${Array.from({length:count}, (_, i) => {
    const side = Math.abs(i / (count - 1) * 2 - 1);
    return `<i style="left:${(i / (count - 1) * 100).toFixed(1)}%;height:${(7 + side ** 3 * 56 + (i % 3) * 3).toFixed(1)}%;animation-delay:${-(i * 7 % 11) / 5}s"></i>`;
  }).join('')}</div>`;
}

// real bursts of light behind the words; they stop as soon as the screen they are on has gone
const BURSTS = {newyear:['#ffe9a8', '#ffc94d', '#ffffff', '#ff9ecb', '#9fe3ff'], diwali:['#ffd166', '#ff7b00', '#ff4f8b', '#7df9c1', '#fff3c4'], dussehra:['#ffd166', '#ff7b00', '#fff3c4'],
  freedom:['#ff9933', '#ffffff', '#3cc04a'], republic:['#ff9933', '#ffffff', '#3cc04a']};
function fireworks(host, key) {
  const inks = BURSTS[key];
  if (!inks || !host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas'), ratio = Math.min(devicePixelRatio || 1, 2), w = host.clientWidth, h = host.clientHeight;
  canvas.className = 'fworks';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(ratio, ratio);
  host.prepend(canvas);
  const spots = [[.2, .25], [.8, .19], [.52, .11], [.14, .46], [.86, .43]];
  let bits = [], last = -1e4, count = 0;
  const burst = () => {
    const [px, py] = spots[count % spots.length], color = inks[count % inks.length], cx = w * px + between(-18, 18), cy = h * py + between(-18, 18);
    count++;
    for (let i = 0; i < 70; i++) {
      const a = i / 70 * 6.2832, v = (i % 2 ? 1.3 : 2.3) + Math.random() * .6;
      bits.push({x:cx, y:cy, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:1, color});
    }
  };
  const frame = t => {
    if (!canvas.isConnected) return;
    if (t - last > 640) { burst(); last = t; }
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,.2)';
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    bits = bits.filter(p => p.life > 0);
    for (const p of bits) {
      p.x += p.vx; p.y += p.vy; p.vx *= .972; p.vy = p.vy * .972 + .026; p.life -= .015;
      g.globalAlpha = Math.max(p.life, 0);
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, 1.6, 0, 6.2832);
      g.fill();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
