/** Bài học cho bé: món ăn, màu sắc, từ vựng. Câu chữ nằm ở lines.ts. */
import { DUCK } from './art/bath';
import { C, E, G, P } from './art/draw';
import { DRAWERS, FOOD_ART, ICONS } from './art/generated';
import { MORE_ART } from './art/morePrizes';
import { Bag } from './bag';
import { POLITE } from './lessons';
import { COLOR_IDS, COUNTABLE, COUNT_IDS, FOOD_SAY, FOOD_WORDS, PRAISE, WORDS, askColor, askCount, type FoodId } from './lines';

export type Food = { id: string; name: string; say: string; art: string; color: string; hex: string };
const banana = P('M14 12C18 40 42 54 68 44C72 42 74 38 70 36C50 38 34 28 26 8C24 4 14 6 14 12Z', '#FFD02E') + P('M20 14C26 34 44 44 64 41', 'none', '#E3A800', 3) + P('M14 12L16 4H25L26 9Z', '#8A5A22') + E(70, 40, 4, 5, '#8A5A22');
const carrot = P('M22 22C32 12 46 20 74 48C76 52 72 54 68 52C36 50 14 40 22 22Z', '#F5832A') + P('M36 24L30 32M48 32L42 39M58 40L53 46', 'none', '#C85F12', 3) + P('M22 22C14 20 8 14 6 6M22 22C20 14 22 8 26 2M22 22C12 24 6 22 2 18', 'none', C.leaf, 6);
const grapes = ([[28, 22], [42, 20], [56, 22], [34, 34], [48, 34], [41, 46]] as const).map(([x, y]) => E(x, y, 9.5, 9.5, '#8450C4') + E(x - 3, y - 3, 2.6, 2.6, '#D9C2F5')).join('') + P('M42 12V3M42 8C50 0 60 2 64 6C58 14 48 14 42 8Z', C.leaf, '#7A5230', 2);

const f = (id: FoodId, name: string, hex: string, art = FOOD_ART[id]): Food => ({ id, name, say: FOOD_SAY[id][0], color: FOOD_SAY[id][1], hex, art });
export const FOOD: Record<FoodId, Food> = {
  fish: f('fish', 'Cá', '#4F9FCC'), melon: f('melon', 'Dưa hấu', '#E9514A'), pho: f('pho', 'Phở', '#E8B872'), milk: f('milk', 'Sữa', '#FFFFFF'), banhmi: f('banhmi', 'Bánh mì', '#B87428'), kem: f('kem', 'Kem', '#F59AB5'),
  ot: f('ot', 'Ớt cay', '#D9301E'), chanh: f('chanh', 'Chanh chua', '#8CC63F'), chuoi: f('chuoi', 'Chuối', '#FFD02E', banana), carot: f('carot', 'Cà rốt', '#F5832A', carrot), nho: f('nho', 'Nho', '#8450C4', grapes),
};
/** Bài đếm dùng khay thường; bài màu dùng khay mà mỗi món một màu khác hẳn nhau. */
export const COUNT_MENU = COUNT_IDS.map((i) => FOOD[i]);
export const COLOR_MENU = COLOR_IDS.map((i) => FOOD[i]);

export type Order = { kind: 'count' | 'color'; food: Food; n: number; got: number; ask: string };
// Các túi sống cùng app: ra vào bếp vẫn nhớ câu đã hỏi, mở lại game thì xáo từ đầu.
const counts = new Bag(COUNTABLE.flatMap((id) => [1, 2, 3, 4, 5].map((n) => ({ id, n }))));
const colors = new Bag(COLOR_IDS), praises = new Bag(PRAISE);
let asked = 0;
/** Xen kẽ đếm và màu. Mỗi lần mở game bắt đầu từ số nhỏ, càng chơi số càng lớn, tối đa 5. */
export function nextOrder(before?: Order): Order {
  const turn = asked++;
  if (turn % 2 === 0) {
    const max = Math.min(5, 2 + Math.floor(turn / 6));
    const { id, n } = counts.draw((o) => o.n <= max && o.id !== before?.food.id), food = FOOD[id];
    return { kind: 'count', food, n, got: 0, ask: askCount(n, food.say) };
  }
  const food = FOOD[colors.draw((id) => id !== before?.food.id)];
  return { kind: 'color', food, n: 1, got: 0, ask: askColor(food.color) };
}
export const praise = () => praises.draw();

export type Word = { word: string; vb: string; art: string };
const icon = (word: string, id: string): Word => ({ word, vb: '0 0 32 32', art: ICONS[id].replaceAll('currentColor', C.ink) });
const food = (id: FoodId): Word => ({ word: FOOD[id].say, vb: '0 0 80 60', art: FOOD[id].art });
const wear = (word: string, id: string): Word => { const it = DRAWERS.flatMap((d) => d.items).find((i) => i.id === id)!; return { word, vb: it.vb, art: it.art }; };
const more = (word: string, id: string): Word => ({ word, vb: '-1 -1 34 34', art: MORE_ART[id] });
const W = WORDS;
const DECKS: Bag<Word>[] = [
  [icon(W.cat, 'catv'), icon(W.mouse, 'mouse'), icon(W.bear, 'bear'), { word: W.duck, vb: '0 -4 94 76', art: DUCK }, food('fish')],
  FOOD_WORDS.map(food),
  [wear(W.skirt, 'skirt_xeply'), wear(W.shoes, 'shoes_bupbe'), wear(W.top, 'top_tim'), wear(W.pants, 'pants_jean'), wear(W.crown, 'hat_crown'), wear(W.glasses, 'glass_heart')],
  [icon(W.home, 'home'), icon(W.soap, 'soap'), icon(W.towel, 'towel'), icon(W.brush, 'brush'), icon(W.lamp, 'lamp'), icon(W.book, 'book'), icon(W.star, 'star'), icon(W.heart, 'heart')],
  [more(POLITE.ong, 'old-man'), more(POLITE.ba, 'old-woman'), more(POLITE.camon, 'wrapped-gift'), more(POLITE.xinloi, 'pleading-face'), more(POLITE.moi, 'cooked-rice'), more(POLITE.ngu, 'bed')],
].map((d) => new Bag(d));
const decks = new Bag(DECKS);
export const WORDS_PER_ROUND = 4;
export function deal(): Word[] {
  const deck = decks.draw(), hand: Word[] = [];
  while (hand.length < WORDS_PER_ROUND) hand.push(deck.draw((w) => !hand.includes(w)));
  return hand;
}
export const splash = (hex: string) => G('translate(40 32)', P('M0 -28C10 -30 12 -18 20 -20C30 -20 32 -8 26 -2C36 6 28 18 18 15C14 28 0 28 -4 18C-14 26 -28 18 -23 6C-36 0 -30 -14 -19 -13C-18 -24 -8 -26 0 -28Z', hex, C.ink, 2.5) + E(-8, -10, 5, 4, '#FFFFFF', 'opacity="0.7"'));
