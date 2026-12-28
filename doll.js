'use strict';
/* Chiku, the salon's helper. Her picture is cut into parts (img/mini/) that move on their own, and her face is drawn
   here, so she can blink, wink, laugh, look around and talk. miniRig(face, move) gives her; the moves are in styles.css.
   Faces: smile, happy, wink, wow, love, think, sad, sleep. Moves: walk, wave, jump, dance, dry, snip, spin, tilt, sleep,
   drag, land. */
const miniRig = (() => {
  const INK = '#2a0c06';
  const part = n => `<img class="m-${n}" src="img/mini/${n}.webp" alt="" width="622" height="780" draggable="false">`;
  // an eye in all its forms; styles.css shows the one that goes with the face
  const eye = (side, cx, cy, rx, ry, lashes) => `<g class="mf-eye mf-${side}">
    <g class="mf-open"><path d="${lashes}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><g class="mf-look">
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0f0503"/><circle cx="${cx + 4.6}" cy="${cy - 6}" r="4.9" fill="#fff"/><circle cx="${cx - 5}" cy="${cy + 7}" r="2.1" fill="#fff" opacity=".85"/></g></g>
    <path class="mf-arc" d="M${cx - 14} ${cy + 5}Q${cx} ${cy - 14} ${cx + 14} ${cy + 5}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
    <path class="mf-shut" d="M${cx - 13} ${cy + 1}Q${cx} ${cy + 11} ${cx + 13} ${cy + 1}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <path class="mf-heart" transform="translate(${cx - 19} ${cy - 18}) scale(1.6)" d="M12 21C5 16 2.5 12.5 2.5 8.5a4.8 4.8 0 014.8-4.8c2 0 3.7 1.100 4.700 2.800 1-1.700 2.700-2.800 4.700-2.800a4.800 4.800 0 014.800 4.800c0 4-2.500 7.500-9.500 12.500z" fill="#e8204e" stroke="${INK}" stroke-width="1.100"/></g>`;
  const face = `<svg class="m-face" viewBox="0 0 415 520" aria-hidden="true">
    <g class="mf-blush" fill="#ff5f7e"><ellipse cx="166" cy="170" rx="14" ry="9"/><ellipse cx="281" cy="174" rx="14" ry="9"/></g>
    <path class="mf-brow mf-l" d="M171.5 113.500Q180 108 189 112" stroke="${INK}" stroke-width="3.600" stroke-linecap="round"/>
    <path class="mf-brow mf-r" d="M264 115.500Q273.5 111 281 119.500" stroke="${INK}" stroke-width="3.600" stroke-linecap="round"/>
    ${eye('l', 179.3, 148.6, 14.6, 16.8, 'M166 143q-7 0-8-5.500M170.500 136q-6.500 .500-7.500-4')}
    ${eye('r', 268.3, 152.5, 15.5, 16.8, 'M281.500 145.500q6.500 .500 9.500-4.500M278 139q5 .500 7-4')}
    <path class="mf-mouth mf-smile" d="M209 170.500Q222 191 235 171" stroke="${INK}" stroke-width="3.800" stroke-linecap="round"/>
    <g class="mf-mouth mf-laugh"><path d="M205 169Q222 173 239 169Q237 193 222 193T205 169z" fill="#7a1c22" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M212 188Q222 180 232 188Q228 192 222 192T212 188z" fill="#f77b86"/></g>
    <ellipse class="mf-mouth mf-o" cx="222" cy="180" rx="7.500" ry="9.500" fill="#7a1c22" stroke="${INK}" stroke-width="3"/>
    <path class="mf-mouth mf-flat" d="M213 179Q222 175 232 178" stroke="${INK}" stroke-width="3.800" stroke-linecap="round"/>
    <path class="mf-mouth mf-frown" d="M211 184Q222 171 233 184" stroke="${INK}" stroke-width="3.800" stroke-linecap="round"/></svg>`;
  // what she lets out as she moves: hot air from the dryer, glints off the scissors, notes, hearts and z's
  const air = '<svg class="m-air" viewBox="0 0 415 520" aria-hidden="true"><path d="M12 146Q-6 138-30 141"/><path d="M10 161Q-12 160-38 164"/><path d="M13 176Q-4 184-28 186"/></svg>';
  const spark = (x, y, s) => `<path d="M${x} ${y - s}q${s * .18} ${s * .82} ${s} ${s}q${-s * .82} ${s * .18} ${-s} ${s}q${-s * .18} ${-s * .82} ${-s} ${-s}q${s * .82} ${-s * .18} ${s} ${-s}z"/>`;
  const glint = `<svg class="m-glint" viewBox="0 0 415 520" aria-hidden="true">${spark(372, 150, 17)}${spark(322, 142, 11)}${spark(392, 196, 9)}</svg>`;
  const extras = `<svg class="m-extra" viewBox="0 0 415 520" aria-hidden="true">
    <g class="m-z"><text x="318" y="66">z</text><text x="346" y="40">z</text><text x="378" y="12">Z</text></g>
    <g class="m-notes"><text x="52" y="84">♪</text><text x="360" y="62">♫</text><text x="94" y="30">♪</text></g>
    <g class="m-hearts"><path d="M80 70c-14-10-18-16-18-22a10 10 0 0118-6 10 10 0 0118 6c0 6-4 12-18 22z"/><path d="M356 48c-11-8-14-13-14-18a8 8 0 0114-5 8 8 0 0114 5c0 5-3 10-14 18z"/></g></svg>`;

  return (mood = 'smile', move = '') => `<mini-x class="mn" data-face="${mood}" data-act="${move}"><mini-x class="m-shadow"></mini-x><mini-x class="m-all">
    ${part('legl')}${part('legr')}<mini-x class="m-top"><mini-x class="m-arml">${part('arml')}${air}</mini-x>${part('body')}<mini-x class="m-head">${part('head')}${face}</mini-x>
    <mini-x class="m-armr">${part('armr')}${glint}</mini-x>${part('cuff')}</mini-x></mini-x>${extras}</mini-x>`;
})();

// Chiku wherever the app speaks to the client. doll(pose, size): namaste, wave, happy or sorry
const POSES = {namaste:['smile', ''], wave:['wink', 'wave'], happy:['happy', 'jump'], sorry:['sad', '']};
const doll = (pose = 'namaste', cls = '') => `<mini-x class="doll ${cls} ${pose}" role="img" aria-label="Chiku, We Care Helper">${miniRig(...(POSES[pose] || POSES.namaste))}</mini-x>`;
