/**
 * Lấy hình 400 món quà trong src/morePrizes.ts từ bộ Fluent Emoji của Microsoft (MIT), ghi ra src/art/morePrizes.ts.
 *   npm pack @iconify-json/fluent-emoji-flat@1.2.6   rồi giải nén
 *   node tools/design/more-prizes.mjs THƯ_MỤC/package/icons.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { MORE } from '../../src/morePrizes.ts';

const { icons } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const long = (body) => body.replace(/"#([0-9a-f])([0-9a-f])([0-9a-f])"/gi, '"#$1$1$2$2$3$3"').replace(/\s+/g, ' ');
/** Hình không phải quà, dùng cho bài lễ phép. */
const EXTRA = ['old-man', 'old-woman', 'pleading-face'];
const rows = [...MORE.map((m) => m.id), ...EXTRA].map((id) => { if (!icons[id]) throw new Error(`Không có hình ${id}`); return `  "${id}": '${long(icons[id].body).replace(/'/g, "\\'")}',`; });
writeFileSync(new URL('../../src/art/morePrizes.ts', import.meta.url), `/** Tạo bởi tools/design/more-prizes.mjs, đừng sửa tay. Hình: Fluent Emoji, Copyright (c) Microsoft Corporation, giấy phép MIT. Khung 32 x 32. */\nexport const MORE_ART: Record<string, string> = {\n${rows.join('\n')}\n};\n`);
console.log(rows.length, 'hình');
