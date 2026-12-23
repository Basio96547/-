#!/usr/bin/env bash
# Prepares what the full test adds to the APK, in $WORK/full:
#   prev.zip       our previous build (+fix2: the first four patches)
#   clean.zip      Mesa at the same commit without patches or PGO
#   banners.zip    the community A8xx driver it is compared with
#   libdeqp-vk.so  the official Vulkan tests (an executable; the name lets Android install it)
#   cts.zip        the picked cases and the data files of the tests
# Run ../build.sh first, then this, then ./build.sh. The tests take about an hour to compile.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$HOME/turnip-work}
FULL=$WORK/full
NDK=${ANDROID_NDK_HOME:-$WORK/android-ndk-r29}
CTS_TAG=vulkan-cts-1.4.7.2
BANNERS_TAG=v27.0.0-20261223-r2
BANNERS_SHA=89a0df3a882527048353cece1fde3afccb7a9105458bd28dfaed1e541545fdb0
mkdir -p "$FULL"

# The clean driver gets its own folder: build.sh starts by deleting its source tree.
CLEAN=$WORK/clean
mkdir -p "$CLEAN"
ln -sfn "$NDK" "$CLEAN/android-ndk-r29"
ln -sfn "$WORK/venv" "$CLEAN/venv"
ln -sfn "$WORK/mesa" "$CLEAN/mesa"
WORK=$CLEAN SERIES=/nonexistent PGO=none OUT=$CLEAN/out "$HERE/../build.sh" > "$FULL/clean.log" 2>&1
cp "$CLEAN"/out/turnip-a830-*.zip "$FULL/clean.zip"

head -4 "$HERE/../patches/series" > "$FULL/prev-series"
WORK=$CLEAN SERIES=$FULL/prev-series PGO=$WORK/pgo.profdata OUT=$CLEAN/out-prev "$HERE/../build.sh" > "$FULL/prev.log" 2>&1
cp "$CLEAN"/out-prev/turnip-a830-*.zip "$FULL/prev.zip"

curl -fsSL --retry 3 -o "$FULL/banners.zip" \
  "https://github.com/The412Banner/Banners-Turnip/releases/download/$BANNERS_TAG/Turnip-$BANNERS_TAG-A8xx.zip"
sha256sum -c <<<"$BANNERS_SHA  $FULL/banners.zip"

CTS=$WORK/cts
[ -d "$CTS/src" ] || {
  git clone -q --depth 1 -b "$CTS_TAG" https://github.com/KhronosGroup/VK-GL-CTS "$CTS/src"
  (cd "$CTS/src" && python3 external/fetch_sources.py)
  python3 "$HERE/trim-cts.py" "$CTS/src" # only the groups in pick-cases.py
}
cmake -S "$CTS/src" -B "$CTS/build" -G Ninja -DDEQP_TARGET=android -DDEQP_TARGET_TOOLCHAIN=ndk-modern \
  -DANDROID_NDK_PATH="$NDK" -DANDROID_ABI=arm64-v8a -DDE_ANDROID_API=34 -DDEQP_ANDROID_EXE=ON \
  -DSELECTED_BUILD_TARGETS=deqp-vk -DCMAKE_BUILD_TYPE=Release \
  -DCMAKE_C_FLAGS_RELEASE="-O1 -DNDEBUG -w" -DCMAKE_CXX_FLAGS_RELEASE="-O1 -DNDEBUG -w" \
  -DCMAKE_C_COMPILER_LAUNCHER=ccache -DCMAKE_CXX_COMPILER_LAUNCHER=ccache > "$FULL/cts.log"
ninja -C "$CTS/build" deqp-vk >> "$FULL/cts.log"
"$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip" -o "$FULL/libdeqp-vk.so" \
  "$CTS/build/external/vulkancts/modules/vulkan/deqp-vk"

rm -rf "$FULL/data" "$FULL/cts.zip"
mkdir -p "$FULL/data"
python3 "$HERE/pick-cases.py" "$CTS/src/external/vulkancts/mustpass/main/vk-default" > "$FULL/data/cases.txt"
python3 "$HERE/pick-cases.py" "$CTS/src/external/vulkancts/mustpass/main/vk-default" textures > "$FULL/data/textures.txt"
cp -r "$CTS/src/external/vulkancts/data/vulkan" "$FULL/data/vulkan"
rm -rf "$FULL/data/vulkan/video"
(cd "$FULL/data" && zip -q -r -X "$FULL/cts.zip" .)
ls -l "$FULL"
