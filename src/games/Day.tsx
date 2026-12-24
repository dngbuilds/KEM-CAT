/** Một ngày của Kem: bé chọn việc tiếp theo rồi làm cùng Kem, từ lúc thức dậy tới lúc đi ngủ. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { DUCK, HELD_SHOWER, HELD_SOAP, HELD_TOWEL, SUDS } from '../art/bath';
import { C, E, G, P, R, star } from '../art/draw';
import { PRIZES } from '../art/prizes';
import { BLANKET, NIGHTCAP, bathroom, bedroom, kitchen, living, meadow, table } from '../art/scenes';
import { ready } from '../audio/say';
import { sfx } from '../audio/sfx';
import type { Sound } from '../audio/synth';
import { FOOD } from '../learn';
import { DAY, DAY_END, DAY_LATER, DAY_NEXT, type Task } from '../lessons';
import { Teeth } from '../rooms/Teeth';
import { useGame } from '../store';
import { Cat, type Eyes, type Mouth, type Pose } from '../ui/Cat';
import { useSparks, useTimer } from '../ui/hooks';
import { Btn, buzz, Draggable, HandHint, Icon, lift, Sparks } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';
import { Finish, GameBar, useTeller } from './shell';

type Item = { vb: string; art: string };
const prize = (id: string): Item => ({ vb: PRIZES[id].vb, art: PRIZES[id].art });
const BASKET = R(6, 14, 68, 46, '#C98A4B', 14) + P('M6 30H74M6 44H74M22 16V58M40 16V58M58 16V58', 'none', '#A86C32', 3) + R(2, 8, 76, 12, '#E0A766', 6);
const TASKS = Object.keys(DAY) as Task[];
const PICS: Record<Task, Item> = { wake: prize('sun-with-face'), teeth: prize('toothbrush'), eat: prize('pancakes'), tidy: { vb: '0 0 80 63', art: BASKET }, bath: prize('bathtub'), sleep: prize('bed') };
const FOODS: Item[] = [{ vb: '0 0 80 60', art: FOOD.banhmi.art }, prize('cooking'), prize('glass-of-milk')];
const TOYS: Item[] = [prize('ball'), prize('car'), { vb: '0 -4 94 76', art: DUCK }, prize('blocks'), prize('robot')];
const TOOLS: { name: string; item: Item; sound: Sound }[] = [
  { name: 'Xà phòng', item: { vb: '0 0 120 120', art: HELD_SOAP }, sound: 'scrub' }, { name: 'Vòi sen', item: { vb: '-10 0 130 120', art: HELD_SHOWER }, sound: 'water' }, { name: 'Khăn tắm', item: { vb: '0 0 120 120', art: HELD_TOWEL }, sound: 'squeak' },
];
/** Chỗ có bọt trên người Kem, theo khung vẽ của mèo. */
const FOAM: [number, number, number][] = [[60, 90, 1.1], [240, 100, 1], [150, 48, 1.2], [104, 240, 1.1], [196, 250, 1.1], [150, 290, 1.3], [90, 320, 1], [210, 320, 1], [150, 225, 1], [70, 160, 0.9], [230, 165, 0.9], [150, 340, 1]];
const STROKES = 12;
const mix = <X,>(a: X[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const fit = (i: Item, box: number) => { const [, , a, b] = i.vb.split(' ').map(Number), k = box / Math.max(a, b); return [a * k, b * k]; };
function Fit({ item, box }: { item: Item; box: number }) { const { s } = useStage(), [w, h] = fit(item, box); return <Art body={item.art} vb={item.vb} w={w * s} h={h * s} />; }

/** Trời ngoài sân ngả dần từ sáng sang chiều rồi tối theo số việc đã làm. */
const outside = (step: number) => (w: number, h: number) => {
  const p = step / (TASKS.length - 1), late = step >= 4, night = step >= 5, x = w * (0.14 + 0.72 * p), y = 176 - 40 * Math.sin(Math.PI * (0.12 + 0.76 * p));
  return meadow(w, h).replace('#CDEBF3', night ? '#4B4F97' : late ? '#FFC9A3' : '#CDEBF3').replaceAll('#7DBB62', night ? '#4C7F5C' : '#7DBB62').replace('#5FA045', night ? '#3C6A4A' : '#5FA045')
    + (night ? [40, 120, 210, 300, 360].map((a, i) => star((a * w) / 390, 130 + (i % 3) * 34, 0.8)).join('') + E(x, y, 32, 32, '#FFF3C4') + E(x - 13, y - 8, 28, 28, '#4B4F97') : E(x, y, 34, 34, late ? '#FF9B54' : C.yellow));
};
const morning = (a: string) => a.replaceAll('#5B5FA8', '#BFE3F5').replaceAll('#3E3F7C', '#8CC4DC');

export function Day({ onExit }: { onExit: () => void }) {
  const { W, H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add);
  const [at, setAt] = useState(0), [mode, setMode] = useState<'pick' | 'do' | 'end'>('do'), [n, setN] = useState(0), [tool, setTool] = useState(0), [gone, setGone] = useState<number[]>([]);
  const [hop, setHop] = useState(0), [hint, setHint] = useState(false), [over, setOver] = useState(false), [cards, setCards] = useState<Task[]>([]);
  const { tell, mouth, chew } = useTeller(), [sparks, fire] = useSparks(), later = useTimer(), nudge = useTimer();
  const dark = useSharedValue(0), shade = useAnimatedStyle(() => ({ opacity: dark.value }));
  const task = TASKS[at], doing = mode === 'do';
  const wait = useCallback((ms = 3500) => { setHint(false); nudge(ms, () => setHint(true)); }, [nudge]);

  const begin = useCallback((i: number) => {
    setAt(i); setMode('do'); setN(0); setTool(0); setGone([]); wait();
    ready(DAY[TASKS[i]].end); tell(DAY[TASKS[i]].ask);
  }, [tell, wait]);
  useEffect(() => { later(500, () => begin(0)); }, [begin, later]);
  const pick = (i: number) => {
    setAt(i); setMode('pick'); setN(0); setTool(0); wait(8000);
    // Một thẻ đúng, một việc đã làm và một việc để sau, cho bé nhớ lại thứ tự.
    setCards(mix([TASKS[i], ...mix(TASKS.filter((_, j) => j !== i)).slice(0, 2)]));
    ready(DAY[TASKS[i]].ask, DAY_LATER); tell(DAY_NEXT);
  };
  const choose = (t: Task) => {
    buzz();
    if (t !== task) { void sfx('pop'); wait(5000); tell(`${DAY_LATER} ${DAY_NEXT}`); return; }
    void sfx('chime'); begin(at);
  };
  const finish = () => {
    setMode('end'); nudge(0, () => setHint(false)); add('fun', 6);
    if (task !== 'sleep') { setHop((v) => v + 1); void sfx('yay'); fire(cx, H * 0.45, 'star', 12, 280); } else void sfx('yawn');
    tell(DAY[task].end, () => later(500, () => {
      if (at + 1 < TASKS.length) return pick(at + 1);
      tell(DAY_END, () => { dark.value = withTiming(0, { duration: 300 }); setOver(true); });
    }));
  };

  const bed = mode !== 'pick' && (task === 'wake' || task === 'sleep'), by = wide ? H - 330 : H - 344, ty = wide ? H - 256 : H - 314;
  const w = bed ? 266 : wide ? 330 : 250, k = w / 300, x = cx - w / 2, y = bed ? by - 128 : task === 'eat' && mode !== 'pick' ? ty - 330 * k : H - (wide ? 190 : 200) - 392 * k, my = y + 190 * k;
  const room = useMemo(() => (mode === 'pick' ? outside(at) : task === 'wake' ? (a: number, b: number) => morning(bedroom(a, b, a / 2, by, false)) : task === 'sleep' ? (a: number, b: number) => bedroom(a, b, a / 2, by)
    : task === 'eat' ? (a: number, b: number) => kitchen(a, b, ty) : task === 'bath' ? (a: number, b: number) => bathroom(a, b, a / 2) : living), [mode, at, task, by, ty]);

  const poke = () => { // Gọi dậy: chạm ba cái thì Kem mở mắt.
    if (!doing || task !== 'wake') return;
    buzz(); wait(); const v = n + 1; setN(v); setHop((q) => q + 1); void sfx(v < 3 ? 'mew' : 'yawn');
    if (v === 3) { nudge(0, () => setHint(false)); later(700, finish); }
  };
  const feed = (i: number) => {
    if (!doing || gone.includes(i)) return;
    const all = [...gone, i]; setGone(all); wait(); chew(3); void sfx('chomp'); add('food', 8); setHop((v) => v + 1); fire(cx, y + 60 * k, 'heart', 4, 160);
    if (all.length === FOODS.length) later(900, finish);
  };
  const store = (i: number) => {
    if (!doing || gone.includes(i)) return;
    const all = [...gone, i]; setGone(all); wait(); void sfx('pop'); fire(bx, basketY + 20, 'star', 4, 90);
    if (all.length === TOYS.length) later(600, finish);
  };
  /** Mỗi lần xoa là một nhịp; đủ nhịp thì sang dụng cụ kế tiếp. */
  const rub = (by1: number) => {
    if (!doing || task !== 'bath') return;
    const v = Math.min(STROKES, n + by1);
    void sfx(TOOLS[tool].sound); add('clean', by1 * 1.5); wait();
    if (v < STROKES) { setN(v); return; }
    if (tool < TOOLS.length - 1) { void sfx('chime'); setTool(tool + 1); setN(0); } else { setN(v); finish(); }
  };
  const [spot] = useState({ x: 0, y: 0 });
  const slideOver = (a: number, b: number) => { if (Math.hypot(a - spot.x, b - spot.y) > 34 && a > x && a < x + w && b > y && b < y + 390 * k) { spot.x = a; spot.y = b; rub(1); } };
  const lamp = () => { if (!doing || n) return; setN(1); void sfx('tap'); dark.value = withTiming(0.55, { duration: 900 }); nudge(0, () => setHint(false)); later(900, finish); };

  // Bọt phủ dần, bị xối trôi dần, rồi lau khô.
  const foam = task !== 'bath' || mode === 'pick' ? '' : FOAM.filter((_, i) => (tool === 0 ? i < n : tool === 1 ? i >= n : false)).map(([a, b, z], i) => G(`translate(${a - 34 * z} ${b - 34 * z}) scale(${z * 1.15})`, SUDS[i % 3])).join('')
    + (tool === 1 || (tool === 2 && doing) ? FOAM.filter((_, i) => (tool === 1 ? i < n : i >= n)).map(([a, b]) => P(`M${a} ${b - 12}C${a + 7} ${b - 3} ${a + 9} ${b + 1} ${a + 9} ${b + 5}C${a + 9} ${b + 15} ${a - 9} ${b + 15} ${a - 9} ${b + 5}C${a - 9} ${b + 1} ${a - 7} ${b - 3} ${a} ${b - 12}Z`, '#6EC3EC', '#FFFFFF', 1.5)).join('') : '');
  const slept = mode === 'pick' ? false : task === 'wake' ? n < 3 && doing : task === 'sleep' ? n > 0 : false;
  const face: { eyes: Eyes; mouth: Mouth; pose: Pose } = slept ? { eyes: 'sleep', mouth: 'sleep', pose: 'idle' } : mode === 'end' ? { eyes: 'happy', mouth: 'open', pose: 'up' }
    : doing && task === 'bath' ? { eyes: tool === 1 ? 'squint' : 'happy', mouth: 'smile', pose: n % 4 < 2 ? 'idle' : 'up' } : { eyes: doing && !bed ? 'up' : 'open', mouth: 'smile', pose: 'idle' };
  const wears = bed || (task === 'bath' && mode !== 'pick') ? { skin: outfit.skin, hair: bed ? outfit.hair : undefined } : outfit;

  const cw = wide ? 160 : 112, gap = wide ? 20 : 10, basketY = H - (wide ? 176 : 172), bx = cx;
  const spots: [number, number][] = wide ? [[-430, 210], [-300, 130], [300, 130], [420, 210], [-470, 330]] : [[-138, 178], [134, 184], [-140, 268], [138, 276], [-134, 90]];
  if (task === 'teeth' && doing) return <Teeth onDone={() => { add('clean', 5); finish(); }} />;
  return (
    <>
      <Animated.View key={mode === 'pick' ? `out${at}` : task} entering={FadeIn.duration(260)} style={StyleSheet.absoluteFill}><Backdrop draw={room} raw={mode === 'pick' || bed} /></Animated.View>
      <GameBar onExit={onExit}>
        <View accessibilityLabel={`Xong ${at} trên ${TASKS.length} việc`} style={{ flexDirection: 'row', gap: 4 * s, backgroundColor: 'rgba(255,248,232,0.9)', borderRadius: 24 * s, paddingHorizontal: 10 * s, paddingVertical: 6 * s }}>
          {TASKS.map((t, i) => <View key={t} style={{ opacity: i < at || (i === at && mode === 'end') ? 1 : i === at ? 0.55 : 0.2 }}><Fit item={PICS[t]} box={wide ? 40 : 30} /></View>)}
        </View>
      </GameBar>
      <Cat x={x} y={y} w={w} outfit={wears} talk={mouth} bounce={hop} front={foam} extraHead={bed ? NIGHTCAP : undefined} {...face} />
      {bed && <Pic x={cx - 195} y={by + 26} w={390} h={214} vb="0 0 390 214" body={BLANKET} />}
      {task === 'eat' && mode !== 'pick' && <Pic x={0} y={0} w={W} h={H} body={table(W, H, ty, cx, k)} />}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#12143C', zIndex: 5 }, shade]} />
      {task === 'wake' && doing && <Pressable accessibilityRole="button" accessibilityLabel="Gọi mèo Kem dậy" onPress={poke} style={{ position: 'absolute', left: (cx - 150) * s, top: (by - 150) * s, width: 300 * s, height: 330 * s, zIndex: 7 }} />}
      {mode === 'pick' && (
        <At x={cx - (cw * 3 + gap * 2) / 2} y={H - (wide ? 178 : 168)} z={10} style={{ flexDirection: 'row', gap: gap * s }}>
          {cards.map((c) => (
            <Pressable key={c} accessibilityRole="button" accessibilityLabel={DAY[c].name} onPress={() => choose(c)}
              style={({ pressed }) => [{ width: cw * s, height: cw * 1.05 * s, borderRadius: 30 * s, backgroundColor: hint && c === task ? C.yellow : C.cream, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] }, lift]}>
              <Fit item={PICS[c]} box={cw * 0.72} />
            </Pressable>
          ))}
        </At>
      )}
      {task === 'eat' && doing && (
        <At x={cx - (cw * 3 + gap * 2) / 2} y={ty + (wide ? 70 : 60)} z={10} style={{ flexDirection: 'row', gap: gap * s }}>
          {FOODS.map((it, i) => (gone.includes(i) ? <View key={i} style={{ width: cw * s, height: cw * s }} /> : (
            <Draggable key={i} label={['Bánh mì', 'Trứng', 'Sữa'][i]} w={cw} h={cw} r={30} grow={1.2} onStart={() => setHint(false)} onTap={() => feed(i)} onDrop={(a, b) => { if (Math.hypot(a - cx, b - my) < 130 * k) feed(i); else wait(); }}><Fit item={it} box={cw * 0.72} /></Draggable>
          )))}
        </At>
      )}
      {task === 'tidy' && mode !== 'pick' && (
        <>
          <Pic x={bx - 95} y={basketY} w={190} h={150} vb="0 0 80 63" body={BASKET} />
          <At x={bx - 80} y={basketY - 26} w={160} style={{ flexDirection: 'row', justifyContent: 'center' }}>{gone.map((i) => <Fit key={i} item={TOYS[i]} box={34} />)}</At>
          {doing && TOYS.map((it, i) => (gone.includes(i) ? null : (
            <At key={i} x={cx + spots[i][0] - 46} y={basketY - spots[i][1]} z={10}>
              <Draggable label={`Đồ chơi ${i + 1}`} w={92} h={92} bg="rgba(255,248,232,0.55)" r={46} grow={1.2} onStart={() => setHint(false)} onTap={() => store(i)} onDrop={(a, b) => { if (Math.hypot(a - bx, b - basketY - 50) < 130) store(i); else wait(); }}><Fit item={it} box={74} /></Draggable>
            </At>
          )))}
        </>
      )}
      {task === 'bath' && doing && (
        <At x={cx - 65} y={H - (wide ? 160 : 166)} z={10}>
          <Draggable key={tool} label={TOOLS[tool].name} w={130} h={124} bg={C.yellow} r={36} grow={1.15} onStart={() => setHint(false)} onTap={() => rub(4)} onMove={slideOver} onDrop={() => wait()}><Fit item={TOOLS[tool].item} box={104} /></Draggable>
        </At>
      )}
      {task === 'sleep' && doing && !n && <At x={cx - 60} y={H - (wide ? 140 : 150)} z={10}><Btn label="Tắt đèn" w={120} h={104} r={34} bg={C.yellow} quiet onPress={lamp}><Icon name="lamp" size={70} /></Btn></At>}
      {hint && doing && <HandHint key={`${task}${tool}`} {...(task === 'wake' ? { from: [cx, by + 60], to: [cx, by - 20] } : task === 'sleep' ? { from: [cx, H - 220], to: [cx, H - 100] }
        : task === 'eat' ? { from: [cx + ([0, 1, 2].find((i) => !gone.includes(i))! - 1) * (cw + gap), ty + 120], to: [cx, my] }
          : task === 'tidy' ? { from: [cx + spots[TOYS.findIndex((_, i) => !gone.includes(i))][0], basketY - spots[TOYS.findIndex((_, i) => !gone.includes(i))][1] + 46], to: [bx, basketY + 40] } : { from: [cx, H - 110], to: [cx, y + 200 * k] }) as { from: [number, number]; to: [number, number] }} />}
      <Sparks items={sparks} />
      {over && <Finish game="day" onExit={onExit} onAgain={() => { setOver(false); begin(0); }} />}
    </>
  );
}
