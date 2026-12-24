/** Kể chuyện cùng Kem: truyện ngắn, bé chọn chuyện gì xảy ra tiếp và nói theo một câu. */
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { C } from '../art/draw';
import { PRIZES } from '../art/prizes';
import { meadow } from '../art/scenes';
import { ready } from '../audio/say';
import { sfx } from '../audio/sfx';
import { REST_MS, voice } from '../audio/voice';
import { praise } from '../learn';
import { SPEAK_WITH, TALE_END, TALE_PICK, TALES, type Scene, type Tale } from '../lessons';
import { useGame } from '../store';
import { Cat } from '../ui/Cat';
import { useSparks, useTimer } from '../ui/hooks';
import { Btn, buzz, Icon, lift, Sparks, T } from '../ui/kit';
import { At, Backdrop, useStage } from '../ui/stage';
import { Finish, GameBar, useTeller } from './shell';

/** Một hình trong tranh: nảy vào rồi nhún nhẹ. */
function Actor({ id, i, size }: { id: string; i: number; size: number }) {
  const { s } = useStage(), p = useSharedValue(0), bob = useSharedValue(0), z = PRIZES[id], [, , a, b] = z.vb.split(' ').map(Number), k = (size / Math.max(a, b)) * s;
  useEffect(() => {
    p.value = withDelay(i * 260, withSpring(1, { damping: 9, stiffness: 130 }));
    bob.value = withDelay(i * 300, withRepeat(withTiming(1, { duration: 800, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(bob);
  }, [p, bob, i]);
  const st = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 2), transform: [{ translateY: (40 * (1 - p.value) - 10 * bob.value) * s }, { scale: p.value }, { rotate: `${(bob.value - 0.5) * 7}deg` }] }));
  return <Animated.View style={st}><Art body={z.art} vb={z.vb} w={a * k} h={b * k} /></Animated.View>;
}
function Card({ art, name, w, onPress }: { art: string; name: string; w: number; onPress: () => void }) {
  const { s } = useStage(), z = PRIZES[art], [, , a, b] = z.vb.split(' ').map(Number), k = (w * 0.56) / Math.max(a, b);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={() => { buzz(); onPress(); }}
      style={({ pressed }) => [{ width: w * s, height: w * 1.12 * s, borderRadius: 32 * s, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center', gap: 6 * s, transform: [{ scale: pressed ? 0.94 : 1 }] }, lift]}>
      <Art body={z.art} vb={z.vb} w={a * k * s} h={b * k * s} /><T size={w * 0.115} heavy color={C.rose} style={{ textAlign: 'center' }}>{name}</T>
    </Pressable>
  );
}

type Step = { kind: 'pick' } | { kind: 'scene'; scene: Scene; n: number } | { kind: 'choose' } | { kind: 'speak' } | { kind: 'over' };
export function Story({ onExit }: { onExit: () => void }) {
  const { W, H, wide, cx, s, top } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add);
  const [tale, setTale] = useState<Tale | null>(null), [step, setStep] = useState<Step>({ kind: 'pick' }), [hop, setHop] = useState(0);
  const { tell, mouth } = useTeller(), [sparks, fire] = useSparks(), later = useTimer(), wait = useTimer();
  const skip = useRef<() => void>(() => {}), said = useRef<() => void>(() => {});

  useEffect(() => { later(400, () => tell(TALE_PICK)); }, [later, tell]);
  /** Kể lần lượt các cảnh, xong thì làm tiếp việc sau. */
  const run = (list: Scene[], then: () => void, n = 0) => {
    if (n === list.length) return then();
    const go = () => { later(0, () => {}); run(list, then, n + 1); };
    skip.current = go;
    setStep({ kind: 'scene', scene: list[n], n });
    if (list[n + 1]) ready(list[n + 1].text);
    tell(list[n].text, () => later(900, go));
  };
  const start = (t: Tale) => { void sfx('chime'); setTale(t); run(t.start, () => { setStep({ kind: 'choose' }); tell(t.ask); }); };
  const choose = (t: Tale, i: number) => { void sfx('magic'); setHop((n) => n + 1); run([...t.ways[i].then, t.join], () => speak(t)); };
  /** Kem nói mẫu rồi chờ bé nói. Bé chưa nói thì vài giây sau kể tiếp, không ép. */
  const speak = (t: Tale) => {
    setStep({ kind: 'speak' });
    const go = () => {
      said.current = () => {}; wait(0, () => {}); voice.restMs = 1200;
      run([t.end], () => { tell(`${TALE_END} ${praise()}`); add('fun', 12); setStep({ kind: 'over' }); });
    };
    skip.current = go;
    tell(`${SPEAK_WITH} ${t.speak}`, () => { voice.restMs = REST_MS; wait(8000, go); });
    said.current = () => { void sfx('chime'); fire(cx, H * 0.4, 'heart', 12, 280); wait(900, go); };
  };
  useEffect(() => {
    let was = voice.mode;
    return voice.subscribe((m) => { if (was === 'talk' && m === 'listen') said.current(); was = m; });
  }, []);

  const kw = wide ? 300 : 210, pw = wide ? 640 : Math.min(W - 28, 380), ph = wide ? 380 : 300, px = wide ? cx - 130 : cx - pw / 2, py = wide ? 130 : top + 78, each = wide ? 190 : 150;
  const scene = step.kind === 'scene' ? step.scene : null;
  return (
    <>
      <Backdrop draw={meadow} />
      <GameBar onExit={onExit} />
      <Cat x={wide ? cx - 480 : cx - kw / 2} y={wide ? H - 460 : H - 40 - kw * 1.3} w={kw} outfit={outfit} talk={mouth} bounce={hop} eyes={step.kind === 'speak' ? 'happy' : 'open'} pose={step.kind === 'speak' ? 'ear' : 'idle'} />
      {step.kind === 'pick' && (
        <At x={wide ? cx - 150 : cx - pw / 2} y={wide ? 230 : py + 30} w={wide ? 680 : pw} z={8} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 * s }}>
          {TALES.map((t) => <Card key={t.id} art={t.cover} name={t.name} w={wide ? 206 : 152} onPress={() => start(t)} />)}
        </At>
      )}
      {scene && (
        <At x={px} y={py} z={8}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kể tiếp" onPress={() => { buzz(); skip.current(); }} style={[{ width: pw * s, height: ph * s, borderRadius: 40 * s, backgroundColor: '#FFFBF0', padding: 16 * s }, lift]}>
            <View key={scene.text} style={[{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 * s }]}>{scene.art.map((a, i) => <Actor key={i} id={a} i={i} size={Math.min(each, (pw - 60) / scene.art.length)} />)}</View>
            <T size={wide ? 26 : 19} style={{ textAlign: 'center' }}>{scene.text}</T>
          </Pressable>
        </At>
      )}
      {step.kind === 'choose' && tale && (
        <At x={px} y={py + 20} w={pw} z={8} style={{ flexDirection: 'row', justifyContent: 'center', gap: 18 * s }}>
          {tale.ways.map((w, i) => <Card key={w.name} art={w.art} name={w.name} w={wide ? 260 : 168} onPress={() => choose(tale, i)} />)}
        </At>
      )}
      {step.kind === 'speak' && tale && (
        <At x={px} y={py + 30} w={pw} z={8} style={{ alignItems: 'center', gap: 16 * s }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Nghe lại: ${tale.speak}`} onPress={() => { buzz(); speak(tale); }} style={[{ borderRadius: 40 * s, backgroundColor: C.rose, paddingHorizontal: 26 * s, paddingVertical: 16 * s, flexDirection: 'row', alignItems: 'center', gap: 12 * s }, lift]}>
            <Icon name="mic" size={44} color="#FFFFFF" /><T size={wide ? 34 : 23} heavy color="#FFFFFF">{tale.speak}</T>
          </Pressable>
          <Btn label="Kể tiếp" w={70} onPress={() => skip.current()}><View style={{ transform: [{ scaleX: -1 }] }}><Icon name="back" size={34} /></View></Btn>
        </At>
      )}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}><Sparks items={sparks} /></View>
      {step.kind === 'over' && <Finish game="story" onExit={onExit} onAgain={() => { setTale(null); setStep({ kind: 'pick' }); tell(TALE_PICK); }} />}
    </>
  );
}
