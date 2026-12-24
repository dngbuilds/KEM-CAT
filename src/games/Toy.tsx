/** Chơi với món quà đã nhận: xem 3D và cho Kem dùng thử. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { C, E, P, R, star } from '../art/draw';
import type { Prize } from '../art/prizes';
import { hush, say } from '../audio/say';
import { sfx, singNote } from '../audio/sfx';
import { english, sayEnglish } from '../english';
import { MORE } from '../morePrizes';
import { gotPrize } from '../lines';
import { isWorn, useGame } from '../store';
import { Cat, type Eyes, type Mouth, type Pose } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { Btn, Icon, Sparks, T } from '../ui/kit';
import { Spin3D } from '../ui/Spin3D';
import { At, Backdrop, Pic, useStage } from '../ui/stage';

type Use = 'wear' | 'drive' | 'fly' | 'bounce' | 'eat' | 'music' | 'hug';
const USES: [Use, string][] = [
  ['drive', 'car bus train boat bike fire turtle horse'], ['fly', 'plane rocket heli kite butterfly ladybug balloon star moon rainbow whale'],
  ['bounce', 'ball bunny frog chick top rolypoly puppy piggy dino blocks robot crayon bucket'],
  ['eat', 'lolly donut cake cupcake ginger cane choco strawberry apple'], ['music', 'drum piano guitar horn bell clock'],
];
export const useOf = (p: Prize): Use => (p.gear ? 'wear' : p.id.startsWith('food_') ? 'eat' : USES.find(([, ids]) => ids.split(' ').includes(p.id))?.[0] ?? MORE.find((m) => m.id === p.id)?.use ?? 'hug');
/** Năm nốt đầu của Twinkle, bé nghe quen từ bài hát ru. */
const TUNE = [0, 0, 4, 4, 5, 5, 4];
const stage = (w: number, h: number) => R(0, 0, w, h, '#FBD3E2') + Array.from({ length: 12 }, (_, i) => P(`M${w / 2} ${h * 0.4}L${w / 2 + 1400 * Math.cos((i * Math.PI) / 6)} ${h * 0.4 + 1400 * Math.sin((i * Math.PI) / 6)}L${w / 2 + 1400 * Math.cos((i * Math.PI) / 6 + 0.26)} ${h * 0.4 + 1400 * Math.sin((i * Math.PI) / 6 + 0.26)}Z`, '#FFE3EC')).join('')
  + Array.from({ length: 14 }, (_, i) => star((i * 97) % w, (i * 53) % (h * 0.5), 0.8 + (i % 3) * 0.3, '#FFFFFF')).join('') + E(w / 2, h + 40, w * 0.8, h * 0.3, '#F7A9C4');

export function Toy({ prize, onClose }: { prize: Prize; onClose: () => void }) {
  const { W, H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), put = useGame((g) => g.use), add = useGame((g) => g.add);
  const use = useOf(prize), worn = isWorn(outfit, prize.id);
  const [busy, setBusy] = useState(false), [hop, setHop] = useState(0);
  const [act, setAct] = useState<{ eyes: Eyes; mouth: Mouth; pose: Pose }>({ eyes: 'up', mouth: 'smile', pose: 'idle' });
  const [mouth, chew] = useMouth(), [sparks, fire] = useSparks();
  const end = useTimer(), later = useRef<ReturnType<typeof setTimeout>[]>([]);
  const x = useSharedValue(0), y = useSharedValue(0), z = useSharedValue(0), roll = useSharedValue(0);

  const cw = wide ? 270 : 210, cy = H - (wide ? 30 : 128) - cw * 1.3, size = Math.min(wide ? 340 : 250, cy - 50), ty = (cy + 40) / 2, mouthY = cy + 165 * (cw / 300);
  const at = useCallback((ms: number, f: () => void) => { later.current.push(setTimeout(f, ms)); }, []);
  useEffect(() => {
    z.value = withSpring(1, { damping: 10, stiffness: 110 });
    let here = true;
    void sfx('magic'); void say(gotPrize(prize.id)).then(() => { if (here && !began.current) void say(sayEnglish(prize.id)); });
    const list = later.current;
    return () => { here = false; list.forEach(clearTimeout); hush(); };
  }, [prize.id, z]);

  const began = useRef(false), tongue = useRef(0);
  const play = () => {
    began.current = true;
    if (use === 'wear') {
      put(prize.id); setHop((n) => n + 1); chew(2, 180); void sfx('magic'); fire(cx, cy + 60, 'star', 9, 240);
      setAct({ eyes: 'happy', mouth: 'open', pose: 'up' }); end(1500, () => setAct({ eyes: 'up', mouth: 'smile', pose: 'idle' }));
      return;
    }
    if (busy) return;
    setBusy(true); hush(); add('fun', 5);
    const ease = Easing.inOut(Easing.quad), go = (v: number, duration: number) => withTiming(v, { duration, easing: ease }), off = W / 2 + size;
    let ms = 2600, face: typeof act = { eyes: 'happy', mouth: 'open', pose: 'up' };
    if (use === 'drive') {
      // Chạy vút qua phải, vòng lại từ bên trái, có nhún như đi trên đường.
      void sfx('vroom'); at(1500, () => void sfx('beep'));
      x.value = withSequence(go(-30, 260), withTiming(off, { duration: 900, easing: Easing.in(Easing.quad) }), withTiming(-off, { duration: 0 }), withTiming(0, { duration: 1200, easing: Easing.out(Easing.quad) }));
      y.value = withSequence(...Array.from({ length: 9 }, () => [go(-9, 130), go(0, 130)]).flat());
    } else if (use === 'fly') {
      void sfx('wave'); ms = 3000;
      x.value = withSequence(go(W * 0.3, 700), go(-W * 0.3, 1300), go(0, 800)); y.value = withSequence(go(-H * 0.14, 700), go(H * 0.1, 650), go(-H * 0.12, 650), withSpring(0));
      roll.value = withSequence(go(18, 700), go(-18, 1300), go(0, 800)); [500, 1200, 1900].forEach((t) => at(t, () => fire(cx, ty, 'star', 5, W * 0.6)));
    } else if (use === 'bounce') {
      y.value = withSequence(...[1, 0.8, 0.6, 0.4].flatMap((k) => [withTiming(-H * 0.16 * k, { duration: 300, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) })]));
      roll.value = withSequence(go(360, 1700), withTiming(0, { duration: 0 }));
      [0, 580, 1160, 1740].forEach((t) => at(t, () => { void sfx('boing'); setHop((n) => n + 1); }));
    } else if (use === 'eat') {
      // Bay xuống miệng Kem, nhỏ dần sau mỗi miếng, rồi hiện lại nguyên vẹn.
      ms = 3300; face = { eyes: 'happy', mouth: 'smile', pose: 'hold' };
      y.value = withSequence(go(mouthY - ty, 600), withDelay(1500, withTiming(0, { duration: 0 })));
      z.value = withSequence(go(0.5, 600), withDelay(250, go(0.34, 100)), withDelay(350, go(0.18, 100)), withDelay(350, go(0, 100)), withDelay(450, withSpring(1, { damping: 10, stiffness: 110 })));
      [650, 1100, 1550].forEach((t) => at(t, () => { void sfx('chomp'); chew(2, 100); })); at(2100, () => { void sfx('yay'); fire(cx, cy + 60, 'heart', 9, 240); });
    } else if (use === 'music') {
      ms = TUNE.length * 330 + 500;
      TUNE.forEach((n, i) => at(i * 330, () => {
        if (prize.id === 'drum') void sfx(i % 2 ? 'bonk' : 'thud'); else if (prize.id === 'bell' || prize.id === 'clock') void sfx('bell'); else void singNote(n);
        fire(cx, ty, 'note', 2, size * 1.2); if (i % 2 === 0) setHop((v) => v + 1);
      }));
      roll.value = withRepeat(withSequence(go(9, 165), go(-9, 330), go(0, 165)), 4);
      chew(TUNE.length, 165);
    } else {
      ms = 2500; face = { eyes: 'happy', mouth: 'smile', pose: 'hold' };
      y.value = withSequence(go(cy + cw * 0.95 - ty, 600), withDelay(1300, go(0, 500))); z.value = withSequence(go(0.5, 600), withDelay(1300, go(1, 500)));
      at(600, () => { void sfx('purr'); setHop((n) => n + 1); fire(cx, cy + 40, 'heart', 10, 240); });
    }
    setAct(face); end(ms, () => { setBusy(false); setAct({ eyes: 'up', mouth: 'smile', pose: 'idle' }); });
  };

  const toy = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * s }, { translateY: y.value * s }, { scale: z.value }, { rotate: `${roll.value}deg` }] }));
  const shade = useAnimatedStyle(() => ({ opacity: 0.2 * Math.max(0, 1 - Math.abs(y.value) / 160) * z.value, transform: [{ translateX: x.value * s }] }));
  const [, , a, b] = prize.vb.split(' ').map(Number), k = Math.min(size / a, size / b);
  const floor = useMemo(() => E(100, 20, 96, 18, C.ink), []);
  return (
    <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { zIndex: 70 }]}>
      <Backdrop draw={stage} raw />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shade]}><Pic x={cx - size * 0.45} y={ty + size * 0.42} w={size * 0.9} h={size * 0.18} vb="0 0 200 40" body={floor} /></Animated.View>
      <Cat x={cx - cw / 2} y={cy} w={cw} outfit={outfit} talk={mouth} bounce={hop} {...act} />
      <Animated.View style={[{ position: 'absolute', left: (cx - (a * k) / 2) * s, top: (ty - (b * k) / 2) * s, zIndex: 3 }, toy]}>
        <Spin3D body={prize.art} vb={prize.vb} w={a * k * s} h={b * k * s} label={`Xoay ${prize.name}`} onTap={() => { began.current = true; void say(tongue.current++ % 2 ? gotPrize(prize.id) : sayEnglish(prize.id)); }} />
      </Animated.View>
      <At x={wide ? cx + cw * 0.55 : cx - 100} y={H - (wide ? 150 : 116)} w={200} z={12} style={{ alignItems: 'center' }}>
        <Btn label={use === 'wear' ? 'Mặc cho Kem' : 'Chơi với quà'} w={96} bg={worn ? C.cream : C.yellow} quiet onPress={play}><Icon name={use === 'wear' ? 'wear' : use === 'eat' ? 'food' : use === 'music' ? 'note' : 'game'} size={60} /></Btn>
      </At>
      <At x={84} y={wide ? 28 : 58} w={W - 168} z={19} style={{ alignItems: 'center' }}>
        <View style={{ backgroundColor: C.cream, borderRadius: 26 * s, paddingHorizontal: 18 * s, paddingVertical: 3 * s, alignItems: 'center' }}><T size={wide ? 26 : 20} heavy color={C.rose}>{prize.name}</T><T size={wide ? 20 : 16}>{english(prize.id)}</T></View>
      </At>
      <At x={18} y={wide ? 24 : 54} z={20}><Btn label="Xong" w={56} onPress={onClose}><Icon name="back" size={28} /></Btn></At>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}><Sparks items={sparks} /></View>
    </Animated.View>
  );
}
