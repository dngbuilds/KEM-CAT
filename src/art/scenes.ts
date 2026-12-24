/** Nền các phòng, vẽ theo kích thước màn nên vừa cả iPhone lẫn iPad. */
import { C, E, G, P, R, range } from './draw';
import { PROPS } from './generated';

function tiles(w: number, y: number, h: number, a: string, b: string, s = 65) {
  let o = R(0, y, w, h, a);
  for (const r of range(Math.floor(h / s) + 1)) for (const c of range(Math.floor(w / s) + 2)) {
    const cx = c * s, cy = y + r * s + s / 2, k = s * 0.3;
    o += P(`M${cx} ${cy - k}L${cx + k} ${cy}L${cx} ${cy + k}L${cx - k} ${cy}Z`, b);
  }
  return o;
}
const windowAt = (x: number, y: number, s: number, night = false) =>
  G(`translate(${x} ${y}) scale(${s})`, night ? PROPS.nightWindow : PROPS.vineWindow);

export function living(w: number, h: number, wide: boolean) {
  const fy = h - (wide ? 254 : 324), cx = w / 2;
  let b = R(0, 0, w, h, '#FCDDE7') + R(0, fy - 26, w, 26, '#FFFFFF') + tiles(w, fy, h - fy, '#FBE9DD', '#EFA3BD');
  b += wide ? windowAt(cx - 92, 150, 1.15) : windowAt(cx - 80, 158, 1);
  if (!wide) return b + E(cx, fy + 64, 178, 40, '#FFF3F7') + E(cx, fy + 64, 148, 31, '#F087AB');
  b += E(cx, h - 118, 300, 58, '#FFF3F7') + E(cx, h - 118, 254, 46, '#F087AB');
  b += G(`translate(0 ${h - 834})`, R(70, 470, 260, 150, '#E0789B', 36) + R(50, 520, 60, 120, '#C95F84', 26) + R(290, 520, 60, 120, '#C95F84', 26) + R(104, 530, 192, 60, '#F087AB', 20)
    + G(`translate(${w - 1112} 0)`, R(860, 440, 14, 200, '#7A5230', 6) + P('M810 440H924L896 360H838Z', '#F2B632') + R(830, 632, 74, 14, '#7A5230', 7)));
  return b;
}

export function kitchen(w: number, h: number, ty: number) {
  let b = R(0, 0, w, h, '#FDE6EC');
  const s = 52;
  for (const r of range(3)) for (const c of range(Math.floor(w / s) + 1))
    b += R(c * s + 2, 242 + r * s, s - 4, s - 4, (r + c) % 2 ? '#FFFFFF' : '#FBC6D6', 6);
  b += R(0, 206, w, 14, '#9A5B33', 4);
  for (const [x, c] of [[26, '#C9694A'], [74, C.green], [118, '#2F7FB5']] as const) b += R(x, 166, 34, 40, c, 8) + R(x + 4, 158, 26, 10, C.cream, 4);
  const fx = w > 700 ? w - 270 : w - 128; // iPad: chừa chỗ cho cột phòng.
  return b + R(fx, 150, 150, ty - 120, '#F6AFC6', 18) + R(fx, 300, 150, 6, '#D9789A') + R(fx + 16, 232, 10, 46, '#FFFFFF', 5) + R(fx + 16, 326, 10, 70, '#FFFFFF', 5);
}
export const table = (w: number, h: number, ty: number, cx: number, k: number) =>
  R(-10, ty, w + 20, h, '#C9809A', 18) + R(-10, ty, w + 20, 22, '#E3A2B8', 11) + E(cx, ty + 11, 74 * k, 13 * k, '#FFFFFF') + E(cx, ty + 9, 52 * k, 8 * k, '#DCE9EE');

export function bathroom(w: number, h: number, cx: number) {
  const s = 49, fy = h - 274;
  let b = R(0, 0, w, h, '#A7D8E8');
  for (const r of range(Math.ceil(fy / s))) for (const c of range(Math.ceil(w / s)))
    b += R(c * s + 1.5, r * s + 1.5, s - 3, s - 3, (r * 3 + c) % 5 ? '#BDE4F0' : '#8CC9DE', 5);
  b += tiles(w, fy, h - fy, '#EAF4F2', '#5BA6B8');
  // Ánh sáng hắt từ trên xuống.
  return b + '<defs><radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>' + E(cx, fy - 260, 300, 330, 'url(#glow)');
}
export function bedroom(w: number, h: number, cx: number, by: number, night = true) {
  return R(0, 0, w, h, '#5B5FA8') + R(0, h - 204, w, 204, '#3E3F7C') + windowAt(cx - 80, by - 334, 0.95, night) + E(cx, by + 234, 180, 28, '#5B5FA8')
    + R(cx - 170, by - 150, 340, 240, '#7A4A2B', 36) + R(cx - 150, by - 128, 300, 160, '#8F5A36', 26) + R(cx - 125, by - 70, 250, 110, '#F3EEFF', 40);
}
const STAR32 = 'M16 3L20 12L29 13L22 19L24 28L16 23L8 28L10 19L3 13L12 12Z';
/** Chăn trong khung 390 x 230. */
export const BLANKET = P('M19 40C75 10 315 10 371 40V200H19Z', '#F27FA4') + P('M19 40C75 10 315 10 371 40V72C315 42 75 42 19 72Z', '#FFF0F6')
  + ([[-120, 100], [-40, 86], [50, 88], [128, 104], [-80, 150], [92, 152]] as const).map(([x, y]) => G(`translate(${182 + x} ${y - 13}) scale(0.8)`, P(STAR32, C.yellow))).join('')
  + R(11, 170, 368, 40, '#7A4A2B', 14);
export const NIGHTCAP = G('translate(150 46)', P('M-84 10C-60 -60 30 -86 96 -30C70 -34 74 -10 84 10Z', '#C9527C') + R(-94, 0, 188, 24, '#F3EEFF', 12) + E(98, -28, 15, 15, '#F3EEFF'));

export const meadow = (w: number, h: number) => R(0, 0, w, h, '#7DBB62') + R(0, 0, w, 300, '#CDEBF3')
  + P(`M0 250C${w * 0.2} 190 ${w * 0.38} 210 ${w * 0.54} 240C${w * 0.72} 200 ${w * 0.87} 200 ${w} 236V320H0Z`, '#7DBB62')
  + P(`M0 ${h - 44}C${w * 0.3} ${h - 84} ${w * 0.7} ${h - 74} ${w} ${h - 44}V${h}H0Z`, '#5FA045');
export const sky = (w: number, h: number, water: boolean) => R(0, 0, w, h, '#A9DDF0') + E(w - 70, 190, 40, 40, C.yellow)
  + E(70, 220, 46, 20, '#FFFFFF') + E(104, 208, 36, 20, '#FFFFFF') + E(w * 0.64, 300, 40, 16, '#FFFFFF')
  + P(`M0 ${h - 234}C${w * 0.23} ${h - 284} ${w * 0.46} ${h - 254} ${w * 0.62} ${h - 238}C${w * 0.77} ${h - 274} ${w * 0.9} ${h - 264} ${w} ${h - 244}V${h}H0Z`, '#7DBB62')
  + (water ? P(`M0 ${h - 144}C${w * 0.3} ${h - 174} ${w * 0.7} ${h - 172} ${w} ${h - 144}V${h}H0Z`, '#4E93B8') : '');
export const stripes = (w: number, h: number) => R(0, 0, w, h, '#F4C6D6') + range(Math.ceil(w / 52)).map((i) => R(i * 52, 0, 26, h, '#F7D3DF')).join('');
export const mirror = (w: number, h: number) => R(0, 0, w, h, '#D66C97', 40) + R(12, 12, w - 24, h - 24, '#E3F1F6', 30)
  + P('M30 96L96 30M30 142L142 30', 'none', '#FFFFFF', 10);
export const HAND = P('M17 32V9C17 2 27 2 27 9V26C40 25 47 28 46 38C45 50 40 57 29 57C18 57 13 50 6 39C3 33 9 29 13 33L17 37Z', '#FFFFFF', C.ink, 3.5);
export const DICE = '<rect x="3" y="3" width="26" height="26" rx="7" fill="#FFFFFF" stroke="#3B2314" stroke-width="2.4"/>'
  + ([[10, 10], [22, 10], [16, 16], [10, 22], [22, 22]] as const).map(([x, y]) => E(x, y, 2.7, 2.7, '#D63C74')).join('');
export const FLAME = G('translate(150 196)', P('M-16 0C-60 20 -74 52 -58 84C-52 74 -46 70 -40 70C-44 88 -32 108 -8 116C-12 104 -6 96 2 92C8 108 26 104 40 82C54 58 36 20 16 0Z', '#E5531E')
  + P('M-8 6C-34 28 -40 46 -28 62C-20 56 -14 58 -10 64C-8 78 2 84 8 86C6 72 20 66 24 50C26 32 18 18 8 6Z', C.yellow));
export const SNOW = ([[10, 60, 16], [288, 90, 18], [24, 240, 12], [280, 236, 14]] as const).map(([x, y, z]) =>
  G(`translate(${x} ${y})`, P(`M0 ${-z}V${z}M${-z * 0.87} ${-z / 2}L${z * 0.87} ${z / 2}M${-z * 0.87} ${z / 2}L${z * 0.87} ${-z / 2}`, 'none', '#FFFFFF', 5))).join('');
