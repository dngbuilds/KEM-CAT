import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Art } from '../art/Art';
import { G, star } from '../art/draw';
import { PROPS } from '../art/generated';
import { sky } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { useGame } from '../store';
import { Cat } from '../ui/Cat';
import { useSparks } from '../ui/hooks';
import { buzz, Sparks } from '../ui/kit';
import { Backdrop, useStage } from '../ui/stage';
import { Finish, GameBar, useCountdown, useLoop } from './shell';

const KINDS = [
  { art: G('rotate(-75)', PROPS.fish), pts: 1 }, { art: G('rotate(-75)', PROPS.fishOrange), pts: 1 },
  { art: G('rotate(-75)', PROPS.fishGold), pts: 2 }, { art: star(0, 0, 2.2), pts: 3 },
];
const N = 6;
type Drop = { x: number; y: number; v: number; kind: number; wait: number };
const fresh = (i: number, W: number): Drop => ({ x: 50 + Math.random() * (W - 100), y: -60, v: 210 + Math.random() * 110, kind: [0, 0, 1, 1, 2, 3][Math.floor(Math.random() * 6)], wait: i });

function Falling({ px, py, kind }: { px: SharedValue<number>; py: SharedValue<number>; kind: number }) {
  const { s } = useStage();
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: (px.value - 45) * s }, { translateY: (py.value - 45) * s }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Art body={KINDS[kind].art} vb="-45 -45 90 90" w={90 * s} h={90 * s} /></Animated.View>;
}

export function Catch({ onExit }: { onExit: () => void }) {
  const { W, H, cx, s, wide } = useStage();
  const outfit = useGame((g) => g.outfit);
  const [round, setRound] = useState(0);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [hop, setHop] = useState(0);
  const [sparks, fire] = useSparks();
  const drops = useRef<Drop[]>([]);
  if (!drops.current.length) drops.current = Array.from({ length: N }, (_, i) => fresh(i * 0.35, W));
  const [kinds, setKinds] = useState(() => drops.current.map((d) => d.kind));
  // Số lượng cố định nên gọi hook trong vòng lặp vẫn an toàn.
  const xs = Array.from({ length: N }, () => useSharedValue(-200)); // eslint-disable-line react-hooks/rules-of-hooks
  const ys = Array.from({ length: N }, () => useSharedValue(-200)); // eslint-disable-line react-hooks/rules-of-hooks
  const bx = useSharedValue(cx), target = useRef(cx);
  const left = useCountdown(20, !over, () => setOver(true));

  const w = wide ? 260 : 220, k = w / 300, top = H - (wide ? 370 : 400), rim = top + 268 * k;
  useLoop(!over, (dt) => {
    drops.current.forEach((d, i) => {
      if (d.wait > 0) { d.wait -= dt; return; }
      const before = d.y;
      d.y += d.v * dt;
      if (before < rim + 10 && d.y >= rim - 10 && Math.abs(d.x - target.current) < 78 * k + 12) {
        const pts = KINDS[d.kind].pts;
        setScore((n) => n + pts); setHop((n) => n + 1); fire(d.x, rim - 10, pts > 1 ? 'star' : 'heart', pts + 1, 50); void sfx(pts > 2 ? 'chime' : 'pop');
        drops.current[i] = fresh(0.1 + Math.random() * 0.3, W);
      } else if (d.y > H + 50) drops.current[i] = fresh(Math.random() * 0.3, W);
      const n = drops.current[i];
      if (n !== d) setKinds((a) => a.map((v, j) => (j === i ? n.kind : v)));
      xs[i].value = n.x; ys[i].value = n.y;
    });
  });
  const aim = (x: number) => { target.current = Math.max(60, Math.min(W - 60, x)); };
  const pan = Gesture.Pan().minDistance(0)
    .onBegin((e) => { bx.value = Math.max(60, Math.min(W - 60, e.absoluteX / s)); scheduleOnRN(aim, e.absoluteX / s); })
    .onUpdate((e) => { bx.value = Math.max(60, Math.min(W - 60, e.absoluteX / s)); scheduleOnRN(aim, e.absoluteX / s); });
  const mover = useAnimatedStyle(() => ({ transform: [{ translateX: (bx.value - cx) * s }] }));
  const basket = useMemo(() => G('translate(150 286) scale(1.25)', PROPS.basket), []);
  const again = () => { buzz(); drops.current = Array.from({ length: N }, (_, i) => fresh(i * 0.35, W)); setKinds(drops.current.map((d) => d.kind)); ys.forEach((y) => { y.value = -200; }); setScore(0); setOver(false); setRound((r) => r + 1); };
  return (
    <>
      <GestureDetector gesture={pan}>
        <View style={{ position: 'absolute', left: 0, top: 0, width: W * s, height: H * s }}>
          <Backdrop draw={(a, b) => sky(a, b, true)} />
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: W * s, height: H * s }, mover]}>
            <Cat x={cx - w / 2} y={top} w={w} outfit={{ ...outfit, hand: undefined }} eyes="up" pose="hold" front={basket} bounce={hop} />
          </Animated.View>
          {kinds.map((kd, i) => <Falling key={`${round}-${i}`} px={xs[i]} py={ys[i]} kind={kd} />)}
          <Sparks items={sparks} />
        </View>
      </GestureDetector>
      <GameBar onExit={onExit} score={score} time={left} />
      {over && <Finish game="catch" score={score} onExit={onExit} onAgain={again} />}
    </>
  );
}
