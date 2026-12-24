import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { C, P } from '../art/draw';
import { VOICES, type Voice } from '../audio/dsp';
import { hush, say } from '../audio/say';
import { sfx } from '../audio/sfx';
import type { Sound } from '../audio/synth';
import { voice, type Mode } from '../audio/voice';
import { deal, praise, type Word } from '../learn';
import { LESSON_END, LESSON_START } from '../lines';
import { useGame } from '../store';
import { useBar } from '../ui/Bar';
import { Combo, spotAt, type Hit } from '../touch';
import { Cat, type Eyes, type Mouth, type Pose } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { Btn, buzz, Icon, lift, Sparks, T, thump } from '../ui/kit';
import { Falling, Scenery, ThemePicker } from '../ui/Scenery';
import { At, useStage } from '../ui/stage';
import { voiceMouth } from '../ui/voiceMouth';

const BARS = [0.45, 0.8, 1, 0.6, 0.9, 0.5];
function Bar({ k, level, color }: { k: number; level: SharedValue<number>; color: string }) {
  const { s } = useStage();
  const st = useAnimatedStyle(() => ({ height: (6 + 28 * k * Math.max(level.value, voiceMouth.value)) * s }));
  return <Animated.View style={[{ width: 6 * s, borderRadius: 3 * s, backgroundColor: color }, st]} />;
}
const LOOK: Record<Mode, { text: string; bg: string; fg: string; bar: string; disc: string; mic: string }> = {
  off: { text: 'Chạm để Kem nghe nhé!', bg: C.cream, fg: C.ink, bar: '#8A6A4A', disc: C.rose, mic: '#FFFFFF' },
  listen: { text: 'Mèo Kem đang nghe', bg: C.rose, fg: '#FFFFFF', bar: C.yellow, disc: '#FFFFFF', mic: C.rose },
  hear: { text: 'Bé đang nói', bg: C.rose, fg: '#FFFFFF', bar: C.yellow, disc: C.yellow, mic: C.rose },
  talk: { text: 'Mèo Kem nhại lại', bg: C.green, fg: '#FFFFFF', bar: C.yellow, disc: '#FFFFFF', mic: C.green },
};
const ICON: Record<Voice, string> = { mouse: 'mouse', cat: 'catv', bear: 'bear' };

const TRY: Record<Voice, { sound: Sound; pose: Pose; ms: number }> = { mouse: { sound: 'tryMouse', pose: 'hold', ms: 230 }, cat: { sound: 'tryCat', pose: 'ear', ms: 245 }, bear: { sound: 'tryBear', pose: 'up', ms: 285 } };

/** Thẻ hình để bé tập nói. Chạm vào để nghe lại. */
function WordCard({ word, at, of, onPress, onNext }: { word: Word; at: number; of: number; onPress: () => void; onNext: () => void }) {
  const { cx, wide, top, H, s } = useStage();
  const w = wide ? 250 : 184, h = wide ? 230 : 156, pic = wide ? [180, 130] : [128, 84];
  const [, , a, b] = word.vb.split(' ').map(Number), k = Math.min(pic[0] / a, pic[1] / b) * s;
  return (
    <At x={wide ? cx - 470 : cx - w / 2} y={wide ? H - 600 : top + 58} w={w} h={h} z={8}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Nghe lại: ${word.word}`} onPress={() => { buzz(); onPress(); }}
        style={[{ width: w * s, height: h * s, borderRadius: 30 * s, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }, lift]}>
        <View style={{ height: pic[1] * s, justifyContent: 'center' }}><Art body={word.art} vb={word.vb} w={a * k} h={b * k} /></View>
        <T size={(wide ? 32 : 25) * (word.word.length > 20 ? 0.58 : word.word.length > 13 ? 0.76 : 1)} heavy color={C.rose}>{word.word}</T>
        <View style={{ flexDirection: 'row', gap: 6 * s }}>{Array.from({ length: of }, (_, i) => <View key={i} style={{ width: 9 * s, height: 9 * s, borderRadius: 5 * s, backgroundColor: i <= at ? C.yellow : '#EADFCB' }} />)}</View>
      </Pressable>
      <At x={w + 10} y={h / 2 - 28}><Btn label="Từ tiếp theo" w={56} onPress={onNext}><View style={{ transform: [{ scaleX: -1 }] }}><Icon name="back" size={28} /></View></Btn></At>
    </At>
  );
}

type PowAt = { id: number; x: number; y: number; big: boolean };
const BANG = (() => {
  const pts = (a: number, b: number) => Array.from({ length: 20 }, (_, i) => { const r = i % 2 ? b : a, t = (i * Math.PI) / 10; return `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`; }).join('L');
  return P(`M${pts(46, 28)}Z`, C.yellow, C.hot, 4) + P(`M${pts(27, 16)}Z`, '#FFFFFF');
})();
/** Hình nổ kiểu truyện tranh ở đúng chỗ bé chạm. */
function Pow({ x, y, big }: PowAt) {
  const { s } = useStage();
  const d = big ? 120 : 70, p = useSharedValue(0);
  useEffect(() => { p.value = withSequence(withTiming(1, { duration: 110 }), withTiming(1, { duration: 90 }), withTiming(0, { duration: 140 })); }, [p]);
  const st = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 2), transform: [{ scale: 0.4 + 0.6 * p.value }, { rotate: `${p.value * 18}deg` }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', zIndex: 20, left: (x - d / 2) * s, top: (y - d / 2) * s }, st]}><Art body={BANG} vb="0 0 100 100" w={d * s} h={d * s} /></Animated.View>;
}

/** covered: tủ đồ đang mở đè lên. */
export function Home({ covered }: { covered: boolean }) {
  const router = useRouter(), { phone } = useBar();
  const { W, H, wide, cx, s, top } = useStage();
  const outfit = useGame((g) => g.outfit), kind = useGame((g) => g.voice), setVoice = useGame((g) => g.setVoice), add = useGame((g) => g.add);
  const [mode, setMode] = useState<Mode>(voice.mode);
  const [blocked, setBlocked] = useState(false);
  const [act, setAct] = useState<{ eyes: Eyes; pose: Pose; mouth?: Mouth } | null>(null);
  const [hit, setHit] = useState<Hit | null>(null), [pow, setPow] = useState<PowAt | null>(null);
  const hits = useRef(0), down = useRef(false), petted = useRef(0), combo = useRef(new Combo());
  const press = useRef<{ a: number; b: number; last: [number, number]; path: number; done: boolean; t: ReturnType<typeof setTimeout> } | null>(null);
  const pokeNow = useRef<(a: number, b: number) => void>(() => {});
  const lean = useSharedValue(0), next = useTimer();
  const [sparks, fire] = useSparks();
  const [mouth, chew] = useMouth();
  const level = useSharedValue(0);
  const later = useTimer(), turn = useTimer();
  const [lesson, setLesson] = useState<{ words: Word[]; at: number } | null>(null);
  const live = useRef(lesson);
  live.current = lesson;

  const tell = useCallback((text: string) => { chew(Math.ceil(text.length / 4), 150); return say(text); }, [chew]);
  const stopLesson = useCallback(() => { hush(); turn(0, () => {}); live.current = null; setLesson(null); }, [turn]);
  const show = useCallback((words: Word[], at: number, intro = '') => {
    live.current = { words, at }; setLesson(live.current);
    void tell(`${intro}${words[at].word}.`);
  }, [tell]);
  const nextWord = useCallback(() => {
    const l = live.current;
    if (!l) return;
    if (l.at + 1 < l.words.length) return show(l.words, l.at + 1);
    void sfx('win'); setAct({ eyes: 'happy', pose: 'up' });
    turn(1500, () => void tell(`${LESSON_END} ${praise()}`).then(() => { setAct(null); if (live.current === l) stopLesson(); }));
  }, [show, tell, turn, stopLesson]);
  useEffect(() => { if (covered && live.current) stopLesson(); }, [covered, stopLesson]);
  const startLesson = () => {
    if (lesson) return stopLesson();
    void voice.start(true).then((ok) => { setBlocked(!ok); show(deal(), 0, `${LESSON_START} `); });
  };

  useEffect(() => {
    const off = voice.subscribe(setMode);
    voice.onLevel = (v) => { level.value = withTiming(v, { duration: 80 }); };
    return () => { off(); voice.onLevel = () => {}; };
  }, [level]);
  // Trong bài tập nói: bé nói, Kem nhại xong thì khen rồi sang từ mới. Không chấm đúng sai.
  const was = useRef(mode);
  useEffect(() => {
    const said = was.current === 'talk' && mode === 'listen';
    was.current = mode;
    if (!said || !live.current) return;
    fire(cx, H * 0.32, 'star', 8, 240);
    void tell(praise()).then(() => { if (live.current) turn(250, nextWord); });
  }, [mode, cx, H, fire, tell, turn, nextWord]);
  useEffect(() => () => { hush(); if (press.current) clearTimeout(press.current.t); }, []);

  const w = wide ? 380 : 282, x = cx - w / 2, y = wide ? H - 598 : H - 626, k = w / 300;
  /** Chọn giọng thì Kem kêu thử ngay bằng giọng đó. */
  const tryVoice = (v: Voice) => {
    setVoice(v);
    if (down.current || voice.mode === 'talk') { void sfx('tap'); return; }
    const { sound, pose, ms } = TRY[v];
    void sfx(sound); chew(2, ms); setAct({ eyes: 'happy', pose }); later(ms * 4 + 300, () => setAct(null));
    fire(cx, y + 60 * k, ICON[v], 5, 200);
  };
  /** Mỗi bộ phận một kiểu phản ứng. */
  const poke = (px: number, py: number) => {
    const spot = spotAt(px, py);
    if (!spot || down.current) return;
    const { part, side } = spot, X = x + px * k, Y = y + py * k;
    const ko = (part === 'face' || part === 'top') && combo.current.add(Date.now());
    const kind = ko ? 'ko' : part;
    const act = (eyes: Eyes, mouth: Mouth, ms: number, pose: Pose = 'idle') => { setAct({ eyes, mouth, pose }); later(ms, () => setAct(null)); };
    // Đang nhại giọng thì miệng để dành cho câu nói.
    const cry = (sound: Sound, chews: number) => { void sfx(sound); if (chews && voice.mode !== 'talk') chew(chews, 110); };
    thump(kind === 'ko' || kind === 'face' || kind === 'top'); add('fun', 2);
    setHit({ id: ++hits.current, kind, side });
    if (part !== 'nose') setPow({ id: hits.current, x: X, y: Y, big: part === 'face' || part === 'top' });
    switch (kind) {
      case 'face': void sfx('slap'); cry('ouch', 2); fire(X, Y, 'star', 4); act('squint', 'o', 850); break;
      case 'top': void sfx('bonk'); cry('oof', 1); fire(cx, y + 30 * k, 'star', 4, 160); act('squint', 'o', 750); break;
      case 'nose': cry('sneeze', 0); act('squint', 'o', 1000); next(480, () => { chew(1, 130); fire(cx, y + 175 * k, 'drop', 7, 130); }); break;
      case 'ear': cry('mew', 1); act('up', 'smile', 800); break;
      case 'belly': void sfx('oof'); next(170, () => cry('giggle', 4)); act('happy', 'open', 1150, 'hold'); fire(cx, y + 230 * k, 'heart', 4); break;
      case 'hand': void sfx('slap'); next(150, () => { cry('yay', 2); fire(cx + side * 105 * k, y + 130 * k, 'star', 6); }); act('happy', 'open', 1100); break;
      case 'foot': cry('ouch', 3); act('squint', 'o', 1150); break;
      case 'tail': cry('ouch', 2); act('up', 'o', 260); next(200, () => act('squint', 'o', 800, 'up')); fire(X, Y, 'star', 4); break;
      case 'ko':
        down.current = true;
        void sfx('slap'); void sfx('dizzy'); fire(X, Y, 'star', 10, 200); act('dizzy', 'o', 6000);
        next(650, () => { void sfx('thud'); thump(true); next(850, () => {
          // Bật dậy cười khanh khách, để bé biết Kem không sao.
          down.current = false; cry('giggle', 4); fire(cx, y + 60 * k, 'heart', 9, 220); act('happy', 'open', 1300, 'up');
        }); });
    }
  };
  /** Vuốt ve: đầu nghiêng theo tay, kêu gừ gừ, bay tim. Vuốt bụng thì nhột. */
  const stroke = (px: number, py: number) => {
    if (down.current) return;
    const spot = spotAt(px, py);
    if (!spot) return;
    const now = Date.now(), tickle = spot.part === 'belly' || spot.part === 'foot';
    if (py < 215) lean.value = withTiming(Math.max(-9, Math.min(9, (px - 150) / 10)), { duration: 160 });
    setAct({ eyes: 'happy', mouth: tickle ? 'open' : 'smile', pose: tickle ? 'hold' : 'idle' });
    later(700, () => setAct(null));
    if (now - petted.current < (tickle ? 760 : 1400)) return;
    petted.current = now;
    buzz(); void sfx(tickle ? 'giggle' : 'purr'); add('fun', 2); fire(x + px * k, y + py * k - 20, 'heart', 3);
    if (tickle && voice.mode !== 'talk') chew(3, 110);
  };
  const spotOf = (e: GestureResponderEvent): [number, number] => [(e.nativeEvent.pageX / s - x) / k, (e.nativeEvent.pageY / s - y) / k];
  const finger = {
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e: GestureResponderEvent) => {
      const [a, b] = spotOf(e);
      // Chờ một nhịp ngắn để biết bé gõ hay vuốt.
      const f = { a, b, last: [a, b] as [number, number], path: 0, done: false, t: setTimeout(() => { f.done = true; pokeNow.current(a, b); }, 130) };
      press.current = f;
    },
    onResponderMove: (e: GestureResponderEvent) => {
      const f = press.current;
      if (!f) return;
      const p = spotOf(e);
      f.path += Math.hypot(p[0] - f.last[0], p[1] - f.last[1]); f.last = p;
      if (f.path < 16) return;
      clearTimeout(f.t); f.done = true; stroke(p[0], p[1]);
    },
    onResponderRelease: () => {
      const f = press.current;
      press.current = null; lean.value = withSpring(0, { stiffness: 120, damping: 12 });
      if (f && !f.done) { clearTimeout(f.t); poke(f.a, f.b); }
    },
    onResponderTerminate: () => { if (press.current) clearTimeout(press.current.t); press.current = null; lean.value = withTiming(0); },
  };
  pokeNow.current = poke;
  const talking = mode === 'talk';
  const look = LOOK[mode];
  const vb = wide ? 72 : 56;
  return (
    <>
      <Scenery />
      <Cat x={x} y={y} w={w} outfit={outfit} talk={mouth} hit={hit} lean={lean}
        eyes={act?.eyes ?? (talking ? 'happy' : 'open')} mouth={act?.mouth} pose={act?.pose ?? (talking ? 'up' : (mode === 'listen' || mode === 'hear' ? 'ear' : 'idle'))} />
      <View {...finger} accessible accessibilityRole="image" accessibilityLabel="Mèo Kem"
        style={{ position: 'absolute', left: (x + 20 * k) * s, top: y * s, width: 280 * k * s, height: 392 * k * s, touchAction: 'none' } as ViewStyle} />
      <Falling near />
      {phone && <At x={W - 14 - 64} y={top + 62} z={6}><Btn label="Tủ đồ" w={64} onPress={() => router.navigate('/wear')}><Icon name="wear" size={42} /></Btn></At>}
      <ThemePicker />
      {pow && <Pow key={pow.id} {...pow} />}
      <At x={cx - 150} y={wide ? H - 106 : H - 250}>
        <Pressable accessibilityRole="button" accessibilityLabel={look.text}
          onPress={() => { buzz(); if (mode === 'off') void voice.start(true).then((ok) => setBlocked(!ok)); }}
          style={[{ height: 72 * s, width: 300 * s, borderRadius: 36 * s, paddingLeft: 8 * s, paddingRight: 22 * s, backgroundColor: look.bg, flexDirection: 'row', alignItems: 'center', gap: 12 * s }, lift]}>
          <View style={{ width: 56 * s, height: 56 * s, borderRadius: 28 * s, backgroundColor: look.disc, alignItems: 'center', justifyContent: 'center' }}><Icon name="mic" size={30} color={look.mic} /></View>
          <T size={blocked && mode === 'off' ? 15 : 19} color={look.fg} style={{ flex: 1 }}>{blocked && mode === 'off' ? 'Micro đang tắt. Bật trong Cài đặt nhé!' : look.text}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 * s, height: 34 * s }}>{BARS.map((b, i) => <Bar key={i} k={b} level={level} color={look.bar} />)}</View>
        </Pressable>
      </At>
      <At x={wide ? 32 : (W - vb * 4 - 52) / 2} y={wide ? H - 36 - vb : H - 110 - vb} style={{ flexDirection: 'row', gap: 12 * s }}>
        {(Object.keys(VOICES) as Voice[]).map((v) => (
          <Btn key={v} label={VOICES[v].name} w={vb} quiet on={kind === v} bg={kind === v ? C.yellow : C.cream} onPress={() => tryVoice(v)}><Icon name={ICON[v]} size={vb * 0.64} /></Btn>
        ))}
        <Btn label="Tập nói" w={vb} on={!!lesson} bg={lesson ? C.yellow : '#FFFFFF'} style={{ marginLeft: 16 * s }} onPress={startLesson}><Icon name="book" size={vb * 0.64} /></Btn>
      </At>
      {lesson && <WordCard word={lesson.words[lesson.at]} at={lesson.at} of={lesson.words.length} onPress={() => void tell(lesson.words[lesson.at].word)} onNext={nextWord} />}
      <Sparks items={sparks} />
    </>
  );
}
