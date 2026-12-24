/** Khung cảnh theo mùa: nền phòng khách, hình trang trí và bảng màu cho các phòng khác. */
import { C, E, G, P, R, range } from './draw';
import { living } from './scenes';

export type Theme = 'pink' | 'noel' | 'tet' | 'beach' | 'moon' | 'candy';
const grad = (id: string, stops: [number, string][]) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
const halo = (id: string, x: number, y: number, r: number, c: string, o = 0.55) =>
  `<defs><radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>` + E(x, y, r, r, `url(#${id})`);
/** Đồi lượn: các điểm theo phần của bề ngang. */
const hill = (w: number, h: number, ys: number[], c: string) => {
  const n = ys.length - 1, step = w / n;
  let d = `M0 ${ys[0]}`;
  for (let i = 0; i < n; i++) d += `C${step * (i + 0.5)} ${ys[i]} ${step * (i + 0.5)} ${ys[i + 1]} ${step * (i + 1)} ${ys[i + 1]}`;
  return P(`${d}V${h}H0Z`, c);
};
/** Rải chấm cố định, không đổi mỗi lần vẽ. */
const rnd = (i: number, n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
const dots = (n: number, w: number, y0: number, y1: number, r: number, c: string) =>
  range(n).map((i) => { const z = r * (0.5 + rnd(i, 3) * 0.7); return E(rnd(i, 1) * w, y0 + rnd(i, 2) * (y1 - y0), z, z, c); }).join('');
/** Mặt đất phía xa, và chỗ chân mèo đứng. */
const lines = (h: number, wide: boolean) => ({ fy: h - (wide ? 254 : 324), g: h - (wide ? 127 : 276) });

const pine = (x: number, y: number, s: number, c: string, snow: string) =>
  G(`translate(${x} ${y}) scale(${s})`, R(-5, -14, 10, 14, '#6B4A3A') + P('M0 -100L34 -52H18L42 -12H-42L-18 -52H-34Z', c) + P('M0 -100L16 -77C8 -70 4 -78 0 -72C-5 -78 -9 -70 -16 -77Z', snow));
const cottage = (x: number, y: number, s: number) => G(`translate(${x} ${y}) scale(${s})`,
  R(-44, -56, 88, 56, '#B5573F', 4) + R(22, -100, 16, 34, '#8E4030') + R(18, -106, 24, 10, '#FFFFFF', 5)
  + P('M-58 -52L0 -98L58 -52Z', '#7C3A2C') + P('M-62 -50C-64 -58 -58 -60 -54 -62L0 -106L54 -62C58 -60 64 -58 62 -50C54 -44 48 -56 40 -50C32 -44 26 -56 16 -50C8 -45 2 -56 -8 -50C-18 -44 -24 -56 -34 -50C-44 -45 -52 -45 -62 -50Z', '#FFFFFF')
  + R(-11, -36, 22, 36, '#6B2E22', 8) + R(-36, -38, 18, 18, '#FFD98A', 4) + R(18, -38, 18, 18, '#FFD98A', 4) + E(0, -68, 7, 7, '#FFD98A'));

function noel(w: number, h: number, wide: boolean) {
  const { fy, g } = lines(h, wide), mx = w * (wide ? 0.74 : 0.8), my = wide ? 130 : 178;
  return grad('nsky', [[0, '#27356F'], [0.42, '#5A6BB0'], [0.72, '#C9A9D6']]) + R(0, 0, w, h, 'url(#nsky)')
    + dots(wide ? 60 : 34, w, 10, fy - 190, 2.2, '#FFFFFF') + halo('nmoon', mx, my, 120, '#FFF6D8') + E(mx, my, 40, 40, '#FFF3CC') + E(mx - 12, my - 8, 7, 7, '#F2E1AE') + E(mx + 13, my + 12, 9, 9, '#F2E1AE')
    + hill(w, h, [fy - 90, fy - 150, fy - 100, fy - 170, fy - 120], '#A9B7E2') + hill(w, h, [fy - 40, fy - 80, fy - 60, fy - 96, fy - 50], '#C8D3F0')
    + range(wide ? 12 : 6).map((i) => pine((i + 0.5) * (w / (wide ? 12 : 6)) + rnd(i, 4) * 20, fy - 34 + rnd(i, 5) * 22, 0.6 + rnd(i, 6) * 0.35, '#4F7F8C', '#FFFFFF')).join('')
    + (wide ? cottage(w * 0.13, fy + 4, 1.5) : cottage(w * 0.2, fy - 44, 0.8))
    + hill(w, h, [fy + 6, fy - 20, fy + 4, fy - 18, fy + 2], '#E6EDFB') + hill(w, h, [fy + 60, fy + 34, fy + 48, fy + 30, fy + 56], '#F8FBFF')
    + E(w / 2, g + 10, wide ? 270 : 164, wide ? 44 : 30, '#DCE6F8') + E(w / 2, g + 6, wide ? 236 : 140, wide ? 34 : 23, '#EDF3FE') + dots(wide ? 40 : 22, w, fy + 70, h, 3, '#DCE6F8');
}
const blossom = (x: number, y: number, z: number, c: string, m: string) => G(`translate(${x} ${y}) scale(${z})`, range(5).map((i) => G(`rotate(${i * 72})`, E(0, -8, 6, 8, c))).join('') + E(0, 0, 4, 4, m));
const bough = (c: string, m: string) => P('M0 0C40 30 70 30 104 62C130 86 160 84 188 104M60 28C74 18 96 16 112 4M104 62C100 84 108 100 98 120M140 82C156 74 168 66 172 48', 'none', '#6B4232', 8)
  + ([[24, 20, 1.2], [52, 34, 1], [78, 18, 1.1], [112, 4, 1.3], [92, 46, 1.2], [116, 76, 1.3], [100, 100, 1], [98, 122, 1.2], [146, 82, 1.1], [166, 62, 1], [173, 46, 1.3], [168, 98, 1], [190, 106, 1.4], [40, 8, 1]] as const).map(([x, y, z]) => blossom(x, y, z * 1.15, c, m)).join('');
const roof = (x: number, y: number, s: number) => G(`translate(${x} ${y}) scale(${s})`,
  R(-86, -70, 172, 70, '#F2C46B') + range(4).map((i) => R(-84 + i * 52, -70, 12, 70, '#9C2F2A')).join('') + R(-22, -52, 44, 52, '#7E2320', 4) + E(-6, -26, 3, 3, C.yellow) + E(6, -26, 3, 3, C.yellow)
  + P('M-120 -62C-100 -72 -92 -84 -70 -108H70C92 -84 100 -72 120 -62C104 -58 96 -60 86 -64H-86C-96 -60 -104 -58 -120 -62Z', '#B23A2E') + R(-72, -114, 144, 10, '#8E2A22', 5) + P('M-60 -104L-76 -70M-30 -104L-38 -70M0 -104V-70M30 -104L38 -70M60 -104L76 -70', 'none', '#8E2A22', 4));
function tet(w: number, h: number, wide: boolean) {
  const { fy, g } = lines(h, wide);
  return grad('tsky', [[0, '#3C2160'], [0.38, '#A33E6E'], [0.66, '#FFB37A']]) + R(0, 0, w, h, 'url(#tsky)') + dots(wide ? 40 : 22, w, 10, fy - 260, 1.8, '#FFE9B8')
    + hill(w, h, [fy - 70, fy - 130, fy - 80, fy - 140, fy - 90], '#8C3E6B') + hill(w, h, [fy - 26, fy - 60, fy - 40, fy - 74, fy - 30], '#6E3059')
    + (wide ? roof(w * 0.17, fy + 6, 1.6) : roof(w * 0.24, fy + 2, 0.86) + roof(w * 0.86, fy + 2, 0.66))
    + R(0, fy, w, h - fy, '#E9A66B') + range(Math.ceil((h - fy) / 44)).map((r) => range(Math.ceil(w / 88) + 1).map((c) => R(c * 88 - (r % 2) * 44 + 2, fy + r * 44 + 2, 84, 40, (r + c) % 3 ? '#F0B57C' : '#E59A5E', 6)).join('')).join('')
    + E(w / 2, g + 12, wide ? 290 : 178, wide ? 56 : 38, '#FFD447') + E(w / 2, g + 12, wide ? 268 : 164, wide ? 48 : 32, '#C9302C') + E(w / 2, g + 12, wide ? 214 : 128, wide ? 34 : 22, '#D94A3F')
    + (wide ? G('translate(-6 96) scale(1.7)', bough('#FF9DBB', '#FFE27A')) + G(`translate(${w - 110} 0) scale(-1.5 1.5)`, bough(C.yellow, '#E5861E')) : G('translate(-8 96) scale(0.8)', bough('#FF9DBB', '#FFE27A')) + G(`translate(${w + 8} 104) scale(-0.8 0.8)`, bough(C.yellow, '#E5861E')));
}
function beach(w: number, h: number, wide: boolean) {
  const { fy, g } = lines(h, wide), sea = fy - (wide ? 130 : 110);
  return grad('bsky', [[0, '#5CC3F2'], [0.6, '#CFF1FB']]) + R(0, 0, w, h, 'url(#bsky)')
    + P(`M${w * 0.62} ${sea + 4}C${w * 0.7} ${sea - 50} ${w * 0.82} ${sea - 58} ${w} ${sea - 20}V${sea + 4}Z`, '#6DBE8C') + P(`M${w * 0.74} ${sea + 4}C${w * 0.84} ${sea - 30} ${w * 0.92} ${sea - 34} ${w} ${sea - 8}V${sea + 4}Z`, '#4FA574')
    + grad('bsea', [[0, '#1F9BC9'], [1, '#7FE0E0']]) + R(0, sea, w, fy - sea + 60, 'url(#bsea)')
    + range(wide ? 16 : 8).map((i) => { const x = rnd(i, 1) * w, y = sea + 12 + rnd(i, 2) * 60; return P(`M${x} ${y}h${18 + rnd(i, 3) * 26}`, 'none', '#D8F7FA', 3); }).join('')
    + hill(w, h, [fy + 26, fy + 8, fy + 24, fy + 6, fy + 22], '#E9CB8E') + hill(w, h, [fy + 36, fy + 18, fy + 34, fy + 16, fy + 32], '#FBE3AE')
    + E(w / 2, g + 10, wide ? 262 : 160, wide ? 46 : 30, '#EFCF92') + E(w / 2, g + 8, wide ? 236 : 142, wide ? 36 : 23, '#FF8FB3') + E(w / 2, g + 8, wide ? 196 : 116, wide ? 27 : 17, '#FFF3F7') + E(w / 2, g + 8, wide ? 150 : 88, wide ? 18 : 11, '#FF8FB3')
    + dots(wide ? 60 : 30, w, fy + 50, h, 2.6, '#E6C482');
}
function moon(w: number, h: number, wide: boolean) {
  const { fy, g } = lines(h, wide), mx = wide ? w * 0.5 : w * 0.5, my = wide ? 220 : 214, r = wide ? 190 : 124;
  return grad('msky', [[0, '#14173F'], [0.5, '#3A3A86'], [0.78, '#7D6BB8']]) + R(0, 0, w, h, 'url(#msky)') + dots(wide ? 70 : 40, w, 8, fy - 120, 2.2, '#FFF3C4')
    + halo('mglow', mx, my, r * 1.7, '#FFE9A0', 0.6) + E(mx, my, r, r, '#FFE58F') + E(mx, my, r * 0.93, r * 0.93, '#FFF0B0') + E(mx - r * 0.5, my - r * 0.3, r * 0.14, r * 0.14, '#F6DB85') + E(mx + r * 0.62, my + r * 0.1, r * 0.1, r * 0.1, '#F6DB85')
    // Cây đa trên cung trăng.
    + G(`translate(${mx + r * 0.42} ${my - r * 0.18}) scale(${r / 150})`, P('M0 60C6 30 2 10 -4 -8M2 26C14 14 22 8 30 -2', 'none', '#C9A24E', 9) + E(-10, -22, 34, 24, '#D9B55C') + E(26, -14, 28, 20, '#D9B55C') + E(8, -40, 28, 20, '#D9B55C'))
    + hill(w, h, [fy - 50, fy - 96, fy - 60, fy - 104, fy - 56], '#4B4694') + hill(w, h, [fy - 6, fy - 34, fy - 14, fy - 40, fy - 10], '#37406F')
    + hill(w, h, [fy + 22, fy + 4, fy + 18, fy, fy + 20], '#3E7A5E') + hill(w, h, [fy + 64, fy + 44, fy + 58, fy + 40, fy + 60], '#4F9470')
    + range(wide ? 30 : 16).map((i) => { const x = rnd(i, 7) * w, y = fy + 70 + rnd(i, 8) * (h - fy - 80); return P(`M${x - 6} ${y}L${x - 9} ${y - 11}M${x} ${y}V${y - 15}M${x + 6} ${y}L${x + 9} ${y - 11}`, 'none', '#3E7A5E', 3); }).join('')
    + E(w / 2, g + 10, wide ? 280 : 172, wide ? 48 : 32, '#C9527C') + E(w / 2, g + 10, wide ? 254 : 156, wide ? 39 : 25, '#F2B8CC') + E(w / 2, g + 10, wide ? 200 : 122, wide ? 28 : 17, '#FFE3EC');
}
const lolly = (x: number, y: number, s: number, a: string, b: string) => G(`translate(${x} ${y}) scale(${s})`, R(-4, -90, 8, 90, '#FFFFFF', 4) + E(0, -112, 36, 36, a) + P('M0 -112C8 -118 14 -108 6 -102C-6 -94 -20 -104 -16 -120C-10 -138 14 -138 22 -122C30 -102 14 -84 -6 -88', 'none', b, 8));
const fluff = (x: number, y: number, s: number, c: string) => G(`translate(${x} ${y}) scale(${s})`, E(-34, 0, 34, 24, c) + E(0, -14, 38, 32, c) + E(36, 0, 32, 22, c));
function candy(w: number, h: number, wide: boolean) {
  const { fy, g } = lines(h, wide), rx = w * 0.5, r = wide ? 400 : 200;
  return grad('csky', [[0, '#C9B4F5'], [0.36, '#FFC2DD'], [0.68, '#FFE9D6']]) + R(0, 0, w, h, 'url(#csky)')
    + ['#FF8FB3', '#FFC36B', '#FFF08A', '#A6E3A1', '#9AD5F5', '#C7A6F2'].map((c, i) => E(rx, fy - 30, r - i * (wide ? 20 : 12), r - i * (wide ? 20 : 12), 'none', `stroke="${c}" stroke-width="${wide ? 21 : 13}"`)).join('')
    + fluff(w * 0.12, wide ? 250 : 250, wide ? 1.3 : 0.8, '#FFFFFF') + fluff(w * 0.86, wide ? 200 : 214, wide ? 1.3 : 0.8, '#FFF0F7')
    + hill(w, h, [fy - 30, fy - 90, fy - 40, fy - 100, fy - 36], '#D9B8F2') + hill(w, h, [fy, fy - 44, fy - 10, fy - 52, fy - 4], '#FFA9CB')
    + (wide ? lolly(w * 0.07, fy + 30, 1.6, '#FF6FA5', '#FFFFFF') + lolly(w * 0.88, fy + 20, 1.5, '#8FD3F5', '#FFFFFF') + lolly(w * 0.8, fy + 20, 1, C.yellow, '#FF8FB3') : lolly(34, fy + 6, 0.9, '#FF6FA5', '#FFFFFF') + lolly(w - 30, fy, 0.82, '#8FD3F5', '#FFFFFF'))
    + hill(w, h, [fy + 20, fy + 2, fy + 18, fy, fy + 16], '#FFD3E4') + hill(w, h, [fy + 62, fy + 40, fy + 54, fy + 36, fy + 58], '#FFE7F0')
    + range(wide ? 60 : 34).map((i) => G(`translate(${rnd(i, 1) * w} ${fy + 66 + rnd(i, 2) * (h - fy - 70)}) rotate(${rnd(i, 3) * 180})`, R(-8, -2.5, 16, 5, ['#FF6FA5', '#FFC36B', '#8FD3F5', '#A6E3A1', '#C7A6F2'][i % 5], 2.5))).join('')
    + E(w / 2, g + 12, wide ? 280 : 172, wide ? 52 : 34, '#C98A4E') + E(w / 2, g + 8, wide ? 278 : 170, wide ? 50 : 32, '#F0B56F') + E(w / 2, g + 6, wide ? 236 : 142, wide ? 38 : 24, '#FF8FB3')
    + range(14).map((i) => { const a = (i / 14) * Math.PI * 2, q = 0.55 + rnd(i, 5) * 0.35; return G(`translate(${w / 2 + Math.cos(a) * (wide ? 236 : 142) * q} ${g + 6 + Math.sin(a) * (wide ? 38 : 24) * q}) rotate(${i * 50})`, R(-7, -2, 14, 4, ['#FFFFFF', C.yellow, '#9AD5F5'][i % 3], 2)); }).join('');
}
export const SCENES: Record<Theme, (w: number, h: number, wide: boolean) => string> = { pink: living, noel, tet, beach, moon, candy };
export const THEMES: { id: Theme; name: string }[] = [
  { id: 'pink', name: 'Nhà hồng' }, { id: 'noel', name: 'Noel' }, { id: 'tet', name: 'Tết' }, { id: 'beach', name: 'Biển hè' }, { id: 'moon', name: 'Trung thu' }, { id: 'candy', name: 'Xứ kẹo' },
];

// ---------- Hình rời, gốc là khung vẽ riêng của từng hình ----------
const INK = C.ink;
const bauble = (x: number, y: number, c: string, r = 7) => E(x, y, r, r, c) + E(x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.25, '#FFFFFF');
const eyes = (x: number, y: number, d: number, r = 4.5) => [x - d, x + d].map((a) => E(a, y, r, r * 1.2, INK) + E(a - r * 0.3, y - r * 0.5, r * 0.36, r * 0.36, '#FFFFFF')).join('');
const TIERS = [[118, 246, 82], [74, 182, 66], [30, 122, 48]] as const; // đỉnh, đáy, nửa bề ngang
/** 180 x 280 */
const XMAS = R(80, 236, 20, 40, '#7A5230', 4) + TIERS.map(([a, b, r], i) => P(`M90 ${a}L${90 + r} ${b}C${90 + r * 0.6} ${b + 14} ${90 + r * 0.3} ${b + 4} 90 ${b + 12}C${90 - r * 0.3} ${b + 4} ${90 - r * 0.6} ${b + 14} ${90 - r} ${b}Z`, ['#1F7A55', '#27906A', '#33A67B'][i])
  + P(`M${90 + r} ${b}C${90 + r * 0.6} ${b + 14} ${90 + r * 0.3} ${b + 4} 90 ${b + 12}C${90 - r * 0.3} ${b + 4} ${90 - r * 0.6} ${b + 14} ${90 - r} ${b}`, 'none', '#FFFFFF', 7)).join('')
  + P('M62 108C84 122 106 112 116 98M44 168C76 188 112 176 132 152M30 230C70 252 126 238 150 210', 'none', C.yellow, 4)
  + bauble(70, 100, '#E8304F') + bauble(108, 114, '#8FD3F5') + bauble(58, 160, '#FFB3D0', 8) + bauble(98, 168, '#E8304F', 8) + bauble(126, 172, C.yellow) + bauble(44, 220, '#8FD3F5', 8) + bauble(86, 228, '#FFB3D0', 9) + bauble(128, 226, '#E8304F', 9)
  + P('M90 2L98 20L118 22L103 35L108 54L90 44L72 54L77 35L62 22L82 20Z', C.yellow, '#E5A100', 3);
const LIGHTS = [([[80, 84], [120, 142], [70, 194], [148, 226]] as const), ([[102, 92], [52, 134], [112, 200], [34, 236]] as const)].map((a) => a.map(([x, y]) => E(x, y, 13, 13, '#FFF3B0', 'opacity="0.45"') + E(x, y, 5.5, 5.5, '#FFFBE0')).join(''));
/** 150 x 200 */
const DEER = P('M52 130L46 192M70 136L68 194M98 136L100 194M114 130L120 192', 'none', '#8A5A38', 13) + P('M44 188h8M64 192h9M96 192h9M116 188h8', 'none', '#4A2E1E', 11)
  + E(84, 122, 44, 30, '#B57B4C') + E(84, 134, 28, 16, '#E4BC8E') + P('M124 108C134 100 138 104 134 114C130 120 126 118 122 116Z', '#FFF3E2')
  + P('M58 116C52 96 54 84 58 74', 'none', '#B57B4C', 26) + P('M40 100C52 108 66 108 76 98L78 110C66 120 50 120 40 112Z', '#E8304F') + P('M50 110L44 134L56 132L60 112Z', '#C9203C')
  + P('M40 34C30 22 32 12 28 4M34 22L18 18M66 34C74 22 74 12 80 4M72 22L88 20', 'none', '#7A4A2B', 6)
  + E(24, 48, 13, 7, '#B57B4C', 'transform="rotate(20 24 48)"') + E(82, 48, 13, 7, '#B57B4C', 'transform="rotate(-20 82 48)"') + E(53, 58, 28, 30, '#C48A58') + E(53, 74, 21, 16, '#F0D2AC')
  + eyes(53, 54, 12) + E(33, 68, 6, 4, '#F27FA4', 'opacity="0.7"') + E(73, 68, 6, 4, '#F27FA4', 'opacity="0.7"') + E(53, 69, 9, 8, '#E8304F') + E(50, 66, 2.6, 2.6, '#FFFFFF') + P('M46 80C50 85 56 85 60 80', 'none', INK, 3);
/** 110 x 150 */
const SNOWMAN = E(55, 112, 40, 36, '#FFFFFF', 'stroke="#C9D7F0" stroke-width="3"') + P('M20 100L4 82M8 90L2 94M90 100L106 82M102 90L108 94', 'none', '#7A5230', 5) + E(55, 60, 28, 27, '#FFFFFF', 'stroke="#C9D7F0" stroke-width="3"')
  + P('M30 78C46 88 64 88 80 78L82 88C64 98 46 98 28 88Z', '#E8578F') + R(66, 86, 13, 26, '#CC3570', 4) + E(55, 112, 4, 4, INK) + E(55, 126, 4, 4, INK) + eyes(55, 56, 10, 3.6) + P('M55 62L74 66L55 70Z', '#F2822E') + P('M46 74C52 78 58 78 64 74', 'none', INK, 2.6)
  + R(30, 30, 50, 8, '#3B2F5C', 4) + R(38, 6, 34, 28, '#3B2F5C', 5) + R(38, 24, 34, 7, '#E8304F');
/** 110 x 80 */
const GIFTS = R(6, 30, 52, 46, '#E8578F', 6) + R(27, 30, 10, 46, C.yellow) + P('M32 30C14 28 16 10 32 26C48 10 50 28 32 30Z', 'none', C.yellow, 5) + R(56, 44, 46, 32, '#2E8B77', 6) + R(56, 56, 46, 8, '#FFFFFF') + R(75, 44, 8, 32, '#FFFFFF') + P('M79 44C66 42 68 28 79 40C90 28 92 42 79 44Z', 'none', '#FFFFFF', 4);
const flyer = (x: number, y: number) => G(`translate(${x} ${y})`, P('M10 26L4 38M20 28L24 40M34 28L30 40M42 26L48 36', 'none', '#6B4128', 4) + E(26, 22, 20, 9, '#A06C42') + P('M42 18L52 4', 'none', '#A06C42', 9) + E(56, 2, 9, 6, '#A06C42') + E(65, 3, 3, 3, '#E8304F') + P('M52 -4C48 -10 50 -14 48 -18M50 -10L44 -12M57 -4C58 -10 62 -12 62 -18', 'none', '#6B4128', 2.6) + E(56, 0, 1.6, 1.8, INK));
/** 300 x 90, bay sang phải */
const SLEIGH = P('M96 50C130 40 160 40 190 40C220 34 250 30 262 30', 'none', '#E8304F', 3) + flyer(156, 24) + flyer(226, 18)
  + P('M8 82H92C104 82 108 74 104 68', 'none', C.yellow, 5) + P('M6 34C6 28 16 26 18 34C22 48 34 50 60 48L92 40C96 60 88 74 72 74H26C12 74 6 56 6 34Z', '#C9203C') + P('M20 80V72M78 80V72', 'none', C.yellow, 4)
  + E(20, 30, 17, 17, '#8A5A38') + P('M14 16C18 20 24 20 28 16', 'none', '#6B4128', 4) + E(58, 38, 18, 17, '#E8304F') + E(60, 18, 11, 11, '#FFD9BF') + P('M50 20C50 36 70 38 72 20C66 26 58 26 50 20Z', '#FFFFFF') + P('M49 14C50 0 62 -6 72 6L78 14C72 10 70 12 71 14Z', '#E8304F') + R(47, 10, 26, 6, '#FFFFFF', 3) + E(78, 14, 4, 4, '#FFFFFF') + E(65, 17, 1.6, 2, INK);
/** 70 x 130, treo từ trên */
const lantern = (c: string, d: string) => P('M35 0V24', 'none', '#7A3A2A', 3) + R(22, 20, 26, 8, C.yellow, 3) + E(35, 56, 33, 30, c) + E(35, 56, 20, 30, d) + E(35, 56, 7, 30, c) + R(22, 82, 26, 8, C.yellow, 3) + P('M28 90V116M35 90V124M42 90V116', 'none', C.yellow, 4) + E(24, 46, 5, 9, '#FFFFFF', 'opacity="0.35"');
/** 130 x 170: chậu quất */
const KUMQUAT = E(65, 58, 48, 50, '#2F7D4A') + E(40, 76, 26, 24, '#3B9159') + E(92, 74, 26, 26, '#3B9159') + E(66, 36, 30, 28, '#46A568')
  + ([[42, 40], [66, 22], [88, 44], [60, 58], [34, 76], [82, 78], [104, 66], [58, 90], [98, 94], [24, 62], [76, 40]] as const).map(([x, y]) => bauble(x, y, '#FF9A2E', 7.5)).join('') + R(58, 100, 14, 20, '#7A5230')
  + P('M28 114H102L94 164H36Z', '#C9302C') + R(24, 110, 82, 12, '#E04A3F', 6) + P('M65 126L79 140L65 154L51 140Z', C.yellow) + ([[20, 92, -10], [104, 34, 8]] as const).map(([x, y, r]) => G(`translate(${x} ${y}) rotate(${r})`, R(-8, 0, 16, 24, '#E8304F', 2) + E(0, 11, 4, 4, C.yellow))).join('');
/** 130 x 90: bánh chưng, dưa hấu */
const FEAST = E(60, 78, 58, 11, '#FFFFFF') + R(8, 24, 50, 50, '#3F8F55', 6) + P('M25 24V74M41 24V74M8 41H58M8 57H58', 'none', '#F2DFA8', 4) + E(88, 50, 30, 28, '#2F7D4A') + P('M74 26C66 42 66 58 74 74M88 22V78M102 26C110 42 110 58 102 74', 'none', '#1F5F36', 5) + P('M88 36L102 50L88 64L74 50Z', '#E8304F') + E(88, 50, 5, 5, C.yellow);
/** 60 x 84 */
const LIXI = R(4, 4, 52, 76, '#E02B3C', 7) + P('M4 12C20 34 40 34 56 12V10C56 6 54 4 50 4H10C6 4 4 6 4 10Z', '#B81D2E') + E(30, 48, 14, 14, C.yellow) + P('M23 48H37M30 41V55', 'none', '#E5861E', 4) + P('M14 72H46', 'none', C.yellow, 3);
/** 170 x 320 */
const PALM = P('M96 316C84 240 88 170 108 96', 'none', '#A8703F', 22) + P('M84 290L104 286M82 256L102 252M84 222L104 220M88 188L108 188M94 154L114 156M100 124L120 128', 'none', '#865430', 5)
  + ['M108 92C80 60 40 58 8 92C44 84 76 92 108 100Z', 'M108 92C84 90 48 106 34 150C60 122 88 108 110 104Z', 'M108 92C130 56 160 54 168 82C148 78 126 90 112 102Z', 'M108 92C140 88 166 108 168 146C150 118 128 108 108 104Z', 'M108 94C96 50 66 28 34 32C66 48 90 70 106 100Z', 'M108 94C112 50 136 24 162 26C140 46 124 70 112 100Z'].map((d, i) => P(d, i % 2 ? '#2E8B57' : '#3FA86C')).join('') + E(98, 106, 10, 10, '#7A4A2B') + E(116, 110, 10, 10, '#8A5632');
/** 150 x 190 */
const PARASOL = P('M78 34L66 184', 'none', '#FFFFFF', 7) + P('M8 74C14 22 62 4 86 10C124 16 146 52 144 90C130 78 116 80 106 88C92 72 72 70 60 82C46 66 24 66 8 74Z', '#FF6F91') + P('M82 10C58 22 48 50 60 82C72 70 92 72 106 88C112 58 104 26 86 10Z', '#FFF3F7') + E(84, 9, 6, 6, C.yellow);
/** 90 x 64 */
const CRAB = P('M22 42L8 52M24 48L14 60M68 42L82 52M66 48L76 60', 'none', '#D1452F', 5) + P('M22 34C10 32 6 22 8 14M68 34C80 32 84 22 82 14', 'none', '#E8593F', 6) + P('M8 16C-2 10 2 -2 10 2L9 9L17 5C20 12 16 18 8 16Z', '#E8593F') + P('M82 16C92 10 88 -2 80 2L81 9L73 5C70 12 74 18 82 16Z', '#E8593F') + E(45, 40, 27, 19, '#F2694A') + P('M36 24V14M54 24V14', 'none', '#E8593F', 5) + E(36, 12, 7, 8, '#FFFFFF') + E(54, 12, 7, 8, '#FFFFFF') + E(37, 13, 3.4, 4.4, INK) + E(53, 13, 3.4, 4.4, INK) + P('M36 42C42 50 48 50 54 42', 'none', INK, 3.4) + E(28, 42, 5, 3, '#FFB3A0') + E(62, 42, 5, 3, '#FFB3A0');
/** 90 x 100 */
const BOAT = P('M44 6V72', 'none', '#7A5230', 5) + P('M48 8C76 24 82 46 80 62H48Z', '#FF8FB3') + P('M40 18C22 32 14 48 12 62H40Z', '#FFFFFF') + P('M4 70H86C82 88 74 94 64 94H26C16 94 8 88 4 70Z', '#C9527C') + P('M6 76H84', 'none', '#FFFFFF', 4);
/** 120 x 80 */
const SANDTOYS = P('M8 76C14 56 22 54 26 40H58C62 54 70 56 76 76Z', '#F2CD86') + R(24, 28, 10, 16, '#F2CD86') + R(38, 28, 8, 16, '#F2CD86') + R(50, 28, 10, 16, '#F2CD86') + P('M42 28V8L58 14L42 20', '#FF6F91', '#C9527C', 2.4) + E(42, 66, 8, 10, '#C99A54') + P('M80 42H116L110 76H86Z', '#4FB4E0') + P('M82 42C84 24 112 24 114 42', 'none', '#FFFFFF', 4) + P('M84 54H112', 'none', C.yellow, 5);
const RAYS = range(12).map((i) => G(`rotate(${i * 30} 100 100)`, P('M94 40L100 8L106 40Z', '#FFE27A'))).join('');
/** 200 x 200 */
const SUNFACE = E(100, 100, 50, 50, C.yellow) + eyes(100, 94, 16, 4.6) + P('M84 108C92 120 108 120 116 108', 'none', INK, 4.4) + E(74, 108, 8, 5, '#FF9F6B', 'opacity="0.7"') + E(126, 108, 8, 5, '#FF9F6B', 'opacity="0.7"');
/** 110 x 140: đèn ông sao */
const STARLAMP = (() => {
  const pt = (r: number, i: number) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; return `${(55 + r * Math.cos(a)).toFixed(1)} ${(66 + r * Math.sin(a)).toFixed(1)}`; };
  const s = (r: number) => `M${range(10).map((i) => pt(i % 2 ? r * 0.42 : r, i)).join('L')}Z`;
  return P('M55 0V26', 'none', '#7A5230', 3) + E(55, 66, 46, 46, '#FFE27A', 'opacity="0.35"') + E(55, 66, 43, 43, 'none', 'stroke="#E8304F" stroke-width="5"') + P(s(42), '#F0364F', C.yellow, 3) + P(s(22), C.yellow) + P('M40 112L36 134M55 112V138M70 112L74 134', 'none', '#FF8FB3', 5);
})();
/** 110 x 150: thỏ ngọc */
const RABBIT = E(38, 26, 11, 28, '#FFFFFF', 'transform="rotate(-10 38 26)"') + E(72, 26, 11, 28, '#FFFFFF', 'transform="rotate(10 72 26)"') + E(38, 28, 5, 18, '#FFB3D0', 'transform="rotate(-10 38 28)"') + E(72, 28, 5, 18, '#FFB3D0', 'transform="rotate(10 72 28)"')
  + E(55, 114, 32, 33, '#FFFFFF') + E(55, 120, 18, 20, '#FFE3EC') + E(36, 144, 15, 7, '#F1E6EE') + E(74, 144, 15, 7, '#F1E6EE') + E(55, 72, 33, 29, '#FFFFFF') + eyes(55, 70, 13) + E(55, 79, 4, 3, '#F27FA4') + P('M55 82V85M48 86C51 90 55 89 55 85C55 89 59 90 62 86', 'none', INK, 2.6) + E(33, 80, 6, 4, '#FFB3D0') + E(77, 80, 6, 4, '#FFB3D0')
  + E(55, 112, 19, 15, '#D98A3A') + E(55, 109, 19, 14, '#EDA955') + E(55, 109, 11, 8, 'none', 'stroke="#D98A3A" stroke-width="3"') + E(36, 110, 7, 6, '#FFFFFF') + E(74, 110, 7, 6, '#FFFFFF');
/** 130 x 90: bánh trung thu */
const cake = (x: number, y: number) => R(x - 26, y - 14, 52, 26, '#C9782E', 9) + E(x, y - 14, 26, 11, '#EDA955') + E(x, y - 14, 15, 6, 'none', 'stroke="#C9782E" stroke-width="3"');
const MOONCAKE = E(65, 78, 60, 11, '#FFFFFF') + E(65, 75, 50, 7, '#DCE9EE') + cake(38, 62) + cake(92, 62) + cake(65, 42);
/** 150 x 190: ngựa một sừng */
const UNICORN = P('M124 118C146 110 146 146 134 160C132 146 128 140 116 134Z', '#C7A6F2') + P('M126 122C136 122 136 140 130 148', 'none', '#FF8FB3', 5) + P('M58 132V182M76 138V184M98 138V184M114 132V182', 'none', '#FFF3FA', 14) + P('M52 184h12M70 186h12M92 186h12M108 184h12', 'none', '#FF8FB3', 9)
  + E(88, 124, 42, 28, '#FFFFFF') + P('M62 122C54 104 56 92 60 80', 'none', '#FFFFFF', 30) + P('M60 24L66 2L74 26Z', C.yellow) + P('M62 18L71 16M64 11L69 9', 'none', '#E5A100', 2.4) + P('M34 42L36 24L48 36ZM80 40L88 24L90 46Z', '#FFFFFF')
  + E(60, 62, 33, 30, '#FFFFFF') + E(60, 78, 23, 14, '#FFE3EC') + eyes(60, 58, 14) + E(52, 78, 2.4, 2.8, '#D9789A') + E(68, 78, 2.4, 2.8, '#D9789A') + P('M52 84C56 89 64 89 68 84', 'none', INK, 2.8) + E(38, 70, 6, 4, '#FFB3D0') + E(82, 70, 6, 4, '#FFB3D0')
  + P('M66 28C46 22 44 40 54 40C52 34 60 32 66 34Z', '#C7A6F2') + P('M72 26C92 26 104 48 98 70C110 82 102 102 90 104C96 92 88 86 86 76C94 62 88 42 72 34Z', '#FF8FB3') + P('M84 36C96 48 94 62 92 74', 'none', '#8FD3F5', 5);
/** 110 x 110 */
const CUPCAKE = P('M22 60H88L80 104H30Z', '#C7A6F2') + P('M36 62L40 102M55 62V102M74 62L70 102', 'none', '#A884DC', 4) + E(55, 54, 42, 18, '#FF8FB3') + E(55, 38, 32, 16, '#FFA9CB') + E(55, 24, 21, 13, '#FFC2DD') + E(55, 10, 8, 8, '#E8304F') + ([[32, 52, 20], [56, 44, -30], [76, 54, 50], [46, 28, 10], [68, 32, 70]] as const).map(([x, y, r], i) => G(`translate(${x} ${y}) rotate(${r})`, R(-5, -1.8, 10, 3.6, [C.yellow, '#8FD3F5', '#FFFFFF'][i % 3], 1.8))).join('');
const CLOUD = E(34, 40, 30, 20, '#FFFFFF') + E(66, 28, 34, 26, '#FFFFFF') + E(100, 40, 30, 19, '#FFFFFF');
const GULL = P('M4 20C16 6 28 8 34 20C40 8 52 6 64 20C52 16 42 18 34 28C26 18 16 16 4 20Z', '#FFFFFF', '#5B8FA8', 2.4);
const BURST = (a: string, b: string) => range(12).map((i) => G(`rotate(${i * 30} 100 100)`, P(`M100 ${i % 2 ? 58 : 66}V${i % 2 ? 26 : 12}`, 'none', i % 2 ? a : b, 6) + E(100, i % 2 ? 18 : 4, 4, 4, '#FFF6D0'))).join('') + E(100, 100, 7, 7, '#FFF6D0');

export type Sprite = { body: string; vb: string; w: number; h: number };
const sp = (w: number, h: number, body: string, x = 0, y = 0): Sprite => ({ body, vb: `${x} ${y} ${w} ${h}`, w, h });
export const SPRITES = {
  xmas: sp(180, 280, XMAS), lights0: sp(180, 280, LIGHTS[0]), lights1: sp(180, 280, LIGHTS[1]), deer: sp(150, 200, DEER), snowman: sp(110, 150, SNOWMAN), gifts: sp(110, 80, GIFTS), sleigh: sp(310, 102, SLEIGH, 0, -14),
  red: sp(70, 130, lantern('#E02B3C', '#F2574F')), gold: sp(70, 130, lantern('#F2A23A', '#FFC861')), kumquat: sp(130, 170, KUMQUAT), feast: sp(130, 92, FEAST), lixi: sp(60, 84, LIXI),
  palm: sp(174, 320, PALM), parasol: sp(150, 190, PARASOL), crab: sp(94, 68, CRAB, -2, -4), boat: sp(90, 100, BOAT), toys: sp(120, 80, SANDTOYS), rays: sp(200, 200, RAYS), sun: sp(200, 200, SUNFACE), cloud: sp(134, 64, CLOUD), gull: sp(68, 32, GULL),
  lamp: sp(110, 140, STARLAMP), rabbit: sp(110, 152, RABBIT), cakes: sp(130, 92, MOONCAKE), unicorn: sp(150, 192, UNICORN), cupcake: sp(110, 106, CUPCAKE),
  boomA: sp(200, 204, BURST('#FF8FB3', C.yellow), 0, -2), boomB: sp(200, 204, BURST('#8FD3F5', '#FFFFFF'), 0, -2), boomC: sp(200, 204, BURST('#A6E3A1', '#FF6F91'), 0, -2),
  petal: sp(20, 20, P('M10 1C17 6 17 14 10 19C3 14 3 6 10 1Z', '#FF9DBB')), mai: sp(24, 24, blossom(12, 12, 0.72, C.yellow, '#E5861E')), heart: sp(32, 32, P('M16 28C4 20 2 12 6 7C10 3 15 5 16 10C17 5 22 3 26 7C30 12 28 20 16 28Z', '#FF6FA5')),
  star: sp(28, 28, G('translate(14 14)', P('M0 -13L4 -4L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -4Z', '#FFF08A'))), fly: sp(20, 20, E(10, 10, 9, 9, '#FFF3A0', 'opacity="0.4"') + E(10, 10, 4, 4, '#FFFBD0')),
  flake: sp(24, 24, P('M12 2V22M3.4 7L20.6 17M3.4 17L20.6 7M9 4L12 7L15 4M9 20L12 17L15 20', 'none', '#FFFFFF', 2.4)),
} satisfies Record<string, Sprite>;
export type SpriteId = keyof typeof SPRITES;

// ---------- Các phòng khác: đổi tông màu và treo dây trang trí ----------
const TONE: Record<Theme, Record<string, string>> = {
  pink: {},
  noel: { '#FDE6EC': '#E6F1EC', '#FBC6D6': '#F3B4B4', '#F6AFC6': '#D9505A', '#D9789A': '#A92F3C', '#C9809A': '#2F7A5C', '#E3A2B8': '#4C9C7C', '#F4C6D6': '#CFE6DA', '#F7D3DF': '#E3F2EA', '#D66C97': '#C23A46', '#A7D8E8': '#A9C6E6', '#7DBB62': '#F6FAFF', '#5FA045': '#DCE7F8', '#CDEBF3': '#8FA6DC', '#A9DDF0': '#9DB6E6' },
  tet: { '#FDE6EC': '#FFF0CE', '#FBC6D6': '#FFC9A0', '#F6AFC6': '#E0483F', '#D9789A': '#B22B2B', '#C9809A': '#B23A2E', '#E3A2B8': '#D9604C', '#F4C6D6': '#FFDDA6', '#F7D3DF': '#FFE9C4', '#D66C97': '#C9302C', '#CDEBF3': '#FFD9C2', '#A9DDF0': '#FFCFB8' },
  beach: { '#FDE6EC': '#DDF5FA', '#FBC6D6': '#9FDDE8', '#F6AFC6': '#FF9FB8', '#D9789A': '#E0708F', '#C9809A': '#E0B870', '#E3A2B8': '#F6D79A', '#F4C6D6': '#BFEAF2', '#F7D3DF': '#D8F5F8', '#D66C97': '#2F9CC0', '#7DBB62': '#FBE3AE', '#5FA045': '#EFCF92' },
  moon: { '#FDE6EC': '#DAD6F3', '#FBC6D6': '#B9AFE6', '#F6AFC6': '#E58FB0', '#C9809A': '#5A4C94', '#E3A2B8': '#7D6BB8', '#F4C6D6': '#C5BCEB', '#F7D3DF': '#D8D1F4', '#D66C97': '#6A56B0', '#CDEBF3': '#5B57A6', '#A9DDF0': '#6A66B8', '#7DBB62': '#4F9470', '#5FA045': '#3E7A5E' },
  candy: { '#FDE6EC': '#FFF0F7', '#FBC6D6': '#D9C2F7', '#F6AFC6': '#FF9DC4', '#C9809A': '#B58AE0', '#E3A2B8': '#D3B4F2', '#F4C6D6': '#FFCFE4', '#F7D3DF': '#E9D8FB', '#D66C97': '#FF7FB0', '#CDEBF3': '#E3D0FA', '#A9DDF0': '#DCC8FA', '#7DBB62': '#FFB3D3', '#5FA045': '#FF8FBC' },
};
export const tone = (body: string, t: Theme) => (t === 'pink' ? body : body.replace(/#[0-9A-F]{6}/g, (c) => TONE[t][c] ?? c));
const HANGS: Record<Exclude<Theme, 'pink'>, { rope: string; items: ((x: number, y: number) => string)[] }> = {
  noel: { rope: '#2E8B57', items: ['#E8304F', C.yellow, '#8FD3F5', '#FF8FB3'].map((c) => (x: number, y: number) => R(x - 4, y - 3, 8, 7, '#C9A24E', 2) + bauble(x, y + 11, c, 9)) },
  tet: { rope: '#B22B2B', items: [(x, y) => G(`translate(${x - 14} ${y - 10}) scale(0.4)`, lantern('#E02B3C', '#F2574F')), (x, y) => blossom(x, y + 5, 1, C.yellow, '#E5861E'), (x, y) => blossom(x, y + 5, 1, '#FF7FA6', '#FFE27A')] },
  beach: { rope: '#FFFFFF', items: ['#FF6F91', C.yellow, '#4FB4E0'].map((c) => (x: number, y: number) => P(`M${x - 13} ${y - 2}H${x + 13}L${x} ${y + 25}Z`, c)) },
  moon: { rope: '#FFE27A', items: [(x, y) => G(`translate(${x - 17} ${y - 6}) scale(0.31)`, STARLAMP), (x, y) => G(`translate(${x} ${y + 9})`, E(0, 0, 9, 9, '#FFE58F') + E(4, -3, 8, 8, '#8D7ACB'))] },
  candy: { rope: '#FF8FB3', items: [(x, y) => G(`translate(${x - 13} ${y - 5}) scale(0.82)`, SPRITES.heart.body), (x, y) => G(`translate(${x} ${y + 10})`, P('M-9 0L-19 -8V8ZM9 0L19 -8V8Z', '#8FD3F5') + E(0, 0, 10, 10, '#8FD3F5') + P('M-5 -6C2 -2 2 4 -4 7', 'none', '#FFFFFF', 3)), (x, y) => G(`translate(${x} ${y + 9}) scale(0.8)`, SPRITES.star.body.replace('translate(14 14)', 'translate(0 0)'))] },
};
/** Dây trang trí võng xuống, vẽ từ mép trái sang mép phải. */
export function garland(w: number, y: number, t: Theme) {
  if (t === 'pink') return '';
  const { rope, items } = HANGS[t], n = Math.max(3, Math.round(w / 130)), span = w / n, dip = 20;
  let d = `M0 ${y}`, o = '';
  for (const i of range(n)) d += `Q${span * (i + 0.5)} ${y + dip * 2} ${span * (i + 1)} ${y}`;
  for (const i of range(n * 4)) { const u = ((i % 4) + 0.5) / 4; o += items[i % items.length](Math.floor(i / 4) * span + span * u, y + 4 * dip * u * (1 - u)); }
  return P(d, 'none', rope, 5) + o;
}
