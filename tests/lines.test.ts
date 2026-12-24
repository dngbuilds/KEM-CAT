import assert from 'node:assert/strict';
import test from 'node:test';
import { CLIPS } from '../src/audio/clips.ts';
import { Bag } from '../src/bag.ts';
import { ALL_LINES, LESSON_START, PRAISE, WORDS, askCount, clipKey, enough, parts } from '../src/lines.ts';

test('câu nào cũng có bản thu, là m4a, dài hợp lý', () => {
  for (const l of ALL_LINES) {
    const c = CLIPS[clipKey(l)];
    assert.ok(c, `chưa thu: ${l}`);
    assert.equal(Buffer.from(c[1], 'base64').subarray(4, 8).toString(), 'ftyp', l);
    assert.ok(c[0] > 0.4 && c[0] < 1.5 + l.length * 0.16, `${l}: ${c[0]} giây`);
  }
});
test('đoạn ghép từ nhiều câu đều phát được bằng bản thu', () => {
  const has = (k: string) => k in CLIPS;
  for (const t of [`năm! ${enough(5, 'con cá')} ${PRAISE[0]}`, `${LESSON_START} ${WORDS.duck}.`, `Đây là quả ớt. ${askCount(2, 'tô phở')}`])
    for (const p of parts(t, has)) assert.ok(has(clipKey(p)), p);
});
test('túi bốc thăm: ra đủ mọi món rồi mới lặp, không ra hai lần liền', () => {
  const all = [1, 2, 3, 4, 5, 6], bag = new Bag(all);
  let last = 0;
  for (let round = 0; round < 50; round++) {
    const got = all.map(() => { const x = bag.draw((n) => n !== 3); assert.notEqual(x, last); last = x; return x; });
    assert.deepEqual([...got].sort(), all);
  }
});
