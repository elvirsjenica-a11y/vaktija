package ba.dubnice.balkantv;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class Http {

    /** Otvara vezu i prati preusmjeravanja (i sa http na https). */
    public static HttpURLConnection open(String url, String ua, String referer) throws IOException {
        String cur = url;
        for (int i = 0; i < 8; i++) {
            HttpURLConnection c = (HttpURLConnection) new URL(cur).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(25000);
            c.setRequestProperty("User-Agent", ua == null ? Store.DEFAULT_UA : ua);
            if (referer != null && !referer.isEmpty()) c.setRequestProperty("Referer", referer);
            c.setRequestProperty("Accept", "*/*");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) {
                String loc = c.getHeaderField("Location");
                c.disconnect();
                if (loc == null) throw new IOException("Preusmjeravanje bez adrese");
                cur = new URL(new URL(cur), loc).toString();
                continue;
            }
            if (code >= 400) {
                c.disconnect();
                throw new IOException("Server je vratio grešku " + code);
            }
            return c;
        }
        throw new IOException("Previše preusmjeravanja");
    }

    public static byte[] bytes(String url, String ua, String referer) throws IOException {
        HttpURLConnection c = open(url, ua, referer);
        try (InputStream in = c.getInputStream()) {
            return readAll(in);
        } finally {
            c.disconnect();
        }
    }

    public static String text(String url, String ua, String referer) throws IOException {
        return new String(bytes(url, ua, referer), "UTF-8");
    }

    public static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        return out.toByteArray();
    }

    public static String resolve(String base, String rel) {
        try {
            return new URL(new URL(base), rel).toString();
        } catch (Exception e) {
            return rel;
        }
    }
}
