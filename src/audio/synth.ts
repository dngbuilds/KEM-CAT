/** Mọi hiệu ứng âm thanh và nhạc đều do app tự tạo, không dùng file âm thanh của ai. */
import { RATE, changeVoice, normalize, type Voice } from './dsp.ts';

const TAU = Math.PI * 2;
type Fn = (t: number, p: number) => number;
function make(sec: number, f: Fn, peak = 0.6): Float32Array {
  const n = Math.round(sec * RATE), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = f(i / RATE, i / n);
  return normalize(x, RATE, peak, 100);
}
/** Dao động có tần số thay đổi theo thời gian. */
function osc(freq: (p: number) => number, sec: number, harm = [1]): Fn {
  let ph = 0;
  return (_t, p) => {
    ph += freq(p) / RATE;
    let v = 0;
    for (let h = 0; h < harm.length; h++) v += harm[h] * Math.sin(TAU * ph * (h + 1));
    return v;
  };
}
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Tiếng mèo: âm nhiều bồi âm, độ sáng đổi theo miệng mở. */
function meow(base: number, sec: number, bend: (p: number) => number, buzz = 0): Float32Array {
  let ph = 0;
  return make(sec, (t, p) => {
    const f = base * bend(p) * (1 + 0.012 * Math.sin(TAU * 6 * t));
    ph += f / RATE;
    const open = Math.sin(Math.PI * Math.min(1, p * 1.1));
    let v = 0;
    for (let h = 1; h <= 10; h++) {
      const hz = f * h, form = 700 + 900 * open;
      const g = Math.exp(-Math.pow((hz - form) / 700, 2)) + 0.45 * Math.exp(-Math.pow((hz - 2700) / 700, 2)) + 0.25 / h;
      v += g * Math.sin(TAU * ph * h);
    }
    const e = Math.pow(Math.sin(Math.PI * Math.min(1, p * 0.98 + 0.02)), 0.6);
    return v * e * (1 - buzz + buzz * Math.sin(TAU * 26 * t));
  }, 0.55);
}

export const NOTE = (semi: number) => 261.63 * Math.pow(2, semi / 12);
export const SCALE = [0, 2, 4, 5, 7, 9, 11, 12];

function bell(freq: number, sec = 0.9): Float32Array {
  const o = osc(() => freq, sec, [1, 0.35, 0.12, 0.05]);
  return make(sec, (t, p) => o(t, p) * Math.exp(-4.5 * t) * Math.min(1, t * 200));
}
/** "Meo" ở đúng nốt nhạc cho trò Nhạc nhí. */
export const catNote = (i: number) => meow(NOTE(SCALE[i]) * 1, 0.42, (p) => (p < 0.15 ? lerp(0.9, 1, p / 0.15) : 1));

function sequence(notes: [number, number][], beat: number, soft = true): Float32Array {
  const total = notes.reduce((a, n) => a + n[1], 0) * beat + 0.6;
  const x = new Float32Array(Math.round(total * RATE));
  let at = 0;
  for (const [semi, len] of notes) {
    if (semi > -90) {
      const f = NOTE(semi), n = Math.round((len * beat + 0.5) * RATE), s = Math.round(at * RATE);
      for (let i = 0; i < n && s + i < x.length; i++) {
        const t = i / RATE, e = Math.min(1, t * (soft ? 25 : 120)) * Math.exp(-t * (soft ? 1.7 : 5));
        x[s + i] += e * (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t) + 0.3 * Math.sin(TAU * (f / 2) * t));
      }
    }
    at += len * beat;
  }
  return normalize(x, RATE, soft ? 0.32 : 0.5, 100);
}
// Twinkle, Twinkle, Little Star: giai điệu dân gian, thuộc phạm vi công cộng.
const TWINKLE: [number, number][] = [
  [0, 1], [0, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 2], [5, 1], [5, 1], [4, 1], [4, 1], [2, 1], [2, 1], [0, 2],
  [7, 1], [7, 1], [5, 1], [5, 1], [4, 1], [4, 1], [2, 2], [7, 1], [7, 1], [5, 1], [5, 1], [4, 1], [4, 1], [2, 2],
  [0, 1], [0, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 2], [5, 1], [5, 1], [4, 1], [4, 1], [2, 1], [2, 1], [0, 3],
];

const noise = () => Math.random() * 2 - 1;
function hiss(sec: number, smooth: number, env: Fn, peak = 0.4): Float32Array {
  let y = 0;
  return make(sec, (t, p) => { y += (noise() - y) * smooth; return y * env(t, p); }, peak);
}

/** Kêu thử "meo meo" qua đúng bộ đổi giọng dùng khi nhại lời bé. */
function sample(v: Voice): Float32Array {
  const bend = (p: number) => (p < 0.35 ? lerp(0.85, 1.2, p / 0.35) : lerp(1.2, 0.8, (p - 0.35) / 0.65));
  const a = meow(330, 0.42, bend), b = meow(360, 0.55, bend), gap = Math.round(0.07 * RATE);
  const x = new Float32Array(a.length + gap + b.length);
  x.set(a); x.set(b, a.length + gap);
  return changeVoice(x, v);
}

/** Nối nhiều tiếng, chừa khoảng lặng ở giữa, tiếng sau nhỏ dần. */
function join(xs: Float32Array[], gap: number): Float32Array {
  const g = Math.round(gap * RATE), out = new Float32Array(xs.reduce((n, x) => n + x.length + g, 0));
  let at = 0;
  xs.forEach((x, i) => { for (let j = 0; j < x.length; j++) out[at + j] = x[j] * (1 - 0.15 * i); at += x.length + g; });
  return out;
}

export const SOUNDS = {
  tryMouse: () => sample('mouse'), tryCat: () => sample('cat'), tryBear: () => sample('bear'),
  tap: () => { const o = osc((p) => lerp(520, 760, p), 0.08); return make(0.08, (t, p) => o(t, p) * (1 - p), 0.35); },
  pop: () => { const o = osc((p) => lerp(380, 1250, p), 0.1); return make(0.1, (t, p) => o(t, p) * Math.pow(1 - p, 1.5), 0.55); },
  miss: () => { const o = osc((p) => lerp(330, 200, p), 0.22); return make(0.22, (t, p) => o(t, p) * (1 - p), 0.3); },
  chomp: () => hiss(0.62, 0.35, (t) => { const k = (t % 0.2) / 0.2; return k < 0.45 ? Math.pow(1 - k / 0.45, 1.3) : 0; }, 0.6),
  chime: () => sequence([[12, 0.5], [16, 0.5], [19, 0.5], [24, 1]], 0.17, false),
  win: () => sequence([[7, 0.5], [12, 0.5], [16, 0.5], [19, 1], [16, 0.5], [19, 1.5]], 0.2, false),
  magic: () => sequence([[19, 0.5], [21, 0.5], [24, 0.5], [26, 0.5], [28, 0.5], [31, 1]], 0.09, false),
  meow: () => meow(520, 0.62, (p) => (p < 0.35 ? lerp(0.85, 1.25, p / 0.35) : lerp(1.25, 0.75, (p - 0.35) / 0.65))),
  mew: () => meow(700, 0.34, (p) => (p < 0.4 ? lerp(0.9, 1.2, p / 0.4) : lerp(1.2, 0.95, (p - 0.4) / 0.6))),
  yay: () => meow(600, 0.6, (p) => lerp(0.8, 1.6, p)),
  ouch: () => meow(820, 0.55, (p) => lerp(1.35, 0.8, p)),
  // Khóc "oa oa": bốn tiếng nức nở nhỏ dần.
  cry: () => join([[0.62, 640], [0.56, 610], [0.5, 570], [0.42, 520]].map(([sec, hz]) => meow(hz, sec, (p) => (p < 0.25 ? lerp(0.92, 1.18, p / 0.25) : lerp(1.18, 0.78, (p - 0.25) / 0.75)) * (1 + 0.035 * Math.sin(TAU * 7 * p)), 0.18)), 0.16),
  brr: () => meow(560, 0.8, () => 1, 0.75),
  yawn: () => meow(400, 1.3, (p) => (p < 0.4 ? lerp(0.8, 1.35, p / 0.4) : lerp(1.35, 0.55, (p - 0.4) / 0.6))),
  slap: () => { const o = osc((p) => lerp(210, 70, p), 0.16); return make(0.16, (t, p) => noise() * Math.exp(-t * 70) + 0.8 * o(t, p) * Math.exp(-t * 28), 0.75); },
  bonk: () => { const o = osc((p) => 210 + 190 * p + 60 * Math.sin(p * 40), 0.42, [1, 0.4]); return make(0.42, (t, p) => o(t, p) * Math.min(1, t * 300) * Math.pow(1 - p, 1.4), 0.55); },
  oof: () => meow(430, 0.24, (p) => lerp(1.2, 0.7, p)),
  boing: () => { const o = osc((p) => 260 + 120 * Math.sin(p * 34) * (1 - p) + 160 * p, 0.45, [1, 0.3]); return make(0.45, (t, p) => o(t, p) * Math.min(1, t * 200) * Math.pow(1 - p, 1.3), 0.5); },
  jingle: () => { const f = [2093, 2637, 3136, 3520]; return make(1.1, (t) => { const k = t % 0.18; return f.reduce((v, hz) => v + Math.sin(TAU * hz * t), 0) * Math.exp(-k * 22) * Math.exp(-t * 1.6) * Math.min(1, k * 400); }, 0.35); },
  // Jingle Bells (1857), thuộc phạm vi công cộng.
  carol: () => sequence([[16, 1], [16, 1], [16, 2], [16, 1], [16, 1], [16, 2], [16, 1], [19, 1], [12, 1.5], [14, 0.5], [16, 3]], 0.21, false),
  drum: () => { const at = [0, 0.3, 0.45, 0.6, 0.9, 1.05, 1.2, 1.35]; return make(1.7, (t) => at.reduce((v, a, i) => { const u = t - a; return u < 0 ? v : v + (Math.sin(TAU * (i % 3 ? 150 : 95) * u * (1 - u * 0.3)) + 0.3 * noise() * Math.exp(-u * 90)) * Math.exp(-u * 16); }, 0), 0.65); },
  wave: () => hiss(2.2, 0.18, (_t, p) => Math.pow(Math.sin(Math.PI * p), 2), 0.4),
  thud: () => { const o = osc((p) => lerp(130, 45, p), 0.3); return make(0.3, (t, p) => (o(t, p) + 0.25 * noise() * Math.exp(-t * 60)) * Math.exp(-t * 12), 0.75); },
  dizzy: () => { const o = osc((p) => 760 + 170 * Math.sin(p * TAU * 5) - 160 * p, 1.5, [1, 0.2]); return make(1.5, (t, p) => o(t, p) * Math.sin(Math.PI * Math.min(1, p * 0.95 + 0.05)), 0.28); },
  // Lấy hơi 0,43 giây rồi "xì".
  sneeze: () => { const v = osc((p) => (p < 0.48 ? lerp(420, 900, p / 0.48) : lerp(980, 420, (p - 0.48) / 0.52)), 0.9, [1, 0.5, 0.3]);
    return make(0.9, (t, p) => (t < 0.43 ? v(t, p) * 0.35 * (t / 0.43) : (v(t, p) * Math.exp(-(t - 0.43) * 16) + 1.3 * noise() * Math.exp(-(t - 0.43) * 9))), 0.6); },
  giggle: () => { let ph = 0; return make(0.75, (t) => { const k = (t % 0.125) / 0.125; ph += (760 - 160 * k + 90 * Math.sin(t * 9)) / RATE;
    return (Math.sin(TAU * ph) + 0.5 * Math.sin(TAU * ph * 2) + 0.3 * Math.sin(TAU * ph * 3)) * Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.5)), 2) * (1 - t * 0.6); }, 0.5); },
  purr: () => hiss(1.5, 0.06, (t, p) => (0.55 + 0.45 * Math.sin(TAU * 24 * t)) * Math.sin(Math.PI * p), 0.7),
  fire: () => hiss(0.9, 0.15, (_t, p) => Math.min(1, p * 6) * Math.pow(1 - p, 0.8), 0.55),
  scrub: () => hiss(0.22, 0.6, (_t, p) => Math.sin(Math.PI * p), 0.25),
  water: () => hiss(0.5, 0.4, (_t, p) => Math.sin(Math.PI * p), 0.28),
  shower: () => hiss(2.4, 0.5, (t) => 0.8 + 0.12 * Math.sin(TAU * 7 * t) + 0.08 * Math.sin(TAU * 17 * t), 0.24),
  squeak: () => { const o = osc((p) => 900 + 500 * Math.sin(p * Math.PI * 3), 0.16); return make(0.16, (t, p) => o(t, p) * Math.sin(Math.PI * p) + noise() * 0.12 * Math.sin(Math.PI * p), 0.16); },
  // Pháo hoa: "đùng" trầm rồi lách tách.
  boom: () => { const o = osc((p) => lerp(120, 42, p), 1.2); let y = 0; return make(1.2, (t, p) => { y += (noise() - y) * 0.25; return (o(t, p) * 0.9 + y * 2.2) * Math.exp(-t * 11) * Math.min(1, t * 300) + (Math.random() < 0.012 ? noise() * 1.6 : 0) * Math.exp(-Math.pow((t - 0.55) * 3.2, 2)); }, 0.42); },
  vroom: () => { const o = osc((p) => 62 + 90 * Math.min(1, p * 1.7) - 40 * Math.max(0, p - 0.6), 1.5, [1, 0.7, 0.5, 0.35, 0.25, 0.18]); return make(1.5, (t, p) => (o(t, p) * (0.8 + 0.2 * Math.sin(TAU * 28 * t)) + 0.15 * noise()) * Math.min(1, t * 12) * Math.pow(1 - p, 0.7), 0.45); },
  beep: () => { const o = osc(() => 520, 0.5, [1, 0.6, 0.4]), q = osc(() => 655, 0.5, [1, 0.5, 0.3]); return make(0.5, (t, p) => (t % 0.25 < 0.17 ? o(t, p) + q(t, p) : 0), 0.35); },
  tada: () => sequence([[7, 0.5], [7, 0.5], [12, 1], [16, 0.5], [19, 0.5], [24, 2.5]], 0.15, false),
  lullaby: () => sequence(TWINKLE, 0.62),
  bell: () => bell(NOTE(12)),
} satisfies Record<string, () => Float32Array>;
export type Sound = keyof typeof SOUNDS;
/** Tiếng phải lặp liền mạch thì tính ngay trên máy; m4a có khoảng hở ở hai đầu. */
export const LIVE: string[] = ['shower'];
