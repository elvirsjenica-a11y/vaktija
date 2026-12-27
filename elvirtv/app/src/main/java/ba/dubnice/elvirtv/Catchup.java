package ba.dubnice.elvirtv;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Pravi adresu za gledanje unazad (arhiva / catch-up). */
public class Catchup {

    private static final Pattern FMT = Pattern.compile("\\$?\\{(utc|start|end|utcend|lutc|now|timestamp):([^}]*)\\}");

    /** start i durSec su u sekundama (unix vrijeme). */
    public static String build(Channel c, long start, long durSec) {
        long now = System.currentTimeMillis() / 1000;
        long end = start + durSec;
        String type = c.catchupType == null ? "default" : c.catchupType;
        String src = c.catchupSource;

        if (type.equals("xc")) {
            Matcher m = Repo.xc(c.url);
            if (m != null) {
                String ext = m.group(5) == null ? ".ts" : m.group(5);
                if (!ext.equals(".m3u8")) ext = ".ts";
                SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd:HH-mm", Locale.ROOT);
                f.setTimeZone(Repo.serverTz);
                return m.group(1) + "/timeshift/" + m.group(2) + "/" + m.group(3) + "/" + (durSec / 60)
                        + "/" + f.format(new Date(start * 1000)) + "/" + m.group(4) + ext;
            }
            type = "shift";
        }
        if (type.equals("flussonic") || type.equals("flussonic-hls") || type.equals("flussonic-ts") || type.equals("fs")) {
            int q = c.url.indexOf('?');
            String base = q >= 0 ? c.url.substring(0, q) : c.url;
            String qs = q >= 0 ? c.url.substring(q) : "";
            int slash = base.lastIndexOf('/');
            String dir = base.substring(0, slash + 1);
            String file = base.substring(slash + 1);
            if (file.contains("mpegts") || file.endsWith(".ts")) {
                return dir + "timeshift_abs-" + start + ".ts" + qs;
            }
            String prefix = file.startsWith("mono") ? "mono" : "index";
            return dir + prefix + "-" + start + "-" + durSec + ".m3u8" + qs;
        }
        if (src != null && !src.isEmpty() && !type.equals("shift")) {
            String s = fill(src, start, end, durSec, now);
            if (type.equals("append") || (!s.startsWith("http") && !s.startsWith("rtmp"))) return c.url + s;
            return s;
        }
        // "shift" i sve ostalo: dodaj utc i lutc
        String sep = c.url.contains("?") ? "&" : "?";
        return c.url + sep + "utc=" + start + "&lutc=" + now;
    }

    private static String fill(String src, long start, long end, long dur, long now) {
        StringBuffer sb = new StringBuffer();
        Matcher m = FMT.matcher(src);
        while (m.find()) {
            String which = m.group(1);
            long t = which.equals("end") || which.equals("utcend") ? end
                    : (which.equals("lutc") || which.equals("now") || which.equals("timestamp")) ? now : start;
            m.appendReplacement(sb, Matcher.quoteReplacement(fmt(m.group(2), t)));
        }
        m.appendTail(sb);
        String s = sb.toString();
        s = rep(s, "utc", start); s = rep(s, "start", start);
        s = rep(s, "utcend", end); s = rep(s, "end", end);
        s = rep(s, "lutc", now); s = rep(s, "now", now); s = rep(s, "timestamp", now);
        s = rep(s, "duration", dur); s = rep(s, "offset", Math.max(0, now - start));
        s = s.replace("{duration:60}", String.valueOf(dur / 60));
        SimpleDateFormat f = new SimpleDateFormat("yyyy|MM|dd|HH|mm|ss", Locale.ROOT);
        String[] p = f.format(new Date(start * 1000)).split("\\|");
        s = s.replace("{Y}", p[0]).replace("{m}", p[1]).replace("{d}", p[2])
                .replace("{H}", p[3]).replace("{M}", p[4]).replace("{S}", p[5]);
        return s;
    }

    private static String rep(String s, String key, long v) {
        return s.replace("${" + key + "}", String.valueOf(v)).replace("{" + key + "}", String.valueOf(v));
    }

    /** Format tipa Y-m-d:H-M-S */
    private static String fmt(String f, long t) {
        SimpleDateFormat d = new SimpleDateFormat("yyyy|MM|dd|HH|mm|ss", Locale.ROOT);
        d.setTimeZone(TimeZone.getDefault());
        String[] p = d.format(new Date(t * 1000)).split("\\|");
        StringBuilder sb = new StringBuilder();
        for (char ch : f.toCharArray()) {
            switch (ch) {
                case 'Y': sb.append(p[0]); break;
                case 'm': sb.append(p[1]); break;
                case 'd': sb.append(p[2]); break;
                case 'H': sb.append(p[3]); break;
                case 'M': sb.append(p[4]); break;
                case 'S': sb.append(p[5]); break;
                default: sb.append(ch);
            }
        }
        return sb.toString();
    }
}
