#!/usr/bin/env bash
# Bản web chơi thử, dùng đường dẫn tương đối nên đặt ở thư mục nào cũng chạy.
set -euo pipefail
cd "$(dirname "$0")/.."
EXPO_NO_TELEMETRY=1 npx expo export -p web --output-dir dist >/dev/null
js=$(ls dist/_expo/static/js/web/*.js)
rm -rf web-build && mkdir web-build
cp "$js" web-build/app.js
cat dist/_expo/static/css/*.css > web-build/app.css # kiểu dáng của thanh tab
for w in 700Bold 800ExtraBold; do cp dist/assets/node_modules/@expo-google-fonts/baloo-2/$w/*.ttf web-build/$w.ttf; done
sed -i -E 's#"/assets/[^"]*/(700Bold|800ExtraBold)/[^"]*\.ttf"#"./\1.ttf"#g; s#"/assets/\?[^"]*##g' web-build/app.js
cp tools/web-index.html web-build/index.html
ls -la web-build
