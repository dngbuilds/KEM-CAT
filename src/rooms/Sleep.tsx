import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { C, P } from '../art/draw';
import { Art } from '../art/Art';
import { BLANKET, NIGHTCAP, bedroom } from '../art/scenes';
import type { Playing } from '../audio/device';
import { hush as quiet, say } from '../audio/say';
import { sfx } from '../audio/sfx';
import { DROWSY, RESTED, SHUSH } from '../lessons';
import { STORY } from '../lines';
import { useGame } from '../store';
import { spotAt, type Hit } from '../touch';
import { Cat, type Eyes, type Mouth } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { Btn, Icon, Sparks, thump } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';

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

const WAKE: Record<'glad' | 'jolt' | 'cry' | 'soothed', { eyes: Eyes; mouth: Mouth }> = {
  glad: { eyes: 'happy', mouth: 'smile' }, jolt: { eyes: 'up', mouth: 'o' }, cry: { eyes: 'squint', mouth: 'wide' }, soothed: { eyes: 'happy', mouth: 'smile' },
};

export function Sleep() {
  const { H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add), energy = useGame((g) => g.stats.energy);
  /** Giờ nghỉ mắt: Kem ngủ tới hết giờ, chạm vào chỉ suỵt chứ không dậy. */
  const restUntil = useGame((g) => g.restUntil), rest = useGame((g) => g.rest);
  const [asleep, setAsleep] = useState(false);
  const [doing, setDoing] = useState<'song' | 'story' | null>(null);
  /** Kem vừa bị đánh thức: vui, giật mình, đang khóc, hay vừa được dỗ. */
  const [woken, setWoken] = useState<keyof typeof WAKE | null>(null);
  const [hit, setHit] = useState<Hit | null>(null);
  const cry = useRef<Playing | null>(null);
  const [hop, setHop] = useState(0);
  const [mouth, chew] = useMouth();
  const [sparks, fire] = useSparks();
  const song = useRef<Playing | null>(null);
  const turn = useRef(0);
  const later = useTimer();
  const dim = useSharedValue(0);
  const shade = useAnimatedStyle(() => ({ opacity: dim.value }));

  const hush = useCallback(() => { turn.current++; song.current?.stop(); song.current = null; cry.current?.stop(); cry.current = null; quiet(); setDoing(null); }, []);
  useEffect(() => hush, [hush]);
  useEffect(() => { dim.value = withTiming(asleep ? 0.55 : 0, { duration: asleep ? 900 : 160 }); }, [asleep, dim]);
  useEffect(() => {
    if (!asleep) return;
    const t = setInterval(() => add('energy', 2), 1000);
    return () => clearInterval(t);
  }, [asleep, add]);

  const resting = restUntil !== null;
  useEffect(() => {
    if (!restUntil) return;
    hush(); setAsleep(false); void sfx('yawn'); chew(1, 550);
    later(1300, () => void say(DROWSY).then(() => { if (useGame.getState().restUntil) setAsleep(true); }));
    const t = setInterval(() => {
      if (Date.now() < restUntil) return;
      clearInterval(t); rest(null); setAsleep(false); setHop((n) => n + 1); void say(RESTED);
    }, 1000);
    return () => clearInterval(t);
  }, [restUntil]); // eslint-disable-line react-hooks/exhaustive-deps

  const lamp = () => {
    if (asleep) { wake(); return; }
    hush(); setWoken(null);
    void sfx('yawn'); chew(1, 550); later(1100, () => setAsleep(true));
  };
  const wake = () => {
    hush(); setAsleep(false); setHop((n) => n + 1); setWoken('glad'); later(900, () => setWoken(null));
    void sfx(energy > 85 ? 'yay' : 'mew'); if (energy > 85) fire(cx, by - 120, 'heart', 6, 200);
  };
  /** Đang ngủ mà bị chọt vào mặt: đèn bật sáng, Kem giật nảy mình, ngơ ngác rồi òa khóc. */
  const fright = (side: -1 | 1) => {
    hush(); setAsleep(false); setWoken('jolt'); setHop((n) => n + 1); thump(true);
    setHit((h) => ({ id: (h?.id ?? 0) + 1, kind: 'face', side }));
    void sfx('slap'); void sfx('ouch'); fire(cx + side * 60, by - 20, 'star', 6);
    const mine = turn.current;
    later(850, () => {
      setWoken('cry'); chew(9, 150);
      void sfx('cry').then((p) => { if (mine === turn.current) cry.current = p; else p?.stop(); });
      later(3000, () => { cry.current = null; setWoken('soothed'); void sfx('mew'); later(1100, () => setWoken(null)); });
    });
  };
  /** Vuốt ve: đang khóc thì nín, còn thức thì kêu gừ gừ. */
  const pet = () => {
    const sad = woken === 'cry' || woken === 'jolt';
    if (sad) { hush(); chew(1, 60); setWoken('soothed'); later(1600, () => setWoken(null)); }
    void sfx('purr'); setHop((n) => n + 1); fire(cx, by - 100, 'heart', sad ? 9 : 4, sad ? 220 : undefined);
  };
  const touch = (e: GestureResponderEvent) => {
    if (resting) { if (asleep) void say(SHUSH); return; }
    if (!asleep) return pet();
    const spot = spotAt((e.nativeEvent.pageX / s - x) / k, (e.nativeEvent.pageY / s - y) / k);
    if (spot && ['face', 'top', 'nose', 'ear'].includes(spot.part)) fright(spot.side); else wake();
  };
  const calm = () => { later(0, () => {}); setWoken(null); chew(1, 60); };
  const sing = async () => {
    if (doing === 'song') return hush();
    hush(); calm(); setDoing('song');
    const mine = turn.current;
    const p = await sfx('lullaby', true);
    if (mine !== turn.current) p?.stop(); else song.current = p;
  };
  const tell = () => {
    if (doing === 'story') return hush();
    hush(); calm(); setDoing('story');
    const mine = turn.current;
    void (async () => {
      for (const text of STORY) { await say(text); if (mine !== turn.current) return; }
      setDoing(null); setAsleep(true);
    })();
  };

  const by = wide ? H - 330 : H - 344, w = 266, x = cx - w / 2, y = by - 128, k = w / 300;
  const tw = wide ? 110 : 104, th = wide ? 92 : 78, len = tw * 3 + 24;
  const bg = useCallback((a: number, b: number) => bedroom(a, b, a / 2, by), [by]);
  const bed = { skin: outfit.skin, hair: outfit.hair };
  return (
    <>
      <Backdrop draw={bg} hang />
      <Cat x={x} y={y} w={w} outfit={bed} extraHead={NIGHTCAP} bounce={hop} talk={mouth}
        hit={hit} crying={!asleep && woken === 'cry'}
        eyes={asleep ? 'sleep' : woken ? WAKE[woken].eyes : 'open'} mouth={asleep ? 'sleep' : woken ? WAKE[woken].mouth : 'smile'} />
      <Pic x={cx - 195} y={by + 26} w={390} h={214} vb="0 0 390 214" body={BLANKET} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#12143C', zIndex: 5 }, shade]} />
      {asleep && [0, 1, 2].map((i) => <Zed key={i} x={cx + 96} y={by - 120} delay={i * 1000} size={26 + i * 4} />)}
      <Pressable accessibilityRole="button" accessibilityLabel={asleep ? 'Đánh thức mèo Kem' : 'Vuốt ve mèo Kem'}
        onPress={touch}
        style={{ position: 'absolute', left: (cx - 150) * s, top: (by - 150) * s, width: 300 * s, height: 330 * s, zIndex: 7 }} />
      {!resting && <At x={cx - len / 2} y={wide ? H - 36 - th : H - 112 - th} z={10} style={{ flexDirection: 'row', gap: 12 * s }}>
        <Btn label={asleep ? 'Bật đèn' : 'Tắt đèn'} w={tw} h={th} r={24} bg={asleep ? '#B9A7E6' : C.yellow} quiet onPress={lamp}><Icon name="lamp" size={46} /></Btn>
        <Btn label="Hát ru" w={tw} h={th} r={24} on={doing === 'song'} bg={doing === 'song' ? C.yellow : C.cream} quiet onPress={() => void sing()}><Icon name="note" size={46} /></Btn>
        <Btn label="Kể chuyện" w={tw} h={th} r={24} on={doing === 'story'} bg={doing === 'story' ? C.yellow : C.cream} quiet onPress={tell}><Icon name="book" size={46} /></Btn>
      </At>}
      <Sparks items={sparks} />
    </>
  );
}
