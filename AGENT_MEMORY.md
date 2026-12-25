# AdrenoForge 8E — سجل المشروع والذاكرة الدائمة

> ملف مرجعي خاص بالمساعد لتتبع مواصفات الجهاز الحقيقية، البنية المعمارية، التعديلات المنفّذة، نتائج الاختبارات، والقيود المعروفة. يُحدَّث بعد كل مرحلة عمل أو تحقق.

---

## 1. مواصفات الجهاز المستهدف (مستخرجة من لقطات DevCheck Pro)
- **المعالج (SoC):** Snapdragon 8 Elite (SM8750)
- **المعمارية ومجموعة التعليمات:** `ARMv8.7-A` — **لا يدعم `sve` / `sve2`**
  - راية الترجمة الآمنة المعتمدة: `-march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto` (`AF_CPU_HAS_SVE 0`)
  - ممنوع استخدام: `armv9-a`, `+sve`, `cortex-x4`, أو الترددات القديمة `4320`/`3530`
- **الأنوية (8 أنوية — الحاكم `walt`):**
  - `CPU 6, 7`: **Oryon Phoenix L** (`1017 – 4473 MHz`)
  - `CPU 0..5`: **Oryon Phoenix M** (`384 – 3532 MHz`)
- **معالج الرسوميات (GPU):** `Adreno (TM) 830`
  - `OpenGL ES 3.2 V@0800.64.8`
  - `max texture: 16384` | `extensions: 125` | `compressed formats: 78`
- **الذاكرة والتخزين:**
  - RAM: `12 GB` + `ZRAM 8796 MB (lzo-rle)`
  - `/data`: `f2fs` | block `4 kB` | ~`234 GB` total / ~`46.52 GB` free (من `/dev/block/dm-81`)
- **الشاشة:** `1440×3120` LTPO `10–120 Hz` (`HDR10 / HLG / HDR10+`)
- **الصوت:** Low latency / Pro audio / MIDI supported | `unprocessed = 0` | `48 kHz / 144 frames`
- **فك ترميز الفيديو العتادي:** `AV1, VP9, HEVC, AVC`

---

## 2. البنية الحالية للملفات

### أ) الطبقة الأصلية C11 (`.so` و CLI) — `/native/`
- `native/include/adreno830_driver.h` — الثوابت المطابقة لـ DevCheck Pro، `af_device_caps_t`, `af_runtime_stats_t`, `af_app_profile_t`, `af_icd_counters_t`
- `native/src/adreno830_sched.c` — مجدول Oryon Phoenix L+M (`0xFF`)، فحص 13 تعارضاً، استشعار حي عبر `/proc/meminfo` و `/proc/cpuinfo` (فحص دقيق لرموز `sve`/`sve2`) و `cpufreq` والحرارة، تكيف ديناميكي للرام والحرارة، وكشف تلقائي للمحاكيات (`Eden/Yuzu/Sudachi/Citron/Skyline/Ryujinx`, `Winlator/Box64/Mobox/MiceWine/GameHub`, `Dolphin/PPSSPP/NetherSX2/DuckStation/Vita3K/RetroArch`)
- `native/src/vulkan_icd_shim.c` — مغلّف Vulkan ICD فعّال (`vk_icdNegotiateLoaderICDInterfaceVersion`, `vk_icdGetInstanceProcAddr`, `vk_icdGetPhysicalDeviceProcAddr`, `af_icd_get_counters`, `af_icd_reinit`) مع تمرير/سلسلة عبر `dladdr()`/`dlopen()` إلى `libvulkan_freedreno.so` / `vulkan.ad0830.so` / `AF_CHAIN_ICD_SO`
- `native/src/adreno830_nsp.c` — محلّل PFS0 `.nsp` بلغة C11
- `native/src/adrenoforge_cli.c` — أداة CLI (`--device`, `--probe`, `--app`, `--plan`, `--env`, `--tune-script`, `--clean-cache`, `--scan`, `--config`)
- `native/tests/test_native.c` — 9 مجموعات اختبار تشمل سلسلة ICD حقيقية بـ `dlopen`
- `native/CMakeLists.txt`, `native/build-so-android.sh`, `native/build-so-linux.sh`, `native/adrenoforge.conf.example`, `native/README.md`
- مخرجات Linux المبنية محلياً في `native/build/linux/`: `libadreno830_sched.so`, `libadreno830_nsp.so`, `libadrenoforge_icd.so`, `adrenoforge_cli`

### ب) CI / GitHub Actions — `/.github/workflows/build-native-so.yml`
- بناء `arm64-v8a` `.so` + Mesa Turnip (`libvulkan_freedreno.so`) برايات `ARMv8.7-A` الآمنة بدون `sve`
- فحص آلي لمحاذاة `16KB (0x4000)` عبر `llvm-readelf` والتحقق من خلو الشيفرة من تعليمات `SVE` عبر `llvm-objdump`

### ج) الخادم والواجهة البرمجية REST API — `/server.ts`
- Express على المنفذ `3000` (مع `vite.middlewares` في التطوير وتقديم `dist/` في الإنتاج)
- يستدعي `./native/build/linux/adrenoforge_cli` عبر `execFile` الآمن (بدون shell injection، مع تنظيف ملفات `.conf` المؤقتة في `finally` وقائمة سماح صارمة لتنزيل الملفات)
- المسارات:
  - `GET /api/health`
  - `GET /api/device`
  - `GET /api/probe`
  - `POST /api/plan`
  - `POST /api/app-profile`
  - `POST /api/tune-script`
  - `GET /api/artifacts`
  - `GET /api/artifacts/:name`

### د) الواجهة السطحية React/RTL — `/src/`
- `src/App.tsx` — شريط علوي بثلاث مناطق (`AdrenoForge 8E` | `العتاد` `المحاكيات` `البرمجية` `الحزم` | `تصدير APK`)
- `src/components/DeviceView.tsx` — لوحة العتاد والتوليف الحية عبر `/api/plan` و `/api/probe` ودعم جسر `window.AdrenoNative`
- `src/components/AppsNspView.tsx` — ملفات تعريف المحاكيات التلقائية + قارئ ترويسة `.nsp` (أول 64 KB محلياً)
- `src/components/ApiExplorerView.tsx` — مختبر REST API تفاعلي حي + جدول مرجعي لـ C11 `.so` ABI
- `src/components/ExportView.tsx` — تنزيل `adrenoforge.conf`, `tune-sm8750.sh`, `turnip-8elite.env.sh`, ملفات `.so` المبنية، ومشروع APK المضغوط
- `src/types/api.ts`, `src/utils/apkExport.ts` (يتضمن جسر `MainActivity.kt` المحدّث وتعبئة 16KB و `adrenoforge.conf`), `src/utils/driverEngine.ts`, `src/utils/driverEngine.test.ts`, `src/utils/driverExport.ts`, `src/utils/nspParser.ts`

---

## 3. قيود البيئة والصدق التقني
- بيئة السحابة تحتوي على Linux `gcc`/`g++` و Node `v22.24.0`، ولا تحتوي على Android NDK أو `meson`/`ninja`.
- بناء Android `arm64-v8a` `.so` و Mesa Turnip و ملف `.apk` النهائي يتم عبر **GitHub Actions** أو Android Studio (التطبيق يصدّر مشروع Gradle/Kotlin جاهزاً للبناء).
- متغيرات الصوت والفيديو والعرض في السكربتات هي تلميحات توافق للمحاكيات والمغلّفات وليست استبدالاً لتعريفات النواة (Kernel drivers).
- `HMR` معطّل في البيئة؛ أي تعديل يتطلب إعادة تشغيل الخادم عبر `restart_dev_server`.

---

## 4. سجل التعديلات والحالة

### مكتمل ومُتحقَّق منه (2026-12-22):
- تصحيح رايات المعمارية إلى `ARMv8.7-A` بدون `sve` وتوحيد ترددات `4473/3532 MHz` وحاكم `walt` في `native/`, `src/`, `.github/`.
- معالجة 3 تحذيرات C11 (`-Wformat-truncation`, `lstat`, `setenv`/`unsetenv`).
- بناء `./native/build-so-linux.sh` بدون تحذيرات ونجاح جميع اختبارات `test_native.c` (`[ALL NATIVE .SO TESTS PASSED]`).
- فحص نظافة الرايات الخطرة عبر `grep` (خالٍ من `armv9-a`, `+sve`, `cortex-x4`, `4320`, `3530`).
- كتابة `/server.ts` وتحديث `package.json` (`dev: tsx server.ts`, `start: node server.ts`).
- ترقية `src/utils/apkExport.ts` (جسر `AdrenoNativeBridge` + تعبئة 16KB + `adrenoforge.conf`).
  - **إصلاح:** تهريب `\${Runtime.getRuntime().availableProcessors()}` وregex `sve` داخل قالب Kotlin في `src/utils/apkExport.ts` (كان يسبب فشل `tsc --noEmit` والاختبار #8).
- **إصلاح `/api/tune-script` في `/server.ts`:** قص سطور `[config] Loaded ...` قبل `#!/system/bin/sh` لضمان صلاحية ترويسة shebang عند التنزيل، وإرجاعها في حقل `notices`.
- إعادة بناء الواجهة السطحية إلى 4 شاشات RTL نظيفة (`DeviceView`, `AppsNspView`, `ApiExplorerView`, `ExportView`).
  - **إصلاحات بصرية من فحص المتصفح الحقيقي (`playwright-cli`):**
    1. `src/App.tsx`: التفاف شريط التنقل في الجوال (`390×844`) على صف ثانٍ نظيف حتى تظهر التبويبات الأربعة كاملة دون قص، مع الحفاظ على سطر واحد بثلاث مناطق على سطح المكتب.
    2. `src/components/DeviceView.tsx`: ضبط أحجام خطوط بطاقات المؤشرات على الجوال (`1080x2340@120` و `36% · 47% · 17%`) وتغليف النصوص التقنية بـ `dir="ltr"` لإصلاح اتجاه النص (`ARMv8.7-A`, `HDR10+`, `12 MB GMEM`).
    3. `src/components/ApiExplorerView.tsx`: ضبط `dir="rtl"` للرسالة العربية الفارغة و `dir="ltr"` لاستجابة JSON.
    4. `src/components/ExportView.tsx`: محاذاة نصوص مكتبات `.so` باتجاه `dir="ltr"`.
- **نتائج التحقق النهائية (بعد آخر تعديل):**
  - `compile_applet`: نجح (`Build succeeded`).
  - `lint_applet` (`tsc --noEmit`): نجح بدون أخطاء.
  - `npx --yes tsx --test src/utils/driverEngine.test.ts`: نجح `10/10`.
  - اختبار REST API الحي عبر `curl`: جميع المسارات (`/api/health`, `/api/device`, `/api/probe`, `/api/plan`, `/api/app-profile`, `/api/tune-script`, `/api/artifacts`) تعمل، وحظر path traversal يعيد `404`، وسكربت `/api/tune-script` يبدأ بـ `#!/system/bin/sh`.
  - فحص المتصفح الفعلي (`1440×900` و `390×844`): صفر أخطاء في وحدة التحكم، وصفر تمرير أفقي على الجوال (`mobileHorizontalOverflow: false`).

  - **تحويل كامل الوظائف إلى ديناميكية / عند الطلب (`on_demand`) — 2026-12-22:**
    1. `native/src/vulkan_icd_shim.c`: إزالة التشغيل التلقائي من `__attribute__((constructor)) af_icd_on_load`؛ التهيئة الآن **كسولة (Lazy)** محمية بـ `pthread_mutex_t` وتعمل فقط عند أول استدعاء Vulkan فعلي أو `af_icd_reinit()`، مع تصدير `AF_EXEC_MODE=on_demand` وحذف متغيرات البيئة المعطّلة (`DXVK_*`, `AAUDIO_*`)، وإتاحة تخطي الفحص الحي بـ `AF_DYNAMIC_PROBE=0`.
    2. `native/tests/test_native.c`: إضافة اختبار يؤكد بقاء العدادات صفراً قبل أول استدعاء Vulkan. إعادة بناء `./native/build-so-linux.sh` بدون تحذيرات ونجاح `[ALL NATIVE .SO TESTS PASSED]`.
    3. `server.ts`: حفظ نتيجة `/api/device` الثابتة في الذاكرة بعد أول طلب لتفادي تكرار تشغيل العملية الفرعية؛ باقي المسارات تعمل عند الطلب بدون أي مؤقتات أو مراقبين في الخلفية.
    4. `src/App.tsx`: تحميل `/api/artifacts` فقط عند فتح تبويب `الحزم`، و`/api/probe` عند فتح `العتاد` أو الضغط على تحديث، و`/api/plan` فقط في `العتاد`/`المحاكيات` مع `AbortController` لإلغاء الطلبات القديمة وتنظيف مؤقت الإشعارات (`toastTimerRef`).
    5. `src/components/ExportView.tsx`: نقل توليد حزمة مشروع APK (`generateApkProjectFiles`) إلى داخل حدث الضغط على زر التحميل بدلاً من تشغيله مع كل إعادة رسم، وضبط محاذاة صفوف `.so` بـ `sm:flex-1 sm:text-left`.
  - **التحقق بعد التحويل:** `compile_applet` نجح، `lint_applet` نجح، `driverEngine.test.ts` `10/10`، وفي المتصفح الحقيقي (`playwright-cli`):
    - عند الفتح: `["GET /api/probe","POST /api/plan"]` فقط (بدون `/api/artifacts`).
    - عند فتح `الحزم`: تمت إضافة `GET /api/artifacts` مرة واحدة فقط.
    - عند العودة إلى `العتاد`: صفر طلبات مكررة، وصفر أخطاء في وحدة التحكم، ومحاذاة صفوف `.so` مضبوطة (`r4-export.png`).

  - **إضافة مشروع Android الفعلي وملف بناء APK على GitHub Actions — 2026-12-22:**
    - إنشاء مجلد `/android/` الكامل من `src/utils/apkExport.ts` (`MainActivity.kt` بجسر `AdrenoNativeBridge`، `AndroidManifest.xml`, `build.gradle.kts`, `settings.gradle.kts`, `gradle.properties`, موارد الأيقونة والألوان، وملفات `assets/driver/`).
    - إضافة `/.github/workflows/build-android-apk.yml`: يترجم مكتبات `arm64-v8a` `.so` عبر NDK r27c (`ARMv8.7-A` بدون `SVE`، محاذاة `16KB`)، وينسخها إلى `android/app/src/main/jniLibs/arm64-v8a/`، ويبني الواجهة بـ `npx vite build --base=./` إلى `android/app/src/main/assets/www/`، ثم يبني **`app-debug.apk`** عبر Gradle 8.10.2 ويرفعه باسم **`AdrenoForge8E-SM8750-APK`** في تبويب Actions.
    - فحص الرايات الخطرة عبر `grep` على `android/`, `.github/`, `native/`, `src/`: نظيف (`CLEAN: zero stale unsafe flags`).
    - **إصلاح خطوة Setup Android SDK في GitHub Actions:** تم تحديد `packages: 'platform-tools build-tools;35.0.0 platforms;android-35 build-tools;34.0.0 platforms;android-34'` صراحة في كل من `.github/workflows/build-android-apk.yml` و `src/utils/apkExport.ts` لتفادي محاولة تثبيت حزمة `tools` القديمة المحذوفة من مستودعات Google وحل فشل خطوة الـ SDK.
    - **حل سبب فشل مهمة (Cross-Compile Android ARM64 .so):** تبيّن أن خطوة فحص المحاذاة في `.github/workflows/build-native-so.yml` كانت تستدعي `readelf -l` بدون خيار `-W` العريض، مما كان يجعل مخرجات عناوين 64-بت تلتف على سطرين فتُفقد قيمة `0x4000` عند التمرير لـ `grep` ويعطي خطأ زائفاً. تم تصحيح الفحص باستخدام `readelf -W -l` وفحص `awk` الدقيق لكل مقاطع `LOAD` في كلا ملفي الـ Workflows، وفصل بناء Mesa Turnip المستقل في مهمة منفصلة حتى تكتمل ملفات `.so` وترفع في أقل من دقيقة.

---

## 5. قائمة الملاحظات والقرارات المهمة
- لا تُعِد أي رايات `+sve` أو `armv9-a` مستقبلاً.
- حافظ دائماً على استخدام `execFile` في `server.ts` بدون `exec` أو string interpolation في الأوامر.
- حافظ على `native/build/linux/adrenoforge_cli` مبنياً لأن `server.ts` يستدعيه مباشرة.
- حافظ على وضع `on_demand` في `vulkan_icd_shim.c` و `src/App.tsx` (بدون `constructor` ثقيل أو `setInterval`).
- `build-android-apk.yml` يبني ملف APK تلقائياً عند كل push إلى `main`/`master`، و`build-native-so.yml` يبني ملفات `.so` وMesa Turnip.
- أي مهمة مستقبلية: اقرأ هذا الملف أولاً (`AGENT_MEMORY.md`) وأضف له سطراً جديداً عند إكمالها.

---

## إصلاح تشغيل تطبيق Android (2026-12-23)
- الواجهة تُحمَّل عبر `WebViewAssetLoader` (كانت تظهر فارغة من `file://`).
- لا خادم داخل الهاتف: `src/utils/apiClient.ts` يشغّل `libadrenoforge_cli.so` عبر جسر `MainActivity`، ومنطق التحليل مشترك مع `server.ts` في `src/shared/cli.ts`.
- الحفظ في مجلد التنزيلات عبر `MediaStore`، وملفات `.nsp` المفتوحة من مدير الملفات تُقرأ.
- «تصدير المشروع» يضم مصادر `android/` و `native/` الفعلية والواجهة المبنية (`src/utils/projectSources.ts`).
- لم يُجرَّب بعد على هاتف. التطبيق لا يغيّر تعريف GPU للنظام أو للمحاكيات.
