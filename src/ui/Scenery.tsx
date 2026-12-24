/** Khung cảnh phòng khách: nền theo mùa, tuyết rơi, đồ vật cử động và chạm được. */
import { useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, useAnimatedStyle, useFrameCallback, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { C } from '../art/draw';
import { giftWrap } from '../art/prizes';
import { SCENES, SPRITES, THEMES, type SpriteId, type Theme } from '../art/themes';
import { sfx } from '../audio/sfx';
import type { Sound } from '../audio/synth';
import { useGame } from '../store';
import { Btn, buzz, Icon, lift, T } from './kit';
import { At, Backdrop, useStage, useTheme } from './stage';

const rnd = (i: number, n: number) => { const x = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return x - Math.floor(x); };
const Pict = memo(function Pict({ id, w }: { id: SpriteId; w: number }) {
  const { s } = useStage();
  const p = SPRITES[id];
  return <Art body={p.body} vb={p.vb} w={w * s} h={((w * p.h) / p.w) * s} />;
});

// ---------- Hạt rơi: tuyết, cánh hoa, tim, đom đóm ----------
type Kind = { ids: SpriteId[]; size: [number, number]; speed: number; sway: number; spin: number; up?: boolean };
const FALL: Partial<Record<Theme, Kind>> = {
  noel: { ids: ['flake'], size: [7, 22], speed: 62, sway: 22, spin: 60 },
  tet: { ids: ['petal', 'petal', 'mai'], size: [11, 19], speed: 48, sway: 34, spin: 120 },
  moon: { ids: ['fly'], size: [14, 26], speed: 16, sway: 30, spin: 0, up: true },
  candy: { ids: ['heart', 'star'], size: [13, 22], speed: 36, sway: 24, spin: 40 },
};
const Flake = memo(function Flake({ i, t, kind, near }: { i: number; t: SharedValue<number>; kind: Kind; near: boolean }) {
  const { W, H, s } = useStage();
  const z = rnd(i, near ? 11 : 1), size = (kind.size[0] + (kind.size[1] - kind.size[0]) * z) * (near ? 1.35 : 1);
  const x0 = rnd(i, 2) * W, ph = rnd(i, 3), v = kind.speed * (0.6 + 0.7 * z), span = H + 60, a = rnd(i, 4) * 6.28, dir = rnd(i, 5) < 0.5 ? -1 : 1;
  const st = useAnimatedStyle(() => {
    const p = (ph + (t.value * v) / span) % 1, y = (kind.up ? 1 - p : p) * span - 30;
    return {
      opacity: kind.up ? 0.25 + 0.75 * Math.abs(Math.sin(t.value * 1.6 + a)) : 0.95,
      transform: [{ translateX: (x0 + kind.sway * Math.sin(t.value * 0.9 + a)) * s }, { translateY: y * s }, { rotate: `${dir * kind.spin * t.value + a * 57}deg` }],
    };
  });
  // Hạt tuyết nhỏ chỉ cần một chấm tròn, nhẹ máy hơn hình vẽ.
  const dot = kind.ids[0] === 'flake' && z < 0.66;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, st]}>
      {dot ? <View style={{ width: size * 0.7 * s, height: size * 0.7 * s, borderRadius: size * s, backgroundColor: '#FFFFFF' }} /> : <Pict id={kind.ids[i % kind.ids.length]} w={size} />}
    </Animated.View>
  );
});
/** near: ít hạt, to hơn, bay phía trước mèo. */
export function Falling({ near = false, as }: { near?: boolean; as?: Theme }) {
  const own = useTheme(), theme = as ?? own, { wide } = useStage();
  const kind = FALL[theme];
  const t = useSharedValue(0);
  useFrameCallback((f) => { t.value += Math.min(50, f.timeSincePreviousFrame ?? 16) / 1000; }, !!kind);
  if (!kind) return null;
  const n = Math.round((near ? 7 : 24) * (wide ? 1.6 : 1) * (theme === 'noel' ? 1.3 : 0.7));
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', zIndex: near ? 3 : 0 }]}>{Array.from({ length: n }, (_, i) => <Flake key={`${theme}${i}`} i={near ? i + 100 : i} t={t} kind={kind} near={near} />)}</View>;
}

// ---------- Cử động ----------
/** Đung đưa quanh đầu dây treo. */
function Swing({ children, deg = 6, ms = 1700 }: { children: ReactNode; deg?: number; ms?: number }) {
  const a = useSharedValue(-1);
  useEffect(() => { a.value = withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }), -1, true); return () => cancelAnimation(a); }, [a, ms]);
  const st = useAnimatedStyle(() => ({ transform: [{ rotate: `${a.value * deg}deg` }] }));
  return <Animated.View style={[{ transformOrigin: '50% 0%' }, st]}>{children}</Animated.View>;
}
function Spin({ children, ms }: { children: ReactNode; ms: number }) {
  const a = useSharedValue(0);
  useEffect(() => { a.value = withRepeat(withTiming(360, { duration: ms, easing: Easing.linear }), -1); return () => cancelAnimation(a); }, [a, ms]);
  const st = useAnimatedStyle(() => ({ transform: [{ rotate: `${a.value}deg` }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, st]}>{children}</Animated.View>;
}
function Blink({ children, ms, delay = 0 }: { children: ReactNode; ms: number; delay?: number }) {
  const a = useSharedValue(0);
  useEffect(() => { a.value = withDelay(delay, withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.quad) }), -1, true)); return () => cancelAnimation(a); }, [a, ms, delay]);
  const st = useAnimatedStyle(() => ({ opacity: a.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, st]}>{children}</Animated.View>;
}
/** Đi ngang qua màn rồi nghỉ một lúc. */
function Cross({ id, w, y, ms, rest = 0, delay = 0, wave = 6, from = 0 }: { id: SpriteId; w: number; y: number; ms: number; rest?: number; delay?: number; wave?: number; from?: number }) {
  const { W, s } = useStage();
  const p = useSharedValue(from), b = useSharedValue(0);
  useEffect(() => {
    const go = () => withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: ms, easing: Easing.linear }), withDelay(rest, withTiming(1, { duration: 0 }))), -1);
    p.value = from ? withSequence(withTiming(1, { duration: ms * (1 - from), easing: Easing.linear }), go()) : withDelay(delay, go());
    b.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => { cancelAnimation(p); cancelAnimation(b); };
  }, [p, b, ms, rest, delay, from]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: (-w - 10 + (W + w + 20) * p.value) * s }, { translateY: (y + wave * b.value) * s }, { rotate: `${(b.value - 0.5) * (wave ? 4 : 0)}deg` }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Pict id={id} w={w} /></Animated.View>;
}
/** Sóng vỗ vào bờ. */
function Waves({ y }: { y: number }) {
  const { W, s } = useStage();
  const a = useSharedValue(0);
  useEffect(() => { a.value = withRepeat(withTiming(1, { duration: 2300, easing: Easing.inOut(Easing.sin) }), -1, true); return () => cancelAnimation(a); }, [a]);
  const one = useAnimatedStyle(() => ({ transform: [{ translateX: (-40 + 30 * a.value) * s }, { translateY: 13 * a.value * s }] }));
  const two = useAnimatedStyle(() => ({ transform: [{ translateX: (-10 - 30 * a.value) * s }, { translateY: -9 * a.value * s }] }));
  const n = Math.ceil((W + 120) / 60), d = `M0 14${Array.from({ length: n }, (_, i) => `Q${i * 60 + 30} ${i % 2 ? 26 : 2} ${(i + 1) * 60} 14`).join('')}`;
  const art = (c: string, line: string) => <Art body={`<path d="${d}V60H0Z" fill="${c}"/><path d="${d}" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`} vb={`0 0 ${n * 60} 60`} w={n * 60 * s} h={60 * s} />;
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: (y - 62) * s }, two]}>{art('#4CC3D9', '#B9EEF4')}</Animated.View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: (y - 36) * s }, one]}>{art('#8FE3E3', '#FFFFFF')}</Animated.View>
    </>
  );
}
/** Pháo hoa nở rồi tan. */
function Firework({ id, x, y, w, delay }: { id: SpriteId; x: number; y: number; w: number; delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay(delay, withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) }), withDelay(1900, withTiming(1, { duration: 0 }))), -1)); return () => cancelAnimation(p); }, [p, delay]);
  const st = useAnimatedStyle(() => ({ opacity: p.value < 0.02 ? 0 : p.value < 0.8 ? 1 : (1 - p.value) * 5, transform: [{ scale: 0.1 + 0.9 * p.value }] }));
  return <At x={x - w / 2} y={y - w / 2}><Animated.View pointerEvents="none" style={st}><Pict id={id} w={w} /></Animated.View></At>;
}
/** Đồ vật bé chạm được: nhảy lên và kêu. x là giữa, y là chân. */
function Thing({ id, name, x, y, w, sound, pace = 0, flip, over }: { id: SpriteId; name: string; x: number; y: number; w: number; sound: Sound; pace?: number; flip?: boolean; over?: ReactNode }) {
  const { s } = useStage();
  const h = (w * SPRITES[id].h) / SPRITES[id].w;
  const up = useSharedValue(0), a = useSharedValue(0), turn = useSharedValue(0);
  useEffect(() => { a.value = withRepeat(withTiming(1, { duration: pace ? 2600 : 1500, easing: Easing.inOut(Easing.sin) }), -1, true); return () => cancelAnimation(a); }, [a, pace]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: pace * (a.value - 0.5) * s }, { translateY: -up.value * s }, { rotate: `${turn.value}deg` }, { scaleY: 1 + 0.018 * a.value + up.value * 0.002 }, { scaleX: flip ? -1 : 1 }] }));
  const hop = () => {
    buzz(); void sfx(sound);
    up.value = withSequence(withTiming(w * 0.28, { duration: 170, easing: Easing.out(Easing.quad) }), withSpring(0, { stiffness: 260, damping: 9 }));
    turn.value = withSequence(withTiming(-7, { duration: 90 }), withTiming(7, { duration: 130 }), withSpring(0, { stiffness: 200, damping: 7 }));
  };
  return (
    <At x={x - w / 2} y={y - h} w={w} h={h}>
      <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={hop}>
        <Animated.View pointerEvents="none" style={[{ transformOrigin: '50% 100%' }, st]}><Pict id={id} w={w} />{over}</Animated.View>
      </Pressable>
    </At>
  );
}
const Hang = ({ id, x, y = 0, w, ms }: { id: SpriteId; x: number; y?: number; w: number; ms?: number }) => <At x={x - w / 2} y={y}><Swing ms={ms}><Pict id={id} w={w} /></Swing></At>;

// ---------- Từng cảnh ----------
function Props({ theme }: { theme: Theme }) {
  const { W, H, wide, top } = useStage();
  const fy = H - (wide ? 254 : 324), g = H - (wide ? 127 : 276);
  const lit = (w: number) => <><Blink ms={700}><Pict id="lights0" w={w} /></Blink><Blink ms={700} delay={700}><Pict id="lights1" w={w} /></Blink></>;
  switch (theme) {
    case 'noel': return (
      <>
        <Cross id="sleigh" w={wide ? 330 : 190} y={wide ? 110 : top + 74} ms={9000} rest={5000} delay={600} wave={14} />
        <Thing id="xmas" name="Cây thông" x={wide ? W - 250 : W - 56} y={wide ? g - 30 : g - 24} w={wide ? 300 : 164} sound="chime" over={lit(wide ? 300 : 164)} />
        <Thing id="deer" name="Tuần lộc" x={wide ? 260 : 44} y={wide ? g - 12 : g - 6} w={wide ? 210 : 122} sound="jingle" flip />
        {wide && <Thing id="snowman" name="Người tuyết" x={100} y={g - 34} w={130} sound="giggle" />}
        <Thing id="gifts" name="Hộp quà" x={wide ? W - 330 : W - 44} y={wide ? g + 24 : g + 22} w={wide ? 130 : 76} sound="pop" />
      </>
    );
    case 'tet': return (
      <>
        <Firework id="boomA" x={W * 0.3} y={wide ? 150 : top + 120} w={wide ? 250 : 150} delay={300} />
        <Firework id="boomB" x={W * 0.72} y={wide ? 190 : top + 96} w={wide ? 220 : 130} delay={1300} />
        <Firework id="boomC" x={W * 0.52} y={wide ? 110 : top + 150} w={wide ? 200 : 120} delay={2300} />
        <Hang id="red" x={wide ? W * 0.46 : 116} y={wide ? 0 : top + 52} w={wide ? 84 : 46} />
        <Hang id="gold" x={wide ? W * 0.64 : W - 116} y={wide ? 0 : top + 52} w={wide ? 84 : 46} ms={2000} />
        <Thing id="kumquat" name="Cây quất" x={wide ? W - 230 : W - 40} y={wide ? g : g + 2} w={wide ? 210 : 116} sound="chime" />
        <Thing id="lixi" name="Bao lì xì" x={wide ? 330 : 26} y={wide ? g + 4 : g - 62} w={wide ? 74 : 42} sound="magic" />
        <Thing id="feast" name="Bánh chưng" x={wide ? 190 : 50} y={wide ? g + 12 : g + 14} w={wide ? 190 : 98} sound="drum" />
      </>
    );
    case 'beach': return (
      <>
        <At x={wide ? W * 0.5 - 90 : W - 150} y={wide ? 10 : top + 52} w={wide ? 180 : 140} h={wide ? 180 : 140}><Spin ms={24000}><Pict id="rays" w={wide ? 180 : 140} /></Spin><Pict id="sun" w={wide ? 180 : 140} /></At>
        <Cross id="cloud" w={wide ? 150 : 96} y={wide ? 90 : top + 86} ms={42000} from={0.25} wave={0} />
        <Cross id="gull" w={wide ? 64 : 44} y={wide ? 200 : top + 170} ms={13000} rest={3000} wave={16} />
        <Cross id="boat" w={wide ? 104 : 62} y={fy - (wide ? 206 : 158)} ms={36000} from={0.12} wave={3} />
        <Waves y={fy + 24} />
        <Thing id="palm" name="Cây dừa" x={wide ? W - 220 : W - 30} y={wide ? g - 30 : g - 18} w={wide ? 280 : 156} sound="boing" />
        <Thing id="parasol" name="Cái ô" x={wide ? 210 : 38} y={wide ? g - 36 : g - 20} w={wide ? 250 : 132} sound="pop" />
        {wide && <Thing id="toys" name="Lâu đài cát" x={310} y={g + 12} w={170} sound="chime" />}
        <Thing id="crab" name="Con cua" x={wide ? W - 330 : 46} y={wide ? g + 24 : g + 28} w={wide ? 104 : 66} sound="squeak" pace={wide ? 90 : 26} />
      </>
    );
    case 'moon': return (
      <>
        <Cross id="cloud" w={wide ? 190 : 110} y={wide ? 250 : 260} ms={46000} from={0.3} wave={0} />
        <Hang id="lamp" x={wide ? W * 0.2 : 44} y={wide ? 90 : top + 116} w={wide ? 120 : 72} />
        <Hang id="lamp" x={wide ? W * 0.78 : W - 42} y={wide ? 0 : top + 72} w={wide ? 140 : 78} ms={2100} />
        <Hang id="red" x={wide ? W * 0.46 : 104} y={wide ? 0 : top + 54} w={wide ? 64 : 34} ms={1500} />
        <Hang id="gold" x={wide ? W * 0.66 : W - 104} y={wide ? 0 : top + 54} w={wide ? 64 : 34} ms={1900} />
        <Thing id="rabbit" name="Thỏ ngọc" x={wide ? 280 : 42} y={wide ? g + 4 : g} w={wide ? 170 : 96} sound="squeak" />
        <Thing id="cakes" name="Bánh trung thu" x={wide ? W - 260 : W - 44} y={wide ? g + 10 : g + 18} w={wide ? 190 : 92} sound="drum" />
      </>
    );
    case 'candy': return (
      <>
        <Cross id="cloud" w={wide ? 150 : 90} y={wide ? 120 : top + 90} ms={38000} from={0.4} wave={0} />
        <Thing id="unicorn" name="Ngựa một sừng" x={wide ? 270 : 44} y={wide ? g : g - 4} w={wide ? 220 : 124} sound="magic" flip />
        <Thing id="cupcake" name="Bánh kem" x={wide ? W - 270 : W - 42} y={wide ? g + 6 : g + 12} w={wide ? 160 : 84} sound="pop" />
      </>
    );
    default: return null;
  }
}

export function Scenery() {
  const theme = useTheme();
  return (
    <Animated.View key={theme} entering={FadeIn.duration(350)} style={StyleSheet.absoluteFill}>
      <Backdrop draw={SCENES[theme]} raw />
      <Props theme={theme} />
      <Falling />
    </Animated.View>
  );
}
const TUNE: Record<Theme, Sound> = { pink: 'magic', noel: 'carol', tet: 'drum', beach: 'wave', moon: 'drum', candy: 'magic' };

/** Nút đổi cảnh và bảng chọn bằng hình. */
const GIFT_ICON = (() => { const g = giftWrap('#E8404F', '#A32232', '#FFFFFF'); return g.box + g.lid; })();
export function ThemePicker() {
  const { W, H, wide, top, s } = useStage();
  const theme = useTheme(), pick = useGame((g) => g.setTheme), router = useRouter();
  const [open, setOpen] = useState(false);
  const choose = useCallback((t: Theme) => { buzz(); pick(t); void sfx(TUNE[t]); setOpen(false); }, [pick]);
  const cols = wide ? 3 : 2, cw = wide ? 250 : 156, ch = wide ? 236 : 176, gap = wide ? 24 : 16, pad = wide ? 28 : 18;
  const bw = cw * cols + gap * (cols - 1) + pad * 2, rows = THEMES.length / cols, bh = ch * rows + gap * (rows - 1) + pad * 2;
  return (
    <>
      <At x={wide ? 392 : 14} y={wide ? top - 2 : top + 62} z={6}><Btn label="Đổi khung cảnh" w={wide ? 72 : 56} onPress={() => setOpen(true)}><Icon name="scene" size={wide ? 48 : 38} /></Btn></At>
      <At x={wide ? 478 : 14} y={wide ? top - 2 : top + 130} z={6}><Btn label="Quà ông già Noel" w={wide ? 72 : 56} bg={C.yellow} onPress={() => router.navigate('/play/santa', { withAnchor: true })}><Art body={GIFT_ICON} vb="0 0 200 190" w={(wide ? 50 : 40) * s} h={(wide ? 48 : 38) * s} /></Btn></At>
      {open && (
        <Animated.View entering={FadeIn.duration(160)} style={[StyleSheet.absoluteFill, { zIndex: 60 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={() => setOpen(false)} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(40,20,50,0.55)' }]} />
          <At x={(W - bw) / 2} y={(H - bh) / 2} w={bw} h={bh} style={{ backgroundColor: C.cream, borderRadius: 40 * s, padding: pad * s, flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
            {THEMES.map((t) => (
              <Pressable key={t.id} accessibilityRole="button" accessibilityLabel={t.name} accessibilityState={{ selected: t.id === theme }} onPress={() => choose(t.id)}
                style={({ pressed }) => [{ width: (cw - 0.02) * s, height: ch * s, borderRadius: 26 * s, overflow: 'hidden', borderWidth: 5 * s, borderColor: t.id === theme ? C.rose : '#FFFFFF', backgroundColor: '#FFFFFF', transform: [{ scale: pressed ? 0.95 : 1 }] }, lift]}>
                <Thumb theme={t.id} w={cw - 10} h={ch - 48} />
                <View style={{ height: 38 * s, alignItems: 'center', justifyContent: 'center' }}><T size={wide ? 24 : 19} heavy color={C.rose}>{t.name}</T></View>
              </Pressable>
            ))}
          </At>
        </Animated.View>
      )}
    </>
  );
}
const COVER: Record<Theme, [SpriteId, number, number, number][]> = {
  pink: [], noel: [['xmas', 0.62, 0.2, 0.36], ['deer', 0.1, 0.38, 0.32]], tet: [['red', 0.1, 0, 0.17], ['kumquat', 0.55, 0.3, 0.36], ['boomA', 0.3, 0, 0.34]], beach: [['palm', 0.62, 0.08, 0.36], ['sun', 0.06, 0, 0.36], ['crab', 0.18, 0.7, 0.28]],
  moon: [['lamp', 0.05, 0.02, 0.26], ['rabbit', 0.6, 0.34, 0.3]], candy: [['unicorn', 0.36, 0.24, 0.42]],
};
const Thumb = memo(function Thumb({ theme, w, h }: { theme: Theme; w: number; h: number }) {
  const { s } = useStage();
  return (
    <View pointerEvents="none" style={{ width: w * s, height: h * s, overflow: 'hidden' }}>
      <Art body={SCENES[theme](390, 620, false)} vb="0 100 390 330" w={w * s} h={h * s} slice />
      {COVER[theme].map(([id, x, y, k]) => <View key={id} style={{ position: 'absolute', left: x * w * s, top: y * h * s }}><Pict id={id} w={k * w} /></View>)}
    </View>
  );
});
