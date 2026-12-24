import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DRAWERS, SETS, SKINS, WEAR } from './art/generated';
import type { Theme } from './art/themes';
import type { Voice } from './audio/dsp';

export type Slot = 'skin' | 'hair' | 'dress' | 'top' | 'skirt' | 'pants' | 'shoes' | 'hat' | 'glass' | 'paint' | 'neck' | 'hand' | 'back';
export type Outfit = Partial<Record<Slot, string>>;
export type Stat = 'food' | 'clean' | 'energy' | 'fun';
export type Room = 'home' | 'food' | 'bath' | 'sleep' | 'game' | 'wear';

const BARE: Outfit = { skin: 'hong', hat: 'flower' };
/** Đồ nào phải cởi ra khi mặc món mới. */
const REPLACES: Partial<Record<Slot, Slot[]>> = {
  dress: ['top', 'skirt', 'pants'], skirt: ['dress', 'pants'], pants: ['dress', 'skirt'], top: ['dress'],
};
const parse = (id: string) => id.split('_') as [Slot | 'set', string];

export function isWorn(o: Outfit, id: string) {
  const [k, v] = parse(id);
  if (k !== 'set') return o[k] === v;
  return Object.entries(SETS[v].items).every(([s, x]) => o[s as Slot] === x);
}
export function wear(o: Outfit, id: string): Outfit {
  const [k, v] = parse(id);
  const on = isWorn(o, id);
  if (k === 'set') return on ? { ...BARE, skin: o.skin } : { ...BARE, skin: o.skin, ...SETS[v].items };
  if (k === 'skin') return { ...o, skin: v };
  const n = { ...o };
  if (on) {
    delete n[k];
    if (k === 'hat') n.hat = BARE.hat;
    return n;
  }
  REPLACES[k]?.forEach((s) => delete n[s]);
  n[k] = v;
  return n;
}
export function randomOutfit(): Outfit {
  let o: Outfit = { ...BARE };
  const pick = (drawer: string, chance = 1) => {
    if (Math.random() > chance) return;
    const items = DRAWERS.find((d) => d.id === drawer)!.items;
    const id = items[Math.floor(Math.random() * items.length)].id;
    if (!isWorn(o, id)) o = wear(o, id);
  };
  pick('skin'); pick('hair', 0.9);
  if (Math.random() < 0.5) pick('dress');
  else { pick('top'); pick(Math.random() < 0.6 ? 'skirt' : 'pants'); }
  pick('shoes'); pick('hat'); pick('face', 0.4); pick('acc', 0.5); pick('bag', 0.35); pick('back', 0.5);
  return o;
}
/** Bỏ món không còn tồn tại, phòng khi dữ liệu cũ khác bản mới. */
export function cleanOutfit(o: unknown): Outfit {
  const r: Outfit = { ...BARE };
  for (const [s, v] of Object.entries((o ?? {}) as Record<string, string>))
    if (s === 'skin' ? SKINS[v] : WEAR[s]?.[v]) r[s as Slot] = v;
  return r;
}

const LOSS: Record<Stat, number> = { food: 1.2, clean: 0.7, energy: 0.8, fun: 1 }; // mỗi phút
const FLOOR = 25; // Kem không bao giờ đói lả hay ốm.
export function decay(s: Record<Stat, number>, minutes: number) {
  const r = { ...s };
  for (const k of Object.keys(LOSS) as Stat[]) if (r[k] > FLOOR) r[k] = Math.max(FLOOR, r[k] - LOSS[k] * Math.max(0, minutes));
  return r;
}

type State = {
  room: Room; outfit: Outfit; voice: Voice; stats: Record<Stat, number>; at: number; /** Số yêu cầu bé đã làm xong trong bếp, để tăng dần số đếm. */ learned: number; best: Record<string, number>;
  /** Đang ở màn chiếm trọn màn hình (mini game, đánh răng): ẩn thanh phòng và đồng hồ. */
  full: boolean; setFull(v: boolean): void;
  /** Trò đang mở trong phòng trò chơi. */ play: string | null; open(id: string | null): void;
  /** Quà ông già Noel đã nhận. */ gifts: string[]; gift(id: string): void; /** Bắt đầu bộ sưu tập mới. */ emptyGifts(): void;
  /** Kem đang ngủ để bé nghỉ mắt, tới lúc này thì dậy. */ restUntil: number | null; rest(until: number | null): void;
  go(r: Room): void; setVoice(v: Voice): void; use(id: string): void; dress(o: Outfit): void;
  /** Khung cảnh bé chọn; null là chưa chọn. */ theme: Theme | null; setTheme(t: Theme): void;
  add(k: Stat, n: number): void; tick(): void; score(game: string, n: number): boolean; learn(): void;
};
export const useGame = create<State>()(
  persist(
    (set, get) => ({
      room: 'home', outfit: BARE, voice: 'cat', stats: { food: 60, clean: 55, energy: 70, fun: 70 }, at: Date.now(), learned: 0, best: {},
      theme: null, setTheme: (theme) => set({ theme }),
      full: false, setFull: (full) => set({ full }),
      play: null, open: (id) => set((s) => ({ play: id, full: !!id, room: id ? 'game' : s.room })),
      gifts: [], emptyGifts: () => set({ gifts: [] }), gift: (id) => set((s) => (s.gifts.includes(id) ? {} : { gifts: [...s.gifts, id] })),
      restUntil: null, rest: (restUntil) => set(restUntil ? { restUntil, room: 'sleep', play: null, full: true } : { restUntil: null, full: false }),
      go: (room) => set({ room, full: false, play: null }),
      setVoice: (voice) => set({ voice }),
      use: (id) => set((s) => ({ outfit: wear(s.outfit, id) })),
      dress: (outfit) => set({ outfit }),
      add: (k, n) => set((s) => ({ stats: { ...s.stats, [k]: Math.max(FLOOR, Math.min(100, s.stats[k] + n)) } })),
      tick: () => set((s) => ({ stats: decay(s.stats, (Date.now() - s.at) / 60000), at: Date.now() })),
      learn: () => set((s) => ({ learned: s.learned + 1 })),
      score: (g, n) => {
        const better = n > (get().best[g] ?? 0);
        if (better) set((s) => ({ best: { ...s.best, [g]: n } }));
        return better;
      },
    }),
    {
      name: 'muop', version: 1,
      storage: createJSONStorage(() => ({
        getItem: (k) => AsyncStorage.getItem(k).catch(() => null),
        setItem: (k, v) => AsyncStorage.setItem(k, v).catch(() => {}),
        removeItem: (k) => AsyncStorage.removeItem(k).catch(() => {}),
      })),
      partialize: ({ outfit, voice, stats, at, best, learned, theme, gifts }) => ({ outfit, voice, stats, at, best, learned, theme, gifts }),
      merge: (saved, now) => {
        const s = (saved ?? {}) as Partial<State>;
        return { ...now, ...s, outfit: cleanOutfit(s.outfit), stats: { ...now.stats, ...s.stats } };
      },
    },
  ),
);
