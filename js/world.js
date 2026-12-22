import raipur from './scene-raipur.js';
import mohali from './scene-mohali.js';
import varanasi, { bulb } from './scene-varanasi.js';
import iim, { rotors } from './scene-iim.js';
import flight, { rise, plane } from './scene-flight.js';
import paris, { shopX, cross } from './scene-paris.js';
import { sculpt, end, body, rec } from './scene-sculpt.js';
import { ICONS } from './items.js';

export const SCENES = [raipur, mohali, varanasi, iim, flight, paris, sculpt, end];
let at = 0; SCENES.forEach(s => { s.x = at; at += s.w; }); // scenes butt up against each other
export const WORLD = at;
const on = (sc, o) => ({ ...o, x: sc.x + o.x, at: o.at && sc.x + o.at });

export const ground = x => x > flight.x && x < flight.x + flight.w ? rise(x - flight.x) : 800;

const item = (id, sc, u, y) => ({ id, x: sc.x + u, y, svg: ICONS[id] });
export const ITEMS = [item('ledger', raipur, 4220), item('mic', mohali, 2560), item('school', mohali, 3350), item('flask', varanasi, 2230), item('laptop', iim, 2120), item('report', paris, 3580), item('cup', sculpt, 700), item('dumbbell', sculpt, 1900)];
export const SPRITES = [on(varanasi, bulb), ...rotors.map(r => on(iim, r)), { ...on(flight, plane), behind: true }, on(paris, cross), on(sculpt, body), on(sculpt, rec)];
export const DOORS = [
  { id: 'thesis', x: iim.x + 1140, y: 562, label: 'Read the thesis in a minute' },
  ...['lvmh', 'lufthansa', 'enroads', 'fintech', 'teamhub', 'python'].map((id, i) => ({ id, x: paris.x + shopX(i), y: 468, label: ['LVMH report', 'Lufthansa dashboard', 'Climate scenario', 'Climate fintech', 'TeamHub algorithm', 'Wage predictor'][i] })),
  { id: 'sculpt', href: 'https://sculpt.cafe', x: sculpt.x + 705, y: 400, label: 'Visit sculpt.cafe' },
  { id: 'insta', href: 'https://www.instagram.com/_shruti30/', x: sculpt.x + 2000, y: 420, label: '@_shruti30' },
];
