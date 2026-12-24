"""Thu sẵn mọi câu trong src/lines.ts thành src/audio/clips.ts.

  pip install sherpa-onnx numpy      (cần thêm node và ffmpeg)
  python3 tools/voice/make-clips.py --tts DIR --asr DIR [--redo "câu cần thu lại"]

--tts  thư mục sherpa-onnx-supertonic-3-tts-int8-2026-05-11 (bản phát hành tts-models của k2-fsa/sherpa-onnx)
--asr  thư mục sherpa-onnx-zipformer-vi-int8-2025-04-20 (bản phát hành asr-models), dùng để nghe lại
       từng bản thu và chọn bản máy nghe ra đúng nhất.
Bản thu nằm ở --work (mặc định /tmp/kem-clips), câu đã thu thì không thu lại.
"""
import argparse, base64, hashlib, json, multiprocessing as mp, os, re, subprocess, unicodedata

ap = argparse.ArgumentParser()
ap.add_argument('--tts', required=True); ap.add_argument('--asr', required=True)
ap.add_argument('--asr-en', help='thư mục sherpa-onnx-whisper-base.en, để nghe lại tên tiếng Anh')
ap.add_argument('--work', default='/tmp/kem-clips'); ap.add_argument('--redo', action='append', default=[])
ap.add_argument('--tries', type=int, default=6); ap.add_argument('--jobs', type=int, default=4)
A = ap.parse_args()
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VOICE, LIFT = 3, 1.06            # giọng nữ, nâng cao một chút cho giống mèo con
SANTA = (5, 0.94)                 # giọng ông già Noel: giọng nam, hạ thấp một chút
SPEEDS = [0.9, 0.85, 0.95, 0.8, 1.0]
KBPS = 32

def words(x): return re.sub(r'[^\w ]', ' ', unicodedata.normalize('NFC', x).lower()).split()
def distance(a, b):
    row = list(range(len(b) + 1))
    for i, p in enumerate(a):
        new = [i + 1]
        for j, q in enumerate(b): new.append(min(row[j + 1] + 1, new[j] + 1, row[j] + (p != q)))
        row = new
    return row[-1]

def init(santa):
    global np, so, tts, asr, SANTA_LINES
    SANTA_LINES = set(santa)
    import numpy as np, sherpa_onnx as so
    t, a = A.tts.rstrip('/') + '/', A.asr.rstrip('/') + '/'
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
        *[t + f for f in ('duration_predictor.int8.onnx', 'text_encoder.int8.onnx', 'vector_estimator.int8.onnx', 'vocoder.int8.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin')]))))
    asr = so.OfflineRecognizer.from_transducer(encoder=a + 'encoder-epoch-12-avg-8.int8.onnx', decoder=a + 'decoder-epoch-12-avg-8.onnx',
        joiner=a + 'joiner-epoch-12-avg-8.int8.onnx', tokens=a + 'tokens.txt', num_threads=1)
    global asr_en; asr_en = None
    if A.asr_en:
        e = A.asr_en.rstrip('/') + '/base.en-'
        asr_en = so.OfflineRecognizer.from_whisper(encoder=e + 'encoder.int8.onnx', decoder=e + 'decoder.int8.onnx', tokens=e + 'tokens.txt', language='en', num_threads=1)

def tidy(y, sr):
    """Cắt khoảng lặng hai đầu, cho to đều nhau, chừa một nhịp ngắn để loa kịp mở."""
    n = sr // 100
    e = np.sqrt(np.convolve(y * y, np.ones(n) / n, 'same'))
    on = np.flatnonzero(e > e.max() * 0.03)
    y = y[max(0, on[0] - 3 * n): on[-1] + 6 * n]
    e = np.sqrt(np.convolve(y * y, np.ones(n) / n, 'same'))
    y = y * (0.17 / np.sqrt((y[e > e.max() * 0.1] ** 2).mean()))
    y = np.tanh(y * 1.05) / 1.05 if abs(y).max() > 0.95 else y
    f = min(n, len(y) // 4); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return np.concatenate([np.zeros(int(sr * 0.12)), y, np.zeros(int(sr * 0.12))]).astype(np.float32)

def hear(y, sr, asr):
    pad = np.zeros(sr // 2, np.float32)
    s = asr.create_stream(); s.accept_waveform(sr, np.concatenate([pad, y, pad])); asr.decode_stream(s)
    return s.result.text

def make(line):
    out = path(line)
    if os.path.exists(out + '.json') and line not in A.redo: return json.load(open(out + '.json'))
    en = line.startswith('en|')
    text = line[3:] if en else line
    want = words(text)
    text = text[0].upper() + text[1:]
    if text[-1] not in '.!?': text += '.'
    bare = text.rstrip('.!?')
    voice, lift = SANTA if line in SANTA_LINES else (VOICE, LIFT)
    best = None
    # Từ đơn để bé học theo thì đọc chậm hơn.
    speeds = [0.75, 0.8, 0.7, 0.85] if len(line.split()) <= 3 and line[-1] not in '.!?' else SPEEDS
    # Câu nào máy nghe chưa ra thì thử thêm tốc độ khác, dấu câu khác (dấu câu làm đổi ngữ điệu cuối).
    tries = [(e, v) for e in (text, bare + '!', bare + ',', bare) for v in speeds]
    # Tên có từ mượn (tắc xi, mi crô) thì máy nghe viết kiểu khác, thử mãi cũng không khớp nên chỉ thử vài lần.
    for n, (text, speed) in enumerate(tries):
        if n >= (4 if en else A.tries) and best[0] <= 2: break
        g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = voice, speed, 12, {'lang': 'en' if en else 'vi'}
        o = tts.generate(text, g)
        y, sr = tidy(np.array(o.samples, dtype=np.float32), o.sample_rate), int(o.sample_rate * lift)
        heard = hear(y, sr, asr_en if en and asr_en else asr); got = words(heard)
        wrong = 0 if ''.join(got) == ''.join(want) else max(1, distance(want, got))
        if best is None or wrong < best[0]: best = (wrong, speed, heard, y, sr)
        if not wrong: break
    wrong, speed, heard, y, sr = best
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'aac', '-b:a', f'{KBPS}k', '-movflags', '+faststart', out + '.m4a'], input=y.tobytes(), check=True)
    r = dict(line=line, wrong=wrong, speed=speed, heard=heard, seconds=round(len(y) / sr, 2))
    json.dump(r, open(out + '.json', 'w'), ensure_ascii=False)
    return r

def path(line): return os.path.join(A.work, hashlib.sha1(line.encode()).hexdigest()[:12])

if __name__ == '__main__':
    os.makedirs(A.work, exist_ok=True)
    js = "import { ALL_LINES, SANTA_SAYS, clipKey } from './src/lines.ts'; console.log(JSON.stringify([ALL_LINES.map((l) => [clipKey(l), l]), Object.values(SANTA_SAYS)]))"
    lines, santa = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=ROOT, stderr=subprocess.DEVNULL))
    with mp.Pool(A.jobs, init, (santa,)) as pool:
        got = []
        for r in pool.imap_unordered(make, [l for _, l in lines]):
            got.append(r)
            if r['wrong']: print(r['wrong'], r['seconds'], r['line'], '->', r['heard'], flush=True)
    with open(os.path.join(ROOT, 'src/audio/clips.ts'), 'w') as f:
        f.write('/** Tạo bởi tools/voice/make-clips.py, đừng sửa tay. [số giây, m4a base64] */\nexport const CLIPS: Record<string, [number, string]> = {\n')
        for key, line in lines:
            sec = json.load(open(path(line) + '.json'))['seconds']
            f.write(f"  {json.dumps(key, ensure_ascii=False)}: [{sec}, '{base64.b64encode(open(path(line) + '.m4a', 'rb').read()).decode()}'],\n")
        f.write('};\n')
    print(len(got), 'câu,', round(sum(r['seconds'] for r in got)), 'giây,', sum(1 for r in got if r['wrong']), 'câu máy nghe chưa khớp')
