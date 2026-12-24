import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Art } from '../art/Art';
import { C, R } from '../art/draw';
import { CAT, DRAWERS } from '../art/generated';
import { sfx } from '../audio/sfx';
import { useTimer } from '../ui/hooks';
import { buzz, lift } from '../ui/kit';
import { At, Backdrop, useStage } from '../ui/stage';
import { Finish, GameBar } from './shell';

const POOL = DRAWERS.filter((d) => ['dress', 'hat', 'shoes', 'face', 'acc', 'back'].includes(d.id)).flatMap((d) => d.items);
const mix = <X,>(a: X[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const LEVELS = [3, 4]; // số cặp; mỗi lượt một ván khoảng 20 giây, chơi lại thì đổi mức
const deal = (pairs: number) => { const p = mix(POOL).slice(0, pairs); return mix([...p, ...p]); };

function Card({ w, h, art, vb, up, done, name, onPress }: { w: number; h: number; art: string; vb: string; up: boolean; done: boolean; name: string; onPress: () => void }) {
  const { s } = useStage();
  const f = useSharedValue(0);
  useEffect(() => { f.value = withTiming(up ? 1 : 0, { duration: 260 }); }, [up, f]);
  const flip = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0.02, Math.abs(1 - 2 * f.value)) }] }));
  const back = useAnimatedStyle(() => ({ opacity: f.value < 0.5 ? 1 : 0 }));
  const face = useAnimatedStyle(() => ({ opacity: f.value < 0.5 ? 0 : 1 }));
  const [, , a, b] = vb.split(' ').map(Number), k = Math.min((w - 18) / a, (h - 18) / b) * s;
  const side = { position: 'absolute' as const, left: 0, top: 0, right: 0, bottom: 0, borderRadius: 22 * s, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={up ? name : 'Lá bài úp'} onPress={onPress}>
      <Animated.View style={[{ width: w * s, height: h * s }, flip]}>
        <Animated.View style={[side, { backgroundColor: C.hot }, lift, back]}><Art body={CAT.flower} vb="184 6 84 84" w={w * 0.55 * s} h={w * 0.55 * s} /></Animated.View>
        <Animated.View style={[side, { backgroundColor: done ? '#FFE9A8' : C.cream }, lift, face]}><Art body={art} vb={vb} w={a * k} h={b * k} /></Animated.View>
      </Animated.View>
    </Pressable>
  );
}

export function Memory({ onExit }: { onExit: () => void }) {
  const { W, H, wide, s } = useStage();
  const [lv, setLv] = useState(0);
  const [cards, setCards] = useState(() => deal(LEVELS[0]));
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const later = useTimer();
  const start = (l: number) => { setLv(l); setCards(deal(LEVELS[l])); setOpen([]); setDone([]); setOver(false); };
  const flip = (i: number) => {
    if (open.length > 1 || open.includes(i) || done.includes(cards[i].id)) return;
    buzz(); void sfx('tap');
    const now = [...open, i];
    setOpen(now);
    if (now.length < 2) return;
    if (cards[now[0]].id === cards[i].id) {
      const d = [...done, cards[i].id];
      later(420, () => {
        void sfx('chime'); setDone(d); setOpen([]);
        if (d.length === LEVELS[lv]) later(800, () => setOver(true));
      });
    } else later(950, () => setOpen([]));
  };
  const n = cards.length, cols = wide ? n / 2 : 2, rows = n / cols, gap = 14;
  const cw = Math.min(wide ? 200 : 170, (W - 40 - gap * (cols - 1)) / cols), ch = Math.min(cw * 1.15, (H - 170 - gap * (rows - 1)) / rows);
  return (
    <>
      <Backdrop draw={(a, b) => R(0, 0, a, b, '#FCDDE7') + R(0, b - 120, a, 120, '#F9BDD1')} />
      <GameBar onExit={onExit} />
      <At x={(W - cw * cols - gap * (cols - 1)) / 2} y={Math.max(120, (H + 90 - ch * rows - gap * (rows - 1)) / 2)} w={cw * cols + gap * (cols - 1) + 0.5} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
        {cards.map((c, i) => <View key={`${lv}-${i}-${c.id}`}><Card w={cw} h={ch} art={c.art} vb={c.vb} name={c.name} done={done.includes(c.id)} up={open.includes(i) || done.includes(c.id)} onPress={() => flip(i)} /></View>)}
      </At>
      {over && <Finish game="memory" onExit={onExit} onAgain={() => start((lv + 1) % LEVELS.length)} />}
    </>
  );
}
