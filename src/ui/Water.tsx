import { memo } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useStage } from './stage';

/** Vị trí thân mèo để nước biết rơi trúng đâu: góc khung 300 x 390 và tỉ lệ, theo px. */
export type Body = { x: number; y: number; k: number; line: number };

/** Điểm nước chạm: đỉnh đầu, vai, hoặc mặt nước trong bồn. */
function hitY(px: number, fromY: number, b: Body) {
  'worklet';
  const u = (px - b.x) / b.k - 150, v = (fromY - b.y) / b.k;
  if (Math.abs(u) < 110) { const t = 130 - 90 * Math.sqrt(1 - (u / 114) * (u / 114)); if (t > v + 6) return b.y + t * b.k; }
  if (v > 120 && Math.abs(u) < 90) { const t = 300 - 88 * Math.sqrt(1 - (u / 94) * (u / 94)); if (t > v + 6) return b.y + t * b.k; }
  return b.line;
}
const rnd = (i: number, n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
type Common = { i: number; t: SharedValue<number>; hx: SharedValue<number>; hy: SharedValue<number>; body: Body };
const TINT = ['#FFFFFF', '#8FD3F5', '#D8F2FF', '#56B4E6'];

/** Tia nước: rơi nhanh dần nên dài dần ra. */
const Jet = memo(function Jet({ i, t, hx, hy, body }: Common) {
  const { s } = useStage();
  const a = rnd(i, 1) * 2 - 1, ph = rnd(i, 2), T = 0.34 + rnd(i, 3) * 0.12, wide = (2.2 + rnd(i, 4) * 2.6) * s;
  const st = useAnimatedStyle(() => {
    const x0 = hx.value + a * 31 * s, x1 = hx.value + a * 52 * s;
    const end = hitY(x1, hy.value, body), p = (t.value / T + ph) % 1;
    const len = (10 + 34 * p) * s, y = hy.value + (end - hy.value) * (0.35 * p + 0.65 * p * p);
    return { opacity: p < 0.08 ? p * 11 : 0.88, height: Math.max(4, Math.min(len, y - hy.value + 6 * s)), transform: [{ translateX: x0 + (x1 - x0) * p }, { translateY: y - Math.min(len, y - hy.value) }, { rotate: `${-a * 5}deg` }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: -wide / 2, top: 0, width: wide, borderRadius: wide, backgroundColor: TINT[i % 4] }, st]} />;
});
/** Giọt bắn tung lên chỗ nước chạm. */
const Splash = memo(function Splash({ i, t, hx, hy, body }: Common) {
  const { s } = useStage();
  const a = rnd(i, 5) * 2 - 1, ph = rnd(i, 6), T = 0.42 + rnd(i, 7) * 0.2, vx = (a * 70 + (rnd(i, 8) - 0.5) * 90) * s, vy = (90 + rnd(i, 9) * 120) * s, d = (4 + rnd(i, 10) * 6) * s;
  const st = useAnimatedStyle(() => {
    const x = hx.value + a * 50 * s, p = (t.value / T + ph) % 1, q = p * T;
    return { opacity: 1 - p * p, transform: [{ translateX: x + vx * q }, { translateY: hitY(x, hy.value, body) - vy * q + 620 * s * q * q }, { scale: 1 - 0.6 * p }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: -d / 2, top: -d / 2, width: d, height: d, borderRadius: d, backgroundColor: TINT[i % 4] }, st]} />;
});
/** Dòng nước lăn xuống theo người mèo. */
const Trickle = memo(function Trickle({ i, t, hx, hy, body }: Common) {
  const { s } = useStage();
  const a = rnd(i, 11) * 2 - 1, ph = rnd(i, 12), T = 0.9 + rnd(i, 13) * 0.6, w = (5 + rnd(i, 14) * 5) * s, h = (30 + rnd(i, 15) * 34) * s;
  const st = useAnimatedStyle(() => {
    const cx = body.x + 150 * body.k, x = hx.value + a * 46 * s, top = hitY(x, hy.value, body), p = (t.value / T + ph) % 1;
    const y = top + (body.line - top) * p * (0.5 + 0.5 * p);
    // Dưới cổ thì thân hẹp hơn, nên dòng nước ôm vào trong.
    const v = (y - body.y) / body.k, lim = (v < 190 ? 100 : 68) * body.k, x2 = cx + Math.max(-lim, Math.min(lim, x - cx));
    return { opacity: top >= body.line - 4 ? 0 : 0.75 * Math.sin(Math.PI * p), transform: [{ translateX: x2 + Math.sin(p * 9 + i) * 4 * s }, { translateY: Math.min(y, body.line - h) }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: -w / 2, top: 0, width: w, height: h, borderRadius: w, backgroundColor: 'rgba(142,211,245,0.85)' }, st]}>
      <View style={{ position: 'absolute', left: w * 0.2, bottom: w * 0.3, width: w * 0.3, height: h * 0.5, borderRadius: w, backgroundColor: 'rgba(255,255,255,0.95)' }} />
    </Animated.View>
  );
});
/** Vòng sóng lan trên mặt nước. */
const Ring = memo(function Ring({ i, t, hx, body }: Common) {
  const { s } = useStage();
  const w = 110 * s, h = 22 * s;
  const st = useAnimatedStyle(() => { const p = (t.value / 1.1 + i / 3) % 1; return { opacity: 0.9 * (1 - p), transform: [{ translateX: hx.value + (i - 1) * 34 * s }, { translateY: body.line }, { scale: 0.2 + 1.1 * p }] }; });
  return <Animated.View style={[{ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, borderRadius: h, borderWidth: 2.5 * s, borderColor: '#FFFFFF' }, st]} />;
});

const many = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Nước chảy từ miệng vòi tại (hx, hy), tính bằng px. Chỉ gắn vào màn khi vòi đang mở. */
export function Water({ hx, hy, body }: { hx: SharedValue<number>; hy: SharedValue<number>; body: Body }) {
  const t = useSharedValue(0);
  useFrameCallback((f) => { t.value = f.timeSinceFirstFrame / 1000; });
  const c = { t, hx, hy, body };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, zIndex: 12 }}>
      {many(3).map((i) => <Ring key={i} i={i} {...c} />)}
      {many(14).map((i) => <Trickle key={i} i={i} {...c} />)}
      {many(34).map((i) => <Jet key={i} i={i} {...c} />)}
      {many(20).map((i) => <Splash key={i} i={i} {...c} />)}
    </View>
  );
}
