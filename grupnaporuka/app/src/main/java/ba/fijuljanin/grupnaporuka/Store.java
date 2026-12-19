package ba.fijuljanin.grupnaporuka;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

class Store {
    static class Contact {
        String name = "";
        String number = "";
        boolean checked = true;
    }

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("grupna_poruka", Context.MODE_PRIVATE);
    }

    // ---- kontakti ----
    static ArrayList<Contact> loadContacts(Context c) {
        ArrayList<Contact> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(sp(c).getString("contacts", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                Contact k = new Contact();
                k.name = o.optString("n", "");
                k.number = o.optString("p", "");
                k.checked = o.optBoolean("c", true);
                out.add(k);
            }
        } catch (Exception e) {
            // prazna lista
        }
        return out;
    }

    static void saveContacts(Context c, List<Contact> list) {
        try {
            JSONArray a = new JSONArray();
            for (Contact k : list) {
                JSONObject o = new JSONObject();
                o.put("n", k.name);
                o.put("p", k.number);
                o.put("c", k.checked);
                a.put(o);
            }
            sp(c).edit().putString("contacts", a.toString()).apply();
        } catch (Exception e) {
            // ignorisi
        }
    }

    static ArrayList<Contact> selected(Context c) {
        ArrayList<Contact> out = new ArrayList<>();
        for (Contact k : loadContacts(c)) if (k.checked) out.add(k);
        return out;
    }

    // ---- poruke ("sms", "wa", "vb") ----
    static String getMsg(Context c, String key) {
        return sp(c).getString("msg_" + key, "");
    }

    static void setMsg(Context c, String key, String v) {
        sp(c).edit().putString("msg_" + key, v).apply();
    }

    // ---- priložena slika (samo wa, vb) ----
    static String getAtt(Context c, String key) {
        String p = sp(c).getString("att_" + key, "");
        if (p.isEmpty()) return "";
        return new File(p).exists() ? p : "";
    }

    static void setAtt(Context c, String key, String path) {
        sp(c).edit().putString("att_" + key, path == null ? "" : path).apply();
    }

    // ---- opšte ----
    static boolean getBool(Context c, String k, boolean def) {
        return sp(c).getBoolean(k, def);
    }

    static void setBool(Context c, String k, boolean v) {
        sp(c).edit().putBoolean(k, v).apply();
    }

    static String cc(Context c) {
        return sp(c).getString("cc", "421");
    }

    static void setCc(Context c, String v) {
        sp(c).edit().putString("cc", v).apply();
    }

    // ---- moji šabloni ----
    static ArrayList<String> myTemplates(Context c) {
        ArrayList<String> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(sp(c).getString("my_templates", "[]"));
            for (int i = 0; i < a.length(); i++) out.add(a.getString(i));
        } catch (Exception e) {
            // prazno
        }
        return out;
    }

    static void saveMyTemplates(Context c, List<String> l) {
        JSONArray a = new JSONArray();
        for (String s : l) a.put(s);
        sp(c).edit().putString("my_templates", a.toString()).apply();
    }
}
