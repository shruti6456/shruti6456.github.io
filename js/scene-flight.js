import { f, rnd, rect, poly, P, L, C, E, G, T, rep, cloud } from './draw.js';
const W = 2320;
// the lane leaves the ground and becomes the route
export const rise = u => { const t = Math.max(0, Math.min(1, (u - 200) / (W - 420))); return 800 - 176 * Math.sin(Math.PI * t); };
const pins = [[210, 'Raipur', ''], [860, 'Delhi', ''], [1420, 'Dubai', ''], [2090, '', '']];
export const plane = { x: 900, y: 330, w: 170, h: 70, p: .62, cls: 'plane', svg: `<path d="M6 34C20 28 40 26 60 26L96 4H108L92 26H132C146 26 160 32 164 37C158 43 146 45 132 45H60C40 45 18 42 6 34Z" fill="#8FA3E0"/><path d="M6 34L2 10H14L30 29Z" fill="#FF6F4E"/><path d="M70 40L46 64H58L98 42Z" fill="#4A5CB0"/><path d="M60 33h70" stroke="#2B2F6B" stroke-width="3" stroke-dasharray="4 5"/>` };
export default {
  id: 'flight', name: null, x: 14580, w: W, wind: .5,
  far: { w: 1900, p: .3, svg: () => P('M1330 292A58 58 0 1 1 1276 371A50 50 0 0 0 1330 292Z', '#FFF3C9') + cloud(200, 520, 420, '#2A2F72') + cloud(900, 470, 300, '#23286A') + cloud(1380, 600, 460, '#2A2F72') },
  main: () => {
    const R = 2100, cx = W / 2, cy = 786 + R, r = rnd(21); let s = '';
    s += C(cx, cy, R + 30, '#FF7A4E', { opacity: .16 }) + C(cx, cy, R + 14, '#FF7A4E', { opacity: .3 }) + C(cx, cy, R + 4, '#FFC08A') + C(cx, cy, R, '#0A0E30');
    let d = ''; for (let j = 0; j < 9; j++) for (let i = 0; i < 190; i++) { const x = i * 12.4 + (j % 2) * 6, y = 796 + j * 11 + (R - Math.sqrt(R * R - (x - cx) ** 2)); const land = Math.sin(x / 210 + 1.3) + Math.sin(x / 83 + j / 3) * .6; if (land > .1 && y < 905 && r() > .12) d += `M${f(x)} ${f(y)}h0`; }
    s += L(d, '#6F7BFF', 3.2);
    // runway out, pavement in
    s += rect(0, 712, 190, 190, '#323B5E') + poly([[190, 712], [236, 900], [190, 900]], '#323B5E') + rep(4, i => C(22 + i * 46, 718, 3.4, '#FFC72C')) + rep(2, i => rect(20 + i * 90, 757, 60, 5, '#F4F4F0', { opacity: .6 })) + rect(2120, 698, 200, 16, '#A9A4C4') + poly([[2120, 712], [2070, 900], [2320, 900], [2320, 712]], '#3C3F66') + rect(2120, 712, 200, 6, '#C9C4DE');
    let p = ''; for (let u = 200; u <= 2110; u += 10) p += `${u === 200 ? 'M' : 'L'}${u} ${f(rise(u) + 3)}`;
    s += L(p, '#FF7A4E', 16, { opacity: .25 }) + L(p, '#FFC72C', 6);
    s += pins.map(([u, n, t]) => { const y = rise(u) + 3; return (n ? L(`M${u} ${f(y)}V${u < 300 ? 692 : f(y + 52)}`, '#FFC72C', 2) : '') + C(u, y, 11, '#0F1440') + C(u, y, 11, 'none', { stroke: '#FFC72C', 'stroke-width': 4 }) + T(u, u < 300 ? 682 : y + 78, n, 26, '#2A2F72', { w: 700 }); }).join('');
    return s;
  },
  fore: () => P('M0 900V866H180L230 900Z', '#161B3A') + P('M2060 900L2110 866H2320V900Z', '#191C3E'),
};
