import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useGame } from '../store';

/** Chơi chừng này thì Kem buồn ngủ, để bé nghỉ mắt. Đang dở một trò thì chờ thêm, nhưng không quá LATEST. */
export const PLAY_MS = 15 * 60000, LATEST_MS = 18 * 60000, REST_FOR_MS = 2 * 60000;
const STEP = 5000;

/** Đếm thời gian bé chơi liên tục. Rời game đủ lâu cũng tính là đã nghỉ. */
export function useRest() {
  useEffect(() => {
    let played = 0, last = Date.now();
    const t = setInterval(() => {
      const now = Date.now(), gap = now - last, g = useGame.getState();
      last = now;
      if (gap > REST_FOR_MS || g.restUntil) { played = 0; return; }
      if (AppState.currentState !== 'active' && AppState.currentState) return;
      played += Math.min(gap, STEP * 2);
      if (played >= LATEST_MS || (played >= PLAY_MS && !g.full)) { played = 0; g.rest(now + REST_FOR_MS); }
    }, STEP);
    return () => clearInterval(t);
  }, []);
}
