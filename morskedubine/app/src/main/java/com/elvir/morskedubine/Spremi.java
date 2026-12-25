package com.elvir.morskedubine;

import android.content.Context;
import android.content.SharedPreferences;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/** Cuvanje postavki (sva javna polja Modela idu u JSON). */
class Spremi {
    static SharedPreferences sp(Context c) { return c.getSharedPreferences("podmorje", 0); }
    static Model citaj(Context c) { String s = sp(c).getString("m", null); if (s == null) return Model.pocetni(); try { return izTeksta(s); } catch (Exception e) { return Model.pocetni(); } }
    static Model izTeksta(String s) throws Exception { Model m = new Model(); u(m, new JSONObject(s)); return m; }
    static String uTekst(Model m) { try { return iz(m).toString(); } catch (Exception e) { throw new RuntimeException(e); } }
    static void pisi(Context c, Model m) { sp(c).edit().putString("m", uTekst(m)).apply(); }
    private static JSONObject iz(Object o) throws Exception {
        JSONObject j = new JSONObject(); for (Field f : o.getClass().getFields()) { if (Modifier.isStatic(f.getModifiers())) continue; Object v = f.get(o); if (v instanceof List) { JSONArray a = new JSONArray(); for (Object x : (List<?>) v) a.put(iz(x)); j.put(f.getName(), a); } else if (v instanceof Float) j.put(f.getName(), (double) (Float) v); else j.put(f.getName(), v); } return j;
    }
    private static void u(Object o, JSONObject j) throws Exception {
        for (Field f : o.getClass().getFields()) { if (Modifier.isStatic(f.getModifiers()) || !j.has(f.getName())) continue; String n = f.getName(); Class<?> t = f.getType(); if (t == int.class) f.setInt(o, j.getInt(n)); else if (t == float.class) f.setFloat(o, (float) j.getDouble(n)); else if (t == boolean.class) f.setBoolean(o, j.getBoolean(n)); else if (t == String.class) f.set(o, j.getString(n)); else if (t == List.class) { List<Model.Stavka> l = new ArrayList<>(); JSONArray a = j.getJSONArray(n); for (int i = 0; i < a.length(); i++) { Model.Stavka s = new Model.Stavka(); u(s, a.getJSONObject(i)); if (s.v != null) l.add(s); } f.set(o, l); } }
    }
}
