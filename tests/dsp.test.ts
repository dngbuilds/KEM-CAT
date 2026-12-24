import assert from 'node:assert/strict';
import test from 'node:test';
import { RATE, SpeechDetector, VOICES, VoiceChanger, changeVoice, envelope, toRate, wav, type Voice } from '../src/audio/dsp.ts';

const tone = (hz: number, sec: number, amp = 0.2, rate = RATE) => Float32Array.from({ length: Math.round(sec * rate) }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / rate));
const hush = (sec: number, amp = 0.001) => Float32Array.from({ length: Math.round(sec * RATE) }, () => (Math.random() - 0.5) * 2 * amp);
const join = (...a: Float32Array[]) => { const o = new Float32Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const pitchOf = (x: Float32Array) => { const m = x.subarray(x.length >> 2, (x.length * 3) >> 2); let c = 0; for (let i = 1; i < m.length; i++) if (m[i - 1] < 0 && m[i] >= 0) c++; return (c * RATE) / m.length; };
const feed = (d: SpeechDetector, x: Float32Array, size = 2400) => { const got: Float32Array[] = []; for (let i = 0; i < x.length; i += size) { const r = d.push(x.slice(i, i + size)); if (r) got.push(r); } return got; };

for (const v of Object.keys(VOICES) as Voice[]) test(`giọng ${v}: đúng cao độ, đúng độ dài, không vỡ tiếng`, () => {
  const out = changeVoice(tone(220, 1.5), v);
  const { pitch, tempo } = VOICES[v];
  assert.ok(Math.abs(pitchOf(out) / (220 * pitch) - 1) < 0.04, `cao độ ${pitchOf(out)}`);
  assert.ok(Math.abs(out.length / RATE / (1.5 / tempo) - 1) < 0.08, `dài ${out.length / RATE}`);
  assert.ok(out.every((s) => Math.abs(s) <= 0.93 && Number.isFinite(s)));
});
test('bắt được câu nói, giữ đủ đầu câu, bỏ khoảng lặng cuối', () => {
  const got = feed(new SpeechDetector(), join(hush(1), tone(300, 1), hush(1.5)));
  assert.equal(got.length, 1);
  assert.ok(got[0].length / RATE > 1 && got[0].length / RATE < 1.6, String(got[0].length / RATE));
});
test('nghỉ ngắn giữa câu không bị cắt đôi; hai câu xa nhau thì tách', () => {
  assert.equal(feed(new SpeechDetector(), join(hush(1), tone(300, 0.5), hush(0.35), tone(300, 0.5), hush(1.2))).length, 1);
  assert.equal(feed(new SpeechDetector(), join(hush(1), tone(300, 0.5), hush(1.2), tone(300, 0.5), hush(1.2))).length, 2);
});
test('im lặng và tiếng gõ ngắn thì không nhại', () => {
  assert.equal(feed(new SpeechDetector(), hush(5)).length, 0);
  assert.equal(feed(new SpeechDetector(), join(hush(1), tone(300, 0.05, 0.5), hush(1.5))).length, 0);
});
test('mic nhỏ tiếng (iOS) vẫn nghe được', () => assert.equal(feed(new SpeechDetector(), join(hush(1, 0.0004), tone(300, 0.8, 0.015), hush(1.2, 0.0004))).length, 1));
test('bé nói liên tục thì dừng ở 9 giây', () => {
  const got = feed(new SpeechDetector(), join(hush(0.5), tone(300, 14), hush(1)));
  assert.ok(got.length >= 1 && got[0].length / RATE < 9.6);
});
test('tiếng ồn đều không làm mèo nhại mãi', () => {
  const got = feed(new SpeechDetector(), hush(40, 0.03));
  assert.ok(got.length <= 2, String(got.length));
});
test('đổi tần số lấy mẫu, WAV và độ mở miệng', () => {
  assert.ok(Math.abs(pitchOf(toRate(tone(440, 1, 0.2, 48000), 48000)) - 440) < 6);
  const w = wav(tone(440, 0.1));
  assert.equal(String.fromCharCode(...w.slice(0, 4)), 'RIFF');
  assert.equal(w.length, 44 + 2400 * 2);
  assert.ok(envelope(tone(440, 1)).every((v) => v >= 0 && v <= 1));
});
test('đổi giọng 9 giây đủ nhanh', () => { const t = Date.now(); changeVoice(tone(220, 9), 'mouse'); assert.ok(Date.now() - t < 1500, String(Date.now() - t)); });

test('bị ngắt giữa câu thì vẫn giữ phần đã nói, tiếng gõ ngắn thì bỏ', () => {
  const d = new SpeechDetector();
  assert.equal(feed(d, join(hush(1), tone(300, 0.8))).length, 0);
  const part = d.flush();
  assert.ok(part && part.length / RATE > 0.75 && part.length / RATE < 1.3);
  assert.equal(d.flush(), null);
  feed(d, join(hush(1), tone(300, 0.1)));
  assert.equal(d.flush(), null);
});

test('nhại nhanh: bé dứt lời khoảng nửa giây là có câu, đầu câu không dính khoảng lặng', () => {
  const x = join(hush(1), tone(300, 1), hush(1.5)), d = new SpeechDetector();
  let at = 0, got: Float32Array | null = null;
  for (; !got; at += 2400) got = d.push(x.slice(at, at + 2400));
  assert.ok(at / RATE - 2 <= 0.65, `chờ ${at / RATE - 2} giây`);
  assert.ok(got.length / RATE < 1.25, `dài ${got.length / RATE}`);
});
test('còn tiếng tivi nhỏ sau khi bé nói xong thì vẫn nhận ra là đã xong', () => {
  const got = feed(new SpeechDetector(), join(hush(1), tone(300, 1), hush(2.5, 0.012)));
  assert.ok(got.length >= 1 && got[0].length / RATE < 2, String(got.map((g) => g.length / RATE)));
});
test('đổi giọng từng mẩu cho kết quả như đổi cả câu', () => {
  const x = join(tone(220, 0.8), tone(330, 0.7)), c = new VoiceChanger('cat');
  for (let i = 0; i < x.length; i += 480) c.push(x.slice(i, i + 480));
  const a = c.finish(), b = changeVoice(x, 'cat');
  assert.ok(Math.abs(a.length - b.length) < 1500 && Math.abs(pitchOf(a) / pitchOf(b) - 1) < 0.03, `${a.length} ${b.length}`);
});
