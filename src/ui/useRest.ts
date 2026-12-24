import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useGame } from '../store';

/** Chơi chừng này thì Kem buồn ngủ, để bé nghỉ mắt. Đang dở một trò thì chờ thêm, nhưng không quá LATEST. */
export const PLAY_MS = 15 * 60000, LATEST_MS = 18 * 60000, REST_FOR_MS = 2 * 60000;
const STEP = 5000;

/** Đếm thời gian bé chơi liên tục. Rời game đủ lâu cũng tính là đã nghỉ. busy: đang dở một trò. */
export function useRest(busy: boolean) {
  const now = useRef(busy);
  now.current = busy;
  useEffect(() => {
    let played = 0, last = Date.now();
    const t = setInterval(() => {
      const at = Date.now(), gap = at - last, g = useGame.getState();
      last = at;
      if (gap > REST_FOR_MS || g.restUntil) { played = 0; return; }
      if (AppState.currentState !== 'active' && AppState.currentState) return;
      played += Math.min(gap, STEP * 2);
      if (played >= LATEST_MS || (played >= PLAY_MS && !now.current)) { played = 0; g.rest(at + REST_FOR_MS); }
    }, STEP);
    return () => clearInterval(t);
  }, []);
}
