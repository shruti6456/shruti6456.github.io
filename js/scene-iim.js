import { f, rnd, rect, poly, P, L, C, E, G, T, rep, tree, bush, cloud, stationBoard, milestone } from './draw.js';
const INK = '#123038';
// G7 in alphabetical order. Spin in seconds per turn: slow where the cloud sits.
export const G7 = [['Canada', 5], ['France', 5.5], ['Germany', 13], ['Italy', 26], ['Japan', 20], ['UK', 9], ['USA', 5]];
const X0 = 560, GAP = 196, hub = i => 372 + [10, -14, 16, 34, 22, -4, -22][i];
const hill = x => 640 - 40 * Math.sin(x / 260) - 26 * Math.sin(x / 117 + 1);
export const rotors = G7.map(([n, s], i) => ({ x: X0 + i * GAP - 100, y: hub(i) - 100, w: 200, h: 200, spin: s, cls: 'rotor', svg: `<g>${[0, 120, 240].map(a => `<path transform="rotate(${a} 100 100)" d="M96 100C92 70 94 36 99 6C104 36 108 70 104 100Z" fill="#F7FBF9"/><path transform="rotate(${a} 100 100)" d="M100 100L99.5 6C104 36 108 70 104 100Z" fill="#C5D6D3"/>`).join('')}<circle cx="100" cy="100" r="8" fill="#F7FBF9"/><circle cx="100" cy="100" r="3.4" fill="#E5532D"/></g>` }));
const turbine = i => { const x = X0 + i * GAP, b = hill(x) + 60, t = hub(i); return poly([[x - 8, b], [x - 3.6, t], [x + 3.6, t], [x + 8, b]], '#F7FBF9') + poly([[x + 1, b], [x + .5, t], [x + 3.6, t], [x + 8, b]], '#BCD0CD') + rect(x - 12, t - 7, 26, 13, '#DCE8E6', { rx: 5 }); };
function campus(x) {
  let s = rect(x, 520, 400, 180, '#E8DCC6') + rect(x - 14, 504, 428, 20, '#B5563C') + poly([[x, 524], [x + 400, 524], [x + 400, 540], [x, 540]], INK, { opacity: .25 });
  s += rep(10, i => rect(x + 14 + i * 38, 556, 24, 60, '#2F6672') + rect(x + 14 + i * 38, 630, 24, 60, '#2F6672') + poly([[x + 14 + i * 38, 556], [x + 34 + i * 38, 556], [x + 14 + i * 38, 590]], '#6FA5AC')) + rect(x + 110, 442, 180, 66, '#B5563C') + T(x + 200, 486, 'IIM RAIPUR', 29, '#FFF3DC', { w: 750 });
  return s;
}
export default {
  id: 'iim', name: 'Thesis', x: 11490, w: 2580, wind: 1, arrive: 620,
  far: { w: 2500, p: .34, svg: () => {
    let s = P('M0 900V640Q300 540 620 600T1180 580T1760 606T2500 570V900Z', '#8DB3AE');
    s += cloud(120, 430, 380, '#EAF3EE') + cloud(2000, 420, 400, '#EAF3EE');
    s += cloud(760, 452, 400, '#5C7F86') + cloud(1060, 426, 470, '#3C5A64') + cloud(1380, 462, 430, '#4A6B74') + rep(44, i => L(`M${840 + i * 22 + (i % 3) * 6} ${480 + (i * 37) % 80}l-16 46`, '#5C7F86', 2.4, { opacity: .8 }));
    return s;
  } },
  main: () => {
    let d = 'M0 900V' + f(hill(0)); for (let x = 0; x <= 2960; x += 40) d += `L${x} ${f(hill(x))}`;
    let s = P(d + 'V900Z', '#5E9A7C'); let d2 = 'M0 900'; for (let x = 0; x <= 2960; x += 40) d2 += `L${x} ${f(hill(x) + 52 + 14 * Math.sin(x / 90))}`;
    s += rep(7, turbine) + P(d2 + 'V900Z', '#478468') + rep(60, i => { const x = 480 + i * 34, r = rnd(i + 3); r(); return L(`M${x} ${f(hill(x) + 84 + r() * 30)}q8 -10 16 -13`, '#356B54', 2.4); });
    // the country plates
    s += G7.map(([n], i) => { const x = X0 + i * GAP; return rect(x - 2.5, 642, 5, 58, INK) + rect(x - 46, 624, 92, 30, '#FFF8EA') + rect(x - 43, 627, 86, 24, 'none', { stroke: INK, 'stroke-width': 1.5 }) + T(x, 645, n, 17, INK, { w: 650 }); }).join('');
    s += tree(440, 704, 230, ['#2F6B52', '#3F8265', '#235541'], '#3F3230', 6) + campus(30);
    s += rect(0, 690, 2960, 24, '#3F7A5F') + rect(0, 712, 2960, 190, '#4B6670') + rect(0, 712, 2960, 6, '#A9C7BC') + rep(22, i => rect(40 + i * 138, 757, 74, 5, '#F4F4F0', { opacity: .5 })) + rect(0, 846, 2960, 60, '#3B535D');
    s += [1995, 2000, 2005, 2010, 2015, 2020].map((y, i) => milestone(X0 - 60 + i * 236, 722, y)).join('');
    // airport
    s += '<g transform="translate(-320 0)">' + P('M2330 700V540Q2560 450 2800 520V700Z', '#DDE9EC') + P('M2310 548Q2560 440 2830 520V536Q2560 462 2310 564Z', '#FFFFFF') + rep(9, i => rect(2350 + i * 50, 590, 40, 110, '#2F6672') + poly([[2350 + i * 50, 590], [2382 + i * 50, 590], [2350 + i * 50, 650]], '#6FA5AC')) + rect(2430, 548, 280, 30, '#17406E') + T(2570, 570, 'RAIPUR AIRPORT &#160; रायपुर', 18, '#FFF3DC', { w: 650 }) + '</g>';
    return s;
  },
  fore: () => {
    let s = P('M0 900V866Q740 856 1480 866T2960 866V900Z', '#1C3B42') + rep(60, i => L(`M${30 + i * 49} 852q${14 + (i % 3) * 5} -14 ${30 + (i % 4) * 6} -14`, '#2F6B52', 4));
    // departures board
    const x = 2320; s += rect(x + 34, 640, 14, 250, '#2A3552') + rect(x + 252, 640, 14, 250, '#2A3552') + rect(x, 436, 300, 440, '#0E1530', { rx: 10 }) + rect(x + 14, 450, 272, 52, '#FFC72C', { rx: 4 }) + T(x + 30, 486, 'Departures', 30, '#17171C', { w: 750, a: 'start' }) + T(x + 270, 485, '31 Aug', 21, '#17171C', { w: 600, a: 'end' });
    s += [['Delhi', 'Boarding'], ['Dubai', 'On time'], ['Paris', 'On time']].map(([a, b], i) => rect(x + 14, 516 + i * 62, 272, 52, '#1B2650') + T(x + 30, 550 + i * 62, a, 27, '#FFC72C', { w: 650, a: 'start' }) + T(x + 270, 549 + i * 62, b, 18, i ? '#BFE3C6' : '#FFFFFF', { w: 550, a: 'end' })).join('') + rep(3, i => rect(x + 14, 702 + i * 44, 272, 36, '#141D40')) + T(x + 30, 727, 'One suitcase, one way', 17, '#8F9BCB', { w: 500, a: 'start' });
    return s;
  },
  swap: [{ x: 2470, to: 'travel' }],
};
