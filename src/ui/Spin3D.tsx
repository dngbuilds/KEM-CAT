/** Món đồ 3D: hình phẳng được ép thành khối dày bằng nhiều lát xếp lệch nhau, xoay được bằng ngón tay. */
import { memo, useMemo, useRef } from 'react';
import { View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { Art } from '../art/Art';

/** Cạnh bên của khối: cùng màu với mặt trước nhưng tối hơn. Mã màu chuyển sắc phải đổi tên để không trùng với mặt trước. */
const darker = (body: string) => body.replace(/(id="|url\(#|href="#)/g, '$1d-').replace(/#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})\b/gi, (_, r, g, b) => `#${[r, g, b].map((v) => Math.round(parseInt(v, 16) * 0.66).toString(16).padStart(2, '0')).join('')}`);

const Layer = memo(function Layer({ i, layers, turn, tip, deep, body, vb, w, h }: { i: number; layers: number; turn: SharedValue<number>; tip: SharedValue<number>; deep: number; body: string; vb: string; w: number; h: number }) {
  const st = useAnimatedStyle(() => {
    const c = Math.cos(turn.value), near = c < 0 ? -1 : 1, k = i / (layers - 1) - 0.5;
    // Lúc xoay ngang gần 90 độ vẫn giữ bề rộng tối thiểu để thấy cạnh dày của khối.
    const flat = near * Math.max(0.1, Math.abs(c));
    return { transform: [{ translateX: k * deep * Math.sin(turn.value) * near }, { translateY: -k * deep * Math.sin(tip.value) }, { scaleX: flat }, { scaleY: Math.cos(tip.value) }] };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Art body={body} vb={vb} w={w} h={h} /></Animated.View>;
});

/** w, h tính bằng px. onTap: bé gõ nhẹ chứ không vuốt. */
export function Spin3D({ body, vb, w, h, label, onTap }: { body: string; vb: string; w: number; h: number; label: string; onTap?: () => void }) {
  const turn = useSharedValue(-0.5), tip = useSharedValue(0), speed = useSharedValue(1.1), held = useSharedValue(false);
  const side = useMemo(() => darker(body), [body]);
  const deep = Math.max(w, h) * 0.15, layers = body.length > 4000 ? 6 : 9; // Hình nhiều nét thì bớt lát cho nhẹ máy.
  useFrameCallback((f) => {
    if (held.value) return;
    const dt = Math.min(50, f.timeSincePreviousFrame ?? 16) / 1000, calm = speed.value < 0 ? -1.1 : 1.1;
    // Lướt nhanh qua lúc nghiêng cạnh để bé nhìn mặt món quà nhiều hơn.
    turn.value += speed.value * dt * (0.6 + 2.4 * Math.sin(turn.value) ** 2);
    speed.value += (calm - speed.value) * Math.min(1, dt * 1.6);
    tip.value += -tip.value * Math.min(1, dt * 2.5);
  });
  const last = useRef({ x: 0, y: 0, t: 0, path: 0 });
  const finger = {
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e: GestureResponderEvent) => { held.value = true; speed.value = 0; last.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, t: Date.now(), path: 0 }; },
    onResponderMove: (e: GestureResponderEvent) => {
      const l = last.current, x = e.nativeEvent.pageX, y = e.nativeEvent.pageY, now = Date.now(), d = ((x - l.x) / w) * 2.6;
      turn.value += d;
      tip.value = Math.max(-0.7, Math.min(0.7, tip.value + ((y - l.y) / h) * 1.6));
      speed.value = Math.max(-12, Math.min(12, d / Math.max(0.008, (now - l.t) / 1000)));
      last.current = { x, y, t: now, path: l.path + Math.hypot(x - l.x, y - l.y) };
    },
    onResponderRelease: () => { held.value = false; if (last.current.path < 8) { speed.value = 9; onTap?.(); } },
    onResponderTerminate: () => { held.value = false; },
  };
  return (
    <View {...finger} accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: w, height: h, touchAction: 'none', cursor: 'grab' } as unknown as ViewStyle}>
      {Array.from({ length: layers }, (_, i) => <Layer key={i} i={i} layers={layers} turn={turn} tip={tip} deep={deep} body={i === layers - 1 ? body : side} vb={vb} w={w} h={h} />)}
    </View>
  );
}
