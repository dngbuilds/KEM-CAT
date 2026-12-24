import * as Speech from 'expo-speech';
import { openSpeaker, type Playing } from './device';
import { voice } from './voice';

let last: Playing | null = null;
/** Đọc tiếng Việt bằng giọng có sẵn trong máy. Mic tạm ngừng để Mướp không nhại lại chính nó. */
export function say(text: string): Promise<void> {
  last?.stop();
  let mine: Playing | null = null;
  return voice.whileMuted(async () => {
    await openSpeaker();
    let end = () => {};
    const done = new Promise<void>((res) => {
      // Máy không có giọng đọc thì onDone không bao giờ đến, nên luôn có hạn chờ.
      const guard = setTimeout(res, 1800 + text.length * 130);
      end = () => { clearTimeout(guard); res(); };
    });
    mine = last = { done, stop: () => { void Speech.stop(); end(); } };
    Speech.speak(text, { language: 'vi-VN', rate: 0.85, pitch: 1.3, onDone: () => end(), onStopped: () => end(), onError: () => end() });
    return mine;
  }).then((p) => p.done).catch(() => {}).then(() => { if (last === mine) last = null; });
}
export const hush = () => { last?.stop(); last = null; };
