import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Art } from '../art/Art';
import { C } from '../art/draw';
import { FLAME, SNOW, kitchen, table } from '../art/scenes';
import { tone } from '../art/themes';
import { hush, say } from '../audio/say';
import { sfx } from '../audio/sfx';
import type { Sound } from '../audio/synth';
import { COLOR_MENU, COUNT_MENU, NUMBERS, nextOrder, praise, splash, type Food, type Order } from '../learn';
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

/** Bong bóng cho bé thấy Mướp muốn gì. Chạm vào để nghe lại. */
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
  const [order, setOrder] = useState(() => nextOrder(useGame.getState().learned));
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
  useEffect(() => { turn(500, ask); help(3500); return hush; }, [turn, ask, help]);

  const ty = wide ? H - 256 : H - 314, w = wide ? 360 : 278, k = w / 300, x = cx - w / 2, y = ty - (wide ? 408 : 334);
  const mx = cx, my = y + 190 * k;
  const bg = useCallback((a: number, b: number) => kitchen(a, b, ty), [ty]);
  const theme = useTheme();
  const desk = useMemo(() => tone(table(W, H, ty, cx, k), theme), [W, H, ty, cx, k, theme]);

  const eat = (food: Food) => {
    help(9000); setHop((n) => n + 1); setFace('yum'); chew(3); add('food', 8); add('fun', 2); void sfx('chomp');
    const o = now.current, sp = SPECIAL[food.id], open = o.got < o.n;
    const right = open && (o.kind === 'count' ? food.id === o.food.id : food.color === o.food.color);
    const next = right ? { ...o, got: o.got + 1 } : o;
    now.current = next; setOrder(next);
    const done = right && next.got === next.n;
    after(620, () => {
      if (sp) { setFace(sp[0]); void sfx(sp[1]); } else fire(mx, y + 40 * k, 'heart', 5, 200);
      later(sp ? 2000 : 1300, () => setFace('idle'));
      if (right && next.kind === 'count' && !done) { void say(NUMBERS[next.got]); return; }
      if (done) {
        const line = next.kind === 'count' ? `${NUMBERS[next.got]}! Đủ ${NUMBERS[next.n]} ${food.say} rồi. ${praise()}` : `Đúng rồi, màu ${food.color}! ${praise()}`;
        turn(sp ? 1500 : 0, () => {
          setFace('party'); chew(6, 170); fire(mx, y + 30 * k, 'star', 10, 280); learn();
          void say(line).then(() => {
            now.current = nextOrder(useGame.getState().learned, next);
            later(100, () => setFace('idle'));
            turn(600, () => { setOrder(now.current); void sfx('chime'); ask(); help(); });
          });
        });
        return;
      }
      if (!open) return; // Đang khen, chưa có yêu cầu mới.
      // Món khác thì Mướp vẫn ăn, chỉ gọi tên rồi nhắc lại, không báo sai.
      turn(sp ? 1500 : 200, () => { chew(5, 170); void say(`Đây là ${food.say}${next.kind === 'color' ? ` màu ${food.color}` : ''}. ${next.ask}`); });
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
