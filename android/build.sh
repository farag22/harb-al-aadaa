#!/usr/bin/env bash
# بناء APK بدون Gradle: aapt2 + javac + d8 + zipalign + apksigner
# مطلوب: JDK 17، Android SDK (build-tools 34.0.0 + platforms/android-34)
set -e
BT="${ANDROID_HOME:?}/build-tools/34.0.0"
AJ="$ANDROID_HOME/platforms/android-34/android.jar"
OUT="${1:-/tmp/apk-out}"
rm -rf "$OUT" && mkdir -p "$OUT/gen" "$OUT/classes"
cd "$(dirname "$0")/app"
"$BT/aapt2" compile --dir res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$AJ" --manifest AndroidManifest.xml \
  --java "$OUT/gen" --min-sdk-version 23 --target-sdk-version 34 \
  --version-code 1 --version-name 1.0 "$OUT/res.zip"
javac -source 8 -target 8 -bootclasspath "$AJ" -classpath "$AJ" -d "$OUT/classes" \
  "$OUT/gen/com/farag/harbalaadaa/R.java" src/com/farag/harbalaadaa/MainActivity.java
"$BT/d8" --lib "$AJ" --min-api 23 --output "$OUT" $(find "$OUT/classes" -name '*.class')
cp "$OUT/base.apk" "$OUT/withdex.apk"
(cd "$OUT" && zip -q withdex.apk classes.dex)
"$BT/zipalign" -f 4 "$OUT/withdex.apk" "$OUT/aligned.apk"
"$BT/apksigner" sign --ks "${KS:-$HOME/harb.jks}" --ks-pass pass:"${KSPASS:?}" \
  --key-pass pass:"${KSPASS}" --out "$OUT/harb-al-aadaa.apk" "$OUT/aligned.apk"
echo "APK: $OUT/harb-al-aadaa.apk"
