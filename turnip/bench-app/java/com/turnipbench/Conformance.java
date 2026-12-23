package com.turnipbench;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * Runs a fixed sample of the official Vulkan tests (dEQP-VK) on several drivers.
 * Every run is a separate process, so a driver crash costs one test, not the app.
 */
final class Conformance {
    interface Log {
        void line(String text);
        void status(String text);
    }

    private static final int CHUNK = 150;
    private static final long STALL_MS = 60000;
    private static final int STALLS_MAX = 5;
    private static final int CONFIRM_MAX = 40, CONFIRM_RUNS = 3, LIST_MAX = 30;

    private static final class Driver {
        final String name, lib;
        final Map<String, String> results = new HashMap<String, String>();
        String broken; // why this driver could not start or continue
        int stalls;

        Driver(String name, String lib) { this.name = name; this.lib = lib; }
    }

    /** What one process reported before it ended. */
    private static final class Attempt {
        final Map<String, String> results = new HashMap<String, String>();
        final StringBuilder head = new StringBuilder();
        String current; // started but without a result
        boolean stalled;
        int exit;
    }

    private final File program, shim, hardware, dir;
    private final Log log;

    /** dir holds the lists of cases and the data files of the tests. */
    Conformance(File libs, File dir, Log log) {
        program = new File(libs, "libdeqp-vk.so");
        shim = new File(libs, "libturnip-shim.so");
        hardware = new File(libs, "libhardware.so");
        this.dir = dir;
        this.log = log;
    }

    /** list is a file in dir. lib null means the phone's own driver. ours and clean index names. */
    void run(String title, String list, List<String> names, List<String> libs, int ours, int clean, long budgetMs) throws IOException {
        List<Driver> drivers = new ArrayList<Driver>();
        for (int i = 0; i < names.size(); i++) drivers.add(new Driver(names.get(i), libs.get(i)));
        List<String> cases = readCases(list);
        long start = System.currentTimeMillis();
        int used = 0;
        while (used < cases.size() && System.currentTimeMillis() - start < budgetMs) {
            List<String> chunk = cases.subList(used, Math.min(used + CHUNK, cases.size()));
            for (Driver d : drivers) {
                log.status(title + ": " + used + " من " + cases.size() + " — " + d.name);
                runCases(d, chunk);
            }
            used += chunk.size();
        }
        log.line("===== " + title + " (dEQP): " + used + " اختبار لكل درايفر =====");
        for (Driver d : drivers) {
            if (d.broken != null) log.line("⚠ " + d.name + ": " + d.broken);
            TreeMap<String, Integer> count = new TreeMap<String, Integer>();
            for (String r : d.results.values()) count.put(r, count.containsKey(r) ? count.get(r) + 1 : 1);
            log.line(d.name + ": " + count);
        }
        compare(drivers, drivers.get(ours), drivers.get(clean), cases.subList(0, used));
        log.status("");
    }

    private void compare(List<Driver> drivers, Driver ours, Driver clean, List<String> cases) throws IOException {
        if (ours.broken != null) return;
        // Repeat every case where the drivers disagree: some tests are not stable.
        List<String> differ = new ArrayList<String>();
        for (String c : cases) if (disagree(ours, clean, c)) differ.add(c);
        int again = differ.size();
        for (String c : cases)
            for (Driver d : drivers)
                if (!differ.contains(c) && disagree(ours, d, c)) differ.add(c);
        int total = differ.size();
        if (total > CONFIRM_MAX) differ = new ArrayList<String>(differ.subList(0, CONFIRM_MAX));
        Map<Driver, Map<String, Integer>> failures = new HashMap<Driver, Map<String, Integer>>();
        for (Driver d : drivers) {
            Map<String, Integer> f = new HashMap<String, Integer>();
            for (int i = 0; d.broken == null && i < CONFIRM_RUNS; i++) {
                log.status("إعادة " + differ.size() + " اختبار مختلف (" + (i + 1) + "/" + CONFIRM_RUNS + ") — " + d.name);
                Driver repeat = new Driver(d.name, d.lib);
                runCases(repeat, differ);
                for (String c : differ)
                    if (bad(repeat.results.get(c))) f.put(c, f.containsKey(c) ? f.get(c) + 1 : 1);
            }
            failures.put(d, f);
        }
        log.line("اختلاف نتيجتنا عن " + clean.name + ": " + again + "، وعن أي درايفر: " + total);
        for (String c : differ) {
            StringBuilder s = new StringBuilder("  ").append(c.replace("dEQP-VK.", "")).append(" |");
            for (Driver d : drivers) {
                Integer n = failures.get(d).get(c);
                s.append(' ').append(d.broken != null ? "—" : d.results.get(c) + "،فشل " + (n == null ? 0 : n) + "/" + CONFIRM_RUNS).append(" |");
            }
            log.line(s.toString());
        }
        int shown = 0, both = 0;
        for (String c : cases) {
            if (!bad(ours.results.get(c)) || differ.contains(c)) continue;
            both++;
            if (shown++ < LIST_MAX) log.line("  يفشل عند الجميع: " + c.replace("dEQP-VK.", "") + " (" + ours.results.get(c) + ")");
        }
        if (both > LIST_MAX) log.line("  … والمجموع " + both);
    }

    private static boolean disagree(Driver a, Driver b, String c) {
        return b.broken == null && bad(a.results.get(c)) != bad(b.results.get(c));
    }

    private static boolean bad(String result) {
        return !("Pass".equals(result) || "NotSupported".equals(result) || "QualityWarning".equals(result)
                || "CompatibilityWarning".equals(result) || "Waiver".equals(result) || "NotRun".equals(result));
    }

    private void runCases(Driver d, Collection<String> cases) throws IOException {
        LinkedHashSet<String> left = new LinkedHashSet<String>(cases);
        while (d.broken == null && !left.isEmpty()) {
            Attempt a = execute(d, left);
            d.results.putAll(a.results);
            left.removeAll(a.results.keySet());
            if (a.current != null) {
                d.results.put(a.current, a.stalled ? "Timeout" : "Crash");
                left.remove(a.current);
                if (a.stalled && ++d.stalls == STALLS_MAX) d.broken = "توقفت بلا رد " + STALLS_MAX + " مرات";
            } else if (a.results.isEmpty()) {
                if (d.results.isEmpty()) d.broken = "exit " + a.exit + ": " + a.head;
                for (String c : left) d.results.put(c, "NotRun");
                return;
            }
        }
    }

    private Attempt execute(Driver d, Collection<String> cases) throws IOException {
        File list = new File(dir, "run.txt");
        FileOutputStream o = new FileOutputStream(list);
        try {
            StringBuilder s = new StringBuilder();
            for (String c : cases) s.append(c).append('\n');
            o.write(s.toString().getBytes("UTF-8"));
        } finally { o.close(); }
        List<String> command = new ArrayList<String>();
        command.add(program.getPath());
        command.add("--deqp-caselist-file=" + list.getPath());
        command.add("--deqp-archive-dir=" + dir.getPath());
        command.add("--deqp-log-filename=/dev/null");
        command.add("--deqp-log-images=disable");
        command.add("--deqp-log-shader-sources=disable");
        command.add("--deqp-log-flush=disable");
        command.add("--deqp-shadercache=disable");
        command.add("--deqp-surface-type=fbo");
        if (d.lib != null) command.add("--deqp-vk-library-path=" + shim.getPath());
        ProcessBuilder b = new ProcessBuilder(command).directory(dir).redirectErrorStream(true);
        if (d.lib != null) {
            b.environment().put("TURNIP_LIB", d.lib);
            b.environment().put("TURNIP_HARDWARE", hardware.getPath());
            b.environment().put("MESA_SHADER_CACHE_DISABLE", "true");
        }
        Attempt a = new Attempt();
        Process p;
        try {
            p = b.start();
        } catch (IOException e) {
            a.head.append(e.getMessage());
            a.exit = -1;
            return a;
        }
        BufferedReader in = new BufferedReader(new InputStreamReader(p.getInputStream(), "UTF-8"));
        try {
            // Polls instead of blocking: a process stuck in the kernel cannot be waited for.
            long lastOutput = System.currentTimeMillis();
            while (true) {
                boolean ended = ended(p); // asked first, so its last lines are still read
                if (!in.ready()) {
                    if (ended) { a.exit = p.exitValue(); break; }
                    if (System.currentTimeMillis() - lastOutput > STALL_MS) {
                        a.stalled = true;
                        p.destroy();
                        break;
                    }
                    try { Thread.sleep(5); } catch (InterruptedException e) { break; }
                    continue;
                }
                String line = in.readLine();
                if (line == null) continue;
                lastOutput = System.currentTimeMillis();
                if (line.startsWith("Test case '")) {
                    a.current = line.substring(11, line.indexOf('\'', 11));
                } else if (a.current != null && line.matches("  [A-Z][A-Za-z]+ \\(.*")) {
                    a.results.put(a.current, line.substring(2, line.indexOf(" (")));
                    a.current = null;
                } else if (a.head.length() < 400 && a.results.isEmpty()) {
                    a.head.append(line).append(" / ");
                }
            }
        } finally { in.close(); }
        return a;
    }

    private static boolean ended(Process p) {
        try {
            p.exitValue();
            return true;
        } catch (IllegalThreadStateException e) {
            return false;
        }
    }

    private List<String> readCases(String list) throws IOException {
        List<String> cases = new ArrayList<String>();
        BufferedReader in = new BufferedReader(new InputStreamReader(
                new FileInputStream(new File(dir, list)), "UTF-8"));
        try {
            for (String line; (line = in.readLine()) != null; ) if (line.length() > 0) cases.add(line);
        } finally { in.close(); }
        return cases;
    }
}
