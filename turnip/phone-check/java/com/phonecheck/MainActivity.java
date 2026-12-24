package com.phonecheck;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ApplicationInfo;
import android.content.pm.FeatureInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.res.XmlResourceParser;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.util.DisplayMetrics;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.xmlpull.v1.XmlPullParser;
import rikka.shizuku.Shizuku;

/** Tests, on the phone itself, what was claimed about Android games, their driver and game modes. */
public class MainActivity extends Activity {
    static { System.loadLibrary("check"); }

    private static final String TRUE = "✅ صحيح: ", FALSE = "❌ خطأ: ", OPEN = "❔ لم يُحسم: ";
    private static final int ROUNDS = 3, REST_MS = 5000, SILENT_MS = 40000;
    private static final String LAYERS = "com.android.graphics.injectLayers.enable";

    private native void scale(float base);
    private native void drivers(String a, String b, float base);

    interface Work { void run() throws Exception; }

    private TextView out;
    private ScrollView scroll;
    private final List<Button> starts = new ArrayList<>();
    private volatile boolean running;
    private final List<String> lines = new ArrayList<>(); // of the current step

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setFitsSystemWindows(true);
        root.setPadding(32, 32, 32, 32);
        Button games = button(root, "🎮 افتح مشغّل الألعاب", () -> startActivity(new Intent(this, LauncherActivity.class)));
        games.setTextSize(20);
        starts.add(games);
        starts.add(button(root, "ابدأ الفحص (نحو 10 دقائق)", () -> work(this::checkAll)));
        starts.add(button(root, "اختبار الدقة والتعريفات الرسمية (Shizuku، نحو 8 دقائق)", this::startModes));
        button(root, "نسخ النتائج", () -> {
            ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE))
                    .setPrimaryClip(ClipData.newPlainText("results", results()));
            toast("نُسخت");
        });
        button(root, "مشاركة النتائج", () -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                .setType("text/plain").putExtra(Intent.EXTRA_TEXT, results()), "مشاركة النتائج")));
        out = new TextView(this);
        out.setTextSize(13);
        out.setTextIsSelectable(true);
        scroll = new ScrollView(this);
        scroll.addView(out);
        root.addView(scroll);
        setContentView(root);

        String old = read(log());
        out.setText(old.isEmpty()
                ? "اترك الجوال يبرد، وافصل الشاحن، وأبقِ التطبيق على الشاشة حتى تظهر «انتهى الفحص».\n"
                + "النتائج تتضمن أسماء ألعابك المثبتة، ولا يرسلها التطبيق إلى أي مكان."
                : (old.trim().endsWith("انتهى الفحص") ? "" : "⚠ الفحص السابق توقف قبل نهايته. آخر سطر يبيّن أين.\n\n") + old);
        Shizuku.addRequestPermissionResultListener((code, grant) -> {
            if (code != 1) return; // LauncherActivity asked
            if (grant == PackageManager.PERMISSION_GRANTED) work(this::checkModes);
            else toast("لم تُمنح الصلاحية");
        });
    }

    private Button button(LinearLayout root, String text, Runnable click) {
        Button b = new Button(this);
        b.setText(text);
        b.setOnClickListener(v -> click.run());
        root.addView(b);
        return b;
    }

    /** Runs one check in the background with the screen kept on. */
    private void work(Work check) {
        if (running) return;
        running = true;
        for (Button b : starts) b.setEnabled(false);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        new Thread(() -> {
            try { check.run(); } catch (Throwable e) { onLine("توقف الفحص: " + e); }
            onLine("انتهى الفحص");
            runOnUiThread(() -> {
                running = false;
                for (Button b : starts) b.setEnabled(true);
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }).start();
    }

    // ---- without special rights ----

    private void checkAll() throws Exception {
        log().delete();
        runOnUiThread(() -> out.setText(""));
        header();
        step("1. هل يمكن تغيير تعريف لعبة أخرى بلا روت؟", this::checkDriverOverride);
        step("2. الألعاب المثبتة", this::checkGames);
        step("3. هل يكفي تطبيق عادي لتغيير وضع لعبة؟", this::checkModeWithoutAdb);
        step("4. هل يخفف خفض الدقة الحمل؟", this::checkScale);
        step("5. هل يعمل تعريفنا هنا، وهل هو أسرع؟", this::checkOurDriver);
    }

    private void header() {
        onLine("فحص الافتراضات 2.1 | " + Build.MODEL + " | " + field(Build.class, null, "SOC_MODEL")
                + " | Android " + Build.VERSION.RELEASE + " | " + Build.DISPLAY);
    }

    /** A check that fails must not stop the ones after it. */
    private void step(String title, Work check) {
        onLine("");
        onLine("== " + title);
        lines.clear();
        try { check.run(); } catch (Throwable e) { onLine(OPEN + "تعذر هذا الفحص: " + e); }
    }

    private void checkDriverOverride() throws Exception {
        boolean replaceable = false;
        for (String prop : new String[] {"ro.gfx.driver.0", "ro.gfx.driver.1"}) {
            String pkg = Shell.asApp("getprop " + prop);
            if (pkg.isEmpty()) { onLine("  " + prop + ": فارغ أو غير مقروء"); continue; }
            try {
                boolean system = isSystem(getPackageManager().getApplicationInfo(pkg, 0));
                replaceable |= !system;
                onLine("  " + prop + ": ‏" + pkg + (system ? " (من النظام)" : " (ليست من النظام)"));
            } catch (PackageManager.NameNotFoundException e) {
                onLine("  " + prop + ": ‏" + pkg + " (غير مثبتة)");
            }
        }
        // Samsung and others ship separate driver packages that only the system may choose.
        for (ApplicationInfo a : getPackageManager().getInstalledApplications(0))
            if (a.packageName.matches(".*(gpu|game|gfx)[._]?driver.*"))
                onLine("  حزمة تعريف مثبتة: ‏" + a.packageName + (isSystem(a) ? " (من النظام)" : " (ليست من النظام)"));
        boolean settings = checkSelfPermission("android.permission.WRITE_SECURE_SETTINGS")
                == PackageManager.PERMISSION_GRANTED;
        onLine("  صلاحية تغيير إعداد التعريف لتطبيق آخر: " + (settings ? "ممنوحة" : "مرفوضة"));
        onLine(replaceable || settings
                ? OPEN + "وجدت باباً يستحق التجربة. أرسل لي النتيجة."
                : TRUE + "لا يستطيع تطبيق عادي تغيير تعريف لعبة أخرى على هذا الجوال.");
    }

    private void checkGames() {
        PackageManager pm = getPackageManager();
        int games = 0, vulkan = 0, refuses = 0;
        List<String> open = new ArrayList<>();
        for (ApplicationInfo a : pm.getInstalledApplications(PackageManager.GET_META_DATA)) {
            if (!isGame(a) || isSystem(a) || a.packageName.equals(getPackageName())) continue;
            games++;
            List<File> apks = new ArrayList<>();
            apks.add(new File(a.sourceDir));
            if (a.splitSourceDirs != null) for (String s : a.splitSourceDirs) apks.add(new File(s));
            StringBuilder s = new StringBuilder("  • " + pm.getApplicationLabel(a) + " (" + a.packageName + "): "
                    + Games.engine(Games.libraries(apks)));
            if (requiresVulkan(a)) { vulkan++; s.append("، تشترط Vulkan"); }
            String config = modeConfig(a);
            if (config.contains("allowGameDownscaling=false")) { refuses++; s.append("، ترفض خفض الدقة"); }
            else if (!config.isEmpty()) s.append("، ").append(config);
            if ((a.flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0
                    || (a.metaData != null && a.metaData.getBoolean(LAYERS))) {
                open.add(pm.getApplicationLabel(a).toString());
                s.append("، تسمح بطبقات Vulkan خارجية");
            }
            onLine(s.toString());
        }
        if (games == 0) { onLine(OPEN + "لا توجد ألعاب مثبتة."); return; }
        onLine("  المجموع: " + games + " لعبة، منها " + vulkan + " تشترط Vulkan. ما ترسم به كل لعبة فعلاً يظهر في اختبار Shizuku.");
        onLine(open.isEmpty()
                ? TRUE + "لا توجد لعبة تسمح بإدخال شيء بينها وبين التعريف."
                : OPEN + "ألعاب تسمح بطبقة Vulkan خارجية، وهذا باب يستحق التجربة: " + open);
        onLine(refuses > 0 ? TRUE + refuses + " لعبة ترفض خفض الدقة."
                : OPEN + "بعض الألعاب ترفض خفض الدقة: لا توجد عندك لعبة تعلن ذلك.");
    }

    private void checkModeWithoutAdb() throws Exception {
        String said = Shell.asApp("cmd game mode performance " + getPackageName());
        onLine("  رد النظام: " + (said.isEmpty() ? "(بلا رد)" : firstLine(said)));
        boolean refused = said.contains("Exception") || said.contains("ermission") || said.contains("denied")
                || said.contains("not found") || said.contains("find service");
        onLine(refused ? TRUE + "التطبيق العادي مرفوض، ويلزم ADB أو Shizuku."
                : OPEN + "لم يرفض النظام الأمر صراحة. اختبار Shizuku يحسمه.");
    }

    private void checkScale() {
        scale(screen());
        String[] v = lines.isEmpty() ? new String[] {""} : lines.get(lines.size() - 1).split(" ");
        if (!v[0].equals("SCALE")) { onLine(OPEN + "لم يكتمل القياس."); return; }
        long at75 = Math.round(100 - Float.parseFloat(v[1]) * 100), at50 = Math.round(100 - Float.parseFloat(v[2]) * 100);
        onLine((at50 >= 10 ? TRUE + "خفض الدقة يقلل زمن الرسم" : FALSE + "خفض الدقة لا يقلل زمن الرسم كثيراً")
                + ": ‏" + at75 + "% عند دقة 75%، و" + at50 + "% عند 50% (مشاهدنا، لا لعبة).");
    }

    private void checkOurDriver() throws Exception {
        if (!new File("/dev/kgsl-3d0").exists() && !Build.HARDWARE.equals("qcom")) {
            onLine(FALSE + "المعالج الرسومي ليس Adreno، وتعريفنا لا يعمل عليه.");
            return;
        }
        File a = driver("a"), b = driver("b");
        onLine("  إن انطفأ التطبيق هنا فالسبب تعريفنا. افتحه مجدداً وأرسل النتائج.");
        drivers(a.getPath(), b.getPath(), screen());
        List<String> verdicts = Games.verdicts(lines);
        for (String v : verdicts)
            onLine((v.contains("الصحة 10/10") && !v.contains("فشل") ? TRUE + "يعمل. " : FALSE + "فيه خلل. ") + v + ".");
        if (verdicts.isEmpty()) onLine(OPEN + "لم تكتمل المقارنة.");
    }

    // ---- with ADB rights from Shizuku ----

    private void startModes() {
        if (running) return;
        if (!Shizuku.pingBinder()) {
            toast("ثبّت Shizuku وشغّله من داخله عبر «التصحيح اللاسلكي»، ثم ارجع واضغط هذا الزر.");
            return;
        }
        if (Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED) work(this::checkModes);
        else Shizuku.requestPermission(1);
    }

    /** Every setting is put back whatever happens. All but the screen size concern this app alone. */
    private void checkModes() throws Exception {
        String old = read(log());
        int again = old.indexOf("== 6.");
        if (again >= 0) { // only the newest run of this part is worth keeping
            Files.write(log().toPath(), old.substring(0, again).getBytes("UTF-8"));
            runOnUiThread(() -> out.setText(old.substring(0, again)));
        }
        header();
        step("6. كيف تُخفض دقة لعبة بصلاحية ADB؟", this::checkDownscale);
        step("7. بماذا ترسم ألعابك فعلاً؟", this::checkApis);
        step("8. أي تعريف رسمي في الجوال أسرع؟", this::checkOfficialDrivers);
    }

    private void checkDownscale() throws Exception {
        String me = getPackageName(), size = Shell.asAdb("wm size");
        int over = size.indexOf("Override size: ");
        String sizeOff = "wm size " + (over < 0 ? "reset" : firstLine(size.substring(over + 15)));
        String modeOff = "cmd game reset " + me + "; cmd game mode standard " + me + "; device_config delete game_overlay " + me;
        String compatOff = "am compat reset-all --no-kill " + me;
        DisplayMetrics m = new DisplayMetrics();
        getWindowManager().getDefaultDisplay().getRealMetrics(m);
        String[][] ways = {
            {"وضع الألعاب المخصص", "cmd game set --downscale 0.5 --fps 30 " + me + "; cmd game mode custom " + me, modeOff},
            {"وضع الأداء", "cmd game set --mode 2 --downscale 0.5 --fps 30 " + me + "; cmd game mode performance " + me, modeOff},
            {"وضع الأداء من إعدادات النظام", "device_config put game_overlay " + me
                    + " mode=2,downscaleFactor=0.5,fps=30; sleep 2; cmd game mode performance " + me, modeOff},
            {"توافق التطبيقات", "am compat enable --no-kill DOWNSCALED " + me + "; am compat enable --no-kill DOWNSCALE_50 " + me, compatOff},
            // The delayed command puts the screen back even if this app dies here.
            {"دقة الشاشة كلها", "nohup sh -c \"sleep 30; " + sizeOff + "\" >/dev/null 2>&1 & wm size "
                    + m.widthPixels / 2 + "x" + m.heightPixels / 2, sizeOff},
        };
        Shell.asAdb(modeOff + "; " + compatOff);
        int[] normal = probe();
        onLine("  عادي: عرض " + normal[0] + "، ‏" + normal[1] + " إطار/ث");
        for (String[] way : ways) {
            try {
                String said = Shell.asAdb(way[1]).replace("\n", " | ");
                Thread.sleep(1000);
                int[] now = probe();
                onLine((now[0] < normal[0] * 0.75 ? "✅ " : "❌ ") + way[0] + ": عرض " + now[0] + "، ‏" + now[1] + " إطار/ث");
                onLine("    رد النظام: " + (said.isEmpty() ? "(قُبل بلا رسالة)" : said));
            } finally {
                Shell.asAdb(way[2]);
            }
        }
    }

    private void checkApis() throws Exception {
        Map<String, Map<String, String>> stats = Games.gpuStats(Shell.asAdb("dumpsys gpu"));
        int vulkan = 0, gl = 0, unknown = 0;
        for (ApplicationInfo a : getPackageManager().getInstalledApplications(0)) {
            if (!isGame(a) || isSystem(a) || a.packageName.equals(getPackageName())) continue;
            Map<String, String> game = stats.get(a.packageName);
            String api = Games.api(game);
            if (api == null) { unknown++; continue; }
            if (api.startsWith("Vulkan")) vulkan++; else gl++;
            onLine("  • " + getPackageManager().getApplicationLabel(a) + ": " + api + "، التعريف: ‏" + ("0".equals(game.get("driverVersionCode")) ? "المدمج" : "إصدار " + game.get("driverVersionCode")));
        }
        onLine("  Vulkan: " + vulkan + "، ‏OpenGL فقط: " + gl + "، بلا سجل: " + unknown + " (افتح اللعبة ثم أعد هذا الاختبار).");
        if (vulkan + gl == 0) onLine(OPEN + "لا سجل لأي لعبة.");
        else onLine(gl > 0 ? TRUE + "من ألعابك ما لا يستخدم Vulkan، فلا يفيده تعريفنا أصلاً."
                : FALSE + "كل ألعابك المسجلة تستخدم Vulkan.");
    }

    /** Android itself can give an app one of the vendor's own driver packages, if a setting names that app. */
    private void checkOfficialDrivers() throws Exception {
        onLine("  إعدادات النظام: " + Shell.asAdb("settings list global | grep updatable_driver").replace("\n", " | "));
        String[] names = {"المدمج", "حزمة الألعاب", "الحزمة التجريبية"};
        String[] keys = {"updatable_driver_production_opt_out_apps", "updatable_driver_production_opt_in_apps",
                "updatable_driver_prerelease_opt_in_apps"};
        String[] used = new String[3]; // driver files, as loaded
        List<Map<String, Double>> best = new ArrayList<>();
        for (int i = 0; i < 3; i++) best.add(new LinkedHashMap<>());
        for (int i = 1; i < 3; i++) {
            String pkg = Shell.asAdb("getprop ro.gfx.driver." + (i - 1));
            try {
                PackageInfo p = getPackageManager().getPackageInfo(pkg, PackageManager.GET_META_DATA);
                List<String> libraries = Games.libraries(Arrays.asList(new File(p.applicationInfo.sourceDir)));
                String[] unpacked = p.applicationInfo.nativeLibraryDir == null ? null : new File(p.applicationInfo.nativeLibraryDir).list();
                if (unpacked != null) libraries.addAll(Arrays.asList(unpacked));
                libraries.remove("");
                onLine("  " + names[i] + ": ‏" + pkg + " " + p.versionName + "، ‏SDK " + p.applicationInfo.targetSdkVersion + "، بُنيت: "
                        + (p.applicationInfo.metaData == null ? "؟" : p.applicationInfo.metaData.getString("com.android.graphics.driver.build_time"))
                        + "، مكتباتها: " + libraries);
                if (libraries.stream().noneMatch(l -> l.startsWith("vulkan.") || l.startsWith("libGLESv2"))) {
                    onLine(FALSE + "يمكن التبديل إلى " + names[i] + ": الحزمة بلا مكتبة تعريف.");
                    names[i] = null;
                }
            } catch (PackageManager.NameNotFoundException e) {
                names[i] = null;
                onLine("  لا توجد حزمة في ro.gfx.driver." + (i - 1));
            }
        }
        if (names[1] == null && names[2] == null) return;
        for (int round = 0; round < ROUNDS; round++)
            for (int k = 0; k < 3; k++) {
                int i = round % 2 == 0 ? k : 2 - k; // so that heat does not favour one of them
                if (names[i] == null) continue;
                onLine("== جولة " + (round + 1) + "/" + ROUNDS + ": " + names[i]);
                List<String> table = benchWith(keys[i]);
                for (String line : table) {
                    if (round == 0 && (line.startsWith("OpenGL: ") || line.contains(" | Vulkan ") || line.startsWith(ProbeActivity.LIBRARIES)))
                        onLine("  " + line);
                    if (line.startsWith(ProbeActivity.LIBRARIES)) used[i] = line;
                    if (line.contains("فحص الصحة: ") && !line.contains("10/10") || line.contains("خطأ") || line.contains("تعذر"))
                        onLine("⚠ " + line.trim());
                }
                Map<String, Double> times = Games.times(table);
                if (times.isEmpty()) { onLine("⚠ لم تكتمل الجولة. آخر سطر: " + (table.isEmpty() ? "" : table.get(table.size() - 1))); continue; }
                Games.keepBest(best.get(i), times);
                Thread.sleep(REST_MS);
            }
        onLine("");
        for (int i = 1; i < 3; i++) {
            if (names[i] == null || best.get(0).isEmpty() || best.get(i).isEmpty()) continue;
            if (used[i] == null || used[i].equals(used[0])) { onLine(FALSE + names[i] + ": لم يبدّل النظام التعريف."); continue; }
            int faster = 0, equal = 0, slower = 0;
            onLine("  " + names[i] + " مقابل المدمج (أفضل جولة، ms):");
            for (Map.Entry<String, Double> t : best.get(i).entrySet()) {
                Double base = best.get(0).get(t.getKey());
                if (base == null) continue;
                long gain = Math.round((base / t.getValue() - 1) * 100);
                if (gain >= 3) faster++; else if (gain <= -3) slower++; else equal++;
                onLine("    " + t.getKey() + ": " + t.getValue() + " مقابل " + base
                        + (gain >= 3 ? "، أسرع " + gain + "%" : gain <= -3 ? "، أبطأ " + -gain + "%" : "، متعادل"));
            }
            onLine((faster > slower ? TRUE : FALSE) + names[i] + " أسرع إجمالاً من المدمج: أسرع في " + faster
                    + "، متعادل في " + equal + "، أبطأ في " + slower + ".");
        }
    }

    /** Names this app in one driver setting, runs the benchmark in a new process, and restores the setting. */
    private List<String> benchWith(String key) throws Exception {
        String me = getPackageName(), old = Shell.asAdb("settings get global " + key);
        List<String> apps = new ArrayList<>(Arrays.asList(old.equals("null") ? new String[0] : old.split(",")));
        apps.removeAll(Arrays.asList(me, ""));
        String restore = apps.isEmpty() && (old.equals("null") || old.equals(me)) ? "settings delete global " + key
                : "settings put global " + key + " \"" + String.join(",", apps) + "\"";
        apps.add(me);
        File result = ProbeActivity.bench(this);
        result.delete();
        try {
            Shell.asAdb("settings put global " + key + " \"" + String.join(",", apps) + "\"");
            Thread.sleep(1000); // running processes hear of a changed setting a little later
            startActivity(new Intent(this, ProbeActivity.class).putExtra(ProbeActivity.BASE, screen()));
            long moved = System.currentTimeMillis();
            for (long size = 0; !read(result).endsWith(ProbeActivity.END) && System.currentTimeMillis() - moved < SILENT_MS; Thread.sleep(300))
                if (result.length() != size) { size = result.length(); moved = System.currentTimeMillis(); }
        } finally {
            Shell.asAdb(restore);
        }
        Thread.sleep(1500); // its process has to be gone before the next start
        return Arrays.asList(read(result).split("\n"));
    }

    /** Width and frame rate that a freshly started process of this app gets. */
    private int[] probe() throws Exception {
        File result = ProbeActivity.result(this);
        result.delete();
        startActivity(new Intent(this, ProbeActivity.class));
        for (int i = 0; i < 120 && !result.exists(); i++) Thread.sleep(100);
        if (!result.exists()) throw new IOException("لم تعمل شاشة التجربة");
        String[] v = read(result).trim().split(" ");
        Thread.sleep(1500); // its process has to be gone before the next start
        return new int[] {Integer.parseInt(v[0]), Integer.parseInt(v[1])};
    }

    // ---- helpers ----

    static boolean isSystem(ApplicationInfo a) { return (a.flags & ApplicationInfo.FLAG_SYSTEM) != 0; }

    static boolean isGame(ApplicationInfo a) {
        return "0".equals(field(ApplicationInfo.class, a, "category")) || (a.flags & ApplicationInfo.FLAG_IS_GAME) != 0;
    }

    /** Fields newer than the platform this app is compiled against. */
    private static String field(Class<?> type, Object from, String name) {
        try { return String.valueOf(type.getField(name).get(from)); } catch (ReflectiveOperationException e) { return ""; }
    }

    private boolean requiresVulkan(ApplicationInfo a) {
        try {
            PackageInfo p = getPackageManager().getPackageInfo(a.packageName, PackageManager.GET_CONFIGURATIONS);
            if (p.reqFeatures != null)
                for (FeatureInfo f : p.reqFeatures)
                    if (f.name != null && f.name.startsWith("android.hardware.vulkan")
                            && (f.flags & FeatureInfo.FLAG_REQUIRED) != 0) return true;
        } catch (PackageManager.NameNotFoundException ignored) {
            // Removed while the list was being read.
        }
        return false;
    }

    /** What the game says about Android's game modes, as "name=value" pairs; empty if it says nothing. */
    private String modeConfig(ApplicationInfo a) {
        int id = a.metaData == null ? 0 : a.metaData.getInt("android.game_mode_config");
        if (id == 0) return "";
        StringBuilder s = new StringBuilder();
        try (XmlResourceParser x = getPackageManager().getXml(a.packageName, id, a)) {
            for (int e = x == null ? XmlPullParser.END_DOCUMENT : x.next(); e != XmlPullParser.END_DOCUMENT; e = x.next())
                if (e == XmlPullParser.START_TAG)
                    for (int i = 0; i < x.getAttributeCount(); i++)
                        s.append(s.length() > 0 ? " " : "").append(x.getAttributeName(i)).append('=').append(x.getAttributeValue(i));
        } catch (Exception e) {
            return "";
        }
        return s.toString();
    }

    /** Screen width relative to the 1440 pixels that the measurements were written for. */
    private float screen() {
        DisplayMetrics m = new DisplayMetrics();
        getWindowManager().getDefaultDisplay().getRealMetrics(m);
        return Math.min(m.widthPixels, m.heightPixels) / 1440f;
    }

    /** Unpacks a separate copy of our driver: the linker loads each path once. */
    private File driver(String copy) throws IOException {
        File dir = new File(getFilesDir(), "driver-" + copy), lib = new File(dir, "vulkan.adreno.so");
        dir.mkdirs();
        lib.delete();
        try (ZipInputStream zip = new ZipInputStream(getAssets().open("driver.zip"))) {
            for (ZipEntry e; (e = zip.getNextEntry()) != null; )
                if (e.getName().equals(lib.getName())) Files.copy(zip, lib.toPath());
        }
        lib.setReadOnly();
        return lib;
    }

    private File log() { return new File(getFilesDir(), "results.txt"); }

    /** Everything but the progress lines. */
    private String results() {
        StringBuilder s = new StringBuilder();
        for (String line : out.getText().toString().split("\n"))
            if (!line.startsWith("  … ")) s.append(line).append('\n');
        return s.toString();
    }

    static String read(File f) {
        try { return new String(Files.readAllBytes(f.toPath()), "UTF-8"); } catch (IOException e) { return ""; }
    }

    private static String firstLine(String s) { return s.split("\n")[0]; }

    /** Called from native code too. Every line is saved at once, so a crash keeps the log. */
    void onLine(String line) {
        lines.add(line);
        if (line.startsWith("SCALE")) return; // read by checkScale
        if (line.startsWith("== ") || line.startsWith("===== ")) {
            Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (b != null) line += "  [" + b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0 + "°]";
        }
        final String text = line + "\n";
        try (FileOutputStream o = new FileOutputStream(log(), true)) {
            o.write(text.getBytes("UTF-8"));
        } catch (IOException ignored) {
            // The screen still shows the line.
        }
        runOnUiThread(() -> {
            out.append(text);
            scroll.post(() -> scroll.fullScroll(View.FOCUS_DOWN));
        });
    }

    @Override
    public void onBackPressed() {
        if (running) toast("الفحص يعمل، انتظر حتى ينتهي");
        else super.onBackPressed();
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
}
