#!/usr/bin/env bash
# Builds برنامج شباب المسيح APK with only the Android SDK build-tools (aapt2 + d8 +
# zipalign + apksigner) and a JDK. No Gradle, no network.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEB="${WEB_ROOT:-$(cd "$HERE/.." && pwd)}"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
[ -n "$SDK" ] && [ -d "$SDK" ] || { echo "ERROR: ANDROID_HOME is not set"; exit 1; }
BT="$(ls -d "$SDK"/build-tools/*/ 2>/dev/null | sort -V | tail -1)"; BT="${BT%/}"
[ -x "$BT/aapt2" ] || { echo "ERROR: aapt2 not found in $BT"; exit 1; }
PLATFORM="$(ls -d "$SDK"/platforms/android-*/ 2>/dev/null | sort -V | tail -1)"; PLATFORM="${PLATFORM%/}"
JAR="$PLATFORM/android.jar"
[ -f "$JAR" ] || { echo "ERROR: android.jar not found"; exit 1; }

VERSION_CODE="${VERSION_CODE:-1110}"
VERSION_NAME="${VERSION_NAME:-1110}"
: "${KEYSTORE:?KEYSTORE required}"
: "${KS_PASS:?KS_PASS required}"
KEY_PASS="${KEY_PASS:-$KS_PASS}"
KS_ALIAS="${KS_ALIAS:-shabab}"

OUT="$HERE/build"
rm -rf "$OUT"; mkdir -p "$OUT/assets" "$OUT/gen" "$OUT/classes" "$OUT/dex" "$OUT/out"

echo "== assets from $WEB"
cp "$WEB/app.html" "$OUT/assets/"
# every root-level file the app can load (scripts, css, data bundles, icons)
find "$WEB" -maxdepth 1 -type f \( -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.html' \
  -o -name '*.webp' -o -name '*.png' -o -name '*.ico' -o -name '*.webmanifest' -o -name '*.txt' \) \
  -exec cp {} "$OUT/assets/" \;
for dir in data fonts img assets; do
  [ -d "$WEB/$dir" ] && cp -r "$WEB/$dir" "$OUT/assets/$dir"
done
# small audio packs only; the big a/audio hymn packs stream from the live site (see README)
[ -d "$WEB/a/audio/games" ] && { mkdir -p "$OUT/assets/a/audio"; cp -r "$WEB/a/audio/games" "$OUT/assets/a/audio/games"; }
[ -d "$WEB/a/audio/voice" ] && { mkdir -p "$OUT/assets/a/audio"; cp -r "$WEB/a/audio/voice" "$OUT/assets/a/audio/voice"; }
# APK-only extras (not part of the site)
[ -f "$HERE/extra/sm-offline-audio.js" ] && cp "$HERE/extra/sm-offline-audio.js" "$OUT/assets/sm-offline-audio.js"
find "$OUT/assets" -type f | wc -l
du -sh "$OUT/assets"

echo "== aapt2 compile"
"$BT/aapt2" compile --dir "$HERE/res" -o "$OUT/res.zip"

echo "== aapt2 link"
"$BT/aapt2" link -o "$OUT/base.apk" \
  -I "$JAR" \
  --manifest "$HERE/AndroidManifest.xml" \
  -A "$OUT/assets" \
  --java "$OUT/gen" \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay \
  "$OUT/res.zip"

echo "== javac"
find "$HERE/src" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
set +e
javac -source 8 -target 8 -nowarn -encoding UTF-8 -classpath "$JAR" -d "$OUT/classes" @"$OUT/sources.txt" > "$OUT/javac.log" 2>&1
RC=$?
set -e
grep -v -e 'bootstrap class path' -e 'source value 8' -e 'target value 8' -e 'deprecat' "$OUT/javac.log" || true
if [ "$RC" -ne 0 ]; then echo "ERROR: javac failed"; cat "$OUT/javac.log"; exit 1; fi

echo "== d8"
find "$OUT/classes" -name '*.class' > "$OUT/classes.txt"
"$BT/d8" --release --min-api 21 --lib "$JAR" --output "$OUT/dex" @"$OUT/classes.txt"

echo "== package"
cp "$OUT/base.apk" "$OUT/unsigned.apk"
( cd "$OUT/dex" && zip -q -X "$OUT/unsigned.apk" classes.dex )

echo "== zipalign"
"$BT/zipalign" -p -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "== sign"
APK="$OUT/out/shabab-$VERSION_NAME.apk"
"$BT/apksigner" sign \
  --ks "$KEYSTORE" --ks-pass "pass:$KS_PASS" --key-pass "pass:$KEY_PASS" \
  --ks-key-alias "$KS_ALIAS" --min-sdk-version 21 --out "$APK" "$OUT/aligned.apk"
"$BT/apksigner" verify --print-certs "$APK"

echo "== result"
ls -l "$APK"
md5sum "$APK"
echo "size_bytes=$(stat -c%s "$APK")"
