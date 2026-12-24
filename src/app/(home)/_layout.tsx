import { Stack } from 'expo-router';
import { DECK } from '../../ui/deck';

export const unstable_settings = { anchor: 'index' };
export default function HomeLayout() { return <Stack screenOptions={DECK} />; }
