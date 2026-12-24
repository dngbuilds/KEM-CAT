import { useCallback } from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { playOf } from '../../rooms/Games';
import { Room, useCloseWhenAway } from '../../ui/Room';

export default function PlayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(), router = useRouter();
  useCloseWhenAway('/play');
  const exit = useCallback(() => { if (router.canGoBack()) router.back(); else router.replace('/play'); }, [router]);
  const Play = playOf(id);
  return Play ? <Room at="/play" bare><Play onExit={exit} /></Room> : <Redirect href="/play" />;
}
