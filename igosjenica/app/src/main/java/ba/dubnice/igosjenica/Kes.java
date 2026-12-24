package ba.dubnice.igosjenica;

import java.io.*;
import java.net.*;
import java.security.MessageDigest;

/** Preuzima s interneta i čuva na telefonu, da karta radi i bez signala. */
class Kes {
    static class Odg { int kod; String tip; byte[] tijelo; }
    final File dir;
    Kes(File d) { dir = d; d.mkdirs(); }

    static byte[] sve(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
        in.close(); return o.toByteArray();
    }

    File fajl(String url) {
        // Izdanje karte je u adresi; bez njega ranije preuzeta karta vrijedi i poslije nove verzije.
        String k = url.replaceAll("(openfreemap\\.org/planet/)[^/]+/", "$1");
        try {
            StringBuilder s = new StringBuilder();
            for (byte x : MessageDigest.getInstance("SHA-1").digest(k.getBytes("UTF-8"))) s.append(String.format("%02x", x));
            File d = new File(dir, s.substring(0, 2)); d.mkdirs();
            return new File(d, s.substring(2));
        } catch (Exception e) { throw new RuntimeException(e); }
    }

    boolean ima(String url) { return fajl(url).exists(); }

    /** ttl u sekundama; ttl <= 0 znači da se ništa ne čuva. */
    Odg uzmi(String url, long ttl) {
        File f = fajl(url);
        if (ttl > 0 && f.exists() && System.currentTimeMillis() - f.lastModified() < ttl * 1000) {
            Odg o = citaj(f); if (o != null) return o;
        }
        Odg o = null;
        try { o = mreza(url); } catch (IOException e) { /* nema interneta */ }
        if (o != null && o.kod == 200) {
            if (ttl > 0) pisi(f, o);
            return o;
        }
        if (ttl > 0 && f.exists()) { Odg s = citaj(f); if (s != null) return s; }
        if (o == null) { o = new Odg(); o.kod = 504; o.tip = "text/plain"; o.tijelo = new byte[0]; }
        return o;
    }

    private Odg mreza(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(8000); c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "IgoSjenica/1.0 (Android)");
        try {
            Odg o = new Odg(); o.kod = c.getResponseCode();
            String t = c.getContentType(); o.tip = t == null ? "application/octet-stream" : t.split(";")[0].trim();
            InputStream in = o.kod < 400 ? c.getInputStream() : c.getErrorStream();
            o.tijelo = in == null ? new byte[0] : sve(in);
            return o;
        } finally { c.disconnect(); }
    }

    private Odg citaj(File f) {
        try (DataInputStream d = new DataInputStream(new BufferedInputStream(new FileInputStream(f)))) {
            Odg o = new Odg(); o.kod = 200; o.tip = d.readUTF(); o.tijelo = sve(d); return o;
        } catch (IOException e) { return null; }
    }

    private void pisi(File f, Odg o) {
        try {
            File t = File.createTempFile("tmp", null, dir);
            try (DataOutputStream d = new DataOutputStream(new BufferedOutputStream(new FileOutputStream(t)))) { d.writeUTF(o.tip); d.write(o.tijelo); }
            if (!t.renameTo(f)) t.delete();
        } catch (IOException e) { /* puna memorija: radi se bez čuvanja */ }
    }

    long velicina() {
        long s = 0; File[] a = dir.listFiles();
        if (a != null) for (File d : a) { File[] b = d.listFiles(); if (b != null) for (File f : b) s += f.length(); }
        return s;
    }
}
