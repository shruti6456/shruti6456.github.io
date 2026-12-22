// The drawn figure. Everything is computed from one pose, so feet stay planted
// on the lane and every outfit uses the same walk.
const NS = 'http://www.w3.org/2000/svg';
const rad = d => d * Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const f = n => n.toFixed(1);

export const CYCLE = 168; // world units covered by one full left+right cycle

const THIGH = 74, SHIN = 71, ANKLE = 8, FOOT = 24, HEEL = 9;
const UARM = 47, FARM = 42;

// --- growing up ---------------------------------------------------------------
// One number, her age, drives height, head size, face, hair and stride, so she grows as she walks.
const along = (keys, v) => { if (v <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return lerp(x, y, (v - a) / (b - a)); } return keys.at(-1)[1]; };
const HEIGHT = [[6, .66], [9, .755], [12, .87], [14, .925], [17, .965], [20, 1]]; // of her full height
const HEAD = [[6, 1.5], [9, 1.3], [12, 1.14], [15, 1.05], [19, 1]];             // head size against the body
const YOUNG = [[6, 1], [9, .86], [12, .66], [15, .5], [18, .36], [20, .22], [22, .1], [24, 0]]; // 1 a child's face, 0 her face today
const TAIL = [[6, 8.5], [10, 12], [16, 16]], LONG = [[18, 7], [20, 12], [22, 17], [24, 22]]; // hair length, tied and loose
export const grown = age => ({ age, k: along(HEIGHT, age), m: along(HEAD, age), y: along(YOUNG, age), child: clamp((15 - age) / 9, 0, 1), leg: 1 - .11 * clamp((15 - age) / 9, 0, 1), bow: clamp((14 - age) / 5, 0, 1), tail: along(TAIL, age), long: along(LONG, age) });
const ADULT = grown(24);
// blend two paths that share the same commands
const NUM = /-?\d*\.?\d+/g, seen = new Map();
function morph(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const key = a + b; let q = seen.get(key); if (!q) seen.set(key, q = b.match(NUM).map(Number));
  let i = 0; return a.replace(NUM, v => +lerp(+v, q[i++], t).toFixed(1) + ' ').replace(/ +/g, ' ');
}

// --- geometry helpers -------------------------------------------------------
function curve(pts, close) {
  // Catmull-Rom through pts, as cubic beziers
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return close ? d + 'Z' : d;
}
function limb(joints, widths, capEnd = true, capStart = true) {
  // joints: [[x,y]...], widths: full width at each joint
  const n = joints.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = joints[Math.max(0, i - 1)], b = joints[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l * widths[i] / 2, ny = dx / l * widths[i] / 2;
    L.push([joints[i][0] + nx, joints[i][1] + ny]);
    R.push([joints[i][0] - nx, joints[i][1] - ny]);
  }
  const back = R.reverse();
  const w = widths[n - 1] / 2;
  const join = capEnd ? `A${f(w)} ${f(w)} 0 0 0 ${f(back[0][0])} ${f(back[0][1])}` : `L${f(back[0][0])} ${f(back[0][1])}`;
  const w0 = widths[0] / 2, st = capStart ? `A${f(w0)} ${f(w0)} 0 0 0 ${f(L[0][0])} ${f(L[0][1])}` : '';
  return curve(L) + join + curve(back).replace(/^M[^C]*/, '') + st + 'Z';
}
const mid = (a, b, t = .5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function ik(hip, ankle, l = 1, dir = 1) {
  const TH = THIGH * l, SH = SHIN * l;
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1];
  const d = clamp(Math.hypot(dx, dy), 20, TH + SH - .03);
  const a = Math.atan2(dy, dx);
  const c = Math.acos(clamp((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1));
  return [hip[0] + Math.cos(a - c * dir) * TH, hip[1] + Math.sin(a - c * dir) * TH];
}

// shorter steps on a slope
const strideOn = sl => 1 - (sl < 0 ? 1.9 : 1.6) * Math.min(Math.abs(sl), .3);
// The walk. She stands tall: the leg that carries her is as good as straight from heel strike until the heel
// lifts behind her, and the other knee bends only as much as it takes to clear the ground.
const REACH = 38;      // how far ahead of the hip the heel lands
const OFF = .6;        // the part of the cycle at which the toes leave the ground
const LEG = THIGH + SHIN, TALL = 152.75; // the hip joint's height with one straight leg under it
const sole = p => { const r = rad(Math.abs(p)); return ANKLE * Math.cos(r) + (p > 0 ? FOOT : HEEL) * Math.sin(r); }; // ankle height with the toe or the heel on the ground
const heelIn = t => lerp(-16, 0, smooth(t / .09));
const bent = deg => LEG * Math.cos(rad(deg) / 2); // hip to ankle when the knee bends by deg
// The hip rides over the straight leg in front, then sinks a little on to the next one. Two landings a cycle.
function hipAt(t, st, sl) {
  t = ((t % .5) + .5) % .5;
  const over = t => { const x = (REACH - CYCLE * t) * st, d = bent(lerp(4, 9, smooth(t / .07)) - 5 * smooth((t - .07) / .12)); return sl * x + sole(heelIn(t)) + Math.sqrt(d * d - x * x); };
  const land = Math.min(over(0), TALL - 1), T = .2;
  if (t < T) return Math.min(over(t), lerp(land, TALL, smooth(t / .16)) + .6);
  const u = (t - T) / (.5 - T); return lerp(Math.min(over(T), TALL + .6), land, u * u * (3 - 2 * u));
}
// the foot turns on its toes: how far must the heel lift for the leg to reach, no longer than `len`?
function onToes(x, hip, len) {
  const at = p => { const r = rad(p); return [x + FOOT - FOOT * Math.cos(r) + ANKLE * Math.sin(r), sole(p), p]; };
  const far = q => Math.hypot(q[0], hip - q[1]) > len;
  if (!far(at(0))) return at(0);
  let lo = 0, hi = 62; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (far(at(m))) lo = m; else hi = m; }
  return at(hi);
}
// one leg, t = 0 at heel strike. st: length of stride, sl: slope of the ground
// returns the ankle [x, height above its ground] and the pitch of the foot (degrees, + = toe down)
function footAt(t, st, sl) {
  t = ((t % 1) + 1) % 1;
  const planted = t => {
    const x = (REACH - CYCLE * t) * st;
    if (t < .09) { const p = heelIn(t); return [x, sole(p), p]; }
    if (t < .27) return [x, ANKLE, 0];
    return onToes(x, hipAt(t, st, sl) - sl * x, bent(lerp(4, 24, smooth((t - .46) / (OFF - .46)))));
  };
  if (t < OFF) return planted(t);
  const s = (t - OFF) / (1 - OFF), from = planted(OFF - 1e-6);
  const p = s < .55 ? lerp(from[2], 3, smooth(s / .55)) : lerp(3, -16, smooth((s - .55) / .45));
  return [lerp(from[0], REACH * st, smooth(s * 1.06)), sole(p) + 2 * Math.sin(Math.PI * s), p];
}

export function pose(phase, walk, groundAt, time, G = ADULT) {
  // walk: 0 standing, 1 walking. groundAt(dx) => ground offset (up positive) at dx from body
  const P = { G }, c = G.child, l = G.leg;
  const sl = clamp((groundAt(20) - groundAt(-20)) / 40, -.35, .35), st = strideOn(sl);
  const near = footAt(phase, st, sl), far = footAt(phase + .5, st, sl);
  const standN = [-7, ANKLE, 0], standF = [9, ANKLE, 0];
  const mix = (a, b) => a.map((v, i) => lerp(b[i], v, walk));
  const N = mix(near, standN), F = mix(far, standF); for (const q of [N, F]) { q[0] *= l; q[1] = ANKLE + (q[1] - ANKLE) * l; }
  const gN = groundAt(N[0]), gF = groundAt(F[0]);
  const joint = ANKLE + (lerp(152.7, hipAt(phase, st, sl), walk) - ANKLE) * l + (1 - walk) * Math.min(gN, gF, 0);
  const breath = (1 - walk) * Math.sin(time * 1.7) * .8; // moves the chest, never the knees
  const hipY = -(joint + 4);
  P.hip = [0, hipY];
  P.aN = [N[0], -(N[1] + gN)]; P.aF = [F[0], -(F[1] + gF)];
  const tip = walk * Math.atan(sl) * 57.3; P.pN = N[2] - tip; P.pF = F[2] - tip; // shoes lie along the slope
  P.hN = [1, hipY + 4]; P.hF = [-1, hipY + 4];
  P.kN = ik(P.hN, P.aN, l); P.kF = ik(P.hF, P.aF, l);
  const lean = rad(lerp(0, 4, walk));
  const up = (d, o = 0) => [Math.sin(lean) * d + Math.cos(lean) * o, hipY - Math.cos(lean) * d + Math.sin(lean) * o - breath * clamp(d / 60, 0, 1)];
  P.up = up; P.lean = lean;
  P.waist = up(34); P.chest = up(66); P.sh = up(86, -1); P.neck = up(94, 2); P.head = up(120.5 + 3.4 * c, 2);
  const sw = Math.cos(2 * Math.PI * phase) * (1 + .3 * c), U = UARM * (1 - .1 * c), W = FARM * (1 - .1 * c);
  const arm = (s, bend) => {
    const a = rad(90 - s), e = rad(90 - s - bend);
    const el = [P.sh[0] + Math.cos(a) * U, P.sh[1] + 3 + Math.sin(a) * U];
    return [[P.sh[0], P.sh[1] + 3], el, [el[0] + Math.cos(e) * W, el[1] + Math.sin(e) * W]];
  };
  P.armN = arm(lerp(-4, -24 * sw - 2, walk), lerp(10, 20 + 10 * -sw, walk));
  P.armF = arm(lerp(6, 24 * sw - 2, walk), lerp(12, 20 + 10 * sw, walk));
  P.walk = walk; P.phase = phase; P.time = time;
  return P;
}

// --- drawing ----------------------------------------------------------------
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w = 1.4, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

const SKIN = '#CE9468', SKIN_D = '#AD7249', HAIR = '#1D1315', HAIR_M = '#34201C', HAIR_L = '#5E3A2B';
const HS = .45; // the head is drawn on a grid where hairline to chin is 100 units

function shoe(a, pitch, kind, col, sole) {
  const t = `transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(pitch)})"`;
  if (kind === 'sneaker') return `<g ${t}><path d="M-9 -7C-10 -2 -11 2 -10 5L27 5C29 1 25 -2 19 -3C13 -5 9 -7 7 -10Z" fill="${col}"/><path d="M-11 4.5H28V6.2A2 2 0 0 1 26 8.2H-9A2 2 0 0 1 -11 6.2Z" fill="${sole}"/><path d="M9 -7L14 -3M12 -8L17 -4" stroke="${sole}" stroke-width="1.2"/></g>`;
  if (kind === 'mary') return `<g ${t}><path d="M-9 -3C-10 2 -10 5 -9 8H27C28 4 23 1 16 0C10 0 8 -1 6 -3Z" fill="${col}"/><path d="M2 -5C5 -1 9 -1 12 1" stroke="${col}" stroke-width="3" fill="none"/></g>`;
  if (kind === 'jutti') return `<g ${t}><path d="M-9 1C-9 4 -10 6 -9 8H24C28 6 30 2 29 -1C25 3 18 2 12 1C6 1 -4 2 -9 1Z" fill="${col}"/><path d="M12 1.5C16 2 20 3 25 2" stroke="${sole}" stroke-width="1.4" fill="none"/></g>`;
  if (kind === 'boot') return `<g ${t}><path d="M-8 -26C-9 -12 -11 0 -10 5H27C28 0 22 -4 15 -5C10 -7 8 -14 8 -26Z" fill="${col}"/><path d="M-11 4H28V8H4V6H-2V8H-11Z" fill="${sole}"/></g>`;
  if (kind === 'loafer') return `<g ${t}><path d="M-9 -3C-10 2 -10 4 -9 5H27C28 1 22 -2 15 -3C10 -4 8 -4 6 -5Z" fill="${col}"/><path d="M-10 4H27V6.5H3V8H-10Z" fill="${sole}"/></g>`;
  return '';
}

function trouser(h, k, a, pitch, w, col, hemUp) {
  const ank = mid(k, a, 1 - hemUp / SHIN);
  return path(limb([h, mid(h, k), k, mid(k, ank), ank], w, false), col);
}
const bareLeg = (h, k, a, col) => path(limb([h, mid(h, k), k, mid(k, a, .35), a], [30, 25, 18, 19, 10]), col);
function arm(P, which, sleeveCol, w, handCol, sleeveTo = 1) {
  const [s, e, h] = P['arm' + which];
  const u = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI;
  const hand = `<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(u)})"><path d="M-3 -4.6C3 -6 9 -5.5 13 -3C17 -1 17 2.5 14 3.6C10 5.4 3 5.4 -3 4.6Z" fill="${handCol}"/><path d="M3 -4C7 -8 11 -8 12 -6.4C11 -4.4 8 -3.4 6 -2Z" fill="${handCol}"/></g>`;
  if (sleeveTo >= 1) { const d = limb([s, mid(s, e), e, mid(e, h), h], w); return hand + path(d, sleeveCol) + (which === 'N' ? `<path d="${d}" fill="none" stroke="#1B1430" stroke-opacity=".2" stroke-width="1.2"/>` : ''); }
  const skin = path(limb([s, mid(s, e), e, mid(e, h), h], [15, 13.5, 11.5, 11, 8]), handCol);
  const cut = mid(s, e, sleeveTo);
  return hand + skin + path(limb([s, mid(s, cut), cut], [w[0], w[1], w[2]], false), sleeveCol);
}
// torso in profile, from shoulders to `len` below the hip joint
function torso(P, col, { front = 0, len = 10, flare = 0, waist = 0 } = {}) {
  const u = P.up, c = P.G.child; front -= 4 * c; waist -= 2 * c;
  const b = [u(90, -5), u(80, -14), u(62, -15), u(36, -10 + waist), u(10, -17 - flare * .4), u(-len, -17 - flare)];
  const fr = [u(-len, 14 + flare), u(10, 13 + flare * .4), u(36, 10 - waist + front), u(56, 15 + front), u(68, 15.5 + front), u(82, 9), u(92, 5)];
  return path(curve(b) + 'L' + fr[0].map(f).join(' ') + curve(fr).replace(/^M[^C]*/, '') + 'Z', col);
}
// anything that hangs round both legs: skirt, kurta, coat tails
function skirt(P, top, hemY, col, pad = 9, sway = 0) {
  const u = P.up, t1 = u(top, -12), t2 = u(top, 11);
  const at = (h, k, a) => { const y = hemY; if (y <= k[1]) { const t = (y - h[1]) / (k[1] - h[1]); return lerp(h[0], k[0], t); } const t = (y - k[1]) / (a[1] - k[1]); return lerp(k[0], a[0], clamp(t, 0, 1)); };
  const xs = [at(P.hN, P.kN, P.aN), at(P.hF, P.kF, P.aF)];
  const L = Math.min(...xs) - pad - 4 + sway, knee = hemY > P.kN[1] ? Math.max(P.kN[0], P.kF[0]) + 13 : -99, R = Math.max(Math.max(...xs) + pad + 4 + sway * .4, knee);
  const hy = P.hip[1], b = u(8, -18), fr = u(8, 14);
  const lft = [t1, b, [lerp(b[0], L, .5), lerp(b[1], hemY, .5)], [L, hemY]], rgt = [[R, hemY], [Math.max(lerp(fr[0], R, .5), lerp(fr[0], knee, .8)), lerp(fr[1], hemY, .5)], fr, t2];
  return { d: curve(lft) + `Q${f((L + R) / 2)} ${f(hemY + 5)} ${f(R)} ${f(hemY)}` + curve(rgt).replace(/^M[^C]*/, '') + 'Z', L, R, hemY, col };
}

// The head turns towards the viewer while the body walks on, so the face can be a likeness:
// centre parting, full straight brows sitting close to almond eyes, broad smile, soft square jaw.
function head(P, o, hair) {
  const [x, y] = P.head, long = hair === 'long', G = P.G, c = G.y;
  const about = (cx, cy, k, dy, inner) => c ? `<g transform="translate(${f(cx)} ${f(cy + dy * c)}) scale(${(1 + (k - 1) * c).toFixed(3)}) translate(${f(-cx)} ${f(-cy)})">${inner}</g>` : inner;
  const tilt = P.lean * 57.3 * .35 + P.walk * Math.sin(4 * Math.PI * P.phase) * 1.1;
  const blink = (P.time % 4.6) < .13;
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)}) scale(${(HS * G.m).toFixed(4)})">`;
  // hair behind the face
  s += long
    ? path('M9 -75C-24 -80 -50 -60 -53 -24C-55 4 -54 34 -56 62C-40 70 -14 68 4 64C14 72 20 80 25 88C34 78 41 62 43.6 46C47 26 49 4 48 -20C47 -54 32 -74 9 -75Z', HAIR)
    : path('M9 -73C-22 -77 -48 -58 -50 -26C-51 -4 -44 16 -32 25L34 6C45 -6 46 -24 43 -38C38 -60 28 -72 9 -73Z', HAIR);
  // neck, in the shade of the jaw
  s += path(morph('M-15 24C-13 44 -15 56 -17 69C-6 76 8 76 16 70C16 60 17 50 21 40Z', 'M-9 24C-8 38 -9 47 -11 57C-4 62 6 62 12 57C12 49 13 42 16 34Z', G.child), SKIN_D);
  if (!long) s += path('M-27 -8C-35 -13 -40 -5 -37 4C-35 12 -29 16 -25 12Z', SKIN) + line('M-29 -4C-34 -6 -35 2 -31 7', SKIN_D, 2);
  // face
  s += path(morph('M-29 -40C-16 -60 29 -60 36 -36C38 -27 37.6 -19 36.8 -13C36.4 -8 37.6 -3 38.4 3C39 11 37.6 20 35.6 27.6C33.4 35.6 29.6 42 24.4 46C18.6 50.4 12 51.6 5 51.4C-4 51 -12.6 48 -20 42.4C-27 36.6 -31.4 27 -32.6 14C-34 0 -35 -22 -29 -40Z', 'M-30 -40C-17 -61 30 -61 37 -36C39 -27 39.4 -19 39.6 -9C40.4 -4 43 2 43.4 10C43.4 19 40.4 26.6 36.2 32C32 37.4 26.6 41.4 21.4 43.4C16 45.2 10.6 45.8 4.6 45.6C-4.6 45.4 -15 43 -23.4 37.6C-32 32 -37.6 24.6 -38.4 13C-38.6 0 -36 -22 -30 -40Z', c), SKIN);
  s += path(morph('M-32.6 14C-31.4 27 -27 36.6 -20 42.4C-12.6 48 -4 51 5 51.4C8 51.5 11 51.4 13.8 50.8C0 49 -12 42.6 -19 33C-24.4 25 -27 13 -28 -2L-33.6 -4Z', 'M-38.4 13C-37.6 24.6 -32 32 -23.4 37.6C-15 43 -4.6 45.4 4.6 45.6C7.6 45.7 10.6 45.6 13.2 45.2C0 44 -14.6 39 -23.6 31.4C-30.4 25 -33.8 13 -34.4 -2L-37.8 -4Z', c), SKIN_D, `opacity="${(.4 - .14 * c).toFixed(2)}"`);
  s += path('M-29 -40C-16 -60 29 -60 36 -36C37 -31 37.6 -27 37.6 -23C34 -36 25 -44 13 -47C-2 -43 -18 -32 -25 -12L-33 -4C-34 -18 -33 -30 -29 -40Z', SKIN_D, 'opacity=".32"');
  s += `<ellipse cx="${f(-15 - 2 * c)}" cy="${f(9.6 + 6 * c)}" rx="9.4" ry="${f(6.4 + c)}" fill="#E27E5E" opacity="${(.26 + .16 * c).toFixed(2)}"/><ellipse cx="${f(31.4 + 1.6 * c)}" cy="${f(9 + 6.4 * c)}" rx="${f(4.8 + 1.4 * c)}" ry="${f(5.6 + c)}" fill="#E27E5E" opacity="${(.22 + .16 * c).toFixed(2)}"/>`;
  // brows: full and almost straight, with a soft arch towards the outside
  s += path(morph('M7 -24.2C-1 -27.4 -12.6 -27.8 -22.4 -18.6C-13.6 -21.6 -3.6 -21.4 6 -18.6C7.4 -19.8 7.6 -22.4 7 -24.2Z', 'M3.4 -23C-3 -26 -12 -25.8 -19.8 -18.8C-12.8 -22 -4 -22.6 2.8 -20.2C3.6 -21 4 -22.2 3.4 -23Z', c), HAIR) + path(morph('M17.6 -24.2C23 -27.6 31.4 -27.4 37.4 -18.6C31.6 -21.6 25 -21.4 18.6 -18.6C17.2 -19.8 17 -22.4 17.6 -24.2Z', 'M20.2 -23C25 -26 31.4 -25.8 36.8 -18.8C31.8 -22 26 -22.6 20.8 -20.2C20 -21 19.8 -22.2 20.2 -23Z', c), HAIR);
  // eyes
  const lash = 2.7 - .7 * c, eye = (cx, open, shut) => about(cx, -8.6, 1.3, 4, blink ? shut : open);
  s += eye(-6.4, path('M-15 -7.4C-11 -15.6 -1 -16 5 -6.6C0 -2 -9.6 -1.8 -15 -7.4Z', '#FFF9F2') + `<ellipse cx="-4.4" cy="-8.6" rx="5.6" ry="6" fill="#2F1813"/><circle cx="-2.4" cy="-10.8" r="1.9" fill="#fff"/>` + line('M-16.8 -7.6C-12 -16.2 -1 -17 5.2 -6.6', HAIR, lash) + line('M-12 -3.8C-8 -1.4 -2 -1.4 2 -3.6', SKIN_D, 1.2), line('M-15 -7.6C-9 -3.6 -1 -3.6 4.6 -7', HAIR, 2.8));
  s += eye(26.4, path('M19.2 -6.6C22.2 -15.8 30 -15.8 33.4 -7.6C29.8 -2.2 23.2 -1.8 19.2 -6.6Z', '#FFF9F2') + `<ellipse cx="26.6" cy="-8.6" rx="5" ry="6" fill="#2F1813"/><circle cx="28.4" cy="-10.8" r="1.8" fill="#fff"/>` + line('M19 -6.6C22.2 -17 30.6 -16.6 35 -8', HAIR, lash) + line('M22 -3.4C25 -1.4 29 -1.6 31.4 -3.8', SKIN_D, 1.2), line('M19.4 -7C23 -3.6 29 -4 33 -7.6', HAIR, 2.8));
  // nose and mouth
  s += about(15, 12, .6, 3.4, path('M14.6 -12C13.4 -2 12.4 5 14.6 9.4C17.4 11.4 21 10.4 21.4 7.6C20.4 2 18 -5 17.6 -12Z', '#E3AE83', 'opacity=".55"') + line('M21 1.6C22.8 4.6 25 7.6 24.8 10.8C24.6 13.8 21.6 15 18.6 14.4', SKIN_D, 1.9) + line('M6.6 8C3.8 10.6 4.4 14.4 8 14.6M10.6 15C12.8 14.4 15 14.8 16.6 15.6', SKIN_D, 2.2));
  s += about(14, 26, .7, 3.2, path('M-6.6 22C1 23.4 8 21.6 13.4 22.2C15.2 22.7 17 22.6 18.8 22.1C23 21.8 28 23 33 21.6C30.4 28.6 23 34 13.2 34C4.4 34 -3 29.8 -6.6 22Z', '#BE665A') + path('M-2.6 24.2C8 25.8 21 25.8 30 23.8C26.6 28.2 20 30 12.8 29.9C6 29.8 .6 28 -2.6 24.2Z', '#FFFDFA'));
  if (c < .7) s += `<g opacity="${(1 - c / .7).toFixed(2)}">` + line('M-8.8 18.6C-10.4 20.8 -10 23.8 -7.8 25.2', SKIN_D, 1.7) + line('M35.2 18.8C36 20.6 35.8 22.4 34.8 23.8', SKIN_D, 1.3) + '</g>';
  if (o.bindi) s += `<circle cx="12.4" cy="-20" r="2" fill="#16090C"/>`;
  // hair in front: parted in the middle, falling either side
  if (long) {
    s += path('M13 -51C25 -46 33.4 -36 36.8 -22C38.6 -14 39.2 -4 39 5C43.6 -6 46.6 -22 44.4 -38C40 -60 28 -74 9 -75C8 -66 9 -58 13 -51Z', HAIR);
    s += path('M13 -51C-3 -46 -18 -34 -24.6 -14C-28.6 0 -28.4 14 -30.4 28C-32 42 -36 56 -38 68C-46 72 -54 70 -59 64C-56 36 -57 4 -54 -24C-50 -60 -24 -80 9 -75C8 -66 9 -58 13 -51Z', HAIR);
    s += line('M5 -66C-20 -62 -37 -42 -41 -14C-43 8 -43 34 -48 56', HAIR_L, 2.2) + line('M8 -57C-12 -51 -28 -36 -32.6 -12C-35 6 -35 22 -39 42', HAIR_M, 3) + line('M14 -66C29 -60 38.6 -46 40.6 -26C42 -6 41 24 37 48', HAIR_M, 2.6) + line('M11.4 -72C10.4 -64 11 -57 13 -51', '#8A5A40', 1.7);
  } else {
    s += path('M13 -51C24 -47 32 -39 35.6 -27C37.2 -22 37.8 -18 37.8 -14C43 -22 44 -32 42 -40C37.6 -60 27 -72 9 -73C8 -65 9 -58 13 -51Z', HAIR);
    s += path('M13 -51C-3 -48 -18 -38 -25 -20C-27.6 -13 -30 -8 -34 -6C-38 4 -38 14 -35 24C-47 16 -52 -6 -50 -26C-46 -60 -20 -78 9 -73C8 -65 9 -58 13 -51Z', HAIR);
    s += line('M4 -66C-16 -62 -32 -48 -42 -28', HAIR_L, 2.2) + line('M6 -57C-12 -52 -27 -38 -38 -18', HAIR_M, 3) + line('M11.4 -70C10.4 -63 11 -57 13 -51', '#8A5A40', 1.7);
  }
  if (o.glasses) s += `<g transform="rotate(-3)" stroke="#C99A3C" stroke-width="2.6"><path d="M-27 -62C-29 -50 -20 -44 -10 -46C-2 -48 2 -56 1 -64C-8 -68 -20 -67 -27 -62Z" fill="#6E5A58"/><path d="M14 -64C14 -56 19 -48 27 -47C34 -47 38 -53 36 -60C30 -66 21 -67 14 -64Z" fill="#6E5A58"/><path d="M1 -62C5 -65 10 -65 14 -62M-27 -60C-36 -54 -42 -44 -46 -30" fill="none"/></g>` + line('M-22 -59C-18 -62 -13 -63 -8 -63M20 -61C24 -62 28 -61 31 -59', '#B9A7A0', 2);
  if (o.earring) s += long ? `<g transform="translate(-28 30)"><circle r="2.2" fill="#E7B43C"/><path d="M-5 11C-4.6 3 4.6 3 5 11Z" fill="#E7B43C"/><circle cy="13.6" r="2.2" fill="#E7B43C"/></g>` : `<circle cx="-31" cy="15" r="3" fill="#E7B43C"/>`;
  return s + '</g>';
}

function hairTail(chain, style, G = ADULT) {
  const at = (k, dx) => curve(chain.slice(0, k).map(([x, y], i) => [x + dx * (1 - i * .16), y]));
  if (style === 'pony') {
    const [x, y] = chain[0], b = G.bow;
    return path(limb(chain, [11, 20, 19, 15, 4].map(w => w * (1 - .12 * G.child))), HAIR) + line(at(5, -2), HAIR_L, 1.3) + line(at(4, 3), HAIR_M, 1.4)
      + (b > .05 ? `<g transform="translate(${f(x - 3)} ${f(y - 1)}) rotate(-24) scale(${(b * 1.15).toFixed(2)})"><path d="M0 0C-5 -11 -17 -12 -17 -4C-17 4 -6 5 0 0C5 -11 17 -12 17 -4C17 4 6 5 0 0Z" fill="#E0463F"/><path d="M-1 1L-9 14L-4 13L1 3L7 13L11 11L2 0Z" fill="#B32F2E"/><circle r="3.4" fill="#B32F2E"/></g>` : '');
  }
  // long, darker at the root and browner at the ends, with loose strands
  const [a, e] = [chain[1], chain[4]], [ex, ey] = e, p = chain[3];
  const wisp = (o, l, w) => path(limb([[p[0] + o, p[1]], [lerp(p[0], ex, .6) + o * .9, lerp(p[1], ey, .6)], [ex + o * .7 - 2, ey + l]], [12, w, 1.5]), 'url(#hg)');
  return `<linearGradient id="hg" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(ex)}" y2="${f(ey + 8)}"><stop stop-color="${HAIR}"/><stop offset="1" stop-color="#5B3626"/></linearGradient>`
    + wisp(-9, 9, 9) + wisp(8, 4, 9) + wisp(0, 14, 11) + path(limb(chain, [23, 30, 33, 30, 15]), 'url(#hg)') + line(at(5, 7), HAIR_M, 1.5) + line(at(5, -1), HAIR_L, 1.2) + line(at(4, -9), HAIR_M, 1.5);
}

// --- outfits ----------------------------------------------------------------
const neck = P => path(limb([P.up(84, 1), P.up(96, 3), P.up(105, 4)], [15, 11.5, 12].map(w => w * (1 - .16 * P.G.child))), SKIN_D);
const strap = (P, col, w = 4) => line(curve([P.up(88, -6), P.up(66, 9), P.up(30, 2), P.up(10, -18)]), col, w);

const OUTFITS = {
  // Delhi Public School: green blazer, grey skirt, hair tied back, school bag
  school: { hair: 'pony', draw(P, hair) {
    const sk = skirt(P, 34, P.hip[1] + 62 * P.G.leg, '#6F757C', 10), z = 1 + .24 * P.G.child, bg = (d, o) => P.up(54 + (d - 54) * z, -12 + (o + 12) * z);
    return arm(P, 'F', '#123A2E', [17, 16, 14, 13.5, 13], SKIN_D)
      + bareLeg(P.hF, P.kF, P.aF, SKIN_D) + path(limb([mid(P.kF, P.aF, .42), P.aF], [17, 11.5]), '#D5DBDD') + shoe(P.aF, P.pF, 'mary', '#14141A', '#000')
      + bareLeg(P.hN, P.kN, P.aN, SKIN) + path(limb([mid(P.kN, P.aN, .42), P.aN], [18, 12]), '#FFFFFF') + shoe(P.aN, P.pN, 'mary', '#1C1C24', '#000')
      + path(sk.d, '#7D848B') + [.2, .4, .6, .8].map(t => line(`M${f(lerp(-9, 9, t))} ${f(P.hip[1] - 26)}L${f(lerp(sk.L, sk.R, t))} ${f(sk.hemY + 2)}`, '#5C6268', 1.3)).join('')
      // satchel on the back
      + path(curve([bg(84, -12), bg(78, -38), bg(40, -42), bg(22, -34), bg(26, -10)], true), '#D8403A') + path(curve([bg(50, -14), bg(50, -40), bg(26, -37), bg(24, -12)], true), '#B32F2E')
      + neck(P) + torso(P, '#FFFFFF', { len: 2 }) + path(`M${P.up(84, 8).map(f).join(' ')}L${P.up(60, 17).map(f).join(' ')}L${P.up(54, 13).map(f).join(' ')}L${P.up(80, 5).map(f).join(' ')}Z`, '#123A2E')
      + path(curve([P.up(90, -5), P.up(78, -14), P.up(40, -12), P.up(-2, -19), P.up(-2, 6), P.up(36, 8), P.up(70, 8), P.up(90, 4)], true), '#1B5140') + `<circle cx="${f(P.up(64, 4)[0])}" cy="${f(P.up(64, 4)[1])}" r="3.2" fill="#E8B93B"/>`
      + line(curve([P.up(88, 2), P.up(66, 5), P.up(40, -8)]), '#B32F2E', 5)
      + hair + head(P, {}, 'pony') + arm(P, 'N', '#1B5140', [18.5, 17, 15, 14, 13.5], SKIN);
  } },
  // IISER Mohali: cream sweater, wide jeans, aviators
  campus: { hair: 'long', draw(P, hair) {
    const w = [33, 31, 29, 32, 35], w2 = [31, 29, 27, 30, 33];
    return arm(P, 'F', '#D9BE93', [17, 16, 15, 14.5, 13], SKIN_D)
      + shoe(P.aF, P.pF, 'sneaker', '#D9DEE3', '#AEB6BF') + trouser(P.hF, P.kF, P.aF, P.pF, w2, '#24498A', 2)
      + shoe(P.aN, P.pN, 'sneaker', '#FFFFFF', '#C9D0D8') + trouser(P.hN, P.kN, P.aN, P.pN, w, '#2F5FAF', 2)
      + line(curve([[P.hN[0] - 3, P.hN[1] + 6], mid(P.hN, P.kN), P.kN, mid(P.kN, P.aN, .9)]), '#234A8E', 1.3)
      + neck(P) + torso(P, '#F3DFBA', { len: 6, flare: 1 }) + path(curve([P.up(84, -8), P.up(60, -14), P.up(30, -10), P.up(-5, -18), P.up(-5, -6), P.up(34, -2), P.up(70, -5)], true), '#E2C697')
      + line(curve([P.up(-1, -17), P.up(-1, 14)]), '#CDAE7C', 1.2)
      + hair + head(P, { glasses: true }, 'long') + arm(P, 'N', '#F3DFBA', [18.5, 17.5, 16, 15, 13.5], SKIN) ;
  } },
  // IIT BHU: lab coat over a printed kurta
  lab: { hair: 'long', draw(P, hair) {
    const k = skirt(P, 34, P.hip[1] + 92, '', 8), c = skirt(P, 40, P.hip[1] + 62, '', 13, -2 * P.walk);
    const dots = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) dots.push(`<circle cx="${f(lerp(k.L + 10, k.R - 10, (j + (i % 2 ? .5 : 0)) / 2.6))}" cy="${f(k.hemY - 6 - i * 10)}" r="1.5" fill="#C2476A"/>`);
    return arm(P, 'F', '#D3DBDF', [18, 17, 15.5, 15, 15], SKIN_D)
      + shoe(P.aF, P.pF, 'jutti', '#B5842C', '#7C5A18') + trouser(P.hF, P.kF, P.aF, P.pF, [26, 24, 20, 18, 15], '#D8A7B4', 6)
      + shoe(P.aN, P.pN, 'jutti', '#D9A23A', '#8F6A20') + trouser(P.hN, P.kN, P.aN, P.pN, [26, 24, 20, 18, 15], '#E7BBC6', 6)
      + path(k.d, '#F6D3DB') + dots.join('') + line(`M${f(k.L + 2)} ${f(k.hemY - 1)}Q${f((k.L + k.R) / 2)} ${f(k.hemY + 4)} ${f(k.R - 2)} ${f(k.hemY - 1)}`, '#E29A2E', 3)
      + neck(P) + torso(P, '#F6D3DB', { len: -12 })
      + path(c.d, '#FFFFFF') + path(curve([P.up(91, -5), P.up(78, -15), P.up(38, -13), P.up(6, -20), P.up(6, 9), P.up(38, 8), P.up(68, 9), P.up(88, 2)], true), '#FFFFFF')
      + path(curve([P.up(80, -14), P.up(40, -13), P.up(0, -20), P.up(-40, -24), P.up(-40, -10), P.up(0, -8), P.up(40, -3), P.up(74, -6)], true), '#DFE7EA')
      + line(curve([P.up(88, 4), P.up(62, 10), P.up(20, 10), P.up(-50, Math.min(c.R - 4, 22))]), '#B9C6CC', 1.4)
      + path(`M${P.up(22, -3).map(f).join(' ')}l15 1l-1 14l-15 -1Z`, '#E9F0F2') + `<path d="M${P.up(24, 4).map(f).join(' ')}v-9" stroke="#2F6FC4" stroke-width="2.4"/>`
      + hair + head(P, { earring: true, bindi: true }, 'long') + arm(P, 'N', '#FFFFFF', [20, 18.5, 17, 16, 16], SKIN);
  } },
  // IIM Raipur: indigo block-print kurta, marigold dupatta in the wind
  kurta: { hair: 'long', draw(P, hair, env) {
    const k = skirt(P, 34, P.hip[1] + 96, '', 9, -3 * P.walk);
    const w = env.wind, t = P.time;
    const dup = (o, len) => { const s = P.up(84, -8 + o); const pts = [s]; for (let i = 1; i < 6; i++) pts.push([s[0] - i * len * (.55 + w * .45), s[1] + i * len * (.75 - w * .62) + Math.sin(t * 4.2 - i * 1.1 + o) * (2 + 3 * w) * i * .6]); return pts; };
    const pr = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const u = (j + (i % 2 ? .5 : 0)) / 3.6, y = k.hemY - 12 - i * 13, x = lerp(lerp(k.L, -10, i / 8) + 8, lerp(k.R, 10, i / 8) - 8, u); pr.push(`<path d="M${f(x)} ${f(y - 3)}l2.6 3l-2.6 3l-2.6 -3Z" fill="#E9E2F2"/>`); }
    const d1 = dup(0, 20), d2 = dup(4, 16);
    return arm(P, 'F', '#1F2350', [17, 16, 14, 13, 11], SKIN_D, 1)
      + path(limb(d2, [10, 18, 20, 20, 19, 15], false), '#D98A1B')
      + shoe(P.aF, P.pF, 'jutti', '#9B3B34', '#E8B93B') + trouser(P.hF, P.kF, P.aF, P.pF, [26, 24, 21, 20, 17], '#CFC7DA', 5)
      + shoe(P.aN, P.pN, 'jutti', '#BF4A3F', '#E8B93B') + trouser(P.hN, P.kN, P.aN, P.pN, [26, 24, 21, 20, 17], '#EFE8F5', 5)
      + path(k.d, '#2B3170') + pr.join('') + line(`M${f(k.L + 2)} ${f(k.hemY - 2)}Q${f((k.L + k.R) / 2)} ${f(k.hemY + 3)} ${f(k.R - 2)} ${f(k.hemY - 2)}`, '#F4AE2B', 3.4)
      + neck(P) + torso(P, '#2B3170', { len: -12 }) + line(curve([P.up(90, 5), P.up(74, 12), P.up(60, 14)]), '#F4AE2B', 2.4)
      + hair + head(P, { earring: true, bindi: true }, 'long')
      + path(limb([P.up(92, 8), P.up(88, 0), ...d1.slice(0)], [7, 12, 14, 22, 26, 26, 24, 18], false), '#F4AE2B') + line(curve(d1.map(([x, y]) => [x, y + 6])), '#D98A1B', 1.4)
      + arm(P, 'N', '#2B3170', [18.5, 17, 15, 14, 12], SKIN);
  } },
  // The flight: black jacket, joggers, suitcase
  travel: { hair: 'long', draw(P, hair) {
    const h = P.armF[2];
    P.armF = [P.armF[0], [P.sh[0] - 20, P.sh[1] + 44], [P.sh[0] - 46, P.sh[1] + 72]];
    const g = P.armF[2], wob = Math.sin(P.phase * 4 * Math.PI) * 1.2 * P.walk, gy = -P.gShift || 0;
    const bx = g[0] - 46, by = gy - 8;
    const bag = `<g transform="rotate(${f(-13 + wob)} ${f(bx + 18)} ${f(by)})"><path d="M${f(bx + 16)} ${f(by - 86)}V${f(g[1] + 6)}H${f(bx + 38)}V${f(by - 86)}" fill="none" stroke="#9AA3B8" stroke-width="3"/><rect x="${f(bx - 4)}" y="${f(by - 90)}" width="54" height="88" rx="9" fill="#FF6F4E"/><path d="M${f(bx + 8)} ${f(by - 84)}v76M${f(bx + 23)} ${f(by - 84)}v76M${f(bx + 38)} ${f(by - 84)}v76" stroke="#D8523A" stroke-width="2.4"/><rect x="${f(bx + 27)}" y="${f(by - 70)}" width="17" height="11" rx="1.5" fill="#FFE9B8"/><circle cx="${f(bx + 6)}" cy="${f(by)}" r="5" fill="#20243A"/><circle cx="${f(bx + 40)}" cy="${f(by)}" r="5" fill="#20243A"/></g>`;
    return bag + arm(P, 'F', '#23263B', [18, 17, 16, 15, 13.5], SKIN_D)
      + shoe(P.aF, P.pF, 'sneaker', '#C8CDDA', '#8D95AB') + trouser(P.hF, P.kF, P.aF, P.pF, [30, 27, 23, 22, 17], '#5E6684', 4)
      + shoe(P.aN, P.pN, 'sneaker', '#FFFFFF', '#B9C0D2') + trouser(P.hN, P.kN, P.aN, P.pN, [31, 28, 24, 23, 18], '#79829F', 4)
      + neck(P) + torso(P, '#EDEFF6', { len: 6 }) + path(curve([P.up(92, -6), P.up(78, -17), P.up(40, -15), P.up(-4, -20), P.up(-6, 4), P.up(36, 5), P.up(70, 7), P.up(90, 5)], true), '#343A58')
      + hair + path(curve([P.up(96, -8), P.up(86, -17), P.up(74, -12), P.up(84, 4), P.up(95, 6)], true), '#282D47') + head(P, {}, 'long')
      + arm(P, 'N', '#343A58', [20, 18.5, 17, 16, 14.5], SKIN);
  } },
  // Paris: long coat, scarf, boots
  paris: { hair: 'long', draw(P, hair, env) {
    const c = skirt(P, 40, P.hip[1] + 98, '', 12, -6 * P.walk), t = P.time;
    const sc = [P.up(88, -8)]; for (let i = 1; i < 5; i++) sc.push([sc[0][0] - 4 - i * (5 + 8 * P.walk), sc[0][1] + i * (14 - 4 * P.walk) + Math.sin(t * 5 - i) * 1.6 * P.walk * i]);
    return arm(P, 'F', '#8E5A2B', [19, 18, 16.5, 16, 15], SKIN_D)
      + shoe(P.aF, P.pF, 'boot', '#1A1220', '#0C0810') + trouser(P.hF, P.kF, P.aF, P.pF, [28, 25, 20, 18, 15], '#20182A', 22)
      + shoe(P.aN, P.pN, 'boot', '#2B1E33', '#0C0810') + trouser(P.hN, P.kN, P.aN, P.pN, [28, 25, 20, 18, 15], '#2E2339', 22)
      + neck(P) + torso(P, '#F1E9E0', { len: 4 })
      + path(c.d, '#C98A45') + path(curve([P.up(92, -6), P.up(79, -16), P.up(40, -13), P.up(6, -20), P.up(4, 12), P.up(40, 12), P.up(66, 15), P.up(90, 6)], true), '#C98A45')
      + path(`M${P.up(78, -15).map(f).join(' ')}C${P.up(40, -13).map(f).join(' ')} ${P.up(10, -20).map(f).join(' ')} ${f(c.L)} ${f(c.hemY)}L${f(c.L + 15)} ${f(c.hemY + 2)}C${P.up(0, -8).map(f).join(' ')} ${P.up(40, -4).map(f).join(' ')} ${P.up(74, -6).map(f).join(' ')}Z`, '#A86E31')
      + line(`M${P.up(86, 8).map(f).join(' ')}L${P.up(38, 8).map(f).join(' ')}L${f(c.R - 10)} ${f(c.hemY)}`, '#8E5A2B', 1.5)
      + line(curve([P.up(38, -14), P.up(36, 0), P.up(38, 13)]), '#8E5A2B', 5)
      + hair + path(limb(sc, [12, 15, 15, 14, 12], false), '#C4373B') + head(P, { earring: false }, 'long')
      + path(curve([P.up(99, -7), P.up(90, -11), P.up(84, 0), P.up(87, 11), P.up(97, 11), P.up(100, 3)], true), '#E04B48') + line(curve([P.up(94, -9), P.up(89, 1), P.up(93, 11)]), '#A92C33', 1.3)
      + arm(P, 'N', '#C98A45', [21, 19.5, 18, 17, 16], SKIN);
  } },
  // Gym
  gym: { hair: 'pony', draw(P, hair) {
    const leg = [32, 28, 19, 20, 11], l2 = [30, 26, 18, 19, 10.5];
    const b = P.up(8, -20);
    return arm(P, 'F', '#DCCBB5', [18, 18, 18], SKIN_D, .62)
      + shoe(P.aF, P.pF, 'sneaker', '#D98A6A', '#8C4A3A') + trouser(P.hF, P.kF, P.aF, P.pF, l2, '#1D1226', 4)
      + shoe(P.aN, P.pN, 'sneaker', '#FF7A45', '#FBF3E7') + trouser(P.hN, P.kN, P.aN, P.pN, leg, '#33203F', 4)
      + line(curve([[P.hN[0] + 3, P.hN[1] + 4], mid(P.hN, P.kN), P.kN, mid(P.kN, P.aN, .8)]), '#FF7A45', 2)
      + neck(P) + torso(P, '#FBF3E7', { len: 16, flare: 3 }) + path(curve([P.up(80, -14), P.up(50, -14), P.up(10, -18), P.up(-15, -20), P.up(-14, -8), P.up(30, -4), P.up(74, -6)], true), '#E6D6C2')
      + hair + head(P, {}, 'pony')
      + `<g transform="translate(${f(b[0] - 22)} ${f(b[1] + 4)}) rotate(${f(Math.sin(P.phase * 4 * Math.PI) * 4 * P.walk)} 22 -60)"><rect x="-14" y="-4" width="66" height="34" rx="13" fill="#FF7A45"/><rect x="-14" y="8" width="66" height="7" fill="#D95B2C"/><path d="M0 -4C6 -60 22 -80 26 -84" stroke="#D95B2C" stroke-width="4" fill="none"/></g>`
      + arm(P, 'N', '#FBF3E7', [20, 20, 20], SKIN, .62);
  } },
  // Now: ink suit, open collar
  suit: { hair: 'long', draw(P, hair) {
    const w = [31, 29, 26, 27, 28];
    return arm(P, 'F', '#141A3A', [18, 17, 15.5, 14.5, 13.5], SKIN_D)
      + shoe(P.aF, P.pF, 'loafer', '#15101A', '#000') + trouser(P.hF, P.kF, P.aF, P.pF, [29, 27, 24, 25, 26], '#151B3E', 3)
      + shoe(P.aN, P.pN, 'loafer', '#2A1A24', '#000') + trouser(P.hN, P.kN, P.aN, P.pN, w, '#222A5C', 3)
      + line(curve([[P.hN[0] + 2, P.hN[1] + 10], mid(P.hN, P.kN), P.kN, mid(P.kN, P.aN, .92)]), '#151B3E', 1.4)
      + neck(P) + torso(P, '#FFFFFF', { len: 4 })
      + path(curve([P.up(92, -6), P.up(79, -16), P.up(42, -12), P.up(0, -20), P.up(-14, -20), P.up(-14, 8), P.up(30, 10), P.up(52, 12), P.up(90, 5)], true), '#222A5C')
      + path(curve([P.up(80, -15), P.up(42, -12), P.up(-14, -20), P.up(-14, -8), P.up(40, -4), P.up(76, -7)], true), '#181E47')
      + path(`M${P.up(92, 3).map(f).join(' ')}L${P.up(74, 6).map(f).join(' ')}L${P.up(70, 12).map(f).join(' ')}L${P.up(48, 12).map(f).join(' ')}L${P.up(80, 9).map(f).join(' ')}Z`, '#2F397A') + `<circle cx="${f(P.up(34, 8)[0])}" cy="${f(P.up(34, 8)[1])}" r="1.8" fill="#F4AE2B"/>`
      + hair + head(P, { earring: true }, 'long') + arm(P, 'N', '#222A5C', [19.5, 18.5, 17, 16, 14.5], SKIN);
  } },
};
export const outfitNames = Object.keys(OUTFITS);

export class Walker {
  constructor(g) { this.g = g; this.tail = null; this.walk = 0; this.phase = 0; this.dir = 1; this.turn = 1; this.outfit = 'school'; this.age = 24; this.x = null; }
  update(x, dt, time, ground, wind = .2, cam = 0) {
    if (this.x === null) this.x = x;
    const dx = x - this.x; this.x = x;
    const G = this.G = this.G?.age === this.age ? this.G : grown(this.age), k = G.k;
    const speed = Math.abs(dx) / Math.max(dt, .001);
    if (Math.abs(dx) > .3) this.dir = Math.sign(dx);
    this.turn += (this.dir - this.turn) * Math.min(1, dt * 12);
    const target = speed > 12 ? 1 : 0;
    this.walk += (target - this.walk) * Math.min(1, dt * (target ? 10 : 6));
    const st = strideOn((ground(x - 20) - ground(x + 20)) / 40);
    this.phase = ((this.phase + Math.min(Math.abs(dx) / (CYCLE * k * G.leg * st), dt * (1.8 + .5 * G.child))) % 1 + 1) % 1; // long walks between stops glide at a brisk pace
    const g0 = ground(x);
    const P = pose(this.phase, smooth(this.walk), d => (g0 - ground(x + d * k * this.dir)) / k, time, G);
    if (this.reach) { // near hand held out to a point, elbow hanging
      const s = [P.sh[0], P.sh[1] + 3], [hx, hy] = this.reach, d = Math.min(Math.hypot(hx - s[0], hy - s[1]), UARM + FARM - 1), a = Math.atan2(hy - s[1], hx - s[0]);
      const e = a + Math.acos((UARM * UARM + d * d - FARM * FARM) / (2 * UARM * d)), hand = [s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d];
      P.armN = [s, [s[0] + Math.cos(e) * UARM, s[1] + Math.sin(e) * UARM], hand];
    }
    const o = OUTFITS[this.outfit];
    this.hair(P, o.hair, dt, time, clamp(speed / 900, 0, 1), wind);
    const s = Math.abs(this.turn) < .12 ? .12 * Math.sign(this.turn || 1) : this.turn;
    this.g.setAttribute('transform', `translate(${f(x - cam)} ${f(g0)}) scale(${(s * k).toFixed(3)} ${k.toFixed(3)})`);
    this.g.innerHTML = o.draw(P, hairTail(this.tail.map(p => [p[0], p[1]]), o.hair, G), { wind });
  }
  hair(P, style, dt, time, speed, wind) {
    const G = P.G, m = G.m, root = style === 'pony' ? [P.head[0] - 20 * m, P.head[1] - (13 + 5 * G.child) * m] : [P.head[0] - 14 * m, P.head[1] + 12 * m];
    const n = 5, seg = style === 'pony' ? G.tail : G.long;
    const back = speed * .34 + wind * .32;
    const T = [root];
    for (let i = 1; i < n; i++) {
      const a = Math.PI / 2 + back * (.5 + i * .22) + Math.sin(time * (2 + wind * 3) - i * .8) * (.03 + wind * .07) + Math.sin(this.phase * 4 * Math.PI - i * .7) * .07 * P.walk + (style === 'pony' && i === 1 ? .55 : 0);
      T.push([T[i - 1][0] + Math.cos(a) * seg, T[i - 1][1] + Math.sin(a) * seg]);
    }
    if (!this.tail || this.style !== style) this.tail = T.map(p => [...p]);
    this.style = style;
    const k = Math.min(1, dt * 14);
    this.tail = this.tail.map((p, i) => i === 0 ? [...root] : [lerp(p[0], T[i][0], k * (1.1 - i * .12)), lerp(p[1], T[i][1], k * (1.1 - i * .12))]);
  }
}
