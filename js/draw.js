// Small drawing kit. Everything on the lane is SVG made here, no images.
export const f = n => (Math.round(n * 10) / 10).toString();
export const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const at = o => Object.entries(o || {}).map(([k, v]) => ` ${k}="${v}"`).join('');

export const rect = (x, y, w, h, fill, o) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}"${at(o)}/>`;
export const poly = (pts, fill, o) => `<path d="M${pts.map(p => p.map(f).join(' ')).join('L')}Z" fill="${fill}"${at(o)}/>`;
export const P = (d, fill, o) => `<path d="${d}" fill="${fill}"${at(o)}/>`;
export const L = (d, stroke, w = 2, o) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${at(o)}/>`;
export const C = (x, y, r, fill, o) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${at(o)}/>`;
export const E = (x, y, rx, ry, fill, o) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${at(o)}/>`;
export const G = (t, ...c) => `<g transform="${t}">${c.join('')}</g>`;
export const T = (x, y, s, size, fill, o = {}) => {
  const { w = 600, wd = 100, a = 'middle', ls = 0, ...r } = o;
  return `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" text-anchor="${a}" style="font-weight:${w};font-stretch:${wd}%;letter-spacing:${ls}em"${at(r)}>${s}</text>`;
};
export const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// ---------- nature
export function tree(x, y, h, c = ['#1F5B4A', '#2B7560', '#174638'], trunk = '#5A3A33', seed = 3) {
  const r = rnd(seed * 97 + 11), w = h * .62, cy = y - h * .66;
  const blob = (n, sc, ox, oy) => { let d = ''; const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = sc * (.86 + r() * .24); p.push([x + ox + Math.cos(a) * w / 2 * k, cy + oy + Math.sin(a) * h * .34 * k]); } for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * .56; d += (i ? '' : `M${f(a[0])} ${f(a[1])}`) + `A${f(l)} ${f(l)} 0 0 1 ${f(b[0])} ${f(b[1])}`; } return d + 'Z'; };
  let s = P(`M${f(x - h * .035)} ${f(y)}C${f(x - h * .02)} ${f(y - h * .2)} ${f(x - h * .03)} ${f(y - h * .3)} ${f(x - h * .1)} ${f(y - h * .52)}L${f(x - h * .03)} ${f(y - h * .4)}L${f(x + h * .01)} ${f(y - h * .6)}L${f(x + h * .03)} ${f(y - h * .36)}L${f(x + h * .12)} ${f(y - h * .5)}C${f(x + h * .04)} ${f(y - h * .28)} ${f(x + h * .03)} ${f(y - h * .14)} ${f(x + h * .045)} ${f(y)}Z`, trunk);
  s = P(blob(13, 1, 0, 0), c[0]) + s + P(blob(10, .62, -w * .1, -h * .1), c[1]) + P(blob(8, .34, w * .2, h * .1), c[1]);
  s += rep(9, () => { const a = x + (r() - .5) * w * .7, b = cy + (r() - .5) * h * .46; return L(`M${f(a)} ${f(b)}q5 -7 12 -2`, c[2], 2); });
  return s;
}
export function palm(x, y, h, c = '#1F5B4A', trunk = '#6B4A3A', lean = 14) {
  const tx = x + lean, ty = y - h;
  let s = L(`M${f(x)} ${f(y)}Q${f(x + lean * .1)} ${f(y - h * .5)} ${f(tx)} ${f(ty)}`, trunk, h * .04);
  [-170, -145, -118, -62, -35, -10, 12, 168].forEach((a, i) => { const l = h * .42, r = a * Math.PI / 180, ex = tx + Math.cos(r) * l, ey = ty + Math.sin(r) * l * .75 + l * .42, mx = tx + Math.cos(r) * l * .6, my = ty + Math.sin(r) * l * .9; s += P(`M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my - 4)} ${f(ex)} ${f(ey)}Q${f(mx - 2)} ${f(my + 12)} ${f(tx)} ${f(ty + 5)}Z`, c); });
  return s;
}
export function bush(x, y, w, h, c, seed = 1) {
  const r = rnd(seed * 31 + 7), n = Math.max(3, Math.round(w / 26)); let d = `M${f(x)} ${f(y)}`;
  const sx = w / n; d += `V${f(y - h * .5)}`;
  for (let i = 0; i < n; i++) { const hh = h * (.62 + r() * .38), nx = x + sx * (i + 1); d += `Q${f(nx - sx / 2)} ${f(y - hh * 1.35)} ${f(nx)} ${f(y - h * .5)}`; }
  return P(d + `V${f(y)}Z`, c);
}
export function cloud(x, y, w, c, o) {
  const h = w * .2;
  return P(`M${f(x)} ${f(y)}a${f(h * .7)} ${f(h * .7)} 0 0 1 ${f(w * .16)} ${f(-h * .7)}a${f(h * 1.1)} ${f(h * 1.1)} 0 0 1 ${f(w * .3)} ${f(-h * .6)}a${f(h * 1.3)} ${f(h * 1.2)} 0 0 1 ${f(w * .33)} ${f(h * .55)}a${f(h * .8)} ${f(h * .7)} 0 0 1 ${f(w * .21)} ${f(h * .75)}Z`, c, o);
}
// ---------- street furniture
// Indian Railways station board
export function stationBoard(x, y, lines, foot, w = 330) {
  const h = 44 + lines.length * 44;
  const top = y - 92 - h;
  return rect(x + 26, top + 10, 9, y - top - 10, '#23252E') + rect(x + w - 35, top + 10, 9, y - top - 10, '#23252E')
    + rect(x, top, w, h, '#FFC72C', { rx: 3 }) + rect(x + 6, top + 6, w - 12, h - 12, 'none', { stroke: '#17171C', 'stroke-width': 2.5, rx: 2 })
    + lines.map((t, i) => T(x + w / 2, top + 47 + i * 44, t, i === lines.length - 1 && lines.length > 1 ? 34 : 38, '#17171C', { w: 700, wd: i === lines.length - 1 ? 104 : 100 })).join('')
    + T(x + w / 2, top + h - 14, foot, 14, '#17171C', { w: 500 });
}
export function lampTwin(x, y, c = '#2B3350', glow) { // the double-armed lamps on the Mohali campus road
  const t = y - 330;
  return rect(x - 3.5, t, 7, 330, c) + rect(x - 7, y - 40, 14, 40, c)
    + L(`M${x} ${t + 34}L${x - 66} ${t + 6}M${x} ${t + 34}L${x + 66} ${t + 6}M${x} ${t + 86}Q${x - 14} ${t + 50} ${x - 40} ${t + 18}M${x} ${t + 86}Q${x + 14} ${t + 50} ${x + 40} ${t + 18}M${x} ${t}V${t - 16}`, c, 3.4)
    + L(`M${x - 22} ${t + 66}H${x + 22}M${x - 13} ${t + 78}H${x + 13}`, c, 2)
    + P(`M${x - 92} ${t + 2}L${x - 58} ${t}L${x - 60} ${t + 9}L${x - 88} ${t + 10}Z`, glow || '#E7EDF5') + P(`M${x + 92} ${t + 2}L${x + 58} ${t}L${x + 60} ${t + 9}L${x + 88} ${t + 10}Z`, glow || '#E7EDF5');
}
export function lampParis(x, y, c = '#10162F', glow = '#FFD98A') {
  return P(`M${x - 11} ${y}C${x - 9} ${y - 26} ${x - 5} ${y - 34} ${x - 5} ${y - 60}L${x - 3} ${y - 250}H${x + 3}L${x + 5} ${y - 60}C${x + 5} ${y - 34} ${x + 9} ${y - 26} ${x + 11} ${y}Z`, c)
    + L(`M${x - 18} ${y - 246}H${x + 18}`, c, 3) + P(`M${x - 13} ${y - 298}H${x + 13}L${x + 9} ${y - 256}H${x - 9}Z`, glow) + P(`M${x - 17} ${y - 298}L${x - 8} ${y - 312}H${x + 8}L${x + 17} ${y - 298}Z`, c) + C(x, y - 316, 3.5, c) + L(`M${x} ${y - 298}V${y - 256}M${x - 13} ${y - 298}L${x - 9} ${y - 256}H${x + 9}L${x + 13} ${y - 298}`, c, 1.6);
}
export function milestone(x, y, txt, c = '#FFC72C') {
  return P(`M${x - 21} ${y}V${y - 44}A21 21 0 0 1 ${x + 21} ${y - 44}V${y}Z`, '#F4F4F0') + P(`M${x - 21} ${y - 40}V${y - 44}A21 21 0 0 1 ${x + 21} ${y - 44}V${y - 40}Z`, c) + P(`M${x + 9} ${y}V${y - 62}A21 21 0 0 1 ${x + 21} ${y - 44}V${y}Z`, '#17171C', { opacity: .12 }) + T(x, y - 16, txt, 16, '#17171C', { w: 700 });
}
// ---------- openings
export function windowGrid(x, y, cols, rows, w, h, gx, gy, draw) {
  let s = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += draw(x + c * (w + gx), y + r * (h + gy), w, h, c, r); return s;
}
