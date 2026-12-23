import { getHeteroConfig, getTurnipConfig } from '../data/presets';
import type { ExportedFile, GpuDriverProfile } from '../types/driver';
import {
  generateAdrenoToolsManifest,
  generateKgslTuningScript,
  generateTurnipEnvScript,
} from './driverExport';
import { generateNspGamesMapJson } from './nspParser';
import type { NspLibraryItem } from './nspParser';

export const APK_PACKAGE_ID = 'com.adrenoforge.elite';

export function generateGithubApkWorkflow(): string {
  return `name: Build AdrenoForge 8E APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3
        with:
          packages: 'platform-tools build-tools;35.0.0 platforms;android-35 build-tools;34.0.0 platforms;android-34'

      - name: Setup Android NDK r27c
        uses: nttld/setup-ndk@v1
        id: ndk
        with:
          ndk-version: r27c
          add-to-path: false

      - name: Build native libraries and CLI
        env:
          ANDROID_NDK_HOME: \${{ steps.ndk.outputs.ndk-path }}
        run: |
          bash native/build-so-android.sh
          mkdir -p app/src/main/jniLibs/arm64-v8a
          cp native/build/android-arm64/*.so app/src/main/jniLibs/arm64-v8a/
          cp native/build/android-arm64/adrenoforge_cli app/src/main/jniLibs/arm64-v8a/libadrenoforge_cli.so

      - name: Generate Gradle Wrapper & Build Debug APK
        run: |
          gradle wrapper --gradle-version 8.10.2
          chmod +x gradlew
          ./gradlew assembleDebug --no-daemon

      - name: Upload AdrenoForge 8E APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: AdrenoForge8E-arm64-debug-apk
          path: app/build/outputs/apk/debug/*.apk
`;
}

export function generateApkReadmeAr(profile: GpuDriverProfile): string {
  const h = getHeteroConfig(profile);
  return `مشروع تطبيق Android (APK) — AdrenoForge 8E
================================================
الحزمة: ${APK_PACKAGE_ID}
المعالج المستهدف: Snapdragon 8 Elite (ARM64 / API 31-35)
توزيع الأنوية النشط: قناع ${h.physicsAffinityMask} (${h.physicsThreads} خيوط — جميع الأنوية الثمانية عند 0xFF)

ملاحظة هامة وصادقة:
هذه المنصة (بيئة ويب) لا تستطيع إنتاج ملف .apk ثنائي موقّع مباشرةً داخل المتصفح.
بدلاً من ذلك، يضم هذا الأرشيف مشروع Android Kotlin / Gradle كامل وجاهز لإنتاج ملف APK حقيقي بـ 3 طرق سهلة:

الطريقة 1 (الأسهل — بدون تثبيت Android Studio):
1. أنشئ مستودعاً جديداً على GitHub وارفع محتويات هذا الأرشيف إليه.
2. افتح تبويب Actions في المستودع وشغّل "Build AdrenoForge 8E APK".
3. خلال دقيقتين تقريباً سيظهر لك ملف AdrenoForge8E-arm64-debug-apk جاهزاً للتحميل والتثبيت على هاتفك.

الطريقة 2 (Android Studio على الكمبيوتر):
1. فك ضغط الأرشيف وافتح المجلد في Android Studio.
2. اضغط Build -> Build Bundle(s) / APK(s) -> Build APK(s).

الطريقة 3 (سطر الأوامر على Linux / WSL / macOS):
  export ANDROID_NDK_HOME=/path/to/android-ndk-r27c   (مطلوب لبناء المكتبات الأصلية)
  chmod +x build-apk.sh && ./build-apk.sh

ملفات التعريف المرفقة داخل app/src/main/assets/driver/:
- meta.json
- turnip-8elite.env.sh
- kgsl-adreno830-tune.sh
- nsp-games-map.json (إن أُضيفت ألعاب NSP)
`;
}

/**
 * @param sources real project files (path -> content), see projectSources.ts.
 * Driver settings files and the workflow are generated for the chosen profile.
 */
export function generateApkProjectFiles(
  profile: GpuDriverProfile,
  nspGames: NspLibraryItem[] = [],
  sources: Record<string, string> = {}
): ExportedFile[] {
  const files: ExportedFile[] = [
    {
      filename: '.github/workflows/build-apk.yml',
      language: 'text',
      label: 'build-apk.yml',
      description: 'بناء المكتبات الأصلية ثم APK عبر GitHub Actions.',
      content: generateGithubApkWorkflow(),
    },
    {
      filename: 'app/src/main/assets/driver/meta.json',
      language: 'json',
      label: 'assets/meta.json',
      description: 'بيانات التعريف النشط المضمّنة داخل التطبيق.',
      content: generateAdrenoToolsManifest(profile),
    },
    {
      filename: 'app/src/main/assets/driver/turnip-8elite.env.sh',
      language: 'bash',
      label: 'assets/turnip.env.sh',
      description: 'إعدادات Turnip وجميع الأنوية وNPU المضمّنة داخل حزمة APK.',
      content: generateTurnipEnvScript(profile),
    },
    {
      filename: 'app/src/main/assets/driver/adrenoforge.conf',
      language: 'text',
      label: 'assets/adrenoforge.conf',
      description: 'ملف الضبط التشغيلي المعتمد لـ libadrenoforge_icd.so (SM8750 · ARMv8.7-A بدون SVE).',
      content: [
        'backend=turnip',
        `cooling=${profile.coolingMode === 'tec_peltier' ? 'tec' : profile.coolingMode === 'air_fan' ? 'fan' : 'passive'}`,
        `max_clk=${profile.gpuMaxClkMhz}`,
        `min_clk=${profile.gpuMinClkMhz}`,
        `tdp=${profile.tdpLimitWatts}`,
        `physics_mask=${getHeteroConfig(profile).physicsAffinityMask}`,
        `physics_threads=${getHeteroConfig(profile).physicsThreads}`,
        `cache_gb=${getTurnipConfig(profile).shaderCacheMaxGb}`,
        'zram_safe=1',
        'render_res=1080x2340',
        'refresh_hz=120',
        'hdr=1',
        'audio_ll=1',
        'hw_video=1',
        'npu=1',
        `dxvk=${profile.dxvkStack === 'none' ? 0 : 1}`,
        '',
      ].join('\n'),
    },
    {
      filename: 'app/src/main/assets/driver/kgsl-adreno830-tune.sh',
      language: 'bash',
      label: 'assets/kgsl-tune.sh',
      description: 'سكربت ضبط KGSL وربط جميع الأنوية (0xFF) المضمّن داخل حزمة APK.',
      content: generateKgslTuningScript(profile),
    },
    {
      filename: 'README-APK-AR.txt',
      language: 'text',
      label: 'README-APK-AR.txt',
      description: 'دليل عربي واضح لطرق استخراج ملف .apk النهائي وتثبيته.',
      content: generateApkReadmeAr(profile),
    },
  ];

  if (nspGames.length > 0) {
    files.push({
      filename: 'app/src/main/assets/driver/nsp-games-map.json',
      language: 'json',
      label: 'assets/nsp-games-map.json',
      description: 'خريطة ألعاب NSP المكتشفة المضمّنة داخل مشروع APK.',
      content: generateNspGamesMapJson(nspGames),
    });
  }

  const generatedNames = new Set(files.map((f) => f.filename));
  for (const [filename, content] of Object.entries(sources)) {
    if (generatedNames.has(filename)) continue;
    files.push({ filename, language: 'text', label: filename, description: '', content });
  }

  return files;
}
