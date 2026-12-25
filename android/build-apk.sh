#!/usr/bin/env bash
set -euo pipefail
# ===================================================================
# AdrenoForge 8E — Local Android APK Builder (ARM64 / API 31-35)
# Requirements: JDK 17, Android SDK, Gradle (or open in Android Studio)
# ===================================================================

echo "[1/3] Checking Gradle / JDK..."
java -version
if [ ! -f "./gradlew" ]; then
  if command -v gradle >/dev/null 2>&1; then
    gradle wrapper --gradle-version 8.10.2
  else
    echo "NOTE: Open this folder directly in Android Studio and press Build > Build APK(s)."
    exit 1
  fi
fi

# The app runs the C11 CLI and libraries; build them first (needs the Android NDK).
NATIVE=""
for d in ./native ../native; do [ -f "$d/build-so-android.sh" ] && NATIVE="$d" && break; done
if [ -z "${ANDROID_NDK_HOME:-}" ] || [ -z "$NATIVE" ]; then
  echo "ERROR: set ANDROID_NDK_HOME (NDK r27c) so the native libraries can be built."
  exit 1
fi
bash "$NATIVE/build-so-android.sh"
mkdir -p app/src/main/jniLibs/arm64-v8a
cp "$NATIVE"/build/android-arm64/*.so app/src/main/jniLibs/arm64-v8a/
cp "$NATIVE"/build/android-arm64/adrenoforge_cli app/src/main/jniLibs/arm64-v8a/libadrenoforge_cli.so

echo "[2/3] Building ARM64 Debug APK..."
chmod +x ./gradlew
./gradlew assembleDebug --no-daemon

echo "[3/3] Done! APK generated at:"
ls -lh app/build/outputs/apk/debug/*.apk
