import { f, rnd, rect, poly, P, L, C, E, G, T, rep, tree, lampParis } from './draw.js';
const INK = '#141937', WIN = '#FFD98A', ST = '#B9B3CE', ST2 = '#9C96B6', ST3 = '#D3CEE2', ROOF = '#4D5580';
const B0 = 1940, BW = 470; // first shop, block width
function eiffel(x, y, h, c) {
  const k = h / 300, g = (a, b) => `${f(x + a * k)} ${f(y - b * k)}`;
  let s = P(`M${g(-62, 0)}C${g(-40, 50)} ${g(-24, 100)} ${g(-15, 150)}C${g(-8, 200)} ${g(-4, 250)} ${g(-2, 290)}H${f(x + 2 * k)}C${g(4, 250)} ${g(8, 200)} ${g(15, 150)}C${g(24, 100)} ${g(40, 50)} ${g(62, 0)}H${f(x + 40 * k)}C${g(36, 22)} ${g(20, 38)} ${g(0, 38)}C${g(-20, 38)} ${g(-36, 22)} ${g(-40, 0)}Z`, c);
  s += rect(x - 36 * k, y - 62 * k, 72 * k, 7 * k, '#FFF0B8') + rect(x - 20 * k, y - 124 * k, 40 * k, 6 * k, '#FFF0B8') + rect(x - 5 * k, y - 284 * k, 10 * k, 8 * k, '#FFF0B8') + L(`M${x} ${f(y - 290 * k)}v${f(-18 * k)}`, '#FFF0B8', 2.4);
  s += rep(9, i => { const b = 8 + i * 26, w = b < 50 ? 56 - b * .5 : 34 - b * .115; return L(`M${g(-w, b)}L${g(-w * .55, b + 22)}M${g(w, b)}L${g(w * .55, b + 22)}M${g(-w * .6, b)}L${g(-w * .95, b + 22)}M${g(w * .6, b)}L${g(w * .95, b + 22)}`, '#B9762A', 1.8); });
  return s;
}
// one Haussmann building; the ground floor is drawn by `shop`
function block(i, shop, lit) {
  const x = B0 + i * BW, w = BW - 6, c = [ST, ST3, ST2, ST3, ST, ST2][i], d = [ST2, ST, '#857FA3', ST, ST2, '#857FA3'][i], r = rnd(i * 41 + 9);
  let s = P(`M${x + 8} 338L${x + 26} 286H${x + w - 26}L${x + w - 8} 338Z`, ROOF) + rect(x + 20, 280, w - 40, 8, '#6B74A4') + rep(5, k => { const a = x + 46 + k * 88, on = r() > .5; return rect(a - 5, 290, 40, 48, c) + P(`M${a - 8} 292Q${a + 15} 276 ${a + 38} 292Z`, d) + rect(a + 3, 298, 24, 40, on ? WIN : '#2A3263') + L(`M${a + 15} 298v40`, c, 2); });
  s += [60, 300, 404].map((a, k) => rect(x + a, 252 + k * 4, 34, 32, '#8D7F98') + rep(3, q => rect(x + a + 3 + q * 10.5, 242 + k * 4, 7, 12, '#C46A4E'))).join('');
  s += rect(x, 338, w, 176, c) + rect(x - 4, 332, w + 8, 10, ST3) + rect(x, 338, w * .05, 176, d) + rep(6, k => L(`M${x} ${360 + k * 27}h${w}`, d, 1, { opacity: .55 }));
  for (let k = 0; k < 2; k++) for (let q = 0; q < 5; q++) { const a = x + 38 + q * 88, b = 352 + k * 82, on = lit.includes(k * 5 + q); s += rect(a - 6, b - 4, 48, 70, ST3) + rect(a, b, 36, 66, on ? WIN : '#2A3263') + (on ? '' : poly([[a, b], [a + 28, b], [a, b + 40]], '#465091')) + L(`M${a + 18} ${b}v66M${a} ${b + 22}h36`, ST3, 2) + rect(a - 10, b - 9, 56, 6, d) + (k ? '' : ''); }
  // running balcony
  s += rect(x - 3, 500, w + 6, 8, ST3) + rect(x, 416, w, 5, d) + L(`M${x} 396h${w}M${x} 414h${w}`, INK, 2) + rep(Math.floor(w / 11), q => L(`M${x + 4 + q * 11} 396q5 9 0 18`, INK, 1.4));
  s += rect(x, 508, w, 192, d) + shop(x, w);
  return s;
}
// painted timber shopfront: sign, two windows, door
function front(x, w, c, dark, sign, o, left, right) {
  let s = rect(x + 10, 514, w - 20, 186, c) + rect(x + 10, 514, w - 20, 34, dark) + T(x + w / 2, 538, sign, 23, o.txt || '#FFE9B8', { w: 700, ls: .04 }) + rect(x + 6, 546, w - 12, 6, c);
  const win = (a, ww, inner) => rect(a, 566, ww, 100, '#FFE9B4') + poly([[a, 566], [a + ww, 566], [a + ww, 584], [a, 584]], '#FFF6D8') + inner(a, ww) + rect(a, 566, ww, 100, 'none', { stroke: dark, 'stroke-width': 5 }) + rect(a, 674, ww, 18, dark);
  s += win(x + 24, 150, left) + win(x + w - 174, 150, right);
  const a = x + w / 2 - 38; s += rect(a, 562, 76, 138, dark) + rect(a + 9, 572, 58, 84, '#FFDF98') + L(`M${a + 38} 572v84M${a + 9} 614h58`, dark, 3) + C(a + 64, 668, 3.6, '#FFC72C') + rect(a - 6, 694, 88, 8, ST3);
  if (o.awn) s += rep(Math.floor((w - 20) / 22), i => P(`M${x + 10 + i * 22} 548h22l3 26a12.5 9 0 0 1 -25 0Z`, i % 2 ? o.awn[0] : o.awn[1]));
  return s;
}
const bag = (x, y, c, d, k = 1) => G(`translate(${x} ${y}) scale(${k})`, P('M-20 0L-16 -32H16L20 0Z', c), L('M-9 -32C-9 -50 9 -50 9 -32', d, 3.4), rect(-16, -20, 32, 4, d), rect(-4, -23, 8, 9, '#FFC72C'));
const SHOPS = [
  (x, w) => front(x, w, '#5C3B2E', '#38221C', 'LVMH', {}, (a) => rect(a + 14, 644, 122, 6, '#8A5A44') + bag(a + 42, 644, '#8A3B2E', '#38221C') + bag(a + 106, 644, '#D9A23A', '#5C3B2E', .86), (a) => rect(a + 18, 592, 114, 54, '#FFF8EA') + T(a + 75, 614, '74.39', 21, '#8D8798', { w: 650 }) + L(`M${a + 44} 607h62`, '#D8403A', 3) + T(a + 75, 639, '42.88', 24, '#D8403A', { w: 800 })),
  (x, w) => front(x, w, '#16275C', '#0C1740', 'VOYAGES &#160; LUFTHANSA', { txt: '#FFC72C' }, (a) => C(a + 44, 622, 26, '#5FB1C9') + P(`M${a + 24} 616q12 -14 22 -4t18 -6q4 14 -8 18t-30 4Z`, '#7FBF5A') + L(`M${a + 44} 648v12M${a + 30} 660h28`, '#0C1740', 4) + G(`translate(${a + 100} 612) rotate(-12)`, P('M-34 2C-20 -6 14 -8 30 -4C38 -2 38 4 30 5H-26Z', '#FFFFFF'), P('M-4 2L-18 22H-8L14 3Z', '#B7C0E6'), P('M-34 2L-38 -14H-28L-18 -2Z', '#FFC72C')), (a) => rep(7, i => rect(a + 18 + i * 17, 654 - [66, 48, 58, 34, 52, 42, 28][i], 12, [66, 48, 58, 34, 52, 42, 28][i], i ? '#8FA0DA' : '#FFC72C')) + L(`M${a + 12} 655h126`, '#0C1740', 3)),
  (x, w) => front(x, w, '#E9F3EC', '#1F7A52', 'PHARMACIE &#160; EN-ROADS', { txt: '#FFFFFF' }, (a) => rep(3, j => rect(a + 12, 604 + j * 24, 126, 4, '#1F7A52') + rep(7, i => rect(a + 18 + i * 17, 588 + j * 24, 11, 16, ['#5FB1C9', '#FFFFFF', '#E88A5C', '#1F7A52'][(i + j) % 4]))), (a) => rect(a + 68, 580, 14, 62, '#FFFFFF', { rx: 7, stroke: '#1F7A52', 'stroke-width': 2 }) + C(a + 75, 650, 12, '#E5532D') + rect(a + 71, 606, 8, 44, '#E5532D') + T(a + 36, 600, '+3.0', 17, '#8D8798', { w: 650 }) + T(a + 114, 620, '+2.2', 19, '#1F7A52', { w: 800 })),
  (x, w) => front(x, w, '#C8342B', '#7E1B1E', 'PRESSE &#160; CLIMATE FINTECH', {}, (a) => rep(2, j => rep(4, i => rect(a + 12 + i * 33, 574 + j * 44, 28, 38, ['#17406E', '#FFF8EA', '#1F8A70', '#FFC72C'][(i + j) % 4]) + rect(a + 16 + i * 33, 579 + j * 44, 20, 7, (i + j) % 4 === 1 ? '#C8342B' : '#FFF8EA') + rect(a + 16 + i * 33, 592 + j * 44, 14, 3, (i + j) % 4 === 1 ? INK : '#FFF8EA', { opacity: .7 }))), (a) => rep(2, j => rep(4, i => rect(a + 12 + i * 33, 574 + j * 44, 28, 38, ['#FFC72C', '#1F8A70', '#FFF8EA', '#F28BB2'][(i + j) % 4]) + C(a + 26 + i * 33, 598 + j * 44, 8, ['#C8342B', '#FFF8EA', '#2E8BC0', '#7E1B1E'][(i + j) % 4])))),
  (x, w) => front(x, w, '#23555A', '#143639', 'CAFÉ &#160; TEAMHUB', { awn: ['#FFF3DC', '#D8403A'] }, (a) => rect(a + 14, 586, 122, 68, '#22302E') + T(a + 75, 602, 'Who covers?', 14, '#FFF3DC', { w: 600 }) + rep(3, j => rep(7, i => rect(a + 22 + i * 15.6, 609 + j * 14, 12, 10, (i * 3 + j * 5) % 7 === 2 ? '#FFC72C' : '#5C8F8A'))), (a) => rep(3, i => P(`M${a + 22 + i * 42} 626h24v12a10 8 0 0 1 -24 0Z`, '#FFFFFF') + L(`M${a + 46 + i * 42} 630q8 0 6 7t-8 4M${a + 30 + i * 42} 618q4 -6 0 -12`, i === 1 ? '#D8403A' : '#143639', 2)) + rect(a + 12, 648, 126, 5, '#143639')),
  (x, w) => front(x, w, '#7A4C1F', '#4A2C10', 'LIBRAIRIE &#160; PYTHON', {}, (a) => rep(2, j => rect(a + 10, 612 + j * 40, 130, 4, '#4A2C10') + rep(10, i => rect(a + 14 + i * 12.6, 612 + j * 40 - 24 - (i * 7 + j * 3) % 11, 10, 24 + (i * 7 + j * 3) % 11, ['#D8403A', '#17406E', '#1F8A70', '#FFC72C', '#8E3B4C'][(i + j * 2) % 5]))), (a) => rect(a + 18, 586, 114, 64, '#141937', { rx: 4 }) + [['wage = model(x)', '#8FD0E0'], ['rows: 935', '#FFC72C'], ['errors fixed: 4', '#F28BB2']].map(([t, c], i) => T(a + 26, 605 + i * 18, t, 13.5, c, { w: 550, a: 'start' })).join('')),
];
function table(x, y) { return L(`M${x} ${y}V${y - 46}M${x - 12} ${y}h24`, INK, 3.4) + E(x, y - 48, 26, 5, '#E9E4F2') + P(`M${x - 9} ${y - 62}h14v7a7 5 0 0 1 -14 0Z`, '#fff') + L(`M${x - 48} ${y}l4 -30h22l4 30M${x - 46} ${y - 30}l-6 -34M${x + 48} ${y}l-4 -30h-22l-4 30M${x + 46} ${y - 30}l6 -34`, '#C8342B', 3.2); }
function metro(x) {
  const g = '#2F7A5C', d = '#1F5A44', y = 706; let s = '';
  s += L(`M${x} ${y}C${x - 2} 600 ${x - 20} 540 ${x + 8} 470Q${x + 30} 430 ${x + 60} 440M${x + 270} ${y}C${x + 272} 600 ${x + 290} 540 ${x + 262} 470Q${x + 240} 430 ${x + 210} 440`, g, 8) + P(`M${x + 44} 452q14 -34 34 -22q4 20 -12 32Z`, '#F2863A') + P(`M${x + 226} 452q-14 -34 -34 -22q-4 20 12 32Z`, '#F2863A');
  s += P(`M${x + 8} 494Q${x + 135} 452 ${x + 262} 494V540Q${x + 135} 500 ${x + 8} 540Z`, '#F2E3A0') + P(`M${x + 8} 494Q${x + 135} 452 ${x + 262} 494V540Q${x + 135} 500 ${x + 8} 540Z`, 'none', { stroke: d, 'stroke-width': 4 }) + `<path id="mtr" d="M${x + 16} 526Q${x + 135} 486 ${x + 254} 526" fill="none"/><text font-size="29" fill="${d}" style="font-weight:700;letter-spacing:.06em"><textPath href="#mtr" startOffset="50%" text-anchor="middle">MÉTROPOLITAIN</textPath></text>`;
  s += rep(5, i => P(`M${x + 14 + i * 50} ${y}V614Q${x + 38 + i * 50} 588 ${x + 60 + i * 50} 614V${y}Z`, 'none', { stroke: g, 'stroke-width': 4 }) + P(`M${x + 24 + i * 50} 690V640Q${x + 37 + i * 50} 622 ${x + 50 + i * 50} 640V690Z`, d, { opacity: .8 }) + C(x + 37 + i * 50, 656, 7, '#F2E3A0'));
  return s;
}
function skema(x) {
  let s = rect(x, 360, 420, 340, '#222C66') + rep(4, r => rep(7, c => rect(x + 12 + c * 58, 376 + r * 62, 50, 50, (r * 7 + c * 5) % 4 ? (r + c) % 3 ? '#FFD98A' : '#F4B96A' : '#34408A') + ((r * 7 + c * 5) % 4 ? rect(x + 12 + c * 58, 406 + r * 62, 50, 20, '#B9803E', { opacity: .45 }) : ''))) + rect(x - 10, 350, 440, 14, '#3A469A') + rect(x + 130, 630, 160, 70, '#FFE9B4') + L(`M${x + 183} 630v70M${x + 237} 630v70`, '#222C66', 4) + rect(x + 120, 620, 180, 12, '#3A469A');
  // the lit totem outside
  return s + rect(x + 446, 470, 84, 236, '#0C1026', { rx: 3 }) + `<text transform="translate(${x + 503} 694) rotate(-90)" font-size="50" fill="#FFFFFF" style="font-weight:800;font-stretch:108%;letter-spacing:.05em">SKEMA</text>`;
}
export const shopX = i => B0 + i * BW + BW / 2 - 3;
export const cross = { x: shopX(2) + 176, y: 440, w: 84, h: 84, cls: 'cross', svg: `<path d="M28 2H56V28H82V56H56V82H28V56H2V28H28Z" fill="#0E3D2A" stroke="#3DF09A" stroke-width="4"/><text x="42" y="49" text-anchor="middle" font-size="19" fill="#3DF09A" style="font-weight:800">+2.2°</text>` };
export const eiffelSpark = [];
export default {
  id: 'paris', name: 'SKEMA', x: 16900, w: 4870, arrive: 900, wind: .25,
  far: { w: 2600, p: .32, svg: () => {
    let s = P('M0 900V600Q300 560 620 590T1300 560Q1500 500 1700 566T2600 590V900Z', '#3A3A78');
    s += rep(17, i => { const r = rnd(i * 7 + 2); r(); const x = 60 + i * 34 + r() * 14, h = 60 + r() * 120, w = 24 + r() * 16; return rect(x, 594 - h, w, h + 20, i % 2 ? '#3A3A78' : '#44448A') + rep(Math.floor(h / 14), k => rect(x + 4, 600 - h + k * 14, w - 8, 3, '#FFD98A', { opacity: r() > .5 ? .7 : .15 })); });
    s += P('M1470 540h150v-40h-16q-2 -60 -59 -86q-57 26 -59 86h-16Z', '#6A63A8') + P('M1470 540v-70q16 -34 32 0v70ZM1588 540v-70q16 -34 32 0v70Z', '#7C75BA') + L('M1545 414v-22', '#7C75BA', 4);
    s += eiffel(1010, 660, 392, '#F4B340');
    return s;
  } },
  main: () => {
    let s = metro(420);
    // the quay: balustrade and two plane trees, with the tower behind
    s += tree(800, 704, 220, ['#2C4A5E', '#3A5F70', '#203848'], '#191C3E', 9) + rect(730, 640, 470, 12, ST3) + rect(730, 690, 470, 14, ST2) + rep(28, i => P(`M${738 + i * 16.6} 690q-3 -14 2 -22q-4 -10 0 -16h6q4 6 0 16q5 8 2 22Z`, ST)) + [724, 954, 1188].map(a => rect(a, 630, 22, 74, ST3) + rect(a - 4, 624, 30, 9, ST3)).join('') + skema(1230);
    s += L('M1800 704V560M1900 704V560', INK, 6) + rect(1770, 540, 160, 64, '#1F5A38') + rect(1775, 545, 150, 54, '#1D3F93') + rect(1775, 545, 150, 54, 'none', { stroke: '#FFF8EA', 'stroke-width': 2.5 }) + T(1850, 567, 'RUE', 16, '#FFF8EA', { w: 600, ls: .08 }) + T(1850, 590, 'DES PROJETS', 20, '#FFF8EA', { w: 700 });
    const lit = [[0, 3, 6, 9], [1, 2, 7], [4, 5, 8], [0, 6, 7], [2, 3, 9], [1, 5, 8]];
    s += SHOPS.map((sh, i) => block(i, sh, lit[i])).join('');
    s += rect(0, 698, 4870, 16, '#A9A4C4') + rect(0, 712, 4870, 190, '#3C3F66') + rect(0, 712, 4870, 6, '#C9C4DE');
    // setts, with window light on them
    s += rep(3, j => rep(81, i => L(`M${i * 60 + j * 22} ${736 + j * 36}q16 -8 32 0`, '#53578A', 2.4))) + SHOPS.map((_, i) => poly([[B0 + i * BW + 40, 716], [B0 + i * BW + 424, 716], [B0 + i * BW + 440, 830], [B0 + i * BW + 24, 830]], '#FFD98A', { opacity: .12 })).join('');
    s += [B0 - 18, B0 + BW * 2 - 4, B0 + BW * 4 - 4].map(x => lampParis(x, 716) + C(x, 440, 46, '#FFD98A', { opacity: .16 })).join('') + table(shopX(4) - 168, 722) + table(shopX(4) + 170, 722) + tree(330, 708, 270, ['#2C4A5E', '#3A5F70', '#203848'], '#191C3E', 5);
    return s;
  },
  fore: () => {
    let s = P('M0 900V866Q1217 857 2435 866T4870 866V900Z', '#191C3E');
    // colonne Morris
    const x = 150; s += rect(x - 12, 846, 244, 34, '#12351F') + rect(x, 470, 220, 380, '#1F5A38') + rect(x + 12, 500, 196, 320, '#FFF3DC') + rect(x + 22, 510, 176, 148, '#D8403A') + T(x + 110, 578, 'PARIS', 56, '#FFF3DC', { w: 800, wd: 90 }) + T(x + 110, 612, '1er septembre', 21, '#FFC72C', { w: 600 }) + T(x + 110, 638, '2026', 21, '#FFC72C', { w: 600 }) + rect(x + 22, 668, 176, 142, '#17406E') + T(x + 110, 708, 'SKEMA', 34, '#FFF3DC', { w: 800 }) + T(x + 110, 738, 'MSc Finance durable', 16, '#FFF3DC', { w: 550 }) + T(x + 110, 760, '& Fintech', 16, '#FFF3DC', { w: 550 }) + T(x + 110, 792, '2026 – 2027', 17, '#FFC72C', { w: 650 });
    s += P(`M${x - 18} 474Q${x - 14} 452 ${x + 110} 446Q${x + 234} 452 ${x + 238} 474Z`, '#12351F') + P(`M${x + 18} 450Q${x + 30} 396 ${x + 110} 384Q${x + 190} 396 ${x + 202} 450Z`, '#1F5A38') + L(`M${x + 110} 384v-28`, '#12351F', 6) + C(x + 110, 352, 7, '#FFC72C') + rep(11, i => rect(x - 14 + i * 23, 474, 10, 12, '#1F5A38'));
    return s;
  },
  swap: [{ x: 262, to: 'paris' }],
};
