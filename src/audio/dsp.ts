/** Xử lý âm thanh thuần TypeScript, dùng chung cho iOS và web. */

export type Voice = 'mouse' | 'cat' | 'bear';
/** pitch: cao độ, tempo: tốc độ nói. */
export const VOICES: Record<Voice, { name: string; pitch: number; tempo: number }> = {
  mouse: { name: 'Giọng chuột', pitch: 1.9, tempo: 1.2 },
  cat: { name: 'Giọng mèo', pitch: 1.45, tempo: 1.15 },
  bear: { name: 'Giọng gấu', pitch: 0.68, tempo: 1 },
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

/** Mảng tự nới khi thêm dần. */
class Growing {
  data = new Float32Array(RATE * 2);
  size = 0;
  room(n: number) {
    if (n <= this.data.length) return;
    const more = new Float32Array(Math.max(n, this.data.length * 2));
    more.set(this.data);
    this.data = more;
  }
  add(x: Float32Array) { this.room(this.size + x.length); this.data.set(x, this.size); this.size += x.length; }
}

/**
 * Đổi giọng ngay trong lúc bé đang nói: nhận từng mẩu tiếng, làm tới đâu xong tới đó,
 * nên khi bé dứt lời thì gần như có ngay câu nhại. Trên iPhone máy ảo JavaScript không có JIT,
 * làm cả câu một lượt sau khi bé nói xong sẽ phải chờ thấy rõ.
 *
 * Cách làm: kéo dài mà giữ cao độ (WSOLA), rồi đọc nhanh lên đúng bằng độ cao cần đổi.
 */
export class VoiceChanger {
  private x = new Growing();
  private s = new Growing();
  private out = new Growing();
  private frames = 0;
  private natural = 0;
  private pitch: number;
  private tempo: number;
  private factor: number;
  private rate: number;
  private win: number;
  private seek: number;
  private w: Float32Array;

  constructor(voice: Voice, rate = RATE) {
    const { pitch, tempo } = VOICES[voice];
    this.pitch = pitch; this.tempo = tempo; this.factor = pitch / tempo; this.rate = rate;
    const win = this.win = Math.round(rate * 0.02) * 2;
    this.seek = Math.round(rate * 0.012);
    this.w = Float32Array.from({ length: win }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / win));
  }

  push(chunk: Float32Array) { this.x.add(chunk); this.run(false); }

  /** Lấy câu đã đổi giọng, tính tới mẫu thứ n của tiếng vào (bỏ khoảng lặng ở cuối). */
  finish(n = this.x.size): Float32Array {
    this.run(true);
    const end = Math.min(this.out.size, Math.floor(Math.min(n, this.x.size) / this.tempo));
    return normalize(this.out.data.slice(0, end), this.rate);
  }

  private run(last: boolean) {
    const { win, seek, factor, w } = this, hop = win >> 1, size = this.x.size;
    for (;;) {
      const ideal = Math.round((this.frames * hop) / factor);
      if (last ? ideal + win > size : ideal + seek + win > size || this.natural + hop > size) break;
      const best = this.frames ? this.match(ideal, size) : 0;
      const x = this.x.data, o = this.frames * hop;
      this.s.room(o + win);
      const s = this.s.data;
      for (let i = 0; i < win; i++) s[o + i] += x[best + i] * w[i];
      this.natural = best + hop;
      this.frames++;
    }
    // Phần chưa bị khung sau chồng lên thì đã xong, đọc nhanh lên luôn.
    const ready = this.frames * hop, s = this.s.data, { pitch, out } = this, count = Math.max(out.size, Math.floor((ready - 1) / pitch));
    out.room(count);
    const y = out.data;
    for (let i = out.size; i < count; i++) {
      const a = i * pitch, k = Math.floor(a), f = a - k;
      y[i] = s[k] * (1 - f) + s[k + 1] * f;
    }
    out.size = count;
  }

  /** Tìm chỗ nối khớp sóng nhất quanh vị trí cần lấy: dò thưa trước, rồi dò kỹ quanh chỗ tốt nhất. */
  private match(ideal: number, size: number): number {
    const x = this.x.data, from = this.natural, hop = this.win >> 1, lo = Math.max(0, ideal - this.seek), hi = Math.min(size - this.win, ideal + this.seek);
    if (from + hop > size) return Math.min(ideal, size - this.win);
    let best = Math.min(ideal, hi), top = -Infinity;
    const scan = (a: number, b: number, step: number, skip: number) => {
      top = -Infinity;
      for (let c = a; c <= b; c += step) {
        let dot = 0, en = 1e-6;
        for (let j = 0; j < hop; j += skip) { const v = x[c + j]; dot += v * x[from + j]; en += v * v; }
        const score = dot / Math.sqrt(en);
        if (score > top) { top = score; best = c; }
      }
    };
    scan(lo, hi, 6, 10);
    scan(Math.max(lo, best - 4), Math.min(hi, best + 4), 2, 5);
    return best;
  }
}

/** Đổi giọng cả câu một lượt. */
export function changeVoice(x: Float32Array, voice: Voice, rate = RATE): Float32Array {
  const c = new VoiceChanger(voice, rate);
  c.push(x);
  return c.finish();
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
  const pcm = new Int16Array(b, 44);
  for (let i = 0; i < x.length; i++) { const s = x[i]; pcm[i] = (s > 1 ? 1 : s < -1 ? -1 : s) * 32767; }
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

/** Nhận tiếng bé ngay trong lúc nói. */
export type Sink = { begin(): void; add(x: Float32Array): void };

/**
 * Nghe từng đoạn nhỏ từ mic, tự nhận ra lúc bé bắt đầu và ngừng nói.
 * Chỉ giữ âm thanh trong bộ nhớ, và bỏ đi ngay khi trả kết quả.
 */
export class SpeechDetector {
  private noise = 0.004;
  private pre: Float32Array[] = [];
  private preE: number[] = [];
  private take: Float32Array[] = [];
  private takeLen = 0;
  private loud = 0;
  private quiet = 0;
  private back = 0;
  private hot = 0;
  /** Tiếng to nhất và mức nền ước lượng trong câu đang nói. */
  private top = 0;
  private floor = 0;
  /** Chỗ nhỏ nhất trong lúc bé im: đó là tiếng nền thật của phòng. */
  private hushed = 1;
  speaking = false;
  level = 0;

  private rate: number;
  private sink?: Sink;
  /** endSilence: bé im chừng này là coi như nói xong. Ngắn hơn 0,5 thì hay cắt đôi câu ở chỗ bé ngắt hơi (đã thử với 100 câu). */
  private o = { preRoll: 0.3, endSilence: 0.5, minSpeech: 0.16, maxTake: 9, tail: 0.16 };

  constructor(rate = RATE, sink?: Sink) { this.rate = rate; this.sink = sink; }

  reset() {
    this.pre = []; this.preE = []; this.take = []; this.takeLen = 0;
    this.loud = 0; this.quiet = 0; this.back = 0; this.hot = 0; this.top = 0; this.speaking = false; this.level = 0;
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

  private keep(f: Float32Array) { this.take.push(f); this.takeLen += f.length; this.sink?.add(f); }

  /** Bắt đầu câu: lấy lại phần đầu vừa qua, nhưng bỏ khoảng lặng trước tiếng đầu tiên để khi nhại không bị trễ. */
  private begin(on: number) {
    let from = this.pre.length, gap = 0;
    const faint = Math.max(on * 0.3, this.noise * 1.6);
    for (let i = this.pre.length - 1; i >= 0 && gap < 3; i--) { if (this.preE[i] > faint) { from = i; gap = 0; } else gap++; }
    this.speaking = true; this.sink?.begin();
    this.loud = this.hot; this.quiet = 0; this.back = 0; this.hot = 0; this.floor = this.noise; this.top = Math.max(...this.preE); this.hushed = 1;
    this.take = []; this.takeLen = 0;
    for (const f of this.pre.slice(Math.max(0, from - 2))) this.keep(f);
    this.pre = []; this.preE = [];
  }

  private frame(f: Float32Array): Float32Array | null {
    const e = rms(f), t = f.length / this.rate;
    const on = Math.max(0.006, this.noise * 3.2);
    this.level = Math.min(1, e / (on * 5));
    if (!this.speaking) {
      this.pre.push(f); this.preE.push(e);
      while (this.pre.length * t > this.o.preRoll + 0.001) { this.pre.shift(); this.preE.shift(); }
      if (e > on) this.hot += t;
      else {
        this.hot = Math.max(0, this.hot - t);
        this.noise += (Math.min(e, 0.05) - this.noise) * (e < this.noise ? 0.2 : 0.03);
      }
      // Tiếng ồn đều (quạt, tivi) không được làm mèo nghe mãi.
      if (e > on) this.noise += (Math.min(e, 0.05) - this.noise) * 0.004;
      if (this.hot >= 0.06) this.begin(on);
      return null;
    }
    this.keep(f);
    this.top = Math.max(this.top * 0.998, e);
    this.floor = e < this.floor ? e : this.floor * 1.01;
    // Im là nhỏ hơn hẳn giọng bé vừa nói, hoặc chỉ còn tiếng nền đều đều, chứ không cần im phăng phắc.
    const off = Math.max(on * 0.55, this.top * 0.07, Math.min(this.floor * 1.8, 0.05));
    if (e > off) {
      this.loud += t; this.back += t;
      if (this.back >= 0.06) { this.quiet = 0; this.hushed = 1; } else this.quiet += t; // Một tiếng lách cách không tính là nói tiếp.
    } else { this.back = 0; this.quiet += t; this.hushed = Math.min(this.hushed, e); }
    const full = this.takeLen > this.o.maxTake * this.rate;
    if (this.quiet < this.o.endSilence && !full) return null;
    const enough = this.loud >= this.o.minSpeech;
    const parts = this.take, len = this.takeLen, quiet = this.quiet;
    if (full) this.noise = Math.min(0.03, Math.max(this.noise, e * 0.5));
    else this.noise = Math.max(this.noise, Math.min(0.03, this.hushed)); // Quạt, tivi vừa bật: nhớ luôn, đừng nhại nó.
    this.reset();
    if (!enough) return null;
    const cut = Math.max(0, len - Math.round(Math.max(0, quiet - this.o.tail) * this.rate));
    return join(parts, cut);
  }
}
