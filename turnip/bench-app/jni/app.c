/* JNI bridge between MainActivity and the benchmark. */
#include <jni.h>
#include <stdlib.h>
#include <string.h>
#include "bench.h"

typedef struct { JNIEnv *env; jobject activity; jmethodID on_line; } sink;

static void emit(const char *line, void *user) {
   sink *s = user;
   jstring str = (*s->env)->NewStringUTF(s->env, line);
   (*s->env)->CallVoidMethod(s->env, s->activity, s->on_line, str);
   (*s->env)->DeleteLocalRef(s->env, str);
}

static char *copy(JNIEnv *env, jobjectArray a, int i) {
   jstring s = (*env)->GetObjectArrayElement(env, a, i);
   if (!s) return NULL;
   const char *u = (*env)->GetStringUTFChars(env, s, NULL);
   char *out = strdup(u);
   (*env)->ReleaseStringUTFChars(env, s, u);
   return out;
}

JNIEXPORT void JNICALL Java_com_turnipbench_MainActivity_run(
   JNIEnv *env, jobject activity, jobjectArray names, jobjectArray paths,
   jobjectArray envs, jint rounds, jint pause_s) {
   bench_driver d[BENCH_MAX_DRIVERS];
   int n = (*env)->GetArrayLength(env, names);
   if (n > BENCH_MAX_DRIVERS) n = BENCH_MAX_DRIVERS;
   for (int i = 0; i < n; i++) {
      d[i].name = copy(env, names, i);
      d[i].path = copy(env, paths, i);
      d[i].env = copy(env, envs, i);
   }
   sink s = { env, activity, (*env)->GetMethodID(env, (*env)->GetObjectClass(env, activity),
                                                 "onLine", "(Ljava/lang/String;)V") };
   bench_run(d, n, rounds, pause_s, 1.0f, emit, &s);
   for (int i = 0; i < n; i++) { free((char *)d[i].name); free((char *)d[i].path); free((char *)d[i].env); }
}

JNIEXPORT void JNICALL Java_com_turnipbench_MainActivity_soak(
   JNIEnv *env, jobject activity, jobjectArray names, jobjectArray paths, jobjectArray envs, jint index, jint seconds) {
   bench_driver d = { copy(env, names, index), copy(env, paths, index), copy(env, envs, index) };
   sink s = { env, activity, (*env)->GetMethodID(env, (*env)->GetObjectClass(env, activity),
                                                 "onLine", "(Ljava/lang/String;)V") };
   bench_soak(&d, seconds, 1.0f, emit, &s);
   free((char *)d.name); free((char *)d.path); free((char *)d.env);
}

JNIEXPORT void JNICALL Java_com_turnipbench_MainActivity_inspect(
   JNIEnv *env, jobject activity, jobjectArray names, jobjectArray paths) {
   bench_driver d[BENCH_MAX_DRIVERS] = { 0 };
   int n = (*env)->GetArrayLength(env, names);
   if (n > BENCH_MAX_DRIVERS) n = BENCH_MAX_DRIVERS;
   for (int i = 0; i < n; i++) {
      d[i].name = copy(env, names, i);
      d[i].path = copy(env, paths, i);
   }
   sink s = { env, activity, (*env)->GetMethodID(env, (*env)->GetObjectClass(env, activity),
                                                 "onLine", "(Ljava/lang/String;)V") };
   bench_inspect(d, n, 1.0f, emit, &s);
   for (int i = 0; i < n; i++) { free((char *)d[i].name); free((char *)d[i].path); }
}

JNIEXPORT void JNICALL Java_com_turnipbench_MainActivity_capture(
   JNIEnv *env, jobject activity, jobjectArray names, jobjectArray paths, jstring dir) {
   bench_driver d[BENCH_MAX_DRIVERS] = { 0 };
   int n = (*env)->GetArrayLength(env, names);
   if (n > BENCH_MAX_DRIVERS) n = BENCH_MAX_DRIVERS;
   for (int i = 0; i < n; i++) {
      d[i].name = copy(env, names, i);
      d[i].path = copy(env, paths, i);
   }
   sink s = { env, activity, (*env)->GetMethodID(env, (*env)->GetObjectClass(env, activity),
                                                 "onLine", "(Ljava/lang/String;)V") };
   const char *u = (*env)->GetStringUTFChars(env, dir, NULL);
   bench_capture(d, n, u, 1.0f, emit, &s);
   (*env)->ReleaseStringUTFChars(env, dir, u);
   for (int i = 0; i < n; i++) { free((char *)d[i].name); free((char *)d[i].path); }
}
