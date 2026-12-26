/* Igo Sjenica – mapa, vođenje, upozorenja, snimanje. Veza s telefonom je window.Most (Glavna.java). */
'use strict';
const $ = i => document.getElementById(i), DOM = location.origin;
const S = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const Tel = window.Most || null;
const P = Object.assign({ izgled: 'auto', pozadina: 'liberty', izvor: 'auto', kljucTT: '', kljucHere: '', tri: 1, slova: 1, bezAutoputa: false, bezPutarine: false, glas: 'bs1',
  gOgr: true, gPrek: true, gKam: true, gPol: true, gRad: true, gSem: false }, S.get('postavke', {}));
const spremiP = () => S.set('postavke', P);

/* ---------- ikone ---------- */
const svg = (t, v) => `<svg viewBox="${v || '0 0 24 24'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${t}</svg>`;
const ZV = '<path d="M5 17h11l-1.6-2.4V10a3.9 3.9 0 0 0-7.8 0v4.6zM9 19.6a1.6 1.6 0 0 0 3 0"/>';
const I = {
  glasnije: svg(ZV + '<path d="M20 5v6M17 8h6"/>'), tise: svg(ZV + '<path d="M17 8h6"/>'), nijem: svg(ZV + '<path d="M3 3l18 18"/>'),
  zupcanik: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/><circle cx="12" cy="12" r="6.4"/>'),
  prijavi: svg('<path d="M12 3L2.5 20h19zM12 9.5v5M12 17.4v.1"/>'), mik: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
  nazad: svg('<path d="M15 5l-7 7 7 7"/>'), brisi: svg('<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>'),
  kamera: svg('<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3M7 21l2-4M12 17l2 4"/>'),
  policija: svg('<path d="M4 9c0-3 4-5 8-5s8 2 8 5l-2 3H6zM6 12v2c0 4 2.500 6 6 6s6-2 6-6v-2M12 6v3"/>'),
  radovi: svg('<circle cx="14" cy="4.500" r="1.800"/><path d="M13 8l-4 4 4 3v6M9 12l-4 9M13 8l5 5M11 18h10l-4-5z"/>'),
  auto: svg('<path d="M3 16v-4l2.500-5h10L19 12l2 1v3zM3 12h15"/><circle cx="7.500" cy="16.500" r="2"/><circle cx="16.500" cy="16.500" r="2"/>'),
  nesreca: svg('<path d="M12 2l2.500 5.500L20 5l-2 6 4 3-6 1-1 6-3.500-4.500L7 21l0-6-5-2 5-2-2-6 5 2z"/>')
};
const luk = u => svg(`<g transform="rotate(${u} 12 12)"><path d="M12 21V4M6 10l6-6 6 6"/></g>`);
const skr = (d, y) => svg(`<g transform="${d ? '' : 'translate(24 0) scale(-1 1)'}"><path d="M7 21V${y || 13}a3 3 0 0 1 3-3h9M14 5l5 5-5 5"/></g>`);
const STREL = { 'lijevo': skr(0), 'desno': skr(1), 'blago lijevo': luk(-40), 'blago desno': luk(40), 'ostro lijevo': luk(-130), 'ostro desno': luk(130), 'drzi lijevo': luk(-25), 'drzi desno': luk(25),
  'izlaz lijevo': luk(-45), 'izlaz desno': luk(45), 'polukruzno': svg('<path d="M17 21V9a5 5 0 0 0-10 0v7M3 12l4 4 4-4"/>'), 'kruzni': svg('<circle cx="12" cy="10" r="5"/><path d="M12 22v-7M17 10h5M19.500 7l3 3-3 3"/>'),
  'pravo': luk(0), 'kraj': svg('<path d="M6 21V4h12l-3 4 3 4H6"/>') };

/* ---------- pomoćno ---------- */
const CIR = 'абвгдђежзијклљмнњопрстћуфхцчџшщъыьэюяйё', LAT = 'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š šč _ i _ e ju ja j jo'.split(' ');
const lat = s => (s || '').replace(/[\u0400-\u04ff]/g, c => { const m = c.toLowerCase(), k = CIR.indexOf(m); if (k < 0) return c; const l = LAT[k] === '_' ? '' : LAT[k]; return c === m ? l : l.charAt(0).toUpperCase() + l.slice(1); });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RAD = Math.PI / 180, ceka = ms => new Promise(r => setTimeout(r, ms));
const dist = (a, b) => { const x = (b[0] - a[0]) * RAD * Math.cos((a[1] + b[1]) / 2 * RAD), y = (b[1] - a[1]) * RAD; return Math.hypot(x, y) * 6371000; };
const smjer = (a, b) => (Math.atan2((b[0] - a[0]) * Math.cos(a[1] * RAD), b[1] - a[1]) / RAD + 360) % 360;
const ugao = (a, b) => Math.abs((a - b + 540) % 360 - 180);
const pomak = (p, b, m) => [p[0] + Math.sin(b * RAD) * m / 111320 / Math.cos(p[1] * RAD), p[1] + Math.cos(b * RAD) * m / 111320];
/* najbliža tačka na odsječku: [udaljenost, dio 0..1, tačka] */
function naOdsj(p, a, b) {
  const k = Math.cos(p[1] * RAD), ax = (a[0] - p[0]) * k, ay = a[1] - p[1], dx = (b[0] - a[0]) * k, dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l)) : 0; return [Math.hypot(ax + t * dx, ay + t * dy) * 111320, t, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]];
}
const kumul = p => { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + dist(p[i - 1], p[i])); return c; };
function naLiniji(r, s) { // tačka na s metara od početka
  let a = 0, b = r.cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; r.cum[m] <= s ? a = m : b = m; }
  const d = r.cum[b] - r.cum[a], t = d ? Math.max(0, Math.min(1, (s - r.cum[a]) / d)) : 0, A = r.pts[a], B = r.pts[b]; return { p: [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], i: a, br: smjer(A, B) };
}
function projekcija(p, r, od, dok, br) { // najbliže mjesto na ruti između od i dok metara
  let n = null; for (let i = 0; i < r.pts.length - 1; i++) {
    if (r.cum[i + 1] < od) continue; if (r.cum[i] > dok) break;
    const q = naOdsj(p, r.pts[i], r.pts[i + 1]), kazna = br != null && ugao(br, smjer(r.pts[i], r.pts[i + 1])) > 90 ? 40 : 0;
    if (!n || q[0] + kazna < n.o) n = { o: q[0] + kazna, d: q[0], s: r.cum[i] + (r.cum[i + 1] - r.cum[i]) * q[1], p: q[2], i };
  } return n;
}
const dv = n => String(n).padStart(2, '0');
const satMin = d => dv(d.getHours()) + ':' + dv(d.getMinutes());
const trajanje = s => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + dv(m % 60); };
const kmT = m => m < 1000 ? Math.max(0, Math.round(m / 10) * 10) + ' m' : (m < 100000 ? (m / 1000).toFixed(1).replace('.', ',') : Math.round(m / 1000)) + ' km';
const oblik = (n, j, d, p) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? j : a > 1 && a < 5 && (b < 12 || b > 14) ? d : p; };
const zaokr = m => m > 1000 ? Math.round(m / 100) * 100 : m > 300 ? Math.round(m / 50) * 50 : Math.max(10, Math.round(m / 10) * 10);
function rijeci(m) { m = zaokr(m); if (m < 1000) return m + ' ' + oblik(m, 'metar', 'metra', 'metara'); const k = m / 1000; return k < 10 && m % 1000 ? String(k.toFixed(1)).replace('.', ' zarez ') + ' kilometara' : Math.round(k) + ' ' + oblik(Math.round(k), 'kilometar', 'kilometra', 'kilometara'); }
const srp = () => P.glas.startsWith('sr');
const govorno = t => srp() ? t.replace(/lijevo/g, 'levo').replace(/oštro/g, 'oštro') : t;
let zadnjePoruke; function poruka(t, ms) { const o = $('obavijest'); o.textContent = t; o.hidden = false; clearTimeout(zadnjePoruke); zadnjePoruke = setTimeout(() => o.hidden = true, ms || 3500); }

/* ---------- internet i ostava ---------- */
const kesUrl = (u, t) => `${DOM}/kes?t=${t}&u=${encodeURIComponent(u)}`;
async function json(u, t) { const r = await fetch(kesUrl(u, t || 0)); if (!r.ok) throw Error('mreza ' + r.status); return r.json(); }
const online = () => navigator.onLine !== false;
let OFF = { paketi: {}, dl: {}, karta: false, rute: false };

/* ---------- mapa ---------- */
let map, stil = '', gotova = false, gradjeno = 0, vozac, zadnjiFix = null, prati = true, rucnoKad = 0, plocice = null;
const SAT = { name: 0 };
maplibregl.addProtocol('kes', async (p, a) => {
  const u = p.url.slice(6), ttl = /\.pbf$/.test(u) && u.includes('/planet/') ? 2592000 : 31536000, r = await fetch(kesUrl(u, ttl), { signal: a.signal });
  if (!r.ok) { if (/\.pbf$/.test(u) && (r.status === 404 || r.status === 204)) return { data: new ArrayBuffer(0) }; const e = Error('kes ' + r.status); e.status = r.status; throw e; }
  return { data: p.type === 'json' ? await r.json() : p.type === 'string' ? await r.text() : await r.arrayBuffer() };
});
const PRAZAN = { version: 8, sources: {}, layers: [{ id: 'p', type: 'background', paint: { 'background-color': '#dfe6ee' } }] };
function noc() { if (P.izgled !== 'auto') return P.izgled === 'noc'; const d = new Date(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), pola = 6 + 1.6 * Math.cos((n + 10) / 365 * 2 * Math.PI), h = d.getHours() + d.getMinutes() / 60; return h < pola || h > 23.6 - pola - .1; }
const raster = (t, max, atr, ts) => ({ version: 8, sources: { r: { type: 'raster', tiles: [t], tileSize: ts || 256, maxzoom: max, attribution: atr } }, layers: [{ id: 'p', type: 'background', paint: { 'background-color': '#e8ecf0' } }, { id: 'r', type: 'raster', source: 'r', paint: noc() && !/night/.test(t) ? { 'raster-brightness-max': .55, 'raster-saturation': -.3 } : {} }] });
async function dajStil() {
  if (P.izvor === 'tomtom' && P.kljucTT) return raster(`https://api.tomtom.com/map/1/tile/basic/${noc() ? 'night' : 'main'}/{z}/{x}/{y}.png?tileSize=512&key=${encodeURIComponent(P.kljucTT)}`, 22, '© TomTom');
  if (P.izvor === 'here' && P.kljucHere) return raster(`https://maps.hereapi.com/v3/base/mc/{z}/{x}/{y}/png8?size=512&style=${noc() ? 'explore.night' : 'explore.day'}&apiKey=${encodeURIComponent(P.kljucHere)}`, 20, '© HERE');
  const tel = () => raster(DOM + '/mf/{z}/{x}/{y}', 18, '© OpenStreetMap');
  if (OFF.karta && (P.izvor === 'telefon' || !online())) return tel();
  try {
    const ime = noc() ? (P.pozadina === 'fiord' ? 'fiord' : 'dark') : (P.pozadina === 'dark' ? 'liberty' : P.pozadina);
    let s; try { s = await json('https://tiles.openfreemap.org/styles/' + ime, 604800); } catch (e) { s = await json('https://tiles.openfreemap.org/styles/liberty', 604800); }
    for (const k in s.sources) { const z = s.sources[k]; if (!z.url) continue; const t = await json(z.url, 86400); delete z.url; Object.assign(z, { tiles: t.tiles, minzoom: t.minzoom, maxzoom: t.maxzoom, attribution: '© OpenMapTiles © OpenStreetMap' }); if (z.type === 'vector') { plocice = { t: t.tiles[0], max: t.maxzoom || 14, src: k, glyphs: s.glyphs, sprite: s.sprite }; } }
    for (const l of s.layers) if (l.layout && l.layout['text-field'] && JSON.stringify(l.layout['text-field']).includes('name')) l.layout['text-field'] = ['coalesce', ['get', 'name:latin'], ['get', 'name']];
    return s;
  } catch (e) { return OFF.karta ? tel() : null; }
}
async function primijeniStil() {
  const s = await dajStil(), k = s ? JSON.stringify(s).length + (s.name || '') + noc() + P.tri + P.slova + (s.sources.r ? s.sources.r.tiles[0] : '') : 'prazan';
  if (!s) { if (!stil) { map.setStyle(PRAZAN); stil = 'prazan'; } poruka('Nema interneta. Karta će se pojaviti kad se vratite na mrežu.', 6000); setTimeout(primijeniStil, 15000); return; }
  if (k === stil) return; stil = k; gotova = false; map.setStyle(s, { diff: false });
}
const ETIK = ['get', 'n'];
function dodajSlojeve() {
  const L = map.getStyle().layers, prvi = (L.find(l => l.type === 'symbol') || {}).id, src = L.find(l => l['source-layer']);
  if (src) {
    const T = (id, layer, extra) => { try { map.addLayer(Object.assign({ id, source: src.source, 'source-layer': layer }, extra)); } catch (e) { console.log(id, e.message); } }, n = noc();
    if (P.tri) { L.filter(l => l.type === 'fill-extrusion').forEach(l => map.removeLayer(l.id));
      T('zgrade3', 'building', { type: 'fill-extrusion', minzoom: 14, paint: { 'fill-extrusion-color': P.tri === 2 ? ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, n ? '#33415c' : '#e6dfd3', 15, n ? '#46597d' : '#d9c7a8', 40, n ? '#5d78a8' : '#b9cbe0', 100, n ? '#7c9ad0' : '#8fb0d6'] : (n ? '#33415c' : '#ddd8ce'), 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .88 } }); }
    const slova = { 'text-color': n ? '#fff' : '#23324a', 'text-halo-color': n ? '#101a2c' : '#fff', 'text-halo-width': 1.4 };
    T('kucni', 'housenumber', { type: 'symbol', minzoom: 16, layout: { 'text-field': ['get', 'housenumber'], 'text-font': ['Noto Sans Regular'], 'text-size': 12 * P.slova }, paint: slova });
    if (!L.some(l => l['source-layer'] === 'poi')) T('mjesta', 'poi', { type: 'symbol', minzoom: 14.5, filter: ['has', 'name'], layout: { 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']], 'text-font': ['Noto Sans Regular'], 'text-size': 11 * P.slova, 'text-max-width': 8 }, paint: slova });
    T('bolnice', 'poi', { type: 'symbol', minzoom: 12, filter: ['in', ['get', 'class'], ['literal', ['hospital', 'pharmacy', 'doctors']]], layout: { 'text-field': ['concat', '+ ', ['coalesce', ['get', 'name:latin'], ['get', 'name'], 'Bolnica']], 'text-font': ['Noto Sans Bold'], 'text-size': 13 * P.slova, 'text-max-width': 9 }, paint: { 'text-color': '#d3122a', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } });
    if (P.slova !== 1) L.forEach(l => { if (l.type !== 'symbol') return; const v = map.getLayoutProperty(l.id, 'text-size'); try { map.setLayoutProperty(l.id, 'text-size', typeof v === 'number' ? v * P.slova : v && v.stops ? Object.assign({}, v, { stops: v.stops.map(x => [x[0], x[1] * P.slova]) }) : Array.isArray(v) && v[0] === 'interpolate' ? v.map((x, i) => i > 3 && i % 2 === 0 && typeof x === 'number' ? x * P.slova : x) : 16 * P.slova); } catch (e) { /* taj sloj ostaje kakav jest */ } });
  }
  const g = { type: 'geojson', data: { type: 'FeatureCollection', features: [] } };
  for (const s of ['rute', 'put', 'proslo', 'trag', 'tacke']) map.addSource(s, JSON.parse(JSON.stringify(g)));
  const lin = (id, source, boja, w, x) => map.addLayer(Object.assign({ id, source, type: 'line', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': boja, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, w * .6, 14, w, 18, w * 2.2] } }, x || {}), prvi);
  lin('rute-rub', 'rute', '#fff', 8); lin('rute-l', 'rute', ['get', 'boja'], 5.5); lin('rute-dodir', 'rute', 'rgba(0,0,0,0.01)', 24);
  lin('put-rub', 'put', '#063a9e', 10); lin('put-l', 'put', '#2f8bff', 7); lin('proslo-l', 'proslo', '#8a97ab', 7); lin('trag-l', 'trag', '#e5233c', 5);
  map.addLayer({ id: 'tacke-l', source: 'tacke', type: 'circle', minzoom: 10, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 3, 16, 9], 'circle-color': ['get', 'boja'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  gotova = true; crtajRute(); crtajPut(); crtajTrag(); crtajTacke();
}
const lin = p => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p } });
const izvor = (id, f) => { if (!gotova) return; const s = map.getSource(id); if (s) s.setData({ type: 'FeatureCollection', features: f }); };

/* ---------- položaj na mapi ---------- */
let prik = null, cil = null, petlja = 0;
function pokaziVozaca(p, br, v) {
  const sad = performance.now(); if (!prik) prik = { p, br }; const o = trenutni(sad) || prik; cil = { od: o, p, br, t0: sad, v };
  if (dist(o.p, p) > 400) cil.od = { p, br }; if (!petlja && !document.hidden) petlja = requestAnimationFrame(korak);
}
function trenutni(t) { if (!cil) return null; const k = Math.min(1, (t - cil.t0) / 1050), d = (cil.br - cil.od.br + 540) % 360 - 180; return { p: [cil.od.p[0] + (cil.p[0] - cil.od.p[0]) * k, cil.od.p[1] + (cil.p[1] - cil.od.p[1]) * k], br: (cil.od.br + d * k + 360) % 360, k }; }
let zadnjiKadar = 0;
function korak(t) {
  petlja = 0; const x = trenutni(performance.now()); if (!x) return;
  if (t - zadnjiKadar > 32) { zadnjiKadar = t; prik = x; vozac.setLngLat(x.p).setRotation(x.br);
    if (prati && !pregledR) { const vodi = !!N, h = map.getContainer().clientHeight; map.jumpTo({ center: x.p, bearing: vodi || zadnjiFix && zadnjiFix.v > 3 ? x.br : map.getBearing(), pitch: P.tri === 2 ? 64 : P.tri ? 52 : 0, zoom: zumZa(), padding: { top: vodi ? h * .42 : h * .1, bottom: 0, left: 0, right: 0 } }); } }
  if (x.k < 1) petlja = requestAnimationFrame(korak);
}
let zumS = 16, zumRuc = 0;
function zumZa() { const v = zadnjiFix ? zadnjiFix.v : 0; let z = !N && v < 3 ? 15.6 : v < 8 ? 17 : v < 16 ? 16.4 : v < 25 ? 15.6 : 14.9; if (N && N.doSkr < 180) z = Math.max(z, 17); if (P.tri === 2) z += .3; z += zumRuc; zumS += (z - zumS) * .05; return zumS; }
function centriraj() { prati = true; $('bCentar').hidden = true; if (prik) { zumS = map.getZoom(); pokaziVozaca(cil ? cil.p : prik.p, cil ? cil.br : prik.br, 0); } else poruka('Tražim vaš položaj…'); }

/* ---------- GPS ---------- */
let simul = null, limitSad = null, prekoracen = false;
window.polozaj = (la, lo, v, br, acc, gruba) => { if (!simul) obradi([lo, la], v, br, acc, gruba); };
window.nemaDozvole = () => { $('gps').className = 'nema'; poruka('Aplikacija nema dozvolu za položaj. Dodirnite GPS gore desno.', 8000); };
window.gpsUgasen = u => { if (u) { $('gps').className = 'nema'; poruka('GPS je ugašen. Dodirnite GPS gore desno.', 8000); } else $('gps').className = 'trazi'; };
function obradi(p, v, br, acc, gruba) {
  const t = Date.now(), z = zadnjiFix; if (gruba && z && t - z.t < 15000 && !z.gruba) return;
  if (v < 0) v = z && t > z.t && !gruba && !z.gruba ? Math.min(60, dist(z.p, p) / ((t - z.t) / 1000)) : 0; if (v < .8) v = 0;
  if (br < 0 || v < 1.5) br = z ? z.br : 0;
  const prvi = !z; zadnjiFix = { p, v, br, acc, t, gruba }; $('gps').className = gruba || acc > 40 ? 'slab' : 'dobar';
  $('brzina').firstElementChild.textContent = Math.round(v * 3.6);
  snimaj(p, acc, gruba); let q = { p, br };
  if (N) q = vodi(zadnjiFix) || q;
  pokaziVozaca(q.p, q.br, v); if (prvi) { zumS = 15; vozac.addTo(map); centriraj(); }
  if (!gruba) { celije(p, br); ograniceno(p, br, v); upozori(p, br, v); }
}
setInterval(() => { const d = new Date(); $('sat').textContent = satMin(d) + ':' + dv(d.getSeconds()); if (zadnjiFix && Date.now() - zadnjiFix.t > 12000 && $('gps').className !== 'nema') { $('gps').className = 'trazi'; $('brzina').firstElementChild.textContent = '0'; } }, 1000);

/* ---------- podaci o putu: ograničenja, kamere, semafori, radovi (OpenStreetMap) ---------- */
const CEL = .03, cel = new Map(), OVP = ['https://overpass-api.de/api/interpreter?data=', 'https://overpass.private.coffee/api/interpreter?data=']; let celRadi = false;
const PUT = 'motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|construction';
async function overpass(q, ttl) { let g; for (const h of OVP) try { return await json(h + encodeURIComponent(q), ttl); } catch (e) { g = e; } throw g; }
const kljucC = p => Math.floor(p[0] / CEL) + ',' + Math.floor(p[1] / CEL);
function celije(p, br) {
  const t = [p, pomak(p, br, 1500), pomak(p, br, 3500)]; if (N) for (const m of [1500, 3500, 6000]) t.push(naLiniji(N.r, Math.min(N.r.m, N.s + m)).p);
  if (celRadi) return; const k = t.map(kljucC).find(x => !cel.has(x) || cel.get(x).greska && Date.now() - cel.get(x).greska > 45000); if (!k) return;
  celRadi = true; ucitajC(k).then(() => setTimeout(() => celRadi = false, 1200));
}
const broj = m => { if (!m) return 0; if (/^\d+$/.test(m)) return +m; if (/mph/.test(m)) return Math.round(parseInt(m) * 1.609); if (/urban/.test(m)) return 50; if (/^(DE|AT):rural/.test(m)) return 100; if (/rural/.test(m)) return 80; if (/motorway/.test(m)) return 130; return 0; };
async function ucitajC(k) {
  const [x, y] = k.split(',').map(Number), b = [y * CEL, x * CEL, (y + 1) * CEL, (x + 1) * CEL].map(n => n.toFixed(2)).join(',');
  try {
    const j = await overpass(`[out:json][timeout:25];way[highway~"^(${PUT})$"](${b});out tags geom qt;node[highway~"^(speed_camera|traffic_signals)$"](${b});out qt;`, 1209600), w = [], o = [];
    for (const e of j.elements) { const t = e.tags || {};
      if (e.type === 'node') { o.push({ id: 'n' + e.id, vrsta: t.highway === 'speed_camera' ? 'kamera' : 'semafor', p: [e.lon, e.lat], ogr: broj(t.maxspeed) }); continue; }
      if (!e.geometry) continue; const g = e.geometry.map(q => [q.lon, q.lat]);
      if (t.highway === 'construction') { o.push({ id: 'w' + e.id, vrsta: 'radovi', p: g[g.length >> 1] }); continue; }
      const xs = g.map(q => q[0]), ys = g.map(q => q[1]); w.push({ id: e.id, g, h: t.highway, ime: lat(t['name:sr-Latn'] || t.name || ''), ref: lat(t.ref || ''), v: broj(t.maxspeed), n: broj(t['maxspeed:forward']), z: broj(t['maxspeed:backward']), b: [Math.min(...xs) - .0006, Math.min(...ys) - .0005, Math.max(...xs) + .0006, Math.max(...ys) + .0005] }); }
    cel.set(k, { w, o }); if (cel.size > 30) cel.delete(cel.keys().next().value); crtajTacke();
  } catch (e) { cel.set(k, { w: [], o: [], greska: Date.now() }); }
}
let zadnjiPut = 0;
function nadjiPut(p, br, v) {
  let n = null, stamb = 0; const c = cel.get(kljucC(p)); if (!c || c.greska) return null;
  for (const w of c.w) { if (p[0] < w.b[0] - .002 || p[0] > w.b[2] + .002 || p[1] < w.b[1] - .0015 || p[1] > w.b[3] + .0015) continue;
    if (w.h === 'residential' || w.h === 'living_street') stamb++;
    for (let i = 0; i < w.g.length - 1; i++) { const q = naOdsj(p, w.g[i], w.g[i + 1]); if (q[0] > 28) continue; const s = smjer(w.g[i], w.g[i + 1]), u = ugao(br, s), k = Math.min(u, 180 - u); if (v > 2 && k > 40) continue; const o = q[0] + (v > 2 ? k * .3 : 0) - (w.id === zadnjiPut ? 8 : 0); if (!n || o < n.o) n = { o, w, naprijed: u < 90 }; } }
  if (!n) return null; zadnjiPut = n.w.id; const w = n.w; let l = (n.naprijed ? w.n : w.z) || w.v, proc = false;
  if (!l) { proc = true; l = w.h === 'motorway' ? 130 : w.h === 'living_street' ? 10 : w.h === 'residential' || stamb >= 3 ? 50 : /_link/.test(w.h) ? 0 : 80; } return { l, proc, ime: w.ime || w.ref };
}
let limKand = 0, limBroj = 0, limRecen = 0, prekKad = 0;
function ograniceno(p, br, v) {
  let x = null; if (N && N.r.lim && !N.van) { const i = naLiniji(N.r, N.s).i; for (const l of N.r.lim) { if (l[0] > i) break; x = l[1] ? { l: l[1], proc: !!l[2] } : null; } }
  const c = nadjiPut(p, br, v); if (!x || x.proc && c && !c.proc) x = c && c.l ? c : x; $('cesta').textContent = c && c.ime ? c.ime : '';
  limitSad = x; const o = $('ogranicenje'); o.className = x ? (x.proc ? 'proc' : '') : 'nema'; o.firstElementChild.textContent = x ? x.l : '–'; $('ogrOpis').textContent = x && x.proc ? 'procjena' : '';
  const km = v * 3.6; if (x && km > x.l + 3) prekoracen = true; else if (!x || km <= x.l) prekoracen = false; o.classList.toggle('crveno', prekoracen); $('brzina').classList.toggle('crveno', prekoracen);
  if (!x) return; if (x.l === limKand) limBroj++; else { limKand = x.l; limBroj = 1; }
  if (limBroj === 3 && x.l !== limRecen && !x.proc && v > 3) { limRecen = x.l; if (P.gOgr) reci('Ograničenje brzine ' + x.l, true); }
  if (prekoracen && Date.now() - prekKad > 30000) { prekKad = Date.now(); if (P.gPrek) reci('Prekoračili ste brzinu', true); } if (!prekoracen) prekKad = Math.min(prekKad, Date.now() - 22000);
}

/* ---------- upozorenja ---------- */
const V = { kamera: { n: 'Kamera za brzinu', g: 'kamera za brzinu', k: 'gKam', boja: '#e5233c' }, policija: { n: 'Policija', g: 'policija', k: 'gPol', boja: '#1859d8' }, radovi: { n: 'Radovi na putu', g: 'radovi na putu', k: 'gRad', boja: '#f28a00' }, auto: { n: 'Auto stoji na putu', g: 'auto stoji na putu', k: 'gRad', boja: '#f28a00' }, nesreca: { n: 'Nesreća', g: 'nesreća na putu', k: 'gRad', boja: '#e5233c' }, semafor: { n: 'Semafor', g: 'semafor', k: 'gSem', boja: '#3aa655' } };
let oznake = S.get('oznake', []), promet = [], receno = {}, upSad = null;
function sve(gdje, r0) { const r = oznake.slice(); for (const c of cel.values()) r.push(...c.o); const k = r.filter(o => o.vrsta === 'kamera'); for (const u of uvezeneBlizu(gdje, r0)) if (!k.some(o => Math.abs(o.p[1] - u.p[1]) < .001 && dist(o.p, u.p) < 60)) r.push(u); if (N && N.r.sem) r.push(...N.r.sem); return r.concat(promet); }
function crtajTacke() { const z = map ? map.getZoom() : 0; izvor('tacke', sve(map && z >= 9 ? map.getCenter().toArray() : null, z < 11 ? 8 : 3).map(o => ({ type: 'Feature', properties: { boja: V[o.vrsta].boja }, geometry: { type: 'Point', coordinates: o.p } }))); }
function ispred(o, p, br, dom) {
  if (o.br != null && ugao(o.br, br) > 70 || o.os != null && Math.min(ugao(o.os, br), ugao((o.os + 180) % 360, br)) > 60) return null; const d = dist(p, o.p); if (d > dom * 1.3) return null;
  if (N && !N.van) { const q = projekcija(o.p, N.r, N.s - 5, N.s + dom); return q && q.d < 28 && q.s > N.s ? q.s - N.s : null; }
  const u = ugao(br, smjer(p, o.p)); return u < 80 && d * Math.sin(u * RAD) < Math.max(25, d * .3) ? d : null;
}
function upozori(p, br, v) {
  let u = null, s = null; const dom = Math.max(500, Math.min(1200, v * 32));
  for (const o of sve(p, 1)) { const sem = o.vrsta === 'semafor', d = ispred(o, p, br, sem ? 300 : dom); if (d == null || d > (sem ? 300 : dom)) continue; if (sem) { if (!s || d < s.d) s = { o, d }; } else if (!u || d < u.d) u = { o, d }; }
  const vozi = v > 1.5 || N; if (!vozi) u = s = null; upSad = u && u.o; $('upoz').hidden = !u; $('semafor').hidden = !s;
  if (u) { const t = V[u.o.vrsta]; $('upoz').className = 'v-' + u.o.vrsta; $('upIkona').innerHTML = I[u.o.vrsta]; $('upDalj').textContent = zaokr(u.d) + ' m'; $('upTekst').textContent = (u.o.n || t.n) + (u.o.vrsta === 'kamera' && u.o.ogr ? ' · ' + u.o.ogr : ''); javi(u, t); }
  if (s) { $('semDalj').textContent = 'za ' + zaokr(s.d) + ' m'; javi(s, V.semafor); }
}
function javi(u, t) { const k = u.o.id, z = receno[k]; if (z && Date.now() - z < 300000) return; receno[k] = Date.now(); if (P[t.k]) reci(`Za ${rijeci(u.d)} ${t.g}`, true); }
function oznaci(vrsta) { if (!zadnjiFix) return poruka('Još nemam vaš položaj'); oznake.push({ id: 'o' + Date.now(), vrsta, p: zadnjiFix.p, br: zadnjiFix.v > 2 ? zadnjiFix.br : null, kad: Date.now() }); receno[oznake[oznake.length - 1].id] = Date.now(); S.set('oznake', oznake); crtajTacke(); zatvori(); poruka(V[vrsta].n + ': označeno na mapi'); }
oznake = oznake.filter(o => o.vrsta !== 'auto' || Date.now() - o.kad < 3 * 3600000);
async function tomtomPromet() { // živi radovi, kvarovi i nesreće, samo uz vlastiti TomTom ključ
  if (!P.kljucTT || !zadnjiFix || !online()) return; const [x, y] = zadnjiFix.p, V2 = { 1: 'nesreca', 9: 'radovi', 14: 'auto' };
  try { const j = await json(`https://api.tomtom.com/traffic/services/5/incidentDetails?key=${encodeURIComponent(P.kljucTT)}&bbox=${(x - .2).toFixed(3)},${(y - .15).toFixed(3)},${(x + .2).toFixed(3)},${(y + .15).toFixed(3)}&fields=${encodeURIComponent('{incidents{type,geometry{type,coordinates},properties{id,iconCategory}}}')}&timeValidityFilter=present`, 0);
    promet = j.incidents.filter(i => V2[i.properties.iconCategory]).map(i => ({ id: 't' + i.properties.id, vrsta: V2[i.properties.iconCategory], p: i.geometry.type === 'Point' ? i.geometry.coordinates : i.geometry.coordinates[0] })); crtajTacke(); } catch (e) { /* bez živih podataka */ }
}
setInterval(tomtomPromet, 180000);

/* ---------- uvoz kamera (speedcam.txt) i mjesta (.kml, .gpx) ---------- */
/* Kamera je [dužina, širina, vrsta, brzina, smjer ili -1]. Čuva ih telefon u svom fajlu, jer ih zna biti previše za pamćenje stranice. */
const KN = { 2: 'Kamera na semaforu', 3: 'Kamera na semaforu', 4: 'Mjerenje prosječne brzine', 5: 'Mobilna kamera', 11: 'Kamera na semaforu' }, KC = .1;
let kamere = [], kamMreza = new Map(), kamVidi = '';
const kamK = (x, y) => Math.floor(x / KC) + ',' + Math.floor(y / KC);
function sloziKamere() { kamMreza = new Map(); kamVidi = ''; for (const k of kamere) { const c = kamK(k[0], k[1]); let l = kamMreza.get(c); if (!l) kamMreza.set(c, l = []); l.push({ id: 'u' + k[0] + ',' + k[1], vrsta: 'kamera', p: [k[0], k[1]], ogr: k[3], os: k[4] < 0 ? null : k[4], n: KN[k[2]] }); } }
function uvezeneBlizu(p, r) { const o = []; if (!kamere.length || !p) return o; const x = Math.floor(p[0] / KC), y = Math.floor(p[1] / KC); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const l = kamMreza.get((x + i) + ',' + (y + j)); if (l) o.push(...l); } return o; }
/* iGO i slični programi: X,Y,TYPE,SPEED,DIRTYPE,DIRECTION, sa ili bez zaglavlja i rednog broja */
function citajKamere(t) {
  const red = t.split(/\r?\n/).map(r => r.trim()).filter(r => r && !/^[#;]|^\/\//.test(r)), o = []; let preskoceno = 0, i = { x: 0, y: 1, v: 2, b: 3, t: 4, s: 5 };
  const dijeli = r => r.split(/\t|;/.test(r) ? /\t|;/ : /,/).map(q => q.trim().replace(/^"|"$/g, '')), z = red.length ? dijeli(red[0]).map(q => q.toUpperCase()) : [];
  if (z.length && !/^[-+\d.]/.test(z[0])) { const g = (...n) => z.findIndex(q => n.includes(q)); i = { x: g('X', 'LON', 'LONG', 'LONGITUDE', 'LNG'), y: g('Y', 'LAT', 'LATITUDE'), v: g('TYPE'), b: g('SPEED'), t: g('DIRTYPE'), s: g('DIRECTION') }; if (i.x < 0 || i.y < 0) return { o, preskoceno }; red.shift(); }
  else if (z.length >= 7) for (const k in i) i[k]++;
  for (const r of red) { const d = dijeli(r), n = k => i[k] < 0 ? NaN : parseFloat((d[i[k]] || '').replace(',', '.')), x = n('x'), y = n('y'), v = n('v') || 1;
    if (!(Math.abs(x) <= 180 && Math.abs(y) <= 85) || !x && !y || v > 5 && v !== 11) { preskoceno++; continue; }
    const s = n('s'); o.push([+x.toFixed(5), +y.toFixed(5), v, Math.round(n('b')) || 0, n('t') > 0 && s >= 0 && s <= 360 ? Math.round(s) % 360 : -1]); }
  return { o, preskoceno };
}
function citajMjesta(t) {
  const x = new DOMParser().parseFromString(t, 'text/xml'), o = []; if (x.getElementsByTagName('parsererror').length) return o;
  const tekst = (e, n) => { const q = e.getElementsByTagNameNS('*', n)[0]; return q ? q.textContent.trim() : ''; }, dodaj = (e, a, b, d) => { if (a !== '' && b !== '' && Math.abs(a) <= 180 && Math.abs(b) <= 85 && (+a || +b)) o.push({ t: '', n: tekst(e, 'name').slice(0, 80) || 'Uvezeno mjesto', a: d.slice(0, 120), p: [+a, +b] }); };
  for (const e of x.getElementsByTagNameNS('*', 'Placemark')) { const q = e.getElementsByTagNameNS('*', 'Point')[0]; if (!q) continue; const c = tekst(q, 'coordinates').split(','); if (c.length > 1) dodaj(e, c[0].trim(), c[1].trim(), tekst(e, 'address')); }
  for (const e of x.getElementsByTagNameNS('*', 'wpt')) dodaj(e, e.getAttribute('lon') || '', e.getAttribute('lat') || '', '');
  return o;
}
function dekodiraj(b) { const u = new Uint8Array(b); if (u[0] === 255 && u[1] === 254) return new TextDecoder('utf-16le').decode(b); if (u[0] === 254 && u[1] === 255) return new TextDecoder('utf-16be').decode(b); if (u.subarray(0, 4000).includes(0)) return null; try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1250').decode(b); } }
const jos = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 0 : a > 1 && a < 5 && (b < 12 || b > 14) ? 1 : 2; }, kamT = n => n + ' ' + ['kamera', 'kamere', 'kamera'][jos(n)], mjeT = n => n + ' ' + ['mjesto', 'mjesta', 'mjesta'][jos(n)];
function uvezi(b) {
  const t = dekodiraj(b); if (t == null) return 'Ovaj fajl nije običan tekst, pa se ne može uvesti. Treba speedcam.txt, .kml ili .gpx.';
  if (/^\s*</.test(t.replace(/^\uFEFF/, ''))) {
    const l = citajMjesta(t.replace(/^\uFEFF/, '')), prije = mjesta; if (!l.length) return 'U ovom fajlu nema mjesta.';
    const ima = new Set(mjesta.map(m => m.n + m.p.map(q => q.toFixed(4)))), nova = l.filter(m => { const k = m.n + m.p.map(q => q.toFixed(4)); return !ima.has(k) && ima.add(k); }), staju = nova.slice(0, 1000);
    if (!nova.length) return 'Ova mjesta su već u aplikaciji.'; mjesta = mjesta.concat(staju); if (!S.set('mjesta', mjesta)) { mjesta = prije; return 'Nema dovoljno prostora za ova mjesta.'; }
    return 'Uvezeno: ' + mjeT(staju.length) + '. Naći ćete ih u pretrazi.' + (nova.length > 1000 ? ' Preostala ' + (nova.length - 1000) + ' nisu stala.' : '');
  }
  const r = citajKamere(t.replace(/^\uFEFF/, '')); if (!r.o.length) return 'U ovom fajlu nema kamera koje mogu pročitati.';
  const m = new Map(kamere.map(k => [k[0] + ',' + k[1], k])), prije = m.size; for (const k of r.o) m.set(k[0] + ',' + k[1], k); const sve2 = [...m.values()];
  if (Tel && !Tel.spremiKamere(JSON.stringify(sve2))) return 'Kamere se ne mogu sačuvati. Provjerite slobodan prostor.';
  kamere = sve2; sloziKamere(); crtajTacke(); const n = kamere.length - prije; return (n ? 'Uvezeno: ' + kamT(n) + '.' : 'Ove kamere su već u aplikaciji.') + (r.preskoceno ? ' Preskočeno redova: ' + r.preskoceno + '.' : '');
}
window.uvezeno = async g => { let t = g; if (!g) try { const r = await fetch('/uvoz', { cache: 'no-store' }); if (!r.ok) throw 0; t = uvezi(await r.arrayBuffer()); } catch (e) { t = 'Fajl se ne može otvoriti.'; } if ($('uvStanje')) { crtajUvoz(); $('uvStanje').textContent = t; } else poruka(t, 7000); };
async function ucitajKamere() { if (Tel) try { const r = await fetch('/kamere', { cache: 'no-store' }); if (r.ok) { kamere = await r.json(); sloziKamere(); crtajTacke(); } } catch (e) { /* još ništa nije uvezeno */ } }
function crtajUvoz() { $('uvKam').innerHTML = kamere.length ? `<div class="kart"><b>${kamT(kamere.length)}</b><small>Glas javlja kad se približite.</small><div><button class="bris" id="uvB">Izbriši uvezene kamere</button></div></div>` : ''; if (kamere.length) $('uvB').onclick = () => dvaput($('uvB'), () => { if (Tel && !Tel.spremiKamere('')) return poruka('Kamere se ne mogu izbrisati'); kamere = []; sloziKamere(); crtajTacke(); crtajUvoz(); $('uvStanje').textContent = 'Uvezene kamere su izbrisane.'; }); }
function plocaUvoz() { otvoriP('Uvezi kamere i mjesta', '<button class="veliko" id="uvF">Izaberi fajl</button><p class="nap" id="uvStanje" role="status"></p><div id="uvKam"></div><p class="nap"><b>speedcam.txt</b> dodaje kamere.<br><b>.kml</b> i <b>.gpx</b> dodaju sačuvana mjesta.</p><p class="nap mali">Mape iz drugih navigacija ne mogu se uvesti. Karte država skinite pod „Karte za vožnju bez interneta“.</p>', plocaPodesavanja); crtajUvoz(); $('uvF').onclick = () => { $('uvStanje').textContent = ''; if (Tel) Tel.izaberiFajl(); }; }

/* ---------- glas ---------- */
const GLASOVI = []; for (const [k, n] of [['bs', 'Bosanski'], ['sr', 'Srpski'], ['hr', 'Hrvatski']]) [1, 1.14, .9].forEach((v, i) => GLASOVI.push({ id: k + (i + 1), j: k, v, r: i, n: `${n}, ženski ${i + 1}` })); GLASOVI.push({ id: 'bsM', j: 'bs', v: .62, r: 0, n: 'Muški glas' });
let glasIma = true, glasJezik = ''; window.glasSpreman = (da, j) => { glasIma = da; if (j != null) glasJezik = j; if (!da && !window.glasUpozoren) { window.glasUpozoren = 1; poruka('Telefon nema naš glas. Otvorite tri tačkice, pa Glas, da ga instalirate.', 7000); } };
function reci(t, dodaj) { if (Tel) Tel.govori(govorno(t), !!dodaj); else console.log('GLAS:', govorno(t)); }
window.glasnocaSad = g => { $('bTise').innerHTML = g ? I.tise : I.nijem; $('bTise').classList.toggle('nijem', !g); };
function jace(s) { const g = Tel ? Tel.glasnoca(s) : 50 + s * 10; glasnocaSad(g); poruka(g ? 'Glas ' + g + '%' : 'Glas je ugašen', 1500); }

/* ---------- računanje ruta ---------- */
const TIP = { left: 'lijevo', right: 'desno', 'slight left': 'blago lijevo', 'slight right': 'blago desno', 'sharp left': 'ostro lijevo', 'sharp right': 'ostro desno', uturn: 'polukruzno', straight: 'pravo' };
const slozi = r => { r.cum = kumul(r.pts); r.m = r.cum[r.cum.length - 1]; r.koraci.sort((a, b) => a.s - b.s); return r; };
function izOsrm(x) {
  const pts = x.geometry.coordinates, r = { pts, s: x.duration, koraci: [], izvor: 'net' }, uk = x.distance; r.cum = kumul(pts); const f = uk ? r.cum[r.cum.length - 1] / uk : 1; let d = 0;
  for (const l of x.legs) l.steps.forEach((k, i) => { const m = k.maneuver, t = m.type, md = m.modifier; let v = null, izl = 0;
    if (t === 'roundabout' || t === 'rotary') { v = 'kruzni'; izl = m.exit || 0; } else if (t === 'roundabout turn' || t === 'turn' || t === 'end of road') v = TIP[md]; else if (t === 'fork' || t === 'merge') v = /left/.test(md) ? 'drzi lijevo' : /right/.test(md) ? 'drzi desno' : null;
    else if (t === 'off ramp' || t === 'on ramp') v = /left/.test(md) ? 'izlaz lijevo' : /right/.test(md) ? 'izlaz desno' : null; else if (t === 'continue' && md !== 'straight') v = TIP[md]; else if (t === 'arrive' && l === x.legs[x.legs.length - 1]) v = 'kraj';
    if (v === 'pravo') v = null; if (v) r.koraci.push({ s: d * f, v, izl, ime: lat(k.name || k.ref || '') }); d += k.distance; });
  return slozi(r);
}
function izTelefona(j) { const r = { pts: j.pts, s: j.s, izvor: 'tel', lim: j.lim }; r.cum = kumul(j.pts); r.koraci = j.koraci.map(k => ({ s: r.cum[Math.min(k[0], r.cum.length - 1)], v: k[1], izl: k[2], ime: '' })); r.sem = j.semafori.map(i => ({ id: 's' + j.pts[i], vrsta: 'semafor', p: j.pts[i] })); if (!r.koraci.some(k => k.v === 'kraj')) r.koraci.push({ s: 1e12, v: 'kraj', izl: 0, ime: '' }); slozi(r); r.koraci.forEach(k => k.s = Math.min(k.s, r.m)); return r; }
function sifra6(s) { let i = 0, y = 0, x = 0; const r = []; const n = () => { let b, k = 0, v = 0; do { b = s.charCodeAt(i++) - 63; v |= (b & 31) << k; k += 5; } while (b >= 32); return v & 1 ? ~(v >> 1) : v >> 1; }; while (i < s.length) { y += n(); x += n(); r.push([x / 1e6, y / 1e6]); } return r; }
const VAL = { 9: 'blago desno', 10: 'desno', 11: 'ostro desno', 12: 'polukruzno', 13: 'polukruzno', 14: 'ostro lijevo', 15: 'lijevo', 16: 'blago lijevo', 18: 'izlaz desno', 19: 'izlaz lijevo', 20: 'izlaz desno', 21: 'izlaz lijevo', 23: 'drzi desno', 24: 'drzi lijevo', 26: 'kruzni', 4: 'kraj', 5: 'kraj', 6: 'kraj' };
function izValhalle(t) { const pts = [], kor = []; for (const l of t.legs) { const b = pts.length ? pts.length - 1 : 0, p = sifra6(l.shape); pts.push(...(pts.length ? p.slice(1) : p)); for (const m of l.maneuvers) if (VAL[m.type]) kor.push({ i: b + m.begin_shape_index, v: VAL[m.type], izl: m.roundabout_exit_count || 0, ime: lat((m.street_names || [])[0] || '') }); }
  const c = kumul(pts); return Object.assign(slozi({ pts, s: t.summary.time, izvor: 'net', koraci: kor.map(k => ({ s: c[k.i], v: k.v, izl: k.izl, ime: k.ime })) }), { autoput: t.summary.has_highway, putarina: t.summary.has_toll }); }
const cekaTel = {}; let brTel = 0; window.rutaTelefon = (id, s) => { const c = cekaTel[id]; delete cekaTel[id]; if (c) c(s); };
function telRuta(t, alt) { return new Promise((da, ne) => { if (!Tel || !OFF.rute) return ne(Error('nema')); const id = 'r' + (++brTel); cekaTel[id] = s => { const j = JSON.parse(s); j.greska || !j.pts.length ? ne(Error('ruta')) : da(izTelefona(j)); }; Tel.rutaTelefon(id, JSON.stringify(t), alt || 0, P.bezAutoputa, P.bezPutarine); }); }
let zadnjiZahtjev = 0; async function red() { const c = zadnjiZahtjev + 1100 - Date.now(); zadnjiZahtjev = Math.max(Date.now(), zadnjiZahtjev + 1100); if (c > 0) await ceka(c); }
async function mreza(t, alt) {
  await red();
  if (P.bezAutoputa || P.bezPutarine) { const q = { locations: t.map((p, i) => ({ lon: p[0], lat: p[1], type: i && i < t.length - 1 ? 'through' : 'break' })), costing: 'auto', costing_options: { auto: { use_highways: P.bezAutoputa ? 0 : .5, use_tolls: P.bezPutarine ? 0 : .5 } }, units: 'kilometers' }; if (alt && t.length === 2) q.alternates = 2;
    const j = await json('https://valhalla1.openstreetmap.de/route?json=' + encodeURIComponent(JSON.stringify(q)), 0); return [j.trip].concat((j.alternates || []).map(a => a.trip)).map(izValhalle); }
  const c = t.map(p => p[0].toFixed(6) + ',' + p[1].toFixed(6)).join(';') + `?overview=full&geometries=geojson&steps=true&alternatives=${alt && t.length === 2 ? 3 : 'false'}` + (t.length > 2 ? '&waypoints=0;' + (t.length - 1) : ''); let g;
  for (const h of ['https://routing.openstreetmap.de/routed-car/route/v1/driving/', 'https://router.project-osrm.org/route/v1/driving/']) try { const j = await json(h + c, 0); if (j.code === 'Ok') return j.routes.map(izOsrm); } catch (e) { g = e; } throw g || Error('ruta');
}
/* interneta ima -> server (zna nazive ulica); nema -> računa telefon */
async function rute(t, alt) { if (online()) try { return await mreza(t, alt); } catch (e) { /* probaj na telefonu */ } return [await telRuta(t, 0)]; }

/* sve rute do mjesta: ponuđene + preko okolnih gradova */
const GR = .004, kl = p => Math.round(p[0] / GR) + ',' + Math.round(p[1] / GR);
function uzorak(r, k) { const u = []; for (let s = 0; s < r.m; s += k) u.push(naLiniji(r, s).p); return u; }
function mreznica(r) { if (r.mr) return r.mr; r.mr = new Set(); for (const p of uzorak(r, 200)) for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) r.mr.add((Math.round(p[0] / GR) + x) + ',' + (Math.round(p[1] / GR) + y)); return r.mr; }
const isto = (a, b) => { const u = uzorak(a, Math.max(300, a.m / 400)), m = mreznica(b); return u.filter(p => m.has(kl(p))).length / u.length; };
function vracaSe(r) { const v = new Map(); let n = 0, k = 0; for (let s = 0; s < r.m; s += 60, k++) { const p = naLiniji(r, s).p, q = Math.round(p[0] / .0006) + ',' + Math.round(p[1] / .0005), z = v.get(q); if (z != null && s - z > 500) n++; else v.set(q, s); } return n / k; }
/* gradovi svijeta iz aplikacije (GeoNames): rute "preko" i traženje rade i bez interneta */
let gradoviS = null; async function sviGradovi() { if (!gradoviS) gradoviS = (await (await fetch('gradovi.txt')).text()).split('\n').filter(Boolean).map(l => { const x = l.split('\t'); return { n: x[0], p: [+x[2], +x[1]], v: +x[3], z: x[4] }; }); return gradoviS; }
async function gradovi(a, b) {
  const D = dist(a, b), dx = Math.max(.15, Math.abs(a[0] - b[0]) * .3, Math.abs(a[1] - b[1]) * .3), dy = Math.max(.12, Math.abs(a[1] - b[1]) * .2, Math.abs(a[0] - b[0]) * .25), x0 = Math.min(a[0], b[0]) - dx, x1 = Math.max(a[0], b[0]) + dx, y0 = Math.min(a[1], b[1]) - dy, y1 = Math.max(a[1], b[1]) + dy, min = D > 8e5 ? 80000 : D > 4e5 ? 25000 : 0;
  return (await sviGradovi()).filter(x => x.p[0] > x0 && x.p[0] < x1 && x.p[1] > y0 && x.p[1] < y1 && x.v >= min && dist(x.p, a) > Math.max(5000, D * .07) && dist(x.p, b) > Math.max(5000, D * .07) && (dist(a, x.p) + dist(x.p, b)) / D < 1.5);
}
function imenuj(R, g) { for (const r of R) { const u = uzorak(r, 600); r.gr = g.map(x => { let m = 1e9, k = 0; u.forEach((p, i) => { const d = dist(p, x.p); if (d < m) { m = d; k = i; } }); return { x, m, k }; }).filter(q => q.m < 2500); }
  for (const r of R) { let s = r.gr.filter(q => !R.every(o => o === r || o.gr.some(w => w.x === q.x))); if (!s.length) s = r.gr; r.preko = s.sort((a, b) => b.x.v - a.x.v).slice(0, 2).sort((a, b) => a.k - b.k).map(q => q.x.n).join(', '); } }
let pregledR = null;
const BOJE = ['#2f8bff', '#12a05c', '#e0650a', '#9b3fd1', '#d3122a', '#0a97a8'];
async function traziRute(cilj) {
  if (!zadnjiFix) return poruka('Čekam GPS da znam odakle krećete…', 5000); const od = zadnjiFix.p, M = pregledR = { cilj, R: [], k: 0, radi: true, od }; prati = false; zatvori(); crtajPregled(); map.easeTo({ padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 0 });
  try { M.R = await rute([od, cilj.p], true); } catch (e) { if (pregledR !== M) return; pregledR = null; crtajPregled(); centriraj(); return poruka(online() ? 'Do tog mjesta ne nalazim put' : 'Nema interneta. Za vožnju bez interneta prvo skinite kartu države.', 6000); }
  if (pregledR !== M) return; crtajPregled(true); let g = []; const D = dist(od, cilj.p);
  try { if (D > 7000) g = await gradovi(od, cilj.p); } catch (e) { /* bez gradova: ostaju osnovne rute */ } if (pregledR !== M) return; imenuj(M.R, g); crtajPregled();
  const kand = g.sort((a, b) => b.v / Math.pow(dist(od, b.p) + dist(b.p, cilj.p), 2) - a.v / Math.pow(dist(od, a.p) + dist(a.p, cilj.p), 2)); let pok = 0; const probano = [];
  for (const x of kand) { if (M.R.length >= 6 || pok >= 8) break; const prag = Math.max(5000, D * .06); if (M.R.some(r => r.gr.some(q => q.x === x)) || M.R.some(r => uzorak(r, 1500).some(p => dist(p, x.p) < prag)) || probano.some(q => dist(q, x.p) < prag)) continue;
    pok++; probano.push(x.p); let r; try { r = (await rute([od, x.p, cilj.p]))[0]; } catch (e) { continue; } if (pregledR !== M) return; const naj = Math.min(...M.R.map(q => q.s));
    if (r.s > naj * 1.7 || vracaSe(r) > .05 || M.R.some(q => isto(r, q) > .8)) continue; M.R.push(r); imenuj(M.R, g); crtajPregled(true); }
  M.radi = false; crtajPregled();
}
function crtajRute() { const M = pregledR; izvor('rute', !M ? [] : M.R.map((r, i) => ({ type: 'Feature', properties: { i, boja: i === M.k ? BOJE[i % 6] : '#8fa1b8' }, geometry: { type: 'LineString', coordinates: r.pts } })).sort((a, b) => (a.properties.i === M.k) - (b.properties.i === M.k))); }
let oznR = [];
function crtajPregled(okvir) {
  const M = pregledR, e = $('pregled'); document.body.classList.toggle('bira', !!M); e.hidden = !M; $('trazi').hidden = !!M || !!N; crtajRute(); oznR.forEach(m => m.remove()); oznR = []; if (!M) { ciljM.remove(); return; }
  ciljM.setLngLat(M.cilj.p).addTo(map); const min = Math.min(...M.R.map(r => r.s));
  M.R.forEach((r, i) => { const d = document.createElement('button'); d.className = 'oznR' + (i === M.k ? ' da' : ''); d.style.setProperty('--b', BOJE[i % 6]); d.textContent = trajanje(r.s); d.onclick = x => { x.stopPropagation(); M.k = i; crtajPregled(); }; oznR.push(new maplibregl.Marker({ element: d }).setLngLat(naLiniji(r, r.m * (.35 + .08 * i)).p).addTo(map)); });
  e.innerHTML = `<div class="pr1"><div><b>${esc(M.cilj.n)}</b><small>${esc(M.cilj.a || '')}</small></div><button id="prX">Zatvori</button></div><div class="prL">${M.R.map((r, i) => `<button class="${i === M.k ? 'da' : ''}" data-i="${i}" style="--b:${BOJE[i % 6]}"><b>${trajanje(r.s)}</b><span>${kmT(r.m)}</span><em>${r.preko ? 'preko: ' + esc(r.preko) : r.s === min ? 'najbrža' : 'ruta ' + (i + 1)}</em>${r.autoput ? '<i>ima autoput</i>' : ''}${r.putarina ? '<i>ima putarinu</i>' : ''}</button>`).join('')}</div>${M.radi ? '<p class="tr">Tražim još puteva…</p>' : ''}<div class="pr2"><button id="prK" ${M.R.length ? '' : 'disabled'}>Kreni</button><button id="prP" ${M.R.length ? '' : 'disabled'}>Proba vožnje</button><button id="prS">Sačuvaj mjesto</button></div>`;
  e.querySelectorAll('.prL button').forEach(b => b.onclick = () => { M.k = +b.dataset.i; crtajPregled(); }); $('prX').onclick = () => { pregledR = null; crtajPregled(); centriraj(); };
  $('prK').onclick = () => kreni(M.R[M.k], M.cilj); $('prP').onclick = () => kreni(M.R[M.k], M.cilj, true); $('prS').onclick = () => sacuvajMjesto(M.cilj);
  if (okvir && M.R.length) { const b = new maplibregl.LngLatBounds(); M.R.forEach(r => uzorak(r, r.m / 60).concat([M.cilj.p]).forEach(p => b.extend(p))); map.fitBounds(b, { padding: { top: 90, bottom: e.offsetHeight + 40, left: 80, right: 80 }, bearing: 0, pitch: 0, duration: 700 }); }
}

/* ---------- vođenje ---------- */
let N = null; let ciljM;
const OPIS = { 'lijevo': 'Skrenite lijevo', 'desno': 'Skrenite desno', 'blago lijevo': 'Skrenite blago lijevo', 'blago desno': 'Skrenite blago desno', 'ostro lijevo': 'Skrenite oštro lijevo', 'ostro desno': 'Skrenite oštro desno', 'drzi lijevo': 'Držite se lijevo', 'drzi desno': 'Držite se desno', 'izlaz lijevo': 'Izađite lijevo', 'izlaz desno': 'Izađite desno', 'polukruzno': 'Okrenite se polukružno', 'kraj': 'Odredište' };
const RB = ['', 'prvi', 'drugi', 'treći', 'četvrti', 'peti', 'šesti'], opis = k => k.v === 'kruzni' ? 'Na kružnom toku izađite na ' + (RB[k.izl] || k.izl + '.') + ' izlaz' : OPIS[k.v];
function kreni(r, cilj, proba, extra) {
  N = Object.assign({ r, cilj, s: 0, i: 0, van: 0, rec: {}, doSkr: 1e9, zadnjeRac: Date.now() }, extra); pregledR = null; crtajPregled(); ciljM.setLngLat(cilj.p).addTo(map); $('trazi').hidden = true; $('voznja').hidden = false; $('uputa').hidden = false; document.body.classList.add('vozi'); zatvori(); prati = true; $('bCentar').hidden = true; zumRuc = 0;
  crtajPut(); pripremiKartu(r); if (proba) simulacija(r); else { if (Tel) Tel.rad(true, 'Vodim vas: ' + cilj.n); uIstoriju(r, cilj); } reci('Krećemo. Do odredišta ima ' + rijeci(r.m)); if (zadnjiFix && !proba) vodi(zadnjiFix); centriraj(); adresaCilja(cilj);
}
function kraj(t) { if (!N) return; const pr = !!simul; clearInterval(simul); simul = null; N = null; $('voznja').hidden = $('uputa').hidden = true; $('cilj').hidden = true; $('trazi').hidden = false; document.body.classList.remove('vozi', 'blizu'); ciljM.remove(); crtajPut(); if (Tel) { if (SN) Tel.rad(true, 'Snimam rutu'); else Tel.rad(false, ''); } if (t) { reci(t); poruka(t, 6000); } if (pr) zadnjiFix = null; centriraj(); }
function crtajPut() { if (!N) { izvor('put', []); izvor('proslo', []); return; } const x = naLiniji(N.r, N.s); izvor('put', [lin([x.p].concat(N.r.pts.slice(x.i + 1)))]); izvor('proslo', x.i || N.s > 5 ? [lin(N.r.pts.slice(0, x.i + 1).concat([x.p]))] : []); }
function vodi(f) {
  const r = N.r, br = f.v > 3 ? f.br : null; let q = projekcija(f.p, r, N.s - 120, N.s + Math.max(600, f.v * 40), br); if (!q || q.o > 60) { const w = projekcija(f.p, r, 0, 1e12, br); if (w && (!q || w.o < q.o - 30)) q = w; }
  const prag = Math.max(40, Math.min(90, f.acc * 1.5));
  if (!q || q.o > prag) { if (!f.gruba) N.van++; if (N.van >= 3 && Date.now() - N.zadnjeRac > 9000) ponovo(f); $('uDalj').textContent = 'Van rute'; $('uTekst').textContent = 'Tražim novi put…'; return null; }
  N.van = 0; N.s = q.s; crtajPut(); const ost = r.m - q.s; let k = r.koraci.findIndex(x => x.s > q.s + 8); if (k < 0) k = r.koraci.length - 1; const K = r.koraci[k], d = Math.max(0, (K ? K.s : r.m) - q.s); N.doSkr = d;
  const sek = r.s * ost / r.m; $('vVrijeme').textContent = trajanje(sek); $('vKm').textContent = kmT(ost); $('vStize').textContent = satMin(new Date(Date.now() + sek * 1000));
  if (K) { $('strelica').innerHTML = STREL[K.v]; $('uDalj').textContent = kmT(d); $('uTekst').textContent = opis(K) + (K.v === 'kraj' ? ': ' + N.cilj.n : K.ime ? ', ' + K.ime : ''); const z = r.koraci[k + 1]; $('uZatim').textContent = z && z.s - K.s < 400 && K.v !== 'kraj' ? 'zatim ' + opis(z).toLowerCase() : ''; najavi(K, k, d, f.v, z); }
  $('cilj').hidden = ost > 700; document.body.classList.toggle('blizu', ost <= 700); if (ost < 25 || ost < 60 && f.v < 1.5) { kraj('Stigli ste na odredište'); return null; } return { p: q.p, br: naLiniji(r, Math.min(r.m, q.s + 6)).br };
}
function najavi(K, k, d, v, z) {
  const pr = v > 22 ? [2000, 800, 250] : v > 12 ? [800, 300, 70] : [350, 45], zn = N.rec[k] || (N.rec[k] = {}); let i = -1; pr.forEach((x, j) => { if (d <= x) i = j; });
  if (i < 0) { if (!zn.d && d > 3000) { zn.d = 1; reci('Nastavite pravo ' + rijeci(d), true); } return; } if (zn.p != null && zn.p >= i + 3 - pr.length) return; zn.p = i + 3 - pr.length; zn.d = 1;
  if (K.v === 'kraj') { if (d > 60) reci('Za ' + rijeci(d) + ' stižete na odredište'); return; } const o = opis(K), blizu = i === pr.length - 1, ime = K.ime && !/\d/.test(K.ime) ? ', ' + K.ime : ''; reci((blizu && d < 90 ? o : 'Za ' + rijeci(d) + ' ' + o.charAt(0).toLowerCase() + o.slice(1)) + ime + (blizu && z && z.s - K.s < 150 && z.v !== 'kraj' ? '. Zatim ' + opis(z).toLowerCase() : ''));
}
async function ponovo(f) {
  N.zadnjeRac = Date.now(); const M = N, vias = (M.vias || []).filter(x => x.s > M.s + 200); reci('Računam novu rutu');
  try { let t = [f.p, pomak(f.p, f.br, 15)].slice(0, 1).concat(vias.map(x => x.p), [M.cilj.p]), r = (await rute(t))[0]; if (N !== M) return; kopirajRutu(M, r, vias); } catch (e) { if (N === M) poruka('Nova ruta nije moguća bez interneta ili skinute karte', 5000); }
}
function kopirajRutu(M, r, vias) { M.r = r; M.s = 0; M.van = 0; M.rec = {}; if (vias) M.vias = vias.map(x => { const q = projekcija(x.p, r, 0, 1e12); return { p: x.p, s: q.s }; }); crtajPut(); if (zadnjiFix) vodi(zadnjiFix); }
function simulacija(r) { let s = 0; const kor = () => { if (!N) return; const d = N.doSkr, v = Math.min(d < 60 ? 8 : 22, 5 + s / 8), x = naLiniji(r, s); s += v; obradi(x.p, v, x.br, 5, false); }; clearInterval(simul); simul = setInterval(kor, 1000); zadnjiFix = null; kor(); }
async function adresaCilja(c) { $('ciljIme').textContent = c.n; $('ciljAdr').textContent = c.a || ''; if (c.broj || !online()) return; try { const a = await adresa(c.p); if (N && N.cilj === c && a) $('ciljAdr').textContent = a.pun; } catch (e) { /* ostaje ono što znamo */ } }
/* karta duž rute ostaje na telefonu, da ne nestane kad nestane signala */
const pl = (p, z) => { const n = 2 ** z, y = p[1] * RAD; return [Math.floor((p[0] + 180) / 360 * n), Math.floor((1 - Math.log(Math.tan(y) + 1 / Math.cos(y)) / Math.PI) / 2 * n)]; };
function pripremiKartu(r) { if (!Tel || !plocice || !online() || OFF.karta || r.m > 4e5) return; const u = new Set(); for (const z of [10, 12, 13, plocice.max]) for (let s = 0; s < r.m; s += 400) { const [x, y] = pl(naLiniji(r, s).p, z); u.add(plocice.t.replace('{z}', z).replace('{x}', x).replace('{y}', y)); } if (u.size < 1500) Tel.preuzmi(JSON.stringify([...u])); }

/* ---------- traženje ---------- */
const opisP = f => { const p = f.properties, u = lat(p.street || ''), n = lat(p.name || (u ? u + ' ' + (p.housenumber || '') : p.city || '')), a = [u && p.name !== p.street ? u + (p.housenumber ? ' ' + p.housenumber : '') : p.name && p.housenumber ? 'broj ' + p.housenumber : '', p.postcode, lat(p.city && lat(p.city) !== n ? p.city : ''), lat(p.county || p.state || ''), lat(p.country || '')].filter(Boolean); return { n: n.trim(), a: [...new Set(a)].join(', '), p: f.geometry.coordinates, broj: p.housenumber }; };
async function adresa(p) { const j = await json(`https://photon.komoot.io/reverse?lat=${p[1].toFixed(5)}&lon=${p[0].toFixed(5)}`, 2592000), f = j.features && j.features[0]; if (!f) return null; const o = opisP(f), q = f.properties; return Object.assign(o, { pun: [lat(q.street || q.name || ''), q.housenumber].filter(Boolean).join(' ') + (q.city ? ', ' + lat(q.city) : ''), mjesto: lat(q.city || q.district || q.county || o.n) }); }
let trBr = 0; const norma = s => lat(s).toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), DRZAVE = z => { try { return new Intl.DisplayNames(['bs', 'hr'], { type: 'region' }).of(z); } catch (e) { return z; } };
async function trazi(q) {
  const b = ++trBr, c = zadnjiFix ? zadnjiFix.p : [20, 43.273], k = q.match(/^\s*(-?\d+[.,]\d+)[,;\s]+(-?\d+[.,]\d+)\s*$/); if (k) return [{ n: 'Koordinate', a: q, p: [+k[2].replace(',', '.'), +k[1].replace(',', '.')] }];
  let r = Tel && OFF.karta ? JSON.parse(Tel.trazi(q, c[1], c[0])).map(m => ({ n: m[0], a: ['grad', 'grad', 'selo', 'naselje', 'zaselak', 'mjesto'][m[1]], p: [m[3], m[2]] })) : [];
  if (online()) try { const f = (await json(`https://photon.komoot.io/api/?limit=12&lat=${c[1].toFixed(2)}&lon=${c[0].toFixed(2)}&q=${encodeURIComponent(q)}`, 604800)).features.map(opisP); r = f.length ? f : r;
    if (!r.length && b === trBr) r = (await json('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=10&accept-language=bs,hr,sr-Latn&q=' + encodeURIComponent(q), 604800)).map(x => ({ n: lat(x.name || x.display_name.split(',')[0]), a: lat(x.display_name), p: [+x.lon, +x.lat] })); } catch (e) { /* ostaje popis s telefona */ }
  if (!r.length) { const m = norma(q); r = (await sviGradovi()).filter(x => norma(x.n).startsWith(m)).sort((x, y) => (norma(y.n) === m) - (norma(x.n) === m) || y.v / (3e5 + dist(c, y.p)) - x.v / (3e5 + dist(c, x.p))).slice(0, 12).map(x => ({ n: x.n, a: DRZAVE(x.z), p: x.p })); }
  return b === trBr ? r : null;
}
/* mjesta u blizini */
const BLIZU = { Pumpa: 'amenity=fuel', Parking: 'amenity=parking', Bolnica: 'amenity=hospital', Apoteka: 'amenity=pharmacy', Restoran: 'amenity=restaurant', 'Džamija': 'amenity=place_of_worship][religion=muslim', Prodavnica: 'shop=supermarket', Servis: 'shop=car_repair', Hotel: 'tourism=hotel', Bankomat: 'amenity=atm' };
async function uBlizini(k) {
  if (!zadnjiFix) return poruka('Čekam GPS…'); const p = zadnjiFix.p; $('rez').innerHTML = '<p class="nap">Tražim…</p>'; let l = [];
  try { for (const m of [6000, 30000]) { l = (await overpass(`[out:json][timeout:25];nwr[${BLIZU[k]}](around:${m},${p[1].toFixed(2)},${p[0].toFixed(2)});out center 150;`, 604800)).elements; if (l.length > 2) break; } } catch (e) { if ($('rez')) $('rez').innerHTML = `<p class="nap">${online() ? 'Podaci trenutno nisu dostupni, pokušajte opet.' : 'Za ovo treba internet.'}</p>`; return; }
  if (!$('rez')) return; l = l.map(e => { const t = e.tags || {}, c = e.center || e; return { n: lat(t.name || t.brand || t.operator || k), a: [lat(t['addr:street'] || ''), t['addr:housenumber']].filter(Boolean).join(' '), p: [c.lon, c.lat] }; }).sort((a, b) => dist(p, a.p) - dist(p, b.p)).slice(0, 25);
  $('rez').innerHTML = l.map(m => redM(m)).join('') || '<p class="nap">Ništa u blizini.</p>'; veziM();
}
let mjesta = S.get('mjesta', []), istorija = S.get('istorija', []), snimljene = S.get('rute', []);
const redM = (m, x) => `<button class="red" data-m='${esc(JSON.stringify(m)).replace(/'/g, '&#39;')}'><b>${esc(m.t || m.n)}</b><small>${esc((m.t ? m.n + ' · ' : '') + (m.a || '') + (zadnjiFix ? ' · ' + kmT(dist(zadnjiFix.p, m.p)) : ''))}</small></button>${x || ''}`;
const veziM = () => $('pTijelo').querySelectorAll('[data-m]').forEach(b => b.onclick = () => traziRute(JSON.parse(b.dataset.m)));
function plocaTrazi(q) {
  otvoriP('Gdje idete?', `<input id="polje" placeholder="Mjesto, ulica i broj, firma…" autocomplete="off" enterkeyhint="search"><div class="cip">${Object.keys(BLIZU).map(k => `<button data-c="${k}">${k}</button>`).join('')}</div><div id="rez"></div>`); const i = $('polje'); let t;
  const pocetno = () => { const ned = []; istorija.forEach(h => { if (ned.length < 8 && !ned.some(n => dist(n.p, h.p) < 60)) ned.push({ n: h.n, a: h.a, p: h.p }); }); $('rez').innerHTML = mjesta.map((m, k) => `<div class="par">${redM(m, `<button class="bris" data-k="${k}" aria-label="Izbriši">${I.brisi}</button>`)}</div>`).join('') + (ned.length ? '<h2>Nedavno</h2>' : '') + ned.map(m => redM(m)).join('') || '<p class="nap">Upišite gdje idete ili dodirnite mikrofon. Možete i dugo držati prst na mapi.</p>'; veziM(); $('rez').querySelectorAll('.bris').forEach(b => b.onclick = () => { mjesta.splice(+b.dataset.k, 1); S.set('mjesta', mjesta); pocetno(); }); };
  const kreniT = async () => { const v = i.value.trim(); if (v.length < 2) return pocetno(); $('rez').innerHTML = '<p class="nap">Tražim…</p>'; const r = await trazi(v); if (!r || !$('rez')) return; $('rez').innerHTML = r.map(m => redM(m)).join('') || `<p class="nap">Ništa nije nađeno za „${esc(v)}“.${online() ? '' : ' Bez interneta se mogu naći gradovi i sela iz skinutih karata.'}</p>`; veziM(); };
  i.oninput = () => { clearTimeout(t); t = setTimeout(kreniT, 500); }; i.onkeydown = e => { if (e.key === 'Enter') { i.blur(); clearTimeout(t); kreniT(); } }; $('pTijelo').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { clearTimeout(t); trBr++; i.blur(); uBlizini(b.dataset.c); }); pocetno(); if (q) { i.value = q; kreniT(); } else i.focus();
}
window.izgovoreno = t => plocaTrazi(t);
window.otvoriGeo = g => { const m = g.match(/^geo:(-?[\d.]+),(-?[\d.]+)/), q = (g.match(/[?&]q=([^&]+)/) || [])[1], t = q && decodeURIComponent(q.replace(/\+/g, ' ')), k = t && t.match(/^(-?[\d.]+),(-?[\d.]+)(?:\((.*)\))?/); const c = k || (m && (+m[1] || +m[2]) ? m : null); const ide = () => c ? traziRute({ n: k && k[3] || 'Odabrano mjesto', a: '', p: [+c[2], +c[1]] }) : t && plocaTrazi(t); let n = 0; (function cek() { if (zadnjiFix && gotova || ++n > 40) ide(); else setTimeout(cek, 500); })(); };
function sacuvajMjesto(c) { otvoriP('Sačuvaj mjesto', ['Kuća', 'Posao', 'Omiljeno'].map(t => `<button class="red" data-t="${t}"><b>${t}</b><small>${esc(c.n)}</small></button>`).join('')); $('pTijelo').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = b.dataset.t; if (t !== 'Omiljeno') mjesta = mjesta.filter(m => m.t !== t); mjesta.push({ t: t === 'Omiljeno' ? '' : t, n: c.n, a: c.a, p: c.p }); S.set('mjesta', mjesta); zatvori(); poruka('Mjesto je sačuvano'); }); }
function uIstoriju(r, c) { istorija.unshift({ n: c.n, a: c.a || '', p: c.p, m: r.m, s: r.s, preko: r.preko || '', kad: Date.now() }); istorija.length = Math.min(istorija.length, 300); S.set('istorija', istorija); }

/* ---------- snimanje rute ---------- */
let SN = null;
function snimaj(p, acc, gruba) { if (!SN || simul || gruba || acc > 40) return; const z = SN.p[SN.p.length - 1]; if (z && dist(z, p) < 8) return; if (z) SN.m += dist(z, p); SN.p.push([+p[0].toFixed(6), +p[1].toFixed(6)]); $('snimaKm').textContent = kmT(SN.m); crtajTrag(); if (SN.p.length % 10 === 0) S.set('snima', SN); }
function crtajTrag() { izvor('trag', SN && SN.p.length > 1 ? [lin(SN.p)] : []); }
function snimanje() { if (SN) return zavrsiS(); SN = { p: [], m: 0, kad: Date.now() }; if (Tel) Tel.rad(true, 'Snimam rutu'); prikS(); reci('Snimam rutu'); if (zadnjiFix) snimaj(zadnjiFix.p, zadnjiFix.acc, zadnjiFix.gruba); zatvori(); }
function prikS() { document.body.classList.toggle('snima', !!SN); $('snimaTraka').hidden = !SN; $('bSnimaj').lastElementChild.textContent = SN ? 'Stani' : 'Snimaj'; $('snimaKm').textContent = SN ? kmT(SN.m) : ''; }
function pojednostavi(p, tol) { if (p.length < 3) return p; const k = new Uint8Array(p.length), st = [[0, p.length - 1]]; k[0] = k[p.length - 1] = 1; while (st.length) { const [a, b] = st.pop(); let m = 0, i = 0; for (let j = a + 1; j < b; j++) { const d = naOdsj(p[j], p[a], p[b])[0]; if (d > m) { m = d; i = j; } } if (m > tol) { k[i] = 1; st.push([a, i], [i, b]); } } return p.filter((_, i) => k[i]); }
async function zavrsiS() {
  const s = SN; SN = null; prikS(); crtajTrag(); S.set('snima', null); if (Tel) { if (N) Tel.rad(true, 'Vodim vas: ' + N.cilj.n); else Tel.rad(false, ''); } if (s.m < 80) return poruka('Ruta je prekratka, nije sačuvana');
  const d = new Date(s.kad), R = { id: 'r' + s.kad, n: `Ruta ${d.getDate()}.${d.getMonth() + 1}. u ${satMin(d)}`, p: pojednostavi(s.p, 6), m: s.m, kad: s.kad, traj: Date.now() - s.kad }; snimljene.unshift(R); if (!S.set('rute', snimljene)) poruka('Memorija aplikacije je puna, izbrišite neke rute'); else { reci('Ruta je sačuvana'); poruka('Ruta je sačuvana u Moje sačuvane rute'); }
  try { const a = await adresa(R.p[0]), b = await adresa(R.p[R.p.length - 1]); if (a && b) { R.n = a.mjesto === b.mjesto ? `${a.pun} → ${b.pun}` : `${a.mjesto} → ${b.mjesto}`; S.set('rute', snimljene); } } catch (e) { /* ostaje naziv s datumom */ }
}
async function voziSnimljenu(R, nazad, proba) {
  if (!zadnjiFix && !proba) return poruka('Čekam GPS…'); const pts = nazad ? R.p.slice().reverse() : R.p, r0 = { pts, cum: kumul(pts) }; r0.m = r0.cum[r0.cum.length - 1]; const imena = R.n.split(' → '), cilj = { n: imena.length === 2 ? imena[nazad ? 0 : 1] : R.n, a: 'Snimljena ruta', p: pts[pts.length - 1] };
  let s0 = 0; if (!proba) { const q = projekcija(zadnjiFix.p, r0, 0, 1e12); if (q.d < 150 && r0.m - q.s > 200) s0 = q.s; } const ost = r0.m - s0, n = Math.min(20, Math.max(1, Math.round(ost / 2500))), vias = []; for (let i = 0; i < n; i++) { const s = s0 + ost * (i + (s0 || proba ? 1 : 0)) / (n + 1); vias.push({ p: naLiniji(r0, s).p, s }); }
  zatvori(); poruka('Spremam snimljenu rutu…'); const od = proba ? pts[0] : zadnjiFix.p, doP = s0 || proba ? 0 : dist(od, pts[0]); let r = null; try { r = (await rute([od].concat(vias.map(v => v.p), [cilj.p])))[0]; if (r.m > (ost + doP * 1.8) * 1.2 + 400 || vracaSe(r) > .08) r = null; } catch (e) { /* vodi po samom tragu */ }
  if (!r) r = { pts, cum: r0.cum, m: r0.m, s: Math.max(60, R.traj / 1000), koraci: [{ s: r0.m, v: 'kraj', izl: 0, ime: '' }] }; kreni(r, cilj, proba, { vias: vias.map(v => ({ p: v.p, s: projekcija(v.p, r, 0, 1e12).s })) });
}

/* ---------- ploče ---------- */
let otvorena = null;
function otvoriP(n, h, nazad) { $('pNaslov').textContent = n; $('pTijelo').innerHTML = h; $('pTijelo').scrollTop = 0; $('ploca').hidden = false; otvorena = nazad || zatvori; }
function zatvori() { $('ploca').hidden = true; otvorena = null; if (document.activeElement) document.activeElement.blur(); }
window.nazad = () => { if (otvorena) otvorena(); else if (pregledR) $('prX').click(); else if (N) poruka('Vožnja traje. Za kraj dodirnite Prekini.'); else if (Tel) Tel.izadji(); };
window.poruka = poruka;
const datum = t => { const d = new Date(t); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}. ${satMin(d)}`; };
let potvrda = 0; function dvaput(b, f) { if (b.dataset.p) return f(); b.dataset.p = 1; const t = b.innerHTML; b.textContent = 'Sigurno?'; setTimeout(() => { delete b.dataset.p; b.innerHTML = t; }, 3000); }
function plocaRute(tab) {
  tab = tab || 's'; const s = tab === 's'; otvoriP('Moje rute', `<div class="tab"><button data-t="s" class="${s ? 'da' : ''}">Moje sačuvane rute</button><button data-t="i" class="${s ? '' : 'da'}">Istorija</button></div>` + (s ? `<button class="veliko crv" id="rSn">${SN ? 'Zaustavi snimanje' : 'Snimaj novu rutu'}</button>` + (snimljene.map((r, i) => `<div class="kart"><b>${esc(r.n)}</b><small>${kmT(r.m)} · ${datum(r.kad)}</small><div><button data-v="${i}">Vozi</button><button data-z="${i}">Vozi nazad</button><button data-n="${i}">Ime</button><button class="bris" data-b="${i}">Izbriši</button></div></div>`).join('') || '<p class="nap">Još nema sačuvanih ruta. Dodirnite „Snimaj novu rutu“ i vozite, a put će se zapamtiti ovdje.</p>')
    : istorija.map((h, i) => `<div class="kart"><b>${esc(h.n)}</b><small>${esc([h.a, h.preko && 'preko: ' + h.preko, kmT(h.m), datum(h.kad)].filter(Boolean).join(' · '))}</small><div><button data-h="${i}">Idi opet</button><button class="bris" data-d="${i}">Izbriši</button></div></div>`).join('') + (istorija.length ? '<button class="veliko" id="iSve">Izbriši cijelu istoriju</button>' : '<p class="nap">Istorija je prazna. Svaka ruta kojom krenete zapisuje se ovdje sama.</p>')));
  const T = $('pTijelo'), na = (q, f) => T.querySelectorAll(q).forEach(b => b.onclick = () => f(b)); na('.tab button', b => plocaRute(b.dataset.t)); if ($('rSn')) $('rSn').onclick = snimanje;
  na('[data-v]', b => voziSnimljenu(snimljene[b.dataset.v])); na('[data-z]', b => voziSnimljenu(snimljene[b.dataset.z], true)); na('[data-b]', b => dvaput(b, () => { snimljene.splice(b.dataset.b, 1); S.set('rute', snimljene); plocaRute('s'); }));
  na('[data-n]', b => { const r = snimljene[b.dataset.n], k = b.closest('.kart').querySelector('b'); k.innerHTML = '<input>'; const i = k.firstChild; i.value = r.n; i.focus(); i.onblur = () => { r.n = i.value.trim() || r.n; S.set('rute', snimljene); plocaRute('s'); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; });
  na('[data-h]', b => { const h = istorija[b.dataset.h]; traziRute({ n: h.n, a: h.a, p: h.p }); }); na('[data-d]', b => dvaput(b, () => { istorija.splice(b.dataset.d, 1); S.set('istorija', istorija); plocaRute('i'); })); if ($('iSve')) $('iSve').onclick = () => dvaput($('iSve'), () => { istorija = []; S.set('istorija', istorija); plocaRute('i'); });
}
function plocaZupcanik() { otvoriP('Rute', `<button class="veliko crv" id="zS">${SN ? 'Zaustavi snimanje' : 'Snimaj rutu'}</button><button class="veliko" id="zM">Moje sačuvane rute</button><button class="veliko" id="zI">Istorija</button><button class="veliko" id="zO">Moje oznake na putu</button>`); $('zS').onclick = snimanje; $('zM').onclick = () => plocaRute('s'); $('zI').onclick = () => plocaRute('i'); $('zO').onclick = plocaOznake; }
function plocaOznake() { otvoriP('Moje oznake', oznake.map((o, i) => `<div class="kart"><b>${V[o.vrsta].n}</b><small>${datum(o.kad)}${zadnjiFix ? ' · ' + kmT(dist(zadnjiFix.p, o.p)) : ''}</small><div><button class="bris" data-b="${i}">Izbriši</button></div></div>`).join('') || '<p class="nap">Nema oznaka. U vožnji dodirnite trougao i izaberite šta je na putu.</p>', plocaZupcanik); $('pTijelo').querySelectorAll('[data-b]').forEach(b => b.onclick = () => { oznake.splice(b.dataset.b, 1); S.set('oznake', oznake); crtajTacke(); plocaOznake(); }); }
function plocaPrijavi() { otvoriP('Šta je na putu?', '<div class="mreza">' + ['policija', 'kamera', 'radovi', 'auto'].map(v => `<button data-v="${v}" class="v-${v}">${I[v]}<span>${V[v].n}</span></button>`).join('') + '</div><p class="nap">Oznaka ostaje na ovom telefonu i upozoriće vas kad opet naiđete. Auto na putu se briše samo, poslije tri sata.</p>'); $('pTijelo').querySelectorAll('[data-v]').forEach(b => b.onclick = () => oznaci(b.dataset.v)); }

/* ---------- podešavanja (tri tačkice) ---------- */
const izbor = (k, l) => `<div class="izbor" data-k="${k}">${l.map(([v, n]) => `<button data-v='${JSON.stringify(v)}' class="${P[k] === v ? 'da' : ''}">${n}</button>`).join('')}</div>`;
const prek = (k, n, o) => `<label class="prek"><span>${n}${o ? `<small>${o}</small>` : ''}</span><input type="checkbox" data-p="${k}" ${P[k] ? 'checked' : ''}><i></i></label>`;
function plocaPodesavanja() {
  otvoriP('Podešavanja', `<button class="veliko" id="pK">Karte za vožnju bez interneta</button><button class="veliko" id="pU">Uvezi kamere i mjesta</button><button class="veliko" id="pG">Glas</button><h2>Ruta</h2>${prek('bezAutoputa', 'Izbjegavaj autoput')}${prek('bezPutarine', 'Izbjegavaj naplatne rampe')}
  <h2>Izgled mape</h2>${izbor('izgled', [['auto', 'Sam mijenja'], ['dan', 'Dnevni'], ['noc', 'Noćni']])}<h2>Pozadina</h2>${izbor('pozadina', [['liberty', 'Šarena'], ['bright', 'Vedra'], ['positron', 'Svijetla'], ['fiord', 'Plava']])}<h2>Prikaz</h2>${izbor('tri', [[0, '2D'], [1, '3D'], [2, '4D']])}<h2>Slova na mapi</h2>${izbor('slova', [[.85, 'Mala'], [1, 'Srednja'], [1.3, 'Velika']])}
  <h2>Izvor mape</h2>${izbor('izvor', [['auto', 'Internet'], ['telefon', 'S telefona'], ['tomtom', 'TomTom'], ['here', 'HERE']])}<div id="klj"></div><p class="nap mali">Karta © OpenStreetMap. Mapa: OpenFreeMap, mapsforge. Rute: OSRM, Valhalla (FOSSGIS), BRouter. Pretraga: Photon. Gradovi: GeoNames.<br>Igo Sjenica 1.2</p>`);
  const klj = () => { const k = P.izvor === 'tomtom' ? 'kljucTT' : P.izvor === 'here' ? 'kljucHere' : null; $('klj').innerHTML = !k ? '' : `<input id="kljI" placeholder="Upišite svoj ${k === 'kljucTT' ? 'TomTom' : 'HERE'} ključ" autocomplete="off"><p class="nap">Ključ se otvara na stranici za programere kod ${k === 'kljucTT' ? 'TomTom-a. S njim dobijate i žive radove, kvarove i nesreće' : 'HERE-a'}.</p>`; if (k) { $('kljI').value = P[k]; $('kljI').onchange = () => { P[k] = $('kljI').value.trim(); spremiP(); primijeniStil(); tomtomPromet(); }; } }; klj();
  veziP(k => { if (k === 'izvor') klj(); if (k === 'telefon' || k === 'izvor' && P.izvor === 'telefon' && !OFF.karta) poruka('Prvo skinite kartu države'); if (k === 'tri') b3d(); if (/izgled|pozadina|tri|slova|izvor/.test(k)) { if (k !== 'izgled' && k !== 'izvor') stil = ''; primijeniStil(); } }); $('pK').onclick = plocaKarte; $('pU').onclick = plocaUvoz; $('pG').onclick = plocaGlas;
}
function veziP(f) { const T = $('pTijelo'); T.querySelectorAll('.izbor').forEach(d => d.querySelectorAll('button').forEach(b => b.onclick = () => { P[d.dataset.k] = JSON.parse(b.dataset.v); spremiP(); d.querySelectorAll('button').forEach(x => x.classList.toggle('da', x === b)); f(d.dataset.k); })); T.querySelectorAll('[data-p]').forEach(c => { if (c.type === 'checkbox') c.onchange = () => { P[c.dataset.p] = c.checked; spremiP(); f(c.dataset.p); }; }); }
function plocaGlas() {
  otvoriP('Glas', GLASOVI.map(g => `<button class="red gl ${P.glas === g.id ? 'da' : ''}" data-g="${g.id}"><b>${g.n}</b></button>`).join('') + `<p class="nap" id="glNap">Glasove daje telefon. Ako neki jezik fali, instalirajte ga ovdje.</p><button class="veliko" id="glI">Instaliraj glasove</button><h2>Šta da izgovara</h2>${prek('gOgr', 'Ograničenje brzine')}${prek('gPrek', 'Prekoračili ste brzinu')}${prek('gKam', 'Kamera za brzinu')}${prek('gPol', 'Policija')}${prek('gRad', 'Radovi i auto na putu')}${prek('gSem', 'Semafor')}`, plocaPodesavanja); veziP(() => { });
  $('pTijelo').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { P.glas = b.dataset.g; spremiP(); $('pTijelo').querySelectorAll('.gl').forEach(x => x.classList.toggle('da', x === b)); postaviGlas('Za 300 metara skrenite lijevo'); }); $('glI').onclick = () => Tel && Tel.instalirajGlas();
}
function postaviGlas(proba) { const g = GLASOVI.find(x => x.id === P.glas) || GLASOVI[0]; if (Tel) Tel.glas(g.j, g.v, g.r, proba ? govorno(proba) : ''); }

/* ---------- karte bez interneta ---------- */
const DRZ = { world: 'Cijeli svijet, gruba karta', europe: 'Evropa', asia: 'Azija', africa: 'Afrika', russia: 'Rusija', 'north-america': 'Sjeverna Amerika', 'south-america': 'Južna Amerika', 'central-america': 'Srednja Amerika', 'australia-oceania': 'Australija i Okeanija', serbia: 'Srbija', 'bosnia-herzegovina': 'Bosna i Hercegovina', montenegro: 'Crna Gora', kosovo: 'Kosovo', croatia: 'Hrvatska', macedonia: 'Sjeverna Makedonija', 'north-macedonia': 'Sjeverna Makedonija', slovenia: 'Slovenija', albania: 'Albanija', turkey: 'Turska', germany: 'Njemačka', austria: 'Austrija', switzerland: 'Švicarska', italy: 'Italija', france: 'Francuska', spain: 'Španija', portugal: 'Portugal', greece: 'Grčka', bulgaria: 'Bugarska', romania: 'Rumunija', hungary: 'Mađarska', 'czech-republic': 'Češka', slovakia: 'Slovačka', poland: 'Poljska', netherlands: 'Holandija', belgium: 'Belgija', luxembourg: 'Luksemburg', denmark: 'Danska', sweden: 'Švedska', norway: 'Norveška', finland: 'Finska', 'united-kingdom': 'Velika Britanija', 'great-britain': 'Velika Britanija', 'ireland-and-northern-ireland': 'Irska', ukraine: 'Ukrajina', belarus: 'Bjelorusija', moldova: 'Moldavija', cyprus: 'Kipar', malta: 'Malta', 'gcc-states': 'Saudijska Arabija, Emirati, Katar, Kuvajt, Bahrein, Oman', 'israel-and-palestine': 'Palestina i Izrael', jordan: 'Jordan', syria: 'Sirija', iraq: 'Irak', iran: 'Iran', lebanon: 'Liban', yemen: 'Jemen', egypt: 'Egipat', morocco: 'Maroko', tunisia: 'Tunis', algeria: 'Alžir', libya: 'Libija', china: 'Kina', india: 'Indija', japan: 'Japan', pakistan: 'Pakistan', 'us': 'SAD', canada: 'Kanada', mexico: 'Meksiko', brazil: 'Brazil', australia: 'Australija' };
const ime = id => { const k = id.replace(/\/$/, '').split('/').pop(); return DRZ[k] || k.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '); };
let spis = {}, putSada = null, cekaSpis = null; window.spisakKarata = (p, j) => { spis[p] = JSON.parse(j); if (putSada === p && $('spis')) crtajSpis(); };
const PRVO = ['europe/serbia', 'europe/bosnia-herzegovina', 'europe/montenegro', 'europe/kosovo', 'europe/croatia', 'europe/turkey', 'asia/gcc-states'];
const mb = b => b > 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.round(b / 1e6) + ' MB';
window.offlineStanje = j => { const s = OFF.karta; OFF = JSON.parse(j); if ($('moje')) crtajMoje(); if ($('spis') && putSada != null) crtajSpis(); if (s !== OFF.karta && map) primijeniStil(); };
window.kartaStigla = id => poruka('Karta je skinuta: ' + ime(id), 5000);
function crtajMoje() {
  const p = Object.keys(OFF.paketi), d = Object.entries(OFF.dl); $('moje').innerHTML = (d.length ? d.map(([f, x]) => `<div class="kart"><b>${f.endsWith('.rd5') ? 'Putevi ' + f.slice(0, -4) : ime(x.paket)}</b><small>${x.od > 0 ? mb(x.ima) + ' od ' + mb(x.od) : 'čeka'}${x.ceka ? ' · čeka mrežu' : ''}</small><progress max="100" value="${x.od > 0 ? x.ima / x.od * 100 : 0}"></progress></div>`).join('') : '') + p.map(i => `<div class="kart"><b>${esc(ime(i))}</b><small>Karta od ${datum(OFF.paketi[i].datum).split(' ')[0]}</small><div><button class="bris" data-b="${i}">Izbriši</button></div></div>`).join('') + (p.length || d.length ? '' : '<p class="nap">Još nema skinutih karata. Skinite državu u kojoj vozite, pa mapa i navigacija rade i bez interneta.</p>') + `<p class="nap mali">Zauzeto ${mb(OFF.zauzetoMB * 1048576 || 0)}, slobodno ${mb(OFF.slobodnoMB * 1048576 || 0)}</p>`;
  $('moje').querySelectorAll('[data-b]').forEach(b => b.onclick = () => dvaput(b, () => Tel.obrisi(b.dataset.b)));
}
function crtajSpis() {
  const l = putSada === '*' ? PRVO.map(id => ({ id })) : spis[putSada]; if (!l) return $('spis').innerHTML = '<p class="nap">Učitavam spisak…</p>'; if (!l.length) return $('spis').innerHTML = '<p class="nap">Spisak se ne može učitati. Provjerite internet.</p>';
  $('spis').innerHTML = l.slice().sort((a, b) => putSada === '*' ? 0 : ime(a.id).localeCompare(ime(b.id))).map(x => { const ima = OFF.paketi[x.id], ide = OFF.dl[x.id.replace(/\//g, '~') + '.map']; return x.mapa ? `<button class="red" data-o="${x.id}/"><b>${esc(ime(x.id))}</b><small>${x.id.includes('/') ? 'po dijelovima' : 'otvori'}</small></button>` : `<button class="red" data-s="${x.id}" ${ima || ide ? 'disabled' : ''}><b>${esc(ime(x.id))}</b><small>${ima ? 'skinuto' : ide ? 'skida se…' : 'Skini' + (x.vel ? ' · ' + x.vel + 'B i putevi' : '')}</small></button>`; }).join('');
  $('spis').querySelectorAll('[data-o]').forEach(b => b.onclick = () => plocaSpis(b.dataset.o)); $('spis').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { b.disabled = true; b.lastElementChild.textContent = 'krećem…'; Tel.skini(b.dataset.s); poruka('Skidam: ' + ime(b.dataset.s)); });
}
function plocaSpis(p) { putSada = p; otvoriP(p ? ime(p) : 'Cijeli svijet', '<div id="spis"></div>', () => { const g = p.split('/').slice(0, -2).join('/'); p ? plocaSpis(g ? g + '/' : '') : plocaKarte(); }); crtajSpis(); if (!spis[p] || !spis[p].length) { delete spis[p]; if (Tel) Tel.spisak(p); } }
function plocaKarte() { putSada = '*'; otvoriP('Karte bez interneta', `<div id="moje"></div><button class="veliko" id="kP">Provjeri ažuriranje</button><label class="prek"><span>Skidaj samo preko Wi-Fi mreže</span><input type="checkbox" id="kW" ${OFF.wifi ? 'checked' : ''}><i></i></label><h2>Skini kartu</h2><div id="spis"></div><button class="veliko" id="kS">Cijeli svijet, sve države</button>`, plocaPodesavanja); crtajMoje(); crtajSpis(); $('kP').onclick = () => { poruka('Provjeravam…'); if (Tel) Tel.provjeriNove(); }; $('kW').onchange = e => Tel && Tel.samoWifi(e.target.checked); $('kS').onclick = () => plocaSpis(''); }
let novo = '[]'; window.azuriranje = (l, m, r) => { const a = JSON.parse(l); if (!a.length) { if (r) poruka('Sve karte su najnovije'); return; } novo = l; const k = a.filter(x => !x.startsWith('rd:')).map(ime), pt = a.some(x => x.startsWith('rd:')); $('novaTekst').textContent = [k.join(', '), pt && 'novi putevi'].filter(Boolean).join(' i ') + ` (${m} MB)`; if (!novaApp) { $('nova').firstElementChild.textContent = 'Ima nova karta'; $('nova').hidden = false; } };
/* nova verzija aplikacije: izgled, podešavanja i opcije */
const VERZIJA = 3, GRANA = 'https://raw.githubusercontent.com/elvirsjenica-a11y/vaktija/igo-sjenica-apk/'; let novaApp = '';
async function provjeriApp() { try { const v = await json(GRANA + 'verzija.json', 0); if (v.verzija > VERZIJA) { novaApp = GRANA + 'IgoSjenica.apk'; $('nova').firstElementChild.textContent = 'Ima nova verzija aplikacije'; $('novaTekst').textContent = 'Igo Sjenica ' + v.ime; $('nova').hidden = false; } } catch (e) { /* nema interneta */ } }

/* ---------- početak ---------- */
function b3d() { $('b3d').textContent = ['2D', '3D', '4D'][P.tri]; }
function pocni() {
  $('bGlasnije').innerHTML = I.glasnije; $('bTise').innerHTML = I.tise; $('bPrijavi').innerHTML = I.prijavi; $('bZupcanik').innerHTML = I.zupcanik; $('bMik').innerHTML = I.mik; $('bZatvori').innerHTML = I.nazad; b3d();
  const z = S.get('gdje', { c: [20, 43.273], z: 12 }); map = new maplibregl.Map({ container: 'karta', style: PRAZAN, center: z.c, zoom: z.z, pitch: P.tri ? 45 : 0, maxPitch: 70, preserveDrawingBuffer: S.get('cuvajSliku', false), attributionControl: { compact: true }, fadeDuration: 150, transformRequest: u => ({ url: /^https:\/\/(tiles\.openfreemap\.org)/.test(u) ? 'kes://' + u : u }) }); window.karta = map;
  map.on('style.load', () => { if (stil) dodajSlojeve(); }); map.on('error', e => console.log('karta:', e.error && e.error.message)); map.on('moveend', () => { const c = map.getCenter().toArray(), z = map.getZoom(); S.set('gdje', { c, z: Math.min(15, z) }); if (kamere.length) { const k = kamK(...c) + (z < 9 ? 'a' : z < 11 ? 'b' : 'c'); if (k !== kamVidi) { kamVidi = k; crtajTacke(); } } });
  const rucno = e => { if (!e.originalEvent) return; prati = false; rucnoKad = Date.now(); if (!pregledR) $('bCentar').hidden = false; }; ['dragstart', 'zoomstart', 'rotatestart', 'pitchstart'].forEach(d => map.on(d, rucno)); setInterval(() => { if (N && !prati && !otvorena && Date.now() - rucnoKad > 15000) centriraj(); }, 2000);
  let dugo; const dodir = async p => { const c = { n: 'Mjesto na mapi', a: '', p }; try { const a = await adresa(p); if (a) { c.n = a.n || a.pun; c.a = a.a; } } catch (e) { /* bez adrese */ } if (!N) traziRute(c); };
  map.on('touchstart', e => { clearTimeout(dugo); if (e.points.length === 1) dugo = setTimeout(() => dodir([e.lngLat.lng, e.lngLat.lat]), 650); }); ['touchend', 'touchmove', 'touchcancel', 'dragstart'].forEach(d => map.on(d, () => clearTimeout(dugo))); map.on('contextmenu', e => { if (!('ontouchstart' in window)) dodir([e.lngLat.lng, e.lngLat.lat]); });
  map.on('click', e => { if (!pregledR || !gotova) return; const f = map.queryRenderedFeatures(e.point, { layers: ['rute-dodir'] }); if (f.length) { const o = f.find(x => x.properties.i !== pregledR.k) || f[0]; pregledR.k = o.properties.i; crtajPregled(); } });
  const v = document.createElement('div'); v.className = 'vozac'; v.innerHTML = '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#2f8bff" fill-opacity=".22"/><path d="M24 5L38 39 24 32 10 39z" fill="#0b4fc4" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>'; vozac = new maplibregl.Marker({ element: v, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat(z.c);
  const c = document.createElement('div'); c.className = 'zastava'; c.innerHTML = '<svg viewBox="0 0 32 42"><path d="M16 41C16 41 30 25 30 15a14 14 0 1 0-28 0c0 10 14 26 14 26z" fill="#e5233c" stroke="#fff" stroke-width="2.500"/><circle cx="16" cy="15" r="5" fill="#fff"/></svg>'; ciljM = new maplibregl.Marker({ element: c, anchor: 'bottom' }).setLngLat(z.c);
  const na = (i, f) => $(i).onclick = f; na('bGlasnije', () => jace(1)); na('bTise', () => jace(-1)); na('bSnimaj', snimanje); na('snimaTraka', snimanje); na('bPrijavi', plocaPrijavi); na('bZupcanik', plocaZupcanik); na('bTacke', plocaPodesavanja); na('bTrazi', () => plocaTrazi()); na('bRute', () => plocaRute('s')); na('bMik', () => Tel && Tel.slusaj()); na('bZatvori', () => nazad()); na('bCentar', centriraj); na('gps', () => Tel && $('gps').className === 'nema' && Tel.dozvoli());
  const zum = d => { if (prati && !pregledR) { zumRuc = Math.max(-4, Math.min(3, zumRuc + d)); zumS += d * .6; if (cil) pokaziVozaca(cil.p, cil.br, 0); } else map.easeTo({ zoom: map.getZoom() + d, duration: 200 }); }; na('bPlus', () => zum(1)); na('bMinus', () => zum(-1)); na('b3d', () => { P.tri = (P.tri + 1) % 3; spremiP(); b3d(); stil = ''; primijeniStil(); map.easeTo({ pitch: [0, 52, 64][P.tri], duration: 400 }); if (cil) setTimeout(() => pokaziVozaca(cil.p, cil.br, 0), 450); });
  na('bKraj', () => kraj('Navigacija je prekinuta')); na('bCijela', () => { if (!N) return; prati = false; rucnoKad = Date.now(); $('bCentar').hidden = false; const b = new maplibregl.LngLatBounds(); uzorak(N.r, N.r.m / 80).concat([N.cilj.p]).forEach(p => b.extend(p)); map.easeTo({ padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 0 }); map.fitBounds(b, { padding: { top: 170, bottom: 130, left: 80, right: 80 }, pitch: 0, bearing: 0 }); });
  na('upoz', () => { if (!upSad) return; const o = oznake.findIndex(x => x.id === upSad.id); if (o >= 0) dvaput($('upTekst'), () => { oznake.splice(o, 1); S.set('oznake', oznake); crtajTacke(); $('upoz').hidden = true; poruka('Oznaka je izbrisana'); }); }); na('bNovaDa', () => { $('nova').hidden = true; if (novaApp) { location.href = novaApp; novaApp = ''; return; } if (Tel) Tel.azuriraj(novo); poruka('Skidam novu kartu'); }); na('bNovaNe', () => { $('nova').hidden = true; novaApp = ''; });
  window.addEventListener('online', () => primijeniStil()); window.addEventListener('offline', () => primijeniStil()); setInterval(primijeniStil, 300000); document.addEventListener('visibilitychange', () => { if (!document.hidden && cil) pokaziVozaca(cil.p, cil.br, 0); });
  const pr = S.get('snima', null); if (pr && pr.p && pr.p.length > 1) { SN = pr; zavrsiS(); } prikS(); ucitajKamere(); postaviGlas(); if (Tel) { glasnocaSad(Tel.glasnoca(0)); Tel.spremno(); setTimeout(provjeriApp, 6000); } primijeniStil();
}
/* Stari WebView (npr. 113) ponekad ne nacrta ništa: provjeri sliku i ponovo pokreni mapu, najviše tri puta. */
function provjeriSliku() {
  if (document.hidden || !gotova) return setTimeout(provjeriSliku, 3000);
  map.once('render', () => { const g = map.painter.context.gl, x = new Uint8Array(4); let ima = false; for (let i = 1; i < 8 && !ima; i++) { g.readPixels(g.drawingBufferWidth * i / 8 | 0, g.drawingBufferHeight / 4 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, x); ima = x[3] > 0; }
    if (ima) return sessionStorage.removeItem('prazno'); const n = +(sessionStorage.getItem('prazno') || 0); console.log('mapa je prazna, pokusaj', n + 1); if (N || SN) return; if (n < 3) { sessionStorage.setItem('prazno', n + 1); location.reload(); } else poruka('Mapa se ne crta. U Play prodavnici ažurirajte „Android System WebView“ i Chrome.', 15000); });
  map.triggerRepaint();
}
window.preuzeto = () => { }; window.nasaoDozvolu = () => { if ($('gps').className === 'nema') $('gps').className = 'trazi'; };
pocni(); setTimeout(provjeriSliku, 4000);
