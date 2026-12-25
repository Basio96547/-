مشروع تطبيق Android (APK) — AdrenoForge 8E
================================================
الحزمة: com.adrenoforge.elite
المعالج المستهدف: Snapdragon 8 Elite (ARM64 / API 31-35)
توزيع الأنوية النشط: قناع 0xFF (8 خيوط — جميع الأنوية الثمانية عند 0xFF)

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
