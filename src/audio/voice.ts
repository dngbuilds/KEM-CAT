import { startMic, stopMic, requestMic, hasMic, openSpeaker, play, type Playing } from './device';
import { FRAME_MS, RATE, SpeechDetector, VoiceChanger, changeVoice, envelope, toRate, type Voice } from './dsp';

export type Mode = 'off' | 'listen' | 'hear' | 'talk';

/** Chờ yên một nhịp sau hiệu ứng rồi mới mở mic, để không bật tắt mic liên tục khi bé chơi. */
export const REST_MS = 300;

/** Chạy suốt lúc mở game, ở mọi phòng. Vòng lặp nhại giọng: nghe, chờ bé nói xong, đổi giọng, phát lại, rồi nghe tiếp. */
class VoiceLoop {
  private want = false;
  private muted = 0;
  private busy = false;
  /** Câu nhại đang được làm dần trong lúc bé nói. */
  private changer: VoiceChanger | null = null;
  private det = new SpeechDetector(RATE, { begin: () => { this.changer = new VoiceChanger(this.kind); }, add: (x) => this.changer?.push(x) });
  private now: Playing | null = null;
  /** Lời bé đang nói dở thì có hiệu ứng chen vào; nhại lại sau khi hiệu ứng xong. */
  private held: Float32Array | null = null;
  private cuts = 0;
  private rest: ReturnType<typeof setTimeout> | undefined;
  private asking: Promise<boolean> | null = null;
  private subs = new Set<(m: Mode) => void>();
  /** Chỗ có nhiều tiếng liên tiếp thì chờ lâu hơn, đỡ phải bật tắt mic giữa hai lần bé chạm. */
  restMs = REST_MS;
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
    const ok = (await hasMic().catch(() => false)) || (ask && (await (this.asking ??= requestMic().catch(() => false).finally(() => { this.asking = null; }))));
    if (!ok) { this.want = false; this.set('off'); return false; }
    if (!this.want) return true; // Đã rời app trong lúc chờ.
    await this.listen();
    return true;
  }

  stop() {
    this.want = false;
    this.held = null; clearTimeout(this.rest);
    stopMic();
    this.now?.stop();
    this.det.reset();
    this.onLevel(0); this.onMouth(0);
    this.set('off');
  }

  /** Ngắt câu đang nhại, khi Kem cần nói chuyện khác. */
  cut() { this.cuts++; this.held = null; this.now?.stop(); }

  private async listen() {
    if (!this.want || this.muted || this.busy) return;
    this.det.reset();
    try {
      await startMic((x, rate) => this.feed(toRate(x, rate)));
      if (!this.want) return this.stop();
      if (this.muted || this.busy) return stopMic(); // Có tiếng phát ra trong lúc mic đang mở.
      this.set('listen');
    } catch { this.want = false; this.set('off'); }
  }

  private feed(x: Float32Array) {
    if (this.busy || this.muted || !this.want) return;
    const said = this.det.push(x);
    this.onLevel(this.det.level);
    if (said) { const c = this.changer; this.changer = null; void this.repeat(() => c?.finish(said.length) ?? changeVoice(said, this.kind)); }
    else this.set(this.det.speaking ? 'hear' : 'listen');
  }

  private async repeat(make: () => Float32Array) {
    this.busy = true;
    stopMic();
    this.onLevel(0);
    const mine = this.cuts;
    try {
      openSpeaker().catch(() => {}); // Đổi mic sang loa mất một lúc, nên bắt đầu ngay, song song với làm nốt câu nhại.
      const x = make();
      const env = envelope(x);
      const p = await play(x, RATE);
      this.now = p;
      if (mine !== this.cuts) p.stop(); // Kem bắt đầu câu khác trong lúc loa đang mở.
      else this.set('talk');
      const t0 = Date.now();
      const timer = setInterval(() => this.onMouth(env[Math.floor((Date.now() - t0) / FRAME_MS)] ?? 0), FRAME_MS);
      await p.done;
      clearInterval(timer);
    } catch {}
    this.onMouth(0);
    this.now = null;
    this.busy = false;
    setTimeout(() => this.listen(), 100); // Chờ tiếng vang tắt hẳn.
  }

  async whileMuted(f: () => Promise<Playing>): Promise<Playing> {
    if (!this.want) return f();
    clearTimeout(this.rest);
    if (!this.muted++ && !this.busy) this.held = this.det.flush() ?? this.held;
    stopMic();
    let p: Playing;
    try { p = await f(); } catch (e) { this.unmute(); throw e; }
    p.done.then(() => this.unmute());
    return p;
  }
  private unmute() {
    if (--this.muted) return;
    clearTimeout(this.rest);
    this.rest = setTimeout(() => {
      const said = this.held;
      this.held = null;
      if (said && this.want && !this.busy) void this.repeat(() => changeVoice(said, this.kind)); else void this.listen();
    }, this.restMs);
  }
}
export const voice = new VoiceLoop();
