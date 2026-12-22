// What goes into the bag, one thing per stop. 80 x 80 each.
import { rect, P, L, C, E, T, rep } from './draw.js';
const I = '#17193A';
export const ICONS = {
  ledger: rect(14, 10, 52, 60, '#1F7A52', { rx: 4 }) + rect(14, 10, 10, 60, '#155A3C') + rect(30, 18, 30, 44, '#FFFFFF') + rep(4, i => L(`M30 ${27 + i * 9}h30`, '#8FC7AB', 1.6)) + L('M40 18v44M50 18v44', '#8FC7AB', 1.6) + rect(40.8, 36.8, 8.4, 7.4, '#FFC72C'),
  mic: P('M32 34L22 68Q20 76 28 76Q34 76 36 69L46 38Z', '#2B3350') + C(45, 24, 16, '#C9CFDB') + L('M33 14L57 34M31 22L50 38M41 9L60 26M34 33L56 13M40 39L61 20', '#7A839B', 1.8) + L('M31 35L47 40', '#FFC72C', 5),
  school: P('M28 18Q28 6 40 6Q52 6 52 18', 'none', { stroke: '#8E1F1F', 'stroke-width': 4 }) + P('M14 72V34Q14 16 32 16H48Q66 16 66 34V72Z', '#E5532D') + rect(20, 44, 40, 24, '#FFC72C', { rx: 4 }) + L('M20 52H60', '#C98A12', 2) + rect(36, 49, 8, 7, '#FFF3DC') + L('M26 20V40M54 20V40', '#B93D1C', 3),
  flask: P('M32 8H48V30L66 66Q69 74 60 74H20Q11 74 14 66L32 30Z', '#EAF7FB') + P('M25 46H55L65 66Q68 73 60 73H20Q12 73 15 66Z', '#C9762E') + rect(28, 6, 24, 6, '#8E97A8', { rx: 3 }) + C(34, 60, 4, '#FFD98A') + C(46, 54, 3, '#FFD98A') + C(48, 66, 2.4, '#FFD98A') + P('M32 8H48V30L66 66Q69 74 60 74H20Q11 74 14 66L32 30Z', 'none', { stroke: I, 'stroke-width': 2.4 }),
  laptop: rect(12, 14, 56, 40, I, { rx: 4 }) + rect(16, 18, 48, 32, '#24346E') + L('M20 44C28 42 30 28 38 32S50 24 60 22', '#FFC72C', 3) + rep(5, i => C(22 + i * 9, [42, 34, 33, 28, 24][i], 2.2, '#F28BB2')) + P('M6 56H74L70 64H10Z', '#C9CFDB') + rect(32, 56, 16, 3, '#8E97A8'),
  report: P('M18 6H52L64 18V74H18Z', '#FFFFFF') + P('M52 6V18H64Z', '#C9CFDB') + T(41, 33, 'ESG', 15, '#1F7A52', { w: 800 }) + rect(25, 41, 30, 5, '#1F7A52') + rect(25, 50, 17, 5, '#D8403A') + rect(25, 59, 24, 5, '#FFC72C') + P('M18 6H52L64 18V74H18Z', 'none', { stroke: I, 'stroke-width': 2 }),
  cup: P('M18 24H58V48Q58 66 38 66Q18 66 18 48Z', '#FF7A45') + P('M58 30h6q8 0 8 10t-12 12', 'none', { stroke: '#FF7A45', 'stroke-width': 5 }) + E(38, 24, 20, 5, '#5B1A3C') + rect(12, 68, 52, 5, '#FBF3E7', { rx: 2.5 }) + L('M30 16q4 -5 0 -10M44 16q4 -5 0 -10', '#C9BDD6', 2.6) + T(38, 51, 's', 24, '#FBF3E7', { w: 750 }),
  dumbbell: rect(22, 36, 36, 8, '#C9CFDB') + rect(8, 22, 10, 36, '#2F6FD0', { rx: 3 }) + rect(17, 27, 7, 26, '#D8403A', { rx: 2 }) + rect(62, 22, 10, 36, '#2F6FD0', { rx: 3 }) + rect(56, 27, 7, 26, '#D8403A', { rx: 2 }) + rect(4, 34, 5, 12, '#FFC72C') + rect(71, 34, 5, 12, '#FFC72C'),
};
