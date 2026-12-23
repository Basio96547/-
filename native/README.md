# AdrenoForge 8E — Native C11 / `.so` Infrastructure (Verified SM8750 / Adreno 830)

This directory contains the native C11 shared-library infrastructure tuned for the verified **Snapdragon 8 Elite (SM8750)** hardware profile:
- **ABI / Safe ISA**: `arm64-v8a` only · **`ARMv8.7-A`** (`-march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto`) — **NO `SVE`/`SVE2`** (prevents `SIGILL` crashes on this device)
- **CPU (`walt` governor)**: `2× Oryon Phoenix L` (`1017–4473 MHz`, bits `6..7`) + `6× Oryon Phoenix M` (`384–3532 MHz`, bits `0..5`), default mask `0xFF`, 8 threads
- **GPU**: `Adreno (TM) 830` Gen 8 Sliced (`3 slices`, `12 MB GMEM` / `4 MB per slice`, `UBWC v5`, `LRZ`), stock reference `OpenGL ES 3.2 V@0800.64.8` / `EGL 1.5` (`16384` max texture, `125` extensions, `78` compressed formats, ASTC/Compute/Tessellation)
- **Memory & Storage**: `12 GB RAM` + `8.59 GB ZRAM (lzo-rle)` · `256 GB UFS` / `/data` on **`f2fs`** (`4 kB` blocks, `4 GB` ZRAM-safe shader cache default)
- **Display**: `1440×3120` (default game render `1080×2340` preserving `19.5:9`), LTPO `10/24/30/48/60/80/120 Hz`, `HDR10 / HLG / HDR10+`
- **Audio & Video Hints**: `48 kHz / 144 frames` low-latency audio (`unprocessed=0`) · HW decode `AV1/VP9/HEVC/AVC`, HW encode `HEVC/AVC`
- **NPU**: Hexagon HTP (`QNN` offload flags)

## Shared Libraries (`.so`)
1. `libadreno830_sched.so` — Full 8-core Oryon Phoenix L+M scheduler, `af_device_get_caps()`, `af_config_apply_device_tuning()`, `sched_setaffinity` wrapper, and automatic conflict sanitizer.
2. `libadreno830_nsp.so` — Binary PFS0 (`.nsp`) header parser and unified Turnip flag merger.
3. `libadrenoforge_icd.so` — Vulkan Loader ICD wrapper exporting `vk_icdNegotiateLoaderICDInterfaceVersion`, `vk_icdGetInstanceProcAddr`, and `vk_icdGetPhysicalDeviceProcAddr`. Reads `adrenoforge.conf`, exports verified subsystem env vars, and chains via `dladdr()`/`dlopen()` to `libvulkan_freedreno.so` or `vulkan.ad0830.so`.
4. `adrenoforge_cli` — Supports `--device`, `--plan`, `--env`, `--tune-script`, `--scan <nsp_dir>`, and `--config <file.conf>`.

> **Note:** `AF_VIDEO_HW_DECODE` and `AAUDIO_*` env vars provide compatibility hints to emulators/wrappers rather than replacing Android's vendor MediaCodec/AudioFlinger drivers.

## Local Build & Verification (Linux Host)
```bash
chmod +x native/build-so-linux.sh
./native/build-so-linux.sh
```

## Android ARM64 Cross-Compile (NDK r27c)
```bash
export ANDROID_NDK_HOME=/path/to/android-ndk-r27c
chmod +x native/build-so-android.sh
./native/build-so-android.sh
```
