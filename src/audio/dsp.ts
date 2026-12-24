/** Xử lý âm thanh thuần TypeScript, dùng chung cho iOS và web. */

export type Voice = 'mouse' | 'cat' | 'bear';
/** pitch: cao độ, tempo: tốc độ nói. */
export const VOICES: Record<Voice, { name: string; pitch: number; tempo: number }> = {
  mouse: { name: 'Giọng chuột', pitch: 1.9, tempo: 1.15 },
  cat: { name: 'Giọng mèo', pitch: 1.45, tempo: 1.08 },
  bear: { name: 'Giọng gấu', pitch: 0.68, tempo: 0.92 },
};

export const RATE = 24000;

/** Đưa về 24 kHz mono để xử lý nhẹ hơn. */
export function toRate(x: Float32Array, from: number, to = RATE): Float32Array {
  if (from === to) return x;
  const k = from / to;
  const n = Math.floor(x.length / k);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = i * k;
    if (k > 1) {
      const s = Math.floor(a), e = Math.min(x.length, Math.max(s + 1, Math.floor(a + k)));
      let v = 0;
      for (let j = s; j < e; j++) v += x[j];
      out[i] = v / (e - s);
    } else {
      const s = Math.floor(a), f = a - s;
      out[i] = x[s] * (1 - f) + (x[s + 1] ?? x[s]) * f;
    }
  }
  return out;
}

/** Kéo dài hoặc rút ngắn mà giữ cao độ (WSOLA). factor > 1 là dài hơn. */
export function stretch(x: Float32Array, factor: number, rate = RATE): Float32Array {
  const win = Math.round(rate * 0.04);
  const hop = win >> 1;
  const seek = Math.round(rate * 0.012);
  if (x.length < win * 2 + seek || Math.abs(factor - 1) < 0.01) return x;
  const frames = Math.floor(((x.length - win) * factor) / hop);
  const out = new Float32Array(frames * hop + win);
  const w = new Float32Array(win);
  for (let i = 0; i < win; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / win);
  let natural = 0;
  for (let f = 0; f < frames; f++) {
    const ideal = Math.round((f * hop) / factor);
    let best = Math.min(ideal, x.length - win);
    if (f > 0 && natural + hop < x.length) {
      let score = -Infinity;
      const lo = Math.max(0, ideal - seek), hi = Math.min(x.length - win, ideal + seek);
      for (let c = lo; c <= hi; c += 3) {
        let dot = 0, en = 1e-6;
        for (let j = 0; j < hop && natural + j < x.length; j += 5) {
          const v = x[c + j];
          dot += v * x[natural + j];
          en += v * v;
        }
        const s = dot / Math.sqrt(en);
        if (s > score) { score = s; best = c; }
      }
    }
    if (best < 0) break;
    const o = f * hop;
    for (let i = 0; i < win; i++) out[o + i] += x[best + i] * w[i];
    natural = best + hop;
  }
  return out;
}

/** Đổi giọng: kéo dài theo pitch rồi đọc nhanh lên, nên lời nói vẫn dễ nghe. */
export function changeVoice(x: Float32Array, voice: Voice, rate = RATE): Float32Array {
  const { pitch, tempo } = VOICES[voice];
  const s = stretch(x, pitch / tempo, rate);
  const n = Math.floor(s.length / pitch);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = i * pitch, k = Math.floor(a), f = a - k;
    out[i] = s[k] * (1 - f) + (s[k + 1] ?? 0) * f;
  }
  return normalize(out, rate);
}

/** Tăng âm lượng vừa phải (mic iOS thu khá nhỏ) và làm mềm hai đầu. */
export function normalize(x: Float32Array, rate = RATE, peak = 0.92, maxGain = 30): Float32Array {
  let m = 0;
  for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
  const g = m > 0 ? Math.min(peak / m, maxGain) : 1;
  const fade = Math.min(Math.round(rate * 0.012), x.length >> 1);
  for (let i = 0; i < x.length; i++) {
    const e = Math.min(1, i / fade, (x.length - 1 - i) / fade);
    x[i] *= g * e;
  }
  return x;
}

export const FRAME_MS = 40;
/** Độ to theo từng khung 40 ms, từ 0 tới 1, để mở miệng theo tiếng. */
export function envelope(x: Float32Array, rate = RATE): number[] {
  const n = Math.round((rate * FRAME_MS) / 1000);
  const out: number[] = [];
  let top = 1e-4;
  for (let i = 0; i < x.length; i += n) {
    const v = rms(x.subarray(i, i + n));
    out.push(v);
    top = Math.max(top, v);
  }
  return out.map((v) => Math.min(1, v / (top * 0.75)));
}

export function rms(x: Float32Array): number {
  let s = 0;
  for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, x.length));
}

/** WAV 16 bit mono. */
export function wav(x: Float32Array, rate = RATE): Uint8Array {
  const b = new ArrayBuffer(44 + x.length * 2);
  const v = new DataView(b);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return new Uint8Array(b);
}

/** Ghép các đoạn nhỏ, lấy đúng n mẫu đầu. */
function join(parts: Float32Array[], n: number): Float32Array {
  const out = new Float32Array(n);
  let o = 0;
  for (const p of parts) {
    if (o >= n) break;
    out.set(p.subarray(0, Math.min(p.length, n - o)), o);
    o += p.length;
  }
  return out;
}

/**
 * Nghe từng đoạn nhỏ từ mic, tự nhận ra lúc bé bắt đầu và ngừng nói.
 * Chỉ giữ âm thanh trong bộ nhớ, và bỏ đi ngay khi trả kết quả.
 */
export class SpeechDetector {
  private noise = 0.004;
  private pre: Float32Array[] = [];
  private preLen = 0;
  private take: Float32Array[] = [];
  private takeLen = 0;
  private loud = 0;
  private quiet = 0;
  private hot = 0;
  speaking = false;
  level = 0;

  private rate: number;
  private o = { preRoll: 0.3, endSilence: 0.65, minSpeech: 0.16, maxTake: 9 };

  constructor(rate = RATE) { this.rate = rate; }

  reset() {
    this.pre = []; this.preLen = 0; this.take = []; this.takeLen = 0;
    this.loud = 0; this.quiet = 0; this.hot = 0; this.speaking = false; this.level = 0;
  }

  /** Bị ngắt giữa chừng (sắp phát hiệu ứng): trả về phần bé đã nói nếu đủ dài. */
  flush(): Float32Array | null {
    const got = this.speaking && this.loud >= 0.3 ? join(this.take, this.takeLen) : null;
    this.reset();
    return got;
  }

  /** Trả về đoạn nói khi bé vừa nói xong, ngoài ra trả về null. */
  push(chunk: Float32Array): Float32Array | null {
    const n = Math.round(this.rate * 0.02);
    for (let i = 0; i < chunk.length; i += n) {
      const done = this.frame(chunk.slice(i, i + n));
      if (done) return done;
    }
    return null;
  }

  private frame(f: Float32Array): Float32Array | null {
    const e = rms(f), t = f.length / this.rate;
    const on = Math.max(0.006, this.noise * 3.2), off = on * 0.55;
    this.level = Math.min(1, e / (on * 5));
    if (!this.speaking) {
      this.pre.push(f); this.preLen += f.length;
      while (this.preLen - this.pre[0].length > this.o.preRoll * this.rate) this.preLen -= this.pre.shift()!.length;
      if (e > on) this.hot += t;
      else {
        this.hot = Math.max(0, this.hot - t);
        this.noise += (Math.min(e, 0.05) - this.noise) * (e < this.noise ? 0.2 : 0.03);
      }
      // Tiếng ồn đều (quạt, tivi) không được làm mèo nghe mãi.
      if (e > on) this.noise += (Math.min(e, 0.05) - this.noise) * 0.004;
      if (this.hot >= 0.06) {
        this.speaking = true;
        this.take = this.pre; this.takeLen = this.preLen; this.pre = []; this.preLen = 0;
        this.loud = this.hot; this.quiet = 0; this.hot = 0;
      }
      return null;
    }
    this.take.push(f); this.takeLen += f.length;
    if (e > off) { this.loud += t; this.quiet = 0; } else this.quiet += t;
    const full = this.takeLen > this.o.maxTake * this.rate;
    if (this.quiet < this.o.endSilence && !full) return null;
    const enough = this.loud >= this.o.minSpeech;
    const parts = this.take, len = this.takeLen, quiet = this.quiet;
    if (full) this.noise = Math.min(0.03, Math.max(this.noise, e * 0.5));
    this.reset();
    if (!enough) return null;
    const cut = Math.max(0, len - Math.round(Math.max(0, quiet - 0.12) * this.rate));
    return join(parts, cut);
  }
}
