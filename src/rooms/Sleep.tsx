import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import * as Speech from 'expo-speech';
import { C, P } from '../art/draw';
import { Art } from '../art/Art';
import { BLANKET, NIGHTCAP, bedroom } from '../art/scenes';
import type { Playing } from '../audio/device';
import { sfx } from '../audio/sfx';
import { useGame } from '../store';
import { Cat } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { Btn, Icon, Sparks } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';

const STORY = [
  'Ngày xưa, có một cô mèo hồng tên là Kem.',
  'Mèo Kem rất thích ngắm sao trước khi đi ngủ.',
  'Một tối, có một ngôi sao nhỏ bị lạc, rơi xuống bên cửa sổ.',
  'Mèo Kem ôm ngôi sao vào lòng, và thì thầm: Đừng sợ nhé, tớ sẽ đưa bạn về.',
  'Mèo Kem thổi một hơi thật nhẹ. Phù! Ngôi sao bay lên, bay lên, về lại với mẹ mặt trăng.',
  'Từ đó, tối nào ngôi sao nhỏ cũng nháy mắt chào mèo Kem.',
  'Chúc bé ngủ ngon.',
];
const ZED = P('M4 6H30L6 38H32', 'none', '#FFFFFF', 7);
function Zed({ x, y, delay, size }: { x: number; y: number; delay: number; size: number }) {
  const { s } = useStage();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 3000, easing: Easing.linear }), -1));
    return () => cancelAnimation(p);
  }, [p, delay]);
  const st = useAnimatedStyle(() => ({ opacity: Math.sin(Math.PI * p.value), transform: [{ translateX: 40 * p.value * s }, { translateY: -90 * p.value * s }, { scale: 0.6 + 0.6 * p.value }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x * s, top: y * s, zIndex: 6 }, st]}><Art body={ZED} vb="0 0 36 44" w={size * s} h={size * 1.2 * s} /></Animated.View>;
}

export function Sleep() {
  const { H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add), energy = useGame((g) => g.stats.energy);
  const [asleep, setAsleep] = useState(false);
  const [doing, setDoing] = useState<'song' | 'story' | null>(null);
  const [startled, setStartled] = useState(false);
  const [hop, setHop] = useState(0);
  const [mouth, chew] = useMouth();
  const [sparks, fire] = useSparks();
  const song = useRef<Playing | null>(null);
  const turn = useRef(0);
  const later = useTimer();
  const dim = useSharedValue(0);
  const shade = useAnimatedStyle(() => ({ opacity: dim.value }));

  const hush = useCallback(() => { turn.current++; song.current?.stop(); song.current = null; Speech.stop(); setDoing(null); }, []);
  useEffect(() => hush, [hush]);
  useEffect(() => { dim.value = withTiming(asleep ? 0.55 : 0, { duration: 900 }); }, [asleep, dim]);
  useEffect(() => {
    if (!asleep) return;
    const t = setInterval(() => add('energy', 2), 1000);
    return () => clearInterval(t);
  }, [asleep, add]);

  const lamp = () => {
    if (asleep) { wake(); return; }
    void sfx('yawn'); chew(1, 550); later(1100, () => setAsleep(true));
  };
  const wake = () => {
    hush(); setAsleep(false); setHop((n) => n + 1); setStartled(true); later(900, () => setStartled(false));
    void sfx(energy > 85 ? 'yay' : 'mew'); if (energy > 85) fire(cx, by - 120, 'heart', 6, 200);
  };
  const sing = async () => {
    if (doing === 'song') return hush();
    hush(); setDoing('song');
    const mine = turn.current;
    const p = await sfx('lullaby', true);
    if (mine !== turn.current) p?.stop(); else song.current = p;
  };
  const tell = () => {
    if (doing === 'story') return hush();
    hush(); setDoing('story');
    const mine = turn.current;
    STORY.forEach((text, i) => Speech.speak(text, { language: 'vi-VN', rate: 0.85, pitch: 1.15, onDone: () => { if (i === STORY.length - 1 && mine === turn.current) { setDoing(null); setAsleep(true); } } }));
  };

  const by = wide ? H - 330 : H - 344, w = 266, x = cx - w / 2, y = by - 128;
  const tw = wide ? 110 : 104, th = wide ? 92 : 78, len = tw * 3 + 24;
  const bg = useCallback((a: number, b: number) => bedroom(a, b, a / 2, by), [by]);
  const bed = { skin: outfit.skin, hair: outfit.hair };
  return (
    <>
      <Backdrop draw={bg} hang />
      <Cat x={x} y={y} w={w} outfit={bed} extraHead={NIGHTCAP} bounce={hop} talk={mouth}
        eyes={asleep ? 'sleep' : startled ? 'happy' : 'open'} mouth={asleep ? 'sleep' : 'smile'} />
      <Pic x={cx - 195} y={by + 26} w={390} h={214} vb="0 0 390 214" body={BLANKET} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#12143C', zIndex: 5 }, shade]} />
      {asleep && [0, 1, 2].map((i) => <Zed key={i} x={cx + 96} y={by - 120} delay={i * 1000} size={26 + i * 4} />)}
      <Pressable accessibilityRole="button" accessibilityLabel={asleep ? 'Đánh thức mèo Kem' : 'Vuốt ve mèo Kem'}
        onPress={() => { if (asleep) wake(); else { void sfx('purr'); setHop((n) => n + 1); fire(cx, by - 100, 'heart', 4); } }}
        style={{ position: 'absolute', left: (cx - 150) * s, top: (by - 150) * s, width: 300 * s, height: 330 * s, zIndex: 7 }} />
      <At x={cx - len / 2} y={wide ? H - 36 - th : H - 112 - th} z={10} style={{ flexDirection: 'row', gap: 12 * s }}>
        <Btn label={asleep ? 'Bật đèn' : 'Tắt đèn'} w={tw} h={th} r={24} bg={asleep ? '#B9A7E6' : C.yellow} quiet onPress={lamp}><Icon name="lamp" size={46} /></Btn>
        <Btn label="Hát ru" w={tw} h={th} r={24} on={doing === 'song'} bg={doing === 'song' ? C.yellow : C.cream} quiet onPress={() => void sing()}><Icon name="note" size={46} /></Btn>
        <Btn label="Kể chuyện" w={tw} h={th} r={24} on={doing === 'story'} bg={doing === 'story' ? C.yellow : C.cream} quiet onPress={tell}><Icon name="book" size={46} /></Btn>
      </At>
      <Sparks items={sparks} />
    </>
  );
}
