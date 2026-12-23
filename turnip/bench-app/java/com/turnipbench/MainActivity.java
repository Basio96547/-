package com.turnipbench;

import java.util.zip.ZipOutputStream;
import android.provider.MediaStore;
import android.content.ContentValues;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    static { System.loadLibrary("bench"); }

    private static final int PICK_ZIP = 1;
    private static final int ROUNDS = 3;
    private static final int PAUSE_SECONDS = 5;
    private static final long CONFORMANCE_MS = 15 * 60 * 1000;
    private static final int SOAK_SECONDS = 5 * 60;
    private static final int BENCH = 0, FULL = 1, INSPECT = 2, CAPTURE = 3, TEXTURES = 4;

    private TextView out, status;
    private ScrollView scroll;
    private Button textures, full, start, add, look;
    private volatile boolean running;

    private native void run(String[] names, String[] paths, String[] envs, int rounds, int pauseSeconds);

    private native void soak(String[] names, String[] paths, String[] envs, int index, int seconds);
    private native void inspect(String[] names, String[] paths);
    private native void capture(String[] names, String[] paths, String dir);
    private Button record;

    /**
     * The bundled Turnip drivers: label added to the name, environment variables
     * and the asset holding the library. Ours comes first; the speed and
     * conformance tests use the others: our previous build, clean Mesa and the community
     * build. An APK holds only some of them (WITH in build.sh).
     */
    private static final String[][] VARIANTS = {
        // the shader cache would hand one variant the shaders built by another
        {" (تعريفنا)", "MESA_SHADER_CACHE_DISABLE=true", "base"},
        {" (تعريفنا السابق)", "MESA_SHADER_CACHE_DISABLE=true", "prev"},
        {" (Mesa نظيف)", "MESA_SHADER_CACHE_DISABLE=true", "clean"},
        {" (المجتمع)", "MESA_SHADER_CACHE_DISABLE=true", "banners"},
    };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setFitsSystemWindows(true);
        root.setPadding(32, 32, 32, 32);
        textures = button(root, "فحص الخامات", new View.OnClickListener() {
            public void onClick(View v) { startBench(TEXTURES); }
        });
        full = button(root, "الاختبار الشامل", new View.OnClickListener() {
            public void onClick(View v) { startBench(FULL); }
        });
        start = button(root, "فحص السرعة فقط", new View.OnClickListener() {
            public void onClick(View v) { startBench(BENCH); }
        });
        look = button(root, "افحص داخل الدرايفر (ثوانٍ)", new View.OnClickListener() {
            public void onClick(View v) { startBench(INSPECT); }
        });
        record = button(root, "التقط أوامر Qualcomm (ثوانٍ)", new View.OnClickListener() {
            public void onClick(View v) { startBench(CAPTURE); }
        });
        add = button(root, "أضف درايفر للمقارنة (zip)", new View.OnClickListener() {
            public void onClick(View v) {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                startActivityForResult(i, PICK_ZIP);
            }
        });
        button(root, "نسخ الملخص", new View.OnClickListener() {
            public void onClick(View v) {
                ClipboardManager c = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                c.setPrimaryClip(ClipData.newPlainText("results", summary(out.getText().toString())));
                toast("نُسخت");
            }
        });
        button(root, "مشاركة النتائج", new View.OnClickListener() {
            public void onClick(View v) {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, out.getText().toString());
                startActivity(Intent.createChooser(i, "مشاركة النتائج"));
            }
        });
        status = new TextView(this);
        root.addView(status);
        out = new TextView(this);
        out.setTextSize(13);
        out.setTextIsSelectable(true);
        scroll = new ScrollView(this);
        scroll.addView(out);
        root.addView(scroll);
        setContentView(root);

        try {
            InputStream in = getAssets().open("base.zip");
            install(in, new File(driversDir(), "0-base"));
        } catch (Exception e) {
            toast("تعذر تجهيز الدرايفر المضمّن: " + e.getMessage());
        }
        showIntro();
    }

    private Button button(LinearLayout root, String text, View.OnClickListener click) {
        Button b = new Button(this);
        b.setText(text);
        b.setOnClickListener(click);
        root.addView(b);
        return b;
    }

    private void showIntro() {
        String old = readText(logFile());
        if (old.length() > 0) {
            boolean finished = old.contains("انتهى الفحص");
            out.setText((finished ? "" : "⚠ الفحص السابق لم يكتمل (ربما انهار أحد الدرايفرات).\n\n") + old);
            return;
        }
        StringBuilder s = new StringBuilder("الدرايفرات:\n• درايفر الجهاز (Qualcomm)\n");
        for (File d : drivers()) s.append("• ").append(driverName(d)).append('\n');
        s.append("\nقبل البدء: افصل الشاحن، واترك الجهاز يبرد، وأغلق التطبيقات الأخرى.\n");
        s.append("أبقِ هذا التطبيق على الشاشة حتى تظهر عبارة «انتهى الفحص».\n");
        out.setText(s);
    }

    private File driversDir() { return new File(getFilesDir(), "drivers"); }
    /** The device header and the result sections, without the per-round lines; everything if there are none. */
    private static String summary(String all) {
        int table = all.indexOf("===== ");
        int rounds = all.indexOf("== ");
        if (table < 0 || rounds < 0 || rounds >= table) return all;
        StringBuilder s = new StringBuilder(all.substring(0, rounds));
        for (String line : all.substring(table).split("\n"))
            if (!line.startsWith("== ")) s.append(line).append('\n');
        return s.toString();
    }

    private File logFile() { return new File(getFilesDir(), "last-results.txt"); }

    private File[] drivers() {
        File[] d = driversDir().listFiles();
        if (d == null) return new File[0];
        Arrays.sort(d);
        return d;
    }

    private static JSONObject meta(File dir) throws Exception {
        return new JSONObject(readText(new File(dir, "meta.json")));
    }

    private static String driverName(File dir) {
        try { return meta(dir).getString("name"); } catch (Exception e) { return dir.getName(); }
    }

    private static String readText(File f) {
        try {
            InputStream in = new FileInputStream(f);
            try {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                copy(in, b);
                return b.toString("UTF-8");
            } finally { in.close(); }
        } catch (IOException e) {
            return "";
        }
    }

    private static void copy(InputStream in, java.io.OutputStream o) throws IOException {
        byte[] buf = new byte[65536];
        for (int n; (n = in.read(buf)) > 0; ) o.write(buf, 0, n);
    }

    /** Unpacks an adrenotools driver zip (meta.json + library) into dir. */
    private void install(InputStream source, File dir) throws Exception {
        remove(dir);
        if (!dir.mkdirs()) throw new IOException("mkdir");
        ZipInputStream zip = new ZipInputStream(source);
        try {
            for (ZipEntry e; (e = zip.getNextEntry()) != null; ) {
                if (e.isDirectory()) continue;
                File f = new File(dir, new File(e.getName()).getName()); // base name only
                FileOutputStream o = new FileOutputStream(f);
                try { copy(zip, o); } finally { o.close(); }
                f.setReadOnly();
            }
            if (!new File(dir, meta(dir).getString("libraryName")).isFile())
                throw new IOException("المكتبة المذكورة في meta.json غير موجودة");
        } catch (Exception e) {
            remove(dir);
            throw e;
        } finally {
            zip.close();
        }
    }

    private static void remove(File dir) {
        File[] files = dir.listFiles();
        if (files != null) for (File f : files) f.delete();
        dir.delete();
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request != PICK_ZIP || result != RESULT_OK || data == null) return;
        try {
            Uri uri = data.getData();
            install(getContentResolver().openInputStream(uri),
                    new File(driversDir(), "1-" + System.currentTimeMillis()));
            logFile().delete();
            showIntro();
            toast("أضيف الدرايفر");
        } catch (Exception e) {
            toast("ملف غير صالح: " + e.getMessage());
        }
    }

    private void startBench(final int mode) {
        if (running) return;
        running = true;
        textures.setEnabled(false);
        full.setEnabled(false);
        start.setEnabled(false);
        add.setEnabled(false);
        look.setEnabled(false);
        record.setEnabled(false);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        logFile().delete();
        out.setText("");

        final ArrayList<String> names = new ArrayList<String>();
        final ArrayList<String> paths = new ArrayList<String>();
        final ArrayList<String> envs = new ArrayList<String>();
        names.add("Qualcomm (الجهاز)");
        paths.add(null);
        envs.add(null);
        for (File d : drivers()) {
            try {
                File lib = new File(d, meta(d).getString("libraryName"));
                if (!d.getName().equals("0-base")) {
                    names.add(driverName(d));
                    paths.add(lib.getAbsolutePath());
                    envs.add(null);
                    continue;
                }
                // Mesa reads these options once per loaded library, so each
                // variant gets its own copy of the file.
                for (int v = 0; v < (mode == INSPECT || mode == CAPTURE ? 1 : VARIANTS.length); v++) {
                    File source = lib;
                    String name = driverName(d);
                    if (!VARIANTS[v][2].equals("base")) {
                        File other = new File(getFilesDir(), "builds/" + VARIANTS[v][2]);
                        try {
                            install(getAssets().open(VARIANTS[v][2] + ".zip"), other);
                        } catch (IOException e) {
                            continue; // this APK was built without that variant
                        }
                        source = new File(other, meta(other).getString("libraryName"));
                        name = driverName(other);
                    }
                    File copy = variantCopy(source, v);
                    names.add(name + VARIANTS[v][0]);
                    paths.add(copy.getAbsolutePath());
                    envs.add(VARIANTS[v][1]);
                }
            } catch (Exception e) {
                toast("تخطّي درايفر: " + e.getMessage());
            }
        }
        new Thread() {
            @Override
            public void run() {
                onLine(Build.MODEL + " | " + Build.HARDWARE + " | Android " + Build.VERSION.RELEASE
                        + " | " + Build.DISPLAY);
                String[] n = names.toArray(new String[0]);
                String[] p = paths.toArray(new String[0]);
                String[] e = envs.toArray(new String[0]);
                if (mode == CAPTURE) saveCapture(n, p);
                else if (mode == INSPECT) MainActivity.this.inspect(n, p);
                else if (mode != TEXTURES) MainActivity.this.run(n, p, e, ROUNDS, PAUSE_SECONDS);
                if (mode == FULL || mode == TEXTURES)
                    conformance("فحص الخامات", "textures.txt", names, paths);
                if (mode == FULL) {
                    conformance("اختبارات Vulkan الرسمية", "cases.txt", names, paths);
                    setStatus("اختبار الثبات: 5 دقائق");
                    soak(n, p, e, 1, SOAK_SECONDS);
                    setStatus("");
                }
                onLine("انتهى الفحص");
                runOnUiThread(new Runnable() {
                    public void run() {
                        running = false;
                        textures.setEnabled(true);
                        full.setEnabled(true);
                        start.setEnabled(true);
                        add.setEnabled(true);
                        look.setEnabled(true);
                        record.setEnabled(true);
                        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    }
                });
            }
        }.start();
    }

    /** The official Vulkan tests on the phone's driver, ours and the next one in VARIANTS. */
    private void conformance(String title, String list, ArrayList<String> names, ArrayList<String> paths) {
        try {
            File dir = new File(getFilesDir(), "cts");
            unpack(getAssets().open("cts.zip"), dir);
            new Conformance(new File(getApplicationInfo().nativeLibraryDir), dir, new Conformance.Log() {
                public void line(String text) { onLine(text); }
                public void status(String text) { setStatus(text); }
            }).run(title, list, names.subList(0, 3), paths.subList(0, 3), 1, 2, CONFORMANCE_MS);
        } catch (Exception e) {
            onLine("تعذرت اختبارات Vulkan الرسمية: " + e);
        }
    }

    private void unpack(InputStream source, File dir) throws IOException {
        ZipInputStream zip = new ZipInputStream(source);
        try {
            for (ZipEntry e; (e = zip.getNextEntry()) != null; ) {
                File f = new File(dir, e.getName());
                if (!f.getCanonicalPath().startsWith(dir.getCanonicalPath() + "/")) throw new IOException(e.getName());
                if (e.isDirectory()) continue;
                f.getParentFile().mkdirs();
                FileOutputStream o = new FileOutputStream(f);
                try { copy(zip, o); } finally { o.close(); }
            }
        } finally { zip.close(); }
    }

    private void setStatus(final String text) {
        runOnUiThread(new Runnable() { public void run() { status.setText(text); } });
    }

    /** Records the command streams and saves them as one zip in Downloads. */
    private void saveCapture(String[] names, String[] paths) {
        File dir = new File(getFilesDir(), "capture");
        try {
            remove(dir);
            if (!dir.mkdirs()) throw new IOException("mkdir");
            capture(names, paths, dir.getAbsolutePath());
            String name = "turnip-capture-" + (System.currentTimeMillis() / 1000) + ".zip";
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, "application/zip");
            /* MediaStore.Downloads (API 29) is missing from the SDK we compile against */
            Uri uri0 = Uri.parse("content://media/external/downloads");
            Uri uri = getContentResolver().insert(uri0, v);
            if (uri == null) throw new IOException("MediaStore");
            ZipOutputStream zip = new ZipOutputStream(getContentResolver().openOutputStream(uri));
            try {
                File[] files = dir.listFiles();
                for (File f : files == null ? new File[0] : files) {
                    zip.putNextEntry(new ZipEntry(f.getName()));
                    InputStream in = new FileInputStream(f);
                    try { copy(in, zip); } finally { in.close(); }
                    zip.closeEntry();
                }
            } finally { zip.close(); }
            onLine("حُفظ في مجلد التنزيلات: " + name);
        } catch (Exception e) {
            onLine("تعذر حفظ الالتقاط: " + e);
        }
    }

    private File variantCopy(File lib, int index) throws IOException {
        File dir = new File(getFilesDir(), "variants/" + index);
        remove(dir);
        if (!dir.mkdirs()) throw new IOException("mkdir");
        File copy = new File(dir, lib.getName());
        InputStream in = new FileInputStream(lib);
        try {
            FileOutputStream o = new FileOutputStream(copy);
            try { copy(in, o); } finally { o.close(); }
        } finally { in.close(); }
        copy.setReadOnly();
        return copy;
    }

    /** Called from native code. Every line is saved at once so a driver crash keeps the log. */
    void onLine(String line) {
        if (line.startsWith("== ") || line.startsWith("===== ")) {
            Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (b != null) line += "  [حرارة البطارية " +
                    b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0 + "°]";
        }
        final String text = line + "\n";
        try {
            FileOutputStream o = new FileOutputStream(logFile(), true);
            try { o.write(text.getBytes("UTF-8")); } finally { o.close(); }
        } catch (IOException ignored) {
            // The screen still shows the line.
        }
        runOnUiThread(new Runnable() {
            public void run() {
                out.append(text);
                scroll.post(new Runnable() {
                    public void run() { scroll.fullScroll(View.FOCUS_DOWN); }
                });
            }
        });
    }

    @Override
    public void onBackPressed() {
        if (running) toast("الفحص يعمل، انتظر حتى ينتهي");
        else super.onBackPressed();
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
}
