import type { Playing } from './device';

let ctx: AudioContext | null = null;
let media: MediaStream | null = null;
let node: ScriptProcessorNode | null = null;
let onData: ((x: Float32Array, rate: number) => void) | null = null;
const kept = new Map<string, AudioBuffer>();

function audio() {
  ctx ??= new AudioContext();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
if (typeof window !== 'undefined') {
  // Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên.
  const wake = () => audio();
  window.addEventListener('pointerdown', wake, { passive: true });
  window.addEventListener('touchend', wake, { passive: true });
}

export async function hasMic() { return !!media; }
export async function requestMic() {
  if (media) return true;
  audio();
  try {
    media = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    return true;
  } catch { return false; }
}

export async function startMic(cb: (x: Float32Array, rate: number) => void) {
  onData = cb;
  if (!media) throw new Error('Chưa có quyền micro');
  if (node) return;
  const c = audio();
  node = c.createScriptProcessor(2048, 1, 1);
  node.onaudioprocess = (e) => onData?.(e.inputBuffer.getChannelData(0).slice(), c.sampleRate);
  c.createMediaStreamSource(media).connect(node);
  node.connect(c.destination); // Cần nối thì mới chạy; đầu ra im lặng.
}
export async function openSpeaker() {}
export function stopMic() { onData = null; }

export async function play(src: Float32Array | (() => Float32Array), rate: number, o: { key?: string; loop?: boolean } = {}): Promise<Playing> {
  const c = audio();
  let b = o.key ? kept.get(o.key) : undefined;
  if (!b) {
    const x = typeof src === 'function' ? src() : src;
    b = c.createBuffer(1, x.length, rate);
    b.getChannelData(0).set(x);
    if (o.key) kept.set(o.key, b);
  }
  return start(c, b, o.loop);
}
const clips = new Map<string, Promise<AudioBuffer>>();
function clip(name: string, base64: string) {
  let b = clips.get(name);
  if (!b) clips.set(name, b = audio().decodeAudioData(Uint8Array.from(atob(base64), (ch) => ch.charCodeAt(0)).buffer));
  return b;
}
export function loadClip(name: string, base64: string) { clip(name, base64).catch(() => {}); }
export async function playClip(name: string, base64: string, _seconds: number, loop = false): Promise<Playing> {
  return start(audio(), await clip(name, base64), loop);
}
function start(c: AudioContext, b: AudioBuffer, loop = false): Playing {
  const s = c.createBufferSource();
  s.buffer = b; s.loop = loop;
  s.connect(c.destination);
  const done = new Promise<void>((res) => {
    const guard = loop ? undefined : setTimeout(res, b.duration * 1000 + 800);
    s.onended = () => { clearTimeout(guard); res(); };
  });
  s.start();
  return { done, stop: () => { try { s.stop(); } catch {} } };
}
