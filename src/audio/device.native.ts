import { AudioModule, createAudioPlayer, getRecordingPermissionsAsync, requestRecordingPermissionsAsync, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer, AudioStream } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import type { Playing } from './device';
import { RATE, wav } from './dsp';

let stream: AudioStream | null = null;
let onData: ((x: Float32Array, rate: number) => void) | null = null;
let speakerReady = false;
let serial = 0;
let spoken: AudioPlayer | null = null;
const kept = new Map<string, AudioPlayer>();

export async function hasMic() { return (await getRecordingPermissionsAsync()).granted; }
export async function requestMic() { return (await requestRecordingPermissionsAsync()).granted; }

/**
 * Mở mic, tắt mic và đổi chế độ loa phải lần lượt từng việc. Nếu mic mở xong sau khi loa đã mở,
 * iOS chuyển cả máy sang chế độ chỉ thu và câu đang đọc bị mất tiếng.
 */
let line: Promise<unknown> = Promise.resolve();
function inLine<T>(f: () => Promise<T>): Promise<T> {
  const r = line.then(f);
  line = r.catch(() => {});
  return r;
}
let micWanted = false;

export function startMic(cb: (x: Float32Array, rate: number) => void) {
  onData = cb;
  micWanted = true;
  return inLine(async () => {
    if (!micWanted) return;
    if (!stream) {
      stream = new AudioModule.AudioStream({ sampleRate: RATE, channels: 1, encoding: 'float32' });
      stream.addListener('audioStreamBuffer', (b) => onData?.(new Float32Array(b.data), b.sampleRate));
    }
    speakerReady = false; // Mở mic làm iOS chuyển sang chế độ chỉ thu.
    await stream.start();
    if (!micWanted) closeMic(); // Đã có tiếng cần phát trong lúc mic đang mở.
  });
}
function closeMic() { if (stream?.isStreaming) stream.stop(); }
export function stopMic() {
  onData = null;
  micWanted = false;
  closeMic();
}

/**
 * Trả loa ngoài về mức âm lượng bình thường sau khi thu.
 * Dùng doNotMix vì chỉ khi đó expo-audio mới đặt lại mode .default; các chế độ khác giữ nguyên
 * mode .measurement của mic, nghe nhỏ và đục.
 */
export function openSpeaker() {
  return inLine(async () => {
    if (speakerReady) return;
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'doNotMix' });
    speakerReady = true;
  });
}
/** Giữ phiên âm thanh luôn mở. Mặc định expo-audio đóng phiên 0,1 giây sau khi tắt mic, làm câu vừa đọc bị đứt. */
const player = (uri: string) => createAudioPlayer({ uri }, { keepAudioSessionActive: true });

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
    const guard = setTimeout(end, seconds * 1000 + 500); // Phòng khi iOS không báo kết thúc.
    finish = end;
  });
  return { done, stop: () => { try { p.pause(); } catch {} finish(); } };
}

export async function play(src: Float32Array | (() => Float32Array), rate: number, o: { key?: string; loop?: boolean } = {}): Promise<Playing> {
  const speaker = openSpeaker();
  speaker.catch(() => {});
  const old = o.key ? kept.get(o.key) : undefined;
  if (old) {
    await speaker;
    await old.seekTo(0);
    old.play();
    return ended(old, o.loop ? 1e6 : old.duration || 2);
  }
  const x = typeof src === 'function' ? src() : src;
  const file = new File(Paths.cache, `muop-${o.key ?? `voice-${serial++}`}.wav`);
  file.writeSync(wav(x, rate));
  const p = player(file.uri);
  p.loop = !!o.loop;
  // Trình phát nạp sẵn trong lúc chờ loa mở. Lỗi thì bỏ cả tiếng lẫn file.
  try { await speaker; } catch (e) { p.remove(); try { file.delete(); } catch {} throw e; }
  p.play();
  if (o.key) {
    kept.set(o.key, p);
    return ended(p, o.loop ? 1e6 : x.length / rate);
  }
  // Giọng bé: xóa file ngay sau khi phát xong. Trình phát giữ tới câu sau, vì bỏ trình phát cuối cùng
  // thì iOS đóng phiên âm thanh và lần mở mic kế tiếp chậm hẳn.
  spoken?.remove(); spoken = p;
  return ended(p, x.length / rate, () => { try { file.delete(); } catch {} });
}

/** Bản thu đã nạp, cái mới dùng nằm cuối. Chỉ giữ một ít vì mỗi cái là một trình phát của iOS. */
const clips = new Map<string, AudioPlayer>(), files = new Map<string, string>();
const busy = new Set<AudioPlayer>();
const KEEP = 14;
function clip(name: string, base64: string): AudioPlayer {
  let p = clips.get(name);
  if (p) clips.delete(name);
  else {
    let uri = files.get(name);
    if (!uri) {
      const file = new File(Paths.cache, `kem-clip-${serial++}.m4a`);
      file.writeSync(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
      files.set(name, uri = file.uri);
    }
    p = player(uri);
  }
  clips.set(name, p);
  for (const [k, old] of clips) {
    if (clips.size <= KEEP) break;
    if (old === p || busy.has(old)) continue;
    clips.delete(k); old.remove();
  }
  return p;
}
export function loadClip(name: string, base64: string) { try { clip(name, base64); } catch {} }
export async function playClip(name: string, base64: string, seconds: number, loop = false): Promise<Playing> {
  const p = clip(name, base64);
  busy.add(p);
  try {
    await openSpeaker();
    if (p.currentTime > 0) await p.seekTo(0);
    p.loop = loop;
    p.play();
  } catch (e) { busy.delete(p); throw e; }
  return ended(p, loop ? 1e6 : seconds, () => busy.delete(p));
}
