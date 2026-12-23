#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
OUT="${ROOT}/build/linux"
mkdir -p "${OUT}"

echo "[1/5] Compiling libadreno830_sched.so..."
gcc -std=c11 -O2 -fPIC -fvisibility=hidden -shared -Wall -Wextra \
  -I"${ROOT}/include" \
  "${ROOT}/src/adreno830_sched.c" \
  -Wl,-soname,libadreno830_sched.so \
  -o "${OUT}/libadreno830_sched.so"

echo "[2/5] Compiling libadreno830_nsp.so..."
gcc -std=c11 -O2 -fPIC -fvisibility=hidden -shared -Wall -Wextra \
  -I"${ROOT}/include" \
  "${ROOT}/src/adreno830_nsp.c" \
  -L"${OUT}" -ladreno830_sched -Wl,-rpath,'$ORIGIN' \
  -Wl,-soname,libadreno830_nsp.so \
  -o "${OUT}/libadreno830_nsp.so"

echo "[3/5] Compiling libadrenoforge_icd.so..."
gcc -std=c11 -O2 -fPIC -fvisibility=hidden -shared -Wall -Wextra \
  -I"${ROOT}/include" \
  "${ROOT}/src/vulkan_icd_shim.c" \
  -L"${OUT}" -ladreno830_nsp -ladreno830_sched -ldl -Wl,-rpath,'$ORIGIN' \
  -Wl,-soname,libadrenoforge_icd.so \
  -o "${OUT}/libadrenoforge_icd.so"

echo "[4/5] Compiling adrenoforge_cli & test_native..."
gcc -std=c11 -O2 -Wall -Wextra \
  -I"${ROOT}/include" \
  "${ROOT}/src/adrenoforge_cli.c" \
  -L"${OUT}" -ladrenoforge_icd -ladreno830_nsp -ladreno830_sched -ldl \
  -Wl,-rpath,"${OUT}" \
  -o "${OUT}/adrenoforge_cli"

gcc -std=c11 -O2 -Wall -Wextra \
  -I"${ROOT}/include" \
  "${ROOT}/tests/test_native.c" \
  -L"${OUT}" -ladreno830_sched -ladreno830_nsp -ladrenoforge_icd -ldl \
  -Wl,-rpath,"${OUT}" \
  -o "${OUT}/test_native"

echo "[5/5] Running native tests & CLI verification..."
"${OUT}/test_native"
"${OUT}/adrenoforge_cli" --plan --env
echo ""
echo "Exported Vulkan ICD symbols in libadrenoforge_icd.so:"
nm -D --defined-only "${OUT}/libadrenoforge_icd.so" | grep -E 'vk_icd|af_' || true
ls -lh "${OUT}"/*.so "${OUT}/adrenoforge_cli"
