import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Art } from '../art/Art';
import { C, E, G, P } from '../art/draw';
import { FOOD_ART } from '../art/generated';
import { sky } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { useSparks } from '../ui/hooks';
import { buzz, Sparks } from '../ui/kit';
import { Backdrop, useStage } from '../ui/stage';
import { Finish, GameBar, useCountdown, useLoop } from './shell';

const COLORS = ['#F27FA4', '#B69AE6', '#8CCBEE', '#FFD447', '#7FD1B5', '#EF5B7B'];
const N = 8;
type B = { x: number; y: number; v: number; ph: number; color: string; food: string | null; size: number };
const FOODS = Object.keys(FOOD_ART);
const fresh = (W: number, H: number, first = false): B => ({
  x: 55 + Math.random() * (W - 110), y: first ? H * (0.45 + Math.random() * 0.8) : H + 90 + Math.random() * 160, v: 95 + Math.random() * 80, ph: Math.random() * 6,
  color: COLORS[Math.floor(Math.random() * COLORS.length)], food: Math.random() < 0.3 ? FOODS[Math.floor(Math.random() * FOODS.length)] : null, size: 104 + Math.random() * 36,
});

function Balloon({ b, px, py, onPop }: { b: B; px: SharedValue<number>; py: SharedValue<number>; onPop: () => void }) {
  const { s } = useStage();
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: (px.value - b.size / 2) * s }, { translateY: (py.value - b.size / 2) * s }] }));
  const pop = useRef(onPop);
  pop.current = onPop;
  // Nổ ngay khi ngón tay chạm vào, không đợi nhấc lên.
  const gesture = useMemo(() => { const hit = () => pop.current(); return Gesture.Pan().minDistance(0).onBegin(() => { scheduleOnRN(hit); }); }, []);
  const art = useMemo(() => P('M50 100C44 116 56 124 50 140', 'none', C.ink, 2) + E(50, 50, 40, 48, b.color) + P('M50 96L42 106H58Z', b.color) + E(36, 32, 8, 12, '#FFFFFF', 'opacity="0.6"') + (b.food ? G('translate(24 34) scale(0.65)', FOOD_ART[b.food]) : ''), [b]);
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, st]}>
      <GestureDetector gesture={gesture}>
        <View accessible accessibilityLabel="Bong bóng"><Art body={art} vb="0 0 100 142" w={b.size * s} h={b.size * 1.42 * s} /></View>
      </GestureDetector>
    </Animated.View>
  );
}

export function Balloons({ onExit }: { onExit: () => void }) {
  const { W, H } = useStage();
  const [items, setItems] = useState(() => Array.from({ length: N }, () => fresh(W, H, true)));
  const live = useRef(items);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [sparks, fire] = useSparks();
  const xs = Array.from({ length: N }, () => useSharedValue(-300)); // eslint-disable-line react-hooks/rules-of-hooks
  const ys = Array.from({ length: N }, () => useSharedValue(-300)); // eslint-disable-line react-hooks/rules-of-hooks
  const left = useCountdown(20, !over, () => setOver(true));
  const swap = (i: number) => { live.current = live.current.map((b, j) => (j === i ? fresh(W, H) : b)); ys[i].value = H + 300; setItems(live.current); };
  useLoop(!over, (dt) => {
    live.current.forEach((b, i) => {
      b.y -= b.v * dt; b.ph += dt;
      if (b.y < -120) return swap(i);
      xs[i].value = b.x + Math.sin(b.ph * 1.6) * 14; ys[i].value = b.y;
    });
  });
  const pop = (i: number) => {
    if (over) return;
    const b = live.current[i];
    buzz(); void sfx(b.food ? 'chime' : 'pop'); setScore((n) => n + (b.food ? 3 : 1));
    fire(b.x, b.y, b.food ? 'star' : 'heart', b.food ? 5 : 3, 60);
    swap(i);
  };
  const again = () => { live.current = Array.from({ length: N }, () => fresh(W, H, true)); setItems(live.current); setScore(0); setOver(false); };
  return (
    <>
      <Backdrop draw={(a, b) => sky(a, b, false)} />
      {items.map((b, i) => <Balloon key={i} b={b} px={xs[i]} py={ys[i]} onPop={() => pop(i)} />)}
      <Sparks items={sparks} />
      <GameBar onExit={onExit} score={score} time={left} />
      {over && <Finish game="balloon" score={score} onExit={onExit} onAgain={again} />}
    </>
  );
}
