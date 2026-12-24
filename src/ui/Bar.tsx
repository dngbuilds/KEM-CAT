import { Platform, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { usePathname, useRouter, type Href } from 'expo-router';
import { C } from '../art/draw';
import { useGame } from '../store';
import { Btn, Icon } from './kit';
import { At, useStage } from './stage';

/** Mini game, đánh răng và lúc Kem ngủ cho bé nghỉ mắt đều chiếm trọn màn hình. */
export const useFull = () => {
  const path = usePathname();
  const brushing = useGame((g) => g.full), resting = useGame((g) => !!g.restUntil);
  return brushing || resting || path.startsWith('/play/');
};

/**
 * iPhone dùng thanh dưới của hệ thống, tối đa 5 mục nên tủ đồ mở từ phòng khách.
 * iPad thì iPadOS vẽ thanh đó thành hàng chữ nhỏ ở mép trên, bé chưa biết chữ không dùng được,
 * nên iPad (và bản web) giữ thanh hình của game, đặt trên nền kính.
 */
export function useBar() {
  const { width, height } = useWindowDimensions();
  const phone = Platform.OS === 'ios' ? !Platform.isPad : Math.min(width, height) < 600;
  return { phone, system: Platform.OS === 'ios' && phone };
}

const ROOMS: [Href & string, string, string][] = [['/', 'home', 'Phòng khách'], ['/food', 'food', 'Bếp'], ['/bath', 'bath', 'Phòng tắm'], ['/sleep', 'sleep', 'Phòng ngủ'], ['/play', 'game', 'Trò chơi'], ['/wear', 'wear', 'Tủ đồ']];
const glass = Platform.OS === 'ios' && isLiquidGlassAvailable();

export function Bar() {
  const { wide, W, H, s } = useStage(), { phone, system } = useBar();
  const path = usePathname(), router = useRouter(), full = useFull();
  if (system || full) return null;
  const rooms = phone ? ROOMS.slice(0, 5) : ROOMS;
  const big = wide ? 72 : 54, gap = wide ? 12 : 8, pad = 8, len = big * rooms.length + gap * (rooms.length - 1) + pad * 2, box = big + pad * 2;
  const shell: ViewStyle = { flexDirection: wide ? 'column' : 'row', gap: gap * s, padding: pad * s, borderRadius: (box / 2) * s };
  const buttons = rooms.map(([to, icon, name]) => {
    const on = path === to || (phone && to === '/' && path === '/wear');
    return (
      <Btn key={to} label={name} w={big} r={big / 2} on={on} bg={on ? C.yellow : 'transparent'} style={{ boxShadow: 'none' }}
        onPress={() => { if (path !== to) router.navigate(to, { withAnchor: true }); }}><Icon name={icon} size={big * 0.62} /></Btn>
    );
  });
  return (
    <At x={wide ? W - 20 - box : (W - len) / 2} y={wide ? (H - len) / 2 : H - 26 - box} z={5}>
      {glass ? <GlassView isInteractive style={shell}>{buttons}</GlassView>
        : <View style={[shell, { backgroundColor: 'rgba(255,247,236,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', boxShadow: '0px 6px 20px rgba(59,35,20,0.18)' }, Platform.OS === 'web' && ({ backdropFilter: 'blur(14px)' } as ViewStyle)]}>{buttons}</View>}
    </At>
  );
}
