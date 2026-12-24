/** Hàm vẽ SVG ngắn gọn, cùng quy ước với tools/design/gen.py. */
export const C = {
  ink: '#3B2314', cream: '#FFF8E8', pink: '#F27FA4', rose: '#CC3570', green: '#1F6F5C', leaf: '#5FA845',
  yellow: '#FFD447', white: '#FFFFFF', hot: '#E8578F',
};
export const P = (d: string, fill = 'none', stroke?: string, w = 0, x = '') =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${x}/>`;
export const E = (cx: number, cy: number, rx: number, ry: number, f: string, x = '') =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
export const R = (x: number, y: number, w: number, h: number, f: string, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
export const G = (t: string, b: string) => `<g transform="${t}">${b}</g>`;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const star = (x: number, y: number, z = 1, c = C.yellow) =>
  G(`translate(${x} ${y}) scale(${z})`, P('M0 -13L4 -4L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -4Z', c));
export const foam = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => E(x, y, r, r, '#FFFFFF') + E(x - r * 0.3, y - r * 0.3, r * 0.28, r * 0.28, '#CDEBF7')).join('');
