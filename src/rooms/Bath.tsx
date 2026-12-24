import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Art } from '../art/Art';
import { BUBBLE, DRIP, DUCK, HELD_SHOWER, HELD_SOAP, HELD_TOWEL, SUDS, TAP, TUB_BACK, TUB_FRONT, mud as mudArt, wave } from '../art/bath';
import { C, E, P } from '../art/draw';
import { bathroom } from '../art/scenes';
import type { Playing } from '../audio/device';
import { sfx } from '../audio/sfx';
import { useGame } from '../store';
import { Cat, type Eyes, type Pose } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { Btn, Draggable, HandHint, Icon, Sparks } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';
import { Water } from '../ui/Water';
import { Teeth } from './Teeth';

type Tool = 'soap' | 'shower' | 'towel';
const TOOLS: [Tool, string][] = [['soap', 'Xà bông'], ['shower', 'Vòi sen'], ['towel', 'Khăn']];
/** Vết bùn khắp người: [x, y, bán kính] trong khung 300 x 390. Mỗi vết cần chà 3 lần. */
const MUD: [number, number, number][] = [[80, 76, 20], [224, 100, 17], [66, 164, 14], [226, 176, 15], [150, 262, 22], [110, 236, 14], [190, 298, 17], [84, 272, 14], [218, 262, 14], [118, 304, 15]];
const DRIPS: [number, number][] = [[92, 60], [200, 58], [58, 130], [244, 136], [120, 96], [182, 104], [106, 246], [196, 250], [150, 284], [118, 316], [186, 318]];
type Blob = { id: number; x: number; y: number; size: number; kind: number; out: boolean };
type Float = { id: number; x: number; y: number; size: number };
const onCat = (u: number, v: number) => ((u - 150) / 118) ** 2 + ((v - 128) / 94) ** 2 < 1 || ((u - 150) / 92) ** 2 + ((v - 285) / 95) ** 2 < 1;

const Suds = memo(function Suds({ x, y, size, kind, out }: Blob) {
  const { s } = useStage();
  const pop = useSharedValue(0), gone = useSharedValue(0);
  useEffect(() => { pop.value = withSpring(1, { damping: 9, stiffness: 170 }); }, [pop]);
  useEffect(() => { if (out) gone.value = withTiming(1, { duration: 620, easing: Easing.in(Easing.quad) }); }, [out, gone]);
  const st = useAnimatedStyle(() => ({ opacity: 1 - gone.value, transform: [{ translateY: 110 * s * gone.value }, { scaleX: pop.value * (1 - 0.35 * gone.value) }, { scaleY: pop.value * (1 + 0.5 * gone.value) }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (x - size / 2) * s, top: (y - size / 2) * s }, st]}><Art body={SUDS[kind]} vb="0 0 60 60" w={size * s} h={size * s} /></Animated.View>;
});
/** Bong bóng xà phòng bay lên, lắc lư. */
const Rising = memo(function Rising({ x, y, size }: Float) {
  const { s } = useStage();
  const p = useSharedValue(0), [sway] = useState(() => Math.random() * 6);
  useEffect(() => { p.value = withTiming(1, { duration: 2600, easing: Easing.out(Easing.quad) }); }, [p]);
  const st = useAnimatedStyle(() => ({ opacity: p.value > 0.9 ? (1 - p.value) * 10 : Math.min(1, p.value * 8), transform: [{ translateX: Math.sin(p.value * 7 + sway) * 20 * s }, { translateY: -260 * p.value * s }, { scale: 0.5 + 0.6 * p.value + (p.value > 0.93 ? 0.5 : 0) }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (x - size / 2) * s, top: (y - size / 2) * s, zIndex: 14 }, st]}><Art body={BUBBLE} vb="0 0 60 60" w={size * s} h={size * s} /></Animated.View>;
});

/** Nước trong bồn: hai lớp sóng trôi ngược nhau. */
function TubWater({ w, h, back }: { w: number; h: number; back?: boolean }) {
  const { s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: back ? 3600 : 2600, easing: Easing.linear }), -1); return () => cancelAnimation(p); }, [p, back]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: (back ? -100 + 100 * p.value : -100 * p.value) * s }, { translateY: Math.sin(p.value * Math.PI * 2) * 2 * s }] }));
  const art = useMemo(() => (back ? wave('#8FD3F5', 5) : wave('#6CC4EE', 6)), [back]);
  return (
    <View pointerEvents="none" style={{ width: w * s, height: h * s, overflow: 'hidden', borderBottomLeftRadius: h * 0.96 * s, borderBottomRightRadius: h * 0.96 * s, opacity: back ? 1 : 0.62 }}>
      <Animated.View style={st}><Art body={art} vb="0 0 700 160" w={700 * s} h={160 * s} /></Animated.View>
    </View>
  );
}
function Bob({ x, y, by = 4, ms = 1400, tilt = 5, children }: { x: number; y: number; by?: number; ms?: number; tilt?: number; children: React.ReactNode }) {
  const { s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }), -1, true); return () => cancelAnimation(p); }, [p, ms]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: by * p.value * s }, { rotate: `${(p.value - 0.5) * tilt}deg` }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x * s, top: y * s }, st]}>{children}</Animated.View>;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
/** Dây vòi nối từ tường tới tay cầm, võng xuống theo trọng lực. */
function Hose({ fx, fy, x, y }: { fx: SharedValue<number>; fy: SharedValue<number>; x: number; y: number }) {
  const { W, H, s } = useStage();
  const line = useAnimatedProps(() => {
    const ax = fx.value + 34 * s, ay = fy.value + 34 * s;
    return { d: `M${ax} ${ay}C${ax + 24 * s} ${ay + 90 * s} ${x - 10 * s} ${Math.max(ay, y) + 120 * s} ${x} ${y}` };
  });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, zIndex: 11 }}>
      <Svg width={W * s} height={H * s}>
        <AnimatedPath animatedProps={line} stroke="#8FA1AD" strokeWidth={11 * s} strokeLinecap="round" fill="none" />
        <AnimatedPath animatedProps={line} stroke="#DCE5EA" strokeWidth={6 * s} strokeDasharray={[5 * s, 4 * s]} fill="none" />
      </Svg>
    </View>
  );
}
const HELD: Record<Tool, string> = { soap: HELD_SOAP, shower: HELD_SHOWER, towel: HELD_TOWEL };
/** Miệng vòi lệch so với ngón tay (đơn vị thiết kế). */
const NOZZLE = { x: -46, y: -28 };
function Held({ tool, fx, fy }: { tool: Tool; fx: SharedValue<number>; fy: SharedValue<number> }) {
  const { s } = useStage();
  const grow = useSharedValue(0.5);
  useEffect(() => { grow.value = withSpring(1, { damping: 11, stiffness: 200 }); }, [grow]);
  // Hình vòi: miệng ở (34, 62) trong khung, nên đặt sao cho trùng với điểm nước phun ra.
  const ox = tool === 'shower' ? NOZZLE.x - 34 : -60, oy = tool === 'shower' ? NOZZLE.y - 62 : -60;
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: fx.value + ox * s }, { translateY: fy.value + oy * s }, { scale: grow.value }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, zIndex: 20 }, st]}><Art body={HELD[tool]} vb="0 0 120 120" w={120 * s} h={120 * s} /></Animated.View>;
}
/** Ánh lấp lánh khi đã sạch bong. */
function Glint({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  const { s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 380 }), withTiming(0, { duration: 420 }), withDelay(300, withTiming(0, { duration: 0 }))), 3)); return () => cancelAnimation(p); }, [p, delay]);
  const st = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scale: p.value }, { rotate: `${p.value * 45}deg` }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (x - size / 2) * s, top: (y - size / 2) * s, zIndex: 16 }, st]}><Art body='<path d="M30 0C32 22 38 28 60 30C38 32 32 38 30 60C28 38 22 32 0 30C22 28 28 22 30 0Z" fill="#FFFFFF"/>' vb="0 0 60 60" w={size * s} h={size * s} /></Animated.View>;
}

const LED = ['#FF4F87', '#FFD02E', '#3FD0F5', '#7BE05A', '#B98BFF'];
const GROUPS = [0, 1, 2];
type Bulb = { x: number; y: number; c: string };
/** Một nhóm đèn sáng dần rồi tắt dần. Mỗi nhóm lệch pha nên cả dây chạy đuổi nhau, không đèn nào nháy quá 2 lần mỗi giây. */
function Glow({ body, group, lively }: { body: string; group: number; lively: boolean }) {
  const { W, H, s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => {
    const ms = lively ? 300 : 520, ease = Easing.inOut(Easing.quad);
    p.value = withDelay((group * ms * 2) / 3, withRepeat(withSequence(withTiming(1, { duration: ms, easing: ease }), withTiming(0, { duration: ms, easing: ease })), -1));
    return () => cancelAnimation(p);
  }, [p, group, lively]);
  const st = useAnimatedStyle(() => ({ opacity: 0.08 + 0.92 * p.value }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Art body={body} vb={`0 0 ${W} ${H}`} w={W * s} h={H * s} /></Animated.View>;
}
/** Dây đèn LED nhiều màu. wire là đường dây nối giữa các bóng. */
const Leds = memo(function Leds({ bulbs, wire, lively, r }: { bulbs: Bulb[]; wire?: string; lively: boolean; r: number }) {
  const { W, H, s } = useStage();
  const off = useMemo(() => (wire ? P(wire, 'none', '#4C7F92', 3) : '') + bulbs.map((b) => E(b.x, b.y, r + 1.6, r + 1.6, '#FFFFFF') + E(b.x, b.y, r, r, b.c, 'opacity="0.45"')).join(''), [bulbs, wire, r]);
  const on = useMemo(() => GROUPS.map((g) => bulbs.filter((_, i) => i % 3 === g).map((b) => E(b.x, b.y, r * 2.9, r * 2.9, b.c, 'opacity="0.22"') + E(b.x, b.y, r * 1.9, r * 1.9, b.c, 'opacity="0.4"') + E(b.x, b.y, r, r, b.c) + E(b.x, b.y, r * 0.5, r * 0.5, '#FFFFFF')).join('')), [bulbs, r]);
  return (
    <>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}><Art body={off} vb={`0 0 ${W} ${H}`} w={W * s} h={H * s} /></View>
      {on.map((body, g) => <Glow key={g} body={body} group={g} lively={lively} />)}
    </>
  );
});
/** Dây đèn võng trên tường, mỗi nhịp một đoạn cong. */
function wallLights(W: number, y: number, spans: number) {
  const w = (W + 20) / spans, sag = 34, per = 6, bulbs: Bulb[] = [];
  let wire = `M-10 ${y}`;
  for (let i = 0; i < spans; i++) {
    const x0 = -10 + i * w;
    wire += `Q${x0 + w / 2} ${y + sag * 2} ${x0 + w} ${y}`;
    for (let j = 0; j < per; j++) { const t = (j + 0.5) / per; bulbs.push({ x: x0 + w * t, y: y + 4 * sag * t * (1 - t) + 5, c: LED[bulbs.length % LED.length] }); }
  }
  return { bulbs, wire };
}

let serial = 0;
export function Bath() {
  const { W, H, wide, cx, s, top } = useStage();
  const skin = useGame((g) => g.outfit.skin), add = useGame((g) => g.add), setFull = useGame((g) => g.setFull);
  const [teeth, setTeeth] = useState(false);
  const [dirt, setDirt] = useState(() => MUD.map(() => 3));
  const [suds, setSuds] = useState<Blob[]>([]);
  const [air, setAir] = useState<Float[]>([]);
  const [drips, setDrips] = useState<number[]>([]);
  const [tool, setTool] = useState<Tool | null>(null);
  const [shine, setShine] = useState(0);
  const [idle, setIdle] = useState(true);
  const [mood, setMood] = useState<{ eyes: Eyes; pose: Pose }>({ eyes: 'open', pose: 'idle' });
  const [hop, setHop] = useState(0);
  const [sparks, fire] = useSparks();
  const [mouth, chew] = useMouth();
  const calm = useTimer(), nudge = useTimer(), sweep = useRef<ReturnType<typeof setInterval>>(undefined);
  const fx = useSharedValue(0), fy = useSharedValue(0);
  const track = useMemo(() => ({ x: fx, y: fy }), [fx, fy]);
  const hx = useDerivedValue(() => fx.value + NOZZLE.x * s), hy = useDerivedValue(() => fy.value + NOZZLE.y * s);
  const at = useRef({ x: 0, y: 0, u: 0, v: 0, sound: 0, bubble: 0 });
  const noise = useRef<{ on: boolean; p: Playing | null }>({ on: false, p: null });
  const outfit = useMemo(() => ({ skin }), [skin]);

  const w = wide ? 330 : 280, k = w / 300, bottom = H - (wide ? 156 : 218);
  const y = bottom - 396 * k, x = cx - w / 2, tw = wide ? 500 : 372, tk = tw / 400, rim = bottom - 108 * tk;
  const line = rim + 26 * tk;
  const body = useMemo(() => ({ x: x * s, y: y * s, k: k * s, line: line * s }), [x, y, k, line, s]);

  const live = suds.filter((b) => !b.out).length, muddy = dirt.some((d) => d > 0);
  const step: Tool | 'done' = shine ? 'done' : muddy || (live < 14 && !drips.length) ? 'soap' : live ? 'shower' : drips.length ? 'towel' : 'soap';
  // Khung hình đọc giá trị mới nhất trong các vòng hẹn giờ.
  const ref = useRef({ dirt, suds, drips });
  ref.current = { dirt, suds, drips };

  const quiet = useCallback(() => { noise.current.on = false; noise.current.p?.stop(); noise.current.p = null; }, []);
  useEffect(() => () => { clearInterval(sweep.current); quiet(); }, [quiet]);

  const work = (t: Tool, sx: number, sy: number) => {
    const m = at.current, now = Date.now();
    m.x = sx; m.y = sy;
    const u = (sx - x) / k, v = (sy - y) / k;
    if (t === 'shower' || Math.hypot(u - m.u, v - m.v) < 13) return;
    m.u = u; m.v = v;
    if (!onCat(u, v)) return;
    if (now - m.sound > 260) { m.sound = now; void sfx(t === 'soap' && Math.random() < 0.35 ? 'squeak' : 'scrub'); }
    if (t === 'soap') {
      setShine(0);
      setDirt((d) => (d.some((h, i) => h && Math.hypot(MUD[i][0] - u, MUD[i][1] - v) < 42) ? d.map((h, i) => (h && Math.hypot(MUD[i][0] - u, MUD[i][1] - v) < 42 ? h - 1 : h)) : d));
      setSuds((b) => (b.filter((z) => !z.out).length > 44 ? b : [...b, { id: ++serial, x: sx + (Math.random() - 0.5) * 26 * k, y: sy + (Math.random() - 0.5) * 24 * k, size: (38 + Math.random() * 26) * k, kind: serial % 3, out: false }]));
      if (now - m.bubble > 300) { m.bubble = now; setAir((a) => [...a.slice(-9), { id: ++serial, x: sx + (Math.random() - 0.5) * 50, y: sy - 20, size: 20 + Math.random() * 30 }]); }
      setMood({ eyes: 'happy', pose: v > 200 ? 'up' : 'idle' });
      add('clean', 0.7);
    } else {
      const left = ref.current.drips.filter((i) => Math.hypot(DRIPS[i][0] - u, DRIPS[i][1] - v) > 44);
      setMood({ eyes: 'happy', pose: 'hold' });
      if (left.length !== ref.current.drips.length) {
        ref.current.drips = left; setDrips(left);
        if (!left.length) finish();
      }
    }
  };
  /** Nước xả liên tục kể cả khi bé giữ yên tay. */
  const rinse = useRef(() => {});
  rinse.current = () => {
    const nu = (at.current.x + NOZZLE.x - x) / k, nv = (at.current.y + NOZZLE.y - y) / k;
    if (nu < -10 || nu > 310) { setMood({ eyes: 'open', pose: 'idle' }); return; }
    setMood({ eyes: nv < 100 ? 'squint' : 'happy', pose: nv < 100 ? 'hold' : 'up' });
    const hit = ref.current.suds.filter((b) => !b.out && Math.abs((b.x - x) / k - nu) < 66 && (b.y - y) / k > nv - 20).sort((a, b) => a.y - b.y).slice(0, 2).map((b) => b.id);
    if (!ref.current.drips.length) setDrips(DRIPS.map((_, i) => i));
    if (!hit.length) return;
    add('clean', 0.8);
    const next = ref.current.suds.map((b) => (hit.includes(b.id) ? { ...b, out: true } : b));
    ref.current.suds = next; setSuds(next);
    setTimeout(() => setSuds((l) => l.filter((b) => !hit.includes(b.id))), 700);
    if (!next.some((b) => !b.out)) { void sfx('chime'); fire(cx, y + 80, 'drop', 5, 200); }
  };
  useEffect(() => {
    if (tool !== 'shower') return;
    const t = setInterval(() => rinse.current(), 80);
    return () => clearInterval(t);
  }, [tool]);

  const finish = () => {
    if (ref.current.suds.some((b) => !b.out) || ref.current.dirt.some((d) => d > 0)) return; // Còn bẩn thì chưa xong.
    setShine((n) => n + 1); setHop((n) => n + 1); chew(2, 220);
    void sfx('win'); fire(cx, y + 60, 'heart', 8, 260);
    add('clean', 100); add('fun', 10);
    calm(2600, () => setMood({ eyes: 'open', pose: 'idle' }));
    setMood({ eyes: 'happy', pose: 'up' });
  };
  const grab = (t: Tool) => {
    clearInterval(sweep.current); setIdle(false); setTool(t);
    if (t === 'shower') {
      noise.current.on = true;
      void sfx('shower', true).then((p) => { if (noise.current.on) noise.current.p = p; else p?.stop(); });
    }
  };
  const release = () => {
    clearInterval(sweep.current); setTool(null); quiet();
    if (!ref.current.drips.length || tool !== 'towel') calm(700, () => setMood({ eyes: 'open', pose: 'idle' }));
    nudge(2200, () => setIdle(true));
  };
  /** Bé chỉ bấm chứ không kéo: món đồ tự chạy khắp người mèo một lượt. */
  const auto = (t: Tool) => {
    grab(t);
    let i = 0;
    const move = () => {
      const p = i++ / 46;
      if (p > 1) return release();
      const u = 150 + Math.sin(p * Math.PI * 9) * 88, v = t === 'shower' ? 10 : 60 + 270 * p;
      const sx = x + u * k - (t === 'shower' ? NOZZLE.x : 0), sy = y + v * k - (t === 'shower' ? NOZZLE.y + 50 : 0);
      fx.value = i === 1 ? sx * s : withTiming(sx * s, { duration: 60 }); fy.value = i === 1 ? sy * s : withTiming(sy * s, { duration: 60 });
      work(t, sx, sy);
    };
    move();
    sweep.current = setInterval(move, 60);
  };

  const wall = useMemo(() => wallLights(W, wide ? 120 : top + 124, wide ? 4 : 2), [W, wide, top]);
  const tubBulbs = useMemo(() => Array.from({ length: 13 }, (_, i) => ({ x: cx + (i - 6) * tw * 0.068, y: rim + 58 * tk, c: LED[i % LED.length] })), [cx, tw, rim, tk]);
  const front = useMemo(() => dirt.map((h, i) => (h ? mudArt(...MUD[i], h) : '')).join(''), [dirt]);
  useEffect(() => () => setFull(false), [setFull]);
  if (teeth) return <Teeth onDone={() => { setTeeth(false); setFull(false); }} />;
  const bw = wide ? 96 : 76, bh = wide ? 96 : 78, gap = wide ? 16 : 10, len = bw * 4 + gap * 3, bx = cx - len / 2, by = wide ? H - 36 - bh : H - 112 - bh;
  const order = TOOLS.findIndex(([t]) => t === step);
  const tapX = cx + (wide ? 250 : 158), tapY = y + 30 * k;
  return (
    <>
      <Backdrop draw={backdrop} hang />
      <Leds {...wall} lively={!!tool} r={wide ? 7 : 6} />
      <Pic x={tapX - 6} y={tapY - 6} w={48} h={52} vb="-4 -4 48 52" body={TAP} />
      <Pic x={cx - tw / 2} y={rim} w={tw} h={130 * tk} vb="0 0 400 130" body={TUB_BACK} />
      <At x={cx - tw * 0.445} y={line - 7}><TubWater w={tw * 0.89} h={bottom - line + 5} back /></At>
      <Cat x={x} y={y} w={w} outfit={outfit} eyes={mood.eyes} pose={mood.pose} front={front} bounce={hop} talk={mouth} />
      {suds.map((b) => <Suds key={b.id} {...b} />)}
      {drips.map((i) => <Bob key={i} x={x + DRIPS[i][0] * k - 8} y={y + DRIPS[i][1] * k - 10} by={9} ms={900 + (i % 4) * 260} tilt={0}><Art body={DRIP} vb="0 0 20 28" w={16 * s} h={22 * s} /></Bob>)}
      <At x={cx - tw * 0.445} y={line}><TubWater w={tw * 0.89} h={bottom - line - 2} /></At>
      <Bob x={cx + tw * 0.2} y={line - 46} by={5}><Art body={DUCK} vb="0 0 94 72" w={78 * s} h={60 * s} /></Bob>
      {[[-0.42, 54, 0], [-0.31, 40, 1], [0.38, 48, 2]].map(([a, z, i]) => <Bob key={i} x={cx + tw * a} y={line - z * 0.6} by={3} ms={1100 + i * 300}><Art body={SUDS[i]} vb="0 0 60 60" w={z * s} h={z * s} /></Bob>)}
      <Pic x={cx - tw / 2} y={rim} w={tw} h={130 * tk} vb="0 0 400 130" body={TUB_FRONT} />
      <Leds bulbs={tubBulbs} lively={!!tool} r={5.5 * tk} />
      {tool === 'shower' && <><Hose fx={fx} fy={fy} x={(tapX + 6) * s} y={(tapY + 36) * s} /><Water hx={hx} hy={hy} body={body} /></>}
      {air.map((b) => <Rising key={b.id} {...b} />)}
      {!!shine && [[70, 40, 60], [240, 70, 46], [40, 190, 40], [262, 230, 54], [150, 20, 38], [120, 250, 34]].map(([a, b, z], i) => <Glint key={`${shine}-${i}`} x={x + a * k} y={y + b * k} size={z} delay={i * 160} />)}
      <At x={bx} y={by} z={10} style={{ flexDirection: 'row', gap: gap * s }}>
        {TOOLS.map(([id, name]) => (
          <Draggable key={id} label={name} w={bw} h={bh} bg={step === id ? C.yellow : C.cream} r={24} grow={1.2} track={track} ghost
            onStart={() => grab(id)} onMove={(a, b) => work(id, a, b)} onDrop={release} onTap={() => auto(id)}>
            <Icon name={id} size={wide ? 56 : 46} />
          </Draggable>
        ))}
        <Btn label="Đánh răng" w={bw} h={bh} r={24} bg={step === 'done' ? C.yellow : C.cream} onPress={() => { setTeeth(true); setFull(true); }}><Icon name="brush" size={44} /></Btn>
      </At>
      {tool && <Held tool={tool} fx={fx} fy={fy} />}
      {idle && !tool && order >= 0 && <HandHint key={step} from={[bx + order * (bw + gap) + bw / 2, by + bh / 2]} to={[cx + 10, y + (step === 'shower' ? 40 : 250) * k]} />}
      <Sparks items={sparks} />
    </>
  );
}
const backdrop = (a: number, b: number) => bathroom(a, b, a / 2);
