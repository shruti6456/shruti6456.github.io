// The building at night: one room for each job she has handed to AI, a tube that carries the work down
// to the fact-checker, and her at the front door with the last word.
import { Walker } from './walker.js';
import { paint } from './look.js';
import { body } from './scene-sculpt.js';
import { rect, poly, P, L, C, E, T, G, rep } from './draw.js';

// the four inks, their tints, and the dark they make when overprinted
const PK = '#FF48B0', PK2 = '#FA9BC9', PK3 = '#F7C9DD', YE = '#FFE800', YE2 = '#FBEA72', YE3 = '#F8EFB4', GR = '#00A95C', GR2 = '#7FCBA3', GR3 = '#BEDFCB';
const BL = '#3255A4', BL2 = '#8FA0CB', BL3 = '#C3CCE0', OR = '#FF6F4E', DK = '#2A2552', PA = '#F1EFEA', NI = '#1F2C66';

// a helper: a speech bubble with legs. Feet at x, y. Hands are given as [side, x, y] from its feet.
function bub(x, y, c, { s = 1, flip = 1, look = [0, 0], arms = [], hat = '', eye = DK, front = '' } = {}) {
  const arm = ([side, hx, hy]) => L(`M${side * 23} -31Q${side * 23 + (hx - side * 23) * .35} ${Math.max(-31, hy) + 9} ${hx} ${hy}`, DK, 4.4);
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">` + L('M-9 -13V-2.4h-6M9 -13V-2.4h6', DK, 4.6)
    + P('M-22 -26L-35 -9L-6 -14Z', c) + rect(-26, -57, 52, 44, c, { rx: 13 })
    + `<g class="blink" style="transform-origin:0 ${-37 + look[1]}px">` + E(-8 + look[0], -37 + look[1], 3.3, 4.8, eye) + E(9 + look[0], -37 + look[1], 3.3, 4.8, eye) + '</g>'
    + L(`M${-3 + look[0]} ${-26 + look[1]}q3.5 3 7 0`, eye, 2.4) + hat + arms.map(arm).join('') + front + '</g>';
}
const move = (cls, x, y, ...c) => `<g class="${cls}" style="transform-origin:${x}px ${y}px">${c.join('')}</g>`;
const sheet = (x, y, w, h, n = 4, c = BL2) => rect(x, y, w, h, '#FFFFFF', { rx: 1.5 }) + rep(n, i => L(`M${x + w * .16} ${y + h * .22 + i * h * .17}h${w * (i === n - 1 ? .4 : .66)}`, c, 2));
const lamp = (x, y, c, w = 34) => poly([[x - w * .7, y + 12], [x + w * .7, y + 12], [x + w * 1.9, 222], [x - w * 1.9, 222]], '#FFFFFF', { opacity: .3 }) + L(`M${x} 0V${y}`, DK, 2.4) + P(`M${x - w * .7} ${y + 13}Q${x - w * .6} ${y - 6} ${x} ${y - 6}T${x + w * .7} ${y + 13}Z`, c) + E(x, y + 13, 7, 4, '#FFFFFF');
const clock = (x, y, h, m) => { const a = (h + m / 60) * Math.PI / 6, b = m * Math.PI / 30, p = (t, r) => `${(x + Math.sin(t) * r).toFixed(1)} ${(y - Math.cos(t) * r).toFixed(1)}`; return C(x, y, 17, DK) + C(x, y, 14, '#FFFFFF') + rep(4, i => L(`M${p(i * Math.PI / 2, 12)}L${p(i * Math.PI / 2, 10)}`, DK, 1.6)) + L(`M${x} ${y}L${p(a, 7)}`, DK, 3) + L(`M${x} ${y}L${p(b, 10.5)}`, DK, 2); };
const books = (x, y, hs, cs) => hs.map((h, i) => rect(x + i * 10.5, y - h, 9, h, cs[i % cs.length]) + rect(x + i * 10.5, y - h + 5, 9, 3, PA)).join('');

// the pneumatic post: down the inner wall on the left, a branch from each room on the right
const PIPE = 298;
const tube = i => rect(PIPE - 9, -2, 18, 254, BL2) + rect(PIPE - 9, -2, 5, 254, '#FFFFFF', { opacity: .55 }) + `<g class="drop" style="animation-delay:${(i * .62).toFixed(2)}s">` + rect(PIPE - 6, -30, 12, 24, PK, { rx: 5 }) + rect(PIPE - 6, -21, 12, 5, YE) + '</g>'
  + rect(PIPE + 9, 54, 14, 14, BL2) + rect(PIPE - 12, 48, 24, 5, BL) + rect(PIPE - 12, 69, 24, 5, BL) + rect(PIPE - 12, 196, 24, 5, BL);
const stub = () => rect(-2, 54, 22, 14, BL2) + P('M18 48L34 42V80L18 74Z', BL) + E(34, 61, 4, 19, DK);

const room = (wall, floor, c) => rect(0, 0, 320, 250, wall) + rect(0, 222, 320, 28, floor) + rect(0, 215, 320, 7, PA) + c;

const ROOMS = {
  // painting the figure from the Sculpt site
  sculpt: () => room(PK3, OR, lamp(120, 26, YE)
    + rect(232, 96, 50, 5, BL) + rep(3, i => rect(236 + i * 15, 82, 11, 14, [YE, GR, PK][i])) + rect(232, 136, 50, 5, BL) + rep(2, i => rect(238 + i * 20, 118, 15, 18, [BL2, OR][i]))
    + L('M78 222L104 60M162 222L136 60M120 60V210', BL, 6) + rect(62, 64, 116, 126, DK, { rx: 2 }) + rect(68, 70, 104, 114, '#5B3A78')
    + `<svg x="78" y="72" width="84" height="104" viewBox="0 0 110 146">${paint(body.svg).replaceAll('fig', 'fig2')}</svg>` + T(120, 181, 'sculpt.cafe', 11, PA, { w: 600 }) + rect(66, 190, 108, 7, BL)
    + L('M184 222L196 152M222 222L210 152M188 200H218M191 178H215', DK, 4) + rect(188, 146, 30, 7, DK, { rx: 2 })
    + bub(203, 147, YE, { flip: -1, look: [4, 1], arms: [[-1, -30, -14]] }) + move('nod', 182, 116, L('M180 117Q176 112 170 112', DK, 4.4) + L('M174 114L156 106', OR, 4) + P('M158 101L148 103L156 111Z', PK))
    + bub(42, 222, GR, { look: [4, -4], arms: [[1, 30, -44], [-1, -26, -12]] }) + move('nod', 70, 178, rect(68, 116, 7, 64, YE), rep(7, i => L(`M68 ${122 + i * 8}h4`, DK, 1.4)))),
  // this website: the lane, unrolled; and the knees, sent back
  site: () => room(BL3, BL, lamp(196, 24, PK)
    + rect(52, 78, 172, 74, PA) + rect(52, 128, 172, 24, GR2) + rect(52, 140, 172, 12, BL) + rect(62, 104, 26, 36, YE) + poly([[58, 104], [92, 104], [75, 90]], OR) + rect(100, 112, 34, 28, PK2) + rect(106, 118, 8, 10, BL) + rect(120, 118, 8, 10, BL) + L('M150 140V112', DK, 3) + C(150, 106, 11, GR) + rect(176, 98, 20, 42, BL2) + poly([[173, 98], [199, 98], [186, 86]], DK)
    + C(164, 119, 4, DK) + L('M164 123V132L160 140M164 132L168 140', DK, 3) + rect(44, 74, 11, 82, DK, { rx: 5 }) + rect(221, 74, 11, 82, DK, { rx: 5 }) + L('M50 74V58M226 74V58', DK, 2)
    + rect(250, 78, 56, 74, '#FFFFFF') + L('M266 88V102L274 112L264 124H270', DK, 4) + L('M256 90L278 122M278 90L256 122', PK, 3.4) + L('M294 88V124H300', DK, 4) + L('M285 136L291 142L302 129', GR, 4) + C(278, 78, 3, PK)
    + rect(64, 196, 120, 7, DK) + L('M74 203V222M174 203V222', DK, 5) + rep(3, i => rect(80 + i * 13, 178 + i * 2, 7, 18 - i * 2, [PK, YE, GR][i])) + rect(76, 184, 44, 12, BL) + sheet(130, 192, 40, 4, 0)
    + bub(214, 222, PK, { flip: -1, look: [4, -5], arms: [[-1, -28, -14]] }) + move('nod', 198, 188, L('M192 191Q184 186 184 168', DK, 4.4) + L('M182 172L190 150', YE, 6) + P('M187 151L193 153L193 143Z', DK))
    + bub(276, 222, YE, { s: .9, flip: -1, look: [0, -7], arms: [[-1, -30, -52], [1, 27, -12]] })),
  // sorting letters into pigeonholes; people to write to; when to follow up
  jobs: () => room(YE3, OR, lamp(74, 22, GR)
    + rect(118, 56, 164, 118, BL) + rep(4, r => rep(5, c => rect(123 + c * 31.4, 61 + r * 28, 28, 24, DK))) + rep(4, r => rep(5, c => (r * 3 + c * 2) % 5 < 3 ? G(`rotate(${(r + c) % 2 ? 8 : -6} ${137 + c * 31.4} ${76 + r * 28})`, rect(126 + c * 31.4, 68 + r * 28, 21, 15, ['#FFFFFF', PK2, YE2][(r + c) % 3]), L(`M${126 + c * 31.4} ${68 + r * 28}l10.5 8l10.5 -8`, DK, 1.2)) : ''))
    + rect(118, 174, 164, 8, DK) + rect(124, 182, 8, 40, DK) + rect(268, 182, 8, 40, DK)
    + rect(16, 58, 82, 62, PA) + L('M34 78L58 98L82 76M58 98V110', PK, 2.4) + C(34, 77, 8, GR) + C(82, 75, 8, BL) + C(58, 96, 9, OR) + [[34, 77], [82, 75], [58, 96]].map(([a, b]) => C(a, b - 2, 2.6, PA) + P(`M${a - 4.5} ${b + 5}q4.5 -7 9 0Z`, PA)).join('')
    + L('M164 222L176 118M206 222L194 118M168 188H202M171 160H199', DK, 4) + rect(170, 112, 30, 7, DK, { rx: 2 })
    + bub(185, 113, GR, { look: [4, -2], arms: [[-1, -30, -12]] }) + move('nod', 208, 82, L('M208 82Q216 76 222 70', DK, 4.4) + G('rotate(-10 230 64)', rect(219, 56, 24, 17, '#FFFFFF'), L('M219 56l12 9l12 -9', DK, 1.4)))
    + rect(22, 190, 82, 7, DK) + L('M30 197V222M96 197V222', DK, 5) + rep(4, i => rect(30 + i, 186 - i * 4, 34, 4, i % 2 ? '#FFFFFF' : BL2)) + T(48, 171, 'CV', 13, DK, { w: 700 }) + rect(74, 164, 24, 26, '#FFFFFF') + rect(74, 164, 24, 7, PK) + rep(6, i => rect(77 + (i % 3) * 7, 174 + Math.floor(i / 3) * 7, 4, 4, i === 4 ? PK : BL2))),
  // a phone on a tripod, a storyboard, and a bin full of lines anyone could have posted
  insta: () => room(GR3, GR, stub() + rect(52, 52, 126, 88, PA) + rep(6, i => { const a = 58 + (i % 3) * 40, b = 58 + Math.floor(i / 3) * 40; return rect(a, b, 34, 32, [YE2, '#FFFFFF', PK2, '#FFFFFF', BL3, YE2][i]) + [C(a + 17, b + 11, 5, DK) + L(`M${a + 17} ${b + 16}v12`, DK, 3), L(`M${a + 6} ${b + 16}h22M${a + 6} ${b + 10}v12M${a + 28} ${b + 10}v12`, DK, 3), L(`M${a + 8} ${b + 24}L${a + 14} ${b + 14}L${a + 20} ${b + 19}L${a + 27} ${b + 8}`, DK, 2.6), L(`M${a + 6} ${b + 11}h22M${a + 6} ${b + 18}h14`, PK, 3), P(`M${a + 13} ${b + 8}L${a + 25} ${b + 16}L${a + 13} ${b + 24}Z`, DK), L(`M${a + 7} ${b + 9}h20M${a + 7} ${b + 16}h20M${a + 7} ${b + 23}h11`, BL, 2.6)][i]; })
    + L('M262 150L236 222M262 150L288 222M262 150V222', DK, 4.4) + C(262, 112, 38, 'none', { stroke: '#FFFFFF', 'stroke-width': 9 }) + C(262, 112, 38, 'none', { stroke: YE, 'stroke-width': 3 }) + rect(246, 84, 32, 56, DK, { rx: 5 }) + rect(249, 89, 26, 46, PK2) + C(262, 104, 5.5, DK) + P('M253 130Q253 113 262 113T271 130Z', DK) + rect(258, 138, 8, 14, DK)
    + bub(202, 222, OR, { look: [5, -6], arms: [[-1, -29, -44]] }) + move('nod', 226, 190, L('M225 191Q232 188 236 180', DK, 4.4))
    + G('translate(150 176)', move('clap', 4, 6, G('rotate(-14 4 6)', rect(4, -4, 40, 9, DK), rep(3, i => poly([[10 + i * 12, -4], [16 + i * 12, -4], [12 + i * 12, 5], [6 + i * 12, 5]], PA)))), rect(4, 6, 40, 24, DK), L('M10 14h28M10 21h18', PA, 2))
    + P('M60 186H104L99 222H65Z', BL) + rep(4, i => L(`M${68 + i * 9} 190l1 28`, BL2, 2)) + C(72, 182, 8, '#FFFFFF') + C(86, 178, 9, PA) + C(97, 184, 7, '#FFFFFF') + L('M68 180l6 3M83 176l6 4M94 183l5 1', BL2, 1.6) + C(114, 216, 7, '#FFFFFF') + L('M110 214l6 3', BL2, 1.6)),
  // a week of posts pegged on a line. The button that posts them stays under glass.
  x: () => room(BL3, BL, rect(26, 40, 92, 38, DK, { rx: 3 }) + T(72, 67, '0 &#x2192; ?', 25, YE, { w: 700 }) + L('M42 40V0M102 40V0', DK, 2.4)
    + L('M6 98Q146 122 286 92', DK, 2.4) + rep(7, i => { const a = 10 + i * 31, b = 101 + Math.sin((i + .4) / 7 * Math.PI) * 9; return i === 6 ? '' : G(`rotate(${[-3, 2, -1, 3, -2, 2][i]} ${a + 13} ${b})`, rect(a, b, 26, 36, ['#FFFFFF', YE2, '#FFFFFF', PK2, '#FFFFFF', YE2][i]), T(a + 13, b + 16, 'TWTFSS'[i], 13, DK, { w: 700 }), L(`M${a + 5} ${b + 23}h16M${a + 5} ${b + 29}h10`, BL, 2), rect(a + 10, b - 5, 5, 10, OR)); })
    + rect(20, 188, 96, 8, DK) + L('M30 196V222M106 196V222', DK, 5) + rect(48, 180, 40, 8, BL) + P('M54 180Q54 168 68 168T82 180Z', PK) + P('M42 188V172Q42 148 68 148T94 172V188Z', '#FFFFFF', { opacity: .45 }) + L('M42 188V172Q42 148 68 148T94 172V188Z', PA, 2.4) + C(68, 146, 4, PA) + T(68, 215, 'Post', 14, DK, { w: 700 })
    + L('M204 222L214 168M246 222L236 168M207 204H243M211 186H239', DK, 4) + rect(208, 162, 34, 7, DK, { rx: 2 })
    + bub(225, 163, PK, { look: [4, -5], arms: [[-1, -31, -16]] }) + move('nod', 266, 98, rect(253, 100, 26, 36, '#FFFFFF') + T(266, 116, 'M', 13, DK, { w: 700 }) + L('M258 123h16M258 129h10', BL, 2) + rect(263, 94, 5, 11, OR)) + L('M247 134Q258 144 265 137', DK, 4.4)),
  // ten o'clock, two newspapers side by side
  news: () => room(YE3, OR, stub() + lamp(214, 24, PK) + clock(80, 62, 10, 0) + rect(112, 48, 60, 46, PA) + E(142, 71, 25, 16, BL2) + P('M124 66q8 -9 15 -3t9 6q-2 8 -10 7t-14 -10ZM148 74q8 -4 13 1q-2 7 -8 6Z', GR) + rect(112, 48, 60, 46, 'none', { stroke: DK, 'stroke-width': 2.4 })
    + rep(7, i => rect(52 + (i % 2) * 4, 214 - i * 8, 62, 8, ['#FFFFFF', PA, BL3][i % 3]) + L(`M${56 + (i % 2) * 4} ${218 - i * 8}h20`, BL, 1.6)) + L('M83 158V222', PK, 4)
    + rep(4, i => rect(264 + (i % 2) * 3, 214 - i * 8, 46, 8, [PA, '#FFFFFF'][i % 2]) + L(`M${268 + (i % 2) * 3} ${218 - i * 8}h16`, BL, 1.6)) + G('translate(288 166)', C(0, 0, 17, GR2), P('M-12 -8q9 -8 14 -1t9 3q0 9 -9 7t-14 -9Z', BL), L('M-15 -13Q-26 4 -10 17M0 18V24M-9 24H9', DK, 3))
    + rect(166, 208, 48, 14, DK, { rx: 2 }) + bub(190, 210, BL, { s: 1.3, eye: PA, look: [0, -7] })
    + move('nod', 190, 214, G('rotate(-5 160 190)', rect(130, 164, 54, 50, '#FFFFFF'), T(157, 178, 'NEWS', 13, DK, { w: 800 }), L('M136 183H178', DK, 1.6), rect(136, 188, 19, 13, PK2), L('M160 190h18M160 196h18M160 202h18M136 207h34', BL2, 2)))
    + move('nod2', 190, 214, G('rotate(5 222 190)', rect(196, 164, 54, 50, '#FFFFFF'), T(223, 178, 'NEWS', 13, DK, { w: 800 }), L('M202 183H244', DK, 1.6), rect(225, 188, 19, 13, GR2), L('M202 190h18M202 196h18M202 202h18M202 207h34', BL2, 2))) + L('M157 192Q146 196 140 191M223 192Q234 196 240 191', DK, 4.4)),
  // nine in the evening, in class
  french: () => room(PK3, PK, lamp(236, 22, YE)
    + rect(24, 52, 150, 88, OR) + rect(30, 58, 138, 76, '#3B3766') + T(99, 86, 'J&#8217;habite', 23, PA, { w: 600 }) + T(99, 112, 'à Paris.', 23, YE, { w: 600 }) + L('M66 119H132', PK, 2.6) + rect(40, 140, 60, 5, PA) + rect(48, 136, 14, 4, '#FFFFFF')
    + clock(262, 78, 9, 0) + L('M190 116Q234 130 284 112', DK, 2) + ['1', '3', '7', '14'].map((n, i) => { const a = 192 + i * 23, b = 118 + Math.sin((i + .5) / 4 * Math.PI) * 6; return rect(a, b, 19, 24, ['#FFFFFF', YE2, '#FFFFFF', GR2][i]) + T(a + 9.5, b + 17, n, 13, DK, { w: 700 }); }).join('')
    + bub(196, 222, GR, { flip: -1, look: [3, -2], arms: [[1, -28 + 58, -14]], hat: P('M-20 -55Q-22 -70 2 -70T24 -57Q4 -52 -20 -55Z', DK) + L('M2 -70v-5', DK, 3) + C(-5, -37, 7.5, 'none', { stroke: DK, 'stroke-width': 1.8 }) + C(12, -37, 7.5, 'none', { stroke: DK, 'stroke-width': 1.8 }) })
    + move('nod', 172, 190, L('M173 191Q164 188 160 178', DK, 4.4) + L('M166 186L134 122', OR, 3.6))
    + rect(30, 186, 78, 7, BL) + L('M38 193V222M100 193V222', BL, 5) + rect(44, 180, 34, 6, '#FFFFFF') + rect(61, 180, 1.6, 6, BL2) + L('M84 184L94 168', YE, 4) + rect(48, 204, 42, 6, DK) + L('M54 210V222M84 210V222', DK, 4)),
  // the strict examiner
  exam: () => room(GR3, GR, stub() + lamp(186, 22, OR) + rect(60, 60, 66, 80, '#FFFFFF') + T(93, 84, 'Why?', 19, DK, { w: 700 }) + L('M70 95h46M70 104h40M70 113h46M70 122h24', BL2, 2.4) + E(92, 104, 29, 8, 'none', { stroke: PK, 'stroke-width': 3 }) + C(93, 60, 3.4, OR)
    + rect(262, 100, 52, 5, DK) + books(265, 100, [34, 28, 38, 30], [PK, BL, YE, OR]) + rect(262, 150, 52, 5, DK) + books(268, 150, [30, 36, 26], [BL, OR, PK])
    + bub(190, 186, BL, { s: 1.16, eye: PA, look: [-4, 3], hat: P('M-25 -56L0 -67L25 -56L0 -45Z', DK) + L('M18 -58V-42', YE, 2.6) + L('M-19 -46L-6 -42M18 -46L5 -42', DK, 3.4) })
    + rect(136, 164, 108, 58, OR) + rect(128, 158, 124, 9, DK) + rect(146, 178, 88, 34, '#FF8E72') + sheet(196, 153, 34, 6, 0)
    + move('nod', 158, 140, L('M162 146Q148 148 146 138', DK, 4.6) + L('M150 146L134 120', PK, 5) + P('M131.5 122L136.5 119L131 112Z', DK))
    + rect(48, 184, 52, 7, BL) + L('M56 191V222M92 191V222', BL, 5) + rep(3, i => rect(54, 180 - i * 5, 38, 4.4, ['#FFFFFF', YE2, PK2][i]))),
};
// ground floor, 290 high
const lobby = c => rect(0, 0, 320, 290, YE3) + rect(0, 200, 320, 56, YE2) + rect(0, 196, 320, 5, OR) + rect(0, 256, 320, 34, PA) + rep(10, i => poly([[i * 36 - 14, 256], [i * 36 + 4, 256], [i * 36 - 4, 290], [i * 36 - 26, 290]], BL)) + c;
const GROUND = {
  check: () => lobby(rect(18, 54, 104, 118, BL) + rep(4, r => rep(3, c => rect(23 + c * 32, 59 + r * 28, 29, 24, BL2) + rect(31 + c * 32, 68 + r * 28, 13, 5, PA) + L(`M${34 + c * 32} ${78 + r * 28}h7`, DK, 2)))
    + rect(PIPE - 9, -2, 18, 132, BL2) + rect(PIPE - 9, -2, 5, 132, '#FFFFFF', { opacity: .55 }) + `<g class="drop end" style="animation-delay:2.48s">` + rect(PIPE - 6, -30, 12, 24, PK, { rx: 5 }) + rect(PIPE - 6, -21, 12, 5, YE) + '</g>' + rect(PIPE - 12, 44, 24, 5, BL) + P(`M${PIPE - 13} 126H${PIPE + 13}L${PIPE + 18} 146H${PIPE - 18}Z`, BL)
    + rect(142, 48, 118, 32, DK, { rx: 3 }) + T(201, 71, 'Source?', 22, YE, { w: 700 }) + L('M158 48V0M244 48V0', DK, 2.4)
    + bub(166, 218, OR, { s: 1.5, look: [5, 4], arms: [[-1, -30, -16]] })
    + rect(92, 186, 214, 9, DK) + rect(100, 195, 198, 70, OR) + rect(110, 204, 178, 52, '#FF8E72') + G('rotate(-4 246 178)', sheet(222, 170, 50, 14, 0), L('M228 175h30M228 180h20', BL2, 2)) + T(264, 184, '%', 12, PK, { w: 800 })
    + move('scan', 220, 160, L('M200 172Q214 176 220 168', DK, 6) + L('M219 170L230 156', BL, 6.5) + C(242, 143, 20, '#FFFFFF', { opacity: .6 }) + C(242, 143, 20, 'none', { stroke: BL, 'stroke-width': 5.5 }) + T(242, 150, '74.39', 13, DK, { w: 700 }))
    + P('M34 214H84L78 264H40Z', BL) + T(59, 243, 'No', 17, PA, { w: 700 }) + G('rotate(-14 50 206)', sheet(38, 192, 20, 24, 3)) + G('rotate(12 68 206)', sheet(58, 194, 20, 24, 3, PK2))),
  me: () => lobby(rect(214, 58, 92, 200, BL) + rect(222, 66, 76, 192, NI) + rect(222, 66, 76, 44, YE) + L('M260 66V110M222 110H298', BL, 4) + P('M298 110L276 118V268L298 258Z', OR) + C(281, 190, 3.4, YE) + C(243, 140, 1.4, PA) + C(232, 162, 1.2, PA) + C(262, 128, 1.4, PA) + rect(222, 236, 54, 22, BL2) + L('M240 236V180', DK, 4) + P('M233 180H247L244 160H236Z', YE)
    + rect(238, 44, 44, 20, DK, { rx: 2 }) + T(260, 59, 'Sortie', 13, PA, { w: 600 })
    + rect(20, 48, 74, 54, PA) + rect(20, 48, 74, 54, 'none', { stroke: DK, 'stroke-width': 2.4 }) + rep(6, i => C(32 + i * 10, 60, 2.6, [PK, GR, BL, OR, YE, PK][i]) + L(`M${32 + i * 10} 62v${[12, 9, 12, 10, 12, 9][i]}`, DK, 2.4)) + L('M28 84h58M28 92h40', BL2, 2.4)),
};
const DESK = () => rect(8, 156, 134, 10, DK) + rect(16, 166, 118, 99, BL) + rect(26, 176, 98, 80, '#4A69B2') + rect(16, 149, 42, 7, OR) + sheet(18, 141, 36, 8, 0) + sheet(20, 134, 34, 7, 0) + rect(84, 151, 44, 5, '#FFFFFF')
  + G('rotate(-7 75 214)', rect(44, 190, 62, 44, '#FFFFFF'), rect(50, 196, 50, 32, 'none', { stroke: PK, 'stroke-width': 3.4, rx: 3 }), T(75, 220, 'Oui', 22, PK, { w: 800 }));
const STAMP = L('M0 0V-6', DK, 7) + C(0, -9, 6, OR) + rect(-11, 2, 22, 9, DK, { rx: 2 }) + rect(-11, 10, 22, 3, PK);

const star = (x, y, r) => P(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, PA);
const SKY = `<g class="sky-bits">${P('M768 -196A52 52 0 1 0 808 -122A42 42 0 1 1 768 -196Z', YE2)}${[[610, -190, 7], [690, -96, 9], [880, -210, 6], [868, -60, 8], [742, -24, 6], [560, -110, 5], [930, -130, 5], [672, -262, 5]].map(a => star(...a)).join('')}</g>`;
const ROOF = () => {
  const dorm = x => rect(x - 20, 74, 40, 52, PA) + P(`M${x - 27} 78Q${x} 50 ${x + 27} 78Z`, BL2) + rect(x - 13, 84, 26, 42, YE) + L(`M${x} 84V126M${x - 13} 104H${x + 13}`, PA, 3);
  const pots = (x, n) => rect(x, 24, n * 15 + 4, 32, OR) + rep(n, i => rect(x + 4 + i * 15, 10, 9, 15, '#C94A30')) + rect(x - 3, 22, n * 15 + 10, 5, PA);
  return SKY + pots(92, 3) + pots(470, 4) + P('M8 128L44 46H596L632 128Z', BL) + rect(36, 40, 568, 9, BL2) + rep(17, i => L(`M${74 + i * 31} 50L${50 + i * 33.7} 126`, '#4A69B2', 1.6)) + dorm(136) + dorm(320) + dorm(504)
    // a cat, watching the street
    + P('M400 41Q394 22 408 18L408 8L414 13L420 8L422 19Q438 24 436 41Z', OR) + L('M434 38Q452 40 448 26', OR, 4) + C(411.4, 18, 1.5, DK) + C(418, 18, 1.5, DK) + L('M424 26l4 3M426 32l5 2', '#C94A30', 2)
    + rect(0, 126, 640, 14, PA) + rep(32, i => rect(6 + i * 20, 140, 9, 6, PA));
};

const NS = 'http://www.w3.org/2000/svg';
const make = (cls, w, h, inner) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.innerHTML = inner; return s; };

export function house(el, still) {
  const list = el.querySelector('.rooms'), lis = [...list.children];
  el.prepend(make('roof', 640, 146, ROOF()));
  let tubes = 0, her;
  lis.forEach((li, i) => {
    const id = li.dataset.room, low = GROUND[id], h = low ? 290 : 250;
    const s = make('room', 320, h, (low || ROOMS[id])() + (!low && i % 2 === 0 ? tube(tubes++) : ''));
    if (id === 'me') { s.insertAdjacentHTML('beforeend', `<g transform="translate(0 270) scale(.8)"><g></g></g>${DESK()}<g class="stamp">${STAMP}</g>`); her = s; }
    s.insertAdjacentHTML('beforeend', `<rect class="shade" width="320" height="${h}" fill="${NI}"/>`);
    const box = document.createElement('div'); box.className = 'cell'; box.append(s); li.prepend(box);
  });

  // she stamps what comes across the desk
  const g = her.querySelector('g > g:empty'), w = new Walker(g), stamp = her.querySelector('.stamp');
  w.outfit = 'suit'; w.age = 24; w.dir = w.turn = -1;
  const X = 190, HAND = k => [52 + 5 * k, -200 + 26 * k];
  const draw = (dt, t) => {
    const u = (t % 4.6) / 4.6, down = u < .1 ? u / .1 : u < .16 ? 1 : u < .3 ? 1 - (u - .16) / .14 : 0, k = down * down * (3 - 2 * down);
    const h = w.reach = HAND(k); w.update(X, dt, t, () => 0, .12);
    stamp.setAttribute('transform', `translate(${((X - h[0]) * .8).toFixed(1)} ${(275 + h[1] * .8).toFixed(1)})`);
  };
  for (let i = 0; i < 40; i++) draw(.05, 1.6 + i * .05);
  if (still) return;

  // lights come on as you go down the building; helpers only move while you can see them
  if (el.getBoundingClientRect().top > innerHeight) lis.forEach(li => li.classList.add('dark'));
  let on = false, last = 0;
  const tick = now => { if (!on) return; draw(Math.min(.05, (now - last) / 1000), now / 1000); last = now; requestAnimationFrame(tick); };
  const see = new IntersectionObserver(es => es.forEach(e => {
    const li = e.target.parentNode; li.classList.toggle('on', e.isIntersecting);
    if (li.dataset.room === 'me') { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }
  }));
  const light = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.parentNode.classList.remove('dark'); light.unobserve(e.target); } }), { rootMargin: '0px 0px -22% 0px' });
  lis.forEach(li => { see.observe(li.firstChild); light.observe(li.firstChild); });
}
