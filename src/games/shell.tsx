import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { C } from '../art/draw';
import { hush, say } from '../audio/say';
import { sfx } from '../audio/sfx';
import { REST_MS, voice } from '../audio/voice';
import { useGame } from '../store';
import { Cat } from '../ui/Cat';
import { useMouth, useSparks } from '../ui/hooks';
import { Btn, Icon, Sparks, T } from '../ui/kit';
import { At, useStage } from '../ui/stage';

/** Chạy mỗi khung hình, dt tính bằng giây. */
export function useLoop(on: boolean, f: (dt: number) => void) {
  const ref = useRef(f);
  ref.current = f;
  useEffect(() => {
    if (!on) return;
    let id = 0, last = 0;
    const step = (t: number) => { const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; ref.current(dt); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [on]);
}
/** Kem nói trong trò chơi: miệng mấp máy, nói xong mới làm việc kế tiếp. Câu mới, hoặc rời trò, thì bỏ việc của câu cũ. */
export function useTeller() {
  const [mouth, chew] = useMouth(), turn = useRef(0);
  useEffect(() => { voice.restMs = 1200; return () => { turn.current++; voice.restMs = REST_MS; hush(); }; }, []);
  const tell = useCallback((text: string, then?: () => void) => {
    const mine = ++turn.current;
    chew(Math.max(1, Math.ceil(text.length / 5)), 150);
    void say(text).then(() => { if (mine === turn.current) then?.(); });
  }, [chew]);
  return { tell, mouth, chew };
}
/** Đếm ngược từng giây. */
export function useCountdown(sec: number, on: boolean, end: () => void) {
  const [left, setLeft] = useState(sec);
  const ref = useRef(end);
  ref.current = end;
  useEffect(() => {
    if (!on) return;
    setLeft(sec);
    const t0 = Date.now();
    const t = setInterval(() => { const n = Math.max(0, sec - Math.floor((Date.now() - t0) / 1000)); setLeft(n); if (!n) { clearInterval(t); ref.current(); } }, 200);
    return () => clearInterval(t);
  }, [on, sec]);
  return left;
}
export function GameBar({ onExit, score, time, children }: { onExit: () => void; score?: number; time?: number; children?: ReactNode }) {
  const { W, wide, top, s } = useStage();
  return (
    <At x={18} y={wide ? 24 : top} w={W - 36} z={20} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Btn label="Về trang trò chơi" w={56} onPress={onExit}><Icon name="back" size={28} /></Btn>
      {score !== undefined && <T size={48} heavy>{score}</T>}
      {children}
      {time !== undefined ? (
        <View accessibilityLabel={`Còn ${time} giây`} style={{ width: 56 * s, height: 56 * s, borderRadius: 28 * s, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center' }}><T size={22} heavy>{time}</T></View>
      ) : <View style={{ width: 56 * s }} />}
    </At>
  );
}
export function Finish({ score, game, onAgain, onExit }: { score?: number; game: string; onAgain: () => void; onExit: () => void }) {
  const { cx, H, s } = useStage();
  const outfit = useGame((g) => g.outfit), add = useGame((g) => g.add), save = useGame((g) => g.score);
  const [record, setRecord] = useState(false);
  const [sparks, fire] = useSparks();
  useEffect(() => {
    void sfx('win'); add('fun', 20); add('energy', -4);
    if (score !== undefined) setRecord(save(game, score));
    fire(cx, H / 2 - 120, 'star', 14, 320);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(252,221,231,0.94)', zIndex: 30 }]}>
      <Cat x={cx - 130} y={H / 2 - 270} w={260} outfit={outfit} eyes="happy" mouth="open" pose="up" />
      <At x={cx - 150} y={H / 2 + 84} w={300} style={{ alignItems: 'center' }}>
        {score !== undefined && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 * s }}><Icon name="star" size={50} /><T size={56} heavy>{score}</T>{record && <Icon name="star" size={50} />}</View>}
        <View style={{ flexDirection: 'row', gap: 20 * s, marginTop: 10 * s }}>
          <Btn label="Về trang trò chơi" w={84} onPress={onExit}><Icon name="home" size={48} /></Btn>
          <Btn label="Chơi lại" w={84} bg={C.yellow} onPress={onAgain}><Icon name="game" size={52} /></Btn>
        </View>
      </At>
      <Sparks items={sparks} />
    </View>
  );
}
