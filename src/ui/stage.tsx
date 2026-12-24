import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Art } from '../art/Art';
import { garland, tone, type Theme } from '../art/themes';
import { useGame } from '../store';

/**
 * Mọi vị trí tính theo khung thiết kế (iPhone 390 x 844, iPad ngang 1112 x 834) rồi nhân với s.
 * W, H là kích thước màn theo đơn vị thiết kế, luôn >= khung gốc.
 */
export type Stage = { s: number; W: number; H: number; wide: boolean; cx: number; top: number; px: (n: number) => number };
const Ctx = createContext<Stage>(null!);
export const useStage = () => useContext(Ctx);

export function StageProvider({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const stage = useMemo(() => {
    const wide = width > height;
    const s = wide ? Math.min(width / 1112, height / 834) : Math.min(width / 390, height / 844);
    return { s, W: width / s, H: height / s, wide, cx: width / s / 2, top: Math.max(wide ? 24 : 20, inset.top / s + 6), px: (n: number) => n * s };
  }, [width, height, inset.top]);
  return <Ctx.Provider value={stage}>{children}</Ctx.Provider>;
}

/** Cảnh bé đã chọn. Chưa chọn thì tháng 12 là Noel, còn lại là nhà hồng. */
export const useTheme = (): Theme => useGame((g) => g.theme) ?? (new Date().getMonth() === 11 ? 'noel' : 'pink');

/** Đặt một khung theo đơn vị thiết kế. */
export function At({ x, y, w, h, children, style, z }: { x: number; y: number; w?: number; h?: number; z?: number; children?: ReactNode; style?: ViewStyle }) {
  const { s } = useStage();
  return (
    <View pointerEvents="box-none" style={[{ position: 'absolute', left: x * s, top: y * s, width: w && w * s, height: h && h * s, zIndex: z }, style]}>{children}</View>
  );
}
/** Hình SVG đặt theo đơn vị thiết kế. */
export function Pic({ x, y, w, h, vb, body }: { x: number; y: number; w: number; h: number; vb?: string; body: string }) {
  const { s } = useStage();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x * s, top: y * s }}>
      <Art body={body} vb={vb ?? `0 0 ${w} ${h}`} w={w * s} h={h * s} />
    </View>
  );
}
/** Nền phòng, tự đổi tông theo khung cảnh đang chọn. hang: treo thêm dây trang trí. raw: giữ nguyên màu. */
export function Backdrop({ draw, raw, hang }: { draw: (w: number, h: number, wide: boolean) => string; raw?: boolean; hang?: boolean }) {
  const { W, H, wide, s, top } = useStage();
  const theme = useTheme();
  const body = useMemo(() => (raw ? draw(W, H, wide) : tone(draw(W, H, wide), theme) + (hang ? garland(W, wide ? 0 : top + 56, theme) : '')), [draw, W, H, wide, theme, raw, hang, top]);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}><Art body={body} vb={`0 0 ${W} ${H}`} w={W * s} h={H * s} /></View>;
}
