import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PRIZE_IDS, PRIZE_NAMES, RARE } from '../src/prizeNames.ts';

const read = (f: string) => readFileSync(new URL(`../src/art/${f}`, import.meta.url), 'utf8');
test('đủ 100 món quà, không trùng tên, món nào cũng có hình', () => {
  assert.equal(PRIZE_IDS.length, 100);
  assert.equal(new Set(Object.values(PRIZE_NAMES)).size, 100);
  const own = read('prizes.ts'), gear = read('generated.ts');
  for (const id of PRIZE_IDS) assert.ok(id.startsWith('food_') || (id.includes('_') ? gear.includes(`"id":"${id}"`) || gear.includes(`"id": "${id}"`) : new RegExp(`^  ${id}: `, 'm').test(own)), id);
  for (const id of RARE) assert.ok(id in PRIZE_NAMES, id);
});
