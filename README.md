# Mèo Kem

Game mèo nhại giọng cho bé, chạy trên iPhone và iPad. Không quảng cáo, không tài khoản, không gửi dữ liệu đi đâu.

## Chạy trên iPhone hoặc iPad

```bash
npm install
npx expo start
```

Cài **Expo Go** từ App Store rồi quét mã QR (điện thoại và máy tính cùng mạng Wi-Fi). Toàn bộ thư viện đều có sẵn trong Expo Go nên chưa cần tài khoản Apple Developer.

## Mở mà không cần máy tính

Mỗi lần nhánh `main` đổi, GitHub Actions chạy `tools/publish-expo.sh` để đưa bản mới lên Expo. Trên iPhone hoặc iPad, mở Expo Go, đăng nhập đúng tài khoản Expo sở hữu dự án rồi chọn Mèo Kem. GitHub cần khoá `EXPO_TOKEN` trong Settings > Secrets and variables > Actions.

## Các lệnh khác

| Lệnh | Việc |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm test` | Kiểm tra phần nhận giọng nói và đổi giọng |
| `npm run art` | Vẽ lại `src/art/generated.ts` từ `tools/design` |
| `tools/build-web.sh` | Tạo bản web chơi thử trong `web-build/` |

## Cấu trúc

- `src/audio/dsp.ts`: nhận ra lúc bé bắt đầu và ngừng nói, đổi cao độ. TypeScript thuần, có test.
- `src/audio/voice.ts`: vòng lặp nghe, đổi giọng, phát lại, nghe tiếp.
- `src/app`: các màn theo Expo Router. `(home)` là phòng khách và tủ đồ, `play/[id]` là từng trò chơi.
- `src/ui/Bar.tsx`, `src/ui/Room.tsx`: thanh dưới (iPhone dùng thanh kính của hệ thống, iPad dùng thanh hình của game) và khung một phòng.
- `src/app/_layout.tsx`: bật mic ngay khi mở game, Mèo Kem nghe và nhại ở mọi phòng; rời app thì tắt.
- `src/audio/device.native.ts`, `device.web.ts`: mic và loa. Trên iOS, giọng đã đổi được ghi tạm vào bộ nhớ đệm để phát, rồi xóa ngay.
- `src/audio/synth.ts`: mọi hiệu ứng và nhạc, tự tạo bằng code.
- `src/ui/Cat.tsx`: mèo ghép từ nhiều lớp SVG, tay, đầu, đuôi, miệng cử động bằng Reanimated.
- `src/learn.ts`: bài học (đếm, màu, các bộ từ), độ khó tăng dần trong mỗi lần chơi.
- `src/art/themes.ts`: nền, hình trang trí, bảng màu và dây treo của từng khung cảnh. `src/ui/Scenery.tsx`: tuyết rơi, đồ vật cử động, bảng chọn cảnh.
- `src/touch.ts`: chạm vào toạ độ nào thì ra bộ phận nào, và chuỗi chạm làm Mèo Kem choáng. Diễn xuất ở `Cat.tsx`, tiếng và nét mặt ở `Home.tsx`.
- `src/lines.ts`: mọi câu Mèo Kem nói. Sửa câu xong thì chạy lại `tools/voice/make-clips.py` để thu giọng vào `src/audio/clips.ts`.
- `src/audio/say.ts`: phát các câu đã thu; câu nào chưa thu thì dùng giọng có sẵn trên máy.
- `src/audio/sounds.ts`: hiệu ứng tính sẵn từ `synth.ts` bằng `tools/voice/make-sfx.mjs`.
- `src/bag.ts`: xáo bài, ra hết mới lặp lại, mở lại game thì xáo từ đầu.
- `src/prizeNames.ts`, `src/art/prizes.ts`: 100 món quà Noel. Màn mở quà ở `src/games/Santa.tsx`, pháo hoa ở `src/ui/Fireworks.tsx`.
- `tools/design/summer.py`: đồ mùa hè và túi xách.
- `src/store.ts`: trang phục, chỉ số, điểm cao; lưu trên máy.
- `src/rooms`, `src/games`: từng phòng và từng trò chơi.

## Giọng đọc

Các câu được tạo bằng mô hình [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) của Supertone (giấy phép OpenRAIL-M), chạy qua [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). Mô hình không nằm trong app, app chỉ chứa các bản thu.
