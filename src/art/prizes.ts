/** Hình 500 món quà. Món tự vẽ nằm trong khung 64 x 64; 400 món thêm sau ở morePrizes.ts; đồ mặc và món ăn lấy từ hình có sẵn. */
import { PRIZE_NAMES } from '../prizeNames';
import { MORE_ART } from './morePrizes';
import { C, E, G, P, R, star } from './draw';
import { DRAWERS } from './generated';
import { FOOD } from '../learn';

const W = '#FFFFFF', K = C.ink, RED = '#E8404F', PK = '#F27FA4', LP = '#FBC4D6', YEL = '#FFD02E', GOLD = '#D99A00', BLU = '#3F8FD6', SKY = '#A9DDF5', GRN = '#5FB552', DG = '#2F7D4A', VIO = '#8E6BD6', LIL = '#C9B4F4', ORG = '#F58A32', BRN = '#8A5A33', TAN = '#D9A066', GRY = '#AEBBC6', DK = '#4A5568';
const wheel = (x: number, y: number, r = 6) => E(x, y, r, r, K) + E(x, y, r * 0.45, r * 0.45, GRY);
const eyes = (y: number, d = 8, x = 32, r = 2.8) => E(x - d, y, r, r * 1.2, K) + E(x + d, y, r, r * 1.2, K) + E(x - d + 0.9, y - 1.2, 0.9, 1.1, W) + E(x + d + 0.9, y - 1.2, 0.9, 1.1, W);
const smile = (y: number, x = 32, w = 4) => P(`M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}`, 'none', K, 2);
const cheeks = (y: number, d = 14, x = 32) => E(x - d, y, 3.4, 2.4, PK, 'opacity="0.7"') + E(x + d, y, 3.4, 2.4, PK, 'opacity="0.7"');
/** Hai bên giống nhau. */
const pair = (f: (k: 1 | -1) => string) => f(-1) + f(1);
const shine = (x: number, y: number, a = 4, b = 6) => E(x, y, a, b, W, `opacity="0.6" transform="rotate(25 ${x} ${y})"`);

const DRAWN: Record<string, string> = {
  car: P('M14 32L20 18H42L50 32Z', SKY, RED, 4) + R(4, 30, 56, 18, RED, 8) + P('M32 18V32', 'none', RED, 4) + E(57, 37, 3, 3, YEL) + wheel(18, 48) + wheel(46, 48),
  bus: R(5, 12, 54, 38, YEL, 8) + R(10, 18, 11, 12, SKY, 2) + R(24, 18, 11, 12, SKY, 2) + R(38, 18, 16, 12, SKY, 2) + R(5, 35, 54, 4, ORG) + wheel(18, 50) + wheel(46, 50),
  train: R(30, 12, 26, 32, RED, 4) + R(35, 18, 16, 12, SKY, 2) + R(8, 26, 26, 18, BLU, 6) + R(13, 14, 8, 14, K, 2) + E(17, 9, 6, 4, GRY) + E(26, 5, 4, 3, GRY) + R(4, 42, 54, 5, YEL, 2) + wheel(14, 49) + wheel(30, 49) + wheel(48, 49),
  plane: P('M26 34L14 54H22L42 34Z', BLU) + P('M26 28L16 12H24L42 28Z', BLU) + P('M6 18H12L20 30H10Z', RED) + P('M6 32C6 24 40 22 52 26C62 30 62 34 52 38C40 42 6 40 6 32Z', W, GRY, 2) + E(50, 31, 4, 3, SKY) + [22, 30, 38].map((x) => E(x, 31, 2.2, 2.2, BLU)).join(''),
  rocket: P('M24 50C22 60 30 58 32 64C34 58 42 60 40 50Z', ORG) + P('M20 34L8 50L22 48ZM44 34L56 50L42 48Z', RED) + P('M32 2C44 12 46 30 42 50H22C18 30 20 12 32 2Z', W, GRY, 2) + P('M32 2C37 6 40 11 42 17H22C24 11 27 6 32 2Z', RED) + E(32, 28, 7, 7, BLU) + E(32, 28, 4.5, 4.5, SKY),
  boat: P('M30 6V44H10Z', PK) + P('M35 12V44H54Z', YEL) + P('M32 4V48', 'none', BRN, 3) + P('M4 46H60L50 60H14Z', BRN) + P('M8 51H56', 'none', W, 3),
  bike: E(14, 44, 12, 12, 'none', `stroke="${K}" stroke-width="3.5"`) + E(50, 44, 12, 12, 'none', `stroke="${K}" stroke-width="3.5"`) + P('M14 44L24 24H44L30 44H14M24 24L30 44M44 24L50 44M44 24L42 14H50', 'none', PK, 4) + P('M18 20H30', 'none', K, 5) + R(46, 18, 12, 9, YEL, 3),
  heli: P('M8 10H56', 'none', DK, 4) + P('M32 10V20', 'none', DK, 4) + P('M38 28L60 24V34L40 38Z', GRN) + E(60, 26, 5, 5, RED) + E(28, 34, 20, 16, GRN) + P('M10 32C12 22 22 20 26 20V34Z', SKY) + P('M12 56H44M20 48V56M36 48V56', 'none', DK, 3.5),
  fire: R(4, 24, 36, 24, RED, 4) + P('M40 20H52L60 34V48H40Z', RED) + P('M45 24H50L55 34H45Z', SKY) + P('M8 18H44M8 12H44M14 12V18M22 12V18M30 12V18M38 12V18', 'none', GRY, 3) + R(4, 36, 56, 4, YEL) + E(48, 17, 4, 4, BLU) + wheel(16, 48) + wheel(48, 48),
  bunny: pair((k) => E(32 + 9 * k, 14, 6, 14, W, `stroke="${LP}" stroke-width="2"`) + E(32 + 9 * k, 15, 2.6, 9, LP)) + E(32, 40, 21, 19, W, `stroke="${LP}" stroke-width="2"`) + eyes(38) + cheeks(44) + E(32, 43, 2.6, 2, PK) + smile(46),
  elephant: pair((k) => E(32 + 20 * k, 26, 12, 15, '#8FB2D9') + E(32 + 20 * k, 26, 7, 10, LP)) + E(32, 28, 18, 18, '#A9C6E6') + P('M32 32C32 48 30 56 42 56', 'none', '#A9C6E6', 9) + P('M28 42H36M29 48H36', 'none', '#7FA2CB', 2) + eyes(26) + cheeks(33, 13),
  dino: P('M46 50C58 50 62 42 60 34C56 42 50 42 44 40Z', GRN) + P('M16 14L20 6L24 13L29 6L32 15L38 12L38 22L45 22L43 32L50 34Z', ORG) + E(32, 42, 18, 16, GRN) + E(22, 24, 16, 13, GRN) + E(31, 46, 9, 10, '#D6F0A8') + E(18, 21, 2.6, 3.2, K) + P('M10 28Q16 33 22 30', 'none', K, 2) + R(18, 52, 8, 10, GRN, 3) + R(36, 52, 8, 10, GRN, 3),
  penguin: E(32, 34, 21, 26, '#35405E') + E(32, 40, 14, 18, W) + pair((k) => E(32 + 7 * k, 25, 7, 8, W)) + eyes(25, 6) + P('M27 31H37L32 37Z', ORG) + pair((k) => E(32 + 8 * k, 60, 7, 3.5, ORG) + P(`M${32 + 20 * k} 30Q${32 + 30 * k} 40 ${32 + 23 * k} 46`, 'none', '#35405E', 6)) + P('M16 42Q32 50 48 42', 'none', RED, 5),
  frog: pair((k) => E(32 + 12 * k, 18, 9, 9, GRN) + E(32 + 12 * k, 17, 5.5, 6, W) + E(32 + 12 * k, 18, 2.8, 3.4, K)) + E(32, 38, 25, 20, GRN) + E(32, 46, 15, 10, '#D6F0A8') + cheeks(38, 17) + smile(36, 32, 9),
  turtle: E(54, 36, 8, 8, '#9BD67A') + E(56, 34, 1.8, 2.2, K) + pair((k) => E(28 + 13 * k, 50, 7, 6, '#9BD67A')) + P('M4 46C4 14 50 14 50 46Z', DG) + P('M20 24L28 20L36 24L36 33L28 37L20 33ZM8 42L18 38M46 42L38 38', '#5FB552', '#D6F0A8', 2.5) + R(3, 43, 49, 6, '#9BD67A', 3),
  lion: Array.from({ length: 10 }, (_, i) => E(32 + 20 * Math.cos(i * 0.628), 32 + 20 * Math.sin(i * 0.628), 9, 9, '#D9731A')).join('') + E(32, 32, 19, 18, '#FBC95C') + eyes(29) + cheeks(36, 12) + P('M28 35H36L32 40Z', K) + smile(41),
  puppy: E(32, 34, 21, 20, '#F3D9B1') + pair((k) => E(32 + 21 * k, 30, 8, 16, BRN, `transform="rotate(${-14 * k} ${32 + 21 * k} 30)"`)) + E(41, 28, 8, 9, TAN) + eyes(30) + E(32, 38, 5, 3.6, K) + smile(43, 32, 5) + P('M29 46H35V50C35 54 29 54 29 50Z', PK) + P('M16 53Q32 62 48 53', 'none', RED, 5) + E(32, 59, 3.5, 3.5, YEL),
  chick: P('M28 12L32 3L36 12Z', ORG) + E(32, 35, 23, 24, '#FFDE59') + pair((k) => E(32 + 21 * k, 38, 6, 10, '#F7C52B', `transform="rotate(${-20 * k} ${32 + 21 * k} 38)"`)) + eyes(28) + P('M26 33H38L32 41Z', ORG) + cheeks(36, 15) + P('M24 58V63M40 58V63', 'none', ORG, 4),
  whale: P('M50 30C58 26 60 16 56 12C52 16 50 16 48 14C46 20 46 26 50 30Z', BLU) + P('M4 38C4 20 36 18 46 34C48 28 54 30 54 34C54 54 34 58 24 58C12 58 4 50 4 38Z', BLU) + P('M6 44C16 56 34 54 40 46C36 58 12 62 6 44Z', W) + E(16, 37, 2.6, 3.2, K) + P('M22 18C22 10 14 10 14 14M22 18C22 10 30 10 30 14', 'none', SKY, 4),
  butterfly: pair((k) => E(32 + 15 * k, 22, 14, 15, VIO) + E(32 + 13 * k, 45, 11, 12, PK) + E(32 + 15 * k, 22, 6, 7, YEL) + E(32 + 13 * k, 45, 4.5, 5, W) + P(`M32 14Q${32 + 5 * k} 4 ${32 + 10 * k} 4`, 'none', K, 2.5)) + E(32, 33, 4, 20, K),
  ladybug: E(32, 16, 12, 10, K) + pair((k) => P(`M${32 + 5 * k} 8L${32 + 10 * k} 2`, 'none', K, 2.5) + E(32 + 5 * k, 14, 3, 3.4, W) + E(32 + 5 * k, 14.5, 1.5, 1.8, K)) + E(32, 38, 23, 22, RED) + P('M32 16V60', 'none', K, 3) + pair((k) => E(32 + 11 * k, 30, 4.5, 4.5, K) + E(32 + 13 * k, 44, 4, 4, K) + E(32 + 6 * k, 53, 3, 3, K)),
  piggy: pair((k) => P(`M${32 + 10 * k} 20L${32 + 20 * k} 6L${32 + 22 * k} 24Z`, '#E8648F')) + E(32, 36, 25, 21, '#F9A9C4') + eyes(30, 11) + E(32, 40, 9, 6.5, '#E8648F') + E(29, 40, 1.8, 2.6, K) + E(35, 40, 1.8, 2.6, K) + R(25, 15, 14, 3.5, '#A83B62', 2) + R(16, 54, 8, 8, '#F9A9C4', 3) + R(40, 54, 8, 8, '#F9A9C4', 3) + E(32, 8, 6, 6, YEL, `stroke="${GOLD}" stroke-width="2"`),
  panda: pair((k) => E(32 + 17 * k, 15, 8, 8, K)) + E(32, 35, 24, 22, W, `stroke="${GRY}" stroke-width="2"`) + pair((k) => E(32 + 10 * k, 33, 7, 8, K, `transform="rotate(${20 * k} ${32 + 10 * k} 33)"`) + E(32 + 9.5 * k, 32, 2.8, 3.2, W)) + E(32, 42, 3.6, 2.6, K) + smile(45) + cheeks(44, 16),
  unicorn: P('M28 14L33 -1L38 13Z', YEL, GOLD, 1.5) + P('M44 12C58 14 62 34 52 54C50 44 48 36 42 30Z', PK) + P('M46 18C54 24 56 36 52 46C48 38 46 32 42 28Z', LIL) + P('M22 12L26 6L31 14C44 14 48 26 46 40C46 52 48 56 50 62H26C28 52 26 48 22 47C12 48 6 44 8 38C10 28 16 18 22 12Z', W, LIL, 2) + E(24, 27, 2.6, 3.4, K) + E(12, 38, 1.4, 1.8, PK) + E(26, 38, 4, 2.6, PK, 'opacity="0.6"') + P('M31 14C24 16 22 20 24 23C30 22 36 18 36 13Z', SKY),
  ball: E(32, 32, 27, 27, W) + P('M32 5C46 5 59 17 59 32H32Z', RED) + P('M59 32C59 47 47 59 32 59V32Z', YEL) + P('M32 59C17 59 5 47 5 32H32Z', BLU) + E(32, 32, 27, 27, 'none', `stroke="${K}" stroke-width="2" opacity="0.25"`) + E(32, 32, 6, 6, W) + shine(18, 17, 5, 8),
  top: P('M32 4V18', 'none', BRN, 5) + E(32, 6, 6, 4, RED) + P('M6 24H58C56 42 40 52 32 62C24 52 8 42 6 24Z', PK) + P('M8 31H56L50 41H14Z', YEL) + E(32, 24, 26, 7, LIL),
  kite: P('M32 2L54 26L32 48L10 26Z', PK) + P('M32 2L54 26H32Z', YEL) + P('M32 48L10 26H32Z', SKY) + P('M32 48C26 54 40 56 32 63', 'none', K, 2.5) + P('M24 54L30 57L24 60ZM42 55L36 58L42 62Z', RED),
  drum: P('M10 20V48C10 58 54 58 54 48V20Z', RED) + P('M10 24L20 54L32 28L44 54L54 24', 'none', YEL, 3) + E(32, 20, 22, 8, '#FFF3D6', `stroke="${YEL}" stroke-width="3"`) + P('M12 4L30 17M52 4L36 17', 'none', BRN, 3.5) + E(30, 17, 3.5, 3.5, W) + E(36, 17, 3.5, 3.5, W),
  piano: P('M6 20C6 8 30 6 58 6V50H6Z', VIO) + R(6, 32, 52, 16, W, 2) + [14.5, 23, 31.5, 40, 48.5].map((x) => P(`M${x} 32V48`, 'none', GRY, 1.5)).join('') + [12, 20.5, 37.5, 46].map((x) => R(x, 32, 5, 9, K, 1)).join('') + R(10, 50, 6, 11, '#6A4AB5', 2) + R(48, 50, 6, 11, '#6A4AB5', 2) + star(32, 20, 0.7),
  guitar: P('M38 28L56 8', 'none', BRN, 6) + P('M53 4L62 13L58 16L49 8Z', K) + E(20, 46, 16, 15, ORG) + E(33, 33, 12, 11, ORG) + E(25, 41, 6.5, 6.5, K) + P('M17 50L52 13M20 53L54 15', 'none', '#FFF3D6', 1.2) + P('M11 47L20 56', 'none', BRN, 4),
  horn: P('M6 34H40', 'none', GOLD, 7) + P('M38 28C48 26 52 18 58 14V54C52 48 48 42 38 40Z', YEL, GOLD, 2.5) + E(24, 40, 14, 10, 'none', `stroke="${YEL}" stroke-width="5"`) + [18, 25, 32].map((x) => R(x - 2, 20, 4, 12, GOLD, 1) + E(x, 19, 3.5, 2.5, RED)).join('') + R(2, 29, 6, 10, GOLD, 2),
  blocks: R(6, 34, 25, 25, RED, 4) + R(33, 34, 25, 25, BLU, 4) + R(19, 7, 25, 25, YEL, 4) + star(18, 46, 0.7, W) + E(45, 46, 7, 7, W) + P('M31 13L39 26H24Z', W),
  robot: P('M32 12V4', 'none', DK, 3) + E(32, 4, 4, 4, RED) + R(14, 12, 36, 24, '#7FB6E6', 7) + R(19, 17, 26, 13, '#24324F', 5) + E(26, 23, 3, 3, '#7DF0D0') + E(38, 23, 3, 3, '#7DF0D0') + R(18, 38, 28, 18, '#7FB6E6', 5) + R(24, 42, 16, 8, YEL, 3) + P('M16 42L8 50M48 42L56 50', 'none', GRY, 5) + R(20, 56, 9, 7, DK, 2) + R(35, 56, 9, 7, DK, 2),
  doll: P('M12 26C6 6 58 6 52 26C56 38 50 44 46 44H18C14 44 8 38 12 26Z', '#C4622D') + P('M22 40H42L52 62H12Z', PK) + P('M14 57H50', 'none', W, 3) + E(32, 26, 15, 14, '#FFE0C4') + P('M17 24C18 12 46 12 47 24C40 22 34 20 30 16C28 20 22 23 17 24Z', '#C4622D') + eyes(27, 6) + cheeks(32, 9) + smile(33, 32, 3) + E(48, 11, 5, 5, RED) + E(16, 11, 5, 5, RED),
  horse: P('M4 50Q32 66 60 50', 'none', RED, 5) + P('M18 40V54M42 40V54', 'none', TAN, 6) + P('M12 30C20 26 34 28 40 28L42 10L48 4L50 12L60 20L56 26L50 24C50 40 46 44 40 44H18C12 44 10 36 12 30Z', TAN) + P('M42 8C36 12 36 24 38 30', 'none', BRN, 6) + P('M12 32C4 34 4 44 6 46', 'none', BRN, 5) + E(50, 15, 1.8, 2.2, K) + R(20, 26, 14, 9, BLU, 3),
  rolypoly: E(32, 44, 22, 19, RED) + E(32, 20, 16, 15, RED) + E(32, 22, 11, 10, '#FFE0C4') + eyes(21, 4.5) + cheeks(26, 7) + smile(26, 32, 3) + E(32, 46, 11, 10, YEL) + star(32, 46, 0.6, W) + P('M20 34Q32 40 44 34', 'none', YEL, 4),
  balloon: P('M32 46C28 52 38 56 32 63', 'none', K, 2) + P('M27 49H37L32 43Z', RED) + P('M32 46C16 36 10 28 12 18C14 4 50 4 52 18C54 28 48 36 32 46Z', RED) + shine(22, 16, 4, 7),
  house: P('M4 30L32 6L60 30Z', RED) + R(10, 28, 44, 32, '#FFE3EC', 2) + R(26, 40, 12, 20, VIO, 5) + R(14, 34, 9, 9, SKY, 2) + R(41, 34, 9, 9, SKY, 2) + E(35, 51, 1.4, 1.4, YEL) + P('M32 24C25 19 27 14 32 18C37 14 39 19 32 24Z', W),
  bucket: P('M12 24C12 4 52 4 52 24', 'none', ORG, 4) + P('M8 24H56L50 58H14Z', BLU) + R(6, 20, 52, 8, SKY, 4) + star(32, 43, 0.9) + P('M46 20L56 4', 'none', RED, 5),
  lolly: P('M32 34V63', 'none', W, 5) + E(32, 24, 22, 22, PK) + P('M32 24C32 18 42 18 42 26C42 36 24 38 21 26C18 12 38 4 48 14', 'none', W, 5) + P('M26 48L20 43L20 53ZM38 48L44 43L44 53Z', YEL),
  donut: E(32, 34, 27, 24, TAN) + P('M6 30C8 10 56 10 58 30C56 38 50 36 46 42C40 48 36 42 30 46C24 50 20 42 14 42C8 42 6 36 6 30Z', PK) + E(32, 31, 8, 6, W) + [[16, 26, YEL], [24, 18, SKY], [38, 17, W], [48, 26, YEL], [44, 35, SKY], [20, 36, W]].map(([x, y, c]) => R(+x - 3, +y - 1, 6, 2.6, String(c), 1)).join(''),
  cake: R(8, 34, 48, 24, '#FFE3EC', 5) + R(14, 20, 36, 16, PK, 4) + P('M8 40Q14 48 20 40Q26 48 32 40Q38 48 44 40Q50 48 56 40V36H8Z', W) + [22, 32, 42].map((x, i) => R(x - 1.5, 9, 3, 11, [BLU, YEL, GRN][i], 1) + E(x, 6, 2.4, 3.4, ORG)).join('') + E(20, 52, 2.5, 2.5, RED) + E(32, 53, 2.5, 2.5, RED) + E(44, 52, 2.5, 2.5, RED),
  cupcake: P('M14 36H50L45 60H19Z', BLU) + P('M22 38L24 58M32 38V58M42 38L40 58', 'none', SKY, 2.5) + E(32, 34, 23, 8, '#FFF3F7') + E(32, 25, 17, 8, LP) + E(32, 17, 10, 7, PK) + E(32, 8, 5, 5, RED) + E(20, 33, 1.8, 1.8, YEL) + E(44, 32, 1.8, 1.8, GRN) + E(28, 25, 1.8, 1.8, BLU),
  ginger: E(32, 17, 13, 13, '#C47A3A') + P('M14 32H50M24 56L30 38M40 56L34 38', 'none', '#C47A3A', 11) + R(24, 28, 16, 20, '#C47A3A', 6) + eyes(16, 5) + smile(20, 32, 4) + P('M12 29V35M52 29V35M20 53L27 56M44 53L37 56', 'none', W, 2.5) + E(32, 34, 2.2, 2.2, RED) + E(32, 42, 2.2, 2.2, GRN),
  cane: P('M24 58V22C24 6 46 6 46 22', 'none', '#E3C9CF', 14) + P('M24 58V22C24 6 46 6 46 22', 'none', W, 11) + '<path d="M24 60V22C24 6 46 6 46 26" stroke="#E8404F" stroke-width="11" stroke-dasharray="6 7"/>' + P('M24 40C14 32 10 38 12 44C14 50 20 46 24 42C28 46 36 50 38 44C40 36 32 32 24 40Z', GRN),
  choco: R(14, 4, 36, 36, '#6B3E22', 4) + P('M26 4V34M38 4V34M14 16H50M14 28H50', 'none', '#8F5A36', 2.5) + P('M12 30L20 35L28 30L36 35L44 30L52 35V60H12Z', RED) + R(12, 44, 40, 8, YEL),
  strawberry: P('M32 60C8 48 4 26 14 18C22 12 28 16 32 18C36 16 42 12 50 18C60 26 56 48 32 60Z', RED) + P('M14 18L24 24L32 16L40 24L50 18C44 8 36 10 32 12C28 10 20 8 14 18Z', GRN) + P('M32 12V4', 'none', GRN, 4) + [[20, 30], [32, 28], [44, 30], [26, 40], [38, 40], [32, 50]].map(([x, y]) => E(x, y, 1.6, 2.5, '#FFF0B0')).join(''),
  apple: P('M32 18C20 8 4 16 8 36C12 56 24 62 32 57C40 62 52 56 56 36C60 16 44 8 32 18Z', RED) + P('M32 18C31 12 32 8 36 4', 'none', BRN, 4) + P('M36 11C42 2 52 4 54 8C48 14 42 14 36 11Z', GRN) + shine(17, 29, 4, 7),
  star: P('M32 3L41 22L62 24L46 38L51 59L32 48L13 59L18 38L2 24L23 22Z', YEL, GOLD, 2.5) + eyes(30, 6) + smile(35, 32, 4) + cheeks(36, 11),
  gem: P('M16 10H48L60 26L32 58L4 26Z', '#7FD6F2') + P('M16 10L22 26L32 10L42 26L48 10ZM4 26H60', '#C8F0FC', W, 2) + P('M22 26L32 58L42 26Z', '#A5E5F8', W, 2) + star(50, 8, 0.5, W),
  ring: E(32, 42, 17, 17, 'none', `stroke="${YEL}" stroke-width="6"`) + P('M20 10H44L52 18L32 34L12 18Z', PK) + P('M20 10L26 18L32 10L38 18L44 10M12 18H52', 'none', W, 2),
  rainbow: ['#F2616F', ORG, YEL, GRN, BLU, VIO].map((c, i) => P(`M${6 + i * 4} 46A${26 - i * 4} ${28 - i * 4} 0 0 1 ${58 - i * 4} 46`, 'none', c, 4.6)).join('') + pair((k) => E(32 + 20 * k, 49, 11, 7, W) + E(32 + 26 * k, 46, 6, 6, W) + E(32 + 16 * k, 45, 7, 6, W)),
  moon: P('M42 6C22 6 10 20 10 34C10 50 24 60 40 58C28 52 24 42 24 32C24 20 30 12 42 6Z', YEL, GOLD, 2) + E(17, 32, 2, 2.6, K) + P('M16 40Q20 44 24 42', 'none', K, 2) + star(46, 24, 0.7) + star(54, 40, 0.45),
  snowman: E(32, 46, 18, 16, W, `stroke="${SKY}" stroke-width="2"`) + E(32, 23, 13, 12, W, `stroke="${SKY}" stroke-width="2"`) + R(20, 10, 24, 4, K, 2) + R(24, 1, 16, 11, K, 2) + eyes(21, 5) + P('M32 25L44 28L32 29Z', ORG) + P('M20 34Q32 40 44 34', 'none', RED, 5) + P('M42 35V46', 'none', RED, 5) + E(32, 47, 2, 2, K) + E(32, 54, 2, 2, K) + P('M14 44L4 34M50 44L60 34', 'none', BRN, 3),
  tree: R(27, 52, 10, 10, BRN) + P('M32 6L48 24H42L54 38H46L58 54H6L18 38H10L22 24H16Z', DG) + star(32, 7, 0.75) + [[26, 26, RED], [38, 32, YEL], [22, 42, BLU], [34, 46, PK], [46, 48, RED], [16, 50, YEL]].map(([x, y, c]) => E(+x, +y, 3, 3, String(c))).join(''),
  bell: P('M32 8C16 8 14 24 13 36C12 44 6 46 6 50H58C58 46 52 44 51 36C50 24 48 8 32 8Z', YEL, GOLD, 2.5) + E(32, 55, 6, 5, GOLD) + P('M32 9C22 -2 14 6 20 11C24 14 29 12 32 9C35 12 40 14 44 11C50 6 42 -2 32 9Z', RED) + shine(22, 25, 3, 8),
  globe: P('M12 48H52L56 61H8Z', BRN) + E(32, 29, 25, 24, '#CDEBF7', `stroke="${W}" stroke-width="3"`) + P('M10 40C22 34 42 34 54 40C48 54 16 54 10 40Z', W) + P('M32 10L43 28H38L46 40H18L26 28H21Z', DG) + [[16, 22], [48, 20], [44, 32], [18, 32], [24, 14]].map(([x, y]) => E(x, y, 1.9, 1.9, W)).join('') + star(32, 11, 0.4),
  crayon: [RED, ORG, YEL, GRN, BLU].map((c, i) => P(`M${10 + i * 9} 30V14L${14 + i * 9} 4L${18 + i * 9} 14V30Z`, c)).join('') + R(6, 26, 52, 34, VIO, 4) + R(6, 34, 52, 14, W) + star(32, 41, 0.6),
  trophy: P('M14 12C2 12 4 32 20 32M50 12C62 12 60 32 44 32', 'none', GOLD, 5) + P('M14 6H50C50 26 46 38 32 40C18 38 14 26 14 6Z', YEL, GOLD, 2) + R(28, 38, 8, 10, GOLD) + R(18, 48, 28, 10, BRN, 3) + star(32, 20, 0.85, W),
  clock: pair((k) => E(32 + 15 * k, 10, 9, 7, PK, `transform="rotate(${35 * k} ${32 + 15 * k} 10)"`) + P(`M${32 + 14 * k} 52L${32 + 20 * k} 61`, 'none', K, 5)) + P('M32 8V2', 'none', K, 4) + E(32, 34, 25, 25, BLU) + E(32, 34, 19, 19, W) + P('M32 34V21M32 34L41 39', 'none', K, 3.5) + E(32, 34, 2.6, 2.6, RED) + [[32, 18], [48, 34], [32, 50], [16, 34]].map(([x, y]) => E(x, y, 1.7, 1.7, VIO)).join(''),
  chest: P('M6 30C6 8 58 8 58 30Z', BRN) + R(6, 30, 52, 28, '#A56B3C', 3) + [[14, 28], [22, 25], [31, 27], [40, 25], [49, 28]].map(([x, y]) => E(x, y, 5.5, 5.5, YEL, `stroke="${GOLD}" stroke-width="1.5"`)).join('') + E(27, 22, 4, 4, RED) + E(37, 21, 4, 4, '#7FD6F2') + R(6, 32, 52, 5, GOLD) + R(27, 34, 10, 12, YEL, 2) + E(32, 40, 2, 2.6, K),
};
const GEAR = new Map(DRAWERS.flatMap((d) => d.items).map((i) => [i.id, i]));

export type Prize = { id: string; name: string; vb: string; art: string; /** Mặc được cho Kem. */ gear: boolean };
export const PRIZES: Record<string, Prize> = Object.fromEntries(Object.entries(PRIZE_NAMES).map(([id, name]) => {
  const g = GEAR.get(id);
  if (g) return [id, { id, name, vb: g.vb, art: g.art, gear: true }];
  if (id.startsWith('food_')) return [id, { id, name, vb: '0 0 80 60', art: FOOD[id.slice(5) as keyof typeof FOOD].art, gear: false }];
  if (MORE_ART[id]) return [id, { id, name, vb: '-1 -1 34 34', art: MORE_ART[id], gear: false }];
  return [id, { id, name, vb: '-3 -4 70 72', art: DRAWN[id], gear: false }];
}));
export const giftWrap = (c: string, d: string, ribbon: string) => ({
  box: P('M14 70H186V166C186 176 180 182 170 182H30C20 182 14 176 14 166Z', c) + P('M14 70H186V86H14Z', d, undefined, 0, 'opacity="0.55"') + [[44, 112], [60, 152], [150, 108], [140, 154], [168, 138], [28, 142]].map(([x, y]) => star(x, y, 0.8, '#FFFFFF')).join('') + R(84, 70, 32, 112, ribbon),
  lid: G('translate(0 0)', R(4, 40, 192, 36, c, 9) + R(4, 64, 192, 12, d, 6) + R(84, 40, 32, 36, ribbon) + P('M100 42C60 40 40 6 66 4C86 2 98 26 100 42C102 26 114 2 134 4C160 6 140 40 100 42Z', ribbon, '#FFFFFF', 3) + E(100, 40, 11, 9, ribbon, 'stroke="#FFFFFF" stroke-width="3"')),
});
/** Ông già Noel trong khung 200 x 260: thân và tay vẫy tách riêng. */
export const SANTA = {
  body: E(70, 246, 30, 13, K) + E(130, 246, 30, 13, K) + P('M100 104C158 104 178 160 178 204C178 236 146 244 100 244C54 244 22 236 22 204C22 160 42 104 100 104Z', RED) + R(88, 118, 24, 124, W, 8) + P('M22 192C60 208 140 208 178 192V210C140 226 60 226 22 210Z', K) + R(82, 194, 36, 26, YEL, 6) + R(90, 201, 20, 12, K, 3)
    + P('M40 140C18 150 10 172 16 190', 'none', '#C92F3E', 26) + E(18, 196, 16, 14, W),
  arm: P('M160 140C184 126 190 100 186 78', 'none', '#C92F3E', 26) + P('M174 84L200 78', 'none', W, 13) + E(187, 60, 15, 16, '#2E8B57'),
  head: P('M44 88C40 146 66 176 100 176C134 176 160 146 156 88Z', W) + E(100, 78, 48, 44, '#FFDCC2') + P('M54 92C66 80 86 88 100 96C114 88 134 80 146 92C152 128 130 160 100 160C70 160 48 128 54 92Z', W) + P('M100 98C82 86 66 94 64 104C78 114 94 110 100 102C106 110 122 114 136 104C134 94 118 86 100 98Z', '#FFFFFF', '#DDE6EC', 3)
    + pair((k) => E(100 + 18 * k, 72, 5, 6.5, K) + E(100 + 19.5 * k, 70, 1.7, 2.2, W) + P(`M${100 + 10 * k} 58Q${100 + 19 * k} 51 ${100 + 28 * k} 58`, 'none', W, 6) + E(100 + 32 * k, 86, 9, 7, '#F7A08E', 'opacity="0.8"')) + E(100, 86, 10, 8.5, '#F08A78')
    + P('M50 52C50 -8 140 -22 170 28C180 44 178 60 172 66C164 44 152 40 146 52Z', RED) + R(42, 42, 116, 24, W, 12) + E(173, 70, 13, 13, W),
  mouth: E(100, 120, 11, 9, '#9E2A35') + E(100, 125, 6, 4, '#F27F8E'),
};
