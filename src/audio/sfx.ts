import { play, playClip, type Playing } from './device';
import { RATE } from './dsp';
import { BAKED } from './sounds';
import { SOUNDS, type Sound } from './synth';
import { voice } from './voice';

const start = (name: string, loop: boolean) => {
  const b = BAKED[name];
  return b ? playClip(`sfx-${name}`, b[1], b[0], loop) : play(SOUNDS[name as Sound], RATE, { key: name, loop });
};
/** Phát hiệu ứng. Nếu mèo đang nghe thì tạm ngừng nghe để không nhại lại chính nó. */
export function sfx(name: Sound, loop = false): Promise<Playing | null> {
  return voice.whileMuted(() => start(name, loop)).catch(() => null);
}
export const singNote = (i: number) => voice.whileMuted(() => start(`note${i}`, false)).catch(() => null);
