import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { C, E, G, P, R, foam } from '../art/draw';
import { CAT, SKINS } from '../art/generated';
import { sfx } from '../audio/sfx';
import { useGame } from '../store';
import { useSparks, useTimer } from '../ui/hooks';
import { Art } from '../art/Art';
import { Btn, Draggable, HandHint, Icon, Sparks } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';

const germ = (c: string) => P('M-13 -8L-18 -13M13 -8L18 -13M0 -12V-19', 'none', c, 4) + E(0, 0, 13, 12, c) + E(-4, -2, 2.6, 3, C.ink) + E(4, -2, 2.6, 3, C.ink) + P('M-4 5C-2 8 2 8 4 5', 'none', C.ink, 2);
const COLORS = ['#7FB069', '#9A7BC7', '#E08A3C'];
// Vị trí sâu răng trên hai hàm, theo tọa độ khung đầu mèo.
const SPOTS: [number, number][] = [[122, 172], [140, 171], [160, 172], [178, 171], [128, 201], [150, 202], [172, 201]];
const BRUSH = R(6, 18, 58, 20, '#FFFFFF', 6) + R(2, 4, 56, 15, '#7FC4E3', 3) + R(58, 18, 170, 20, C.rose, 10);

export function Teeth({ onDone }: { onDone: () => void }) {
  const { H, wide, cx, s, top } = useStage();
  const skin = SKINS[useGame((g) => g.outfit.skin) ?? 'hong'], add = useGame((g) => g.add);
  const [left, setLeft] = useState(() => SPOTS.map(() => 4));
  const [suds, setSuds] = useState<[number, number, number][]>([]);
  const [started, setStarted] = useState(false);
  const [sparks, fire] = useSparks();
  const last = useRef({ x: 0, y: 0, t: 0 });
  const later = useTimer();
  const total = left.reduce((a, b) => a + b, 0), done = total === 0;

  const w = wide ? 760 : 640, k = w / 300, x = cx - w / 2, y = (wide ? H * 0.55 : H * 0.52) - 185 * k;
  const head = useMemo(() => {
    const t = (v: string) => v.replaceAll('%F', skin.fur).replaceAll('%D', skin.dark);
    return t(CAT.head) + skin.head + CAT.muzzle + (done ? CAT.eyes.happy : CAT.eyes.open) + CAT.mouths.wide + CAT.nose + CAT.flower;
  }, [skin, done]);
  const over = useMemo(() => SPOTS.map(([a, b], i) => (left[i] ? G(`translate(${a} ${b}) scale(${0.32 + left[i] * 0.06})`, germ(COLORS[i % 3])) : '')).join('') + (done ? '' : foam(suds)), [left, suds, done]);

  const brush = (sx: number, sy: number) => {
    const px = (sx - x) / k, py = (sy - y) / k, l = last.current;
    if (px < 100 || px > 200 || py < 152 || py > 222 || Math.hypot(px - l.x, py - l.y) < 4) return;
    l.x = px; l.y = py;
    if (Date.now() - l.t > 200) { void sfx('scrub'); l.t = Date.now(); }
    setSuds((f) => [...f.slice(-22), [px + (Math.random() - 0.5) * 14, py + (Math.random() - 0.5) * 8, 2.5 + Math.random() * 3.5]]);
    const n = left.map((v, i) => (v && Math.hypot(SPOTS[i][0] - px, SPOTS[i][1] - py) < 13 ? v - 1 : v));
    if (n.some((v, i) => v !== left[i])) {
      if (n.some((v, i) => !v && left[i])) void sfx('pop');
      setLeft(n);
      if (n.every((v) => !v)) {
        void sfx('win'); add('clean', 25); add('fun', 5);
        fire(cx, y + 180 * k, 'star', 12, 300);
        later(2600, onDone);
      }
    }
  };
  const bx = cx - 114, by = H - (wide ? 120 : 140);
  const pct = 1 - total / (SPOTS.length * 4);
  return (
    <>
      <Backdrop draw={(a, b) => R(0, 0, a, b, '#F9BDD1') + E(a / 2, b / 2, 400, 360, '#FCDDE7')} />
      <Pic x={x} y={y} w={w} h={w * (230 / 300)} vb="0 0 300 230" body={head} />
      <Pic x={x} y={y} w={w} h={w * (230 / 300)} vb="0 0 300 230" body={over} />
      <At x={18} y={top} z={20} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 * s }}>
        <Btn label="Quay lại phòng tắm" w={56} onPress={onDone}><Icon name="back" size={28} /></Btn>
        <View style={{ width: 230 * s, height: 26 * s, borderRadius: 13 * s, backgroundColor: C.cream, padding: 4 * s }}>
          <View style={{ width: `${Math.max(8, pct * 100)}%`, height: 18 * s, borderRadius: 9 * s, backgroundColor: '#2E8B57' }} />
        </View>
        <Icon name="star" size={34} />
      </At>
      <At x={bx} y={by} z={10}>
        <Draggable label="Bàn chải" w={228} h={70} grow={1.25} bg="rgba(255,248,232,0.9)" r={28}
          onStart={() => setStarted(true)} onMove={(a, b) => brush(a - 100, b)} onDrop={() => {}}>
          <Art body={BRUSH} vb="0 0 230 44" w={210 * s} h={40 * s} />
        </Draggable>
      </At>
      {!started && <HandHint from={[bx + 50, by + 30]} to={[cx, y + 190 * k]} />}
      <Sparks items={sparks} />
    </>
  );
}
