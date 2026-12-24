import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { withTiming } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '../art/draw';
import { voice } from '../audio/voice';
import { useGame } from '../store';
import { Bar, useBar, useFull } from '../ui/Bar';
import { StageProvider } from '../ui/stage';
import { useRest } from '../ui/useRest';
import { voiceMouth } from '../ui/voiceMouth';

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

const TABS = [
  { name: '(home)', label: 'Nhà', icon: require('../../assets/tabs/home.png') },
  { name: 'food', label: 'Bếp', icon: require('../../assets/tabs/food.png') },
  { name: 'bath', label: 'Tắm', icon: require('../../assets/tabs/bath.png') },
  { name: 'sleep', label: 'Ngủ', icon: require('../../assets/tabs/sleep.png') },
  { name: 'play', label: 'Chơi', icon: require('../../assets/tabs/game.png') },
];

function Rooms() {
  const tick = useGame((g) => g.tick), resting = useGame((g) => !!g.restUntil);
  const full = useFull(), { system } = useBar(), router = useRouter();
  useEffect(() => { tick(); const t = setInterval(tick, 20000); return () => clearInterval(t); }, [tick]);
  const onTouch = useEar();
  useRest(full);
  useEffect(() => { if (resting) router.navigate('/sleep'); }, [resting, router]);
  return (
    <View style={StyleSheet.absoluteFill} onStartShouldSetResponderCapture={onTouch}>
      <NativeTabs hidden={!system || full} minimizeBehavior="never" tintColor={C.rose} labelStyle={{ fontFamily: 'Baloo2_700Bold', fontSize: 12 }}>
        {TABS.map((t) => (
          <NativeTabs.Trigger key={t.name} name={t.name} disableAutomaticContentInsets disableScrollToTop>
            <NativeTabs.Trigger.Icon src={t.icon} renderingMode="original" />
            <NativeTabs.Trigger.Label>{t.label}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
      <Bar />
    </View>
  );
}

export default function Layout() {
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
