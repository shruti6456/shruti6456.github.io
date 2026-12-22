import { Walker } from './walker.js';
import { SCENES, WORLD, ITEMS, SPRITES, DOORS, ground } from './world.js';
import { paint } from './look.js';
import { letterbox } from './letterbox.js';
import { house } from './house.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const START = 330, END = WORLD - 1500;
const NS = 'http://www.w3.org/2000/svg';

const walkEl = $('#walk'), stage = $('.stage');
const farL = $('.far'), mainL = $('.main'), foreL = $('.fore'), spriteL = $('.sprites'), doorL = $('.doors');
const svg = (w, h, inner) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = inner; return s; };

// ---- build the world once
const layers = [];
const add = (parent, scene, kind, w, inner) => { const el = svg(w, 900, paint(inner)); el.classList.add('art'); parent.append(el); layers.push({ el, scene, kind, w, on: null }); };
SCENES.forEach(sc => {
  if (sc.far) add(farL, sc, 'far', sc.far.w, sc.far.svg());
  add(mainL, sc, 'main', sc.w, sc.main());
  if (sc.fore) add(foreL, sc, 'fore', sc.w, sc.fore());
});
const sprites = SPRITES.map(sp => { const el = svg(sp.w, sp.h, paint(sp.svg)); el.setAttribute('class', `sprite ${sp.cls || ''}`); (sp.behind ? farL : spriteL).append(el); if (sp.spin) el.style.setProperty('--spin', sp.spin + 's'); return { ...sp, el, on: null }; });
const items = ITEMS.map((it, i) => {
  it = { ...it, svg: paint(it.svg) };
  const el = svg(80, 80, it.svg); el.setAttribute('class', 'item'); spriteL.append(el);
  const b = svg(80, 80, it.svg); b.setAttribute('class', 'bagitem'); $('.bag-items').append(b);
  const k = $(`.case [data-item="${it.id}"]`); if (k) k.prepend(svg(80, 80, it.svg));
  return { ...it, el, b, got: false };
});
const doors = DOORS.map(d => {
  const el = document.createElement(d.href ? 'a' : 'button'); el.className = 'door'; el.innerHTML = `<span>${d.label}</span>`;
  if (d.href) { el.href = d.href; el.target = '_blank'; el.rel = 'noopener'; } else el.addEventListener('click', () => openDoor(d.id, el));
  doorL.append(el); return { ...d, el, on: null };
});
const notes = $$('.note').map(el => { const [id, a, b] = el.dataset.at.split(':'), s = SCENES.find(s => s.id === id); return { el, a: s.x + +a, b: s.x + +b, stop: el.dataset.stop ? s.x + +el.dataset.stop : null }; });
const hero = $('.hero');
const walker = new Walker($('#walker'));
const swaps = [{ x: -1e9, to: 'school' }, ...SCENES.flatMap(s => (s.swap || []).map(w => ({ x: s.x + w.x, to: w.to })))];
// how old she is along the lane: a small child at the gate, seventeen when school ends, then a few years more to Paris
const AGES = [[START, 6], [1900, 17], ['mohali', 18], ['varanasi', 20], ['iim', 22], ['flight', 24]].map(([x, a]) => [typeof x === 'string' ? SCENES.find(s => s.id === x).x : x, a]);
const ageAt = x => { let i = AGES.findIndex(k => x < k[0]); if (i === 0) return AGES[0][1]; if (i < 0) return AGES.at(-1)[1]; const [a, u] = AGES[i - 1], [b, v] = AGES[i]; return lerp(u, v, (x - a) / (b - a)); };
const lights = SCENES.flatMap(s => (s.lights || []).map(l => ({ a: s.x + l.x, b: s.x + l.x + l.w })));

// ---- line map
const stops = SCENES.filter(s => s.name);
const rail = $('.rail ol');
stops.forEach((s, i) => {
  const li = document.createElement('li'); const a = document.createElement('a');
  a.href = `#${s.id}`; a.setAttribute('aria-label', 'Go to ' + s.name); a.innerHTML = `<i></i><b>${s.name}</b>`; a.style.setProperty('--at', (s.x / WORLD * 100) + '%');
  a.addEventListener('click', e => { e.preventDefault(); travel(i === 0 ? START : STOPS.find(x => x >= s.x) ?? END); });
  li.append(a); rail.append(li); s.link = a;
});

// ---- layout
let vw, vh, S, top, portrait, len, push = 1;
const measure = () => doors.forEach(d => { const was = d.el.style.display; d.el.style.display = ''; d.w = d.el.offsetWidth; d.h = d.el.offsetHeight; d.el.style.display = was; });
function layout() {
  vw = stage.clientWidth; vh = stage.clientHeight; portrait = vh / vw > 1.1;
  S = portrait ? vh * .56 / 600 : vh / 900;
  top = vh - 900 * S;
  stage.style.setProperty('--s', S); stage.classList.toggle('portrait', portrait);
  layers.forEach(l => { l.el.style.width = l.w * S + 'px'; l.el.style.height = 900 * S + 'px'; l.el.style.top = top + 'px'; });
  sprites.forEach(s => { s.el.style.width = s.w * S + 'px'; s.el.style.height = s.h * S + 'px'; s.el.style.top = top + s.y * S + 'px'; });
  items.forEach(s => { s.el.style.width = s.el.style.height = 74 * S + 'px'; });
  // if two notes would touch on a small screen, slide them a little faster than the lane
  push = Math.max(1, ...notes.slice(1).map((n, i) => (notes[i].el.offsetWidth + 36) / ((n.a - notes[i].b) * S)));
  measure();
  makeStops(); buildMap();
  walkEl.style.height = len + vh + 'px';
  const w = $('#walker-svg'); w.style.width = '100%'; w.style.height = 900 * S + 'px'; w.style.top = top + 'px'; w.setAttribute('viewBox', `0 0 ${vw / S} 900`);
}
// ---- stops: every text gets one; a street of shops gets as many as the screen needs to show each sign
const SIGNS = [...doors].sort((a, b) => a.x - b.x);
const SIGN = 47; // a sign's pointer always ends this far below its y, however small the screen, so it never covers what it points at
const HEAD = { back: 34, front: 26, top: 486 }; // world units round her: how far her hair and face reach, and where her head starts
// a sign reads when its words are on the screen and she is not in front of them, for as long as she drifts past
const reads = (p, d) => [-DRIFT, 0, DRIFT].every(k => {
  const at = anchor(p) * vw, c = (d.x - p - k) * S, l = c - d.w / 2 + 14, r = c + d.w / 2 - 14;
  return l > -at && r < vw - at && (d.y + SIGN < HEAD.top || l > HEAD.front * S || r < -HEAD.back * S);
});
let STOPS = [START];
function makeStops() {
  const out = [START], seen = d => out.some(p => reads(p, d));
  // a sign belongs to the text it stands under, or else to the text before it
  const owner = d => notes.find(n => d.x >= n.a && d.x <= n.b) || notes.findLast(n => n.a <= d.x);
  for (const n of notes) {
    const a = Math.max(n.a, START), b = Math.min(n.b, END);
    if (n.el.classList.contains('hello') || a >= b) continue;
    let p = n.stop != null ? clamp(n.stop, a, b) : (a + b) / 2;
    const it = items.find(i => i.x > a && i.x < b); if (it && n.stop == null) p = Math.max(p, Math.min(b, it.x + 12));
    const mine = SIGNS.filter(d => owner(d) === n && !seen(d));
    if (mine.every(d => reads(p, d))) { out.push(p); continue; }
    // stand where the most signs read at once, the first of them towards the left; with none, stand just before it
    for (let k = 0; k < mine.length;) {
      const want = mine[k].x + anchor(b) * vw / S - Math.min(150 / S, anchor(b) * vw / S), run = q => { let i = k; while (i < mine.length && reads(q, mine[i])) i++; return i - k; };
      let q = clamp(mine[k].x - (vw * (1 - anchor(b)) / 2) / S, a, b), most = 0;
      for (let t = a; t <= b; t += 4) { const c = run(t); if (c > most || (c && c === most && Math.abs(t - want) < Math.abs(q - want))) { most = c; q = t; } }
      out.push(q); k += most || 1;
    }
  }
  STOPS = out.sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 40);
}
// ---- the scroll map: scrolling walks her from stop to stop; near each stop she slows down, so there is a short stretch
// of scrolling where she drifts and you read. She changes pace over the first and last quarter of the way and is level in between.
const PACE = 2.4, PAUSE = .16, DRIFT = 45; // screen pixels she covers per pixel scrolled between stops; a pause's share of the screen height; world units she drifts while you read
const RAMP = .25, TOP = 2.2; // the share of the way spent changing pace; the fastest she ever walks, in screens a second, however hard you flick
let MAP = [];
// distance covered at t, starting and ending at speed v (a share of the average) so there is no lurch where a pause meets the walk
const pace = (t, v) => { const p = (1 - v * RAMP) / (1 - RAMP), up = u => v * u + (p - v) * u * u / (2 * RAMP); return t < RAMP ? up(t) : t > 1 - RAMP ? 1 - up(1 - t) : up(RAMP) + p * (t - RAMP); };
function buildMap() {
  const D = vh * PAUSE, R = PACE / S, slow = Math.min(1, 2 * DRIFT / D / R); // a pause's scroll length; world units per scrolled pixel
  MAP = []; let y = 0;
  const seg = (x0, x1, h, ease) => { if (h > 0 && x1 > x0) { MAP.push({ y0: y, y1: y + h, x0, x1, ease }); y += h; } };
  STOPS.forEach((s, i) => {
    const prev = STOPS[i - 1], next = STOPS[i + 1];
    const d0 = i ? Math.min(DRIFT, (s - prev) / 4) : 0, d1 = Math.min(DRIFT, ((next ?? END) - s) / 4);
    if (i) seg(prev + Math.min(DRIFT, (s - prev) / 4), s - d0, (s - d0 - prev - Math.min(DRIFT, (s - prev) / 4)) / R, slow);
    seg(s - d0, s + d1, i ? D : D / 2, 0);
  });
  const last = STOPS.at(-1) + Math.min(DRIFT, (END - STOPS.at(-1)) / 4);
  seg(last, END, (END - last) / R, 0);
  len = y;
}
const segAt = r => { let lo = 0, hi = MAP.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (MAP[m].y1 <= r) lo = m + 1; else hi = m; } return MAP[lo]; };
// where she walks on the screen; further left on a phone, so what she is walking towards has room
const anchor = x => portrait ? .24 : lerp(.11, .34, ease((x - START) / 1100));

// ---- frame
let px = START, prev = performance.now(), first = true, cur = -1, count = 0;
let hold = null;
function xOf(y) { const r = clamp(y - walkEl.offsetTop, 0, len), g = segAt(r), t = (r - g.y0) / (g.y1 - g.y0); return g.x0 + (g.x1 - g.x0) * (g.ease ? pace(t, g.ease) : t); }
function yOf(x) {
  x = clamp(x, START, END); const g = MAP.find(g => x <= g.x1) || MAP.at(-1), u = clamp((x - g.x0) / (g.x1 - g.x0), 0, 1);
  let t = u; if (g.ease) { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { t = (lo + hi) / 2; if (pace(t, g.ease) < u) lo = t; else hi = t; } }
  return walkEl.offsetTop + g.y0 + t * (g.y1 - g.y0);
}
const target = () => hold ?? xOf(scrollY);
let tween = null;
const io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (tween) {
    const t = tween.dur ? clamp((now - tween.t0) / tween.dur, 0, 1) : 1, y = lerp(tween.y0, tween.y1, io(t));
    scrollTo(0, y);
    if (t >= 1) tween = null;
  }
  const past = scrollY > walkEl.offsetTop + len + vh * .9;
  if (!past || first) {
    const tx = target();
    // a hard flick can throw the page several screens in an instant: she hurries, but never blurs past. Jumps across the lane (the map, the scrollbar) are not held back
    const far = tween || Math.abs(tx - px) > 6 * vw / S, most = far ? Infinity : TOP * vw / S * dt;
    px = first || still ? tx : px + clamp((tx - px) * (1 - Math.exp(-dt * 7)), -most, most);
    if (Math.abs(tx - px) < .2) px = tx;
    draw(dt, now / 1000);
  }
  document.body.classList.toggle('read', past);
  first = false;
  requestAnimationFrame(frame);
}
function draw(dt, time) {
  const cam = px - anchor(px) * vw / S, right = cam + vw / S, mid = cam + vw / S / 2;
  for (const l of layers) {
    const sc = l.scene; let x, op = 1;
    if (l.kind === 'far') {
      const c = sc.x + sc.w / 2, d = Math.abs(mid - c); x = (c - mid) * sc.far.p * S + vw / 2 - l.w / 2 * S;
      op = 1 - ease((d - sc.w / 2 + 420) / 840);
    } else x = (sc.x - cam) * S;
    const on = (op > 0 || l.kind !== 'far') && x < vw * 1.9 && x + l.w * S > -vw * .5; // early, so it is painted before it is seen
    if (on !== l.on) { l.el.style.visibility = on ? '' : 'hidden'; l.on = on; }
    if (on) { l.el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; if (l.kind === 'far') l.el.style.opacity = op.toFixed(3); }
  }
  const place = (o, w) => { const p = o.p ?? 1, x = p === 1 ? (o.x - cam) * S : (o.x - mid) * p * S + vw / 2; const on = x < vw + 40 && x + w > -40; if (on !== o.on) { o.el.style.display = on ? '' : 'none'; o.on = on; } return on ? x : null; };
  for (const s of sprites) { const x = place(s, s.w * S); if (x !== null) { s.el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; if (s.at) s.el.classList.toggle('lit', px > s.at); } }
  for (const d of doors) { const x = place(d, 200); if (x !== null) d.el.style.transform = `translate3d(${x.toFixed(1)}px,${(top + (d.y + SIGN) * S - d.h).toFixed(1)}px,0) translateX(-50%)`; }
  let n = 0;
  for (const it of items) {
    const got = px > it.x - 6; if (got) n++;
    if (got !== it.got) { it.got = got; it.el.classList.toggle('got', got); it.b.classList.toggle('in', got); }
    const x = place(it, 80 * S); if (x !== null) it.el.style.transform = `translate3d(${(x - 37 * S).toFixed(1)}px,${(top + (it.y ?? 640) * S).toFixed(1)}px,0)`;
  }
  if (n !== count) { count = n; $('.bag-n').textContent = n; $('.bag').classList.toggle('has', n > 0); if (n && !first) { const b = $('.bag'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
  // text: arrives with the world, waits, leaves with the world
  for (const t of notes) {
    const dx = (px < t.a ? t.a - px : px > t.b ? t.b - px : 0) * S * push, w = vw;
    const on = Math.abs(dx) < w; if (on !== t.on) { t.el.style.visibility = on ? 'visible' : 'hidden'; t.on = on; }
    if (on) t.el.style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`;
    const inn = Math.abs(dx) < w * .34; if (inn !== t.inn) { t.el.classList.toggle('in', inn); t.inn = inn; }
  }
  hero.style.transform = `translate3d(${(-(px - START) * S * (portrait ? 1 : .9) + (portrait ? 0 : (anchor(START) - anchor(px)) * -vw * .9)).toFixed(1)}px,0,0)`;
  hero.style.visibility = px < START + (portrait ? vw : vw * 1.4) / S ? 'visible' : 'hidden';
  // her
  let o = swaps[0].to; for (const w of swaps) if (px > w.x) o = w.to;
  walker.outfit = o; walker.age = ageAt(px); walker.g0 = cam;
  const wind = SCENES.find(s => px >= s.x && px < s.x + s.w)?.wind ?? .15;
  walker.update(px, dt, time, ground, wind, cam);
  document.body.classList.toggle('show', lights.some(l => px > l.a - 260 && px < l.b));
  // line map
  let c = 0; stops.forEach((s, i) => { if (px >= s.x - 40) c = i; });
  if (c !== cur) { stops.forEach((s, i) => { s.link.classList.toggle('done', i <= c); if (i === c) s.link.setAttribute('aria-current', 'location'); else s.link.removeAttribute('aria-current'); }); $('.rail-now').textContent = stops[c].name; cur = c; }
  $('.rail').style.setProperty('--p', (px / WORLD).toFixed(4));
  document.body.classList.toggle('moved', px > START + 60);
}

// ---- moving about
export function goTo(x) { scrollTo(0, yOf(x)); }
// scrolling is yours: she walks as you scroll and stops when you stop. These only help:
function travelY(y1, ms) { hold = null; tween = { y0: scrollY, y1, t0: performance.now(), dur: still ? 0 : ms }; }
function travel(x) { travelY(yOf(x), clamp(500 + Math.abs(x - here()) / 1.8, 700, 2200)); }
const here = () => hold ?? xOf(scrollY);
const stopFrom = (x, dir) => dir > 0 ? STOPS.find(s => s > x + 6) : STOPS.findLast(s => s < x - 6);
// the arrow keys left and right go stop to stop; up, down, space and page keys scroll as usual
addEventListener('keydown', e => {
  if (dlg.open || e.target.closest?.('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey || scrollY > walkEl.offsetTop + len) return;
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!dir) return;
  e.preventDefault(); const n = stopFrom(tween ? xOf(tween.y1) : here(), dir); if (n != null) travel(n);
});
// the page only moves by itself after a key or a button, and lets go the moment you scroll, so the two never pull against each other
const letGo = () => { tween = null; };
for (const t of ['wheel', 'touchstart']) addEventListener(t, letGo, { passive: true });
addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) letGo(); });
$('[data-go=walk]').addEventListener('click', () => travel(STOPS[1]));

if ($('.posting')) letterbox($('.posting'), still);
if ($('.tower')) house($('.tower'), still);

// ---- her bag, closed until you get to it, then opened once (only where the halves lie side by side)
{
  const c = $('.case'), lid = $('.lid');
  if (c && lid && !still && matchMedia('(min-width: 1081px)').matches && c.getBoundingClientRect().top > innerHeight) {
    const back = document.createElement('span'); back.className = 'shell-back'; back.setAttribute('aria-hidden', 'true'); lid.append(back);
    c.classList.add('shut', 'moving');
    const done = () => { c.classList.remove('moving', 'shut'); back.remove(); };
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); setTimeout(() => { c.classList.remove('shut'); setTimeout(done, 1100); }, 250); }, { rootMargin: '0px 0px -30% 0px' });
    io.observe(c);
  }
}

// ---- doors
const dlg = $('#door'); let opener;
function openDoor(id, from) { opener = from; const t = $(`#p-${id}`); dlg.querySelector('.door-body').replaceChildren(t.content.cloneNode(true)); dlg.dataset.id = id; dlg.showModal(); dlg.scrollTop = 0; }
$$('[data-door]').forEach(b => b.addEventListener('click', () => openDoor(b.dataset.door, b)));
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.door-close')) dlg.close(); });
// opening one project closes the last one, which can slide the new title off the top: keep it in view
dlg.addEventListener('toggle', e => { if (e.target.open && e.target.matches('.six details')) e.target.firstElementChild.scrollIntoView({ block: 'nearest' }); }, true);
dlg.addEventListener('close', () => opener?.focus({ preventScroll: true }));
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1600); } catch { location.href = 'mailto:' + b.dataset.copy; } }));

// ---- go
const relayout = () => { tween = null; const x = px, inside = scrollY <= walkEl.offsetTop + len; layout(); if (inside && hold === null) scrollTo(0, yOf(x)); first = true; };
addEventListener('resize', relayout);
layout();
// the signs change width when the typeface arrives, and that moves where she stops
document.fonts.ready.then(() => { const was = doors.map(d => d.w).join(); measure(); if (doors.map(d => d.w).join() !== was) relayout(); });
const q = new URLSearchParams(location.search).get('x'); if (q) { hold = +q; addEventListener('wheel', () => { const x = hold; hold = null; if (x) goTo(x); }, { once: true, passive: true }); }
requestAnimationFrame(frame);
document.documentElement.classList.add('ready');
