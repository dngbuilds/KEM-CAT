import * as Speech from 'expo-speech';
import { EN } from '../english';
import { clipKey, parts } from '../lines';
import { CLIPS } from './clips';
import { loadClip, openSpeaker, playClip, type Playing } from './device';
import { voice } from './voice';

let last: Playing | null = null;

/** Phát lần lượt các bản thu, câu này xong mới tới câu sau. */
async function clips(keys: string[]): Promise<Playing> {
  const load = (k: string) => playClip(k, CLIPS[k][1], CLIPS[k][0]);
  for (const k of keys.slice(1)) loadClip(k, CLIPS[k][1]);
  let now = await load(keys[0]), stopped = false;
  const done = (async () => {
    await now.done;
    for (const k of keys.slice(1)) {
      if (stopped) return;
      now = await load(k);
      if (stopped) now.stop();
      await now.done;
    }
  })().catch(() => {});
  return { done, stop: () => { stopped = true; now.stop(); } };
}
/** Câu chưa có bản thu thì nhờ giọng có sẵn trong máy. */
async function machine(text: string): Promise<Playing> {
  await openSpeaker();
  let end = () => {};
  const done = new Promise<void>((res) => {
    // Máy không có giọng đọc thì onDone không bao giờ đến, nên luôn có hạn chờ.
    const guard = setTimeout(res, 1800 + text.length * 130);
    end = () => { clearTimeout(guard); res(); };
  });
  const en = text.startsWith(EN);
  Speech.speak(en ? text.slice(EN.length) : text, { language: en ? 'en-US' : 'vi-VN', rate: 0.85, pitch: 1.1, onDone: () => end(), onStopped: () => end(), onError: () => end() });
  return { done, stop: () => { void Speech.stop(); end(); } };
}

const keysOf = (text: string) => parts(text, (k) => k in CLIPS).map(clipKey);
/** Nạp trước câu sắp nói để lúc nói không phải chờ. */
export function ready(...texts: string[]) {
  for (const k of texts.flatMap(keysOf)) if (k in CLIPS) loadClip(k, CLIPS[k][1]);
}

/** Kem nói một đoạn. Mic tạm ngừng để Kem không nhại lại chính nó. Câu mới thay câu đang nói. */
export function say(text: string): Promise<void> {
  hush();
  voice.cut();
  const mine = ++turn;
  let p: Playing | null = null;
  return voice.whileMuted(async () => {
    voice.cut(); // Bỏ câu bé đang nói dở, để Kem không nói chen vào.
    const keys = keysOf(text);
    p = keys.every((k) => k in CLIPS) ? await clips(keys).catch(() => machine(text)) : await machine(text);
    if (mine === turn) last = p; else p.stop(); // Đã có câu khác, hoặc đã rời phòng, trong lúc chờ loa.
    return p;
  }).then((q) => q.done).catch(() => {}).then(() => { if (last === p) last = null; });
}
let turn = 0;
export const hush = () => { turn++; last?.stop(); last = null; };
