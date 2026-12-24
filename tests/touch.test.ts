import assert from 'node:assert/strict';
import test from 'node:test';
import { Combo, KO_AT, spotAt } from '../src/touch.ts';

test('mỗi chỗ trên người Mướp ra đúng bộ phận', () => {
  const want: [number, number, string][] = [
    [100, 118, 'face-1'], [205, 160, 'face1'], [150, 195, 'face1'], [150, 60, 'top1'], [150, 156, 'nose1'],
    [62, 30, 'ear-1'], [240, 30, 'ear1'], [150, 290, 'belly1'], [80, 270, 'hand-1'], [222, 270, 'hand1'],
    [112, 364, 'foot-1'], [190, 364, 'foot1'], [272, 290, 'tail1'],
  ];
  for (const [x, y, id] of want) { const s = spotAt(x, y); assert.equal(s && s.part + s.side, id, `${x},${y}`); }
  assert.equal(spotAt(10, 380), null);
  assert.equal(spotAt(290, 20), null);
});
test('chạm mặt liên tiếp mới ngã, chạm thưa thì không', () => {
  const quick = new Combo(), slow = new Combo();
  const hits = Array.from({ length: KO_AT + 1 }, (_, i) => quick.add(1e6 + i * 300));
  assert.deepEqual(hits, [...Array(KO_AT - 1).fill(false), true, false]);
  assert.ok(!Array.from({ length: 12 }, (_, i) => slow.add(1e6 + i * 2000)).some(Boolean));
});
