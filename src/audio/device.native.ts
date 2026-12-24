import { AudioModule, createAudioPlayer, getRecordingPermissionsAsync, requestRecordingPermissionsAsync, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer, AudioStream } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import type { Playing } from './device';
import { RATE, wav } from './dsp';

let stream: AudioStream | null = null;
let onData: ((x: Float32Array, rate: number) => void) | null = null;
let speakerReady = false;
let serial = 0;
const kept = new Map<string, AudioPlayer>();

export async function hasMic() { return (await getRecordingPermissionsAsync()).granted; }
export async function requestMic() { return (await requestRecordingPermissionsAsync()).granted; }

export async function startMic(cb: (x: Float32Array, rate: number) => void) {
  onData = cb;
  if (!stream) {
    stream = new AudioModule.AudioStream({ sampleRate: RATE, channels: 1, encoding: 'float32' });
    stream.addListener('audioStreamBuffer', (b) => onData?.(new Float32Array(b.data), b.sampleRate));
  }
  speakerReady = false; // Mở mic làm iOS chuyển sang chế độ chỉ thu.
  await stream.start();
}

export function stopMic() {
  onData = null;
  if (stream?.isStreaming) stream.stop();
}

/** Trả loa ngoài về mức âm lượng bình thường sau khi thu. */
export async function openSpeaker() {
  if (speakerReady) return;
  await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'mixWithOthers' });
  speakerReady = true;
}

function ended(p: AudioPlayer, seconds: number, clean?: () => void): Playing {
  let finish = () => {};
  const done = new Promise<void>((res) => {
    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      clearTimeout(guard); sub.remove(); clean?.(); res();
    };
    const sub = p.addListener('playbackStatusUpdate', (s) => { if (s.didJustFinish) end(); });
    const guard = setTimeout(end, seconds * 1000 + 1500); // Phòng khi iOS không báo kết thúc.
    finish = end;
  });
  return { done, stop: () => { try { p.pause(); } catch {} finish(); } };
}

export async function play(src: Float32Array | (() => Float32Array), rate: number, o: { key?: string; loop?: boolean } = {}): Promise<Playing> {
  await openSpeaker();
  const old = o.key ? kept.get(o.key) : undefined;
  if (old) {
    await old.seekTo(0);
    old.play();
    return ended(old, o.loop ? 1e6 : old.duration || 2);
  }
  const x = typeof src === 'function' ? src() : src;
  const file = new File(Paths.cache, `muop-${o.key ?? `voice-${serial++}`}.wav`);
  file.writeSync(wav(x, rate));
  const p = createAudioPlayer({ uri: file.uri });
  p.loop = !!o.loop;
  p.play();
  if (o.key) {
    kept.set(o.key, p);
    return ended(p, o.loop ? 1e6 : x.length / rate);
  }
  // Giọng bé: xóa ngay sau khi phát xong.
  return ended(p, x.length / rate, () => { p.remove(); try { file.delete(); } catch {} });
}
