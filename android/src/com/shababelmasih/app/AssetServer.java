package com.shababelmasih.app;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.Locale;

/**
 * Tiny loopback HTTP server that serves the app's own files to the WebView.
 *
 * Why a real server instead of file:// : an http origin on 127.0.0.1 counts as a secure
 * context in Chromium, so fetch(), Cache Storage, service workers and DecompressionStream
 * behave exactly as they do on the web, while nothing leaves the device.
 *
 * Plain Java on purpose: no android.* imports, so the very same class is compiled and
 * exercised by the desktop test harness in android/test.
 */
public final class AssetServer implements Runnable {

    public interface Logger { void warn(String message); }

    /** Paths that are too big to ship are streamed from the live site instead. */
    private static final String[] MEDIA_PREFIXES = {"a/", "au/", "audio/", "d/"};

    private final AssetSource source;
    private final java.io.File localRoot;
    private final ServerSocket socket;
    private final String[] fallbackBases;
    private volatile int hostIdx = 0;
    private volatile long lastProbe = 0L;
    private final Logger log;
    private final byte[] index;
    private volatile boolean running = true;

    public AssetServer(AssetSource source, java.io.File localRoot, String fallbackBase, Logger log, String indexName, String inject) throws IOException {
        this(source, localRoot, fallbackBase == null ? null : new String[]{fallbackBase}, log, indexName, inject);
    }

    public AssetServer(AssetSource source, java.io.File localRoot, String[] fallbackBases, Logger log, String indexName, String inject) throws IOException {
        this.source = source;
        this.localRoot = localRoot;
        if (fallbackBases == null || fallbackBases.length == 0) {
            this.fallbackBases = null;
        } else {
            String[] norm = new String[fallbackBases.length];
            for (int i = 0; i < fallbackBases.length; i++) {
                String b = fallbackBases[i];
                norm[i] = b.endsWith("/") ? b : b + "/";
            }
            this.fallbackBases = norm;
        }
        this.log = log;
        byte[] raw = read(source.open(indexName));
        this.index = (inject == null || raw == null) ? raw : inject(raw, inject);
        this.socket = new ServerSocket(0, 64, InetAddress.getByName("127.0.0.1"));
    }

    public int getPort() { return socket.getLocalPort(); }

    public void stop() {
        running = false;
        try { socket.close(); } catch (Throwable ignored) { }
    }

    /** بيختار أول هوست بيرد؛ الفحص مرة كل 5 دقايق ومحفوظ. */
    private String liveBase() {
        String[] bases = fallbackBases;
        if (bases == null || bases.length == 0) return "";
        if (bases.length == 1) return bases[0];
        long now = System.currentTimeMillis();
        if (now - lastProbe < 300000L) return bases[hostIdx];
        int pick = -1;
        for (int i = 0; i < bases.length; i++) {
            if (probe(bases[i])) { pick = i; break; }
        }
        hostIdx = pick < 0 ? 0 : pick;
        lastProbe = now;
        if (log != null) log.warn("host " + bases[hostIdx]);
        return bases[hostIdx];
    }

    private boolean probe(String base) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new java.net.URL(base + "app.html").openConnection();
            c.setRequestMethod("HEAD");
            c.setConnectTimeout(1200);
            c.setReadTimeout(1200);
            c.setInstanceFollowRedirects(true);
            int code = c.getResponseCode();
            return code == 200 || code == 206;
        } catch (Throwable t) {
            return false;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    public void run() {
        while (running) {
            Socket client;
            try {
                client = socket.accept();
            } catch (IOException e) {
                break;
            }
            final Socket c = client;
            Thread t = new Thread(new Runnable() {
                public void run() { handle(c); }
            }, "asset-request");
            t.setDaemon(true);
            t.start();
        }
    }

    // ------------------------------------------------------------------ request

    private void handle(Socket client) {
        OutputStream out = null;
        try {
            client.setSoTimeout(30000);
            InputStream in = new BufferedInputStream(client.getInputStream(), 16384);
            String requestLine = readLine(in);
            if (requestLine == null) return;
            String[] parts = requestLine.split(" ");
            if (parts.length < 2) return;

            String method = parts[0].toUpperCase(Locale.US);
            String target = parts[1];
            String range = null;
            String line;
            while ((line = readLine(in)) != null) {
                if (line.length() == 0) break;
                int colon = line.indexOf(':');
                if (colon > 0 && line.substring(0, colon).trim().equalsIgnoreCase("range")) {
                    range = line.substring(colon + 1).trim();
                }
            }

            boolean head = method.equals("HEAD");
            out = client.getOutputStream();
            if (!method.equals("GET") && !head) {
                out.write(("HTTP/1.1 405 Method Not Allowed\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
                out.flush();
                return;
            }

            String path = clean(target);
            if (path == null) {
                simple(out, head, 400, "Bad Request", "text/plain; charset=utf-8", "400");
                return;
            }

            byte[] data = null;
            if (path.equals("app.html")) {
                data = index;
            } else {
                InputStream asset = null;
                try {
                    asset = source.open(path);
                } catch (Throwable ignored) { }
                if (asset != null) data = read(asset);
                if (data == null && localRoot != null) {
                    java.io.File f = new java.io.File(localRoot, path);
                    if (f.isFile() && f.length() > 0) {
                        try { data = read(new java.io.FileInputStream(f)); } catch (Throwable ignored) { }
                    }
                }
            }

            if (data == null) {
                if (fallbackBases != null && isMedia(path)) {
                    String location = liveBase() + path;
                    if (log != null) log.warn("302 " + path);
                    out.write(("HTTP/1.1 302 Found\r\nLocation: " + location
                            + "\r\nContent-Length: 0\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
                    out.flush();
                    return;
                }
                if (log != null) log.warn("404 " + path);
                simple(out, head, 404, "Not Found", "text/plain; charset=utf-8", "404 " + path);
                return;
            }

            long start = 0;
            long end = data.length - 1;
            boolean partial = false;
            if (range != null && range.startsWith("bytes=")) {
                long[] r = parseRange(range.substring(6), data.length);
                if (r != null) { start = r[0]; end = r[1]; partial = true; }
            }
            int length = (int) (end - start + 1);

            StringBuilder h = new StringBuilder(256);
            h.append(partial ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
            h.append("Content-Type: ").append(mime(path)).append("\r\n");
            h.append("Content-Length: ").append(length).append("\r\n");
            h.append("Accept-Ranges: bytes\r\n");
            if (partial) {
                h.append("Content-Range: bytes ").append(start).append('-').append(end)
                 .append('/').append(data.length).append("\r\n");
            }
            h.append("Cache-Control: no-store\r\n");
            h.append("Connection: close\r\n\r\n");
            out.write(h.toString().getBytes("UTF-8"));
            if (!head) out.write(data, (int) start, length);
            out.flush();
        } catch (Throwable t) {
            if (log != null) log.warn("http: " + t);
        } finally {
            try { if (out != null) out.close(); } catch (Throwable ignored) { }
            try { client.close(); } catch (Throwable ignored) { }
        }
    }

    /** "/data/w/card_1.js?v=2" -> "data/w/card_1.js"; null when the path escapes the root. */
    static String clean(String target) {
        String path = target;
        int q = path.indexOf('?');
        if (q >= 0) path = path.substring(0, q);
        int hash = path.indexOf('#');
        if (hash >= 0) path = path.substring(0, hash);
        path = urlDecode(path);
        while (path.startsWith("/")) path = path.substring(1);
        if (path.length() == 0) path = "app.html";
        if (path.contains("..") || path.startsWith(".")) return null;
        return path;
    }

    static boolean isMedia(String path) {
        for (String p : MEDIA_PREFIXES) if (path.startsWith(p)) return true;
        return false;
    }

    static String mime(String path) {
        String p = path.toLowerCase(Locale.US);
        if (p.endsWith(".html") || p.endsWith(".htm")) return "text/html; charset=utf-8";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "application/javascript; charset=utf-8";
        if (p.endsWith(".json")) return "application/json; charset=utf-8";
        if (p.endsWith(".css")) return "text/css; charset=utf-8";
        if (p.endsWith(".mp4") || p.endsWith(".m4v")) return "video/mp4";
        if (p.endsWith(".webm")) return "video/webm";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".m4a")) return "audio/mp4";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".ogg")) return "audio/ogg";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".ico")) return "image/x-icon";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".woff")) return "font/woff";
        if (p.endsWith(".ttf")) return "font/ttf";
        if (p.endsWith(".otf")) return "font/otf";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".txt")) return "text/plain; charset=utf-8";
        if (p.endsWith(".gz")) return "application/gzip";
        return "application/octet-stream";
    }

    static long[] parseRange(String spec, int total) {
        try {
            int dash = spec.indexOf('-');
            if (dash < 0) return null;
            String a = spec.substring(0, dash).trim();
            String b = spec.substring(dash + 1).trim();
            int comma = b.indexOf(',');
            if (comma >= 0) b = b.substring(0, comma).trim();
            long start;
            long end;
            if (a.length() == 0) {
                long n = Long.parseLong(b);
                if (n <= 0) return null;
                start = Math.max(0, total - n);
                end = total - 1;
            } else {
                start = Long.parseLong(a);
                end = b.length() == 0 ? total - 1 : Long.parseLong(b);
            }
            if (start < 0 || start >= total) return null;
            if (end >= total) end = total - 1;
            if (end < start) return null;
            return new long[]{start, end};
        } catch (Throwable t) {
            return null;
        }
    }

    static String urlDecode(String s) {
        if (s.indexOf('%') < 0) return s;
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream(s.length());
            for (int i = 0; i < s.length(); i++) {
                char c = s.charAt(i);
                if (c == '%' && i + 2 < s.length()) {
                    bos.write(Integer.parseInt(s.substring(i + 1, i + 3), 16));
                    i += 2;
                } else {
                    bos.write(String.valueOf(c).getBytes("UTF-8"));
                }
            }
            return new String(bos.toByteArray(), "UTF-8");
        } catch (Throwable t) {
            return s;
        }
    }

    private static void simple(OutputStream out, boolean head, int code, String reason, String type, String body) throws IOException {
        byte[] bytes = body.getBytes("UTF-8");
        out.write(("HTTP/1.1 " + code + " " + reason + "\r\nContent-Type: " + type
                + "\r\nContent-Length: " + bytes.length + "\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
        if (!head) out.write(bytes);
        out.flush();
    }

    private static byte[] inject(byte[] html, String snippet) {
        try {
            String s = new String(html, "UTF-8");
            int at = s.lastIndexOf("</body>");
            if (at < 0) at = s.lastIndexOf("</html>");
            if (at < 0) return html;
            return (s.substring(0, at) + snippet + s.substring(at)).getBytes("UTF-8");
        } catch (Throwable t) {
            return html;
        }
    }

    static byte[] read(InputStream in) throws IOException {
        if (in == null) return null;
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream(Math.max(4096, in.available()));
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toByteArray();
        } finally {
            try { in.close(); } catch (Throwable ignored) { }
        }
    }

    private static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream(128);
        int c;
        while ((c = in.read()) != -1) {
            if (c == '\n') break;
            if (c != '\r') bos.write(c);
        }
        if (c == -1 && bos.size() == 0) return null;
        return new String(bos.toByteArray(), "UTF-8");
    }
}
