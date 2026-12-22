import { f, rnd, rect, poly, P, L, C, E, G, T, rep, cloud, milestone } from './draw.js';
const M = '#5B1A3C', CO = '#FF7A45', CR = '#FBF3E7', RO = '#7C2450', AU = '#2A0C1E';
// the real Sculpt logo, from design/brand/logo-files
const LOGO = '<path fill="#FBF3E7" fill-rule="evenodd" d="M0 38A38 38 0 0 1 38 0L80 0L80 22L47 22L30 39L80 39L80 62A38 38 0 0 1 42 100L0 100L0 78L33 78L50 61L0 61Z"/><path fill="#FBF3E7" fill-rule="evenodd" d="M92.5 50A50 50 0 0 1 142.5 0L168.5 0L162.5 22L150.5 22A28 28 0 0 0 122.5 50L122.5 50A28 28 0 0 0 150.5 78L162.5 78L168.5 100L142.5 100A50 50 0 0 1 92.5 50Z"/><path fill="#FBF3E7" fill-rule="evenodd" d="M181 -33.82L211 -33.82L211 30.43A11.75 11.75 0 0 0 222.75 42.18L222.75 42.18A11.75 11.75 0 0 0 234.5 30.43L234.5 -33.82L264.5 -33.82L264.5 24.43A41.75 41.75 0 0 1 222.75 66.18L222.75 66.18A41.75 41.75 0 0 1 181 24.43Z"/><rect x="181" y="66.18" width="83.5" height="33.82" fill="#FF7A45"/><path fill="#FBF3E7" fill-rule="evenodd" d="M277 -42L307 -33.82L307 100L277 100Z"/><path fill="#FBF3E7" fill-rule="evenodd" d="M319.5 0L353 0A50 50 0 0 1 403 50L403 50A50 50 0 0 1 353 100L349.5 100L349.5 131.82L319.5 140ZM349.5 22L350.5 22A25.5 25.5 0 0 1 376 47.5L376 52.5A25.5 25.5 0 0 1 350.5 78L349.5 78Z"/><path fill="#FBF3E7" fill-rule="evenodd" d="M415.5 -42L445.5 -33.82L445.5 0L475 0L475 22L445.5 22L445.5 78L475 78L475 100L455.5 100A40 40 0 0 1 415.5 60Z"/>';
function front(x) { // one long building: the shop, then the workshop
  const W = 1460; let s = rect(x, 300, W, 400, RO) + rect(x - 8, 288, W + 16, 16, '#A23A68') + rect(x, 308, W, 88, AU);
  s += T(x + 40, 364, 'Health app, opening soon', 28, CO, { w: 600, a: 'start' }) + G(`translate(${x + 434} 338) scale(.5)`, LOGO) + T(x + 990, 364, 'sculpt.cafe', 34, CR, { w: 700, a: 'start' });
  // the shop window: counter on the left, the models on the right
  s += rect(x + 30, 424, 660, 250, '#FFE4BE') + rect(x + 30, 424, 660, 30, '#FFF1DA') + rep(3, i => L(`M${x + 90 + i * 100} 424v34`, AU, 2.4) + P(`M${x + 68 + i * 100} 494q22 -38 44 0Z`, CO));
  s += rect(x + 40, 610, 270, 64, RO) + rect(x + 34, 600, 282, 12, AU) + rect(x + 52, 540, 104, 62, '#C9CFDB', { rx: 5 }) + rect(x + 64, 562, 80, 24, AU) + C(x + 76, 552, 4, CO) + rect(x + 140, 548, 20, 9, '#8E97A8') + rep(4, i => P(`M${x + 178 + i * 32} 580h22v10a9 8 0 0 1 -22 0Z`, i % 2 ? CO : '#fff'));
  s += [430, 600].map((c, i) => E(x + c, 666, 74, 10, M) + rect(x + c - 46, 434, 92, 26, i ? CO : M, { rx: 13 }) + T(x + c, 452, i ? 'Your goal' : 'Today', 16, i ? AU : CR, { w: 700 })).join('') + L(`M${x + 494} 560h34m-11 -10l11 10l-11 10`, CO, 5);
  s += rect(x + 30, 424, 660, 250, 'none', { stroke: AU, 'stroke-width': 8 }) + L(`M${x + 340} 424v250`, AU, 6);
  s += rect(x + 716, 424, 110, 276, AU) + rect(x + 730, 440, 82, 180, '#FFD9A0') + C(x + 806, 640, 4.4, CO) + rect(x + 706, 692, 130, 10, '#A23A68') + rect(x + 742, 510, 58, 30, CR) + T(x + 771, 530, 'Soon', 16, M, { w: 700 });
  s += rect(x + 848, 440, 106, 180, '#22302E') + rect(x + 848, 440, 106, 180, 'none', { stroke: '#C98A45', 'stroke-width': 6 }) + T(x + 901, 472, 'Menu', 22, CR, { w: 700 }) + ['See yourself', 'Shape your goal', 'Get a plan', 'Watch it change'].map((t, i) => T(x + 901, 506 + i * 28, t, 13, i % 2 ? CO : CR, { w: 550 })).join('');
  // the workshop: pitch cards on the wall, the site on the laptop
  s += rect(x + 990, 424, 440, 250, '#FFE4BE') + rect(x + 990, 424, 440, 20, '#FFF1DA');
  const card = (a, name, inner) => rect(x + a, 460, 116, 92, '#FFFFFF') + rect(x + a, 460, 116, 24, AU) + T(x + a + 58, 477, name, 14.5, CR, { w: 650 }) + C(x + a + 58, 456, 4.4, CO) + inner(x + a);
  s += card(1010, 'Deck', a => rect(a + 14, 496, 40, 44, M) + rect(a + 62, 496, 40, 19, CO) + rect(a + 62, 521, 40, 19, '#C9CFDB')) + card(1152, 'User survey', a => rep(3, i => rect(a + 14, 497 + i * 16, 88, 9, '#E9DCE4') + rect(a + 14, 497 + i * 16, [70, 46, 58][i], 9, i ? M : CO))) + card(1294, 'Financials', a => L(`M${a + 16} 540h84M${a + 16} 540v-44`, AU, 2.4) + L(`M${a + 22} 534l20 -8l18 2l18 -16l18 -14`, CO, 4.4));
  s += rect(x + 1040, 622, 340, 12, AU) + rect(x + 1060, 634, 12, 40, AU) + rect(x + 1348, 634, 12, 40, AU) + rect(x + 1150, 562, 104, 58, AU, { rx: 4 }) + rect(x + 1156, 568, 92, 46, M) + G(`translate(${x + 1164} 582) scale(.16)`, LOGO) + rect(x + 1138, 618, 128, 6, '#C9CFDB', { rx: 3 }) + P(`M${x + 1296} 604h20v12a9 6 0 0 1 -20 0Z`, '#fff') + rect(x + 1080, 606, 40, 6, CO) + rect(x + 1084, 612, 40, 8, CR) + rect(x + 990, 424, 440, 250, 'none', { stroke: AU, 'stroke-width': 8 });
  return s + rep(64, i => P(`M${x + i * 22.8} 396h22.8l0 14a11.4 9 0 0 1 -22.8 0Z`, i % 2 ? CR : CO));
}
// the body in the window: contour lines, no particular gender
const FIG = '<circle cx="55" cy="13" r="9.5"/><path d="M50 20h10v9h-10Z"/><path d="M35 31Q45 26 55 26T75 31Q79 40 72 54L68 68L70 84H40L42 68L38 54Q31 40 35 31Z"/><path d="M36 30Q27 32 26 44L21 66L18 86L25 88L31 68L38 46ZM74 30Q83 32 84 44L89 66L92 86L85 88L79 68L72 46Z"/><path d="M40 82H54.4L53 110L51 136H42L41 110ZM70 82H55.6L57 110L59 136H68L69 110Z"/>';
export const figure = (id, fill = '#5B1A3C', line = '#FF9A6B') => `<defs><clipPath id="${id}">${FIG}</clipPath></defs><ellipse cx="55" cy="138" rx="40" ry="7" fill="#5B1A3C"/><g fill="${fill}">${FIG}</g><g clip-path="url(#${id})" fill="none" stroke="${line}" stroke-width="1.1">${rep(24, i => `<path d="M10 ${5 + i * 5.8}Q55 ${11 + i * 5.8} 100 ${5 + i * 5.8}"/>`)}</g><path class="scanline" d="M10 8H100" stroke="#FF7A45" stroke-width="3"/>`; // 110 by 146
const model = (id, c, w, ...ink) => ({ x: c - w * .75, y: 452, w: w * 1.5, h: 219, cls: 'body3d', svg: `<g transform="scale(${w / 110 * 1.5} 1.5)">${figure(id, ...ink)}</g>` });
export const bodies = [model('fig-a', 470, 110), model('fig-b', 640, 110, CO, AU)];
const plate = (x, y, r, c) => rect(x - 5, y - r, 10, r * 2, c, { rx: 3 }) + rect(x - 5, y - r * .3, 10, r * .6, '#FBF3E7', { opacity: .35 });
function gym(x) {
  const y = 700, w = 1180; let s = rect(x, 300, w, 400, '#4A3B5C') + rep(19, j => rep(Math.ceil(w / 44), i => i * 44 + (j % 2) * 22 < w - 10 ? rect(x + i * 44 + (j % 2) * 22, 302 + j * 21, 41, 18, (i * 5 + j * 3) % 7 ? '#57466B' : '#604E76') : ''));
  s += rect(x, 288, w, 18, '#17101F') + rep(5, i => rect(x + 60 + i * 232, 306, 150, 7, '#FFF3DC') + poly([[x + 60 + i * 232, 313], [x + 210 + i * 232, 313], [x + 260 + i * 232, 690], [x + 10 + i * 232, 690]], '#FFF3DC', { opacity: .05 }));
  // neon
  s += T(x + 268, 404, 'encore une !', 60, '#FF5FA2', { w: 700, wd: 86, opacity: .35, stroke: '#FF5FA2', 'stroke-width': 12 }) + T(x + 268, 404, 'encore une !', 60, '#FFD3E6', { w: 700, wd: 86 });
  // dumbbell rack
  s += rep(3, j => rect(x + 40, 520 + j * 62, 300, 8, '#17101F') + rep(6, i => { const a = x + 54 + i * 47, b = 506 + j * 62; return rect(a, b - 5, 34, 5, '#B7B0C6') + rect(a - 3, b - 13 - j * 2, 11, 24 + j * 3, '#231A30', { rx: 2 }) + rect(a + 26, b - 13 - j * 2, 11, 24 + j * 3, '#231A30', { rx: 2 }); })) + L(`M${x + 36} 490V${y}M${x + 344} 490V${y}`, '#17101F', 9);
  // rack with a loaded bar
  const r = x + 470; s += L(`M${r} 400V${y}M${r + 250} 400V${y}M${r - 14} ${y - 4}H${r + 264}M${r} 404H${r + 250}`, '#17101F', 12) + rep(13, i => C(r, 424 + i * 20, 2.6, '#8E86A3') + C(r + 250, 424 + i * 20, 2.6, '#8E86A3')) + rect(r - 92, 506, 434, 7, '#D5D0E2') + plate(r - 44, 510, 46, '#D8403A') + plate(r - 57, 510, 46, '#2F6FD0') + plate(r - 69, 510, 30, '#FFC72C') + plate(r + 294, 510, 46, '#D8403A') + plate(r + 307, 510, 46, '#2F6FD0') + plate(r + 319, 510, 30, '#FFC72C') + rect(r - 4, 512, 24, 10, '#FF7A45') + rect(r + 230, 512, 24, 10, '#FF7A45');
  // bench, kettlebells
  s += rect(r + 52, 628, 150, 16, '#FF7A45', { rx: 6 }) + L(`M${r + 78} 644L${r + 66} ${y}M${r + 176} 644L${r + 188} ${y}`, '#17101F', 7) + [0, 1, 2].map(i => C(x + 880 + i * 46, y - 17, 17, ['#FFC72C', '#2F6FD0', '#D8403A'][i]) + L(`M${x + 870 + i * 46} ${y - 30}q10 -22 20 0`, '#231A30', 6)).join('');
  // phone on a tripod, filming
  const p = x + 1070; s += L(`M${p} 560L${p - 34} ${y}M${p} 560L${p + 34} ${y}M${p} 560V${y - 10}`, '#17101F', 5) + C(p, 516, 52, 'none', { stroke: '#FFF8EA', 'stroke-width': 10 }) + C(p, 516, 60, 'none', { stroke: '#FFF8EA', 'stroke-width': 4, opacity: .35 }) + rect(p - 19, 478, 38, 76, '#0E0A16', { rx: 6 }) + rect(p - 15, 484, 30, 64, '#6B4F86');
  return s;
}
export const rec = { x: 1560 + 1070 - 7, y: 490, w: 14, h: 14, cls: 'rec', svg: '<circle cx="7" cy="7" r="5" fill="#FF3B3B"/>' };
const pillar = x => rect(x, 250, 190, 640, '#E9E2EF') + rep(30, j => rep(5, i => { const a = x + i * 48 - (j % 2) * 24, w = 44; const l = Math.max(a, x), r = Math.min(a + w, x + 190); return r > l ? rect(l, 252 + j * 21.4, r - l, 18.4, (i + j * 3) % 5 ? '#D6CCE0' : '#C9BDD6') : ''; })) + rect(x, 250, 190, 640, AU, { opacity: .22 });

export const sculpt = {
  id: 'sculpt', name: 'Sculpt', x: 21160, w: 2880, arrive: 420,
  main: () => {
    let s = front(40) + gym(1560);
    s += '<defs><linearGradient id="rd1"><stop stop-color="#3C3F66"/><stop offset=".5" stop-color="#3A1430"/></linearGradient><linearGradient id="rd2"><stop stop-color="#A9A4C4"/><stop offset=".5" stop-color="#A23A68"/></linearGradient><linearGradient id="rd3"><stop stop-color="#C9C4DE"/><stop offset=".5" stop-color="#C65A86"/></linearGradient></defs>' + rect(-1, 698, 1561, 16, 'url(#rd2)') + rect(-1, 712, 1561, 190, 'url(#rd1)') + rect(-1, 712, 1561, 6, 'url(#rd3)') + rep(3, j => rep(26, i => L(`M${i * 60 + j * 22} ${736 + j * 36}q16 -8 32 0`, '#5B2448', 2.4))) + poly([[70, 716], [730, 716], [780, 850], [20, 850]], '#FFD9A0', { opacity: .13 }) + poly([[1030, 716], [1470, 716], [1510, 850], [990, 850]], '#FFD9A0', { opacity: .13 });
    s += rect(1560, 698, 1180, 204, '#241A30') + rect(1560, 698, 1180, 6, '#FF7A45') + rep(40, i => L(`M${1570 + i * 30} ${716 + (i * 29) % 120}h5`, '#FF7A45', 2.6, { opacity: .6 }));
    s += rect(2740, 698, 140, 204, '#8CA7B0') + rect(2740, 300, 14, 400, '#17101F');
    return s;
  },
  fore: () => P('M0 900V866H2880V900Z', '#17101F') + pillar(1497) + pillar(2690),
  swap: [{ x: 1600, to: 'gym' }, { x: 2785, to: 'suit' }],
};
export const end = {
  id: 'next', name: 'Next', x: 23480, w: 2300, arrive: 420, wind: .35,
  far: { w: 2600, p: .26, svg: () => C(1500, 560, 190, '#FFF3C2') + C(1500, 560, 150, '#FFFBE6') + cloud(1190, 330, 300, '#FFF6DC') + cloud(1740, 330, 300, '#FFF6DC') + P('M0 900V610Q420 560 860 604T1660 590T2600 612V900Z', '#F3B562') },
  main: () => {
    let s = P('M0 900V650Q420 610 860 652T2300 640V900Z', '#5FA27A') + P('M0 900V680Q420 660 860 684T2300 676V900Z', '#478C66') + rep(59, i => { const r = rnd(i + 90); r(); const x = i * 39 + r() * 20, y = 690 + r() * 10; return L(`M${f(x)} ${f(y)}v-16`, '#2F6B4D', 2) + C(x, y - 18, 4.4, ['#FFC72C', '#F06AA0', '#FFFFFF', '#E5532D'][i % 4]); });
    s += rect(0, 704, 2300, 198, '#7C8AA0') + rect(0, 704, 2300, 8, '#FFF3DC') + rep(17, i => rect(40 + i * 138, 757, 74, 5, '#FFFFFF', { opacity: .8 }));
    // signpost
    const x = 960; s += rect(x, 360, 12, 344, '#3A3F55') + C(x + 6, 354, 9, '#3A3F55') + [['Sustainable finance', '#17406E', 300, 380], ['ESG', '#1F7A52', 150, 444], ['Fintech', '#D8403A', 190, 508]].map(([t, c, w, y]) => P(`M${x - 16} ${y}H${x + w - 20}L${x + w + 8} ${y + 24}L${x + w - 20} ${y + 48}H${x - 16}Z`, c) + P(`M${x - 10} ${y + 6}H${x + w - 23}L${x + w - 2} ${y + 24}L${x + w - 23} ${y + 42}H${x - 10}Z`, 'none', { stroke: '#fff', 'stroke-width': 2 }) + T(x + 4, y + 33, t, 27, '#fff', { w: 650, a: 'start' })).join('');
    s += P('M700 704V628A44 44 0 0 1 788 628V704Z', '#FFFFFF') + P('M700 640V628A44 44 0 0 1 788 628V640Z', '#FFC72C') + T(744, 668, 'May', 23, '#17171C', { w: 650 }) + T(744, 693, '2027', 25, '#17171C', { w: 800 });
    return s;
  },
  fore: () => P('M0 900V866Q1150 856 2300 866V900Z', '#2F3B55'),
};
