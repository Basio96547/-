package com.phonecheck;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLSurface;
import android.opengl.GLES20;
import android.os.Bundle;
import android.os.Handler;
import android.os.Process;
import android.util.DisplayMetrics;
import android.view.Choreographer;
import android.view.View;
import android.view.WindowManager;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.util.TreeSet;

/**
 * Stands in for a game in a process of its own, then quits. Without extras it reports the resolution and
 * frame rate that Android gives it; with BASE it measures the graphics driver that Android gives it.
 */
public class ProbeActivity extends Activity implements Choreographer.FrameCallback {
    static final String BASE = "base", END = "END\n", LIBRARIES = "المكتبات: ";
    private static final long SKIP_NS = 700_000_000L, MEASURE_NS = 2_000_000_000L;
    private View view;
    private long first;
    private int frames;

    private native void bench(float base);

    static File result(Context c) { return new File(c.getFilesDir(), "probe.txt"); }
    static File bench(Context c) { return new File(c.getFilesDir(), "bench.txt"); }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        view = new View(this);
        setContentView(view);
        final float base = getIntent().getFloatExtra(BASE, 0);
        if (base == 0) {
            Choreographer.getInstance().postFrameCallback(this);
            return;
        }
        new Thread(() -> {
            System.loadLibrary("check");
            onLine("OpenGL: " + glVersion());
            bench(base);
            onLine(LIBRARIES + libraries());
            onLine("END");
            runOnUiThread(this::quit);
        }).start();
    }

    /** Called from native code. One line per message, saved at once, for MainActivity to read. */
    void onLine(String line) {
        try (FileOutputStream o = new FileOutputStream(bench(this), true)) {
            o.write((line.replaceAll("\\s*\n\\s*", " / ") + "\n").getBytes("UTF-8"));
        } catch (IOException ignored) {
            // MainActivity reports a missing result.
        }
    }

    /** Files of the graphics drivers in this process: proof of which driver was used. */
    private static String libraries() {
        TreeSet<String> found = new TreeSet<>();
        try {
            for (String line : Files.readAllLines(new File("/proc/self/maps").toPath()))
                if (line.matches("(?i)[^/]*/.*(driver|vulkan\\.|libvulkan_|GLESv2_).*")) found.add(line.substring(line.indexOf('/')));
        } catch (IOException e) {
            return "؟";
        }
        return String.join("، ", found);
    }

    private static String glVersion() {
        EGLDisplay d = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
        int[] v = new int[2], n = new int[1];
        EGLConfig[] c = new EGLConfig[1];
        EGL14.eglInitialize(d, v, 0, v, 1);
        EGL14.eglChooseConfig(d, new int[] {EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT,
                EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT, EGL14.EGL_NONE}, 0, c, 0, 1, n, 0);
        if (n[0] == 0) return "؟";
        EGLContext x = EGL14.eglCreateContext(d, c[0], EGL14.EGL_NO_CONTEXT,
                new int[] {EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE}, 0);
        EGLSurface s = EGL14.eglCreatePbufferSurface(d, c[0],
                new int[] {EGL14.EGL_WIDTH, 1, EGL14.EGL_HEIGHT, 1, EGL14.EGL_NONE}, 0);
        EGL14.eglMakeCurrent(d, s, s, x);
        String version = GLES20.glGetString(GLES20.GL_VERSION);
        EGL14.eglMakeCurrent(d, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
        EGL14.eglDestroySurface(d, s);
        EGL14.eglDestroyContext(d, x);
        return version;
    }

    @Override
    public void doFrame(long now) {
        if (first == 0) first = now;
        long t = now - first - SKIP_NS;
        if (t >= 0) frames++;
        view.setBackgroundColor(Color.rgb((int) (now >> 20) & 255, 80, 80)); // keep the screen busy
        if (t < MEASURE_NS) {
            Choreographer.getInstance().postFrameCallback(this);
            return;
        }
        DisplayMetrics m = getResources().getDisplayMetrics();
        File part = new File(getFilesDir(), "probe.part");
        try (FileOutputStream o = new FileOutputStream(part)) {
            o.write((m.widthPixels + " " + Math.round((frames - 1) * 1e9 / t)).getBytes("UTF-8"));
        } catch (IOException ignored) {
            // The caller reports a missing result.
        }
        part.renameTo(result(this));
        quit();
    }

    private void quit() {
        finish();
        new Handler(getMainLooper()).postDelayed(() -> Process.killProcess(Process.myPid()), 400);
    }

    @Override
    public void onBackPressed() {
        // Leaving would cut the measurement short.
    }
}
