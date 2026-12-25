#!/usr/bin/env bash
# Builds the driver test APK. Run ../build.sh first: the APK bundles its driver zip.
# Needs: aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 glslangValidator javac zip
set -euo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$HOME/turnip-work}
NDK=${ANDROID_NDK_HOME:-$WORK/android-ndk-r29}
CLANG=$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/aarch64-linux-android34-clang
MESA=$WORK/src
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
B=$WORK/bench-app
OUT=$HERE/../out
ZIP=${DRIVER_ZIP:-$(ls "$WORK"/out/turnip-a830-*.zip)}

rm -rf "$B"
mkdir -p "$B"/{shaders,classes,apk/lib/arm64-v8a,apk/assets} "$OUT"

for f in "$HERE"/shaders/*.{comp,vert,frag}; do
  n=$(basename "$f")
  glslangValidator -V --target-env vulkan1.1 --vn "spv_${n/./_}" -o "$B/shaders/$n.h" "$f" >/dev/null
done

LIBS=$B/apk/lib/arm64-v8a
$CLANG -O2 -Wall -Wextra -shared -fPIC -o "$LIBS/libbench.so" \
  -I"$HERE/jni" -I"$B/shaders" -I"$MESA/src/freedreno/vulkan" -idirafter "$MESA/include/android_stub" \
  "$HERE/jni/bench.c" "$HERE/jni/app.c" "$HERE/jni/capture.c" -ldl
$CLANG -O2 -shared -fPIC -Wl,-soname,libhardware.so -o "$LIBS/libhardware.so" "$HERE/jni/hardware_stub.c"

$CLANG -O2 -Wall -Wextra -shared -fPIC -idirafter "$MESA/include/android_stub" \
  -o "$LIBS/libturnip-shim.so" "$HERE/jni/shim.c" -ldl

javac --release 8 -nowarn -cp "$JAR" -d "$B/classes" "$HERE"/java/com/turnipbench/*.java
dalvik-exchange --dex --min-sdk-version=26 --output="$B/apk/classes.dex" "$B/classes"
cp "$ZIP" "$B/apk/assets/base.zip"
# Made by full.sh; without them the app still has the speed test. WITH picks the
# drivers to compare with: prev, clean, banners.
if [ -d "$WORK/full" ]; then
  for z in cts ${WITH:-prev}; do cp "$WORK/full/$z.zip" "$B/apk/assets/"; done
  cp "$WORK/full/libdeqp-vk.so" "$LIBS/"
fi

aapt package -f -M "$HERE/AndroidManifest.xml" -I "$JAR" -F "$B/unaligned.apk"
(cd "$B/apk" && zip -q -r "$B/unaligned.apk" classes.dex lib assets)
zipalign -f -p 4 "$B/unaligned.apk" "$B/aligned.apk"

KEY=$WORK/debug.keystore
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass android -keypass android \
  -alias debug -keyalg RSA -keysize 2048 -validity 10000 -dname CN=TurnipBench
apksigner sign --ks "$KEY" --ks-pass pass:android --out "$OUT/turnip-bench.apk" "$B/aligned.apk"
apksigner verify "$OUT/turnip-bench.apk"
cp "$ZIP" "$OUT/"
ls -l "$OUT"
