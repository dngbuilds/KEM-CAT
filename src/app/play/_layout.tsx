import { Stack } from 'expo-router';
import { DECK } from '../../ui/deck';

export const unstable_settings = { anchor: 'index' };
/** Hai trò bé kéo ngón tay khắp màn hình, chạm mép là chuyện thường, nên không cho vuốt để thoát. */
const NO_SWIPE = ['draw', 'catch'];

export default function PlayLayout() {
  return (
    <Stack screenOptions={DECK}>
      <Stack.Screen name="[id]" options={({ route }) => ({ gestureEnabled: !NO_SWIPE.includes((route.params as { id?: string } | undefined)?.id ?? '') })} />
    </Stack>
  );
}
