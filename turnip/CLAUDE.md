# Turnip لـ Adreno 830 (Galaxy S25 Ultra، SM8750، KGSL، بلا روت)

قواعد: لا `git push` ولا Release إلا بطلب صاحب المشروع. لا «أسرع» ولا «يعمل» إلا برقم أو سجل مُشغَّل.

## الجهاز (من تطبيق الفحص، 2026-12-23)
SM-S938B، Android 17، chip ID ‏`0x44050001`، gmem ‏12288 KB، درايفر Qualcomm بتاريخ 06/22/26.

## البنية
- `build.sh`: يعيد البناء كاملًا من الـ commit المثبّت.
- `mesa-commit`: الـ commit المثبّت `0db4b3b` (27.0.0-devel).
- `patches/series`: ترتيب الباتشات (فارغ = أساس نظيف).
- `bench-app/`: تطبيق فحص الدرايفرات على الجوال. `bench-app/build.sh` بعد `build.sh`، والناتج في `out/`.
- العمل الثقيل خارج المستودع: `~/turnip-work`.

## الأفخاخ الممنوعة
`supports_double_threadsize = True`، و`cs_shared_mem_size` إلى 64K، و`-ffast-math` / `-ffp-contract=fast`،
وتطبيق `a8xx_gen8.patch` كاملًا، وأي تعديل على `/vendor` أو خطوة تحتاج روت.

## الباتشات
| الباتش | المصدر | السبب | النتيجة |
|---|---|---|---|
| (لا شيء بعد: أساس نظيف) | | | |

مراجع المرحلة 2 (لم تُطبَّق):
- `frana032/turnip-830-eden` عند `2d2df3e`: ‏0001–0005 و`prova/0008` تنطبق بـ `git am` على `0db4b3b` (لم تُبنَ ولم تُختبر).
  0001 يبدو زائدًا (انظر الحقيقة 1). فيه أيضًا r8–r12 (0009–0026)، يلزم التحقق أيها داخل أساسنا.
- `The412Banner/Banners-Turnip` فرع A8xx عند `716cc47`: نسخة محلية للقراءة.

## الحقائق على `0db4b3b`
1. غير دقيقة: المدخل `0xffff44050000` يطابق معرّف KGSL ‏`0x44050000` أيضًا، لأن `dev_id_compare` يتجاهل fuse-id (بالقراءة، لم تُشغَّل).
2. صحيحة: QCTDD11454083، وانتظار KGSL بمهلة صفر، و`prefer_sysmem` لـ DXVK/vkd3d، و`tu_allow_concurrent_binning=False`.
3. التسعة تنطبق على `0db4b3b` متتالية (Banners ‏0006 بـ `git apply --3way`). لم تُبنَ مجتمعة.
4. winnative ‏0001 و0002 و0004 لا تنطبق كل منها وحدها. من 0004: جزء الـ flush موجود في main، ومواضع
   `tu_init_hw` و`tu6_emit_bindless_bases` و`r3d_common` ما زالت تكتب `SP_UPDATE_CNTL` فقط.
- الأفخاخ: `SHARED_SIZE` خمس بتات، و`a8xx_base.supports_double_threadsize=False`.

## المرحلة 1: ناجحة (2026-12-23)
ARM64، وتصدّر `HMI`، ولا تعتمد على `libc++_shared.so`. زمن البناء الكامل أول مرة (مع تنزيل NDK) 2د36ث. لم تُجرَّب على الجوال.

## الأخطاء
- `gitlab.freedesktop.org` و`dl.google.com`: يلزمان في البيئة (بيئة `turnip-a830`).
- الدرايفر يطلب `libhardware.so` غير المتاحة للتطبيقات؛ تطبيق الفحص يضمّن بديلًا يرد «غير موجود».
