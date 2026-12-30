#!/usr/bin/env bash
# Builds public/panel.apk without Gradle: aapt2, javac, d8, zipalign and apksigner from the Android SDK.
# Needs JDK 17+ and the Android SDK (ANDROID_HOME, or the default Windows path).
# Signing key: PANEL_KEYSTORE (and PANEL_KEYSTORE_PASS) if set; otherwise a local key in android/build/ is created.
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}"
BT="$SDK/build-tools/$(ls "$SDK/build-tools" | sort -V | tail -1)"
JAR="$SDK/platforms/android-35/android.jar"
OUT=build
# On Windows d8 and apksigner are .bat files.
herr() { if [ -f "$BT/$1.bat" ]; then echo "$BT/$1.bat"; else echo "$BT/$1"; fi; }
D8="$(herr d8)"; SIGNER="$(herr apksigner)"
rm -rf "$OUT/obj" "$OUT/res" "$OUT/dex"; mkdir -p "$OUT/obj" "$OUT/res" "$OUT/dex" "$OUT/gen"

"$BT/aapt2" compile --dir res -o "$OUT/res/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -o "$OUT/sin-dex.apk" --java "$OUT/gen" "$OUT/res/res.zip"
javac -source 8 -target 8 -nowarn -classpath "$JAR" -d "$OUT/obj" $(find src "$OUT/gen" -name '*.java') 2>&1 | grep -v 'bootstrap\|obsolete\|warning' || true
"$D8" --release --min-api 24 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/obj" -name '*.class')
cp "$OUT/sin-dex.apk" "$OUT/con-dex.apk"
(cd "$OUT/dex" && jar uf ../con-dex.apk classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/con-dex.apk" "$OUT/alineada.apk"

KS="${PANEL_KEYSTORE:-$OUT/local.keystore}"; PASS="${PANEL_KEYSTORE_PASS:-panel-local}"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -storepass "$PASS" -keypass "$PASS" -alias panel -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Panel" >/dev/null
fi
"$SIGNER" sign --ks "$KS" --ks-pass "pass:$PASS" --ks-key-alias panel --out ../public/panel.apk "$OUT/alineada.apk"
"$SIGNER" verify ../public/panel.apk && echo "public/panel.apk ready"
