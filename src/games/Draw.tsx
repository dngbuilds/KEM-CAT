/** Tô vẽ: tô theo nét đứt để luyện tay, và tô màu cho Kem. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { Art } from '../art/Art';
import { C, E, P, R, star } from '../art/draw';
import { ready } from '../audio/say';
import { sfx, singNote } from '../audio/sfx';
import { PAINT_ASK, PRETTY, SHAPES, TRACE_ASK, thisShape, type Shape } from '../lessons';
import { useGame } from '../store';
import { spotAt } from '../touch';
import { BLANK, Cat, coloredCat, DRAW_VB, type Region } from '../ui/Cat';
import { useSparks, useTimer } from '../ui/hooks';
import { Btn, buzz, HandHint, Icon, lift, Sparks } from '../ui/kit';
import { At, Backdrop, useStage } from '../ui/stage';
import { GameBar, useTeller } from './shell';

type Pt = [number, number];
/** Chia đường gấp khúc thành các điểm cách đều 6 đơn vị, trong khung 300 x 300. */
const even = (p: Pt[]) => p.slice(1).flatMap(([x, y], i) => { const [a, b] = p[i], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 6)); return Array.from({ length: n }, (_, j): Pt => [a + ((x - a) * (j + 1)) / n, b + ((y - b) * (j + 1)) / n]); });
const curve = (n: number, f: (t: number) => Pt) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const LINES: Record<Shape, Pt[]> = {
  line: [[30, 150], [270, 150]], wave: curve(60, (t) => [24 + 252 * t, 150 - 60 * Math.sin(t * Math.PI * 4)]), zigzag: [[30, 210], [90, 90], [150, 210], [210, 90], [270, 210]],
  circle: curve(60, (t) => [150 - 112 * Math.sin(t * 2 * Math.PI), 150 - 112 * Math.cos(t * 2 * Math.PI)]), square: [[45, 45], [45, 255], [255, 255], [255, 45], [45, 45]], triangle: [[150, 38], [34, 250], [266, 250], [150, 38]],
  heart: curve(70, (t) => { const a = t * 2 * Math.PI; return [150 - 7.4 * 16 * Math.sin(a) ** 3, 140 - 7.4 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }),
  star: Array.from({ length: 11 }, (_, i): Pt => { const r = i % 2 ? 56 : 126, a = -Math.PI / 2 - (i * Math.PI) / 5; return [150 + r * Math.cos(a), 158 + r * Math.sin(a)]; }),
};
const ORDER = Object.keys(SHAPES) as Shape[];
const PATHS = Object.fromEntries(ORDER.map((k) => [k, [LINES[k][0], ...even(LINES[k])]])) as Record<Shape, Pt[]>;
const OPEN: Shape[] = ['line', 'wave', 'zigzag'];
const INKS = ['#E8578F', '#F58A32', '#FFC928', '#5FB552', '#3F9BE0', '#8E6BD6', '#C98A5A', '#FFFFFF'];
const d = (p: Pt[]) => (p.length ? `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}` : '');
/** Nhớ trong lúc mở game: lần sau vào vẽ tiếp hình kế. */
let upTo = 0;

export function Draw({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<'trace' | 'paint'>('trace');
  const { s } = useStage();
  return (
    <>
      <Backdrop draw={(w, h) => R(0, 0, w, h, '#FFF3D6') + Array.from({ length: Math.ceil(h / 44) }, (_, i) => R(0, i * 44, w, 2, '#F6E2B4')).join('')} raw />
      {mode === 'trace' ? <Trace /> : <Paint />}
      <GameBar onExit={onExit}>
        <View style={{ flexDirection: 'row', gap: 12 * s }}>
          <Btn label="Vẽ theo nét" w={64} h={56} r={20} on={mode === 'trace'} bg={mode === 'trace' ? C.yellow : C.cream} onPress={() => setMode('trace')}><Art body={P('M16 3L20 12L29 13L22 19L24 28L16 23L8 28L10 19L3 13L12 12Z', 'none', C.ink, 2.6, 'stroke-dasharray="3 4"')} vb="0 0 32 32" w={40 * s} h={40 * s} /></Btn>
          <Btn label="Tô màu" w={64} h={56} r={20} on={mode === 'paint'} bg={mode === 'paint' ? C.yellow : C.cream} onPress={() => setMode('paint')}><Icon name="catv" size={42} color={C.rose} /></Btn>
        </View>
      </GameBar>
    </>
  );
}

function Trace() {
  // Mỗi hình là một lượt vẽ mới hoàn toàn, không dùng lại vị trí nét của hình trước.
  const [n, setN] = useState(upTo), began = useRef(n);
  return <TraceOne key={n} n={n} first={n === began.current} onNext={() => setN(n + 1)} />;
}
function TraceOne({ n, first, onNext }: { n: number; first: boolean; onNext: () => void }) {
  const { H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add);
  const [at, setAt] = useState(0), [done, setDone] = useState(false), [hint, setHint] = useState(false);
  const { tell, mouth } = useTeller(), [sparks, fire] = useSparks(), later = useTimer(), nudge = useTimer();
  const id = ORDER[n % ORDER.length], pts = PATHS[id], ink = INKS[n % 6], where = useRef(0), note = useRef(0);
  const box = wide ? 520 : 350, x = cx - box / 2 + (wide ? 110 : 0), y = wide ? 170 : H * 0.5 - 150, k = box / 300;

  useEffect(() => {
    nudge(500, () => setHint(true)); ready(thisShape(id));
    if (first) later(400, () => tell(TRACE_ASK));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const follow = (e: GestureResponderEvent) => {
    if (done) return;
    const a = (e.nativeEvent.pageX / s - x) / k, b = (e.nativeEvent.pageY / s - y) / k;
    let i = where.current;
    // Tay bé chưa vững nên chỉ cần ở gần nét; nét chạy theo tới điểm xa nhất mà ngón tay đã tới.
    for (let j = i; j < Math.min(pts.length, i + 14); j++) if (Math.hypot(pts[j][0] - a, pts[j][1] - b) < 30) i = j;
    if (i === where.current) return;
    where.current = i; setAt(i); setHint(false); nudge(4000, () => setHint(true));
    const step = Math.floor((i / pts.length) * 8);
    if (step > note.current) { note.current = step; void singNote(Math.min(7, step)); }
    if (i < pts.length - 3) return;
    setAt(pts.length - 1); setDone(true); nudge(0, () => setHint(false)); add('fun', 6); void sfx('win');
    fire(x + box / 2, y + box / 2, 'star', 14, box * 0.8); upTo = n + 1;
    tell(thisShape(id), () => later(500, onNext));
  };
  const art = useMemo(() => {
    const closed = !OPEN.includes(id), all = d(pts), [a, b] = pts[at], end = pts[pts.length - 1];
    return P(all, done && closed ? `${ink}55` : 'none', '#FFFFFF', 34) + P(all, 'none', '#C9B48A', 5, 'stroke-dasharray="2 15"') + (at ? P(d(pts.slice(0, at + 1)), 'none', ink, 22) : '')
      + (done ? '' : (OPEN.includes(id) ? star(end[0], end[1], 1.7) : '') + E(a, b, 17, 17, C.rose) + E(a, b, 8, 8, '#FFFFFF')) + (done && closed ? E(128, 150, 6, 8, C.ink) + E(172, 150, 6, 8, C.ink) + P('M134 172Q150 188 166 172', 'none', C.ink, 5) : '');
  }, [pts, at, done, id, ink]);
  const from = pts[at], to = pts[Math.min(pts.length - 1, at + 14)], kw = wide ? 260 : 150;
  return (
    <>
      <At x={x} y={y}><View style={[{ width: box * s, height: box * s, borderRadius: 40 * s, backgroundColor: '#FFFBF0' }, lift]}><Art body={art} vb="0 0 300 300" w={box * s} h={box * s} /></View></At>
      <Cat x={wide ? x - 340 : cx - kw / 2} y={wide ? H - 420 : y + box + 6} w={kw} outfit={outfit} talk={mouth} eyes={done ? 'happy' : 'up'} mouth={done ? 'open' : 'smile'} pose={done ? 'up' : 'idle'} />
      <View accessible accessibilityRole="image" accessibilityLabel={`Vẽ ${SHAPES[id]}`} onStartShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={follow} onResponderMove={follow}
        style={{ position: 'absolute', left: (x - 20) * s, top: (y - 20) * s, width: (box + 40) * s, height: (box + 40) * s, zIndex: 10, touchAction: 'none' } as unknown as ViewStyle} />
      {hint && !done && <HandHint key={`${n}-${at}`} from={[x + from[0] * k, y + from[1] * k]} to={[x + to[0] * k, y + to[1] * k]} />}
      <Sparks items={sparks} />
    </>
  );
}

const PARTS: Record<string, Region> = { face: 'head', top: 'stripe', ear: 'ear', nose: 'nose', belly: 'belly', hand: 'arm', foot: 'foot', tail: 'tail' };
let picture = { ...BLANK };
function Paint() {
  const { H, wide, cx, s, top } = useStage();
  const add = useGame((g) => g.add);
  const [ink, setInk] = useState(INKS[0]), [now, setNow] = useState(picture), [hint, setHint] = useState(true);
  const { tell, chew } = useTeller(), [sparks, fire] = useSparks(), later = useTimer(), note = useRef(0);
  useEffect(() => { later(400, () => tell(PAINT_ASK)); }, [later, tell]);
  const dab = wide ? 76 : 70, gap = wide ? 14 : 14, w = wide ? 460 : 318, k = w / 312, x = (wide ? cx - 90 : cx) - w / 2, y = wide ? 120 : top + 84;
  const save = (p: typeof picture) => { picture = p; setNow(p); };
  const tint = (e: GestureResponderEvent) => {
    const a = (e.nativeEvent.pageX / s - x) / k - 6, b = (e.nativeEvent.pageY / s - y) / k;
    const spot = spotAt(a, b), off = Math.abs(a - 150);
    const part: Region | null = b > 200 && b < 234 && off < 44 ? 'bow' : spot ? (spot.part === 'belly' && off > 44 ? 'body' : PARTS[spot.part]) : null;
    if (!part) return;
    buzz(); setHint(false); void singNote(note.current++ % 8); save({ ...now, [part]: ink }); add('fun', 1);
    fire(e.nativeEvent.pageX / s, e.nativeEvent.pageY / s, 'star', 3, 60);
  };
  const art = useMemo(() => coloredCat(now), [now]);
  return (
    <>
      <At x={x - 12} y={y - 10}>
        <View style={[{ width: (w + 24) * s, height: (396 * k + 20) * s, borderRadius: 40 * s, backgroundColor: '#CFE6F5', alignItems: 'center', justifyContent: 'center' }, lift]}><Art body={art} vb={DRAW_VB} w={w * s} h={396 * k * s} /></View>
      </At>
      <Pressable accessibilityRole="image" accessibilityLabel="Tranh mèo Kem" onPress={tint} style={{ position: 'absolute', left: x * s, top: y * s, width: w * s, height: 396 * k * s, zIndex: 8 }} />
      <At x={wide ? cx + 200 : cx - (dab * 4 + gap * 3) / 2} y={wide ? 170 : H - 236} w={wide ? dab * 2 + gap + 0.5 : dab * 4 + gap * 3 + 0.5} z={12} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
        {INKS.map((c, i) => (
          <Pressable key={c} accessibilityRole="button" accessibilityLabel={`Màu ${i + 1}`} accessibilityState={{ selected: c === ink }} onPress={() => { buzz(); void sfx('tap'); setInk(c); }}
            style={[{ width: dab * s, height: dab * s, borderRadius: dab * s, backgroundColor: c, borderWidth: (c === ink ? 7 : 3) * s, borderColor: c === ink ? C.ink : '#FFFFFF' }, lift]} />
        ))}
      </At>
      <At x={wide ? cx + 200 : cx - 84} y={wide ? 170 + (dab + gap) * 4 + 14 : H - 66} z={12} style={{ flexDirection: 'row', gap: 14 * s }}>
        <Btn label="Tô lại từ đầu" w={wide ? 76 : 77} h={wide ? 72 : 54} r={24} onPress={() => save({ ...BLANK })}><Icon name="trash" size={36} /></Btn>
        <Btn label="Xong rồi" w={wide ? 76 : 77} h={wide ? 72 : 54} r={24} bg={C.yellow} quiet onPress={() => { void sfx('win'); chew(1); fire(x + w / 2, y + 160 * k, 'heart', 14, 300); fire(x + w / 2, y + 220 * k, 'star', 12, 340); tell(PRETTY); }}><Icon name="check" size={40} color="#2E8B57" /></Btn>
      </At>
      {hint && <HandHint from={[wide ? cx + 240 : cx - (dab * 1.5 + gap * 1.5), wide ? 210 : H - 200]} to={[x + w * 0.42, y + 150 * k]} />}
      <Sparks items={sparks} />
    </>
  );
}
