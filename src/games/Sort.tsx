/** Dọn đồ chơi vào đúng giỏ: theo màu, theo hình, rồi theo to nhỏ. */
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { Art } from '../art/Art';
import { C, E, P, R } from '../art/draw';
import { PRIZES } from '../art/prizes';
import { living } from '../art/scenes';
import { ready } from '../audio/say';
import { sfx } from '../audio/sfx';
import { praise } from '../learn';
import { SORT } from '../lessons';
import { useGame } from '../store';
import { Cat, type Eyes, type Mouth, type Pose } from '../ui/Cat';
import { useSparks, useTimer } from '../ui/hooks';
import { Draggable, HandHint, Icon, Sparks } from '../ui/kit';
import { At, Backdrop, useStage } from '../ui/stage';
import { Finish, GameBar, useTeller } from './shell';

type Kind = keyof typeof SORT;
type Toy = { bin: string; vb: string; art: string; scale: number };
const KINDS: Kind[] = ['color', 'shape', 'size'];
const mix = <X,>(a: X[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const prize = (bin: string, id: string, scale = 1): Toy => ({ bin, vb: PRIZES[id].vb, art: PRIZES[id].art, scale });
const BY_COLOR: Record<string, string[]> = { red: ['apple', 'red-heart', 'tomato', 'cherries', 'toolbox', 'teapot', 'strawberry'], yellow: ['star', 'lemon', 'chick', 'taxi', 'cheese-wedge', 'key', 'yellow-heart'], blue: ['whale', 'blue-heart', 'jeans', 'dress', 'luggage', 'fish', 'dolphin'] };
const TINT: Record<string, string> = { red: '#E8404F', yellow: '#FFC928', blue: '#3F8FD6' }, PAINTS = ['#F27FA4', '#8E6BD6', '#5FB552', '#F58A32', '#3FB8C9'];
const FACE = E(25, 34, 3.2, 4, C.ink) + E(39, 34, 3.2, 4, C.ink) + P('M26 42Q32 48 38 42', 'none', C.ink, 2.6);
const shape = (id: string, c: string) => (id === 'circle' ? E(32, 34, 27, 27, c) : id === 'square' ? R(6, 8, 52, 52, c, 6) : P('M32 6L62 58H2Z', c, c, 5)) + (id === 'triangle' ? `<g transform="translate(0 6)">${FACE}</g>` : FACE);
const PAIRS = ['ball', 'bunny', 'duck', 'car', 'robot', 'bear', 'cupcake', 'penguin'];

function deal(kind: Kind): Toy[] {
  if (kind === 'color') return mix(Object.entries(BY_COLOR).flatMap(([bin, ids]) => mix(ids).slice(0, 2).map((id) => prize(bin, id))));
  if (kind === 'shape') return mix(['circle', 'square', 'triangle'].flatMap((bin) => mix(PAINTS).slice(0, 2).map((c) => ({ bin, vb: '0 0 64 66', art: shape(bin, c), scale: 0.9 }))));
  return mix(mix(PAIRS).slice(0, 3).flatMap((id) => [prize('big', id, 1.12), prize('small', id, 0.5)]));
}
/** Cái giỏ, có nhãn để bé biết cất gì. */
const bin = (id: string) => R(6, 26, 108, 72, TINT[id] ?? '#C98A4B', 18) + P('M10 50H110M10 72H110M34 30V96M60 30V96M86 30V96', 'none', '#00000022', 3) + R(0, 16, 120, 20, TINT[id] ?? '#E0A766', 10) + R(0, 16, 120, 20, '#FFFFFF44', 10)
  + (TINT[id] ? '' : id === 'big' || id === 'small' ? '' : E(60, 66, 25, 25, C.cream) + `<g transform="translate(${60 - 32 * 0.52} ${66 - 34 * 0.52}) scale(0.52)">${id === 'circle' ? E(32, 34, 27, 27, C.rose) : id === 'square' ? R(8, 10, 48, 48, C.rose, 5) : P('M32 8L58 54H6Z', C.rose, C.rose, 4)}</g>`);

export function Sort({ onExit }: { onExit: () => void }) {
  const { W, H, wide, cx, s, top } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add);
  const [lv, setLv] = useState(0), kind = KINDS[Math.min(lv, 2)], rule = SORT[kind], bins = Object.keys(rule.bins), says = rule.bins as Record<string, string>;
  const [toys, setToys] = useState(() => deal(KINDS[0])), [in_, setIn] = useState<number[]>([]), [show, setShow] = useState<number | null>(null);
  const [act, setAct] = useState<{ eyes: Eyes; mouth: Mouth; pose: Pose } | null>(null), [hop, setHop] = useState(0);
  const { tell, mouth } = useTeller(), [sparks, fire] = useSparks(), later = useTimer(), calm = useTimer(), nudge = useTimer(), over = lv >= KINDS.length;

  const start = useCallback((n: number) => { setLv(n); if (n >= KINDS.length) return; setToys(deal(KINDS[n])); setIn([]); setShow(null); ready(...Object.values(SORT[KINDS[n]].bins)); tell(SORT[KINDS[n]].ask); }, [tell]);
  useEffect(() => { later(400, () => start(0)); }, [start, later]);

  const cw = wide ? 150 : 116, gap = wide ? 26 : 8, gw = cw * 3 + gap * 2, gx = wide ? cx - gw / 2 + 130 : cx - gw / 2, gy = wide ? 150 : H - 502;
  const bw = (id: string) => (kind === 'size' ? (id === 'big' ? (wide ? 230 : 176) : wide ? 130 : 100) : wide ? 180 : 116);
  const total = bins.reduce((a, b) => a + bw(b), 0), bgap = Math.min(40, (Math.min(W, wide ? 760 : 460) - 20 - total) / (bins.length - 1)), floor = H - (wide ? 30 : 40);
  const bx = (id: string) => (wide ? cx + 130 : cx) - (total + bgap * (bins.length - 1)) / 2 + bins.slice(0, bins.indexOf(id)).reduce((a, b) => a + bw(b) + bgap, 0);
  const nudgeOne = useCallback(() => nudge(7000, () => setShow(toys.findIndex((_, i) => !in_.includes(i)))), [nudge, toys, in_]);
  useEffect(() => { nudgeOne(); }, [nudgeOne]);

  const drop = (i: number, x: number, y: number) => {
    if (in_.includes(i)) return;
    const t = toys[i], hit = y > gy + (cw + gap) * 2 - 30 ? bins.map((b) => [Math.abs(bx(b) + bw(b) / 2 - x), b] as const).sort((a, b) => a[0] - b[0])[0][1] : null;
    if (!hit) return;
    if (hit !== t.bin) { void sfx('boing'); setAct({ eyes: 'up', mouth: 'o', pose: 'idle' }); calm(900, () => setAct(null)); setShow(i); tell(says[t.bin]); return; }
    const all = [...in_, i];
    setIn(all); setShow(null); void sfx('pop'); fire(bx(hit) + bw(hit) / 2, floor - 90, 'star', 6, 120); setHop((n) => n + 1); add('fun', 2);
    setAct({ eyes: 'happy', mouth: 'open', pose: 'up' }); calm(900, () => setAct(null));
    if (all.length < toys.length) { tell(says[hit]); return; }
    void sfx('win'); nudge(0, () => {}); tell(`${says[hit]} ${praise()}`, () => later(400, () => start(lv + 1)));
  };
  const kw = wide ? 280 : 168;
  return (
    <>
      <Backdrop draw={living} />
      <GameBar onExit={onExit}><View style={{ flexDirection: 'row', gap: 6 * s }}>{KINDS.map((k, i) => <View key={k} style={{ opacity: i < lv ? 1 : 0.28 }}><Icon name="star" size={30} /></View>)}</View></GameBar>
      <Cat x={wide ? cx - 480 : cx - kw / 2} y={wide ? H - 430 : Math.max(top + 66, gy - kw * 1.32)} w={kw} outfit={outfit} talk={mouth} bounce={hop} eyes={act?.eyes} mouth={act?.mouth} pose={act?.pose} />
      {!over && bins.map((b) => {
        const w = bw(b), inside = toys.filter((t, i) => t.bin === b && in_.includes(i));
        return (
          <View key={kind + b} accessible accessibilityLabel={`Giỏ ${says[b]}`} pointerEvents="none" style={{ position: 'absolute', left: bx(b) * s, top: (floor - w * 0.86) * s, width: w * s, height: w * 0.86 * s, zIndex: 4 }}>
            <View style={{ position: 'absolute', left: 0, right: 0, top: -w * 0.16 * s, flexDirection: 'row', justifyContent: 'center' }}>{inside.map((t, i) => { const [, , a, h] = t.vb.split(' ').map(Number), k = (w * 0.42) / Math.max(a, h); return <Art key={i} body={t.art} vb={t.vb} w={a * k * s} h={h * k * s} />; })}</View>
            <Art body={bin(b)} vb="0 0 120 100" w={w * s} h={w * 0.833 * s} />
          </View>
        );
      })}
      {!over && toys.map((t, i) => {
        if (in_.includes(i)) return null;
        const [, , a, h] = t.vb.split(' ').map(Number), k = (cw * 0.72 * t.scale) / Math.max(a, h);
        return (
          <At key={`${lv}-${i}`} x={gx + (i % 3) * (cw + gap)} y={gy + Math.floor(i / 3) * (cw + gap)} z={10}>
            <Draggable label={`Đồ chơi ${i + 1}`} w={cw} h={cw} bg="rgba(255,248,232,0.82)" r={34} grow={1.15} onStart={() => setShow(null)}
              onTap={() => { setShow(i); void sfx('pop'); tell(says[t.bin]); }} onDrop={(x, y) => drop(i, x, y)}><Art body={t.art} vb={t.vb} w={a * k * s} h={h * k * s} /></Draggable>
          </At>
        );
      })}
      {show !== null && show >= 0 && !over && !in_.includes(show) && <HandHint key={show} from={[gx + (show % 3) * (cw + gap) + cw / 2, gy + Math.floor(show / 3) * (cw + gap) + cw / 2]} to={[bx(toys[show].bin) + bw(toys[show].bin) / 2, floor - 60]} />}
      <Sparks items={sparks} />
      {over && <Finish game="sort" onExit={onExit} onAgain={() => start(0)} />}
    </>
  );
}
