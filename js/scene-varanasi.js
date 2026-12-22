import { f, rnd, rect, poly, P, L, C, E, G, T, rep, tree, bush, cloud, stationBoard } from './draw.js';
import { bus, lift } from './vehicles.js';
const INK = '#4A1F3D', MA = '#8E3B4C';
// steps rise away from the lane in eight courses
const steps = (x, w) => rep(8, i => rect(x, 690 - (i + 1) * 17, w, 17, i % 2 ? '#E0A273' : '#E8AF7E') + rect(x, 690 - (i + 1) * 17, w, 4, '#F8CE9C'));
function arch(x, y, w, h, c) { return P(`M${f(x)} ${f(y)}V${f(y - h * .62)}Q${f(x)} ${f(y - h * .86)} ${f(x + w * .28)} ${f(y - h * .9)}L${f(x + w / 2)} ${f(y - h)}L${f(x + w * .72)} ${f(y - h * .9)}Q${f(x + w)} ${f(y - h * .86)} ${f(x + w)} ${f(y - h * .62)}V${f(y)}Z`, c); }
function shikhara(x, y, w, h, c, d, flag = '#E5532D') {
  const s = (k, o) => P(`M${f(x - w / 2 * k + o)} ${f(y)}C${f(x - w / 2 * k + o)} ${f(y - h * .5 * k)} ${f(x - w * .24 * k + o)} ${f(y - h * .86 * k)} ${f(x + o)} ${f(y - h * k)}C${f(x + w * .24 * k + o)} ${f(y - h * .86 * k)} ${f(x + w / 2 * k + o)} ${f(y - h * .5 * k)} ${f(x + w / 2 * k + o)} ${f(y)}Z`, o > 0 ? d : c);
  return s(.66, w * .34) + s(.66, -w * .34) + s(1, 0) + P(`M${x} ${y - h}C${x + w * .24} ${y - h * .86} ${x + w / 2} ${y - h * .5} ${x + w / 2} ${y}H${x + w * .12}C${x + w * .16} ${y - h * .5} ${x + w * .1} ${y - h * .84} ${x} ${y - h}Z`, d) + rep(6, i => L(`M${f(x - w * .46 + i * i * .9)} ${f(y - h * (.12 + i * .115))}H${f(x + w * .46 - i * i * .9)}`, d, 2.2)) + E(x, y - h + 4, w * .13, 6, '#F2C14B') + L(`M${x} ${y - h}v-34`, INK, 2.6) + P(`M${x} ${y - h - 34}l34 9l-34 11Z`, flag) + arch(x - w * .12, y, w * .24, h * .3, INK);
}
function palace(x, y, w, h, c, d, n, seed) {
  const r = rnd(seed); let s = rect(x, y - h, w, h, c) + poly([[x, y - h], [x + w * .3, y - h], [x + w * .16, y], [x, y]], d, { opacity: .45 });
  const rows = Math.round(h / 74), ww = w / n;
  for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) s += arch(x + i * ww + ww * .24, y - 12 - k * 74, ww * .52, 52, r() > .25 ? INK : MA) + (r() > .6 ? rect(x + i * ww + ww * .2, y - 18 - k * 74, ww * .6, 12, '#F8CE9C') : '');
  s += rep(rows, k => rect(x - 5, y - 8 - k * 74, w + 10, 6, '#F8CE9C')) + rect(x - 8, y - h - 8, w + 16, 12, '#F8CE9C') + rep(Math.floor(w / 18), i => P(`M${f(x + i * 18 + 2)} ${f(y - h - 8)}v-10q7 -10 14 0v10Z`, d));
  [x + 14, x + w - 14].forEach(a => { s += rect(a - 15, y - h - 46, 30, 40, c) + arch(a - 9, y - h - 6, 18, 32, INK) + P(`M${a - 20} ${y - h - 46}Q${a} ${y - h - 86} ${a + 20} ${y - h - 46}Z`, d) + L(`M${a} ${y - h - 66}v-16`, '#F2C14B', 2.4); });
  return s;
}
const chhatri = (x, y, r, c) => L(`M${x} ${y}V${y - r * 1.5}`, INK, 3.4) + P(`M${x - r} ${y - r * 1.36}Q${x} ${y - r * 2.1} ${x + r} ${y - r * 1.36}Q${x} ${y - r * 1.12} ${x - r} ${y - r * 1.36}Z`, c) + rep(5, i => L(`M${x} ${y - r * 1.72}Q${f(x + (i - 2) * r * .3)} ${f(y - r * 1.6)} ${f(x + (i - 2) * r * .46)} ${f(y - r * 1.26)}`, '#B5632E', 1.4));
const pilgrim = (x, y, c, d, s = 1) => G(`translate(${x} ${y}) scale(${s})`, P('M-9 0C-12 -20 -12 -36 -7 -48Q0 -54 7 -48C12 -36 12 -20 9 0Z', c), P('M-7 -48Q0 -54 7 -48L9 -26L-3 -30Z', d), C(0, -58, 7.4, '#8C5638'), P('M-8 -57A8 8 0 0 1 8 -58Q0 -66 -8 -57Z', '#231318'));
function boat(x, y, w, c) { return P(`M${x} ${y - 30}Q${x + w * .08} ${y} ${x + w * .2} ${y + 4}H${x + w * .8}Q${x + w * .94} ${y} ${x + w} ${y - 34}Q${x + w * .7} ${y - 14} ${x + w * .5} ${y - 14}Q${x + w * .24} ${y - 14} ${x} ${y - 30}Z`, c) + P(`M${x + 5} ${y - 22}Q${x + w * .25} ${y - 7} ${x + w * .5} ${y - 7}Q${x + w * .75} ${y - 7} ${x + w - 5} ${y - 26}`, 'none', { stroke: '#FFE3A3', 'stroke-width': 3 }); }
function cell(x) { // microbial fuel cell, as big as a building
  const y = 700, g = '#FFF3DC'; let s = rect(x - 30, y - 46, 580, 46, '#7A3346') + rect(x - 40, y - 56, 600, 14, '#F8CE9C');
  const r = rnd(5);
  const jar = (a, liq, li2) => rect(a, 452, 210, 192, g, { opacity: .42 }) + rect(a, 494, 210, 150, liq) + rect(a, 494, 210, 8, li2) + rect(a, 452, 210, 192, 'none', { stroke: '#FFFFFF', 'stroke-width': 5 }) + rect(a - 8, 442, 226, 14, '#FFFFFF') + rect(a + 12, 466, 9, 160, '#FFFFFF', { opacity: .5 });
  s += jar(x, '#C9762E', '#E29A4A') + jar(x + 310, '#5FB1C9', '#8FD0E0');
  s += rect(x + 210, 520, 100, 70, g, { opacity: .5 }) + rect(x + 210, 520, 45, 70, '#C9762E') + rect(x + 265, 520, 45, 70, '#5FB1C9') + rect(x + 210, 520, 100, 70, 'none', { stroke: '#fff', 'stroke-width': 4 }) + rect(x + 253, 504, 14, 102, '#FFF8EA') + rep(5, i => L(`M${x + 254} ${514 + i * 20}l12 8`, '#E5532D', 2));
  // electrodes, microbes, protons
  s += rect(x + 96, 420, 18, 206, '#3A2433') + rect(x + 406, 420, 18, 206, '#3A2433') + rep(34, i => { const left = r() > .5, a = left ? x + 34 + r() * 52 : x + 122 + r() * 70, b = 514 + r() * 112, q = r() * 180; return `<g transform="translate(${f(a)} ${f(b)}) rotate(${f(q)})"><rect x="-8" y="-3.6" width="16" height="7.2" rx="3.6" fill="#7FBF5A"/><path d="M8 0q6 -4 10 0" stroke="#7FBF5A" stroke-width="1.6" fill="none"/></g>`; });
  s += rep(16, i => C(x + 330 + r() * 170, 512 + r() * 118, 2.6 + r() * 5, 'none', { stroke: '#E8FAFF', 'stroke-width': 1.8 })) + rep(5, i => T(x + 219 + i * 20, 561, 'H⁺', 13, '#FFF8EA', { w: 700 }));
  // wires to the bulb
  s += L(`M${x + 105} 420V366Q${x + 105} 350 ${x + 122} 350H${x + 226}M${x + 415} 420V366Q${x + 415} 350 ${x + 398} 350H${x + 294}`, INK, 4) + rect(x + 226, 342, 68, 16, INK) + T(x + 105, 688, 'ANODE', 15, '#F8CE9C', { w: 650, ls: .08 }) + T(x + 260, 688, 'MEMBRANE', 15, '#F8CE9C', { w: 650, ls: .08 }) + T(x + 415, 688, 'CATHODE', 15, '#F8CE9C', { w: 650, ls: .08 });
  return s;
}
export const bulb = { x: 1752 + 260 - 60, y: 206, w: 120, h: 140, at: 1752 + 120, svg: `<g><g class="glow"><circle cx="60" cy="66" r="58" fill="#FFF3B0" opacity=".45"/></g><path d="M60 26C38 26 26 42 26 60C26 78 42 88 46 108H74C78 88 94 78 94 60C94 42 82 26 60 26Z" fill="#FFF8EA" class="glass"/><path d="M48 70l6 -12l6 12l6 -12l6 12M54 104V74M66 104V74" stroke="#C9762E" stroke-width="3" fill="none"/><rect x="45" y="108" width="30" height="28" rx="4" fill="#4A1F3D"/><path d="M45 116h30M45 124h30" stroke="#8E3B4C" stroke-width="3"/></g>`, cls: 'bulb' };

export default {
  id: 'varanasi', name: 'Lab', x: 8500, w: 2990, arrive: 560,
  far: { w: 2000, p: .3, svg: () => {
    let s = C(1010, 420, 132, '#FFE7A0') + C(1010, 420, 100, '#FFF6CF') + cloud(860, 270, 260, '#FBC58A') + cloud(1290, 330, 240, '#FBC58A') + cloud(1500, 420, 340, '#F9B77B');
    s += P('M0 900V600H2000V900Z', '#E79A72') + rep(26, i => { const r = rnd(i + 9); r(); const h = 40 + r() * 110, w = 40 + r() * 60; return rect(i * 78, 610 - h, w, h + 20, '#E79A72') + (i % 5 === 2 ? P(`M${i * 78} ${610 - h}q${w / 2} ${-h * .9} ${w} 0Z`, '#E79A72') : ''); });
    return s;
  } },
  main: () => {
    let s = palace(330, 558, 250, 156, '#EFA06C', '#C96F52', 5, 3) + palace(600, 558, 200, 112, '#F7C988', '#D99A5C', 4, 8) + shikhara(900, 556, 130, 206, '#C9604C', '#9E4145') + shikhara(1030, 556, 92, 150, '#E88A5C', '#B95A48', '#F2A71B') + palace(1100, 558, 290, 152, '#E98C74', '#B95A58', 6, 12) + tree(1450, 566, 210, ['#56764C', '#6F8F58', '#3F5A3D'], INK, 8);
    s += palace(20, 558, 300, 120, '#D98460', '#AD5848', 6, 5);
    s += steps(0, 1560) + poly([[1560, 554], [1660, 690], [1560, 690]], '#C98558') + rect(0, 686, 3100, 28, '#D8925F') + rect(0, 712, 3100, 190, '#B8695A') + rect(0, 712, 3100, 7, '#F8CE9C') + rep(47, i => L(`M${i * 66 + (i % 2) * 20} ${740 + (i % 3) * 32}h${40 + (i * 17) % 30}`, '#A0564E', 2.4));
    s += chhatri(420, 640, 62, '#F2C14B') + chhatri(700, 676, 74, '#F7DDA8') + chhatri(1230, 640, 64, '#F2A65E') + chhatri(1380, 674, 70, '#F2C14B') + [[500, 606, '#E5532D', '#F2C14B'], [540, 606, '#FFF3DC', '#F28BB2'], [820, 640, '#F2A71B', '#E5532D'], [980, 674, '#D93A7C', '#F2C14B'], [1120, 623, '#FFF3DC', '#E5532D'], [1290, 606, '#2E8BA0', '#F7DDA8'], [640, 691, '#FFF3DC', '#E8AF7E']].map(([a, b, c, d]) => pilgrim(a, b, c, d)).join('');
    s += stationBoard(60, 704, ['वाराणसी', 'VARANASI', 'وارانسی'].slice(0, 2), 'IIT (BHU), summer 2022', 290);
    // lab wall and cell
    s += rect(1690, 396, 24, 304, '#F8CE9C') + rect(2322, 396, 24, 304, '#F8CE9C') + cell(1752) + tree(2470, 704, 300, ['#56764C', '#6F8F58', '#3F5A3D'], INK, 18) + tree(2900, 704, 330, ['#4C6B45', '#648552', '#38523A'], INK, 22);
    return s;
  },
  fore: () => {
    let s = P('M0 900V826Q775 816 1550 826T3100 826V900Z', '#6E3A5E') + rep(36, i => L(`M${i * 88 + (i % 3) * 20} ${836 + (i % 2) * 8}q18 -6 36 0`, '#F2A65E', 2.4, { opacity: .6 }));
    return s + boat(240, 840, 260, '#2E6F8A') + boat(760, 844, 300, '#C9604C') + boat(1240, 838, 230, '#3F7A5A') + lift(bus(2440, 'VARANASI &#8594; RAIPUR'));
  },
  swap: [{ x: 2740, to: 'kurta' }],
};
