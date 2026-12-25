package com.elvir.morskedubine;

/** Povrsina za crtanje: 9 brojeva po tacki -> x y u v r g b a magla (boje premnozene). */
public interface Platno {
    /** ucita sliku; wh dobija sirinu i visinu; 0 = nema je */
    int tex(String kljuc, int[] wh);
    void crtaj(int tex, float[] v, int nv, short[] idx, int ni, boolean svijetli);
    void magla(float r, float g, float b);
}
