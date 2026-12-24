/** Câu chữ của các trò học thêm: cảm xúc, một ngày, dọn đồ, tập vẽ, kể chuyện, lễ phép. Mọi câu ở đây đều được thu sẵn. */

export const FEEL = {
  vui: { name: 'vui', why: 'Mèo Kem được tặng quà!', ask: 'Bé đập tay với mèo Kem nhé!', end: 'Đập tay nào! Vui quá!' },
  buon: { name: 'buồn', why: 'Bóng bay của mèo Kem bay mất rồi!', ask: 'Bé ôm mèo Kem nhé!', end: 'Cảm ơn bé! Mèo Kem hết buồn rồi!' },
  gian: { name: 'tức giận', why: 'Lâu đài của mèo Kem bị đổ rồi!', ask: 'Bé cùng mèo Kem hít thở nhé!', end: 'Mèo Kem hết giận rồi!' },
  so: { name: 'sợ', why: 'Trời tối quá, mèo Kem không thấy gì!', ask: 'Bé bật đèn cho mèo Kem nhé!', end: 'Sáng rồi! Mèo Kem hết sợ rồi!' },
  doi: { name: 'đói', why: 'Bụng mèo Kem kêu to quá!', ask: 'Bé cho mèo Kem ăn nhé!', end: 'Ngon quá! Mèo Kem no rồi!' },
  ngu: { name: 'buồn ngủ', why: 'Mèo Kem ngáp dài!', ask: 'Bé đắp chăn cho mèo Kem nhé!', end: 'Ấm quá! Mèo Kem ngủ đây.' },
} as const;
export type Feeling = keyof typeof FEEL;
export const FEEL_ASK = 'Mèo Kem đang thấy thế nào?', BREATHE = ['Hít vào.', 'Thở ra.'];
export const isFeeling = (f: Feeling) => `Đúng rồi, mèo Kem đang ${FEEL[f].name}!`;
export const thisFace = (f: Feeling) => `Đây là mặt ${FEEL[f].name}.`;

/** Các việc trong ngày, đúng thứ tự. */
export const DAY = {
  wake: { name: 'Thức dậy', ask: 'Trời sáng rồi! Bé gọi mèo Kem dậy nhé!', end: 'Chào buổi sáng!' },
  teeth: { name: 'Đánh răng', ask: 'Đánh răng cho sạch nào!', end: 'Răng trắng tinh rồi!' },
  eat: { name: 'Ăn sáng', ask: 'Bé cho mèo Kem ăn sáng nhé!', end: 'Mèo Kem ăn no rồi!' },
  tidy: { name: 'Dọn đồ chơi', ask: 'Bé cất đồ chơi vào giỏ nhé!', end: 'Phòng gọn gàng rồi!' },
  bath: { name: 'Đi tắm', ask: 'Bé tắm cho mèo Kem nhé!', end: 'Mèo Kem thơm quá!' },
  sleep: { name: 'Đi ngủ', ask: 'Trời tối rồi! Bé tắt đèn cho mèo Kem ngủ nhé!', end: 'Chúc mèo Kem ngủ ngon!' },
} as const;
export type Task = keyof typeof DAY;
export const DAY_NEXT = 'Tiếp theo mình làm gì nhỉ?', DAY_LATER = 'Việc này để lát nữa nhé!', DAY_END = 'Hôm nay bé giỏi lắm!';

export const SORT = {
  color: { ask: 'Bé cất đồ chơi cùng màu nhé!', bins: { red: 'Đây là màu đỏ.', yellow: 'Đây là màu vàng.', blue: 'Đây là màu xanh dương.' } },
  shape: { ask: 'Bé cất đồ chơi cùng hình nhé!', bins: { circle: 'Đây là hình tròn.', square: 'Đây là hình vuông.', triangle: 'Đây là hình tam giác.' } },
  size: { ask: 'Cái nào to, cái nào nhỏ nhỉ?', bins: { big: 'Cái này to.', small: 'Cái này nhỏ.' } },
} as const;

export const TRACE_ASK = 'Bé tô theo nét đứt nhé!', PAINT_ASK = 'Bé tô màu cho mèo Kem nhé!', PRETTY = 'Đẹp quá bé ơi!';
export const SHAPES = { line: 'đường thẳng', wave: 'đường lượn sóng', zigzag: 'đường gấp khúc', circle: 'hình tròn', square: 'hình vuông', triangle: 'hình tam giác', heart: 'trái tim', star: 'ngôi sao' } as const;
export type Shape = keyof typeof SHAPES;
export const thisShape = (s: Shape) => `Bé vẽ được ${SHAPES[s]} rồi!`;

/** art: tên món quà lấy làm hình minh hoạ. */
export type Scene = { text: string; art: string[] };
export type Tale = { id: string; name: string; cover: string; start: Scene[]; ask: string; ways: { name: string; art: string; then: Scene[] }[]; join: Scene; speak: string; end: Scene };
export const TALES: Tale[] = [
  { id: 'ball', name: 'Quả bóng đi lạc', cover: 'ball',
    start: [{ text: 'Mèo Kem có một quả bóng thật đẹp.', art: ['ball'] }, { text: 'Ôi, bóng lăn đi mất rồi!', art: ['leaf-fluttering-in-wind', 'ball'] }],
    ask: 'Mình đi tìm bóng ở đâu nhỉ?',
    ways: [
      { name: 'Trong vườn hoa', art: 'sunflower', then: [{ text: 'Trong vườn hoa có một chú ếch xanh.', art: ['sunflower', 'frog', 'tulip'] }, { text: 'Ếch nhảy lên, bóng ở dưới lá sen kìa!', art: ['frog', 'lotus', 'ball'] }] },
      { name: 'Bên bờ sông', art: 'duck', then: [{ text: 'Bên bờ sông có một bạn vịt.', art: ['duck', 'canoe'] }, { text: 'Vịt đẩy quả bóng vào bờ cho mèo Kem.', art: ['duck', 'ball'] }] },
    ],
    join: { text: 'Mèo Kem tìm thấy bóng rồi!', art: ['ball', 'sparkles'] }, speak: 'Cảm ơn bạn nhé!', end: { text: 'Các bạn cùng chơi bóng, thật là vui.', art: ['frog', 'ball', 'duck'] } },
  { id: 'bunny', name: 'Bạn thỏ bị ngã', cover: 'rabbit',
    start: [{ text: 'Bạn thỏ chạy nhanh quá nên bị ngã.', art: ['rabbit', 'running-shoe'] }, { text: 'Thỏ đau chân, thỏ khóc hu hu.', art: ['rabbit'] }],
    ask: 'Mèo Kem nên làm gì nhỉ?',
    ways: [
      { name: 'Ôm bạn thỏ', art: 'red-heart', then: [{ text: 'Mèo Kem ôm bạn thỏ thật chặt.', art: ['rabbit', 'red-heart'] }, { text: 'Thỏ thấy ấm áp, hết khóc rồi.', art: ['rabbit', 'sun-with-face'] }] },
      { name: 'Tặng củ cà rốt', art: 'carrot', then: [{ text: 'Mèo Kem tặng bạn thỏ củ cà rốt.', art: ['rabbit', 'carrot'] }, { text: 'Thỏ ăn ngon quá, hết khóc rồi.', art: ['rabbit', 'carrot', 'red-heart'] }] },
    ],
    join: { text: 'Thỏ đứng dậy được rồi!', art: ['rabbit', 'sparkles'] }, speak: 'Bạn đừng khóc nhé!', end: { text: 'Hai bạn nắm tay nhau cùng đi chơi.', art: ['rabbit', 'rainbow'] } },
  { id: 'bear', name: 'Sinh nhật bạn gấu', cover: 'bear',
    start: [{ text: 'Hôm nay là sinh nhật bạn gấu.', art: ['bear', 'party-popper'] }, { text: 'Mèo Kem muốn làm bạn gấu bất ngờ.', art: ['wrapped-gift'] }],
    ask: 'Mình tặng bạn gấu cái gì nhỉ?',
    ways: [
      { name: 'Bánh sinh nhật', art: 'cake', then: [{ text: 'Mèo Kem làm một cái bánh thật to.', art: ['cake'] }, { text: 'Gấu thổi nến, phù!', art: ['bear', 'cake'] }] },
      { name: 'Bóng bay', art: 'balloon', then: [{ text: 'Mèo Kem thổi thật nhiều bóng bay.', art: ['balloon', 'balloon', 'balloon'] }, { text: 'Bóng bay đầy nhà, gấu thích lắm!', art: ['balloon', 'bear', 'balloon'] }] },
    ],
    join: { text: 'Bạn gấu cười thật tươi.', art: ['bear', 'red-heart'] }, speak: 'Chúc mừng sinh nhật!', end: { text: 'Cả nhà cùng hát và ăn bánh.', art: ['cake', 'musical-note', 'bear'] } },
];
export const SPEAK_WITH = 'Bé nói cùng mèo Kem nào!', TALE_PICK = 'Bé muốn nghe chuyện nào?', TALE_END = 'Hết chuyện rồi!';

/** Lễ phép: bé nói theo Kem. */
export const POLITE = { ong: 'con chào ông ạ', ba: 'con chào bà ạ', camon: 'con cảm ơn ạ', xinloi: 'con xin lỗi ạ', moi: 'con mời cả nhà ăn cơm ạ', ngu: 'chúc cả nhà ngủ ngon ạ' } as const;
export const HELLO_SANTA = 'Con chào ông già Noel ạ!', THANK_SANTA = 'Con cảm ơn ông ạ!';

export const DROWSY = 'Mèo Kem buồn ngủ rồi. Bé cũng nghỉ mắt một chút nhé!', SHUSH = 'Suỵt! Mèo Kem đang ngủ.', RESTED = 'Mèo Kem ngủ dậy rồi! Mình chơi tiếp nhé!';

const scenes = (t: Tale) => [...t.start, ...t.ways.flatMap((w) => w.then), t.join, t.end].map((s) => s.text);
export const LESSON_LINES: string[] = [
  FEEL_ASK, ...BREATHE, ...(Object.keys(FEEL) as Feeling[]).flatMap((f) => [isFeeling(f), thisFace(f), FEEL[f].why, FEEL[f].ask, FEEL[f].end]),
  DAY_NEXT, DAY_LATER, DAY_END, ...Object.values(DAY).flatMap((d) => [d.ask, d.end]),
  ...Object.values(SORT).flatMap((k) => [k.ask, ...Object.values(k.bins)]),
  TRACE_ASK, PAINT_ASK, PRETTY, ...(Object.keys(SHAPES) as Shape[]).map(thisShape),
  SPEAK_WITH, TALE_PICK, TALE_END, ...TALES.flatMap((t) => [t.name, t.ask, t.speak, ...t.ways.map((w) => w.name), ...scenes(t)]),
  ...Object.values(POLITE), HELLO_SANTA, THANK_SANTA, DROWSY, SHUSH, RESTED,
];
