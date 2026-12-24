import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Art } from '../art/Art';
import { C } from '../art/draw';
import { FLAME, SNOW, kitchen, table } from '../art/scenes';
import { tone } from '../art/themes';
import { hush, ready, say } from '../audio/say';
import { sfx } from '../audio/sfx';
import type { Sound } from '../audio/synth';
import { REST_MS, voice } from '../audio/voice';
import { COLOR_MENU, COUNT_MENU, nextOrder, praise, splash, type Food, type Order } from '../learn';
import { NUMBERS, enough, rightColor, thisIs } from '../lines';
import { useGame } from '../store';
import { Cat, type Eyes, type Fur, type Mouth, type Pose } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { buzz, Draggable, HandHint, Icon, lift, Sparks, T } from '../ui/kit';
import { At, Backdrop, Pic, useStage, useTheme } from '../ui/stage';

type Face = { eyes: Eyes; mouth: Mouth; pose: Pose; fur?: Fur; front?: string };
const FACE: Record<string, Face> = {
  idle: { eyes: 'up', mouth: 'smile', pose: 'idle' }, wait: { eyes: 'up', mouth: 'open', pose: 'up' }, yum: { eyes: 'happy', mouth: 'smile', pose: 'hold' },
  party: { eyes: 'happy', mouth: 'open', pose: 'up' }, no: { eyes: 'open', mouth: 'o', pose: 'idle' },
  hot: { eyes: 'squint', mouth: 'open', pose: 'up', fur: ['#EE6A45', '#B93A1E', '#E2562F'], front: FLAME },
  cold: { eyes: 'open', mouth: 'wide', pose: 'hold', fur: ['#8CC4E8', '#4C8FC0', '#78B4DC'], front: SNOW },
  sour: { eyes: 'squint', mouth: 'o', pose: 'ear', fur: ['#D9CF4A', '#A89A1C', '#CBBF38'] },
};
const SPECIAL: Record<string, [string, Sound]> = { ot: ['hot', 'fire'], kem: ['cold', 'brr'], chanh: ['sour', 'ouch'] };

/** Bong bóng cho bé thấy Kem muốn gì. Chạm vào để nghe lại. */
function Wish({ order, onPress }: { order: Order; onPress: () => void }) {
  const { s, wide, cx, H, top } = useStage();
  const w = 300, x = wide ? cx - 500 : cx - w / 2, y = wide ? H - 560 : top + 60;
  const each = Math.min(48, (w - 90) / order.n);
  return (
    <At x={x} y={y} w={w} z={8}>
      <Pressable accessibilityRole="button" accessibilityLabel={order.ask} onPress={() => { buzz(); onPress(); }}
        style={[{ height: 76 * s, borderRadius: 38 * s, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 * s }, lift]}>
        {order.kind === 'count' ? (
          <>
            <T size={46} heavy color={C.rose}>{order.n}</T>
            <View style={{ flexDirection: 'row' }}>
              {Array.from({ length: order.n }, (_, i) => (
                <View key={i} style={{ width: each * s, alignItems: 'center', opacity: i < order.got ? 1 : 0.28 }}>
                  <Art body={order.food.art} vb="0 0 80 60" w={each * 0.96 * s} h={each * 0.72 * s} />
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            <Art body={splash(order.food.hex)} vb="0 0 80 64" w={82 * s} h={66 * s} />
            {order.got ? <Icon name="check" size={36} color="#2E8B57" /> : <T size={40} heavy color={C.rose}>?</T>}
          </>
        )}
      </Pressable>
    </At>
  );
}

export function Kitchen() {
  const { W, H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add), learn = useGame((g) => g.learn);
  const [order, setOrder] = useState(() => nextOrder());
  const now = useRef(order);
  const [face, setFace] = useState('idle');
  const [hint, setHint] = useState(false);
  const [hop, setHop] = useState(0);
  const [mouth, chew] = useMouth();
  const [sparks, fire] = useSparks();
  const later = useTimer(), after = useTimer(), nudge = useTimer(), turn = useTimer();

  const ask = useCallback(() => { chew(4, 170); void say(now.current.ask); }, [chew]);
  /** Bé chần chừ thì bàn tay chỉ đúng món. */
  const help = useCallback((ms = 7000) => { setHint(false); nudge(ms, () => setHint(true)); }, [nudge]);
  const alive = useRef(true), done = useRef<Order | null>(null), wins = useRef(0);
  useEffect(() => {
    alive.current = true; voice.restMs = 1200;
    ready(now.current.ask); turn(400, ask); help(3500);
    return () => { alive.current = false; voice.restMs = REST_MS; hush(); };
  }, [turn, ask, help]);
  /** Sang yêu cầu kế tiếp. */
  const advance = () => {
    if (!alive.current || !done.current) return;
    now.current = done.current; done.current = null;
    setOrder(now.current); setFace('idle'); ask(); help();
  };

  const ty = wide ? H - 256 : H - 314, w = wide ? 360 : 278, k = w / 300, x = cx - w / 2, y = ty - (wide ? 408 : 334);
  const mx = cx, my = y + 190 * k;
  const bg = useCallback((a: number, b: number) => kitchen(a, b, ty), [ty]);
  const theme = useTheme();
  const desk = useMemo(() => tone(table(W, H, ty, cx, k), theme), [W, H, ty, cx, k, theme]);

  const eat = (food: Food) => {
    help(9000); setHop((n) => n + 1); setFace('yum'); chew(3); add('food', 8); add('fun', 2); void sfx('chomp');
    const sp = SPECIAL[food.id], wait = sp ? 700 : 280;
    after(420, () => {
      if (sp) { setFace(sp[0]); void sfx(sp[1]); } else fire(mx, y + 40 * k, 'heart', 5, 200);
      later(sp ? 2000 : 1300, () => setFace('idle'));
    });
    // Bé cho ăn tiếp khi Kem còn đang khen: khỏi chờ, sang yêu cầu mới luôn.
    if (done.current) { hush(); turn(wait, advance); return; }
    const o = now.current, right = o.kind === 'count' ? food.id === o.food.id : food.color === o.food.color;
    if (!right) {
      // Món khác thì Kem vẫn ăn, chỉ gọi tên rồi nhắc lại, không báo sai.
      const line = `${thisIs(food.say, o.kind === 'color' ? food.color : undefined)} ${o.ask}`;
      ready(line); turn(wait, () => { chew(5, 170); void say(line); });
      return;
    }
    const next = now.current = { ...o, got: o.got + 1 };
    setOrder(next);
    if (next.got < next.n) { turn(wait, () => void say(NUMBERS[next.got])); ready(NUMBERS[next.got + 1], enough(next.n, food.say)); return; }
    const mine = done.current = nextOrder(next);
    const line = `${next.kind === 'count' ? enough(next.n, food.say) : rightColor(food.color)}${++wins.current % 3 ? '' : ` ${praise()}`}`;
    ready(line, mine.ask);
    turn(wait, () => {
      if (sp) fire(mx, y + 30 * k, 'star', 10, 280); else { setFace('party'); later(1600, () => setFace('idle')); fire(mx, y + 30 * k, 'star', 10, 280); }
      chew(5, 160); learn();
      void say(line).then(() => { if (done.current === mine) turn(150, advance); });
    });
  };
  const items = order.kind === 'color' ? COLOR_MENU : COUNT_MENU;
  const size = wide ? 78 : 64, cw = wide ? 92 : 81, ch = wide ? 104 : 74, gap = wide ? 14 : 10;
  const rowW = wide ? cw * 8 + gap * 7 : cw * 4 + gap * 3;
  const left = (wide ? cx - 20 : cx) - rowW / 2, top = wide ? H - 60 - ch : ty + 36;
  const goal = items.findIndex((i) => i.id === order.food.id), per = wide ? 8 : 4;
  return (
    <>
      <Backdrop draw={bg} hang />
      <Cat x={x} y={y} w={w} outfit={outfit} talk={mouth} bounce={hop} {...FACE[face]} />
      <Pic x={0} y={0} w={W} h={H} body={desk} />
      <Wish order={order} onPress={ask} />
      <At x={left} y={top} w={rowW} z={10} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
        {items.map((it) => (
          <Draggable key={it.id} label={it.name} w={cw - 0.01} h={ch} grow={1.35} lift={10}
            onStart={() => { setHint(false); setFace('wait'); later(9000, () => setFace('idle')); }}
            onTap={() => eat(it)}
            onDrop={(px, py) => { if (Math.hypot(px - mx, py - my) < 105 * k) eat(it); else { help(); setFace('no'); void sfx('mew'); later(700, () => setFace('idle')); } }}>
            <View><Art body={it.art} vb="0 0 80 60" w={size * s} h={size * 0.75 * s} /></View>
          </Draggable>
        ))}
      </At>
      {hint && order.got < order.n && goal >= 0 && <HandHint key={order.food.id} from={[left + (goal % per) * (cw + gap) + cw / 2, top + Math.floor(goal / per) * (ch + gap) + ch / 2]} to={[mx, my]} />}
      <Sparks items={sparks} />
    </>
  );
}
