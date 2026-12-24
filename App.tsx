import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, withTiming } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Bath } from './src/rooms/Bath';
import { Games } from './src/rooms/Games';
import { Home } from './src/rooms/Home';
import { Kitchen } from './src/rooms/Kitchen';
import { Sleep } from './src/rooms/Sleep';
import { Wardrobe } from './src/rooms/Wardrobe';
import { voice } from './src/audio/voice';
import { useGame } from './src/store';
import { Meters, Nav } from './src/ui/kit';
import { StageProvider } from './src/ui/stage';
import { useRest } from './src/ui/useRest';
import { voiceMouth } from './src/ui/voiceMouth';

/** Kem luôn nghe từ lúc mở game, ở mọi phòng. Rời app thì tắt mic ngay. */
function useEar() {
  const kind = useGame((g) => g.voice), add = useGame((g) => g.add);
  const retried = useRef(false);
  useEffect(() => { voice.kind = kind; }, [kind]);
  useEffect(() => {
    voice.onMouth = (v) => { voiceMouth.value = withTiming(v, { duration: 40 }); };
    const off = voice.subscribe((m) => { if (m === 'talk') add('fun', 4); });
    void voice.start(true);
    const app = AppState.addEventListener('change', (st) => { if (st === 'active') void voice.start(false); else if (st === 'background') voice.stop(); });
    return () => { off(); app.remove(); voice.stop(); };
  }, [add]);
  // Có trình duyệt chỉ cho hỏi quyền micro sau khi bé chạm vào màn hình.
  return () => {
    if (voice.mode === 'off' && !retried.current) { retried.current = true; void voice.start(true); }
    return false;
  };
}

function Rooms() {
  const room = useGame((g) => g.room), full = useGame((g) => g.full), tick = useGame((g) => g.tick);
  useEffect(() => { tick(); const t = setInterval(tick, 20000); return () => clearInterval(t); }, [tick]);
  const onTouch = useEar();
  useRest();
  return (
    <View style={StyleSheet.absoluteFill} onStartShouldSetResponderCapture={onTouch}>
      <Animated.View key={room} entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
        {room === 'home' && <Home />}
        {room === 'food' && <Kitchen />}
        {room === 'bath' && <Bath />}
        {room === 'sleep' && <Sleep />}
        {room === 'game' && <Games />}
        {room === 'wear' && <Wardrobe />}
      </Animated.View>
      {!full && <><Meters /><Nav /></>}
    </View>
  );
}

export default function App() {
  useKeepAwake();
  const [fonts, failed] = useFonts({ Baloo2_700Bold, Baloo2_800ExtraBold });
  const [loaded, setLoaded] = useState(useGame.persist.hasHydrated());
  useEffect(() => useGame.persist.onFinishHydration(() => setLoaded(true)), []);
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#FCDDE7', overflow: 'hidden' }}>
      <SafeAreaProvider>
        <StatusBar hidden />
        {(fonts || failed) && loaded ? <StageProvider><Rooms /></StageProvider> : <View />}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
