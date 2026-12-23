#!/usr/bin/env bash
set -euo pipefail

# ===================================================================
# AdrenoForge 8E — Android ARM64 (.so) Cross-Compiler (API 31+)
# Builds:
#   - libadreno830_sched.so   (All 8-core Oryon V2 scheduler + sanitizer)
#   - libadreno830_nsp.so     (Binary PFS0 / .nsp parser + dir scanner)
#   - libadrenoforge_icd.so   (Vulkan ICD wrapper chaining to Turnip)
#   - adrenoforge_cli         (Native CLI diagnostic & NSP scanner tool)
# Target: Snapdragon 8 Elite (SM8750-AB / Adreno 830 / arm64-v8a)
# ===================================================================

ROOT="$(cd "$(dirname "$0")" && pwd)"
NDK_DIR="${ANDROID_NDK_HOME:-${PWD}/android-ndk-r27c}"
TOOLCHAIN="${NDK_DIR}/toolchains/llvm/prebuilt/linux-x86_64/bin"
CLANG="${TOOLCHAIN}/aarch64-linux-android31-clang"
STRIP="${TOOLCHAIN}/llvm-strip"
OUT="${ROOT}/build/android-arm64"
PKG="${ROOT}/build/AdrenoForge8E-arm64-so"

if [ ! -x "${CLANG}" ]; then
  echo "ERROR: Android NDK clang not found at ${CLANG}"
  echo "Set ANDROID_NDK_HOME or run via GitHub Actions (.github/workflows/build-native-so.yml)."
  exit 1
fi

mkdir -p "${OUT}" "${PKG}"

COMMON_FLAGS="-std=c11 -O3 -march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto -fPIC -fvisibility=hidden -Wall -Wextra"
LINK_FLAGS="-Wl,-z,max-page-size=16384 -Wl,--gc-sections -Wl,-rpath,\$ORIGIN"

echo "[1/5] Building libadreno830_sched.so (arm64-v8a)..."
"${CLANG}" ${COMMON_FLAGS} -shared -I"${ROOT}/include" \
  "${ROOT}/src/adreno830_sched.c" \
  ${LINK_FLAGS} -Wl,-soname,libadreno830_sched.so \
  -o "${OUT}/libadreno830_sched.so"

echo "[2/5] Building libadreno830_nsp.so (arm64-v8a)..."
"${CLANG}" ${COMMON_FLAGS} -shared -I"${ROOT}/include" \
  "${ROOT}/src/adreno830_nsp.c" \
  -L"${OUT}" -ladreno830_sched ${LINK_FLAGS} -Wl,-soname,libadreno830_nsp.so \
  -o "${OUT}/libadreno830_nsp.so"

echo "[3/5] Building libadrenoforge_icd.so (arm64-v8a)..."
"${CLANG}" ${COMMON_FLAGS} -shared -I"${ROOT}/include" \
  "${ROOT}/src/vulkan_icd_shim.c" \
  -L"${OUT}" -ladreno830_nsp -ladreno830_sched -ldl ${LINK_FLAGS} -Wl,-soname,libadrenoforge_icd.so \
  -o "${OUT}/libadrenoforge_icd.so"

echo "[4/5] Building adrenoforge_cli (arm64-v8a)..."
"${CLANG}" ${COMMON_FLAGS} -pie -I"${ROOT}/include" \
  "${ROOT}/src/adrenoforge_cli.c" \
  -L"${OUT}" -ladrenoforge_icd -ladreno830_nsp -ladreno830_sched -ldl ${LINK_FLAGS} \
  -o "${OUT}/adrenoforge_cli"

echo "[5/5] Stripping & packaging AdrenoTools ZIP..."
"${STRIP}" --strip-unneeded "${OUT}"/*.so "${OUT}/adrenoforge_cli"
cp "${OUT}"/*.so "${OUT}/adrenoforge_cli" "${ROOT}/adrenoforge.conf.example" "${PKG}/"

cat > "${PKG}/meta.json" <<'EOF'
{
  "schemaVersion": 1,
  "name": "AdrenoForge 8E Native ICD (SM8750 / Adreno 830)",
  "description": "Native ARM64 .so wrapper (ARMv8.7-A, NO SVE): live /proc+/sys RAM & thermal probing, automatic Eden/Winlator/Retro app detection, active vkCreateDevice & extension wrapping, 8-core Oryon Phoenix L 4473MHz + M 3532MHz (walt), Adreno 830 V@0800.64.8, ZRAM/f2fs safe cache, LTPO 120Hz HDR10+, 48kHz/144f audio, HW AV1/VP9/HEVC/AVC hints & PFS0 NSP scanner. Chains to adjacent libvulkan_freedreno.so via dladdr.",
  "author": "AdrenoForge Lab",
  "packageVersion": "5",
  "vendor": "Mesa / AdrenoForge",
  "driverVersion": "25.3.0-8elite-v87",
  "minApi": 31,
  "libraryName": "libadrenoforge_icd.so",
  "targetChipset": "SM8750 (ARMv8.7-A) / Adreno 830"
}
EOF

(cd "${PKG}" && zip -9 -r "${ROOT}/build/AdrenoForge8E-SM8750-ICD-Wrapper.zip" .)
echo "DONE: ${ROOT}/build/AdrenoForge8E-SM8750-ICD-Wrapper.zip"
ls -lh "${OUT}"
