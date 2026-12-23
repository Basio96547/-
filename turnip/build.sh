#!/usr/bin/env bash
# Rebuilds the Turnip driver for Adreno 830 (KGSL) from the pinned Mesa commit.
# Usage: ./build.sh            (Linux x86_64 / WSL2, inside the Linux filesystem)
#        MCPU=oryon-1 OUT=dir ./build.sh            (CPU-side variant; Mesa rejects LTO)
#        PGO=none ./build.sh                        (without profile guidance)
# By default the build is profile guided: pgo.sh collects the profile from the
# same source on this machine first (PGO=file.profdata uses an existing one).
# Needs: git curl unzip zip ninja flex bison glslangValidator patchelf python3-venv libvulkan-dev
#        (ccache optional). The NDK and Python packages are fetched into $WORK.
set -euo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$HOME/turnip-work}
MESA_URL=https://gitlab.freedesktop.org/mesa/mesa.git
MESA_COMMIT=$(grep -v '^#' "$HERE/mesa-commit" | head -1 || true)
NDK_VER=r29
NDK_URL=https://dl.google.com/android/repository/android-ndk-$NDK_VER-linux.zip
API=34

[[ "$MESA_COMMIT" =~ ^[0-9a-f]{40}$ ]] || { echo "ERROR: put a full 40-character commit in $HERE/mesa-commit"; exit 1; }
for t in git curl unzip zip ninja flex bison glslangValidator patchelf python3; do
  command -v "$t" >/dev/null || { echo "ERROR: missing tool: $t"; exit 1; }
done
mkdir -p "$WORK"

NDK=${ANDROID_NDK_HOME:-$WORK/android-ndk-$NDK_VER}
if [ ! -d "$NDK" ]; then
  curl -fL --retry 3 -o "$WORK/ndk.zip" "$NDK_URL"
  unzip -q "$WORK/ndk.zip" -d "$WORK"
  rm "$WORK/ndk.zip"
fi
TC=$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin
[ -x "$TC/aarch64-linux-android$API-clang" ] || { echo "ERROR: NDK clang not found in $TC"; exit 1; }

[ -x "$WORK/venv/bin/meson" ] || {
  python3 -m venv "$WORK/venv"
  "$WORK/venv/bin/pip" install -q meson mako pyyaml packaging
}
export PATH="$WORK/venv/bin:$PATH"

MESA=$WORK/mesa
[ -d "$MESA/.git" ] || { git init -q "$MESA"; git -C "$MESA" remote add origin "$MESA_URL"; }
git -C "$MESA" cat-file -e "$MESA_COMMIT^{commit}" 2>/dev/null ||
  git -C "$MESA" fetch -q --depth 1 origin "$MESA_COMMIT"

# SERIES=patches/series-exp builds the experimental driver into its own folder.
SERIES=${SERIES:-$HERE/patches/series}
OUT=${OUT:-$WORK/out}
SRC=$WORK/src BUILD=$WORK/build
rm -rf "$SRC" "$BUILD" "$OUT"
git -C "$MESA" worktree prune
git -C "$MESA" worktree add -q --detach "$SRC" "$MESA_COMMIT"

# Patches are applied in the order listed in patches/series (empty = clean base).
LABEL=""
if [ -f "$SERIES" ]; then
  LABEL=+fix2
  while read -r p; do
    case "$p" in ''|'#'*) continue ;; esac
    git -C "$SRC" -c user.name=build -c user.email=build@localhost am -q "$HERE/patches/$p"
  done < "$SERIES"
fi

if [ "${PGO:-auto}" = auto ]; then
  WORK="$WORK" ANDROID_NDK_HOME="$NDK" "$HERE/pgo.sh"
  PGO=$WORK/pgo.profdata
elif [ "$PGO" = none ]; then
  PGO=""
fi

ARGS=""
[ -z "${MCPU:-}" ] || ARGS="'-mcpu=$MCPU'"
[ -z "${PGO:-}" ] || ARGS="$ARGS${ARGS:+, }'-fprofile-instr-use=$PGO'"

CCACHE=""
command -v ccache >/dev/null && CCACHE="'ccache', "
cat > "$WORK/cross.txt" <<CROSS
[binaries]
ar = '$TC/llvm-ar'
c = [$CCACHE'$TC/aarch64-linux-android$API-clang']
cpp = [$CCACHE'$TC/aarch64-linux-android$API-clang++']
c_ld = 'lld'
cpp_ld = 'lld'
strip = '$TC/llvm-strip'
pkg-config = ['/usr/bin/env', 'false']

[built-in options]
cpp_link_args = ['-static-libstdc++']
${ARGS:+c_args = [$ARGS]}
${ARGS:+cpp_args = [$ARGS]}

[host_machine]
system = 'android'
cpu_family = 'aarch64'
cpu = 'armv8'
endian = 'little'
CROSS

meson setup "$BUILD" "$SRC" --cross-file "$WORK/cross.txt" \
  -Dbuildtype=release -Db_ndebug=true -Dstrip=true \
  -Dplatforms=android -Dplatform-sdk-version=$API -Dandroid-stub=true \
  -Dandroid-strict=false -Dandroid-libbacktrace=disabled \
  -Dgallium-drivers= -Dvulkan-drivers=freedreno -Dfreedreno-kmds=kgsl \
  -Degl=disabled -Dgbm=disabled -Dglx=disabled -Dopengl=false \
  -Dllvm=disabled -Dvideo-codecs= -Dzstd=disabled -Dspirv-tools=disabled \
  -Dexpat=disabled -Dbuild-tests=false
ninja -C "$BUILD" src/freedreno/vulkan/libvulkan_freedreno.so

mkdir -p "$OUT"
LIB=$OUT/vulkan.adreno.so
cp "$BUILD/src/freedreno/vulkan/libvulkan_freedreno.so" "$LIB"
"$TC/llvm-strip" --strip-unneeded "$LIB"
patchelf --set-soname vulkan.adreno.so "$LIB"

# Acceptance checks for the library itself.
# grep reads a variable, not a pipe: with pipefail, grep -q closing the pipe
# early can make a passing check fail.
grep -q AArch64 <<<"$("$TC/llvm-readelf" -h "$LIB")" || { echo "FAIL: not ARM64"; exit 1; }
grep -qw HMI <<<"$("$TC/llvm-nm" -D --defined-only "$LIB")" || { echo "FAIL: HMI not exported"; exit 1; }
if grep -q 'libc++_shared' <<<"$("$TC/llvm-readelf" -d "$LIB")"; then
  echo "FAIL: depends on libc++_shared.so"; exit 1
fi
echo "PASS: ARM64, exports HMI, no libc++_shared dependency"

SHORT=${MESA_COMMIT:0:7}
VERSION=$(cat "$SRC/VERSION")
cat > "$OUT/meta.json" <<META
{
  "schemaVersion": 1,
  "name": "Turnip A830 $SHORT$LABEL",
  "description": "Mesa $VERSION $SHORT for Adreno 830 (KGSL)",
  "author": "local build",
  "packageVersion": "1",
  "vendor": "Mesa",
  "driverVersion": "$VERSION",
  "minApi": $API,
  "libraryName": "vulkan.adreno.so"
}
META
ZIP=$OUT/turnip-a830-$SHORT$LABEL.zip
(cd "$OUT" && zip -q -X "$ZIP" meta.json vulkan.adreno.so)
sha256sum "$LIB" "$ZIP"
