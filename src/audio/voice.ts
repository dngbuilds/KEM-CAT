import { startMic, stopMic, requestMic, hasMic, play, type Playing } from './device';
import { FRAME_MS, RATE, SpeechDetector, changeVoice, envelope, toRate, type Voice } from './dsp';

export type Mode = 'off' | 'listen' | 'hear' | 'talk';

/** Vòng lặp nhại giọng: nghe, chờ bé nói xong, đổi giọng, phát lại, rồi nghe tiếp. */
class VoiceLoop {
  private want = false;
  private muted = 0;
  private busy = false;
  private det = new SpeechDetector();
  private now: Playing | null = null;
  private subs = new Set<(m: Mode) => void>();
  mode: Mode = 'off';
  kind: Voice = 'cat';
  /** Độ mở miệng và độ to của mic, giao diện đọc theo từng khung hình. */
  onMouth: (v: number) => void = () => {};
  onLevel: (v: number) => void = () => {};

  subscribe(f: (m: Mode) => void) { this.subs.add(f); return () => { this.subs.delete(f); }; }
  private set(m: Mode) { if (m !== this.mode) { this.mode = m; this.subs.forEach((f) => f(m)); } }

  /** ask = false: chỉ nghe nếu đã có quyền, không hiện bảng hỏi. */
  async start(ask: boolean): Promise<boolean> {
    this.want = true;
    const ok = (await hasMic().catch(() => false)) || (ask && (await requestMic().catch(() => false)));
    if (!ok) { this.want = false; this.set('off'); return false; }
    await this.listen();
    return true;
  }

  stop() {
    this.want = false;
    stopMic();
    this.now?.stop();
    this.det.reset();
    this.onLevel(0); this.onMouth(0);
    this.set('off');
  }

  private async listen() {
    if (!this.want || this.muted || this.busy) return;
    this.det.reset();
    try {
      await startMic((x, rate) => this.feed(toRate(x, rate)));
      if (!this.want) return this.stop();
      this.set('listen');
    } catch { this.want = false; this.set('off'); }
  }

  private feed(x: Float32Array) {
    if (this.busy || this.muted || !this.want) return;
    const said = this.det.push(x);
    this.onLevel(this.det.level);
    if (said) void this.repeat(said);
    else this.set(this.det.speaking ? 'hear' : 'listen');
  }

  private async repeat(said: Float32Array) {
    this.busy = true;
    stopMic();
    this.onLevel(0);
    try {
      const x = changeVoice(said, this.kind);
      const env = envelope(x);
      this.now = await play(x, RATE);
      this.set('talk');
      const t0 = Date.now();
      const timer = setInterval(() => this.onMouth(env[Math.floor((Date.now() - t0) / FRAME_MS)] ?? 0), FRAME_MS);
      await this.now.done;
      clearInterval(timer);
    } catch {}
    this.onMouth(0);
    this.now = null;
    this.busy = false;
    setTimeout(() => this.listen(), 180); // Chờ tiếng vang tắt hẳn.
  }

  async whileMuted(f: () => Promise<Playing>): Promise<Playing> {
    if (!this.want) return f();
    this.muted++;
    stopMic();
    let p: Playing;
    try { p = await f(); } catch (e) { this.unmute(); throw e; }
    p.done.then(() => this.unmute());
    return p;
  }
  private unmute() {
    this.muted--;
    setTimeout(() => this.listen(), 120);
  }
}
export const voice = new VoiceLoop();
