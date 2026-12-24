import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Art } from '../art/Art';
import { C, E, G, R } from '../art/draw';
import { CAT, ICONS, PROPS } from '../art/generated';
import { meadow } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { Balloons } from '../games/Balloons';
import { Catch } from '../games/Catch';
import { Memory } from '../games/Memory';
import { Music } from '../games/Music';
import { useGame } from '../store';
import { buzz, Icon, lift, T } from '../ui/kit';
import { Falling } from '../ui/Scenery';
import { At, Backdrop, useStage } from '../ui/stage';

const flower = (x: number, y: number) => G(`translate(${x - 226 * 0.9} ${y - 48 * 0.9}) scale(0.9)`, CAT.flower);
const GAMES = [
  { id: 'catch', name: 'Hứng cá', bg: '#A9DDF0', art: G('translate(80 34) rotate(-60) scale(0.8)', PROPS.fish) + G('translate(40 58) rotate(-70) scale(0.6)', PROPS.fishOrange) + G('translate(82 96) scale(0.8)', PROPS.basket), Play: Catch },
  { id: 'memory', name: 'Lật hình', bg: '#F7CF7A', art: R(18, 22, 52, 64, C.cream, 10) + G('translate(28 38)', ICONS.catv) + R(88, 22, 52, 64, C.rose, 10) + flower(114, 54) + R(54, 68, 52, 56, C.green, 10) + flower(80, 96), Play: Memory },
  { id: 'music', name: 'Nhạc nhí', bg: '#C9BDEB', art: [C.rose, '#E5861E', '#2E8B57', '#2F7FB5'].map((c, i) => R(16 + i * 32, 34, 28, 84 - i * 9, c, 8) + E(30 + i * 32, 46, 4, 4, '#FFFFFF')).join(''), Play: Music },
  { id: 'balloon', name: 'Bong bóng', bg: '#F9B7C4', art: E(50, 58, 30, 34, C.rose) + E(104, 48, 28, 32, '#2F7FB5') + E(80, 92, 26, 28, '#E0A100') + E(40, 46, 7, 10, '#FFFFFF', 'opacity="0.6"') + E(94, 36, 7, 9, '#FFFFFF', 'opacity="0.6"') + E(72, 82, 6, 8, '#FFFFFF', 'opacity="0.6"'), Play: Balloons },
];

export function Games() {
  const { W, H, wide, s } = useStage();
  const [now, setNow] = useState<string | null>(null);
  const best = useGame((g) => g.best), setFull = useGame((g) => g.setFull);
  const open = (id: string | null) => { setNow(id); setFull(!!id); };
  const Play = GAMES.find((g) => g.id === now)?.Play;
  if (Play) return <Play onExit={() => open(null)} />;
  const area = wide ? W - 130 : W, w = wide ? 330 : 164, h = wide ? 250 : 216, gap = wide ? 28 : 18;
  return (
    <>
      <Backdrop draw={meadow} hang />
      <Falling />
      <At x={(area - w * 2 - gap) / 2} y={wide ? (H - h * 2 - gap) / 2 + 30 : 170} w={w * 2 + gap} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
        {GAMES.map((g) => (
          <Pressable key={g.id} accessibilityRole="button" accessibilityLabel={g.name} onPress={() => { buzz(); void sfx('tap'); open(g.id); }}
            style={({ pressed }) => [{ width: (w - 0.01) * s, height: h * s, borderRadius: 32 * s, backgroundColor: g.bg, alignItems: 'center', justifyContent: 'space-between', paddingTop: 14 * s, paddingBottom: 10 * s, transform: [{ scale: pressed ? 0.95 : 1 }] }, lift]}>
            <Art body={g.art} vb="0 0 158 140" w={(wide ? 186 : 146) * s} h={(wide ? 165 : 129) * s} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * s }}>
              <T size={wide ? 28 : 22} heavy>{g.name}</T>
              {!!best[g.id] && <><Icon name="star" size={18} /><T size={17}>{best[g.id]}</T></>}
            </View>
          </Pressable>
        ))}
      </At>
    </>
  );
}
