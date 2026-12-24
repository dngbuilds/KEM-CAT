/** Ông già Noel phát quà: chạm hộp cho nó rung, hộp bung nắp, món quà bay ra giữa màn pháo hoa. */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { C, E, G, P, R, star } from '../art/draw';
import { PRIZES, SANTA, giftWrap, type Prize } from '../art/prizes';
import { SPRITES } from '../art/themes';
import { hush, ready, say } from '../audio/say';
import { sfx } from '../audio/sfx';
import { REST_MS, voice } from '../audio/voice';
import { Bag } from '../bag';
import { SANTA_SAYS, gotPrize } from '../lines';
import { sayEnglish } from '../english';
import { HELLO_SANTA, THANK_SANTA } from '../lessons';
import { PRIZE_IDS, RARE } from '../prizeNames';
import { useGame } from '../store';
import { Cat } from '../ui/Cat';
import { Confetti, Fireworks, PALETTES, SHAPES, type Shell } from '../ui/Fireworks';
import { useMouth, useTimer } from '../ui/hooks';
import { Btn, HandHint, Icon, T, buzz, lift, thump } from '../ui/kit';
import { Falling } from '../ui/Scenery';
import { Spin3D } from '../ui/Spin3D';
import { At, Backdrop, useStage } from '../ui/stage';
import { GameBar } from './shell';
import { Toy } from './Toy';

const night = (w: number, h: number) => {
  const g = h * 0.62, pine = (x: number, y: number, z: number) => G(`translate(${x} ${y}) scale(${z})`, P('M0 -90L34 -44H20L44 -4H-44L-20 -44H-34Z', '#24507A') + P('M0 -90L14 -70H-14ZM-24 -26L-12 -38L0 -26L12 -38L24 -26L20 -32H-20Z', '#EAF4FF'));
  const home = (x: number, y: number, z: number) => G(`translate(${x} ${y}) scale(${z})`, R(-40, -50, 80, 56, '#6B4A7E', 4) + P('M-54 -46L0 -92L54 -46Z', '#EAF4FF') + R(-24, -36, 18, 18, '#FFD978', 3) + R(8, -36, 18, 18, '#FFD978', 3) + R(-8, -22, 16, 28, '#4A3160', 3) + R(20, -96, 12, 26, '#4A3160', 2));
  return R(0, 0, w, h, '#1D2560') + E(w / 2, h * 0.5, w * 0.95, h * 0.36, '#3A3F8F', 'opacity="0.6"')
    + Array.from({ length: 46 }, (_, i) => E((i * 137.5) % w, (i * 71.3) % (g * 0.92), 1 + (i % 3) * 0.7, 1 + (i % 3) * 0.7, '#FFFFFF', `opacity="${0.45 + (i % 4) * 0.15}"`)).join('')
    + G(`translate(${w * 0.84} ${h * 0.17})`, P('M6 -34A34 34 0 1 1 -32 12A28 28 0 0 0 6 -34Z', '#FFF3C4'))
    + P(`M0 ${g - 30}C${w * 0.2} ${g - 80} ${w * 0.4} ${g - 66} ${w * 0.56} ${g - 34}C${w * 0.72} ${g - 74} ${w * 0.9} ${g - 70} ${w} ${g - 40}V${h}H0Z`, '#A9C4EC')
    + pine(w * 0.08, g - 30, 0.8) + pine(w * 0.2, g - 44, 0.6) + home(w * 0.44, g - 32, 0.72) + pine(w * 0.93, g - 34, 0.85) + pine(w * 0.72, g - 40, 0.55)
    + P(`M0 ${g + 30}C${w * 0.25} ${g - 16} ${w * 0.6} ${g + 8} ${w} ${g + 26}V${h}H0Z`, '#E3EEFC') + P(`M0 ${h * 0.82}C${w * 0.3} ${h * 0.78} ${w * 0.7} ${h * 0.86} ${w} ${h * 0.8}V${h}H0Z`, '#FFFFFF');
};
const WRAPS = ([['#E8404F', '#A32232', C.yellow], ['#F27FA4', '#C9447A', '#FFFFFF'], ['#2E9E6B', '#1F6A48', '#FF5C6E'], ['#4A90E2', '#2C62AB', '#FFE27A'], ['#8E6BD6', '#6245A8', '#8CF0DC']] as const).map(([a, b, c]) => giftWrap(a, b, c));
const GOLDEN = giftWrap('#FFC93C', '#D99400', '#E8404F');
const RAYS = Array.from({ length: 14 }, (_, i) => P('M0 0L-24 -200H24Z', i % 2 ? '#FFE27A' : '#FFFFFF').replace('/>', `transform="rotate(${(i * 360) / 14})" opacity="${i % 2 ? 0.5 : 0.32}"/>`)).join('');
/** Mỗi món chỉ ra một lần cho đến khi đủ bộ. */
const bag = new Bag(PRIZE_IDS);

function Papa({ x, y, w, talk, joy }: { x: number; y: number; w: number; talk: SharedValue<number>; joy: boolean }) {
  const { s } = useStage();
  const k = (w / 220) * s, box = { position: 'absolute' as const, left: 0, top: 0 };
  const wave = useSharedValue(0), breath = useSharedValue(0), pop = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    pop.value = withSpring(1, { damping: 10, stiffness: 120 });
    breath.value = withRepeat(withTiming(1, { duration: 1300, easing: ease }), -1, true);
    return () => cancelAnimation(breath);
  }, [pop, breath]);
  useEffect(() => {
    wave.value = withRepeat(withSequence(withTiming(1, { duration: joy ? 220 : 480, easing: Easing.inOut(Easing.sin) }), withTiming(-0.6, { duration: joy ? 220 : 480, easing: Easing.inOut(Easing.sin) })), -1, true);
    return () => cancelAnimation(wave);
  }, [wave, joy]);
  const all = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - pop.value) * 260 * k }, { scaleY: 1 + 0.015 * breath.value }] }));
  const arm = useAnimatedStyle(() => ({ transform: [{ rotate: `${wave.value * 13}deg` }] }));
  const head = useAnimatedStyle(() => ({ transform: [{ rotate: `${wave.value * 2.5}deg` }, { translateY: -3 * talk.value * k }] }));
  const lips = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.35 + 1.1 * talk.value }] }));
  const layer = (body: string) => <Art body={body} vb="-10 -40 220 300" w={220 * k} h={300 * k} />;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x * s, top: y * s, width: 220 * k, height: 300 * k }}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 100%' }, all]}>
        <Animated.View style={[box, { width: 220 * k, height: 300 * k, transformOrigin: '77% 60%' }, arm]}>{layer(SANTA.arm)}</Animated.View>
        <View style={box}>{layer(SANTA.body)}</View>
        <Animated.View style={[box, { width: 220 * k, height: 300 * k, transformOrigin: '50% 66%' }, head]}>
          {layer(SANTA.head)}
          <Animated.View style={[box, { width: 220 * k, height: 300 * k, transformOrigin: '50% 50%' }, lips]}>{layer(G('translate(0 -10)', SANTA.mouth))}</Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
/** Xe tuần lộc bay ngang trời lúc mở màn. */
function Sleigh() {
  const { W, s, wide } = useStage();
  const p = useSharedValue(0), a = SPRITES.sleigh, w = wide ? 420 : 250;
  useEffect(() => { p.value = withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }); }, [p]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: (-w - 20 + (W + w + 40) * p.value) * s }, { translateY: (150 - 90 * Math.sin(p.value * Math.PI)) * s }, { rotate: `${-10 * Math.cos(p.value * Math.PI)}deg` }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Art body={a.body} vb={a.vb} w={w * s} h={((w * a.h) / a.w) * s} /></Animated.View>;
}
function Gift({ x, y, w, taps, open, wrap }: { x: number; y: number; w: number; taps: number; open: boolean; wrap: ReturnType<typeof giftWrap> }) {
  const { s } = useStage();
  const drop = useSharedValue(-1), shake = useSharedValue(0), grow = useSharedValue(0), lid = useSharedValue(0), idle = useSharedValue(0);
  useEffect(() => {
    drop.value = withTiming(0, { duration: 620, easing: Easing.bounce });
    idle.value = withDelay(900, withRepeat(withSequence(withTiming(1, { duration: 130 }), withTiming(-1, { duration: 130 }), withTiming(0, { duration: 130 }), withDelay(1300, withTiming(0, { duration: 10 }))), -1));
    return () => cancelAnimation(idle);
  }, [drop, idle]);
  useEffect(() => {
    if (!taps) return;
    shake.value = withSequence(...[1, -1, 0.9, -0.9, 0.6, -0.6, 0].map((v) => withTiming(v * (0.6 + taps * 0.5), { duration: 62 })));
    grow.value = withSequence(withTiming(1, { duration: 120 }), withSpring(0, { damping: 6, stiffness: 180 }));
  }, [taps, shake, grow]);
  useEffect(() => { if (open) lid.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }); }, [open, lid]);
  const box = useAnimatedStyle(() => ({ transform: [{ translateY: drop.value * 620 * s }, { rotate: `${shake.value * 9 + idle.value * 3}deg` }, { scaleX: 1 + 0.1 * grow.value }, { scaleY: 1 - 0.12 * grow.value }] }));
  const top = useAnimatedStyle(() => ({ opacity: 1 - Math.max(0, lid.value - 0.7) / 0.3, transform: [{ translateX: 150 * lid.value * s }, { translateY: (-330 * lid.value + 200 * lid.value * lid.value) * s }, { rotate: `${220 * lid.value}deg` }] }));
  const h = w * 0.95;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x * s, top: y * s, width: w * s, height: h * s, transformOrigin: '50% 100%' }, box]}>
      <Art body={(open ? E(100, 72, 84, 10, '#5A1A2A') : '') + wrap.box} vb="0 0 200 190" w={w * s} h={h * s} />
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 30%' }, top]}><Art body={wrap.lid} vb="0 0 200 190" w={w * s} h={h * s} /></Animated.View>
    </Animated.View>
  );
}
/** Món quà bay từ hộp lên, xoay một vòng rồi lơ lửng giữa hào quang. */
function Reveal({ prize, x, y, from, size, rare }: { prize: Prize; x: number; y: number; from: number; size: number; rare: boolean }) {
  const { s } = useStage();
  const p = useSharedValue(0), bob = useSharedValue(0);
  useEffect(() => {
    p.value = withSpring(1, { damping: 9, stiffness: 70 });
    bob.value = withDelay(900, withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(bob);
  }, [p, bob]);
  const [, , a, b] = prize.vb.split(' ').map(Number), k = Math.min(size / a, size / b) * s;
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: ((from - y) * (1 - p.value) - 9 * bob.value) * s }, { scale: 0.1 + 0.9 * p.value }, { rotate: `${(1 - Math.min(1, p.value)) * -360 + (bob.value - 0.5) * 6}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: (x - size * 0.68) * s, top: (y - size * 0.68) * s, width: size * 1.36 * s, height: size * 1.36 * s, borderRadius: size * s, backgroundColor: rare ? '#FFF1B8' : '#FFF8E8', alignItems: 'center', justifyContent: 'center' }, st]}>
      <Spin3D body={prize.art} vb={prize.vb} w={a * k} h={b * k} label={`Xoay ${prize.name}`} onTap={() => void say(sayEnglish(prize.id))} />
    </Animated.View>
  );
}
/** Hào quang xoay chậm phía sau. */
function Halo({ x, y, size }: { x: number; y: number; size: number }) {
  const { s } = useStage();
  const p = useSharedValue(0), spin = useSharedValue(0);
  useEffect(() => {
    p.value = withSpring(1, { damping: 9, stiffness: 70 });
    spin.value = withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1);
    return () => cancelAnimation(spin);
  }, [p, spin]);
  const st = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value), transform: [{ scale: p.value }, { rotate: `${spin.value}deg` }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (x - size / 2) * s, top: (y - size / 2) * s }, st]}><Art body={RAYS} vb="-200 -200 400 400" w={size * s} h={size * s} /></Animated.View>;
}

const Cell = memo(function Cell({ id, w, got, onOpen }: { id: string; w: number; got: boolean; onOpen: (id: string) => void }) {
  const { s } = useStage(), z = PRIZES[id], [, , a, b] = z.vb.split(' ').map(Number), k = Math.min((w - 20) / a, (w - 20) / b) * s;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={got ? z.name : 'Quà chưa mở'} disabled={!got} onPress={() => { buzz(); onOpen(id); }}
      style={{ width: w * s, height: w * s, margin: 5 * s, borderRadius: 20 * s, backgroundColor: got ? '#FFFFFF' : '#EADFCB', alignItems: 'center', justifyContent: 'center' }}>
      {got ? <Art body={z.art} vb={z.vb} w={a * k} h={b * k} /> : <T size={w * 0.42} heavy color="#C9B89A">?</T>}
    </Pressable>
  );
});
/** Tủ quà: những món bé đã nhận. Chạm vào để xem 3D và chơi. */
function Shelf({ gifts, onOpen, onClose }: { gifts: string[]; onOpen: (id: string) => void; onClose: () => void }) {
  const { W, H, wide, s } = useStage();
  const cols = wide ? 8 : 4, cw = wide ? 88 : 72, bw = cols * (cw + 10) + 28, bh = H - (wide ? 150 : 210);
  const list = useMemo(() => [...gifts].reverse().concat(PRIZE_IDS.filter((i) => !gifts.includes(i))), [gifts]);
  return (
    <Animated.View entering={FadeIn.duration(160)} style={[StyleSheet.absoluteFill, { zIndex: 60 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,16,60,0.6)' }]} />
      <At x={(W - bw) / 2} y={(H - bh) / 2 + 20} w={bw} h={bh} style={{ backgroundColor: C.cream, borderRadius: 36 * s, padding: 14 * s }}>
        <FlatList data={list} key={cols} numColumns={cols} keyExtractor={(i) => i} initialNumToRender={cols * 7} showsVerticalScrollIndicator={false} renderItem={({ item }) => <Cell id={item} w={cw} got={gifts.includes(item)} onOpen={onOpen} />} />
      </At>
      <At x={(W + bw) / 2 - 50} y={(H - bh) / 2 - 8}><Btn label="Đóng tủ quà" w={56} bg={C.yellow} onPress={onClose}><T size={28} heavy>×</T></Btn></At>
    </Animated.View>
  );
}

const TAPS = 3;
let serial = 0;
export function Santa({ onExit }: { onExit: () => void }) {
  const { W, H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), gifts = useGame((g) => g.gifts), gift = useGame((g) => g.gift), add = useGame((g) => g.add);
  const [toy, setToy] = useState<string | null>(null);
  const next = useCallback(() => {
    if (useGame.getState().gifts.length >= PRIZE_IDS.length) useGame.getState().emptyGifts(); // Đủ bộ rồi thì chơi lại từ đầu.
    const have = new Set(useGame.getState().gifts); return PRIZES[bag.draw((id) => !have.has(id))];
  }, []);
  const [round, setRound] = useState(0);
  const [prize, setPrize] = useState(next);
  const [phase, setPhase] = useState<'arrive' | 'box' | 'open'>('arrive');
  const [taps, setTaps] = useState(0);
  const [shells, setShells] = useState<Shell[]>([]);
  const [shelf, setShelf] = useState(false), [hint, setHint] = useState(false), [can, setCan] = useState(false);
  const [hop, setHop] = useState(0);
  const [talk, chew] = useMouth(), [meow, purr] = useMouth();
  const step = useTimer(), nudge = useTimer(), speak = useTimer(), booms = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** Lượt đang mừng; -1 khi bé đã chuyển sang việc khác. */
  const now = useRef(-1);
  /** Bé còn ở màn này không: câu nói xong sau khi đã rời thì thôi. */
  const here = useRef(true);
  const rare = RARE.includes(prize.id), no = PRIZE_IDS.indexOf(prize.id);

  const papa = useCallback((text: string) => { chew(Math.ceil(text.length / 5), 130); return say(text); }, [chew]);
  /** Kem chào và cảm ơn ông, để bé nghe quen mà nói theo. */
  const kem = useCallback((text: string) => { purr(Math.ceil(text.length / 5), 130); return say(text); }, [purr]);
  const offer = useCallback((line: string) => { setPhase('box'); setTaps(0); void sfx('boing'); speak(500, () => void papa(line)); nudge(3200, () => setHint(true)); }, [papa, speak, nudge]);
  useEffect(() => {
    here.current = true;
    voice.restMs = 1200;
    ready(SANTA_SAYS.hello, SANTA_SAYS.tap, gotPrize(prize.id));
    void sfx('jingle'); step(1500, () => void papa(SANTA_SAYS.hello).then(() => { if (here.current) void kem(HELLO_SANTA).then(() => step(100, () => offer(SANTA_SAYS.tap))); }));
    const list = booms.current;
    return () => { here.current = false; voice.restMs = REST_MS; hush(); list.forEach(clearTimeout); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shoot = useCallback((list: Omit<Shell, 'id'>[]) => {
    setShells((old) => [...old.slice(-10), ...list.map((b) => ({ ...b, id: ++serial }))]);
    booms.current = [...booms.current.slice(-20), ...list.map((b) => setTimeout(() => { void sfx('boom'); buzz(); }, b.delay + 420))];
  }, []);
  /** Món nào cũng có màn pháo hoa riêng: hình và màu tính theo số thứ tự của món. */
  const show = () => {
    const main = SHAPES[no % 7], other = SHAPES[(no + 1 + Math.floor(no / 7)) % 7], n = rare ? 12 : 8, big = wide ? 380 : 270;
    shoot(Array.from({ length: n }, (_, i) => {
      const last = i === n - 1, side = i % 2 ? 1 : -1;
      return {
        x: last ? cx : cx + side * W * (0.18 + 0.26 * Math.random()), y: last ? H * 0.24 : H * (0.12 + 0.3 * Math.random()),
        size: last ? big * 1.5 : big * (0.6 + 0.4 * Math.random()), shape: last || i % 3 === 0 ? main : other, colors: PALETTES[(no + i * (rare ? 1 : 2)) % PALETTES.length], delay: last ? n * 330 + 250 : i * 330,
      };
    }));
  };
  const tapBox = () => {
    if (phase !== 'box') return;
    setHint(false); nudge(3500, () => setHint(true));
    const n = taps + 1;
    setTaps(n); setHop((v) => v + 1); thump(n > 1);
    if (n < TAPS) { void sfx(n === 1 ? 'bonk' : 'drum'); return; }
    nudge(0, () => {}); speak(0, () => {}); hush(); now.current = round; setPhase('open'); setCan(false);
    void sfx('tada'); gift(prize.id); add('fun', 12); purr(4, 160); show();
    const line = `${rare ? `${SANTA_SAYS.rare} ` : ''}${gotPrize(prize.id)}`;
    const full = useGame.getState().gifts.length >= PRIZE_IDS.length;
    speak(900, () => void papa(line).then(() => { if (!full && round % 3 === 0 && now.current === round && here.current) void kem(THANK_SANTA); if (full && here.current && useGame.getState().gifts.length) { void sfx('win'); show(); speak(300, () => void papa(SANTA_SAYS.full)); } }));
    step(2300, () => setCan(true));
  };
  const again = () => {
    now.current = -1; hush(); booms.current.forEach(clearTimeout); booms.current = [];
    const p = next();
    ready(SANTA_SAYS.again, gotPrize(p.id));
    setShells([]); setPrize(p); setRound((r) => r + 1); setHint(false);
    offer(round % 3 === 0 ? SANTA_SAYS.again : SANTA_SAYS.tap);
  };
  /** Chạm lên trời lúc đang mừng thì bắn thêm một quả pháo ở đó. */
  const sky = (e: GestureResponderEvent) => {
    if (phase !== 'open') return;
    const i = ++serial;
    shoot([{ x: e.nativeEvent.pageX / s, y: e.nativeEvent.pageY / s, size: wide ? 300 : 210, shape: SHAPES[i % 7], colors: PALETTES[i % PALETTES.length], delay: 0 }]);
  };

  const wrap = useMemo(() => (rare ? GOLDEN : WRAPS[round % WRAPS.length]), [round, rare]);
  const pw = wide ? 300 : 176, kw = wide ? 270 : 158, ground = wide ? H - 130 : H * 0.62 + 70;
  const bw = wide ? 270 : 220, bx = cx - bw / 2, by = H - (wide ? 60 : 130) - bw * 0.95;
  const size = wide ? 220 : 168, py = wide ? H * 0.4 : H * 0.36, open = phase === 'open';
  return (
    <>
      <Backdrop draw={night} raw />
      <Pressable accessible={false} onPress={sky} style={StyleSheet.absoluteFill} />
      <Falling as="noel" />
      {phase === 'arrive' && <Sleigh />}
      {open && <Halo key={`h${round}`} x={cx} y={py} size={size * (rare ? 2.9 : 2.3)} />}
      <Fireworks shells={shells} />
      <Papa x={wide ? cx - 480 : 6} y={ground - pw * 1.36} w={pw} talk={talk} joy={open} />
      <Cat x={wide ? cx + 210 : W - kw - 14} y={ground - kw * 1.3} w={kw} outfit={outfit} bounce={hop} talk={meow} eyes={open ? 'happy' : phase === 'box' && taps ? 'up' : 'open'} mouth={open ? 'open' : 'smile'} pose={open ? 'up' : taps ? 'hold' : 'idle'} />
      {phase !== 'arrive' && <Gift key={round} x={bx} y={by} w={bw} taps={taps} open={open} wrap={wrap} />}
      {open && <Reveal key={`r${round}`} prize={prize} x={cx} y={py} from={by + 60} size={size} rare={rare} />}
      {open && <Confetti key={`c${round}`} n={rare ? 54 : 34} />}
      {open && (
        <At x={cx - 190} y={py + size * 0.76} w={380} z={12} style={{ alignItems: 'center' }}>
          <Animated.View entering={FadeIn.delay(700).duration(250)} style={[{ backgroundColor: rare ? C.yellow : C.cream, borderRadius: 30 * s, paddingHorizontal: 24 * s, paddingVertical: 4 * s, flexDirection: 'row', alignItems: 'center', gap: 8 * s }, lift]}>
            {rare && <Icon name="star" size={28} />}<T size={wide ? 38 : 28} heavy color={C.rose}>{prize.name[0].toUpperCase() + prize.name.slice(1)}</T>{rare && <Icon name="star" size={28} />}
          </Animated.View>
        </At>
      )}
      {phase === 'box' && <Pressable accessibilityRole="button" accessibilityLabel="Hộp quà" onPress={tapBox} style={{ position: 'absolute', left: (bx - 10) * s, top: (by - 10) * s, width: (bw + 20) * s, height: bw * s, zIndex: 10 }} />}
      {phase === 'box' && hint && <HandHint from={[cx + 60, by + bw * 0.95]} to={[cx + 10, by + bw * 0.5]} />}
      {open && can && (
        <At x={cx - 120} y={by + bw * 0.42} w={240} z={14}>
          <Animated.View entering={FadeIn.duration(200)} style={{ flexDirection: 'row', justifyContent: 'center', gap: 22 * s }}>
            <Btn label="Chơi với quà" w={92} onPress={() => { now.current = -1; hush(); speak(0, () => {}); setToy(prize.id); }}><Icon name={prize.gear ? 'wear' : 'game'} size={56} /></Btn>
            <Btn label="Mở quà nữa" w={92} bg={C.yellow} onPress={again}><Art body={NEXT} vb="0 0 200 190" w={64 * s} h={61 * s} /></Btn>
          </Animated.View>
        </At>
      )}
      <GameBar onExit={onExit}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Tủ quà, có ${gifts.length} trên ${PRIZE_IDS.length} món`} onPress={() => { buzz(); void sfx('tap'); now.current = -1; hush(); setShelf(true); }}
          style={[{ height: 56 * s, borderRadius: 28 * s, backgroundColor: C.cream, paddingHorizontal: 18 * s, flexDirection: 'row', alignItems: 'center', gap: 8 * s }, lift]}>
          <Art body={NEXT} vb="0 0 200 190" w={34 * s} h={32 * s} /><T size={24} heavy>{gifts.length}/{PRIZE_IDS.length}</T>
        </Pressable>
      </GameBar>
      {shelf && <Shelf gifts={gifts} onOpen={setToy} onClose={() => { hush(); setShelf(false); }} />}
      {toy && <Toy prize={PRIZES[toy]} onClose={() => setToy(null)} />}
    </>
  );
}
const NEXT = WRAPS[0].box + WRAPS[0].lid + star(170, 30, 1.6);
