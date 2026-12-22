import { coach, lift } from './vehicles.js';
import { f, rnd, rect, poly, P, L, C, E, G, T, rep, tree, bush, cloud, stationBoard, lampTwin } from './draw.js';
const INK = '#16264A';
function hostel(x) { // white frame, red louvred balconies
  const y = 700, W = 640, fl = 98; let s = rect(x, y - fl * 4, W, fl * 4, '#EFF3F5') + rect(x - 10, y - fl * 4 - 14, W + 20, 16, '#CFD8DF');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const a = x + 8 + c * 79, b = y - fl * (r + 1) + 10; s += rect(a, b, 71, fl - 14, '#39506F') + rect(a, b, 71, 22, '#22365A') + rect(a + 8, b + 14, 24, 56, '#5A3A33') + rect(a + 40, b + 18, 24, 30, '#7FB2D0') + (r ? rect(a, b + 46, 71, fl - 60, '#C8412F') + rep(5, i => rect(a, b + 49 + i * 7.4, 71, 2.4, '#9D2E20')) : ''); }
  s += rep(9, i => rect(x + i * 79, y - fl * 4, 8, fl * 4, '#FFFFFF') + rect(x + i * 79 + 5.5, y - fl * 4, 2.5, fl * 4, '#C2CDD6'));
  s += rep(5, i => rect(x - 4, y - fl * i - 4, W + 8, 7, '#FFFFFF'));
  s += [[1, 2, '#F2A71B'], [2, 5, '#4EA08A'], [3, 1, '#E77BA1'], [1, 6, '#F4F4F0']].map(([r, c, k]) => rect(x + 24 + c * 79, y - fl * (r + 1) + 46, 24, 32, k)).join('');
  return s;
}
function academic(x) { // long concrete fins
  const y = 700; let s = rect(x, 386, 560, 314, '#D9DCD8') + rect(x - 14, 372, 588, 20, '#F4F5F1') + rect(x + 160, 330, 220, 44, '#C2C7C6');
  for (let r = 0; r < 3; r++) s += rect(x + 10, 410 + r * 94, 540, 66, '#2F5D86') + rep(27, i => rect(x + 10 + i * 20, 404 + r * 94, 6, 78, i % 2 ? '#F4F5F1' : '#E5E8E4')) + poly([[x + 10, 410 + r * 94], [x + 550, 410 + r * 94], [x + 550, 424 + r * 94], [x + 10, 424 + r * 94]], INK, { opacity: .28 });
  s += rect(x + 200, 596, 160, 104, '#22365A') + rect(x + 190, 584, 180, 16, '#F4F5F1') + rect(x + 276, 600, 5, 100, '#8FB7D2');
  return s;
}
function bike(x, y, c) { return C(x, y - 20, 20, 'none', { stroke: INK, 'stroke-width': 3 }) + C(x + 62, y - 20, 20, 'none', { stroke: INK, 'stroke-width': 3 }) + L(`M${x} ${y - 20}L${x + 20} ${y - 50}H${x + 50}L${x + 28} ${y - 20}ZM${x + 20} ${y - 50}L${x + 28} ${y - 20}M${x + 62} ${y - 20}L${x + 48} ${y - 60}H${x + 58}M${x + 18} ${y - 56}h-10h16`, c, 3.4); }
function dancer(x, y, c, d, flip, fan) {
  return G(`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`, P('M-9 -58C-14 -30 -24 -8 -26 0H26C24 -10 14 -30 9 -58Z', c), L('M-24 -6Q0 -1 24 -6', '#FFD35C', 3), L('M-20 -18Q0 -13 20 -18', d, 2.4), P('M-9 -58C-11 -74 -8 -82 0 -84C8 -82 11 -74 9 -58Z', d), L('M6 -78L24 -96L30 -116', '#B9784F', 5), L('M-6 -78L-22 -64L-10 -54', '#98593A', 5), C(0, -94, 8.6, '#B9784F'), P('M-10 -92C-12 -108 10 -110 10 -96C4 -100 -4 -100 -10 -92C-14 -80 -18 -64 -20 -50C-14 -56 -8 -70 -6 -84Z', d), fan ? P('M30 -116L12 -142A34 34 0 0 1 56 -140Z', '#FFD35C') + L('M30 -116L20 -143M30 -116L34 -148M30 -116L47 -144', '#E5532D', 2) : '');
}
function stage(x) {
  const y = 700, W = 860; let s = '';
  s += rect(x, 300, W, 400, '#150F33') + rep(30, i => rect(x + i * 29, 316, 14, 300, '#20184A'));
  // truss
  s += rect(x - 26, 288, 18, 412, '#8E97B5') + rect(x + W + 8, 288, 18, 412, '#8E97B5') + rep(20, i => L(`M${x - 25} ${300 + i * 20}l16 20M${x + W + 9} ${300 + i * 20}l16 20`, '#4D5680', 2)) + rect(x - 34, 276, W + 68, 26, '#8E97B5') + rep(46, i => L(`M${x - 30 + i * 20} 300l10 -22l10 22`, '#4D5680', 2));
  // beams
  const b = [[110, '#FF5FA2', -70], [270, '#FFD35C', -20], [430, '#62D6FF', 0], [590, '#FFD35C', 26], [750, '#FF5FA2', 70]];
  s += b.map(([d, c, o]) => poly([[x + d - 7, 322], [x + d + 7, 322], [x + d + 92 + o, 618], [x + d - 92 + o, 618]], c, { opacity: .2 })).join('') + b.map(([d, c]) => rect(x + d - 12, 300, 24, 16, '#0E0A24') + E(x + d, 320, 11, 5, c)).join('');
  s += rect(x, 616, W, 84, '#0E0A24') + rect(x, 612, W, 12, '#C68B4B') + rep(12, i => C(x + 40 + i * 72, 658, 4, '#FFD35C'));
  const cols = [['#E5342F', '#FF8A3C'], ['#F2A71B', '#D93A7C'], ['#1F9E8F', '#F2C14B'], ['#D93A7C', '#7A3FC0'], ['#2F6FD0', '#F06AA0'], ['#F26B1D', '#1F9E8F'], ['#7A3FC0', '#F2A71B']];
  s += cols.map(([c, d], i) => dancer(x + 150 + i * 94, 614 - (i % 2) * 2, c, d, i > 3, i % 2 === 0)).join('');
  // speakers
  s += [x + 18, x + W - 74].map(a => rect(a, 486, 56, 126, '#0B081D') + [512, 552, 592].map(q => C(a + 28, q, 15, '#2A2358') + C(a + 28, q, 6, '#0B081D')).join('')).join('');
  return s;
}
function aashray(x) {
  let s = rect(x, 470, 470, 230, '#FFE08A') + poly([[x, 470], [x + 150, 470], [x + 90, 700], [x, 700]], '#F2C14B', { opacity: .7 }) + rect(x - 12, 456, 494, 18, '#E5532D') + rect(x, 640, 470, 60, '#2E8BC0');
  // painted mural: sun, hills, hand prints
  s += C(x + 72, 548, 26, '#F26B1D') + rep(10, i => L(`M${f(x + 72 + Math.cos(i * .628) * 34)} ${f(548 + Math.sin(i * .628) * 34)}L${f(x + 72 + Math.cos(i * .628) * 46)} ${f(548 + Math.sin(i * .628) * 46)}`, '#F26B1D', 4)) + P(`M${x} 640Q${x + 50} 586 ${x + 104} 628T${x + 190} 640Z`, '#3C9A63');
  s += [[220, '#D93A7C'], [262, '#2E8BC0'], [304, '#3C9A63']].map(([d, c]) => G(`translate(${x + d} 560)`, P('M-9 12C-12 0 -11 -4 -9 -4V-20C-9 -24 -4 -24 -4 -20V-6V-25C-4 -29 1 -29 1 -25V-6V-23C1 -27 6 -27 6 -23V-4V-17C6 -21 11 -21 11 -17V2C11 12 6 18 0 18C-5 18 -7 16 -9 12ZM-9 8L-17 -1C-20 -5 -15 -8 -13 -5Z', c))).join('');
  s += rect(x + 352, 540, 84, 160, '#8C4632') + rect(x + 360, 548, 68, 152, '#2A1C2C') + rect(x + 190, 482, 250, 34, '#17406E') + T(x + 315, 506, 'AASHRAY, CHANDIGARH', 18, '#FFF3D6', { w: 650 });
  return s;
}
const kid = (x, y, c, b, h, s = 1) => G(`translate(${x} ${y}) scale(${s})`, L('M-5 0V-26M6 0V-26', '#7A4A33', 6), P('M-11 -22L-9 -56Q0 -62 9 -56L11 -22Z', c), rect(-19, -54, 13, 26, b, { rx: 4 }), C(1, -70, 11, '#A9683F'), P(h ? 'M-11 -70A12 12 0 0 1 12 -74C6 -78 -2 -78 -6 -66L-8 -58C-14 -58 -12 -66 -11 -70Z' : 'M-11 -70A12 12 0 0 1 13 -72C6 -76 -4 -76 -8 -66Z', '#1B1014'), h ? C(-13, -78, 5, '#1B1014') : '');

export default {
  id: 'mohali', name: 'College', x: 4420, w: 4080,
  far: { w: 2300, p: .34, svg: () => {
    let s = P('M0 900V600L180 520L300 570L470 470L620 560L800 500L960 572L1150 480L1330 566L1500 516L1700 580L1900 498L2090 576L2300 530V900Z', '#B9D5E6', { opacity: .75 }); // Shivalik hills
    s += P('M0 900V650Q300 612 640 640T1300 628T2300 640V900Z', '#8FBFA6') + rep(26, i => { const r = rnd(i + 40); r(); const x = i * 92 + r() * 40; return E(x, 646, 40 + r() * 30, 30 + r() * 22, i % 2 ? '#7DB197' : '#8FBFA6'); });
    return s;
  } },
  main: () => {
    let s = rect(0, 690, 4200, 24, '#E4E1D6') + rect(0, 712, 4200, 190, '#59647F') + rect(0, 846, 4200, 60, '#434E6A');
    s += rep(30, i => rect(i * 60, 712, 30, 9, i % 2 ? '#17171C' : '#FFC72C')) + rep(9, i => rect(980 + i * 26, 726, 15, 112, '#EDF0F4', { transform: `skewX(-14)`, 'transform-origin': `${980 + i * 26} 800` }));
    s += tree(250, 704, 400, ['#2C7A4B', '#3C9A63', '#1F5B3A'], '#5A4238', 2) + academic(330) + tree(930, 704, 340, ['#2C7A4B', '#3C9A63', '#1F5B3A'], '#5A4238', 7) + hostel(1010) + tree(1700, 706, 360, ['#23683F', '#31865A', '#18492D'], '#5A4238', 9);
    s += bush(330, 706, 560, 42, '#1F5B3A', 12) + bush(1010, 706, 300, 34, '#2C7A4B', 3) + [300, 780, 1250, 1690].map(x => lampTwin(x, 716)).join('') + bike(1350, 716, '#E5532D') + bike(1440, 716, '#2E8BC0') + bike(1520, 716, '#F2A71B');
    s += stationBoard(24, 704, ['ਮੋਹਾਲੀ &#160; मोहाली', 'MOHALI'], 'IISER, 2020 to 2025', 300);
    s += stage(1810);
    s += tree(2770, 706, 250, ['#2C7A4B', '#3C9A63', '#1F5B3A'], '#5A4238', 14) + aashray(2860) + rep(7, i => kid(2790 + i * 40 + (i > 4 ? 190 : 0), 716, ['#E5342F', '#2E8BC0', '#F2A71B', '#3C9A63', '#D93A7C'][i % 5], ['#F2A71B', '#D93A7C', '#2E8BC0'][i % 3], i % 2, .92)) + rep(8, i => kid(2814 + i * 41 + (i > 4 ? 130 : 0), 732, ['#3C9A63', '#F2A71B', '#D93A7C', '#2E8BC0', '#E5342F'][i % 5], ['#E5342F', '#2E8BC0', '#F2A71B'][i % 3], (i + 1) % 2));
    return s;
  },
  fore: () => {
    let s = P('M0 900V866Q1050 857 2100 866T4200 866V900Z', '#22304F');
    // fest crowd
    s += rep(21, i => { const r = rnd(i * 13 + 5); r(); const x = 1760 + i * 48, h = 18 + r() * 26; const up = r() > .45; return P(`M${f(x - 26)} 902Q${f(x - 24)} ${f(866 - h)} ${f(x)} ${f(862 - h)}Q${f(x + 24)} ${f(866 - h)} ${f(x + 26)} 902Z`, '#0E0A24') + C(x, 848 - h, 14, '#0E0A24') + (up ? L(`M${f(x + 14)} ${f(872 - h)}L${f(x + 24)} ${f(838 - h)}L${f(x + 18 + r() * 12)} ${f(806 - h)}`, '#0E0A24', 8) : ''); });
    s += lift(coach(3470, 'MOHALI &#8594; VARANASI'));
    return s;
  },
  lights: [{ x: 1740, w: 980 }],
  swap: [{ x: 3790, to: 'lab' }],
};
