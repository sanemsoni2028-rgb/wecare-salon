'use strict';
/* The salon girl (img/p/helper.webp), wherever the app speaks to the client. doll(pose, size):
   on 'happy' she closes her eyes in a smile. The walking one with the quick help is in buddy.js. */
const doll = (pose = 'namaste', cls = '') => `<span class="doll ${cls} ${pose}"><img src="img/p/helper${pose === 'happy' ? '-blink' : ''}.webp" alt="We Care Helper" width="415" height="520"></span>`;
