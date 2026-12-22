import raipur from './scene-raipur.js';
import mohali from './scene-mohali.js';
import varanasi, { bulb } from './scene-varanasi.js';
import iim, { rotors } from './scene-iim.js';
import flight, { rise, plane } from './scene-flight.js';
import paris, { shopX } from './scene-paris.js';
import { sculpt, end, bodies, rec } from './scene-sculpt.js';
import { ICONS } from './items.js';

export const SCENES = [raipur, mohali, varanasi, iim, flight, paris, sculpt, end];
let at = 0; SCENES.forEach(s => { s.x = at; at += s.w; }); // scenes butt up against each other
export const WORLD = at;
const on = (sc, o) => ({ ...o, x: sc.x + o.x, at: o.at && sc.x + o.at });

export const ground = x => x > flight.x && x < flight.x + flight.w ? rise(x - flight.x) : 800;

const item = (id, sc, u, y) => ({ id, x: sc.x + u, y, svg: ICONS[id] });
export const ITEMS = [item('ledger', raipur, 3220), item('mic', mohali, 2240), item('school', mohali, 3030), item('flask', varanasi, 2230), item('laptop', iim, 1840), item('report', paris, 2407), item('cup', sculpt, 800), item('dumbbell', sculpt, 2460)];
export const SPRITES = [on(varanasi, bulb), ...rotors.map(r => on(iim, r)), { ...on(flight, plane), behind: true }, ...bodies.map(b => on(sculpt, b)), on(sculpt, rec)];
export const DOORS = [
  { id: 'thesis', x: iim.x + 1140, y: 562, label: 'Read the thesis in a minute' },
  { id: 'projects', x: paris.x + shopX, y: 468, label: 'See my school projects' },
  { id: 'sculpt', href: 'https://sculpt.cafe', x: sculpt.x + 870, y: 372, label: 'Visit sculpt.cafe' },
  { id: 'insta', href: 'https://www.instagram.com/_shruti30/', x: sculpt.x + 2560, y: 420, label: '@_shruti30' },
];
