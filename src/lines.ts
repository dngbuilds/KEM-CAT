/**
 * Mọi câu mèo Kem nói. Mỗi câu ở ALL_LINES có một bản thu sẵn trong audio/clips.ts.
 * Sửa hay thêm câu thì chạy lại tools/voice/make-clips.py; câu chưa thu sẽ được đọc bằng giọng của máy.
 */
import { ENGLISH_LINES } from './english.ts';
import { LESSON_LINES } from './lessons.ts';
import { PRIZE_NAMES } from './prizeNames.ts';

export const NUMBERS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm'];
export const FOOD_SAY = {
  fish: ['con cá', 'xanh dương'], melon: ['miếng dưa hấu', 'đỏ'], pho: ['tô phở', 'cam'], milk: ['hộp sữa', 'trắng'], banhmi: ['ổ bánh mì', 'nâu'], kem: ['cây kem', 'hồng'],
  ot: ['quả ớt', 'đỏ'], chanh: ['quả chanh', 'xanh lá'], chuoi: ['quả chuối', 'vàng'], carot: ['củ cà rốt', 'cam'], nho: ['quả nho', 'tím'],
} as const;
export type FoodId = keyof typeof FOOD_SAY;
export const COUNT_IDS: FoodId[] = ['fish', 'melon', 'pho', 'milk', 'banhmi', 'kem', 'ot', 'chanh'];
export const COLOR_IDS: FoodId[] = ['fish', 'ot', 'chuoi', 'chanh', 'kem', 'carot', 'nho', 'milk'];
/** Ớt, kem và chanh có phản ứng dài nên không dùng để đếm. */
export const COUNTABLE: FoodId[] = ['fish', 'melon', 'pho', 'milk', 'banhmi'];
export const PRAISE = ['Giỏi quá!', 'Hay quá bé ơi!', 'Tuyệt vời!', 'Mèo Kem vui quá!'];
export const WORDS = {
  cat: 'con mèo', mouse: 'con chuột', bear: 'con gấu', duck: 'con vịt',
  skirt: 'cái váy', shoes: 'đôi giày', top: 'cái áo', pants: 'cái quần', crown: 'vương miện', glasses: 'cái kính',
  home: 'ngôi nhà', soap: 'xà phòng', towel: 'cái khăn', brush: 'bàn chải', lamp: 'cái đèn', book: 'quyển sách', star: 'ngôi sao', heart: 'trái tim',
} as const;
export const FOOD_WORDS: FoodId[] = ['chuoi', 'carot', 'nho', 'melon', 'milk', 'banhmi', 'kem', 'chanh'];

export const askCount = (n: number, food: string) => `Cho mèo Kem ${NUMBERS[n]} ${food} nhé!`;
export const askColor = (color: string) => `Mèo Kem muốn ăn món màu ${color}!`;
export const enough = (n: number, food: string) => `Đủ ${NUMBERS[n]} ${food} rồi!`;
export const rightColor = (color: string) => `Đúng rồi, màu ${color}!`;
export const thisIs = (food: string, color?: string) => `Đây là ${food}${color ? ` màu ${color}` : ''}.`;
export const LESSON_START = 'Bé nói theo mèo Kem nhé!', LESSON_END = 'Bé học xong rồi.';
export const STORY = [
  'Ngày xưa, có một cô mèo hồng tên là Kem.',
  'Mèo Kem rất thích ngắm sao trước khi đi ngủ.',
  'Một tối, có một ngôi sao nhỏ bị lạc, rơi xuống bên cửa sổ.',
  'Mèo Kem ôm ngôi sao vào lòng, và thì thầm: Đừng sợ nhé, tớ sẽ đưa bạn về.',
  'Mèo Kem thổi một hơi thật nhẹ. Phù! Ngôi sao bay lên, bay lên, về lại với mẹ mặt trăng.',
  'Từ đó, tối nào ngôi sao nhỏ cũng nháy mắt chào mèo Kem.',
  'Chúc bé ngủ ngon.',
];

/** Ông già Noel nói bằng giọng riêng. */
export const SANTA_SAYS = { hello: 'Hô hô hô! Ông già Noel đến rồi!', tap: 'Bé chạm vào hộp quà nhé!', again: 'Ông còn nhiều quà lắm!', rare: 'Hô hô hô! Quà đặc biệt đây!', full: 'Bé giỏi quá! Bé đã mở đủ năm trăm món quà rồi!' };
export const gotPrize = (id: string) => `Bé được ${PRIZE_NAMES[id]}!`;

const name = (id: FoodId) => FOOD_SAY[id][0], color = (id: FoodId) => FOOD_SAY[id][1];
/** Tên bản thu: chữ thường, bỏ dấu câu ở cuối. */
export const clipKey = (text: string) => text.normalize('NFC').trim().toLowerCase().replace(/[.!?]+$/, '');
const sentences = (text: string) => text.split(/(?<=[.!?])\s+/).filter(Boolean);
/** Cả đoạn có bản thu thì dùng luôn, không thì tách từng câu. */
export const parts = (text: string, has: (key: string) => boolean) => (has(clipKey(text)) ? [text] : sentences(text));
export const ALL_LINES = [...new Set([
  ...NUMBERS.slice(1),
  ...COUNTABLE.flatMap((f) => [1, 2, 3, 4, 5].flatMap((n) => [askCount(n, name(f)), enough(n, name(f))])),
  ...COLOR_IDS.flatMap((f) => [askColor(color(f)), rightColor(color(f)), thisIs(name(f), color(f))]),
  ...COUNT_IDS.map((f) => thisIs(name(f))),
  ...FOOD_WORDS.map(name), name('fish'), ...Object.values(WORDS),
  ...PRAISE, LESSON_START, LESSON_END, ...STORY,
  ...LESSON_LINES,
  ...Object.values(SANTA_SAYS), ...Object.keys(PRIZE_NAMES).map(gotPrize), ...ENGLISH_LINES,
])];
