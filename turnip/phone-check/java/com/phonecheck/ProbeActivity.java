package com.phonecheck;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Process;
import android.util.DisplayMetrics;
import android.view.Choreographer;
import android.view.View;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** Stands in for a game: reports the resolution and frame rate that Android gives it, then quits. */
public class ProbeActivity extends Activity implements Choreographer.FrameCallback {
    private static final long SKIP_NS = 700_000_000L, MEASURE_NS = 2_000_000_000L;
    private View view;
    private long first;
    private int frames;

    static File result(Activity a) { return new File(a.getFilesDir(), "probe.txt"); }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        view = new View(this);
        setContentView(view);
        Choreographer.getInstance().postFrameCallback(this);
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
        finish();
        new Handler(getMainLooper()).postDelayed(() -> Process.killProcess(Process.myPid()), 400);
    }
}
