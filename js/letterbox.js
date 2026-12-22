// The end of the page: she stands at a French letterbox, posting a letter.
import { Walker } from './walker.js';
import { paint } from './look.js';
import { rect, P, L, T, G } from './draw.js';

const GROUND = 318, HER = 196, HAND = [64, -195]; // the hand, seen from where she stands
const I = '#17193A';
const slot = (x, name) => rect(x, 105, 42, 7, I, { rx: 3.5 }) + T(x + 21, 98, name, 10.5, I, { w: 600 });
const box = () => rect(52, 200, 10, 118, '#9AA3B8') + rect(90, 200, 10, 118, '#9AA3B8') + rect(40, 311, 72, 8, '#9AA3B8', { rx: 2 })
  + rect(24, 66, 112, 150, '#D9A400', { rx: 12 }) + rect(24, 66, 104, 150, '#FFD400', { rx: 12 })
  + P('M18 76Q18 58 36 58H124Q142 58 142 76Z', '#FFE26A') + L('M18 76H142', '#C98A12', 2)
  + slot(31, 'Paris') + slot(79, 'Étranger')
  + rect(38, 146, 76, 56, '#FFFFFF', { rx: 3 }) + T(76, 164, 'Lettres', 14, '#2F5FAF', { w: 700 }) + L('M50 175H102M50 183H102M50 191H84', '#9AA3B8', 2.4);
const letter = () => G('translate(-1 9) rotate(-5 116 112)', rect(97, 99, 38, 25, '#FFFFFF', { rx: 1.5 }), L('M97.5 100L116 114L134.5 100', '#9AA3B8', 1.6), rect(97, 99, 38, 25, 'none', { rx: 1.5, stroke: '#2F5FAF', 'stroke-width': 1.4 }));

export function letterbox(svg, still) {
  svg.innerHTML = paint(box() + letter()) + '<g></g>';
  const her = new Walker(svg.lastElementChild); her.outfit = 'paris'; her.age = 24; her.dir = her.turn = -1; her.reach = HAND;
  const draw = (dt, t) => her.update(HER, dt, t, () => GROUND, .32);
  for (let i = 0; i < 40; i++) draw(.05, i * .05);
  if (still) return;
  let on = false, last = 0;
  const tick = now => { if (!on) return; draw(Math.min(.05, (now - last) / 1000), now / 1000); last = now; requestAnimationFrame(tick); };
  new IntersectionObserver(es => { const was = on; on = es.at(-1).isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(svg);
}
