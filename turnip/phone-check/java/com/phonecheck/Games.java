package com.phonecheck;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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

    /** "Vulkan", "OpenGL", "both" or null when the phone did not say. */
    static String api(Map<String, String> stats) {
        if (stats == null || !stats.containsKey("createdVulkanSwapchain")) return null; // older Android
        boolean vk = "1".equals(stats.get("createdVulkanSwapchain")), gl = "1".equals(stats.get("createdGlesContext"));
        return vk && gl ? "Vulkan وOpenGL" : vk ? "Vulkan" : gl ? "OpenGL" : null;
    }
}
