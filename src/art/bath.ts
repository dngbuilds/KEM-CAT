/** Hình trong phòng tắm: bồn trong suốt, nước, bọt, bùn và dụng cụ đang cầm. */
import { C, E, G, P } from './draw';

const grad = (id: string, stops: [number, string, number][], x = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${x}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const ball = (id: string, stops: [number, string, number][]) =>
  `<radialGradient id="${id}" cx="0.38" cy="0.32" r="0.72">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const defs = (...d: string[]) => `<defs>${d.join('')}</defs>`;

// Bồn trong khung 400 x 130. Miệng bồn ở y = 14, đáy ở y = 108.
const WALL = 'M14 20H386C386 68 362 108 312 108H88C38 108 14 68 14 20Z';
export const TUB_BACK = defs(grad('tbk', [[0, '#F7A9C6', 1], [1, '#FCD3E1', 1]])) + E(108, 112, 20, 13, '#D9A441') + E(292, 112, 20, 13, '#D9A441') + P(WALL, 'url(#tbk)');
export const TUB_FRONT = defs(grad('tfr', [[0, '#FFFFFF', 0.34], [0.5, '#F9A9C9', 0.22], [1, '#E8578F', 0.5]]), grad('trm', [[0, '#FFE1EC', 1], [0.5, '#F58DB4', 1], [1, '#D6568A', 1]]))
  + P(WALL, 'url(#tfr)') + P('M38 36C40 62 52 84 76 94', 'none', '#FFFFFF', 9, 'opacity="0.65"') + P('M60 36C62 50 68 62 78 70', 'none', '#FFFFFF', 5, 'opacity="0.45"') + P('M356 38C354 62 344 80 326 90', 'none', '#FFFFFF', 6, 'opacity="0.35"')
  + `<rect x="2" y="4" width="396" height="22" rx="11" fill="url(#trm)"/>` + P('M20 11H250M268 11H292', 'none', '#FFFFFF', 4, 'opacity="0.75"');
/** Một dải sóng lặp lại được mỗi 100 đơn vị, trong khung 700 x 160. */
export const wave = (fill: string, amp: number) => {
  let d = `M0 ${amp + 4}`;
  for (let x = 0; x < 700; x += 100) d += `C${x + 25} ${4 - amp * 0.4} ${x + 25} ${4 - amp * 0.4} ${x + 50} ${amp + 4}C${x + 75} ${amp * 2.4 + 4} ${x + 75} ${amp * 2.4 + 4} ${x + 100} ${amp + 4}`;
  return defs(grad('wv' + amp, [[0, fill, 0.75], [1, '#2F8FC8', 0.8]])) + P(d + 'V160H0Z', `url(#wv${amp})`) + P(d, 'none', '#FFFFFF', 3, 'opacity="0.7"');
};
export const DUCK = E(36, 46, 32, 22, C.yellow) + E(56, 22, 18, 18, C.yellow) + E(62, 18, 3, 3.6, C.ink) + E(63, 17, 1.1, 1.2, '#FFFFFF') + P('M71 21L90 26L71 32Z', '#E5761E') + P('M20 44C28 56 44 54 48 42', 'none', '#D9A000', 4) + E(48, 14, 6, 4, '#FFF3B0');

const FOAM_DEF = defs(ball('fb', [[0, '#FFFFFF', 1], [0.6, '#F7FCFF', 1], [1, '#BFDDF0', 1]]));
/** Cụm bọt trong khung 60 x 60, vài kiểu để không bị lặp. */
export const SUDS = [
  [[30, 32, 18], [16, 38, 12], [44, 38, 13], [22, 20, 11], [40, 20, 12], [30, 46, 11]],
  [[26, 30, 17], [42, 30, 14], [16, 24, 9], [34, 16, 10], [20, 44, 12], [40, 46, 10]],
  [[32, 28, 16], [18, 32, 13], [44, 40, 12], [30, 44, 13], [44, 20, 9], [22, 16, 8]],
].map((g) => FOAM_DEF + g.map(([x, y, r]) => E(x, y, r, r, 'url(#fb)') + E(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.16, '#FFFFFF')).join(''));
/** Bong bóng xà phòng trong suốt, ánh cầu vồng. */
export const BUBBLE = defs(ball('bb', [[0, '#FFFFFF', 0.1], [0.62, '#CDEBFF', 0.18], [0.82, '#F9B9DC', 0.5], [0.93, '#B7E4FF', 0.75], [1, '#FFFFFF', 0.9]]))
  + E(30, 30, 27, 27, 'url(#bb)') + P('M14 24C16 16 22 11 28 10', 'none', '#FFFFFF', 4) + E(43, 43, 3, 4, '#FFFFFF', 'opacity="0.8"');
export const mud = (x: number, y: number, r: number, hp: number) => `<g transform="translate(${x} ${y})" opacity="${0.35 + hp * 0.22}">`
  + E(0, 0, r, r * 0.74, '#7E5230') + E(r * 0.8, r * 0.34, r * 0.46, r * 0.4, '#7E5230') + E(-r * 0.74, -r * 0.36, r * 0.42, r * 0.34, '#7E5230') + E(r * 0.2, r * 0.7, r * 0.24, r * 0.34, '#7E5230')
  + E(-r * 0.1, -r * 0.1, r * 0.66, r * 0.42, '#94643D') + E(-r * 0.3, -r * 0.24, r * 0.26, r * 0.12, '#C79A6C') + '</g>';
/** Giọt nước đọng trên lông, khung 20 x 28. */
export const DRIP = defs(grad('dr', [[0, '#E6F7FF', 0.95], [1, '#4FB2E3', 0.95]])) + P('M10 2C16 11 18 15 18 19C18 24 14.500 27 10 27C5.500 27 2 24 2 19C2 15 4 11 10 2Z', 'url(#dr)') + E(7, 18, 2, 4, '#FFFFFF');

// Dụng cụ khi cầm trên tay, khung 120 x 120.
export const HELD_SOAP = defs(grad('sp', [[0, '#FFC3DA', 1], [1, '#F0719F', 1]])) + `<rect x="14" y="38" width="92" height="56" rx="26" fill="#D9537F"/><rect x="14" y="30" width="92" height="56" rx="26" fill="url(#sp)"/>`
  + P('M60 74C44 64 45 52 53 52C57 52 59 54 60 57C61 54 63 52 67 52C75 52 76 64 60 74Z', '#D9537F', undefined, 0, 'opacity="0.55"') + P('M32 42H66', 'none', '#FFFFFF', 6, 'opacity="0.8"')
  + G('translate(2 62) scale(0.7)', SUDS[0]) + G('translate(76 66) scale(0.65)', SUDS[1]) + G('translate(44 78) scale(0.6)', SUDS[2]);
/** Miệng vòi ở (34, 62), tay cầm nằm chéo sang phải. */
export const HELD_SHOWER = defs(grad('sh', [[0, '#FFFFFF', 1], [1, '#B9C7D1', 1]]))
  + P('M46 36C70 34 86 58 100 100', 'none', '#8FA1AD', 21) + P('M46 34C70 32 86 56 100 98', 'none', 'url(#sh)', 16) + P('M52 32C70 33 82 50 92 76', 'none', '#FFFFFF', 4)
  + P('M0 50C0 26 16 14 34 14C52 14 68 26 68 50Z', 'url(#sh)', '#8FA1AD', 3) + `<rect x="-4" y="48" width="76" height="13" rx="6.500" fill="${C.hot}"/>` + P('M12 40C14 30 22 24 32 23', 'none', '#FFFFFF', 5);
export const HELD_TOWEL = defs(grad('tw', [[0, '#FFE28A', 1], [1, '#F2B93B', 1]])) + P('M10 22C34 12 48 30 66 20C82 12 98 14 112 22L106 92C92 102 82 88 66 96C48 104 34 88 16 96Z', 'url(#tw)', '#D99A1E', 2)
  + P('M14 74C34 66 48 84 66 74C82 66 94 72 107 76M15 84C34 76 48 94 66 84C82 76 94 82 106 86', 'none', C.hot, 5) + P('M36 26C32 42 36 54 32 66M70 26C74 42 68 54 72 68', 'none', '#D99A1E', 3, 'opacity="0.5"');
export const TAP = P('M0 20H26V8C26 2 34 2 34 8V34H0Z', '#B9C7D1', '#8FA1AD', 3) + E(30, 6, 13, 6, C.hot) + E(8, 40, 7, 7, '#8FA1AD');
