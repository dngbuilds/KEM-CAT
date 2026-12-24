import { useCallback, useEffect, useRef, useState } from 'react';
import { useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { burst, type Spark } from './kit';

/** Hẹn giờ tự hủy khi rời màn. Gọi lại thì hủy lần hẹn trước. */
export function useTimer() {
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return useCallback((ms: number, f: () => void) => { clearTimeout(t.current); t.current = setTimeout(f, ms); }, []);
}
export function useSparks() {
  const [items, set] = useState<Spark[]>([]);
  const fire = useCallback((x: number, y: number, icon: string, n?: number, spread?: number) =>
    set((old) => [...old.slice(-24), ...burst(x, y, icon, n, spread)]), []);
  return [items, fire] as const;
}
/** Miệng nhai hoặc kêu theo số nhịp. */
export function useMouth() {
  const v = useSharedValue(0);
  const chew = useCallback((times: number, ms = 100) => {
    v.value = withSequence(...Array.from({ length: times }, () => [withTiming(0.8, { duration: ms }), withTiming(0, { duration: ms })]).flat());
  }, [v]);
  return [v, chew] as const;
}
