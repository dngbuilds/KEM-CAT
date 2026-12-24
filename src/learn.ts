/** Nội dung học cho bé: món ăn, màu sắc, từ vựng. Sửa ở đây để thêm bài. */
import { DUCK } from './art/bath';
import { C, E, G, P } from './art/draw';
import { DRAWERS, FOOD_ART, ICONS } from './art/generated';

export type Food = { id: string; name: string; say: string; art: string; color: string; hex: string };
const banana = P('M14 12C18 40 42 54 68 44C72 42 74 38 70 36C50 38 34 28 26 8C24 4 14 6 14 12Z', '#FFD02E') + P('M20 14C26 34 44 44 64 41', 'none', '#E3A800', 3) + P('M14 12L16 4H25L26 9Z', '#8A5A22') + E(70, 40, 4, 5, '#8A5A22');
const carrot = P('M22 22C32 12 46 20 74 48C76 52 72 54 68 52C36 50 14 40 22 22Z', '#F5832A') + P('M36 24L30 32M48 32L42 39M58 40L53 46', 'none', '#C85F12', 3) + P('M22 22C14 20 8 14 6 6M22 22C20 14 22 8 26 2M22 22C12 24 6 22 2 18', 'none', C.leaf, 6);
const grapes = ([[28, 22], [42, 20], [56, 22], [34, 34], [48, 34], [41, 46]] as const).map(([x, y]) => E(x, y, 9.5, 9.5, '#8450C4') + E(x - 3, y - 3, 2.6, 2.6, '#D9C2F5')).join('') + P('M42 12V3M42 8C50 0 60 2 64 6C58 14 48 14 42 8Z', C.leaf, '#7A5230', 2);

const f = (id: string, name: string, say: string, color: string, hex: string, art = FOOD_ART[id]): Food => ({ id, name, say, color, hex, art });
const FOOD: Record<string, Food> = {
  fish: f('fish', 'Cá', 'con cá', 'xanh dương', '#4F9FCC'), melon: f('melon', 'Dưa hấu', 'miếng dưa hấu', 'đỏ', '#E9514A'), pho: f('pho', 'Phở', 'tô phở', 'cam', '#E8B872'),
  milk: f('milk', 'Sữa', 'hộp sữa', 'trắng', '#FFFFFF'), banhmi: f('banhmi', 'Bánh mì', 'ổ bánh mì', 'nâu', '#B87428'), kem: f('kem', 'Kem', 'cây kem', 'hồng', '#F59AB5'),
  ot: f('ot', 'Ớt cay', 'quả ớt', 'đỏ', '#D9301E'), chanh: f('chanh', 'Chanh chua', 'quả chanh', 'xanh lá', '#8CC63F'),
  chuoi: f('chuoi', 'Chuối', 'quả chuối', 'vàng', '#FFD02E', banana), carot: f('carot', 'Cà rốt', 'củ cà rốt', 'cam', '#F5832A', carrot), nho: f('nho', 'Nho', 'chùm nho', 'tím', '#8450C4', grapes),
};
const menu = (...ids: string[]) => ids.map((i) => FOOD[i]);
/** Bài đếm dùng khay thường; bài màu dùng khay mà mỗi món một màu khác hẳn nhau. */
export const COUNT_MENU = menu('fish', 'melon', 'pho', 'milk', 'banhmi', 'kem', 'ot', 'chanh');
export const COLOR_MENU = menu('fish', 'ot', 'chuoi', 'chanh', 'kem', 'carot', 'nho', 'milk');
/** Ớt, kem và chanh có phản ứng dài nên không dùng để đếm. */
const COUNTABLE = ['fish', 'melon', 'pho', 'milk', 'banhmi'];
export const NUMBERS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm'];

export type Order = { kind: 'count' | 'color'; food: Food; n: number; got: number; ask: string };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
/** Xen kẽ đếm và màu. Bé làm được nhiều thì số lớn dần, tối đa 5. */
export function nextOrder(learned: number, before?: Order): Order {
  if (learned % 2 === 0) {
    const max = Math.min(5, 2 + Math.floor(learned / 4));
    const food = FOOD[pick(COUNTABLE.filter((i) => i !== before?.food.id))], n = 1 + Math.floor(Math.random() * max);
    return { kind: 'count', food, n, got: 0, ask: `Cho mèo Kem ${NUMBERS[n]} ${food.say} nhé!` };
  }
  const food = pick(COLOR_MENU.filter((x) => x.id !== before?.food.id));
  return { kind: 'color', food, n: 1, got: 0, ask: `Mèo Kem muốn ăn món màu ${food.color}!` };
}
export const PRAISE = ['Giỏi quá!', 'Hoan hô bé!', 'Tuyệt vời!', 'Mèo Kem vui quá!'];
export const praise = () => pick(PRAISE);

export type Word = { word: string; vb: string; art: string };
const icon = (word: string, id: string): Word => ({ word, vb: '0 0 32 32', art: ICONS[id].replaceAll('currentColor', C.ink) });
const food = (id: string): Word => ({ word: FOOD[id].say, vb: '0 0 80 60', art: FOOD[id].art });
const wear = (word: string, id: string): Word => { const it = DRAWERS.flatMap((d) => d.items).find((i) => i.id === id)!; return { word, vb: it.vb, art: it.art }; };
export const DECKS: Word[][] = [
  [icon('con mèo', 'catv'), icon('con chuột', 'mouse'), icon('con gấu', 'bear'), { word: 'con vịt', vb: '0 -4 94 76', art: DUCK }, food('fish')],
  ['chuoi', 'carot', 'nho', 'melon', 'milk', 'banhmi', 'kem', 'chanh'].map(food),
  [wear('cái váy', 'skirt_xeply'), wear('đôi giày', 'shoes_bupbe'), wear('cái áo', 'top_tim'), wear('cái quần', 'pants_jean'), wear('vương miện', 'hat_crown'), wear('cái kính', 'glass_heart')],
  [icon('ngôi nhà', 'home'), icon('xà phòng', 'soap'), icon('cái khăn', 'towel'), icon('bàn chải', 'brush'), icon('cái đèn', 'lamp'), icon('quyển sách', 'book'), icon('ngôi sao', 'star'), icon('trái tim', 'heart')],
];
export const WORDS_PER_ROUND = 4;
export function deal(round: number): Word[] {
  const d = [...DECKS[round % DECKS.length]];
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d.slice(0, WORDS_PER_ROUND);
}
export const splash = (hex: string) => G('translate(40 32)', P('M0 -28C10 -30 12 -18 20 -20C30 -20 32 -8 26 -2C36 6 28 18 18 15C14 28 0 28 -4 18C-14 26 -28 18 -23 6C-36 0 -30 -14 -19 -13C-18 -24 -8 -26 0 -28Z', hex, C.ink, 2.5) + E(-8, -10, 5, 4, '#FFFFFF', 'opacity="0.7"'));
