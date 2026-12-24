import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { Art } from '../art/Art';
import { C, E, G } from '../art/draw';
import { ICONS } from '../art/generated';
import { HAND } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { useGame, type Room, type Stat } from '../store';
import { At, useStage } from './stage';

export const buzz = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
/** Rung theo cú chạm: mạnh khi trúng mặt, trúng đầu. */
export const thump = (hard: boolean) => { Haptics.impactAsync(hard ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
export const Icon = memo(function Icon({ name, size, color = C.ink }: { name: string; size: number; color?: string }) {
  const { s } = useStage();
  return <Art body={ICONS[name].replaceAll('currentColor', color)} vb="0 0 32 32" w={size * s} h={size * s} />;
});
export function T({ children, size, color = C.ink, heavy, style }: { children: ReactNode; size: number; color?: string; heavy?: boolean; style?: TextStyle }) {
  const { s } = useStage();
  return (
    <Text allowFontScaling={false} selectable={false}
      style={[{ fontFamily: heavy ? 'Baloo2_800ExtraBold' : 'Baloo2_700Bold', fontSize: size * s, lineHeight: size * s * 1.35, color }, style]}>{children}</Text>
  );
}
export const lift: ViewStyle = { boxShadow: '0px 4px 0px rgba(59,35,20,0.22)' };

/** Nút bấm lớn, có nảy nhẹ và tiếng. */
export function Btn({ label, onPress, w, h = w, bg = C.cream, r, children, style, quiet, on }: {
  label: string; onPress: () => void; w: number; h?: number; bg?: string; r?: number; children: ReactNode; style?: ViewStyle; quiet?: boolean; on?: boolean;
}) {
  const { s } = useStage();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }}
      onPress={() => { buzz(); if (!quiet) void sfx('tap'); onPress(); }}
      style={({ pressed }) => [{
        width: w * s, height: h * s, borderRadius: (r ?? w / 3) * s, backgroundColor: bg, alignItems: 'center', justifyContent: 'center',
        transform: [{ scale: pressed ? 0.92 : 1 }],
      }, lift, style]}>{children}</Pressable>
  );
}

const ROOMS: [Room, string][] = [['home', 'Phòng khách'], ['food', 'Bếp'], ['bath', 'Phòng tắm'], ['sleep', 'Phòng ngủ'], ['game', 'Trò chơi'], ['wear', 'Tủ đồ']];
export function Nav() {
  const { wide, W, H, s } = useStage();
  const room = useGame((g) => g.room), go = useGame((g) => g.go);
  const big = wide ? 72 : 54, gap = wide ? 16 : 8;
  const len = big * 6 + gap * 5;
  return (
    <At x={wide ? W - 28 - big : (W - len) / 2} y={wide ? (H - len) / 2 : H - 34 - big} z={5}
      style={{ flexDirection: wide ? 'column' : 'row', gap: gap * s }}>
      {ROOMS.map(([id, name]) => (
        <Btn key={id} label={name} w={big} on={room === id} bg={room === id ? C.yellow : C.cream} onPress={() => go(id)}
          style={room === id && !wide ? { top: -6 * s } : undefined}>
          <Icon name={id} size={big * 0.6} />
        </Btn>
      ))}
    </At>
  );
}

const METERS: [Stat, string, string][] = [['food', 'food', 'No bụng'], ['clean', 'drop', 'Sạch sẽ'], ['energy', 'bolt', 'Tỉnh táo'], ['fun', 'heart', 'Vui vẻ']];
export function Meters() {
  const { wide, W, top, s } = useStage();
  const stats = useGame((g) => g.stats);
  const d = wide ? 68 : 52, len = 2 * Math.PI * 20;
  return (
    <At x={wide ? 32 : (W - d * 4 - 48) / 2} y={top} z={4} style={{ flexDirection: 'row', gap: 16 * s }}>
      {METERS.map(([k, icon, label]) => {
        const v = Math.round(stats[k]);
        return (
          <View key={k} accessible accessibilityLabel={`${label} ${v}%`}>
            <Art vb="0 0 48 48" w={d * s} h={d * s}
              body={E(24, 24, 24, 24, C.cream) + `<circle cx="24" cy="24" r="20" stroke="#E4D6BC" stroke-width="5"/><circle cx="24" cy="24" r="20" stroke="${v > 50 ? '#2E8B57' : '#D9731A'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(len * v) / 100} ${len}" transform="rotate(-90 24 24)"/>` + G('translate(13 13) scale(0.69)', ICONS[icon])} />
          </View>
        );
      })}
    </At>
  );
}

/** Món đồ kéo được. Tọa độ trả về theo đơn vị thiết kế của cả màn. */
export function Draggable({ label, children, onTap, onStart, onMove, onDrop, w, h, bg = C.cream, r = 22, grow = 1.25, lift: up = 0, on, track, ghost }: {
  label: string; children: ReactNode; onTap?: () => void; onStart?: () => void; onMove?: (x: number, y: number) => void;
  onDrop: (x: number, y: number) => void; w: number; h: number; bg?: string; r?: number; grow?: number; lift?: number; on?: boolean;
  /** Nhận vị trí ngón tay (px) theo từng khung hình. */
  track?: { x: SharedValue<number>; y: SharedValue<number> };
  /** Ẩn hình gốc khi kéo, vì màn tự vẽ món đồ đang cầm. */
  ghost?: boolean;
}) {
  const { s } = useStage();
  const x = useSharedValue(0), y = useSharedValue(0), held = useSharedValue(0), far = useSharedValue(0);
  // Màn vẽ lại liên tục khi bé đang kéo, nên cử chỉ chỉ tạo một lần và gọi hàm mới nhất qua ref.
  const now = useRef({ onTap, onStart, onMove, onDrop });
  now.current = { onTap, onStart, onMove, onDrop };
  const gesture = useMemo(() => {
    const start = () => { buzz(); now.current.onStart?.(); };
    const move = (a: number, b: number) => now.current.onMove?.(a, b);
    const drop = (a: number, b: number) => now.current.onDrop(a, b);
    const tap = () => { buzz(); now.current.onTap?.(); };
    const home = { damping: 18, stiffness: 220 };
    return Gesture.Pan().minDistance(0).maxPointers(1)
      .onBegin(() => { far.value = 0; })
      .onUpdate((e) => {
        if (!far.value) {
          if (Math.hypot(e.translationX, e.translationY) < 7) return;
          far.value = 1; if (track) { track.x.value = e.absoluteX; track.y.value = e.absoluteY; } held.value = withTiming(1, { duration: 120 }); scheduleOnRN(start);
        }
        x.value = e.translationX; y.value = e.translationY;
        if (track) { track.x.value = e.absoluteX; track.y.value = e.absoluteY; }
        scheduleOnRN(move, e.absoluteX / s, e.absoluteY / s - up);
      })
      .onFinalize((e) => {
        // Chạm mà không kéo cũng tính là chọn món đó.
        if (far.value) scheduleOnRN(drop, e.absoluteX / s, e.absoluteY / s - up); else scheduleOnRN(tap);
        far.value = 0; held.value = withTiming(0, { duration: 160 }); x.value = ghost ? 0 : withSpring(0, home); y.value = ghost ? 0 : withSpring(0, home);
      });
  }, [s, up, x, y, held, far, track, ghost]);
  const box = useAnimatedStyle(() => ({ zIndex: held.value > 0 ? 50 : 1 }));
  const card = useAnimatedStyle(() => ({ opacity: 1 - held.value }));
  const body = useAnimatedStyle(() => ({ opacity: ghost ? 1 - held.value : 1, transform: [{ translateX: x.value }, { translateY: y.value - up * s * held.value }, { scale: 1 + (grow - 1) * held.value }] }));
  return (
    // Vai trò "button" nằm ở lớp ngoài: trên web, đặt ngay tại lớp kéo sẽ làm mất dấu ngón tay khi ra khỏi ô.
    <Animated.View accessible accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} style={box}>
      <GestureDetector gesture={gesture}>
        <View style={{ width: w * s, height: h * s, alignItems: 'center', justifyContent: 'center', cursor: 'grab' as never }}>
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg, borderRadius: r * s }, lift, card]} />
          <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }, body]}>{children}</Animated.View>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

/** Bàn tay chỉ đường cho bé chưa biết chữ. */
export function HandHint({ from, to }: { from: [number, number]; to: [number, number] }) {
  const { s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withRepeat(withSequence(withTiming(1, { duration: 1500 }), withDelay(500, withTiming(0, { duration: 0 }))), -1);
    return () => cancelAnimation(p);
  }, [p]);
  const st = useAnimatedStyle(() => ({
    opacity: p.value < 0.05 ? p.value * 20 : 1,
    transform: [{ translateX: (from[0] + (to[0] - from[0]) * p.value - 22) * s }, { translateY: (from[1] + (to[1] - from[1]) * p.value - 6) * s }],
  }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, zIndex: 40 }, st]}><Art body={HAND} vb="0 0 52 60" w={52 * s} h={60 * s} /></Animated.View>;
}

export type Spark = { id: number; x: number; y: number; icon: string; dx: number; size: number };
let sparkId = 0;
export const burst = (x: number, y: number, icon: string, n = 6, spread = 90): Spark[] =>
  Array.from({ length: n }, () => ({ id: ++sparkId, x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * 40, icon, dx: (Math.random() - 0.5) * spread, size: 26 + Math.random() * 18 }));
/** Tim, sao, nốt nhạc bay lên rồi tan. */
export function Sparks({ items }: { items: Spark[] }) {
  return <>{items.map((i) => <SparkView key={i.id} {...i} />)}</>;
}
function SparkView({ x, y, dx, icon, size }: Spark) {
  const { s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(1, { duration: 1100 + Math.random() * 500 }); }, [p]);
  const st = useAnimatedStyle(() => ({
    opacity: p.value < 0.6 ? 1 : (1 - p.value) / 0.4,
    transform: [{ translateX: dx * p.value * s }, { translateY: -120 * p.value * s }, { scale: 0.5 + Math.min(0.6, p.value * 2) }],
  }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (x - size / 2) * s, top: (y - size / 2) * s, zIndex: 30 }, st]}><Icon name={icon} size={size} /></Animated.View>;
}
