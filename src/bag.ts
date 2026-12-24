/** Túi bốc thăm: mỗi món chỉ ra một lần, hết túi mới xáo lại. Nhớ trong lúc mở game, mở lại game thì bắt đầu túi mới. */
export class Bag<T> {
  private rest: T[] = [];
  private last?: T;
  private all: readonly T[];
  constructor(all: readonly T[]) { this.all = all; }
  /** ok: món nào hợp lúc này. Còn món hợp thì chọn trong số đó, không thì lấy món bất kỳ còn lại. */
  draw(ok: (x: T) => boolean = () => true): T {
    if (!this.rest.length) this.rest = [...this.all];
    let from = this.rest.filter((x) => ok(x) && x !== this.last);
    if (!from.length) from = this.rest.filter((x) => x !== this.last);
    if (!from.length) from = this.rest;
    const got = from[Math.floor(Math.random() * from.length)];
    this.rest.splice(this.rest.indexOf(got), 1);
    return (this.last = got);
  }
}
