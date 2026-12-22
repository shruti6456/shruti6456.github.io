import { truck, lift } from './vehicles.js';
import { f, rnd, rect, poly, P, L, C, E, G, T, rep, tree, palm, bush, cloud, stationBoard, milestone } from './draw.js';

const INK = '#1B2440';
// one colony house: porch, balcony, tank, grilles
function house(x, w, h, c, shade, trim, seed) {
  const r = rnd(seed), y = 700, t = y - h, fl = h / 2;
  let s = rect(x, t, w, h, c) + poly([[x, t], [x + w * .34, t], [x + w * .2, y], [x, y]], shade, { opacity: .55 });
  s += rect(x - 8, t - 10, w + 16, 12, trim) + rect(x, t - 30, w, 20, c) + rep(Math.floor(w / 16), i => rect(x + 6 + i * 16, t - 26, 7, 14, shade)) + rect(x - 4, t - 34, w + 8, 6, trim);
  // roof tank and dish
  s += rect(x + w * .62, t - 78, 46, 44, INK) + E(x + w * .62 + 23, t - 78, 23, 6, '#34406A') + rep(3, i => L(`M${f(x + w * .62)} ${f(t - 68 + i * 10)}h46`, '#34406A', 1.6));
  // upstairs: door to balcony and two windows
  const win = (a, b, ww, hh) => rect(a - 4, b - 4, ww + 8, hh + 8, trim) + rect(a, b, ww, hh, '#2A4668') + poly([[a, b], [a + ww, b], [a, b + hh * .8]], '#4B7394') + rep(Math.floor(ww / 9), i => L(`M${f(a + 6 + i * 9)} ${f(b)}v${hh}`, '#F3F0E6', 1.2)) + L(`M${f(a)} ${f(b + hh * .33)}h${ww}M${f(a)} ${f(b + hh * .66)}h${ww}`, '#F3F0E6', 1.2) + rect(a - 10, b - 14, ww + 20, 7, trim);
  s += win(x + w * .1, t + 34, 56, 64) + win(x + w * .72, t + 34, 50, 64);
  s += rect(x + w * .4, t + 26, 50, fl - 26, '#7A3B2E') + L(`M${f(x + w * .4 + 25)} ${f(t + 26)}v${f(fl - 26)}`, '#55261E', 2);
  s += rect(x + w * .3, t + fl - 8, w * .38, 10, trim) + rep(Math.floor(w * .38 / 10), i => rect(x + w * .3 + 3 + i * 10, t + fl - 42, 3.4, 34, trim)) + rect(x + w * .3 - 3, t + fl - 46, w * .38 + 6, 6, trim);
  s += poly([[x + w * .3, t + fl + 2], [x + w * .68, t + fl + 2], [x + w * .64, t + fl + 26], [x + w * .3, t + fl + 26]], INK, { opacity: .18 });
  // downstairs
  s += win(x + w * .08, t + fl + 44, 62, 62) + rect(x + w * .42, t + fl + 36, 58, fl - 36, '#8C4632') + rect(x + w * .42 + 6, t + fl + 44, 46, fl - 52, '#A65A3F') + C(x + w * .42 + 46, t + fl + 92, 2.6, '#F2C14B');
  s += L(`M${f(x + w * .42 - 4)} ${f(t + fl + 34)}q15 12 33 0q16 12 33 0`, '#F2A71B', 4) + rep(6, i => C(x + w * .42 - 2 + i * 13, t + fl + 39 + (i % 2) * 3, 3.6, i % 2 ? '#E5532D' : '#F2A71B'));
  s += win(x + w * .72, t + fl + 44, 50, 62);
  return s;
}
const wall = (x, w, h, c, cap, shade) => rect(x, 700 - h, w, h, c) + rect(x - 2, 694 - h, w + 4, 8, cap) + rep(Math.floor(w / 74), i => rect(x + 14 + i * 74, 712 - h, 46, h - 22, shade));
function scooter(x, y) {
  return C(x, y - 15, 15, '#1A1C28') + C(x, y - 15, 7, '#AEB7C4') + C(x + 92, y - 15, 15, '#1A1C28') + C(x + 92, y - 15, 7, '#AEB7C4')
    + P(`M${x - 20} ${y - 22}C${x - 22} ${y - 48} ${x - 4} ${y - 56} ${x + 34} ${y - 54}L${x + 36} ${y - 30}H${x + 58}C${x + 66} ${y - 50} ${x + 70} ${y - 70} ${x + 68} ${y - 86}L${x + 80} ${y - 88}C${x + 84} ${y - 60} ${x + 90} ${y - 44} ${x + 108} ${y - 34}C${x + 96} ${y - 34} ${x + 76} ${y - 30} ${x + 72} ${y - 16}H${x + 18}C${x + 18} ${y - 34} ${x - 12} ${y - 36} ${x - 20} ${y - 22}Z`, '#EEF2F6')
    + P(`M${x - 18} ${y - 56}C${x - 6} ${y - 66} ${x + 26} ${y - 66} ${x + 38} ${y - 58}L${x + 34} ${y - 53}H${x - 12}Z`, '#1A1C28') + L(`M${x + 72} ${y - 86}L${x + 60} ${y - 96}M${x + 78} ${y - 88}L${x + 70} ${y - 106}`, '#1A1C28', 3.6) + C(x + 69, y - 111, 6, '#1A1C28') + C(x + 84, y - 74, 4.4, '#FFE29A');
}
function dog(x, y) {
  return P(`M${x} ${y}C${x - 4} ${y - 26} ${x + 8} ${y - 44} ${x + 22} ${y - 56}C${x + 22} ${y - 70} ${x + 34} ${y - 78} ${x + 44} ${y - 74}C${x + 50} ${y - 72} ${x + 60} ${y - 68} ${x + 62} ${y - 62}C${x + 60} ${y - 56} ${x + 50} ${y - 56} ${x + 46} ${y - 54}C${x + 48} ${y - 36} ${x + 46} ${y - 18} ${x + 48} ${y}H${x + 36}V${y - 20}C${x + 32} ${y - 10} ${x + 26} ${y - 6} ${x + 26} ${y}Z`, '#E9BE7C') + P(`M${x + 30} ${y - 74}C${x + 22} ${y - 70} ${x + 22} ${y - 56} ${x + 28} ${y - 52}C${x + 34} ${y - 58} ${x + 36} ${y - 66} ${x + 36} ${y - 72}Z`, '#C8924C') + C(x + 48, y - 66, 1.9, INK) + E(x + 61, y - 64, 2.6, 2.2, INK) + L(`M${x + 26} ${y - 48}Q${x + 36} ${y - 42} ${x + 46} ${y - 48}`, '#D8403A', 4) + L(`M${x + 2} ${y - 6}Q${x - 22} ${y - 4} ${x - 26} ${y - 22}`, '#E9BE7C', 7);
}
function schoolBus(x, y) {
  const Y = '#FFB81C', D = '#E79A06';
  return P(`M${x} ${y - 22}V${y - 140}Q${x} ${y - 152} ${x + 12} ${y - 152}H${x + 298}Q${x + 316} ${y - 152} ${x + 322} ${y - 136}L${x + 334} ${y - 86}Q${x + 336} ${y - 70} ${x + 336} ${y - 22}Z`, Y)
    + rect(x, y - 76, 336, 7, INK) + rect(x, y - 62, 336, 3, INK) + rect(x, y - 34, 336, 12, D)
    + rep(6, i => rect(x + 14 + i * 43, y - 136, 36, 46, '#2A4668') + poly([[x + 14 + i * 43, y - 136], [x + 42 + i * 43, y - 136], [x + 14 + i * 43, y - 104]], '#5C86A6') + L(`M${x + 14 + i * 43} ${y - 120}h36M${x + 14 + i * 43} ${y - 106}h36`, Y, 2))
    + P(`M${x + 276} ${y - 136}H${x + 304}Q${x + 310} ${y - 136} ${x + 312} ${y - 128}L${x + 322} ${y - 90}H${x + 276}Z`, '#2A4668') + P(`M${x + 276} ${y - 136}H${x + 298}L${x + 276} ${y - 108}Z`, '#5C86A6')
    + T(x + 138, y - 44, 'SCHOOL BUS', 16, INK, { w: 750, ls: .08 }) + rect(x + 326, y - 58, 10, 12, '#FFF3C9')
    + [62, 262].map(d => C(x + d, y - 20, 24, '#1A1C28') + C(x + d, y - 20, 11, '#AEB7C4') + C(x + d, y - 20, 4, '#5B6377')).join('');
}
function dps(x) {
  const y = 700, W = 820, red = '#C0412F', redD = '#97301F', cream = '#F7E7C8';
  let s = rect(x, 400, W, 300, cream);
  // two floors of red-pillared corridor
  [400, 548].forEach((t, k) => {
    const h = 152;
    s += rect(x, t, W, h, '#E9CFA3') + rect(x, t + 22, W, h - 22, '#8F5A44') + rect(x, t + 22, W, 34, '#6E4032');
    s += rep(7, i => rect(x + 62 + i * 108, t + 62, 44, h - 62, '#5A2E22') + rect(x + 66 + i * 108, t + 66, 36, 34, '#3E6484') + (i % 2 ? '' : rect(x + 112 + i * 108, t + 70, 26, 34, '#F7E7C8', { opacity: .8 })));
    s += rep(8, i => { const a = x + 22 + i * 108; return rect(a, t + 18, 24, h - 18, red) + rect(a, t + 18, 8, h - 18, redD) + rect(a - 6, t + 14, 36, 14, redD) + poly([[a + 24, t + 28], [a + 62, t + h], [a + 24, t + h]], INK, { opacity: .16 }); });
    s += rect(x, t + h - 46, W, 5, red) + rep(Math.floor(W / 12), i => rect(x + 4 + i * 12, t + h - 42, 3, 36, red)) + rect(x, t + h - 8, W, 8, cream) + rect(x - 10, t - 4, W + 20, 20, cream) + rect(x - 10, t + 14, W + 20, 5, '#D9BB86');
  });
  // gabled gate block
  s += poly([[x + 300, 400], [x + 300, 372], [x + 415, 322], [x + 530, 372], [x + 530, 400]], red) + poly([[x + 330, 398], [x + 415, 346], [x + 500, 398]], cream) + C(x + 415, 380, 12, '#1B5140') + C(x + 415, 380, 6, '#F2C14B');
  s += rect(x + 250, 526, 330, 42, '#1B5140') + T(x + 415, 555, 'DELHI PUBLIC SCHOOL', 25, '#FFF3D6', { w: 650 });
  // flag
  s += rect(x + W + 46, 330, 5, 370, '#E7EDF5') + rect(x + W + 30, 690, 37, 10, '#D9BB86') + P(`M${x + W + 51} 334q30 -10 56 2t34 0v48q-12 10 -34 0t-56 -2Z`, '#F58A1F') + P(`M${x + W + 51} 350q30 -10 56 2t34 0v16q-12 10 -34 0t-56 -2Z`, '#fff') + P(`M${x + W + 51} 366q30 -10 56 2t34 0v17q-12 10 -34 0t-56 -2Z`, '#138A45') + C(x + W + 96, 361, 5, 'none', { stroke: '#1B3C8C', 'stroke-width': 1.6 });
  return s;
}
function site(x) {
  const con = '#B9B4AC', conD = '#938D86', y = 700; let s = '';
  // tower crane, kept under the text line
  const cx = x + 560, J = 336; s += rep(14, i => L(`M${cx} ${y - i * 27}l26 -27M${cx + 26} ${y - i * 27}l-26 -27M${cx} ${y - i * 27}h26`, '#E5932A', 2.4)) + L(`M${cx} ${y}V${J - 12}M${cx + 26} ${y}V${J - 12}`, '#E5932A', 4.4);
  s += L(`M${cx - 130} ${J}H${cx + 330}M${cx - 130} ${J - 20}H${cx + 300}L${cx + 330} ${J}M${cx + 13} ${J - 48}L${cx + 290} ${J - 20}M${cx + 13} ${J - 48}L${cx - 126} ${J - 20}M${cx} ${J - 10}L${cx + 13} ${J - 48}L${cx + 26} ${J - 10}`, '#E5932A', 3.4) + rep(20, i => L(`M${cx - 122 + i * 21} ${J}l10 -20l11 20`, '#E5932A', 1.8)) + rect(cx - 132, J, 44, 34, conD) + rect(cx + 28, J - 4, 26, 32, '#F4F4F0') + rect(cx + 32, J + 2, 18, 14, '#2A4668');
  s += L(`M${cx + 224} ${J}V440`, INK, 1.8) + rect(cx + 186, 450, 78, 13, '#8C4632') + rect(cx + 192, 463, 66, 10, '#A65A3F') + L(`M${cx + 224} 438L${cx + 188} 452M${cx + 224} 438L${cx + 262} 452`, INK, 1.8);
  // concrete frame, three floors, rebar on top
  for (let k = 0; k < 3; k++) { const t = y - 106 * (k + 1), w = 470 - k * 0; s += rect(x, t + 14, w, 92, k === 0 ? '#5E6A86' : '#7886A3', { opacity: .55 }) + rect(x - 8, t, w + 16, 15, con) + rect(x - 8, t + 11, w + 16, 5, conD) + rep(6, i => rect(x + i * 90, t + 14, 19, 92, con) + rect(x + i * 90, t + 14, 7, 92, conD)); if (k < 2) s += rep(3 - k, i => rep(5, j => rep(5, q => rect(x + 109 + i * 90 - 88 + q * 14.6 + (j % 2) * 4, t + 97 - j * 10, 13, 8.6, (q + j) % 3 ? '#C4573B' : '#B04A30')))); }
  s += rep(6, i => L(`M${x + 4 + i * 90} ${y - 318}v-34M${x + 10 + i * 90} ${y - 318}v-40M${x + 16 + i * 90} ${y - 318}v-32`, '#8A4B32', 2.2));
  // bamboo scaffold
  s += rep(5, i => L(`M${x + 300 + i * 46} ${y}V${y - 300}`, '#C69A4B', 4)) + rep(5, i => L(`M${x + 288} ${y - 46 - i * 58}H${x + 500}`, '#C69A4B', 3.4)) + L(`M${x + 300} ${y}L${x + 484} ${y - 290}M${x + 484} ${y}L${x + 300} ${y - 290}`, '#A77F38', 2.6) + rect(x + 292, y - 170, 204, 7, '#8A6A30');
  // worker on the planks
  s += G(`translate(${x + 390} ${y - 170})`, P('M-8 0V-30L-11 -52H11L8 -30V0H2V-26H-2V0Z', '#2F4B7C'), P('M-12 -52C-12 -64 12 -64 12 -52L10 -34H-10Z', '#F2A71B'), C(0, -70, 8, '#8C5638'), P('M-11 -72A11 10 0 0 1 11 -72H14V-69H-11Z', '#F4F4F0'), L('M9 -56L26 -44', '#F2A71B', 5));
  // board
  s += rect(x + 22, y - 128, 8, 128, INK) + rect(x + 238, y - 128, 8, 128, INK) + rect(x + 4, y - 206, 262, 92, '#17406E') + rect(x + 10, y - 200, 250, 80, 'none', { stroke: '#FFF3D6', 'stroke-width': 2 }) + T(x + 135, y - 168, 'M/S ANIL CONSTRUCTIONS', 19.5, '#FFF3D6', { w: 700 }) + T(x + 135, y - 141, 'RAIPUR, CHHATTISGARH', 13, '#FFC72C', { w: 550, ls: .06 });
  // mixer, bricks, sand
  s += P(`M${x + 596} ${y}Q${x + 650} ${y - 54} ${x + 712} ${y}Z`, '#E3BE7A') + P(`M${x + 596} ${y}Q${x + 630} ${y - 40} ${x + 654} ${y - 34}L${x + 640} ${y}Z`, '#C99F58');
  s += rep(4, j => rep(7 - j, q => rect(x + 734 + q * 19 + j * 9, y - 10 - j * 10, 17.6, 9, (q * 2 + j) % 3 ? '#C4573B' : '#A8442B')));
  return s;
}

export default {
  id: 'raipur', name: 'School', x: 0, w: 4940,
  far: { w: 2500, p: .34, svg: () => {
    const c = '#A9CFCB', d = '#93BFBD', r = rnd(8); let s = P('M0 900V640Q220 596 470 632T980 612T1500 634T2020 606T2500 630V900Z', c);
    s += rep(22, i => { const x = 30 + i * 112 + r() * 40, h = 40 + r() * 96, w = 46 + r() * 50; return rect(x, 632 - h, w, h + 40, i % 3 ? c : d) + (i % 4 === 0 ? rect(x + w * .3, 632 - h - 20, 20, 20, d) : '') + rep(Math.floor(h / 26), k => rect(x + 8, 642 - h + k * 24, w - 16, 4, '#BBDBD5')); });
    s += [260, 900, 1480, 2130].map((x, i) => palm(x, 640, 150 + i * 12, d, d)).join('');
    // temple
    s += P('M1180 640V560H1290V640ZM1196 560Q1200 480 1235 438Q1270 480 1274 560Z', d) + L('M1235 438V404', d, 4) + P('M1235 406l30 8l-30 10Z', '#F0A15E');
    return s;
  } },
  main: () => {
    let s = rect(0, 690, 4940, 24, '#D9A66A') + rect(0, 712, 4940, 190, '#6C7690') + rect(0, 712, 4940, 8, '#EAD9B8');
    s += rect(0, 846, 4940, 60, '#4F5A76');
    s += rep(36, i => rect(40 + i * 138, 757, 74, 5, '#F4F4F0', { opacity: .55 }));
    // hero: low boundary wall, bougainvillea, gate
    s += palm(60, 700, 330, '#1F5B4A', '#6B4A3A', -20) + wall(0, 1780, 74, '#F3C9B8', '#FFF3E2', '#E9B39E') + wall(1900, 420, 74, '#F3C9B8', '#FFF3E2', '#E9B39E');
    s += bush(40, 628, 250, 46, '#2B7560', 2) + bush(560, 628, 330, 40, '#1F5B4A', 5) + bush(1080, 628, 300, 44, '#2B7560', 8) + rep(66, i => { const r = rnd(i * 77 + 3); r(); const a = [50, 575, 1095][i % 3] + r() * 270; return C(a, 596 + r() * 34, 3.4 + r() * 3.4, r() > .4 ? '#D93A7C' : '#F06AA0'); });
    s += '<g transform="translate(520 0)">';
    s += rect(1256, 560, 34, 140, '#E9B39E') + rect(1250, 552, 46, 12, '#FFF3E2') + C(1273, 542, 11, '#FFF3E2') + rect(1400, 560, 34, 140, '#E9B39E') + rect(1394, 552, 46, 12, '#FFF3E2') + C(1417, 542, 11, '#FFF3E2') + rep(10, i => rect(1294 + i * 10.6, 588, 4, 112, '#1F5B4A')) + rect(1290, 606, 110, 5, '#1F5B4A') + rect(1290, 670, 110, 5, '#1F5B4A') + dog(1216, 712);
    s += stationBoard(1470, 704, ['रायपुर', 'RAIPUR'], 'Home', 260) + '</g>';
    s += '<g transform="translate(840 0)">';
    s += house(1440, 330, 300, '#F07FA6', '#D9608C', '#FFF3E2', 5) + tree(1800, 704, 300, ['#1F5B4A', '#2B7560', '#143F34'], '#5A3A33', 4) + house(1840, 270, 246, '#F6C544', '#E0A326', '#FFF3E2', 9) + scooter(1560, 722);
    s += L('M1420 470Q1640 520 1800 440Q1960 506 2150 420', INK, 1.4) + rect(2126, 380, 9, 320, '#5B6377') + L('M2100 400h60M2106 418h48', '#5B6377', 5);
    s += dps(2180) + schoolBus(2560, 744);
    s += site(3160) + '</g>';
    return s;
  },
  fore: () => P('M0 900V866Q1235 857 2470 866T4940 866V900Z', '#2A3552') + lift(truck(4410)),
  swap: [{ x: 4710, to: 'campus' }],
};
