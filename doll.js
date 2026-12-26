'use strict';
/* Pari, the We Care doll: our own drawing, made in code, so she is light and works offline.
   doll('namaste' | 'wave' | 'happy' | 'sorry') gives her picture; the little moves are in styles.css. */
const doll = (() => {
  const skin = '#ffd8bd', line = '#e9b796', hair = '#4a2a20', hairHi = '#6b4032', sage = '#6f9069', sageHi = '#86a880', gold = '#e8b84b', rose = '#e2718c';
  const flower = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="${r * .55}" ry="${r}" fill="#fff" stroke="#f0d9c4" stroke-width=".6" transform="rotate(${a}) translate(0 ${-r * .8})"/>`).join('')}<circle r="${r * .55}" fill="${gold}"/></g>`;
  const spark = (x, y, s, d) => `<path class="d-spark" style="animation-delay:${d}s" d="M${x} ${y - s}Q${x + s * .2} ${y - s * .2} ${x + s} ${y}Q${x + s * .2} ${y + s * .2} ${x} ${y + s}Q${x - s * .2} ${y + s * .2} ${x - s} ${y}Q${x - s * .2} ${y - s * .2} ${x} ${y - s}Z" fill="${gold}"/>`;
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${skin}" stroke="${line}" stroke-width="1.2"/>`;
  const arm = d => `<path d="${d}" fill="none" stroke="${line}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${skin}" stroke-width="10.6" stroke-linecap="round"/>`;
  const bangle = (x, y, a) => `<path d="M${x - 6} ${y}h12" stroke="${gold}" stroke-width="3.4" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`;

  const arms = {
    // folded hands: the most polite way to ask
    namaste: arm('M72 164Q70 188 94 186') + arm('M128 164Q130 188 106 186') +
      `<path d="M100 157C108 165 111 178 108 190Q100 195 92 190C89 178 92 165 100 157Z" fill="${skin}" stroke="${line}" stroke-width="1.4"/><path d="M100 160V188" stroke="${line}" stroke-width="1.4"/>` + bangle(89, 188, 70) + bangle(111, 188, -70),
    wave: arm('M72 164Q58 178 60 196') + hand(60, 198) + bangle(60, 189, -8) +
      `<g class="d-wave">${arm('M128 162Q152 156 162 130')}${hand(163, 126)}${bangle(159, 137, 25)}<path d="M172 112q6 4 7 11M179 106q8 6 9 16" fill="none" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/></g>`,
    happy: arm('M72 162Q48 154 40 130') + hand(39, 126) + arm('M128 162Q152 154 160 130') + hand(161, 126) + bangle(43, 137, -25) + bangle(157, 137, 25),
    sorry: arm('M72 164Q70 190 92 188') + arm('M128 164Q130 190 108 188') + hand(95, 187) + hand(105, 187) + bangle(86, 189, 80) + bangle(114, 189, -80)
  };

  const openEye = x => `<g class="d-eye"><ellipse cx="${x}" cy="101" rx="8" ry="10.5" fill="#35201a"/><ellipse cx="${x}" cy="105" rx="5" ry="4.5" fill="#6d4535"/><circle cx="${x + 3}" cy="96.5" r="3.3" fill="#fff"/><circle cx="${x - 3}" cy="105.5" r="1.6" fill="#fff"/></g>`;
  const lashes = `<path d="M70 96l-5-3M72 92l-4-5M130 96l5-3M128 92l4-5" stroke="#35201a" stroke-width="2" stroke-linecap="round"/>`;
  const brows = (a, b) => `<path d="${a}M${b}" fill="none" stroke="${hair}" stroke-width="2.4" stroke-linecap="round"/>`;
  const faces = {
    namaste: openEye(80) + openEye(120) + lashes + brows('M71 85Q79 80 89 83', '111 83Q121 80 129 85') +
      `<path d="M90 120Q100 131 110 120" fill="none" stroke="#b24a4f" stroke-width="3.2" stroke-linecap="round"/>`,
    wave: openEye(80) + `<path d="M111 101Q120 92 129 101" fill="none" stroke="#35201a" stroke-width="3.6" stroke-linecap="round"/>` + lashes + brows('M71 85Q79 80 89 83', '111 83Q121 80 129 85') +
      `<path d="M89 118Q100 140 111 118Z" fill="#96323a"/><path d="M94 127Q100 123 106 127Q100 134 94 127Z" fill="#f28a9b"/>`,
    happy: `<path d="M71 103Q80 90 89 103M111 103Q120 90 129 103" fill="none" stroke="#35201a" stroke-width="4" stroke-linecap="round"/>` + brows('M71 84Q79 78 89 82', '111 82Q121 78 129 84') +
      `<path d="M86 117Q100 144 114 117Z" fill="#96323a"/><path d="M92 128Q100 123 108 128Q100 137 92 128Z" fill="#f28a9b"/>`,
    sorry: openEye(80) + openEye(120) + lashes + brows('M71 86Q80 85 89 79', '111 79Q120 85 129 86') +
      `<path d="M92 126Q100 119 108 126" fill="none" stroke="#b24a4f" stroke-width="3.2" stroke-linecap="round"/><path class="d-spark" d="M131 110q5 8 0 11q-5-3 0-11Z" fill="#8fd0f4"/>`
  };

  return (pose = 'namaste', cls = '') => `<svg class="doll ${cls}" viewBox="0 0 200 244" role="img" aria-label="Pari, We Care ki gudiya">
  <ellipse cx="100" cy="236" rx="52" ry="6" fill="#22362a" opacity=".14"/>
  <g class="d-bob">
    <circle cx="152" cy="50" r="23" fill="${hair}"/><path d="M140 40q12-8 24 2" fill="none" stroke="${hairHi}" stroke-width="3" stroke-linecap="round"/>
    <path d="M42 98C40 46 66 26 100 26s60 20 58 72c-1 22-2 34-9 46-9 6-18 2-22-4H73c-4 6-13 10-22 4-7-12-8-24-9-46Z" fill="${hair}"/>
    <ellipse cx="86" cy="229" rx="11" ry="6.5" fill="${rose}"/><ellipse cx="114" cy="229" rx="11" ry="6.5" fill="${rose}"/>
    <path d="M91 212v14M109 212v14" stroke="${skin}" stroke-width="9" stroke-linecap="round"/>
    <path d="M73 152Q86 143 100 148Q114 143 127 152L153 214Q100 232 47 214Z" fill="${sage}"/>
    <path d="M100 148Q114 143 127 152L153 214Q132 221 112 222Z" fill="${sageHi}" opacity=".55"/>
    <path d="M47 214Q100 232 153 214" fill="none" stroke="${gold}" stroke-width="6" stroke-linecap="round"/>
    <path d="M67 184Q100 196 133 184" fill="none" stroke="${rose}" stroke-width="6" stroke-linecap="round"/>
    ${[[70, 205], [90, 210], [112, 209], [132, 203], [82, 199], [120, 197]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#fff" opacity=".85"/>`).join('')}
    <rect x="92" y="136" width="16" height="14" rx="6" fill="${skin}"/>
    <path d="M86 145Q93 160 100 148Q107 160 114 145Q100 150 86 145Z" fill="#fff"/>
    <circle cx="73" cy="158" r="13" fill="${sageHi}"/><circle cx="127" cy="158" r="13" fill="${sageHi}"/>
    <circle cx="50" cy="106" r="8" fill="${skin}" stroke="${line}" stroke-width="1.2"/><circle cx="150" cy="106" r="8" fill="${skin}" stroke="${line}" stroke-width="1.2"/>
    <ellipse cx="100" cy="97" rx="50" ry="47" fill="${skin}" stroke="${line}" stroke-width="1.4"/>
    ${[49, 151].map(x => `<g class="d-jhumka"><circle cx="${x}" cy="114" r="3.2" fill="${gold}"/><path d="M${x - 7} 127q0-10 7-10t7 10Z" fill="${gold}"/><circle cx="${x - 5}" cy="130" r="1.8" fill="${gold}"/><circle cx="${x}" cy="131" r="1.8" fill="${gold}"/><circle cx="${x + 5}" cy="130" r="1.8" fill="${gold}"/></g>`).join('')}
    <path d="M49 100C44 58 68 40 100 40s56 18 51 60c-3-15-9-24-20-31-12-6-23-9-31-18-8 9-19 12-31 18-11 7-17 16-20 31Z" fill="${hair}"/>
    <path d="M70 58q14-12 30-12M130 58q-12-10-24-12" fill="none" stroke="${hairHi}" stroke-width="3" stroke-linecap="round"/>
    <path d="M100 41v11" stroke="#b91c2c" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="100" cy="72" r="3.4" fill="#c8202f"/>
    ${faces[pose] || faces.namaste}
    <ellipse cx="68" cy="117" rx="9.5" ry="6" fill="#ff8aa0" opacity=".5"/><ellipse cx="132" cy="117" rx="9.5" ry="6" fill="#ff8aa0" opacity=".5"/>
    <path d="M98 111q2 2.5 4 0" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/>
    <path d="M142 34q-14 4-13 18" fill="none" stroke="#7fa174" stroke-width="3" stroke-linecap="round"/>
    ${flower(132, 40, 6.5)}${flower(145, 27, 5.5)}${flower(162, 28, 5)}${flower(173, 41, 5.5)}
    ${arms[pose] || arms.namaste}
  </g>
  ${pose === 'sorry' ? '' : spark(24, 66, 9, 0) + spark(182, 82, 7, .6) + spark(30, 160, 6, 1.1) + (pose === 'happy' ? spark(174, 188, 9, .3) + spark(16, 112, 6, .9) : '')}
</svg>`;
})();
