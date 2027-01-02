import com.shababelmasih.app.AssetServer;
import com.shababelmasih.app.AssetSource;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;

/** Desktop harness: serves a directory with the exact AssetServer the APK uses. */
public final class TestServer {
    public static void main(String[] args) throws Exception {
        final File root = new File(args[0]);
        String base = args.length > 1 ? args[1] : null;
        AssetSource src = new AssetSource() {
            public InputStream open(String path) throws IOException {
                File f = new File(root, path);
                if (!f.isFile()) return null;
                return new FileInputStream(f);
            }
        };
        String inject = "<script>window.__INJECTED=1;</script>";
        if (args.length > 2) {
            java.nio.file.Path ip = java.nio.file.Paths.get(args[2]);
            inject = new String(java.nio.file.Files.readAllBytes(ip), "UTF-8");
        }
        java.io.File local = args.length > 3 ? new java.io.File(args[3]) : null;
        AssetServer s = new AssetServer(src, local, base, new AssetServer.Logger() {
            public void warn(String m) { System.out.println("SRV " + m); }
        }, "app.html", inject);
        Thread t = new Thread(s, "srv");
        t.setDaemon(true);
        t.start();
        System.out.println("PORT=" + s.getPort());
        System.out.flush();
        Thread.sleep(Long.MAX_VALUE);
    }
}
