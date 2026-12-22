// Parked in front of the lane. She walks behind each one and comes out in the next outfit.
import { f, rect, poly, P, L, C, E, G, T, rep } from './draw.js';
const INK = '#17193A';
const wheel = (x, y, r) => C(x, y, r, '#15151F') + C(x, y, r * .56, '#C9CFDB') + C(x, y, r * .3, '#E5342F') + rep(6, i => C(x + Math.cos(i * 1.047) * r * .43, y + Math.sin(i * 1.047) * r * .43, 2, '#15151F'));
const flower = (x, y, r, c, d) => rep(8, i => E(x + Math.cos(i * .785) * r * .62, y + Math.sin(i * .785) * r * .62, r * .42, r * .42, c)) + C(x, y, r * .42, d);

// lifts a vehicle clear of the strip along the bottom of the screen
export const lift = s => `<g transform="translate(0 -36)">${s}</g>`;
export function truck(x) { // painted goods truck, facing right
  const y = 884, t = 462; let s = E(x + 310, y + 4, 330, 10, '#000', { opacity: .25 });
  s += rect(x, y - 78, 600, 26, '#22263F');
  s += rect(x, t, 430, 346, '#E5532D') + rect(x, t, 430, 16, '#FFC72C') + rect(x, t + 318, 430, 28, '#FFC72C') + rep(21, i => poly([[x + i * 21, t + 346], [x + 10.5 + i * 21, t + 322], [x + 21 + i * 21, t + 346]], '#1F5B9E'));
  s += rep(5, i => { const a = x + 14 + i * 82.5; return rect(a, t + 32, 72, 120, i % 2 ? '#1F8A70' : '#1F5B9E') + rect(a + 5, t + 37, 62, 110, 'none', { stroke: '#FFE7A8', 'stroke-width': 2 }) + flower(a + 36, t + 92, 24, i % 2 ? '#FFC72C' : '#F28BB2', '#FFF3D6') + L(`M${a + 36} ${t + 118}v22m0 -8q-12 -2 -16 -12m16 12q12 -2 16 -12`, '#FFE7A8', 2.4); });
  s += rect(x + 14, t + 166, 402, 78, '#FFF3D6') + rect(x + 19, t + 171, 392, 68, 'none', { stroke: '#E5342F', 'stroke-width': 2.5 }) + T(x + 215, t + 216, 'RAIPUR &#8594; MOHALI', 37, '#B3261E', { w: 800, wd: 98 });
  s += T(x + 215, t + 284, 'NATIONAL PERMIT', 25, '#FFF3D6', { w: 750, ls: .08 }) + flower(x + 48, t + 278, 18, '#FFC72C', '#E5342F') + flower(x + 382, t + 278, 18, '#FFC72C', '#E5342F');
  s += rep(9, i => L(`M${x + 20 + i * 48} ${t}v-14`, '#22263F', 4)) + rect(x + 6, t - 16, 418, 5, '#22263F');
  // cab
  s += P(`M${x + 438} ${y - 52}V${t + 24}Q${x + 438} ${t + 8} ${x + 454} ${t + 8}H${x + 552}Q${x + 568} ${t + 8} ${x + 574} ${t + 28}L${x + 596} ${t + 166}Q${x + 602} ${t + 182} ${x + 602} ${t + 210}V${y - 52}Z`, '#FFC72C');
  s += P(`M${x + 452} ${t - 10}H${x + 560}L${x + 570} ${t + 12}H${x + 446}Z`, '#E5342F') + T(x + 507, t + 8, 'GOODS CARRIER', 11.5, '#FFF3D6', { w: 750, ls: .04 });
  s += P(`M${x + 456} ${t + 34}H${x + 528}V${t + 142}H${x + 456}Z`, '#28466B') + P(`M${x + 538} ${t + 34}H${x + 558}L${x + 580} ${t + 142}H${x + 538}Z`, '#28466B') + P(`M${x + 456} ${t + 34}h50l-50 70Z`, '#5C86A6') + rect(x + 446, t + 160, 100, 120, '#E5532D') + flower(x + 496, t + 220, 26, '#F28BB2', '#FFF3D6') + rect(x + 530, t + 168, 10, 24, INK);
  s += rect(x + 590, t + 232, 16, 26, '#FFF3C9') + rect(x + 574, y - 76, 36, 26, '#C9CFDB') + L(`M${x + 470} ${t - 10}q-10 -20 -22 -16M${x + 560} ${t - 10}q10 -20 22 -16`, '#22263F', 3);
  return s + wheel(x + 84, y - 38, 38) + wheel(x + 172, y - 38, 38) + wheel(x + 512, y - 38, 38);
}
export function coach(x, label) { // sleeper coach
  const y = 884, t = 478, W = 640, B = '#1D4F9C', D = '#173F7E'; let s = rect(x - 40, y - 6, W + 80, 8, '#8A8F9E') + rep(16, i => rect(x - 36 + i * 46, y + 1, 26, 10, '#5A4238'));
  s += P(`M${x} ${y - 70}V${t + 34}Q${x} ${t} ${x + 34} ${t}H${x + W - 34}Q${x + W} ${t} ${x + W} ${t + 34}V${y - 70}Z`, B) + P(`M${x} ${t + 34}Q${x} ${t} ${x + 34} ${t}H${x + W - 34}Q${x + W} ${t} ${x + W} ${t + 34}Z`, '#C9D2DE') + rect(x, t + 86, W, 118, '#9CC4E4');
  s += rep(6, i => { const a = x + 112 + i * 72; return rect(a, t + 96, 56, 92, D) + rect(a + 4, t + 100, 48, 84, '#22365A') + poly([[a + 4, t + 100], [a + 44, t + 100], [a + 4, t + 156]], '#3E6484') + rep(7, k => L(`M${a + 4} ${t + 110 + k * 11}h48`, '#C9D2DE', 1.6)); });
  s += [x + 20, x + W - 88].map(a => rect(a, t + 52, 66, y - 70 - t - 52, D) + rect(a + 14, t + 74, 38, 66, '#22365A') + rect(a - 6, t + 70, 4, 190, '#FFC72C') + rect(a + 68, t + 70, 4, 190, '#FFC72C')).join('');
  s += rect(x + 196, t + 222, 250, 44, '#FFC72C') + T(x + 321, t + 252, label, 22, '#17171C', { w: 750 }) + T(x + 140, t + 250, 'शयनयान', 19, '#E6EEF7', { w: 600 }) + T(x + 500, t + 250, 'SLEEPER', 17, '#E6EEF7', { w: 650, ls: .06 }) + T(x + 321, t + 66, 'भारतीय रेल &#160; INDIAN RAILWAYS', 17, '#E6EEF7', { w: 650 });
  s += rect(x + 10, y - 70, W - 20, 18, '#22263F') + [84, 168, W - 168, W - 84].map(d => wheel(x + d, y - 34, 30)).join('') + rect(x + 60, y - 58, 132, 12, '#343A58') + rect(x + W - 192, y - 58, 132, 12, '#343A58');
  return s;
}
export function bus(x, label) { // state bus back to Raipur
  const y = 884, t = 486, W = 600, A = '#F4F6F8', R = '#C8342B'; let s = E(x + W / 2, y + 4, 320, 10, '#000', { opacity: .25 });
  s += P(`M${x} ${y - 46}V${t + 22}Q${x} ${t} ${x + 22} ${t}H${x + W - 40}Q${x + W - 14} ${t} ${x + W - 8} ${t + 28}L${x + W} ${t + 150}V${y - 46}Z`, A) + rect(x, t + 168, W, 120, R) + rect(x, t + 288, W, 22, '#FFC72C') + rect(x + 30, t - 12, 420, 14, '#8E97A8') + rep(9, i => rect(x + 40 + i * 46, t - 26, 34, 16, ['#8C4632', '#2E6F8A', '#B5842C'][i % 3], { rx: 3 }));
  s += rep(6, i => rect(x + 24 + i * 74, t + 40, 62, 82, '#28466B') + poly([[x + 24 + i * 74, t + 40], [x + 74 + i * 74, t + 40], [x + 24 + i * 74, t + 96]], '#5C86A6') + L(`M${x + 24 + i * 74} ${t + 66}h62M${x + 24 + i * 74} ${t + 94}h62`, '#DDE3EA', 2.4));
  s += rect(x + 474, t + 36, 70, y - 46 - t - 36, '#28466B') + L(`M${x + 509} ${t + 36}V${y - 46}`, '#DDE3EA', 3) + P(`M${x + 554} ${t + 36}H${x + 580}L${x + 592} ${t + 138}H${x + 554}Z`, '#28466B');
  s += T(x + 238, t + 242, label, 37, '#FFF3D6', { w: 800, wd: 96 }) + rect(x + W - 12, t + 226, 14, 26, '#FFF3C9');
  return s + wheel(x + 108, y - 34, 34) + wheel(x + 426, y - 34, 34);
}
