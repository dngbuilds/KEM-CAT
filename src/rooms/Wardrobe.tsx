import { memo, useCallback, useState } from 'react';
import { View } from 'react-native';
import { Art } from '../art/Art';
import { C } from '../art/draw';
import { DRAWERS } from '../art/generated';
import { DICE, mirror, stripes } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { isWorn, randomOutfit, useGame } from '../store';
import { Cat } from '../ui/Cat';
import { useMouth, useSparks, useTimer } from '../ui/hooks';
import { Btn, Draggable, Sparks } from '../ui/kit';
import { At, Backdrop, Pic, useStage } from '../ui/stage';

/** Thu hình vừa khung mà giữ đúng tỉ lệ. */
function Fit({ vb, art, w, h }: { vb: string; art: string; w: number; h: number }) {
  const { s } = useStage();
  const [, , a, b] = vb.split(' ').map(Number);
  const k = Math.min(w / a, h / b) * s;
  return <Art body={art} vb={vb} w={a * k} h={b * k} />;
}
type Item = (typeof DRAWERS)[number]['items'][number];
const Garment = memo(function Garment({ it, w, h, on, wide, use, drop }: { it: Item; w: number; h: number; on: boolean; wide: boolean; use: (id: string) => void; drop: (id: string, x: number, y: number) => void }) {
  return (
    <Draggable label={it.name} w={w} h={h} r={wide ? 24 : 18} bg={on ? C.yellow : C.cream} on={on} onTap={() => use(it.id)} onDrop={(x, y) => drop(it.id, x, y)}>
      <Fit vb={it.vb} art={it.art} w={w - 10} h={h - (wide ? 14 : 6)} />
    </Draggable>
  );
});

export function Wardrobe() {
  const { W, H, wide, cx, s } = useStage();
  const outfit = useGame((g) => g.outfit), dress = useGame((g) => g.dress), wearIt = useGame((g) => g.use), add = useGame((g) => g.add);
  const [tab, setTab] = useState('summer');
  const [joy, setJoy] = useState(false);
  const [hop, setHop] = useState(0);
  const [mouth, chew] = useMouth();
  const [sparks, fire] = useSparks();
  const later = useTimer();

  // iPad: gương bên trái, tủ bên phải. iPhone: gương ở giữa, ngăn tủ hai bên, đồ ở dưới.
  const off = wide ? Math.max(0, (W - 1112) / 2) : 0;
  const m = wide ? { x: 48 + off, y: 124, w: 500, h: H - 174 } : { x: cx - 129, y: 124, w: 258, h: H - 434 };
  const cw = wide ? 368 : 220, x = m.x + (m.w - cw) / 2, y = m.y + m.h - (wide ? 534 : 336);
  const drawer = DRAWERS.find((d) => d.id === tab)!;

  const cheer = useCallback(() => {
    setJoy(true); setHop((n) => n + 1); chew(1, 200); add('fun', 3); void sfx('magic');
    fire(m.x + m.w / 2, m.y + m.h / 2, 'star', 6, 200);
    later(1300, () => setJoy(false));
  }, [chew, add, fire, later, m.x, m.y, m.w, m.h]);
  const use = useCallback((id: string) => { wearIt(id); cheer(); }, [wearIt, cheer]);
  const drop = useCallback((id: string, px: number, py: number) => {
    if (px > m.x - 10 && px < m.x + m.w + 10 && py > m.y - 30 && py < m.y + m.h) {
      if (isWorn(useGame.getState().outfit, id)) cheer(); else use(id);
    } else void sfx('miss');
  }, [use, cheer, m.x, m.y, m.w, m.h]);

  const ts = wide ? 50 : 45, ds = wide ? 80 : 52;
  const tabBtn = (d: (typeof DRAWERS)[number]) => (
    <Btn key={d.id} label={d.name} w={ts} on={tab === d.id} bg={tab === d.id ? C.yellow : C.cream} onPress={() => setTab(d.id)}><Fit {...d.tab} w={ts * 0.76} h={ts * 0.76} /></Btn>
  );
  const colH = m.h - 20, gapV = (colH - ts * 7) / 6;
  const gx = wide ? 588 + off : 18, gw = wide ? 400 : W - 36, cols = wide ? 3 : 4;
  const g = wide ? [14, 13] : [9, 7], iw = (gw - g[0] * (cols - 1)) / cols - 0.01, ih = wide ? Math.min(124, (H - 276 - 36 - 39) / 4) : 60;
  return (
    <>
      <Backdrop draw={stripes} hang />
      <Pic x={m.x} y={m.y} w={m.w} h={m.h} body={mirror(m.w, m.h)} />
      <Cat x={x} y={y} w={cw} outfit={outfit} eyes={joy ? 'happy' : 'open'} talk={mouth} bounce={hop} pose={joy ? 'up' : 'idle'} />
      <At x={m.x + m.w - ds - 10} y={m.y + m.h - ds - 10} z={3}>
        <Btn label="Thay đồ ngẫu nhiên" w={ds} bg={C.yellow} onPress={() => { dress(randomOutfit()); cheer(); }}><Art body={DICE} vb="0 0 32 32" w={ds * 0.66 * s} h={ds * 0.66 * s} /></Btn>
      </At>
      {wide ? (
        <At x={gx} y={124} w={gw} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8.2 * s, rowGap: 16 * s }}>{DRAWERS.map(tabBtn)}</At>
      ) : (
        [DRAWERS.slice(0, 7), DRAWERS.slice(7)].map((ds_, i) => (
          <At key={i} x={i ? cx + 137 : cx - 185} y={m.y + 10} style={{ gap: gapV * s }}>{ds_.map(tabBtn)}</At>
        ))
      )}
      <At x={gx} y={wide ? 276 : H - 295} w={gw} z={10} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: g[0] * s, rowGap: g[1] * s }}>
        {drawer.items.map((it) => <Garment key={it.id} it={it} w={iw} h={ih} wide={wide} on={isWorn(outfit, it.id)} use={use} drop={drop} />)}
      </At>
      <View pointerEvents="none"><Sparks items={sparks} /></View>
    </>
  );
}
