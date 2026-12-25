#!/usr/bin/env bash
# Collects a CPU profile for PGO: builds the patched source for this desktop with
# instrumentation, runs the test app's workload on it (drm-shim stands in for
# the GPU), and writes $WORK/pgo.profdata. build.sh runs it by itself, after it
# has put the patched source in $WORK/src and fetched the NDK.
# Needs: libvulkan-dev (the Vulkan loader for the desktop run)
set -euo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$HOME/turnip-work}
SRC=$WORK/src B=$WORK/build-pgo DATA=$WORK/pgo
export PATH="$WORK/venv/bin:$PATH"

NDK=${ANDROID_NDK_HOME:-$WORK/android-ndk-r29}
TC=$NDK/toolchains/llvm/prebuilt/linux-x86_64
for t in meson ninja ld.lld; do
  command -v "$t" >/dev/null || [ -x "$TC/bin/$t" ] || { echo "ERROR: missing tool: $t"; exit 1; }
done
rm -rf "$B" "$DATA"
mkdir -p "$DATA"

# The NDK's clang builds for this desktop, so the profile comes from the same
# compiler as the phone build, with source-based counters (-fprofile-instr-*),
# which do not depend on the CPU the code is built for. (meson's b_pgo uses IR
# counters: with the system's clang the draw functions were rejected.)
"$TC/bin/clang" --target=x86_64-linux-gnu --sysroot=/ -c -fPIC -o "$DATA/glibc.o" "$HERE/pgo-glibc.c"
RT=$(find "$TC/lib/clang" -name libclang_rt.profile-x86_64-android.a | head -1)
# Only compile steps may carry -fprofile-instr-generate (at link time it makes
# clang look for a desktop profile runtime), so a wrapper adds it to those.
for c in clang clang++; do
  extra=""; [ $c = clang ] || extra=" -stdlib=libstdc++"
  cat > "$DATA/$c" <<WRAP
#!/bin/sh
for a in "\$@"; do
  [ "\$a" != -c ] || exec "$TC/bin/$c" --target=x86_64-linux-gnu --sysroot=/$extra -fprofile-instr-generate "\$@"
done
exec "$TC/bin/$c" --target=x86_64-linux-gnu --sysroot=/$extra "\$@"
WRAP
  chmod +x "$DATA/$c"
done
cat > "$DATA/native.ini" <<INI
[binaries]
c = '$DATA/clang'
cpp = '$DATA/clang++'
ar = '$TC/bin/llvm-ar'
c_ld = 'lld'
cpp_ld = 'lld'

[built-in options]
c_link_args = ['$DATA/glibc.o', '$RT', '-Wl,-u,__llvm_profile_runtime']
cpp_link_args = ['$DATA/glibc.o', '$RT', '-Wl,-u,__llvm_profile_runtime']
INI
PATH="$PATH:$TC/bin" meson setup "$B" "$SRC" --native-file "$DATA/native.ini" \
  -Dbuildtype=release -Db_ndebug=true -Dplatforms= -Dvulkan-drivers=freedreno -Dfreedreno-kmds=msm \
  -Dgallium-drivers= -Dtools=drm-shim -Degl=disabled -Dgbm=disabled -Dglx=disabled \
  -Dopengl=false -Dllvm=disabled -Dvideo-codecs= -Dbuild-tests=false >/dev/null
PATH="$PATH:$TC/bin" ninja -C "$B" src/freedreno/vulkan/libvulkan_freedreno.so \
  src/freedreno/drm-shim/libfreedreno_noop_drm_shim.so

mkdir -p "$DATA/shaders"
for f in "$HERE"/bench-app/shaders/*.{comp,vert,frag}; do
  n=$(basename "$f")
  glslangValidator -V --target-env vulkan1.1 --vn "spv_${n/./_}" -o "$DATA/shaders/$n.h" "$f" >/dev/null
done
cc -O2 -o "$DATA/train" -I"$SRC/include" -I"$HERE/bench-app/jni" -I"$DATA/shaders" \
  -I"$SRC/src/freedreno/vulkan" "$HERE"/bench-app/jni/{bench.c,capture.c,host_main.c} -ldl -lpthread
cat > "$DATA/icd.json" <<JSON
{"file_format_version":"1.0.0","ICD":{"library_path":"$B/src/freedreno/vulkan/libvulkan_freedreno.so","api_version":"1.4.0"}}
JSON
FD_CHIP_ID=0x44050001 VK_ICD_FILENAMES=$DATA/icd.json MESA_SHADER_CACHE_DISABLE=true \
  LLVM_PROFILE_FILE="$DATA/%p.profraw" \
  LD_PRELOAD="$B/src/freedreno/drm-shim/libfreedreno_noop_drm_shim.so" "$DATA/train" > "$DATA/train.log"
"$TC/bin/llvm-profdata" merge -o "$WORK/pgo.profdata" "$DATA"/*.profraw
ls -l "$WORK/pgo.profdata"
