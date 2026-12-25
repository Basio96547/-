package com.phonecheck;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.lang.reflect.Method;
import rikka.shizuku.Shizuku;

/** Runs commands, either as this app or with the ADB rights that Shizuku lends. */
final class Shell {
    static String asApp(String command) throws Exception {
        return output(new ProcessBuilder("sh", "-c", limited(command)).start());
    }

    /** Shizuku keeps newProcess private in favour of a service; for one-line commands it is enough. */
    static String asAdb(String command) throws Exception {
        Method m = Shizuku.class.getDeclaredMethod("newProcess", String[].class, String[].class, String.class);
        m.setAccessible(true);
        return output((Process) m.invoke(null, new String[] {"sh", "-c", limited(command)}, null, null));
    }

    private static String limited(String command) {
        return "timeout 15 sh -c '" + command + "' 2>&1";
    }

    private static String output(Process p) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        InputStream in = p.getInputStream();
        byte[] buf = new byte[8192];
        for (int n; (n = in.read(buf)) > 0; ) b.write(buf, 0, n);
        p.waitFor();
        return b.toString("UTF-8").trim();
    }
}
