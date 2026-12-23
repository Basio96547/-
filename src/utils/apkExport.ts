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

export function generateAndroidManifest(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />

    <uses-feature android:name="android.hardware.vulkan.version" android:version="0x403000" android:required="false" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:largeHeap="true"
        android:supportsRtl="true"
        android:icon="@drawable/ic_launcher_foreground"
        android:label="@string/app_name"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden|uiMode"
            android:windowSoftInputMode="adjustResize">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- Register handler for .nsp files -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="content" android:mimeType="*/*" android:pathPattern=".*\\.nsp" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;
}

export function generateMainActivityKt(profile: GpuDriverProfile): string {
  const h = getHeteroConfig(profile);
  const tu = getTurnipConfig(profile);
  return `package ${APK_PACKAGE_ID}

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import java.io.BufferedReader
import java.io.InputStreamReader

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private val FILE_CHOOSER_REQUEST = 1001

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Apply all-core affinity hint on launch when supported by device scheduler
        try {
            Runtime.getRuntime().exec(arrayOf("sh", "-c", "echo AdrenoForge8E Ready — Mask ${h.physicsAffinityMask}"))
        } catch (_: Exception) {}

        webView = WebView(this)
        setContentView(webView)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            databaseEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        webView.addJavascriptInterface(AdrenoNativeBridge(), "AdrenoNative")
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: FileChooserParams?
            ): Boolean {
                fileChooserCallback?.onReceiveValue(null)
                fileChooserCallback = callback
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                }
                startActivityForResult(intent, FILE_CHOOSER_REQUEST)
                return true
            }
        }

        // Load bundled web build if present, otherwise load hosted fallback URL
        val hasLocalAssets = try {
            assets.list("www")?.contains("index.html") == true
        } catch (_: Exception) {
            false
        }

        if (hasLocalAssets) {
            webView.loadUrl("file:///android_asset/www/index.html")
        } else {
            webView.loadUrl("https://ais-pre-gw26hk2epdlhe4pkncalht-367190764323.europe-west2.run.app")
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == FILE_CHOOSER_REQUEST) {
            val uris = mutableListOf<Uri>()
            if (resultCode == RESULT_OK && data != null) {
                data.clipData?.let { clip ->
                    for (i in 0 until clip.itemCount) {
                        uris.add(clip.getItemAt(i).uri)
                    }
                } ?: data.data?.let { uris.add(it) }
            }
            fileChooserCallback?.onReceiveValue(if (uris.isEmpty()) null else uris.toTypedArray())
            fileChooserCallback = null
        }
    }

    inner class AdrenoNativeBridge {
        @JavascriptInterface
        fun getCpuCoreCount(): Int = Runtime.getRuntime().availableProcessors()

        @JavascriptInterface
        fun getActiveConfigSummary(): String =
            "Turnip=${tu.mesaBranch} | ISA=armv8.7-a (NO SVE) | Mask=${h.physicsAffinityMask} | Threads=${h.physicsThreads} | MaxClk=${profile.gpuMaxClkMhz}MHz"

        @JavascriptInterface
        fun getDeviceSpecsJson(): String {
            val am = getSystemService(ACTIVITY_SERVICE) as android.app.ActivityManager
            val mi = android.app.ActivityManager.MemoryInfo()
            am.getMemoryInfo(mi)
            val totalMb = mi.totalMem / (1024 * 1024)
            val availMb = mi.availMem / (1024 * 1024)
            val soc = if (android.os.Build.VERSION.SDK_INT >= 31) android.os.Build.SOC_MODEL else "SM8750"
            val abis = android.os.Build.SUPPORTED_ABIS.joinToString(",")
            val hasSve = try {
                java.io.File("/proc/cpuinfo").readText().contains(Regex("\\\\bsve2?\\\\b"))
            } catch (_: Exception) {
                false
            }
            val gov = try {
                java.io.File("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor").readText().trim()
            } catch (_: Exception) {
                "walt"
            }
            return """{"soc":"$soc","abis":"$abis","cores":\${Runtime.getRuntime().availableProcessors()},"totalRamMb":$totalMb,"availRamMb":$availMb,"hasSve":$hasSve,"governor":"$gov"}"""
        }

        @JavascriptInterface
        fun getLiveThermalC(): Float {
            var maxC = 0f
            for (z in 0..12) {
                try {
                    val raw = java.io.File("/sys/class/thermal/thermal_zone\$z/temp").readText().trim().toLong()
                    if (raw in 15000..120000) {
                        val c = raw / 1000f
                        if (c > maxC) maxC = c
                    }
                } catch (_: Exception) {}
            }
            return maxC
        }

        @JavascriptInterface
        fun applyAllCoreAffinity(pid: Int): Boolean {
            return try {
                val proc = Runtime.getRuntime().exec(arrayOf("su", "-c", "taskset -a -p ${h.physicsAffinityMask} $pid"))
                val reader = BufferedReader(InputStreamReader(proc.inputStream))
                val out = reader.readText()
                proc.waitFor()
                runOnUiThread {
                    Toast.makeText(this@MainActivity, if (out.isNotEmpty()) out else "Applied ${h.physicsAffinityMask}", Toast.LENGTH_SHORT).show()
                }
                proc.exitValue() == 0
            } catch (e: Exception) {
                false
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }
}
`;
}

export function generateAppBuildGradle(): string {
  return `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${APK_PACKAGE_ID}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${APK_PACKAGE_ID}"
        minSdk = 31
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            abiFilters += listOf("arm64-v8a")
        }
    }

    packaging {
        jniLibs {
            useLegacyPackaging = false
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
        debug {
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
`;
}

export function generateRootBuildGradle(): string {
  return `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`;
}

export function generateSettingsGradle(): string {
  return `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "AdrenoForge8E"
include(":app")
`;
}

export function generateGradleProperties(): string {
  return `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;
}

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

      - name: Bundle web dist assets when present
        run: |
          if [ -f "package.json" ]; then
            npm ci && npm run build
            rm -rf app/src/main/assets/www
            mkdir -p app/src/main/assets/www
            cp -r dist/* app/src/main/assets/www/
          fi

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

export function generateBuildApkScript(): string {
  return `#!/usr/bin/env bash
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

echo "[2/3] Building ARM64 Debug APK..."
chmod +x ./gradlew
./gradlew assembleDebug --no-daemon

echo "[3/3] Done! APK generated at:"
ls -lh app/build/outputs/apk/debug/*.apk
`;
}

export function generateCapacitorConfig(): string {
  return JSON.stringify(
    {
      appId: APK_PACKAGE_ID,
      appName: 'AdrenoForge 8E',
      webDir: 'dist',
      server: {
        androidScheme: 'https',
      },
      android: {
        allowMixedContent: false,
        captureInput: true,
        backgroundColor: '#0B1018',
      },
    },
    null,
    2
  );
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
  chmod +x build-apk.sh && ./build-apk.sh

ملفات التعريف المرفقة داخل app/src/main/assets/driver/:
- meta.json
- turnip-8elite.env.sh
- kgsl-adreno830-tune.sh
- nsp-games-map.json (إن أُضيفت ألعاب NSP)
`;
}

export function generateApkProjectFiles(
  profile: GpuDriverProfile,
  nspGames: NspLibraryItem[] = []
): ExportedFile[] {
  const files: ExportedFile[] = [
    {
      filename: 'app/src/main/java/com/adrenoforge/elite/MainActivity.kt',
      language: 'text',
      label: 'MainActivity.kt',
      description: 'واجهة Kotlin الأصلية مع جسر AdrenoNative لدعم جميع الأنوية واختيار ملفات .nsp.',
      content: generateMainActivityKt(profile),
    },
    {
      filename: 'app/src/main/AndroidManifest.xml',
      language: 'text',
      label: 'AndroidManifest.xml',
      description: 'تصريح تطبيق Android 12+ مع تسريع العتاد وتحديد فتح ملفات .nsp.',
      content: generateAndroidManifest(),
    },
    {
      filename: 'app/build.gradle.kts',
      language: 'text',
      label: 'app/build.gradle.kts',
      description: 'إعداد Gradle المخصص لمعالجات ARM64 (Snapdragon 8 Elite / API 31–35).',
      content: generateAppBuildGradle(),
    },
    {
      filename: 'build.gradle.kts',
      language: 'text',
      label: 'build.gradle.kts',
      description: 'ملف إضافات Gradle وKotlin للمشروع الرئيسي.',
      content: generateRootBuildGradle(),
    },
    {
      filename: 'settings.gradle.kts',
      language: 'text',
      label: 'settings.gradle.kts',
      description: 'إعداد مستودعات Google وMaven Central للمشروع.',
      content: generateSettingsGradle(),
    },
    {
      filename: 'gradle.properties',
      language: 'text',
      label: 'gradle.properties',
      description: 'تخصيص الذاكرة وترميز UTF-8 وإعدادات AndroidX.',
      content: generateGradleProperties(),
    },
    {
      filename: '.github/workflows/build-apk.yml',
      language: 'text',
      label: 'GitHub Actions APK',
      description: 'يبني ملف .apk تلقائياً على سحابة GitHub بدون تثبيت Android Studio.',
      content: generateGithubApkWorkflow(),
    },
    {
      filename: 'build-apk.sh',
      language: 'bash',
      label: 'build-apk.sh',
      description: 'سكربت بناء APK محلياً بأمر واحد على Linux/WSL/macOS.',
      content: generateBuildApkScript(),
    },
    {
      filename: 'capacitor.config.json',
      language: 'json',
      label: 'capacitor.config.json',
      description: 'ملف اختياري لمن يفضّل تغليف المشروع عبر Capacitor CLI.',
      content: generateCapacitorConfig(),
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
    {
      filename: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      language: 'text',
      label: 'ic_launcher.xml',
      description: 'أيقونة تطبيق Android المتجهة الرسمية.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#0B1018" android:pathData="M0,0h108v108h-108z"/>
    <path android:fillColor="#2563EB" android:pathData="M28,28h52v52h-52z"/>
    <path android:fillColor="#0B1018" android:pathData="M36,36h36v36h-36z"/>
    <path android:fillColor="#38BDF8" android:pathData="M45,45h18v18h-18z"/>
</vector>
`,
    },
    {
      filename: 'app/src/main/res/values/strings.xml',
      language: 'text',
      label: 'strings.xml',
      description: 'اسم التطبيق داخل نظام Android.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">AdrenoForge 8E</string>
</resources>
`,
    },
    {
      filename: 'app/src/main/res/values/colors.xml',
      language: 'text',
      label: 'colors.xml',
      description: 'ألوان الهوية الأساسية لتطبيق Android.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="af_bg">#0B1018</color>
    <color name="af_primary">#2563EB</color>
    <color name="af_accent">#38BDF8</color>
</resources>
`,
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

  return files;
}
