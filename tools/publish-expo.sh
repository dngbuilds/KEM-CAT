#!/usr/bin/env bash
# Đưa bản hiện tại lên EAS Update, kênh main. Cần biến EXPO_TOKEN (hoặc đã chạy "eas login").
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -n "${CI:-}" ] && [ -z "${EXPO_TOKEN:-}" ]; then
  echo "::warning::Chưa có khoá EXPO_TOKEN trong Settings > Secrets and variables > Actions, nên chưa đưa lên Expo."
  exit 0
fi
eas() { npx --yes eas-cli@28.5.0 "$@"; }
id() { node -p "require('./app.json').expo.extra?.eas?.projectId ?? ''"; }

# Lần đầu: tạo dự án trên Expo. Sau đó mã dự án nằm sẵn trong app.json.
[ -n "$(id)" ] || eas init --force --non-interactive
ID="$(id)" node -e '
  const fs = require("fs"), a = JSON.parse(fs.readFileSync("app.json", "utf8"));
  if (!process.env.ID) throw new Error("Không lấy được mã dự án Expo");
  a.expo.updates = { ...a.expo.updates, url: `https://u.expo.dev/${process.env.ID}` };
  fs.writeFileSync("app.json", JSON.stringify(a, null, 2) + "\n");'
eas update --channel main --environment production --platform ios --message "$(git log -1 --format=%s)" --non-interactive

LINK="exp://u.expo.dev/$(id)?channel-name=main"
echo "Mở bằng Expo Go: $LINK"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "Mở bằng Expo Go: \`$LINK\`" >> "$GITHUB_STEP_SUMMARY"; fi
