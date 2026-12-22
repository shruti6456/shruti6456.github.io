// The look: a risograph print. Four inks on off-white paper; the drawings are mapped onto the inks
// (light colours become tints of an ink, dark ones overprint), and the paper gets a fine grain.
const hex = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const out = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const gam = c => 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
function lab(h) { // OKLab
  const [r, g, b] = hex(h).map(lin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function rgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return out([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.round(Math.max(0, Math.min(255, gam(Math.max(0, v)))))));
}
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const PAPER = '#F1EFEA';
const INKS = ['#3255A4', '#FF48B0', '#FFE800', '#00A95C'].map(lab), OVER = lab('#2A2552'), PAPERL = lab(PAPER);
const riso = ([L, a, b]) => {
  const C = Math.hypot(a, b), h = Math.atan2(b, a);
  let ink = INKS[0];
  if (C > .035) { let best = 9; for (const k of INKS) { const kh = Math.atan2(k[2], k[1]), d = Math.abs(Math.atan2(Math.sin(h - kh), Math.cos(h - kh))); if (d < best) { best = d; ink = k; } } }
  const t = L >= ink[0] ? (L - ink[0]) / (1 - ink[0]) : -(ink[0] - L) / ink[0];
  return rgb(t >= 0 ? mix(ink, PAPERL, clamp(t, 0, 1) ** .85) : mix(ink, OVER, clamp(-t * .9, 0, 1)));
};
const cache = new Map();
const map = h => { if (!cache.has(h)) cache.set(h, riso(lab(h))); return cache.get(h); };
// every colour in a drawing, except character references such as &#x2192;
export const paint = svg => svg.replace(/(?<!&)#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z])/gi, map);

// the paper grain, drawn once
{
  const cv = document.createElement('canvas'); cv.width = cv.height = 200; const g = cv.getContext('2d'), d = g.createImageData(200, 200);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 20; d.data[i + 3] = Math.random() < .5 ? Math.random() * 46 : 0; }
  g.putImageData(d, 0, 0); document.documentElement.style.setProperty('--grain', `url(${cv.toDataURL()})`);
}
