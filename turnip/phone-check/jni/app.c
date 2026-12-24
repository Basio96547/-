/* JNI bridge between the activities and the native checks. */
#include <jni.h>
#include "check.h"

typedef struct { JNIEnv *env; jobject activity; jmethodID on_line; } sink;

static void emit(const char *line, void *user) {
   sink *s = user;
   jstring str = (*s->env)->NewStringUTF(s->env, line);
   (*s->env)->CallVoidMethod(s->env, s->activity, s->on_line, str);
   (*s->env)->DeleteLocalRef(s->env, str);
}

static sink make_sink(JNIEnv *env, jobject activity) {
   return (sink){ env, activity, (*env)->GetMethodID(env, (*env)->GetObjectClass(env, activity),
                                                     "onLine", "(Ljava/lang/String;)V") };
}

JNIEXPORT void JNICALL Java_com_phonecheck_MainActivity_scale(JNIEnv *env, jobject activity, jfloat base) {
   sink s = make_sink(env, activity);
   check_scale(base, emit, &s);
}

/* One round on whichever driver Android gave this process. */
JNIEXPORT void JNICALL Java_com_phonecheck_ProbeActivity_bench(JNIEnv *env, jobject activity, jfloat base) {
   const bench_driver d = { "الحالي", NULL, NULL };
   sink s = make_sink(env, activity);
   bench_run(&d, 1, 1, 0, base, emit, &s);
}

/* The phone's driver against ours. a and b are two copies of our library, so
 * that each reads its own settings. */
JNIEXPORT void JNICALL Java_com_phonecheck_MainActivity_drivers(JNIEnv *env, jobject activity, jstring a, jstring b,
                                                              jfloat base) {
   const char *pa = (*env)->GetStringUTFChars(env, a, NULL), *pb = (*env)->GetStringUTFChars(env, b, NULL);
   /* On A8XX our driver does by default what the last entry asks for here. */
   const bench_driver d[3] = {
      { "تعريف الجوال (Qualcomm)", NULL, NULL },
      { "تعريفنا (عادي)", pa, "MESA_SHADER_CACHE_DISABLE=true" },
      { "تعريفنا (إعدادات S25)", pb, "MESA_SHADER_CACHE_DISABLE=true;"
        "tu_override_uncached_as_cache_coherent=true;TU_AUTOTUNE_FLAGS=tune_small" } };
   sink s = make_sink(env, activity);
   bench_run(d, 3, 2, 5, base, emit, &s);
   (*env)->ReleaseStringUTFChars(env, a, pa);
   (*env)->ReleaseStringUTFChars(env, b, pb);
}
