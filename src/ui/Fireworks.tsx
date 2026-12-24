/** Pháo hoa và giấy màu. Mỗi quả pháo chỉ là vài lớp hình phóng to rồi tan, nên bắn nhiều vẫn nhẹ máy. */
import { memo, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { E } from '../art/draw';
import { useStage } from './stage';

export const SHAPES = ['ring', 'heart', 'star', 'flower', 'spiral', 'cat', 'willow'] as const;
export type Shape = (typeof SHAPES)[number];
export const PALETTES = [['#FF5C8A', '#FFD1DF'], ['#FFD447', '#FF8A3D'], ['#5CE0FF', '#FFFFFF'], ['#9BFF7A', '#FFF27A'], ['#C79BFF', '#FF8AD8'], ['#FF6B5C', '#FFE27A'], ['#7AF0D0', '#5CA8FF'], ['#FFFFFF', '#FFD447'], ['#FF8AD8', '#7ADFFF']];

/** Các đốm sáng của một quả pháo, tâm (0, 0), bán kính khoảng 90. */
function points(shape: Shape): [number, number][] {
  const loop = (n: number, f: (a: number, i: number) => [number, number]) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i));
  const scaled = (p: [number, number][], ...ks: number[]) => ks.flatMap((k) => p.map(([x, y]): [number, number] => [x * k, y * k]));
  switch (shape) {
    case 'heart': return scaled(loop(26, (a) => [5.4 * 16 * Math.sin(a) ** 3, -5.4 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]), 1, 0.58);
    case 'star': return scaled(loop(30, (a, i) => { const k = i % 6, t = k < 3 ? k / 3 : (6 - k) / 3, r = 92 - 50 * t, b = a - Math.PI / 2; return [r * Math.cos(b), r * Math.sin(b)]; }), 1, 0.55);
    case 'flower': return loop(48, (a) => { const r = 40 + 50 * Math.abs(Math.cos(2.5 * a)); return [r * Math.cos(a), r * Math.sin(a)]; }).concat(loop(10, (a) => [18 * Math.cos(a), 18 * Math.sin(a)]));
    case 'spiral': return [0, 1, 2].flatMap((arm) => Array.from({ length: 15 }, (_, i): [number, number] => { const r = 10 + i * 5.7, a = (arm * Math.PI * 2) / 3 + i * 0.17; return [r * Math.cos(a), r * Math.sin(a)]; }));
    case 'cat': return loop(30, (a): [number, number] => [70 * Math.cos(a), 10 + 60 * Math.sin(a)]).concat([[-62, -44], [-58, -66], [-54, -86], [-40, -70], [-26, -52], [62, -44], [58, -66], [54, -86], [40, -70], [26, -52], [-26, 0], [26, 0], [0, 22], [-14, 34], [14, 34], [-7, 38], [7, 38]]);
    case 'willow': return loop(14, (a) => [Math.cos(a), Math.sin(a)]).flatMap(([x, y]) => [0.35, 0.55, 0.75, 0.92].map((k): [number, number] => [92 * k * x, 92 * k * y + 26 * k * k]));
    default: return [92, 62, 32].flatMap((r, i) => loop(20 - i * 5, (a) => [r * Math.cos(a), r * Math.sin(a)]));
  }
}
const dust = (shape: Shape, [a, b]: string[]) => points(shape).map(([x, y], i) => {
  const c = i % 3 === 2 ? b : a, r = 3.4 + (i % 4) * 0.5;
  return E(x, y, r * 2, r * 2, c, 'opacity="0.28"') + E(x, y, r, r, c) + E(x, y, r * 0.45, r * 0.45, '#FFFFFF');
}).join('');

export type Shell = { id: number; x: number; y: number; size: number; shape: Shape; colors: string[]; delay: number };
const Burst = memo(function Burst({ x, y, size, shape, colors, delay }: Shell) {
  const { H, s } = useStage();
  const up = useSharedValue(0), out = useSharedValue(0), fade = useSharedValue(0);
  const body = useMemo(() => dust(shape, colors), [shape, colors]);
  useEffect(() => {
    up.value = withDelay(delay, withTiming(1, { duration: 420, easing: Easing.out(Easing.quad) }));
    out.value = withDelay(delay + 420, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
    fade.value = withDelay(delay + 1100, withTiming(1, { duration: 800, easing: Easing.in(Easing.quad) }));
    return () => { cancelAnimation(up); cancelAnimation(out); cancelAnimation(fade); };
  }, [up, out, fade, delay]);
  const rocket = useAnimatedStyle(() => ({ opacity: up.value > 0 && up.value < 1 ? 1 : 0, transform: [{ translateX: (x - 3) * s }, { translateY: (H - (H - y) * up.value) * s }] }));
  const petals = useAnimatedStyle(() => ({ opacity: out.value > 0 ? 1 - fade.value : 0, transform: [{ translateY: 34 * fade.value * s }, { scale: 0.08 + 0.92 * out.value }] }));
  const glow = useAnimatedStyle(() => ({ opacity: out.value > 0 ? 0.4 * (1 - out.value) : 0, transform: [{ scale: 0.3 + 0.7 * out.value }] }));
  const box = { position: 'absolute' as const, left: (x - size / 2) * s, top: (y - size / 2) * s, width: size * s, height: size * s };
  return (
    <>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 6 * s, height: 26 * s, borderRadius: 3 * s, backgroundColor: colors[1] }, rocket]} />
      <Animated.View style={[box, { borderRadius: size * s, backgroundColor: colors[0] }, glow]} />
      <Animated.View style={[box, petals]}><Art body={body} vb="-105 -105 210 210" w={size * s} h={size * s} /></Animated.View>
    </>
  );
});
export function Fireworks({ shells }: { shells: Shell[] }) {
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{shells.map((b) => <Burst key={b.id} {...b} />)}</View>;
}

const PAPER = ['#FF5C8A', '#FFD447', '#5CC8FF', '#7BE05A', '#C79BFF', '#FF8A3D'];
const Piece = memo(function Piece({ i, t }: { i: number; t: SharedValue<number> }) {
  const { W, H, s } = useStage();
  const [r] = useState(() => ({ x: Math.random() * W, late: Math.random() * 0.35, sway: 20 + Math.random() * 30, a: Math.random() * 6, spin: 300 + Math.random() * 700, w: 8 + Math.random() * 8 }));
  const st = useAnimatedStyle(() => {
    const p = Math.max(0, Math.min(1, (t.value - r.late) / 0.65));
    return { opacity: p > 0 && p < 1 ? 1 : 0, transform: [{ translateX: (r.x + r.sway * Math.sin(p * 9 + r.a)) * s }, { translateY: (-30 + (H + 60) * p) * s }, { rotate: `${r.spin * p}deg` }, { scaleY: 0.3 + 0.7 * Math.abs(Math.cos(p * 14 + r.a)) }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: r.w * s, height: r.w * 1.5 * s, borderRadius: (i % 3 ? 2 : 9) * s, backgroundColor: PAPER[i % PAPER.length] }, st]} />;
});
/** Giấy màu rơi khắp màn một lượt. */
export function Confetti({ n = 36 }: { n?: number }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withTiming(1, { duration: 4600, easing: Easing.linear }); return () => cancelAnimation(t); }, [t]);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{Array.from({ length: n }, (_, i) => <Piece key={i} i={i} t={t} />)}</View>;
}
