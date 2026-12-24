import { play, type Playing } from './device';
import { RATE } from './dsp';
import { SOUNDS, catNote, type Sound } from './synth';
import { voice } from './voice';

/** Phát hiệu ứng. Nếu mèo đang nghe thì tạm ngừng nghe để không nhại lại chính nó. */
export function sfx(name: Sound, loop = false): Promise<Playing | null> {
  return voice.whileMuted(() => play(SOUNDS[name], RATE, { key: name, loop })).catch(() => null);
}
export const singNote = (i: number) => voice.whileMuted(() => play(() => catNote(i), RATE, { key: `note${i}` })).catch(() => null);
