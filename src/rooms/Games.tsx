import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Art } from '../art/Art';
import { C, E, G, P, R } from '../art/draw';
import { CAT, ICONS, PROPS } from '../art/generated';
import { SANTA, giftWrap } from '../art/prizes';
import { meadow } from '../art/scenes';
import { sfx } from '../audio/sfx';
import { Balloons } from '../games/Balloons';
import { Catch } from '../games/Catch';
import { Day } from '../games/Day';
import { Draw } from '../games/Draw';
import { Feel } from '../games/Feel';
import { Memory } from '../games/Memory';
import { Santa } from '../games/Santa';
import { Music } from '../games/Music';
import { Sort } from '../games/Sort';
import { Story } from '../games/Story';
import { useGame } from '../store';
import { faceArt } from '../ui/Cat';
import { buzz, Icon, lift, T } from '../ui/kit';
import { Falling } from '../ui/Scenery';
import { At, Backdrop, useStage } from '../ui/stage';

const flower = (x: number, y: number) => G(`translate(${x - 226 * 0.9} ${y - 48 * 0.9}) scale(0.9)`, CAT.flower);
const face = (x: number, y: number, z: number, ...f: Parameters<typeof faceArt>) => G(`translate(${x} ${y}) scale(${z})`, faceArt(...f));
const GAMES = [
  { id: 'feel', name: 'Buồn hay vui', bg: '#FFE3A3', art: face(-4, 2, 0.33, 'hong', 'happy', 'open') + face(66, 56, 0.33, 'hong', 'sad', 'frown'), Play: Feel },
  { id: 'day', name: 'Một ngày', bg: '#BFE0FF', art: E(56, 52, 30, 30, C.yellow) + P('M56 8V0M56 104V96M12 52H4M108 52H100M25 21L19 15M87 21L93 15M25 83L19 89', 'none', C.yellow, 7) + P('M126 60C96 66 88 104 112 124C130 138 150 128 154 114C134 118 116 92 126 60Z', '#6A6FC4'), Play: Day },
  { id: 'sort', name: 'Dọn đồ chơi', bg: '#CFEBC0', art: E(44, 34, 20, 20, '#E8404F') + R(72, 14, 38, 38, '#3F8FD6', 6) + P('M132 16L152 52H112Z', C.yellow, C.yellow, 4) + R(24, 74, 110, 56, '#C98A4B', 16) + P('M28 94H130M28 112H130M52 76V128M80 76V128M108 76V128', 'none', '#A86C32', 3) + R(18, 64, 122, 18, '#E0A766', 9), Play: Sort },
  { id: 'draw', name: 'Tô vẽ', bg: '#FFD5BF', art: P('M74 22L90 58L128 62L99 86L108 124L74 104L40 124L49 86L20 62L58 58Z', '#FFFBF0', '#E8578F', 6, 'stroke-dasharray="3 12"') + G('translate(98 66) rotate(40)', R(-9, -58, 18, 60, '#F58A32', 3) + P('M-9 2H9L0 22Z', '#FCE0B8') + P('M-3 15H3L0 22Z', C.ink) + R(-9, -66, 18, 12, '#F27FA4', 4)), Play: Draw },
  { id: 'story', name: 'Kể chuyện', bg: '#D9CCF5', art: P('M80 38C62 22 34 22 14 32V116C34 106 62 106 80 122C98 106 126 106 146 116V32C126 22 98 22 80 38Z', '#FFFBF0', '#8E6BD6', 5) + P('M80 38V120M28 50C42 46 56 48 66 54M28 68C42 64 56 66 66 72M28 86C42 82 56 84 66 90', 'none', '#8E6BD6', 4) + G('translate(113 66) scale(1.7)', P('M0 -13L4 -4L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -4Z', C.yellow)), Play: Story },
  { id: 'catch', name: 'Hứng cá', bg: '#A9DDF0', art: G('translate(80 34) rotate(-60) scale(0.8)', PROPS.fish) + G('translate(40 58) rotate(-70) scale(0.6)', PROPS.fishOrange) + G('translate(82 96) scale(0.8)', PROPS.basket), Play: Catch },
  { id: 'memory', name: 'Lật hình', bg: '#F7CF7A', art: R(18, 22, 52, 64, C.cream, 10) + G('translate(28 38)', ICONS.catv) + R(88, 22, 52, 64, C.rose, 10) + flower(114, 54) + R(54, 68, 52, 56, C.green, 10) + flower(80, 96), Play: Memory },
  { id: 'music', name: 'Nhạc nhí', bg: '#C9BDEB', art: [C.rose, '#E5861E', '#2E8B57', '#2F7FB5'].map((c, i) => R(16 + i * 32, 34, 28, 84 - i * 9, c, 8) + E(30 + i * 32, 46, 4, 4, '#FFFFFF')).join(''), Play: Music },
  { id: 'balloon', name: 'Bong bóng', bg: '#F9B7C4', art: E(50, 58, 30, 34, C.rose) + E(104, 48, 28, 32, '#2F7FB5') + E(80, 92, 26, 28, '#E0A100') + E(40, 46, 7, 10, '#FFFFFF', 'opacity="0.6"') + E(94, 36, 7, 9, '#FFFFFF', 'opacity="0.6"') + E(72, 82, 6, 8, '#FFFFFF', 'opacity="0.6"'), Play: Balloons },
];
const GIFT = (() => { const g = giftWrap('#2E8B57', '#1F6A40', C.yellow); return g.box + g.lid; })();

/** Màn của từng trò, theo tên trong đường dẫn /play/… */
export const playOf = (id: string) => (id === 'santa' ? Santa : GAMES.find((g) => g.id === id)?.Play);

export function Games() {
  const { W, H, wide, s } = useStage();
  const router = useRouter(), open = (id: string) => router.navigate(`/play/${id}`), best = useGame((g) => g.best);
  const area = wide ? W - 130 : W, cols = 3, rows = Math.ceil(GAMES.length / cols), gap = wide ? 20 : 10, bh = wide ? 116 : 96, y = wide ? 112 : 124;
  const w = wide ? 260 : (Math.min(W, 460) - 28 - gap * 2) / 3, h = Math.min(w * (wide ? 0.95 : 1.36), (H - y - bh - gap * rows - (wide ? 30 : 104)) / rows), len = w * cols + gap * (cols - 1), pic = Math.min(w - 16, (h - (wide ? 58 : 46)) * 1.12);
  return (
    <>
      <Backdrop draw={meadow} hang />
      <Falling />
      <At x={(area - len) / 2} y={y}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quà ông già Noel" onPress={() => { buzz(); void sfx('jingle'); open('santa'); }}
          style={({ pressed }) => [{ width: len * s, height: bh * s, borderRadius: 32 * s, backgroundColor: '#C9303F', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 * s, overflow: 'hidden', transform: [{ scale: pressed ? 0.97 : 1 }] }, lift]}>
          <Art body={SANTA.head} vb="24 -24 170 210" w={bh * 0.74 * s} h={bh * 0.92 * s} />
          <T size={wide ? 34 : 24} heavy color="#FFFFFF">Quà Noel</T>
          <Art body={GIFT} vb="0 0 200 190" w={bh * 0.8 * s} h={bh * 0.76 * s} />
        </Pressable>
      </At>
      <At x={(area - len) / 2} y={y + bh + gap} w={len} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gap * s }}>
        {GAMES.map((g) => (
          <Pressable key={g.id} accessibilityRole="button" accessibilityLabel={g.name} onPress={() => { buzz(); void sfx('tap'); open(g.id); }}
            style={({ pressed }) => [{ width: (w - 0.01) * s, height: h * s, borderRadius: 28 * s, backgroundColor: g.bg, alignItems: 'center', justifyContent: 'space-between', paddingTop: 10 * s, paddingBottom: 6 * s, transform: [{ scale: pressed ? 0.95 : 1 }] }, lift]}>
            <Art body={g.art} vb="0 0 158 140" w={pic * s} h={pic * 0.886 * s} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * s }}>
              <T size={wide ? 26 : 17} heavy>{g.name}</T>
              {wide && !!best[g.id] && <><Icon name="star" size={18} /><T size={17}>{best[g.id]}</T></>}
            </View>
          </Pressable>
        ))}
      </At>
    </>
  );
}
