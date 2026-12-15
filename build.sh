#!/usr/bin/env bash
# Ghép mã nguồn trong src/ thành 1 file HTML.
#   ./build.sh web  -> web/index.html (bản chạy trên link Claude)
#   ./build.sh ios  -> www/index.html (bản iOS: tiếng Việt, ẩn AI Coach và Thư viện)
set -e
cd "$(dirname "$0")/src"
MODE=${1:-web}
FILES="engine eqtable data lessons quiz app1 app2 app3 app10 app15 app17 app16 app18 i18n_data i18n app4"
if [ "$MODE" = ios ]; then FILES="ios_pre $FILES ios_post"; OUT=../www/index.html; else OUT=../web/index.html; mkdir -p ../web; fi
{
  if [ "$MODE" = ios ]; then sed 's#<meta name="viewport"[^>]*>#<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">#' head.html; else cat head.html; fi
  cat body.html
  for f in $FILES; do echo "<script>"; sed '/^if (typeof module/d' "$f.js"; echo "</script>"; done
  echo "</body></html>"
} > "$OUT"
echo "Đã tạo $OUT"
