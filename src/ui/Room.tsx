import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation, usePathname } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useFull } from './Bar';
import { Meters } from './kit';

/** Mỗi nhánh của thanh dưới gồm những đường dẫn nào. */
const branch = (path: string) => (path === '/wear' ? '/' : path.startsWith('/play') ? '/play' : path);

/**
 * Một phòng. Thanh dưới của hệ thống giữ mọi phòng đã mở, nên phòng nào bé không ở thì gỡ hẳn ruột ra:
 * tiếng nói, hẹn giờ và hoạt hình của phòng cũ dừng ngay, và vào lại là bắt đầu lại.
 */
export function Room({ at, children, bare }: { at: string; children: ReactNode; bare?: boolean }) {
  const here = branch(usePathname()) === branch(at), full = useFull();
  return (
    <View style={styles.room}>
      {here && <Animated.View entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>{children}</Animated.View>}
      {here && !bare && !full && <Meters />}
    </View>
  );
}

/** Màn mở chồng lên phòng (tủ đồ, mini game). Bé sang phòng khác thì đóng lại, lần sau quay về là thấy phòng gốc. */
export function useCloseWhenAway(at: string) {
  const away = branch(usePathname()) !== branch(at), nav = useNavigation();
  useEffect(() => { if (away && nav.canGoBack()) (nav as unknown as { popToTop?: () => void }).popToTop?.(); }, [away, nav]);
}
const styles = StyleSheet.create({ room: { flex: 1, backgroundColor: '#FCDDE7', overflow: 'hidden' } });
