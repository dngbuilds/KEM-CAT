/** Kem buồn hay vui: bé đoán cảm xúc qua nét mặt, rồi làm việc giúp Kem thấy khá hơn. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { C, E, P } from '../art/draw';
import { PRIZES } from '../art/prizes';
import { BLANKET, HAND, living } from '../art/scenes';
import { ready } from '../audio/say';
import { sfx } from '../audio/sfx';
import { Bag } from '../bag';
import { FOOD } from '../learn';
import { BREATHE, FEEL, FEEL_ASK, isFeeling, thisFace, type Feeling } from '../lessons';
import { useGame } from '../store';
import type { Hit } from '../touch';
import { Cat, FACE_VB, faceArt, type Eyes, type Fur, type Mouth, type Pose } from '../ui/Cat';
import { useSparks, useTimer } from '../ui/hooks';
import { buzz, Draggable, HandHint, Icon, lift, Sparks } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';
import { Finish, GameBar, useTeller } from './shell';

type Item = { vb: string; art: string };
const prize = (id: string): Item => ({ vb: PRIZES[id].vb, art: PRIZES[id].art });
const HEART: Item = { vb: '0 0 32 30', art: P('M16 28C2 18 0 12 2 7C5 0 13 1 16 8C19 1 27 0 30 7C32 12 30 18 16 28Z', C.hot) };
const LOOK: Record<Feeling, { eyes: Eyes; mouth: Mouth; pose: Pose; fur?: Fur; cue: Item; tool: Item; label: string; need: number }> = {
  vui: { eyes: 'happy', mouth: 'open', pose: 'up', cue: prize('wrapped-gift'), tool: { vb: '0 0 52 60', art: HAND }, label: 'Đập tay', need: 3 },
  buon: { eyes: 'sad', mouth: 'frown', pose: 'idle', cue: prize('balloon'), tool: HEART, label: 'Ôm mèo Kem', need: 3 },
  gian: { eyes: 'angry', mouth: 'frown', pose: 'hold', fur: ['#F08A7A', '#C2503F', '#E67A69'], cue: prize('castle'), tool: prize('balloon'), label: 'Hít thở', need: 1 },
  so: { eyes: 'scared', mouth: 'wavy', pose: 'hold', cue: prize('first-quarter-moon-face'), tool: prize('light-bulb'), label: 'Bật đèn', need: 1 },
  doi: { eyes: 'up', mouth: 'drool', pose: 'hold', cue: prize('steaming-bowl'), tool: { vb: '0 0 80 60', art: FOOD.fish.art }, label: 'Con cá', need: 3 },
  ngu: { eyes: 'sleep', mouth: 'o', pose: 'idle', cue: prize('bed'), tool: { vb: '0 0 390 214', art: BLANKET }, label: 'Đắp chăn', need: 1 },
};
const ALL = Object.keys(FEEL) as Feeling[], ROUNDS = 4;
const bag = new Bag(ALL);
const mix = <X,>(a: X[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const draw = () => { const f = bag.draw(); return { f, cards: mix([f, ...mix(ALL.filter((x) => x !== f)).slice(0, 2)]) }; };
const fit = (i: Item, box: number) => { const [, , a, b] = i.vb.split(' ').map(Number), k = box / Math.max(a, b); return [a * k, b * k]; };

export function Feel({ onExit }: { onExit: () => void }) {
  const { W, H, wide, cx, s, top } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add);
  const [round, setRound] = useState(0), [q, setQ] = useState(draw), [step, setStep] = useState<'guess' | 'help' | 'calm'>('guess');
  const [did, setDid] = useState(0), [hop, setHop] = useState(0), [hit, setHit] = useState<Hit | null>(null), [airy, setAiry] = useState(false), [hint, setHint] = useState(false);
  const { tell, mouth, chew } = useTeller(), [sparks, fire] = useSparks(), later = useTimer(), nudge = useTimer();
  const lung = useSharedValue(0), dark = useSharedValue(0), f = q.f, look = LOOK[f];
  const doing = useRef(false);

  const ask = useCallback(() => tell(`${FEEL[f].why} ${FEEL_ASK}`), [tell, f]);
  const over = round >= ROUNDS;
  useEffect(() => {
    if (over) return;
    ready(FEEL[f].why, isFeeling(f), FEEL[f].ask, FEEL[f].end);
    later(500, ask);
    if (f === 'buon') void sfx('mew');
    dark.value = withTiming(f === 'so' ? 0.62 : 0, { duration: 500 });
  }, [q, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const wait = () => { setHint(false); nudge(3500, () => setHint(true)); };

  const w = wide ? 320 : 236, k = w / 300, x = cx - w / 2, y = H - (wide ? 176 : 190) - 392 * k, chest = y + 230 * k;
  const guess = (g: Feeling) => {
    if (step !== 'guess') return;
    buzz();
    if (g !== f) { void sfx('pop'); tell(`${thisFace(g)} ${FEEL_ASK}`); return; }
    void sfx('chime'); fire(cx, y + 40, 'star', 9, 260); setStep('help'); setDid(0); doing.current = false;
    tell(`${isFeeling(f)} ${FEEL[f].ask}`); wait();
  };
  const finish = () => {
    nudge(0, () => setHint(false)); setStep('calm'); add('fun', 8); setHop((n) => n + 1);
    if (f !== 'ngu') { void sfx('yay'); fire(cx, y + 60, 'heart', 12, 280); }
    tell(FEEL[f].end, () => later(700, () => { setStep('guess'); setRound((r) => r + 1); setQ(draw()); }));
  };
  /** Hít thở ba nhịp: bóng phồng lên khi hít vào, xẹp xuống khi thở ra, mặt Kem bớt đỏ dần. */
  const breathe = (n = 0) => {
    if (n === 3) { setAiry(false); finish(); return; }
    setDid(n); const ease = Easing.inOut(Easing.sin);
    lung.value = withSequence(withTiming(1, { duration: 2100, easing: ease }), withTiming(0, { duration: 2300, easing: ease }));
    tell(BREATHE[0]); later(2100, () => { tell(BREATHE[1]); later(2400, () => breathe(n + 1)); });
  };
  const help = () => {
    if (step !== 'help' || doing.current) return;
    wait();
    if (f === 'gian') { doing.current = true; setHint(false); nudge(0, () => setHint(false)); setAiry(true); breathe(); return; }
    const n = did + 1; setDid(n);
    if (f === 'vui') { setHit({ id: Date.now(), kind: 'hand', side: n % 2 ? -1 : 1 }); void sfx('slap'); fire(cx + (n % 2 ? -1 : 1) * 105 * k, y + 130 * k, 'star', 6); }
    else if (f === 'buon') { void sfx('purr'); setHop((v) => v + 1); fire(cx, chest, 'heart', 7, 200); }
    else if (f === 'doi') { void sfx('chomp'); chew(3); add('food', 6); }
    else if (f === 'so') { void sfx('magic'); dark.value = withTiming(0, { duration: 350 }); }
    else void sfx('yawn');
    if (n >= look.need) { doing.current = true; later(f === 'doi' ? 700 : 450, finish); }
  };

  const shade = useAnimatedStyle(() => ({ opacity: dark.value }));
  const air = useAnimatedStyle(() => ({ transform: [{ scale: 0.7 + 0.75 * lung.value }] }));
  const calm = step === 'calm', eased = f === 'gian' && did > 0;
  const mood = calm ? (f === 'ngu' ? { eyes: 'sleep' as Eyes, mouth: 'sleep' as Mouth, pose: 'idle' as Pose } : { eyes: 'happy' as Eyes, mouth: 'open' as Mouth, pose: 'up' as Pose })
    : f === 'buon' && did > 1 ? { eyes: 'open' as Eyes, mouth: 'smile' as Mouth, pose: 'hold' as Pose }
      : airy ? { eyes: (eased ? 'sleep' : 'angry') as Eyes, mouth: (eased ? 'smile' : 'frown') as Mouth, pose: 'idle' as Pose } : { eyes: look.eyes, mouth: look.mouth, pose: look.pose };
  const fur = !calm && !(airy && did > 1) ? (eased ? (['#F3A396', '#D06A58', '#EA9385'] as Fur) : look.fur) : undefined;
  const cw = wide ? 150 : 112, gap = wide ? 20 : 10, by = H - (wide ? 160 : 154), tool = fit(look.tool, wide ? 110 : 92), cue = fit(look.cue, 76);
  return (
    <>
      <Backdrop draw={living} />
      <GameBar onExit={onExit}><View style={{ flexDirection: 'row', gap: 6 * s }}>{Array.from({ length: ROUNDS }, (_, i) => <View key={i} style={{ opacity: i < round ? 1 : 0.28 }}><Icon name="star" size={30} /></View>)}</View></GameBar>
      <Cat x={x} y={y} w={w} outfit={f === 'gian' && fur ? { ...outfit, paint: undefined } : outfit} talk={mouth} bounce={hop} hit={hit} crying={f === 'buon' && !calm && did < 2} fur={fur} {...mood} />
      {f === 'ngu' && calm && <Pic x={cx - 160} y={y + 236 * k} w={320} h={176} vb="0 0 390 214" body={BLANKET} />}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#12143C', zIndex: 5 }, shade]} />
      {!calm && !airy && (
        <At x={wide ? cx - 330 : cx - 60} y={wide ? 150 : top + 70} w={120} z={8}>
          <Pressable accessibilityRole="button" accessibilityLabel="Nghe lại" onPress={() => { buzz(); if (step === 'guess') ask(); else tell(FEEL[f].ask); }}
            style={[{ width: 120 * s, height: 104 * s, borderRadius: 48 * s, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }, lift]}>
            <Art body={look.cue.art} vb={look.cue.vb} w={cue[0] * s} h={cue[1] * s} />
          </Pressable>
          <Pic x={wide ? 116 : 52} y={104} w={26} h={26} vb="0 0 26 26" body={E(9, 8, 8, 7, '#FFFFFF') + E(16, 21, 4, 4, '#FFFFFF')} />
        </At>
      )}
      {airy && <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (cx - 60) * s, top: (y - (wide ? 90 : 70)) * s, zIndex: 9 }, air]}><Art body={PRIZES['blue-heart'].art} vb={PRIZES['blue-heart'].vb} w={120 * s} h={120 * s} /></Animated.View>}
      {step === 'guess' && !over && (
        <At x={cx - (cw * 3 + gap * 2) / 2} y={by} z={10} style={{ flexDirection: 'row', gap: gap * s }}>
          {q.cards.map((c) => (
            <Pressable key={c} accessibilityRole="button" accessibilityLabel={`Mặt ${FEEL[c].name}`} onPress={() => guess(c)}
              style={({ pressed }) => [{ width: cw * s, height: cw * 1.04 * s, borderRadius: 28 * s, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] }, lift]}>
              <Art body={faceArt(outfit.skin, LOOK[c].eyes, LOOK[c].mouth)} vb={FACE_VB} w={cw * 0.88 * s} h={cw * 0.79 * s} />
            </Pressable>
          ))}
        </At>
      )}
      {step === 'help' && !airy && did < look.need && (
        <At x={cx - 75} y={by - 6} z={10}>
          <Draggable label={look.label} w={150} h={130} bg={C.yellow} r={36} grow={1.2} onStart={() => setHint(false)} onTap={help}
            onDrop={(a, b) => { if (Math.hypot(a - cx, b - (y + 200 * k)) < 170 * k) help(); else wait(); }}>
            <Art body={look.tool.art} vb={look.tool.vb} w={tool[0] * s} h={tool[1] * s} />
          </Draggable>
        </At>
      )}
      {step === 'help' && hint && <HandHint from={[cx, by + 60]} to={[cx, f === 'gian' ? by + 40 : chest]} />}
      <Sparks items={sparks} />
      {over && <Finish game="feel" onExit={onExit} onAgain={() => { setQ(draw()); setRound(0); setStep('guess'); }} />}
    </>
  );
}
