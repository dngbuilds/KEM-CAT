import { Pressable, View } from 'react-native';
import { Art } from '../art/Art';
import { C, E, G, R } from '../art/draw';
import { CAT, ICONS, PROPS } from '../art/generated';
import { SANTA, giftWrap } from '../art/prizes';
import { meadow } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { Balloons } from '../games/Balloons';
import { Catch } from '../games/Catch';
import { Memory } from '../games/Memory';
import { Santa } from '../games/Santa';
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
const GIFT = (() => { const g = giftWrap('#2E8B57', '#1F6A40', C.yellow); return g.box + g.lid; })();

export function Games() {
  const { W, H, wide, s } = useStage();
  const now = useGame((g) => g.play), open = useGame((g) => g.open), best = useGame((g) => g.best);
  if (now === 'santa') return <Santa onExit={() => open(null)} />;
  const Play = GAMES.find((g) => g.id === now)?.Play;
  if (Play) return <Play onExit={() => open(null)} />;
  const area = wide ? W - 130 : W, w = wide ? 330 : 164, h = wide ? 222 : 206, gap = wide ? 22 : 16, bh = wide ? 132 : 104;
  const y = wide ? Math.max(118, (H - h * 2 - gap * 2 - bh) / 2 + 40) : 126;
  return (
    <>
      <Backdrop draw={meadow} hang />
      <Falling />
      <At x={(area - w * 2 - gap) / 2} y={y}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quà ông già Noel" onPress={() => { buzz(); void sfx('jingle'); open('santa'); }}
          style={({ pressed }) => [{ width: (w * 2 + gap) * s, height: bh * s, borderRadius: 32 * s, backgroundColor: '#C9303F', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 * s, overflow: 'hidden', transform: [{ scale: pressed ? 0.97 : 1 }] }, lift]}>
          <Art body={SANTA.head} vb="24 -24 170 210" w={bh * 0.74 * s} h={bh * 0.92 * s} />
          <T size={wide ? 34 : 24} heavy color="#FFFFFF">Quà Noel</T>
          <Art body={GIFT} vb="0 0 200 190" w={bh * 0.8 * s} h={bh * 0.76 * s} />
        </Pressable>
      </At>
      <At x={(area - w * 2 - gap) / 2} y={y + bh + gap} w={w * 2 + gap} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
        {GAMES.map((g) => (
          <Pressable key={g.id} accessibilityRole="button" accessibilityLabel={g.name} onPress={() => { buzz(); void sfx('tap'); open(g.id); }}
            style={({ pressed }) => [{ width: (w - 0.01) * s, height: h * s, borderRadius: 32 * s, backgroundColor: g.bg, alignItems: 'center', justifyContent: 'space-between', paddingTop: 14 * s, paddingBottom: 10 * s, transform: [{ scale: pressed ? 0.95 : 1 }] }, lift]}>
            <Art body={g.art} vb="0 0 158 140" w={(wide ? 166 : 138) * s} h={(wide ? 147 : 122) * s} />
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
