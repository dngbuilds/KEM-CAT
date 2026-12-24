/** Chạm vào đâu trên người Mướp thì ra bộ phận nào. Toạ độ theo khung vẽ 300 x 390 của mèo. */
export type Part = 'face' | 'top' | 'nose' | 'ear' | 'belly' | 'hand' | 'foot' | 'tail';
/** side: -1 là bên trái màn hình, 1 là bên phải. */
export type Spot = { part: Part; side: -1 | 1 };
/** Một cú chạm gửi cho mèo. Đổi id thì mèo diễn lại từ đầu. */
export type Hit = { id: number; kind: Part | 'ko'; side: -1 | 1 };

const inside = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

export function spotAt(x: number, y: number): Spot | null {
  const side = x < 150 ? -1 : 1, off = Math.abs(x - 150);
  const head = inside(x, y, 150, 128, 116, 90);
  if (off < 24 && y > 140 && y < 172) return { part: 'nose', side };
  if (y > 4 && y < 78 && off > 42 && off < 114 && (!head || y < 56)) return { part: 'ear', side };
  if (head) return { part: y < 88 ? 'top' : 'face', side };
  if (y > 340 && y < 392 && off < 84) return { part: 'foot', side };
  if (y > 222 && y < 316 && off > 46 && off < 92) return { part: 'hand', side };
  if (x > 222 && x < 300 && y > 236 && y < 350) return { part: 'tail', side };
  if (y > 200 && y <= 340 && off < 80) return { part: 'belly', side };
  return null;
}

/** Bao nhiêu cái liền nhau vào mặt thì Mướp choáng, ngã lăn ra. */
export const KO_AT = 5;
const GAP = 1300;
export class Combo {
  private n = 0;
  private last = 0;
  /** Trả về true khi đủ số cú. */
  add(now: number): boolean {
    this.n = now - this.last > GAP ? 1 : this.n + 1;
    this.last = now;
    if (this.n < KO_AT) return false;
    this.n = 0;
    return true;
  }
}
