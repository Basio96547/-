package com.phonecheck;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/** What can be learned about a game from outside. No Android classes, so it runs on a desktop too. */
final class Games {
    private static final String[][] ENGINES = {
        {"libunity.so", "Unity"}, {"libUE4.so", "Unreal"}, {"libUnreal.so", "Unreal"},
        {"libgodot_android.so", "Godot"}, {"libcocos2d", "Cocos"}, {"libcocos.so", "Cocos"},
    };

    /** Names of the 64-bit libraries packed in the APK files. */
    static List<String> libraries(List<File> apks) {
        List<String> found = new ArrayList<>();
        for (File apk : apks) {
            try (ZipFile zip = new ZipFile(apk)) {
                for (ZipEntry e : Collections.list(zip.entries()))
                    if (e.getName().startsWith("lib/arm64-v8a/"))
                        found.add(e.getName().substring("lib/arm64-v8a/".length()));
            } catch (IOException ignored) {
                // An APK that cannot be read adds nothing.
            }
        }
        return found;
    }

    static String engine(List<String> libraries) {
        for (String[] e : ENGINES)
            for (String lib : libraries)
                if (lib.startsWith(e[0])) return e[1];
        return "محرك غير معروف";
    }

    /** Package name to its block of key/value lines in the output of "dumpsys gpu". */
    static Map<String, Map<String, String>> gpuStats(String dump) {
        Map<String, Map<String, String>> apps = new HashMap<>();
        Map<String, String> now = null;
        for (String line : dump.split("\n")) {
            int cut = line.indexOf('=') >= 0 ? line.indexOf('=') : line.indexOf(':');
            if (cut < 0) continue;
            String key = line.substring(0, cut).trim(), value = line.substring(cut + 1).trim();
            if (key.equals("appPackageName")) {
                now = apps.get(value);
                if (now == null) apps.put(value, now = new HashMap<>());
            } else if (now != null && !(now.containsKey(key) && value.equals("0"))) {
                now.put(key, value);
            }
        }
        return apps;
    }

    /** One sentence per driver of ours from the benchmark's result table. */
    static List<String> verdicts(List<String> table) {
        List<String> all = new ArrayList<>();
        String name = null, health = "لم تُفحص";
        int faster = 0, equal = 0, slower = 0;
        boolean results = false;
        for (int i = 0; i <= table.size(); i++) {
            String line = i < table.size() ? table.get(i) : "end";
            if (line.startsWith("===== ")) { results = true; continue; }
            if (!results) continue;
            if (!line.startsWith(" ")) { // the next driver starts here
                if (name != null) all.add(name + ": الصحة " + health + "، أسرع من تعريف الجوال في " + faster
                        + "، متعادل في " + equal + "، أبطأ في " + slower);
                name = line.startsWith("تعريفنا") ? line : null;
                health = "لم تُفحص";
                faster = equal = slower = 0;
            } else if (line.contains("فحص الصحة: ")) health = line.substring(line.indexOf(": ") + 2).split("\\s")[0];
            else if (line.contains("  أسرع ")) faster++;
            else if (line.contains("  أبطأ ")) slower++;
            else if (line.contains("نفس الأول")) equal++;
        }
        return all;
    }

    /** Test name to time in ms, from the result table of a benchmark that ran one driver. */
    static Map<String, Double> times(List<String> table) {
        Map<String, Double> times = new LinkedHashMap<>();
        boolean results = false;
        for (String line : table) {
            results |= line.startsWith("===== ");
            int cut = line.lastIndexOf(": "), end = line.indexOf(" (", cut);
            // "  name: 12.34 (p95 13.00)"; a name may hold ": " itself, and p95 may have words before its number
            if (!results || cut < 0 || end < 0 || !line.startsWith("  ")) continue;
            try {
                times.put(line.substring(2, cut), Double.valueOf(line.substring(cut + 2, end)));
            } catch (NumberFormatException ignored) {
                // Another kind of line.
            }
        }
        return times;
    }

    /** Keeps the best time of each test: a round slowed by heat does not count against a driver. */
    static void keepBest(Map<String, Double> best, Map<String, Double> round) {
        for (Map.Entry<String, Double> e : round.entrySet()) best.merge(e.getKey(), e.getValue(), Math::min);
    }

    /** Frames of one game: average rate, median time and the time that the slowest 1% reach, in ms. */
    static final class Frames {
        int total, median, slow;
        double fps;
    }

    /** The game's busiest surface in "dumpsys SurfaceFlinger --timestats -dump", or null if it drew nothing. */
    static Frames frames(String dump, String pkg) {
        Frames best = null, now = null;
        String[] lines = dump.split("\n");
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.startsWith("layerName = ")) now = line.contains(pkg + "/") ? new Frames() : null;
            if (now == null) continue;
            if (line.startsWith("totalFrames = ")) now.total = Integer.parseInt(line.substring(14));
            else if (line.startsWith("averageFPS = ")) now.fps = Double.parseDouble(line.substring(13));
            else if (line.startsWith("present2present histogram") && i + 1 < lines.length) {
                String[] buckets = lines[i + 1].trim().split(" "); // "16ms=1200 17ms=30", shortest first
                long count = 0, seen = 0;
                for (String b : buckets) count += Long.parseLong(b.substring(b.indexOf('=') + 1));
                for (String b : buckets) {
                    long n = Long.parseLong(b.substring(b.indexOf('=') + 1));
                    if (n == 0) continue;
                    int ms = Integer.parseInt(b.substring(0, b.indexOf("ms")));
                    if (seen * 2 < count) now.median = ms;
                    if (seen * 100 < count * 99) now.slow = ms;
                    seen += n;
                }
                if (count > 0 && (best == null || now.total > best.total)) best = now;
            }
        }
        return best;
    }

    /** Scale that Android really gave the game's process, from "dumpsys activity processes". */
    static String realScale(String dump) {
        int at = dump.indexOf("overrideInvScale=");
        if (at >= 0) return Math.round(Float.parseFloat(dump.substring(at + 17).split("[ }]")[0]) * 100) + "%";
        return dump.contains("compat={") ? "100%" : "غير معروفة";
    }

    // ---- what held the game back ----

    private static final String LOG = "/data/local/tmp/phonecheck", GPU = "/sys/class/kgsl/kgsl-3d0/", CPU = "/sys/devices/system/cpu/cpufreq/policy*/";
    private static final String SAMPLE = " echo busy $(cat " + GPU + "gpu_busy_percentage); echo clk $(cat " + GPU + "gpuclk || cat " + GPU + "devfreq/cur_freq);"
            + " echo cap $(cat " + GPU + "max_gpuclk); echo all $(cat " + GPU + "gpu_available_frequencies);"
            + " echo lim $(cat " + CPU + "scaling_max_freq); echo hw $(cat " + CPU + "cpuinfo_max_freq);"
            + " echo hot $(dumpsys thermalservice | grep -m 1 \"Thermal Status\");";
    /** The phone as it is now, with no game; the settings say what Samsung's own game and power modes are set to. */
    static final String STATE = SAMPLE + " echo ==now; dumpsys thermalservice; echo ==settings;"
            + " for t in global secure system; do settings list $t; done | grep -iE \"game|low_power|performance|thermal\" | head -n 30";
    /** One sample each 10 s. The first minute is mostly loading, so it is left out. */
    private static final int LOADING = 6;

    /**
     * Shell command that leaves a sampler running, for an hour at most or until the next one starts. The loop is
     * a program of its own: as "( … ) &" it inherits Android's shell's private copies of the output, which then
     * never closes, and Shizuku's reader waits for ever.
     */
    static String watch(String pkg, long run) {
        String loop = "n=0; while [ $n -lt 360 ] && [ \"$(cat $F.on)\" = " + run + " ]; do"
                + SAMPLE + " echo scale $(dumpsys activity processes " + pkg + " | grep -m 1 compat=);"
                + " p=$(pidof " + pkg + "); p=${p%% *}; if [ -n \"$p\" ]; then f=last; [ $n -le " + LOADING + " ] && f=first;"
                + " cat /proc/uptime /proc/$p/task/*/stat > $F.$f; fi;"
                + " n=$((n+1)); sleep 10; done";
        return "export F=" + LOG + "; rm -f $F.*; echo " + run + " > $F.on; sh -c \"" + loop.replace("\"", "\\\"").replace("$", "\\$")
                + "\" > $F.txt 2> /dev/null < /dev/null &";
    }

    /** Ends the sampler and prints what it saw. */
    static final String WATCHED = "F=" + LOG + "; rm -f $F.on; cat $F.txt; echo ==first; cat $F.first; echo ==last; cat $F.last; echo ==now;"
            + " dumpsys thermalservice; echo ==power; settings get global low_power; rm -f $F.*";

    /** The samples in words, then the likeliest reason for the frame rate. */
    static String[] load(String seen) {
        String[] part = seen.split("==(first|last|now|power)\n?", -1);
        if (part.length != 5) return new String[] {"لم يعمل الرصد أثناء اللعب.", null};
        long busy = median(part[0], "busy"), clock = median(part[0], "clk") / 1000000, cap = median(part[0], "cap") / 1000000;
        long top = largest(part[0], "all") / 1000000, limit = median(part[0], "lim") / 1000, core = median(part[0], "hw") / 1000;
        long hot = median(part[0], "hot");
        StringBuilder s = new StringBuilder("المعالج الرسومي: ").append(busy < 0 ? "غير معروف" : "مشغول " + busy + "%");
        if (clock > 0) s.append(" بتردد ").append(clock).append(top > 0 ? " من " + top : "").append(" MHz");
        String caps = course(part[0], "cap", 1000000);
        if (!caps.isEmpty()) s.append(" | سقفه مع الوقت: ").append(caps);
        Map<String, long[]> before = threads(part[1]), after = threads(part[2]);
        long span = uptime(part[2]) - uptime(part[1]), most = -1;
        String name = "";
        if (span > 1000 && !before.isEmpty())
            for (Map.Entry<String, long[]> t : after.entrySet()) {
                long[] old = before.get(t.getKey());
                long share = (t.getValue()[0] - (old == null ? 0 : old[0])) * 100 / span;
                if (share > most) { most = share; name = t.getKey().substring(t.getKey().indexOf(' ') + 1); }
            }
        s.append(" | أكثر خيط شغلاً: ").append(most < 0 ? "غير معروف" : name + " " + most + "%");
        if (limit > 0) s.append(" | سقف أسرع نواة: ").append(limit).append(" من ").append(core).append(" MHz");
        s.append(" | درجة الخنق الحراري مع الوقت: ").append(hot < 0 ? "غير معروفة" : course(part[0], "hot", 1));
        s.append(" | الحساسات: ").append(sensors(part[3]));
        boolean saving = part[4].trim().equals("1");
        if (saving) s.append(" | توفير الطاقة مفعّل");

        boolean held = cap > 0 && cap * 10 < top * 9;
        String why = busy >= 75 && held ? "المعالج الرسومي مشغول " + busy + "% لأن النظام حبسه على " + cap + " من " + top + " MHz"
                : busy >= 90 ? "المعالج الرسومي ممتلئ، فخفض الدقة يفيد"
                : most >= 85 ? "خيط واحد يملأ نواته في المعالج المركزي، فخفض الدقة لا يكفي"
                : busy < 0 || most < 0 ? "غير محسوم، لم أستطع قراءة كل الأرقام"
                : "لا المعالج الرسومي ممتلئ ولا المركزي. قد يكون في اللعبة أو النظام حد للإطارات";
        if (hot >= 2) why += "، والنظام يعلن خنقاً حرارياً";
        if (saving) why += "، وتوفير الطاقة مفعّل";
        else if (busy < 75 && held) why += "، والنظام يخفض سقف المعالج الرسومي";
        if (limit > 0 && limit * 10 < core * 9) why += "، وسقف المعالج المركزي مخفوض";
        return new String[] {s.toString(), why};
    }

    /** What STATE printed, in words: the phone, then its settings. */
    static String[] state(String seen) {
        String[] part = seen.split("==(now|settings)\n?", -1);
        if (part.length != 3) return new String[] {"لم يسمح النظام بقراءة الحالة.", ""};
        long cap = median(part[0], "cap") / 1000000, top = largest(part[0], "all") / 1000000, limit = median(part[0], "lim") / 1000;
        return new String[] {"سقف الرسومي " + (cap > 0 ? cap + " من " + top : "غير معروف") + " | سقف أسرع نواة "
                + (limit > 0 ? limit + " من " + median(part[0], "hw") / 1000 : "غير معروف") + " | درجة الخنق " + median(part[0], "hot")
                + " | الحساسات: " + sensors(part[1]), part[2].trim().replace("\n", "؛ ")};
    }

    /** Current sensors in degrees; the ones reading zero or less are not fitted. */
    private static Map<String, String> sensors(String thermal) {
        Map<String, String> heat = new TreeMap<>();
        for (String t : thermal.split("Temperature\\{mValue=")) {
            String value = t.split(",")[0];
            if (t.contains(", mName=") && value.matches("[0-9.]+") && Float.parseFloat(value) > 0)
                heat.put(t.substring(t.indexOf(", mName=") + 8).split("[,}]")[0], String.format(java.util.Locale.ROOT, "%.1f", Float.parseFloat(value)));
        }
        return heat;
    }

    /** The "key" values in the order they were seen, with how long each lasted at one sample each 10 s. */
    private static String course(String log, String key, long unit) {
        StringBuilder s = new StringBuilder();
        String last = null;
        int times = 0;
        for (String line : (log + "\n" + key + " -").split("\n")) {
            if (!line.startsWith(key + " ")) continue;
            String n = line.replaceAll("[^0-9]+", " ").trim();
            n = n.isEmpty() ? null : String.valueOf(Long.parseLong(n.substring(n.lastIndexOf(' ') + 1)) / unit);
            if (last != null && !last.equals(n)) s.append(s.length() > 0 ? " ← " : "").append(last).append(" لمدة ").append(times * 10).append(" ث");
            times = n != null && n.equals(last) ? times + 1 : 1;
            last = n;
        }
        return s.toString();
    }

    /** Scale seen while the game ran; asking after it has closed gives nothing. */
    static String scaleSeen(String seen) {
        String last = "";
        for (String line : seen.split("\n")) if (line.startsWith("scale ") && line.contains("compat={")) last = line;
        return realScale(last);
    }

    /** Median over the samples of the last number on their "key" lines (the fastest core is listed last), or -1. */
    private static long median(String log, String key) {
        List<Long> all = new ArrayList<>();
        for (String line : log.split("\n"))
            if (line.startsWith(key + " ")) {
                String[] n = line.replaceAll("[^0-9]+", " ").trim().split(" ");
                if (!n[n.length - 1].isEmpty()) all.add(Long.parseLong(n[n.length - 1]));
            }
        if (all.size() > 2 * LOADING) all = all.subList(LOADING, all.size());
        all = new ArrayList<>(all);
        Collections.sort(all);
        return all.isEmpty() ? -1 : all.get(all.size() / 2);
    }

    private static long largest(String log, String key) {
        long most = -1;
        for (String line : log.split("\n"))
            if (line.startsWith(key + " "))
                for (String n : line.split("[^0-9]+")) if (!n.isEmpty()) most = Math.max(most, Long.parseLong(n));
        return most;
    }

    /** "/proc/uptime" in hundredths of a second, the unit that thread times are in. */
    private static long uptime(String snapshot) {
        String first = snapshot.trim().split("[ \n]")[0];
        return first.matches("[0-9]+\\.[0-9]+") ? Math.round(Double.parseDouble(first) * 100) : 0;
    }

    /** "id name" of each thread to the CPU time it has used, from /proc/PID/task/ID/stat lines. */
    private static Map<String, long[]> threads(String snapshot) {
        Map<String, long[]> all = new TreeMap<>();
        for (String line : snapshot.split("\n")) {
            int open = line.indexOf('('), close = line.lastIndexOf(')');
            if (open < 1 || close < open) continue;
            String[] f = line.substring(close + 1).trim().split(" "); // f[0] is field 3, utime and stime are 14 and 15
            if (f.length > 12) all.put(line.substring(0, open).trim() + " " + line.substring(open + 1, close), new long[] {Long.parseLong(f[11]) + Long.parseLong(f[12])});
        }
        return all;
    }

    /** "Vulkan", "OpenGL", "both" or null when the phone did not say. */
    static String api(Map<String, String> stats) {
        if (stats == null || !stats.containsKey("createdVulkanSwapchain")) return null; // older Android
        boolean vk = "1".equals(stats.get("createdVulkanSwapchain")), gl = "1".equals(stats.get("createdGlesContext"));
        return vk && gl ? "Vulkan وOpenGL" : vk ? "Vulkan" : gl ? "OpenGL" : null;
    }
}
