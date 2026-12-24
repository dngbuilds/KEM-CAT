// Tạo sẵn các hiệu ứng trong src/audio/synth.ts thành src/audio/sounds.ts, để máy không phải tính lúc bé đang chơi.
// Chạy: node tools/voice/make-sfx.mjs (cần ffmpeg). Thêm hay sửa hiệu ứng thì chạy lại.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RATE } from '../../src/audio/dsp.ts';
import { LIVE, SOUNDS, catNote, SCALE } from '../../src/audio/synth.ts';

const dir = mkdtempSync(join(tmpdir(), 'kem-sfx-')), all = { ...SOUNDS };
SCALE.forEach((_, i) => { all[`note${i}`] = () => catNote(i); });
const rows = Object.entries(all).filter(([k]) => !LIVE.includes(k)).map(([k, make]) => {
  const x = make(), out = join(dir, `${k}.m4a`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', out], { input: Buffer.from(x.buffer) });
  return `  ${k}: [${(x.length / RATE).toFixed(2)}, '${readFileSync(out).toString('base64')}'],`;
});
writeFileSync(new URL('../../src/audio/sounds.ts', import.meta.url), `/** Tạo bởi tools/voice/make-sfx.mjs, đừng sửa tay. [số giây, m4a base64] */\nexport const BAKED: Record<string, [number, string]> = {\n${rows.join('\n')}\n};\n`);
console.log(rows.length, 'hiệu ứng');
