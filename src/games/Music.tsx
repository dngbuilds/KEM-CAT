import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { E, R } from '../art/draw';
import { sfx, singNote } from '../audio/sfx';
import { useGame } from '../store';
import { Cat } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { buzz, Icon, lift, Sparks } from '../ui/kit';
import { At, Backdrop, useStage } from '../ui/stage';
import { GameBar } from './shell';

const KEYS = ['#EF5B7B', '#F28F5B', '#FFD447', '#7DBB62', '#4FC3B0', '#4F9FCC', '#8F6BE0', '#F27FA4'];
// Twinkle, Twinkle: ngôi sao nằm trên phím tiếp theo để bé đàn theo.
const TUNE = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];

export function Music({ onExit }: { onExit: () => void }) {
  const { W, H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add);
  const [down, setDown] = useState(-1);
  const [step, setStep] = useState(0);
  const [hop, setHop] = useState(0);
  const [mouth, chew] = useMouth();
  const [sparks, fire] = useSparks();
  const last = useRef(-1);
  const later = useTimer();
  const kw = Math.min(wide ? 118 : 60, (W - 24) / 8), left = cx - kw * 4, kh = wide ? 270 : 300, top = H - kh - 40;

  const hit = (x: number, y: number) => {
    const i = Math.floor((x - left) / kw);
    if (i < 0 || i > 7 || y < top) { last.current = -1; return; }
    if (i === last.current) return;
    last.current = i;
    buzz(); void singNote(i); setDown(i); chew(1, 150); setHop((n) => n + 1);
    fire(left + (i + 0.5) * kw, top, 'note', 1, 20);
    if (i === TUNE[step]) {
      const n = step + 1;
      if (n === TUNE.length) { fire(cx, top - 200, 'star', 14, 300); add('fun', 15); setTimeout(() => void sfx('win'), 500); }
      setStep(n % TUNE.length);
    }
    later(180, () => setDown(-1));
  };
  const up = () => { last.current = -1; };
  const pan = Gesture.Pan().minDistance(0)
    .onBegin((e) => { scheduleOnRN(hit, e.absoluteX / s, e.absoluteY / s); })
    .onUpdate((e) => { scheduleOnRN(hit, e.absoluteX / s, e.absoluteY / s); })
    .onFinalize(() => { scheduleOnRN(up); });
  const w = wide ? 300 : 280;
  const bg = useMemo(() => (a: number, b: number) => R(0, 0, a, b, '#D9CDF5') + E(a / 2, top - 10, 260, 60, '#C3B2EC') + R(0, top - 14, a, b, '#B69AE6'), [top]);
  return (
    <>
      <Backdrop draw={bg} />
      <Cat x={cx - w / 2} y={top - 372 * (w / 300)} w={w} outfit={outfit} eyes={down >= 0 ? 'happy' : 'open'} pose={down >= 0 ? 'up' : 'idle'} talk={mouth} bounce={hop} />
      <GestureDetector gesture={pan}>
        <View style={{ position: 'absolute', left: left * s, top: top * s, width: kw * 8 * s, height: kh * s, flexDirection: 'row', alignItems: 'flex-start' }}>
          {KEYS.map((c, i) => (
            <View key={i} accessible accessibilityRole="button" accessibilityLabel={`Phím ${i + 1}`}
              style={[{ width: (kw - 6) * s, marginHorizontal: 3 * s, height: (kh - i * 12) * s, borderRadius: 18 * s, backgroundColor: c, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 * s, transform: [{ translateY: down === i ? 8 * s : 0 }] }, lift]}>
              {TUNE[step] === i ? <Icon name="star" size={kw * 0.62} /> : null}
            </View>
          ))}
        </View>
      </GestureDetector>
      <GameBar onExit={onExit} />
      <At x={0} y={0}><Sparks items={sparks} /></At>
    </>
  );
}
