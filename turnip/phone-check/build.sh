#!/usr/bin/env bash
# Builds the phone check APK: tests what an app can and cannot change for Android
# games without root, and our driver on phones other than the S25 Ultra.
# Run ../build.sh first: the APK bundles its driver zip.
# Needs: aapt zipalign apksigner android-sdk-platform-23 glslangValidator javac zip curl
set -euo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$HOME/turnip-work}
NDK=${ANDROID_NDK_HOME:-$WORK/android-ndk-r29}
CLANG=$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/aarch64-linux-android30-clang
MESA=$WORK/src
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
BENCH=$HERE/../bench-app
L=$WORK/phone-check-libs B=$WORK/phone-check OUT=$HERE/../out
ZIP=${DRIVER_ZIP:-$(ls "$WORK"/out/turnip-a830-*.zip)}

# Shizuku's client library (Maven Central) and D8 (Google Maven), checked against libs.sha1.
mkdir -p "$L"
fetch() { [ -f "$L/$2" ] || curl -fsSL --retry 5 --retry-delay 8 --retry-all-errors -o "$L/$2" "$1"; }
for a in api aidl shared provider; do
  fetch https://repo1.maven.org/maven2/dev/rikka/shizuku/$a/13.1.5/$a-13.1.5.aar $a.aar
done
fetch https://dl.google.com/android/maven2/com/android/tools/r8/8.13.25/r8-8.13.25.jar r8.jar
(cd "$L" && sha1sum -c --quiet "$HERE/libs.sha1")

rm -rf "$B"
mkdir -p "$B"/{shaders,classes,jars,apk/lib/arm64-v8a,apk/assets} "$OUT"
for f in "$BENCH"/shaders/*.{comp,vert,frag}; do
  n=$(basename "$f")
  glslangValidator -V --target-env vulkan1.1 --vn "spv_${n/./_}" -o "$B/shaders/$n.h" "$f" >/dev/null
done
LIBS=$B/apk/lib/arm64-v8a
$CLANG -O2 -Wall -Wextra -shared -fPIC -o "$LIBS/libcheck.so" \
  -I"$BENCH/jni" -I"$B/shaders" -I"$MESA/src/freedreno/vulkan" -idirafter "$MESA/include/android_stub" \
  "$HERE/jni/check.c" "$HERE/jni/app.c" "$BENCH/jni/capture.c" -ldl
$CLANG -O2 -shared -fPIC -Wl,-soname,libhardware.so -o "$LIBS/libhardware.so" "$BENCH/jni/hardware_stub.c"
cp "$ZIP" "$B/apk/assets/driver.zip"

for a in api aidl shared provider; do unzip -qp "$L/$a.aar" classes.jar > "$B/jars/$a.jar"; done
javac --release 8 -Xlint:-options -cp "$JAR:$B/jars/*" -d "$B/classes" "$HERE"/java/com/phonecheck/*.java
java -cp "$L/r8.jar" com.android.tools.r8.D8 --release --min-api 30 --lib "$JAR" --output "$B/apk" \
  "$B"/jars/*.jar $(find "$B/classes" -name '*.class')

aapt package -f -M "$HERE/AndroidManifest.xml" -S "$HERE/res" -I "$JAR" -F "$B/unaligned.apk"
(cd "$B/apk" && zip -q -r "$B/unaligned.apk" classes.dex lib assets)
zipalign -f -p 4 "$B/unaligned.apk" "$B/aligned.apk"
KEY=$WORK/debug.keystore
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass android -keypass android \
  -alias debug -keyalg RSA -keysize 2048 -validity 10000 -dname CN=TurnipBench
apksigner sign --ks "$KEY" --ks-pass pass:android --out "$OUT/phone-check.apk" "$B/aligned.apk"
apksigner verify "$OUT/phone-check.apk"
ls -l "$OUT/phone-check.apk"
