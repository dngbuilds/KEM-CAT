/** Phần nối với loa và mic. Bản iOS ở device.native.ts, bản web ở device.web.ts. */
export interface Playing { stop(): void; done: Promise<void> }
export function requestMic(): Promise<boolean>;
/** Đã được cấp quyền từ trước thì trả về true, không hiện bảng hỏi. */
export function hasMic(): Promise<boolean>;
export function startMic(onChunk: (x: Float32Array, rate: number) => void): Promise<void>;
export function stopMic(): void;
/** key: giữ lại để phát lại nhanh (hiệu ứng). Không có key: phát một lần rồi xóa (giọng bé). */
export function play(x: Float32Array | (() => Float32Array), rate: number, o?: { key?: string; loop?: boolean }): Promise<Playing>;
/** Phát một bản thu m4a (base64) dài chừng seconds giây. */
export function playClip(name: string, base64: string, seconds: number, loop?: boolean): Promise<Playing>;
/** Nạp sẵn bản thu để lúc cần thì phát ngay. */
export function loadClip(name: string, base64: string): void;
/** Đưa loa về chế độ phát bình thường (iOS), gọi trước khi đọc chữ. */
export function openSpeaker(): Promise<void>;
