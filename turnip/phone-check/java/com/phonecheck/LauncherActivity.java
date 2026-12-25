package com.phonecheck;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import rikka.shizuku.Shizuku;

/**
 * Starts a game at a lower resolution, without root, and measures its real frames. The scale is Android's
 * own per-app compatibility override, set with the ADB rights that Shizuku lends.
 */
public class LauncherActivity extends Activity {
    private static final int[] SCALES = {100, 90, 80, 70, 60, 50};
    private static final int REQUEST = 2;
    private static final long MIN_PLAY_MS = 60_000;

    private final Shizuku.OnRequestPermissionResultListener permission = (code, grant) -> {
        if (code == REQUEST) refresh();
    };
    private static final String PHONE = "الجوال | ";

    private LinearLayout list;
    private TextView phone;
    private TextView status;
    private boolean busy;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setPadding(32, 32, 32, 32);
        status = text();
        root.addView(status);
        button(root, "نسخ القياسات", () -> {
            ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("runs",
                    "مشغّل الألعاب | " + Build.MODEL + " | Android " + Build.VERSION.RELEASE + "\n" + MainActivity.read(runs())));
            toast("نُسخت");
        });
        button(root, "اقرأ حالة الجوال الآن (بلا لعبة)", this::phoneState);
        button(root, "إرجاع كل الألعاب إلى دقتها الأصلية", this::restoreAll);
        phone = text();
        root.addView(phone);
        list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        ScrollView scroll = new ScrollView(this);
        scroll.addView(list);
        root.addView(scroll);
        LinearLayout screen = new LinearLayout(this); // the system bars' insets replace the padding of the view that takes them
        screen.setFitsSystemWindows(true);
        screen.addView(root, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.MATCH_PARENT));
        setContentView(screen);
        Shizuku.addRequestPermissionResultListener(permission);
    }

    @Override
    protected void onDestroy() {
        Shizuku.removeRequestPermissionResultListener(permission);
        super.onDestroy();
    }

    @Override
    protected void onResume() {
        super.onResume();
        refresh();
        if (prefs().contains("playing") && ready() && !busy) work("أقرأ قياس اللعبة…", this::measure);
    }

    // ---- screen ----

    private void refresh() {
        if (!busy) status.setText(!Shizuku.pingBinder() ? "شغّل Shizuku أولاً، ثم ارجع إلى هنا."
                : ready() ? "اختر لعبة ودقتها. للمقارنة: العب المشهد نفسه 5 دقائق بدقة 100%، ثم بدقة أقل."
                : "اضغط أي لعبة لمنح صلاحية Shizuku.");
        list.removeAllViews();
        String[] all = MainActivity.read(runs()).split("\n");
        String now = "";
        for (String run : all) if (run.startsWith(PHONE)) now = run;
        phone.setText(now);
        for (ApplicationInfo a : games()) {
            String name = getPackageManager().getApplicationLabel(a).toString();
            StringBuilder text = new StringBuilder(name + "\nالدقة: " + scale(a.packageName) + "%");
            for (String run : all)
                if (run.startsWith(a.packageName + " | ")) text.append('\n').append(run.substring(a.packageName.length() + 3));
            TextView t = text();
            t.setText(text);
            t.setPadding(24, 0, 24, 0);
            ImageView icon = new ImageView(this);
            icon.setImageDrawable(getPackageManager().getApplicationIcon(a));
            int size = Math.round(48 * getResources().getDisplayMetrics().density);
            LinearLayout row = new LinearLayout(this);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(0, 24, 0, 24);
            row.addView(icon, size, size);
            row.addView(t);
            row.setOnClickListener(v -> choose(a.packageName, name));
            list.addView(row);
        }
    }

    private List<ApplicationInfo> games() {
        List<ApplicationInfo> games = new ArrayList<>();
        for (ApplicationInfo a : getPackageManager().getInstalledApplications(0))
            if (MainActivity.isGame(a) && !MainActivity.isSystem(a) && !a.packageName.equals(getPackageName())) games.add(a);
        return games;
    }

    private void choose(String pkg, String name) {
        if (busy) return;
        if (!Shizuku.pingBinder()) { toast("شغّل Shizuku أولاً"); return; }
        if (!ready()) { Shizuku.requestPermission(REQUEST); return; }
        String[] labels = new String[SCALES.length];
        for (int i = 0; i < SCALES.length; i++) labels[i] = SCALES[i] + "%" + (SCALES[i] == 100 ? " (الأصلية)" : "");
        new AlertDialog.Builder(this).setTitle(name + ": اختر الدقة. إن كانت اللعبة مفتوحة فستُغلق أولاً.")
                .setItems(labels, (d, i) -> work("أشغّل " + name + "…", () -> play(pkg, SCALES[i]))).show();
    }

    // ---- work ----

    private void work(String title, MainActivity.Work job) {
        if (busy) return;
        busy = true;
        status.setText(title);
        new Thread(() -> {
            String error = null;
            try { job.run(); } catch (Throwable e) { error = e.getMessage() == null ? e.toString() : e.getMessage(); }
            final String said = error;
            runOnUiThread(() -> {
                busy = false;
                refresh();
                if (said != null) status.setText("⚠ " + said);
            });
        }).start();
    }

    /** Commands that remove every scale this app can set, and nothing else. */
    private static String unscale(String pkg) {
        StringBuilder s = new StringBuilder("am compat reset --no-kill DOWNSCALED " + pkg);
        for (int scale : SCALES) if (scale != 100) s.append("; am compat reset --no-kill DOWNSCALE_").append(scale).append(' ').append(pkg);
        return s.toString();
    }

    private void play(String pkg, int scale) throws Exception {
        Intent game = getPackageManager().getLaunchIntentForPackage(pkg);
        if (game == null) throw new IOException("لا يمكن فتح هذه اللعبة");
        Shell.asAdb("am force-stop " + pkg + "; " + unscale(pkg));
        prefs().edit().remove(pkg).commit();
        if (scale != 100) {
            prefs().edit().putInt(pkg, scale).commit(); // first, so that "restore all" knows of it
            String said = Shell.asAdb("am compat enable --no-kill DOWNSCALED " + pkg
                    + "; am compat enable --no-kill DOWNSCALE_" + scale + " " + pkg);
            if (said.split("Enabled change", -1).length != 3) {
                Shell.asAdb(unscale(pkg));
                prefs().edit().remove(pkg).commit();
                throw new IOException("رفض النظام تغيير الدقة: " + said);
            }
        }
        long now = System.currentTimeMillis();
        Shell.asAdb("dumpsys SurfaceFlinger --timestats -clear -enable");
        Shell.asAdb(Games.watch(pkg, now));
        prefs().edit().putString("playing", pkg).putInt("scale", scale)
                .putLong("start", now).putFloat("heat", heat()).commit();
        startActivity(game);
    }

    /** Back from the game: what Android recorded about its frames since play(). */
    private void measure() throws Exception {
        SharedPreferences p = prefs();
        String pkg = p.getString("playing", "");
        long played = System.currentTimeMillis() - p.getLong("start", 0);
        String dump = Shell.asAdb("dumpsys SurfaceFlinger --timestats -dump");
        Games.Frames f = Games.frames(dump, pkg);
        String seen = Shell.asAdb(Games.WATCHED), real = Games.scaleSeen(seen);
        p.edit().remove("playing").commit();
        if (played < MIN_PLAY_MS) throw new IOException("لعبت أقل من دقيقة، فلم أحسب القياس.");
        if (f == null) { // keep what was there instead, for a report
            StringBuilder names = new StringBuilder();
            for (String line : dump.split("\n"))
                if (line.startsWith("layerName = ") && names.length() < 400) names.append(line.substring(12)).append("، ");
            save(pkg + " | لم أجد إطاراتها. دقة " + p.getInt("scale", 100) + "% (المطبّقة: " + real + "). المسجّل: "
                    + (names.length() > 0 ? names : dump.substring(0, Math.min(200, dump.length())).replace("\n", " ")) + "\n");
            return;
        }
        String[] load = Games.load(seen);
        long seconds = f.fps > 0 ? Math.round(f.total / f.fps) : 0;
        save(String.format(Locale.ROOT, "%s | دقة %d%% (المطبّقة: %s) | %.1f إطار/ث | الوسيط %d ms | أبطأ 1%%: %d ms فأكثر | %d إطار (%d ثانية) في %.1f دقيقة | البطارية %.1f° ← %.1f°\n",
                pkg, p.getInt("scale", 100), real, f.fps, f.median, f.slow, f.total, seconds, played / 60000f, p.getFloat("heat", 0), heat())
                + (seconds < 60 ? pkg + " | ⚠ سُجّلت إطارات " + seconds + " ثانية فقط، فلا تصلح للمقارنة.\n" : "")
                + pkg + " | " + load[0] + "\n" + (load[1] == null ? "" : pkg + " | ← " + load[1] + ".\n"));
    }

    private void save(String run) throws IOException {
        Files.write(runs().toPath(), run.getBytes("UTF-8"), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
    }

    private void phoneState() {
        if (!ready()) { toast("شغّل Shizuku وامنح الصلاحية أولاً"); return; }
        work("أقرأ حالة الجوال…", () -> {
            String[] s = Games.state(Shell.asAdb(Games.STATE));
            Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            save("إعدادات | " + s[1] + "\n" + PHONE + new java.text.SimpleDateFormat("MM-dd HH:mm", Locale.ROOT).format(new java.util.Date())
                    + " | البطارية " + heat() + "° " + (b != null && b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0 ? "على الشاحن" : "بلا شاحن") + " | " + s[0] + "\n");
        });
    }

    private void restoreAll() {
        if (!ready()) { toast("شغّل Shizuku وامنح الصلاحية أولاً"); return; }
        work("أرجع الدقة الأصلية…", () -> {
            for (String pkg : prefs().getAll().keySet().toArray(new String[0]))
                if (pkg.contains(".")) {
                    Shell.asAdb("am force-stop " + pkg + "; " + unscale(pkg));
                    prefs().edit().remove(pkg).commit();
                }
        });
    }

    // ---- helpers ----

    private static boolean ready() {
        return Shizuku.pingBinder() && Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED;
    }

    /** Package name to the scale it was given; "playing", "scale", "start" and "heat" describe the game now open. */
    private SharedPreferences prefs() { return getSharedPreferences("launcher", MODE_PRIVATE); }

    private int scale(String pkg) { return prefs().getInt(pkg, 100); }

    private File runs() { return new File(getFilesDir(), "runs.txt"); }

    private float heat() {
        Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        return b == null ? 0 : b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10f;
    }

    private TextView text() {
        TextView t = new TextView(this);
        t.setTextAppearance(android.R.style.TextAppearance_DeviceDefault_Medium);
        t.setTextSize(15);
        t.setTextDirection(View.TEXT_DIRECTION_RTL); // also for lines that start with an English name
        return t;
    }

    private void button(LinearLayout root, String text, Runnable click) {
        Button b = new Button(this);
        b.setText(text);
        b.setOnClickListener(v -> click.run());
        root.addView(b);
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
}
