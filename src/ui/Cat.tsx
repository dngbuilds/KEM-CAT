import { memo, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { E, P, star } from '../art/draw';
import { CAT, SKINS, WEAR } from '../art/generated';
import type { Outfit } from '../store';
import type { Hit } from '../touch';
import { useStage } from './stage';
import { voiceMouth } from './voiceMouth';

export type Eyes = 'open' | 'up' | 'happy' | 'sleep' | 'squint' | 'dizzy' | 'sad' | 'angry' | 'scared';
export type Mouth = 'smile' | 'open' | 'wide' | 'o' | 'sleep' | 'frown' | 'wavy' | 'drool';
export type Pose = 'idle' | 'ear' | 'up' | 'hold';
/** [lông, vằn, tay], ví dụ mèo đỏ rực khi ăn ớt. */
export type Fur = [string, string, string];

// Khung vẽ rộng hơn thân mèo để chừa chỗ cho mũ, cánh, ô.
const VX = -60, VY = -70, VW = 420, VH = 470;
const VB = `${VX} ${VY} ${VW} ${VH}`;
const at = (x: number, y: number) => `${((x - VX) / VW) * 100}% ${((y - VY) / VH) * 100}%`;
const NECK = at(150, 206), FEET = at(150, 372), SHL = at(98, 238), SHR = at(202, 238), TAIL = at(214, 330), LIP = at(150, 167);
const EARL = at(86, 66), EARR = at(214, 66), FOOTL = at(112, 362), FOOTR = at(188, 362);

const ARM: Record<Pose, { l: number; r: number; k: number }> = {
  idle: { l: 0, r: 0, k: 1 }, ear: { l: 136, r: 0, k: 2 }, up: { l: 118, r: -118, k: 1.4 }, hold: { l: -38, r: 38, k: 1.05 },
};
// Mắt xoáy trôn ốc khi choáng.
const swirl = (cx: number) => {
  const pts = Array.from({ length: 40 }, (_, i) => { const a = i * 0.42, d = 2 + i * 0.56; return `${(cx + d * Math.cos(a)).toFixed(1)} ${(118 + d * Math.sin(a)).toFixed(1)}`; });
  return E(cx, 118, 28, 29, '#FFFFFF') + P(`M${pts.join('L')}`, 'none', '#3B2314', 5);
};
const BASE = CAT.eyes as Record<'open' | 'up' | 'happy' | 'sleep' | 'squint', string>, BALLS = BASE.open.slice(0, BASE.open.indexOf('<path'));
const brows = (d: string) => P(d, 'none', '#3B2314', 7);
const tiny = (x: number) => E(x, 118, 30, 34, '#FFFFFF') + E(x, 120, 8, 10, '#1C130D') + E(x - 3, 116, 3, 3, '#FFFFFF');
const EYES: Record<Eyes, string> = {
  ...BASE, dizzy: swirl(104) + swirl(196),
  sad: BALLS + brows('M72 88Q96 82 122 66M228 88Q204 82 178 66'), angry: BALLS + brows('M70 72L130 94M230 72L170 94'), scared: tiny(104) + tiny(196) + brows('M76 76Q98 58 124 64M224 76Q202 58 176 64'),
};
const MOUTHS: Record<Mouth, string> = {
  ...(CAT.mouths as Record<Exclude<Mouth, 'frown' | 'wavy' | 'drool'>, string>),
  drool: CAT.mouths.open + P('M174 176C180 186 186 194 186 202C186 214 170 214 170 202C170 194 172 186 174 176Z', '#7CCBF2'),
  frown: P('M150 160V168M126 192C134 174 166 174 174 192', 'none', '#3B2314', 5), wavy: P('M150 160V168M118 186C126 174 134 174 142 184C150 194 158 194 166 184C172 176 178 176 184 184', 'none', '#3B2314', 5),
};
/** Khuôn mặt đứng yên để làm thẻ hình. Khung hình: FACE_VB. */
export const FACE_VB = '30 4 240 216';
export const faceArt = (skin: string | undefined, eyes: Eyes, mouth: Mouth) => { const k = SKINS[skin ?? 'hong']; return paint(CAT.head, [k.fur, k.dark, k.arm]) + CAT.muzzle + EYES[eyes] + MOUTHS[mouth] + CAT.nose; };
// Tai và bàn chân tách riêng để giật, nhấc được.
const HEAD = CAT.head.match(/<path[^>]*\/>/g)!, SKULL = HEAD.slice(4).join('');
const FEET2 = CAT.body.match(/<ellipse[^>]*\/>/g)!, TORSO = CAT.body.slice(CAT.body.indexOf('<path'));
const half = (body: string, side: 'l' | 'r') => (body ? `<clipPath id="half-${side}"><rect x="${side === 'l' ? VX : 150}" y="${VY}" width="210" height="${VH}"/></clipPath><g clip-path="url(#half-${side})">${body}</g>` : '');
const SLAP = (cx: number) => E(cx, 156, 27, 21, '#E8304F', 'opacity="0.75"');

/** Mấy ngôi sao bay vòng quanh đầu khi choáng. */
function Orbit({ k }: { k: number }) {
  const a = useSharedValue(0);
  useEffect(() => { a.value = withRepeat(withTiming(Math.PI * 2, { duration: 1000, easing: Easing.linear }), -1); return () => cancelAnimation(a); }, [a]);
  return <>{[0, 1, 2, 3].map((i) => <Orbiter key={i} a={a} off={(i * Math.PI) / 2} k={k} />)}</>;
}
function Orbiter({ a, off, k }: { a: SharedValue<number>; off: number; k: number }) {
  const st = useAnimatedStyle(() => {
    const t = a.value + off;
    return { transform: [{ translateX: (150 - VX - 22 + 104 * Math.cos(t)) * k }, { translateY: (30 - VY - 22 + 24 * Math.sin(t)) * k }, { scale: 0.85 + 0.3 * Math.sin(t) }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Art body={star(16, 16, 1.1)} vb="0 0 32 32" w={44 * k} h={44 * k} /></Animated.View>;
}

const TEAR = P('M10 0C13 8 20 14 20 21C20 27 15 30 10 30C5 30 0 27 0 21C0 14 7 8 10 0Z', '#7CCBF2') + E(6.5, 21, 2.6, 4, '#FFFFFF', 'opacity="0.85"');
/** Nước mắt trào ra từ hai khóe mắt rồi lăn xuống má. */
function Tears({ k }: { k: number }) {
  return <>{[0, 1, 2].flatMap((i) => [-1, 1].map((side) => <Tear key={`${side}${i}`} side={side} delay={i * 260 + (side > 0 ? 130 : 0)} k={k} />))}</>;
}
function Tear({ side, delay, k }: { side: number; delay: number; k: number }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 780, easing: Easing.linear }), -1)); return () => cancelAnimation(p); }, [p, delay]);
  const st = useAnimatedStyle(() => ({ opacity: p.value === 0 ? 0 : Math.min(1, p.value * 6, (1 - p.value) * 5), transform: [
    { translateX: (150 + side * (62 + 34 * p.value) - VX - 11) * k }, { translateY: (128 + 14 * p.value + 62 * p.value * p.value - VY) * k }, { rotate: `${-side * 14}deg` }, { scale: 0.7 + 0.45 * p.value }] }));
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, st]}><Art body={TEAR} vb="0 0 20 30" w={22 * k} h={33 * k} /></Animated.View>;
}

const paint = (x: string, f: Fur) => x.replaceAll('%F', f[0]).replaceAll('%D', f[1]).replaceAll('%A', f[2]);
/** Bức tranh tô màu: mỗi bộ phận một màu riêng. Khung hình: DRAW_VB. */
export const DRAW_VB = '-6 0 312 396';
export type Region = 'head' | 'stripe' | 'ear' | 'body' | 'belly' | 'arm' | 'foot' | 'tail' | 'bow' | 'nose';
export const BLANK: Record<Region, string> = { head: '#FFFFFF', stripe: '#DDD3C8', ear: '#F1EAE2', body: '#F4EDE6', belly: '#FFFFFF', arm: '#EAE1D8', foot: '#DDD3C8', tail: '#EAE1D8', bow: '#D3C8BC', nose: '#CFC4B8' };
export const coloredCat = (c: Record<Region, string>) => {
  const f = (b: string, fur: string, line = c.stripe) => paint(b, [fur, line, fur]), flat = (b: string, color: string) => b.replace(/fill="#[0-9A-Fa-f]{6}"/g, `fill="${color}"`);
  return f(CAT.tail, c.tail) + f(FEET2[0] + FEET2[1], c.foot, c.foot) + f(TORSO, c.body) + flat(CAT.belly, c.belly) + f(CAT.armL + CAT.armR, c.arm) + flat(CAT.bow, c.bow)
    + f(HEAD[0] + HEAD[1], c.head) + flat(HEAD[2] + HEAD[3], c.ear) + f(SKULL, c.head) + CAT.muzzle + EYES.open + MOUTHS.smile + flat(CAT.nose, c.nose);
};
const part = (o: Outfit, slot: keyof Outfit, side: 'under' | 'over' | 'l' | 'r') => (o[slot] ? WEAR[slot]?.[o[slot]!]?.[side] ?? '' : '');

export const Cat = memo(function Cat({ x, y, w, outfit, eyes = 'open', mouth = 'smile', pose = 'idle', fur, front, extraHead, talk, bounce, hit, lean, crying }: {
  /** Vị trí và bề ngang của khung 300 x 390 quanh mèo, theo đơn vị thiết kế. */
  x: number; y: number; w: number; outfit: Outfit; eyes?: Eyes; mouth?: Mouth; pose?: Pose; fur?: Fur;
  front?: string; extraHead?: string;
  /** Độ mở miệng 0..1 khi nói hoặc nhai. */
  talk?: SharedValue<number>;
  /** Đổi số này để mèo nhún một cái. */
  bounce?: number;
  /** Bé vừa chạm vào đâu: mèo giật, lắc, nhảy theo chỗ đó. */
  hit?: Hit | null;
  /** Góc nghiêng đầu theo tay bé khi được vuốt ve. */
  lean?: SharedValue<number>;
  /** Đang khóc: nước mắt lăn xuống má. */
  crying?: boolean;
}) {
  const { s } = useStage();
  const k = (w / 300) * s, W = VW * k, H = VH * k;
  const skin = SKINS[outfit.skin ?? 'hong'];
  const f: Fur = fur ?? [skin.fur, skin.dark, skin.arm];
  const key = f.join();
  const holding = !!outfit.hand;

  const L = useMemo(() => ({
    behind: part(outfit, 'back', 'under'),
    hairBack: part(outfit, 'hair', 'under'),
    tail: paint(CAT.tail, f),
    footL: paint(FEET2[0], f), footR: paint(FEET2[1], f),
    shoeL: half(part(outfit, 'shoes', 'under'), 'l'), shoeR: half(part(outfit, 'shoes', 'under'), 'r'),
    body: paint(TORSO, f) + (fur ? '' : skin.body) + CAT.belly,
    cloth: part(outfit, 'top', 'under')
      + part(outfit, 'pants', 'under') + part(outfit, 'skirt', 'under') + part(outfit, 'dress', 'under'),
    armL: paint(CAT.armL, f) + part(outfit, 'top', 'l') + part(outfit, 'dress', 'l'),
    armR: paint(CAT.armR, f) + part(outfit, 'top', 'r') + part(outfit, 'dress', 'r'),
    chest: part(outfit, 'top', 'over') + part(outfit, 'dress', 'over') + part(outfit, 'neck', 'under')
      + (outfit.dress || outfit.top || outfit.neck ? '' : CAT.bow),
    earL: paint(HEAD[0] + HEAD[2], f), earR: paint(HEAD[1] + HEAD[3], f),
    head: paint(SKULL, f) + (fur ? '' : skin.head) + CAT.muzzle,
    face: CAT.nose + part(outfit, 'paint', 'under') + part(outfit, 'glass', 'under') + part(outfit, 'hair', 'over')
      + (outfit.hat === 'flower' ? CAT.flower : part(outfit, 'hat', 'under')) + (extraHead ?? ''),
    hand: part(outfit, 'hand', 'under'),
  }), [outfit, key, extraHead]); // eslint-disable-line react-hooks/exhaustive-deps

  // Chớp mắt
  const [shut, setShut] = useState(false);
  useEffect(() => {
    if (eyes !== 'open' && eyes !== 'up') return;
    let t: ReturnType<typeof setTimeout>;
    const wait = () => { t = setTimeout(() => { setShut(true); t = setTimeout(() => { setShut(false); wait(); }, 130); }, 1800 + Math.random() * 3200); };
    wait();
    return () => { clearTimeout(t); setShut(false); };
  }, [eyes]);

  const breath = useSharedValue(0), sway = useSharedValue(0), hop = useSharedValue(0);
  const l = useSharedValue(0), r = useSharedValue(0), kl = useSharedValue(1), kr = useSharedValue(1), quiet = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    breath.value = withRepeat(withTiming(1, { duration: 1500, easing: ease }), -1, true);
    sway.value = withRepeat(withSequence(withTiming(1, { duration: 1300, easing: ease }), withTiming(-1, { duration: 1300, easing: ease })), -1, true);
    return () => { cancelAnimation(breath); cancelAnimation(sway); };
  }, [breath, sway]);
  useEffect(() => {
    const p = ARM[pose], o = { damping: 14, stiffness: 160 };
    l.value = withSpring(p.l, o); kl.value = withSpring(p.l ? p.k : 1, o);
    // Tay phải đang cầm đồ thì giữ yên.
    r.value = withSpring(holding ? 0 : p.r, o); kr.value = withSpring(!holding && p.r ? p.k : 1, o);
  }, [pose, holding, l, r, kl, kr]);
  useEffect(() => {
    if (bounce) hop.value = withSequence(withTiming(1, { duration: 130 }), withSpring(0, { damping: 7, stiffness: 220 }));
  }, [bounce, hop]);

  // Phản ứng khi bị chạm. Đơn vị: độ, hoặc đơn vị khung vẽ.
  const turnBy = useSharedValue(0), slide = useSharedValue(0), flat = useSharedValue(0); // đầu: xoay, xê ngang, bẹp
  const tilt = useSharedValue(0), press = useSharedValue(0), jump = useSharedValue(0), fall = useSharedValue(0), way = useSharedValue(1); // thân
  const earl = useSharedValue(0), earr = useSharedValue(0), handl = useSharedValue(0), handr = useSharedValue(0);
  const footl = useSharedValue(0), footr = useSharedValue(0), pull = useSharedValue(0), redl = useSharedValue(0), redr = useSharedValue(0);
  useEffect(() => {
    if (!hit) return;
    const { kind, side } = hit, left = side < 0;
    const to = (v: number, duration: number) => withTiming(v, { duration, easing: Easing.out(Easing.quad) });
    const rest = (stiffness = 190, damping = 6) => withSpring(0, { stiffness, damping });
    if (kind === 'face' || kind === 'ko') {
      const red = left ? redl : redr;
      turnBy.value = withSequence(to(-side * 24, 70), withDelay(90, rest()));
      slide.value = withSequence(to(-side * 26, 70), withDelay(90, rest()));
      flat.value = withSequence(to(0.13, 60), rest(260, 7));
      tilt.value = withSequence(to(-side * 5, 90), withDelay(80, rest()));
      red.value = withSequence(to(1, 60), withDelay(1100, withTiming(0, { duration: 700 })));
    }
    if (kind === 'ko') {
      // Lảo đảo, ngã lăn ra, nằm một chút rồi bật dậy lắc đầu; cả màn khoảng 2 giây, khớp với giờ trong rooms/Home.tsx.
      way.value = -side;
      tilt.value = withSequence(to(-side * 9, 110), to(side * 11, 150), to(0, 90));
      fall.value = withDelay(350, withSequence(withTiming(1, { duration: 300, easing: Easing.in(Easing.quad) }), withDelay(850, withSpring(0, { stiffness: 130, damping: 13 }))));
      press.value = withDelay(650, withSequence(to(0.1, 70), withSpring(0, { stiffness: 240, damping: 8 })));
      turnBy.value = withSequence(to(-side * 24, 70), to(0, 180), withDelay(1350, withSequence(to(14, 80), to(-14, 110), to(12, 110), to(-10, 110), to(0, 90))));
    } else if (kind === 'top') {
      flat.value = withSequence(to(0.3, 70), rest(230, 6));
      press.value = withSequence(withDelay(40, to(0.15, 80)), rest(230, 7));
    } else if (kind === 'nose') {
      // Ngửa đầu lấy hơi rồi hắt xì.
      turnBy.value = withSequence(to(-13, 430), withTiming(12, { duration: 80 }), withDelay(120, rest(170, 8)));
      flat.value = withSequence(to(-0.09, 430), withTiming(0.2, { duration: 80 }), withDelay(120, rest(220, 8)));
      press.value = withSequence(to(-0.03, 430), withTiming(0.1, { duration: 80 }), rest(220, 8));
    } else if (kind === 'ear') {
      (left ? earl : earr).value = withSequence(to(side * 30, 70), to(-side * 14, 90), to(side * 22, 90), to(-side * 8, 90), rest(260, 9));
      turnBy.value = withSequence(to(-side * 11, 120), withDelay(260, rest(150, 9)));
    } else if (kind === 'belly') {
      press.value = withSequence(to(0.13, 80), withSequence(...[0, 1, 2, 3].flatMap(() => [to(-0.02, 85), to(0.06, 85)])), rest(220, 9));
      turnBy.value = withSequence(to(9, 80), ...[0, 1].flatMap(() => [to(-7, 170), to(7, 170)]), rest(170, 9));
    } else if (kind === 'hand') {
      (left ? handl : handr).value = withSequence(withSpring(1, { stiffness: 260, damping: 11 }), withDelay(260, withSpring(0, { stiffness: 150, damping: 14 })));
      jump.value = withDelay(130, withSequence(to(16, 120), rest(240, 9)));
    } else if (kind === 'foot') {
      const hops = [0, 1, 2].flatMap(() => [to(24, 150), withTiming(0, { duration: 150, easing: Easing.in(Easing.quad) })]);
      (left ? footl : footr).value = withSequence(to(1, 90), withDelay(900, to(0, 160)));
      tilt.value = withSequence(to(-side * 8, 120), withDelay(860, rest(170, 9)));
      jump.value = withSequence(...hops);
    } else if (kind === 'tail') {
      pull.value = withSequence(to(1, 110), withDelay(70, rest(260, 5)));
      jump.value = withSequence(withDelay(120, to(46, 170)), withTiming(0, { duration: 190, easing: Easing.in(Easing.quad) }));
      press.value = withSequence(withDelay(480, to(0.12, 70)), rest(230, 7));
    }
  }, [hit]); // eslint-disable-line react-hooks/exhaustive-deps
  const still = useSharedValue(0), nod = lean ?? still;

  const all = useAnimatedStyle(() => ({ transform: [
    { translateX: -165 * way.value * fall.value * k }, { translateY: (-14 * hop.value - jump.value - 118 * fall.value) * k }, { rotate: `${tilt.value + 88 * way.value * fall.value}deg` },
    { scaleY: 1 + 0.012 * breath.value + 0.05 * hop.value - press.value }, { scaleX: 1 - 0.03 * hop.value + 0.6 * press.value }] }));
  const head = useAnimatedStyle(() => ({ transform: [{ translateX: slide.value * k }, { rotate: `${sway.value * 1.4 + hop.value * 3 + turnBy.value + nod.value}deg` }, { scaleY: 1 - flat.value }, { scaleX: 1 + 0.6 * flat.value }] }));
  const tail = useAnimatedStyle(() => ({ transform: [{ rotate: `${sway.value * 7 + 26 * pull.value}deg` }, { scale: 1 + 0.32 * pull.value }] }));
  const back = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - 0.03 * breath.value }] }));
  const armL = useAnimatedStyle(() => ({ transform: [{ rotate: `${l.value + sway.value * 1.5 + 128 * handl.value}deg` }, { scaleY: kl.value + 0.6 * handl.value }] }));
  const armR = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value - (holding ? 0 : sway.value * 1.5 + 128 * handr.value)}deg` }, { scaleY: kr.value + (holding ? 0 : 0.6 * handr.value) }] }));
  const earL = useAnimatedStyle(() => ({ transform: [{ rotate: `${earl.value}deg` }] }));
  const earR = useAnimatedStyle(() => ({ transform: [{ rotate: `${earr.value}deg` }] }));
  const footL = useAnimatedStyle(() => ({ transform: [{ translateY: -34 * footl.value * k }, { rotate: `${24 * footl.value}deg` }] }));
  const footR = useAnimatedStyle(() => ({ transform: [{ translateY: -34 * footr.value * k }, { rotate: `${-24 * footr.value}deg` }] }));
  const redL = useAnimatedStyle(() => ({ opacity: redl.value }));
  const redR = useAnimatedStyle(() => ({ opacity: redr.value }));
  const chew = talk ?? quiet;
  const open = useDerivedValue(() => Math.max(chew.value, voiceMouth.value));
  const mouthOpen = useAnimatedStyle(() => ({ opacity: open.value > 0.06 ? 1 : 0, transform: [{ scaleY: 0.3 + 0.7 * open.value }, { scaleX: 0.8 + 0.2 * open.value }] }));
  const mouthRest = useAnimatedStyle(() => ({ opacity: open.value > 0.06 ? 0 : 1 }));

  const layer = (body: string, style?: object, origin?: string) => (
    body ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, origin ? { transformOrigin: origin } : null, style]}><Art body={body} vb={VB} w={W} h={H} /></Animated.View> : null
  );
  const feet = <>{layer(L.footL, footL, FOOTL)}{layer(L.footR, footR, FOOTR)}</>;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x * s + VX * k, top: y * s + VY * k, width: W, height: H }}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: FEET }, all]}>
        {layer(L.behind, back, FEET)}
        {layer(L.hairBack, head, NECK)}
        {layer(L.tail, tail, TAIL)}
        {/* Bàn chân bình thường nằm sau thân, lúc nhấc lên thì ra trước. */}
        {hit?.kind !== 'foot' && feet}
        {layer(L.body)}
        {hit?.kind === 'foot' && feet}
        {layer(L.shoeL, footL, FOOTL)}
        {layer(L.shoeR, footR, FOOTR)}
        {layer(L.cloth)}
        {layer(L.armL, armL, SHL)}
        {layer(L.armR, armR, SHR)}
        {layer(L.chest)}
        <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: NECK }, head]}>
          {layer(L.earL, earL, EARL)}
          {layer(L.earR, earR, EARR)}
          {layer(L.head)}
          {hit && layer(SLAP(78), redL)}
          {hit && layer(SLAP(222), redR)}
          {layer(EYES[shut ? 'sleep' : eyes])}
          {layer(MOUTHS[mouth], mouthRest)}
          {layer(CAT.mouths.open, mouthOpen, LIP)}
          {layer(L.face)}
          {eyes === 'dizzy' && <Orbit k={k} />}
          {crying && <Tears k={k} />}
        </Animated.View>
        {layer(L.hand)}
        {layer(front ?? '')}
      </Animated.View>
    </View>
  );
});
