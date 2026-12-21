/* Rabbi zidni ilma – kviz iz Ilmihala i Sire. Elvir Fijuljanin (elvirfijuljanin@hotmail.com) */
var EMAIL = 'elvirfijuljanin@hotmail.com';
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function lsG(k, d) { try { var v = localStorage.getItem('rzi_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsS(k, v) { try { localStorage.setItem('rzi_' + k, JSON.stringify(v)); } catch (e) { } }
var app = $('app');

/* ---------- slučajni brojevi sa sjemenom (isti za oba telefona) ---------- */
var _s = 1;
function seed(n) { _s = (n >>> 0) || 1; }
function rnd() {
  _s = (_s + 0x6D2B79F5) >>> 0;
  var t = _s;
  t = mul(t ^ (t >>> 15), t | 1);
  t ^= t + mul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function mul(a, b) { if (Math.imul) return Math.imul(a, b); var ah = (a >>> 16) & 0xffff, al = a & 0xffff, bh = (b >>> 16) & 0xffff, bl = b & 0xffff; return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0) | 0); }
function ri(n) { return Math.floor(rnd() * n); }
function mijesaj(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function novoSjeme() { return ((new Date().getTime() * 7919) + Math.floor(Math.random() * 100000)) >>> 0; }

/* ---------- tajmeri koji se gase pri izlasku iz igre ---------- */
var GEN = 0, INT = [];
function later(fn, ms) { var g = GEN; return setTimeout(function () { if (g === GEN) fn(); }, ms); }
function every(fn, ms) { var g = GEN; var id = setInterval(function () { if (g !== GEN) { clearInterval(id); return; } fn(); }, ms); INT.push(id); return id; }
function ocisti() { if (typeof zicaStop === 'function') zicaStop(); GEN++; for (var i = 0; i < INT.length; i++) clearInterval(INT[i]); INT = []; sakrijSliku(); zatvoriModal(); }
function Tajmer(sek, tick, kraj) {
  var o = { ost: sek, uk: sek, pauza: false, stop: false };
  every(function () {
    if (o.pauza || o.stop) return;
    o.ost--; crtajTajmer(o);
    if (tick) tick(o);
    if (o.ost <= 3 && o.ost > 0) zvuk('tik');
    if (o.ost <= 0) { o.stop = true; if (kraj) kraj(); }
  }, 1000);
  return o;
}
function tajmerHtml(o) { return '<div class="traka"><div class="tajmer" style="-webkit-box-flex:1;-webkit-flex:1;flex:1;margin-right:12px"><div id="tbar" style="width:' + (o ? 100 * o.ost / o.uk : 100) + '%"></div></div><span class="sek" id="tsek">' + (o ? o.ost : '') + '</span></div>'; }
function crtajTajmer(o) { var b = $('tbar'), s = $('tsek'); if (b) b.style.width = (100 * o.ost / o.uk) + '%'; if (s) s.innerHTML = o.ost; }

/* ---------- zvukovi ---------- */
var AC = null;
function ac() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { try { AC = new C(); } catch (e) { } } } return AC; }
function ton(f, t0, d, tip, vol) {
  var a = ac(); if (!a) return;
  var o = a.createOscillator(), g = a.createGain ? a.createGain() : a.createGainNode();
  o.type = tip || 'sine'; o.frequency.value = f; o.connect(g); g.connect(a.destination);
  var s = a.currentTime + t0, v = vol || 0.22;
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + 0.02); g.gain.exponentialRampToValueAtTime(0.001, s + d);
  if (o.start) { o.start(s); o.stop(s + d + 0.05); } else { o.noteOn(s); o.noteOff(s + d + 0.05); }
}
function zvuk(t) {
  try {
    if (t === 'da') { ton(523, 0, 0.18); ton(659, 0.12, 0.18); ton(784, 0.24, 0.4); }
    else if (t === 'ne') { ton(220, 0, 0.45, 'sawtooth', 0.12); ton(165, 0.22, 0.6, 'sawtooth', 0.12); }
    else if (t === 'kraj') { ton(523, 0, 0.2); ton(659, 0.18, 0.2); ton(784, 0.36, 0.2); ton(1047, 0.54, 0.7); }
    else if (t === 'tik') { ton(990, 0, 0.07, 'square', 0.06); }
    else if (t === 'klik') { ton(700, 0, 0.06, 'sine', 0.1); }
    else if (t === 'slika') { ton(392, 0, 0.3, 'triangle', 0.12); ton(587, 0.15, 0.5, 'triangle', 0.12); }
  } catch (e) { }
}

/* ---------- ikone ---------- */
var IK = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  coins: '<circle cx="9" cy="9" r="6"/><path d="M8 7l1.5-1V12"/><path d="M15.5 10.5a6 6 0 1 1-5 5"/><path d="M14 16.5h3"/>',
  t: '<path d="M5 5h14M12 5v15M9 20h6"/>',
  calc: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="3.5"/><path d="M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 18.5h.01M12 18.5h.01M15.5 18.5h.01"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  book: '<path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  oct: '<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><path d="M12 8v4l3 2"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  pct: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  replay: '<path d="M4 4v6h6"/><path d="M5 15a8 8 0 1 0 1.5-8.5L4 10"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  mute: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',
  vol: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  bt: '<path d="M7 7l10 10-5 5V2l5 5L7 17"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  ladder: '<path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10"/>'
};
function ico(n, st) { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (st || 2.2) + '" stroke-linecap="round" stroke-linejoin="round">' + (IK[n] || '') + '</svg>'; }

/* ---------- igrači ---------- */
var IGR = { mod: lsG('mod', 'sam'), imena: lsG('imena', ['', '']) };
if (IGR.mod === 'bt') IGR.mod = 'sam';
var BT = { veza: false, ime: '', domacin: false, prot: '', protS: 0, protKraj: false, status: '' };
function dvojica() { return IGR.mod === 'dva'; }
function btIgra() { return IGR.mod === 'bt' && BT.veza; }

/* ---------- muzika u pozadini ---------- */
var MUZ = { on: lsG('m_on', true), vol: lsG('m_vol', 0.35), ime: lsG('m_ime', ''), put: lsG('m_put', '') };
var aud = $('muzika');
function izvorMuzike() {
  if (window.AndroidMusic) { try { var u = AndroidMusic.url(); if (u) return u; } catch (e) { } }
  if (MUZ.put) return MUZ.put;
  return 'ilahija.mp3';
}
function postaviMuziku() { aud.src = izvorMuzike(); aud.volume = MUZ.vol; try { aud.load(); } catch (e) { } pustiMuziku(); }
function pustiMuziku() { aud.volume = MUZ.vol; if (!MUZ.on) { aud.pause(); return; } try { var p = aud.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
aud.addEventListener('error', function () {
  if (aud.src.indexOf('ilahija.mp3') < 0) { MUZ.put = ''; MUZ.ime = ''; lsS('m_put', ''); lsS('m_ime', ''); aud.src = 'ilahija.mp3'; pustiMuziku(); }
});
var prviDodir = false;
function naPrviDodir() { if (prviDodir) return; prviDodir = true; pustiMuziku(); ac(); if (AC && AC.resume) { try { AC.resume(); } catch (e) { } } }
document.addEventListener('touchstart', naPrviDodir, true);
document.addEventListener('mousedown', naPrviDodir, true);
window.musicReady = function (ime) { MUZ.ime = ime || 'Moja melodija'; lsS('m_ime', MUZ.ime); MUZ.on = true; lsS('m_on', true); postaviMuziku(); if (MODAL === 'muzika') modalMuzika(); };
window.kvizPause = function () { try { aud.pause(); } catch (e) { } if (window.ZC && !ZC.pauza && typeof zicaPauziraj === 'function') zicaPauziraj(); };
window.kvizResume = function () { pustiMuziku(); };

/* ---------- modal ---------- */
var MODAL = '';
function otvoriModal(html, ime) { MODAL = ime || 'm'; $('modal').innerHTML = '<div class="krem">' + html + '</div>'; $('modal').className = 'vid'; }
function zatvoriModal() { MODAL = ''; $('modal').className = ''; $('modal').innerHTML = ''; }
function poruka(t, naslov) { otvoriModal((naslov ? '<h2>' + naslov + '</h2>' : '') + '<div class="pod" style="font-size:24px">' + t + '</div><button class="dz" data-a="zatvori">U redu</button>'); }

function modalMuzika() {
  var nm = MUZ.ime ? esc(MUZ.ime) : 'Ilahija „Ramazan“ – hor Hazreti Hamza';
  otvoriModal('<div class="pehar">' + ico('music') + '</div><h2>Muzika</h2>' +
    '<div class="pod">Sada svira:<br><b style="color:#0f5e4e">' + nm + '</b></div>' +
    '<button class="dz ' + (MUZ.on ? '' : 'zeleno') + '" data-a="muzOnOff">' + (MUZ.on ? ico('mute') + ' Utišaj (isključi)' : ico('vol') + ' Uključi muziku') + '</button>' +
    '<div class="pit" style="text-align:center">Jačina: <span id="volTxt">' + Math.round(MUZ.vol * 100) + '%</span></div>' +
    '<input type="range" min="0" max="100" value="' + Math.round(MUZ.vol * 100) + '" id="volRng">' +
    '<button class="do" data-a="muzBiraj">' + ico('music') + ' Izaberi drugu melodiju s uređaja</button>' +
    (MUZ.ime ? '<button class="do" data-a="muzVrati">Vrati ilahiju „Ramazan“</button>' : '') +
    '<div class="mala" style="margin-top:10px">Izabrana melodija se pamti i svira i sljedeći put.</div>' +
    '<input type="file" id="fajlMuz" accept="audio/*" class="skr">' +
    '<button class="dz" data-a="zatvori">Zatvori</button>', 'muzika');
  var r = $('volRng');
  var fn = function () { MUZ.vol = r.value / 100; aud.volume = MUZ.vol; lsS('m_vol', MUZ.vol); $('volTxt').innerHTML = r.value + '%'; if (MUZ.vol > 0 && !MUZ.on) { MUZ.on = true; lsS('m_on', true); pustiMuziku(); } };
  r.oninput = fn; r.onchange = fn;
  var f = $('fajlMuz');
  f.onchange = function () {
    var fl = f.files && f.files[0]; if (!fl) return;
    if (fl.path) {
      MUZ.put = 'file:///' + encodeURI(fl.path.replace(/\\/g, '/')).replace(/#/g, '%23');
      lsS('m_put', MUZ.put);
    } else {
      MUZ.put = (window.URL || window.webkitURL).createObjectURL(fl);
    }
    window.musicReady(fl.name);
  };
}

/* ---------- slika prije pitanja (4 sekunde) ---------- */
function pokaziSliku(kljuc, natpis, cb) {
  var b = $('slikaBox');
  $('slikaSvg').innerHTML = SLIKE[kljuc] || SLIKE.fenjer;
  $('slikaNatpis').innerHTML = esc(natpis || '');
  var c = $('slikaCrta');
  c.style.webkitTransition = 'none'; c.style.transition = 'none'; c.style.width = '100%';
  b.className = 'vid';
  zvuk('slika');
  later(function () { c.style.webkitTransition = 'width 3.9s linear'; c.style.transition = 'width 3.9s linear'; c.style.width = '0%'; }, 60);
  later(function () { sakrijSliku(); cb(); }, 4000);
}
function sakrijSliku() { var b = $('slikaBox'); if (b) b.className = ''; }

/* ---------- pozadine pitanja ---------- */
var TH = lsG('th', 0);
function uzorak(i) {
  var p = [
    '<g fill="none" stroke="#ffd65a" stroke-width="2"><rect x="12" y="12" width="36" height="36"/><rect x="12" y="12" width="36" height="36" transform="rotate(45 30 30)"/></g>',
    '<g fill="none" stroke="#ffd65a" stroke-width="2"><circle cx="30" cy="30" r="20"/><circle cx="30" cy="30" r="8"/><circle cx="0" cy="0" r="12"/><circle cx="60" cy="60" r="12"/></g>',
    '<g fill="none" stroke="#ffd65a" stroke-width="2"><path d="M30 4l26 26-26 26L4 30z"/><path d="M30 18l12 12-12 12-12-12z"/></g>',
    '<g fill="#ffd65a"><path d="M24 14a14 14 0 1 0 10 24a11 11 0 1 1 -10 -24z"/><circle cx="48" cy="14" r="2.5"/><circle cx="10" cy="50" r="2"/></g>',
    '<g fill="none" stroke="#ffd65a" stroke-width="2"><path d="M0 30q15 -18 30 0t30 0"/><path d="M0 50q15 -18 30 0t30 0"/><path d="M0 10q15 -18 30 0t30 0"/></g>',
    '<g fill="none" stroke="#ffd65a" stroke-width="2"><path d="M30 6l7 17 18 1-14 11 5 18-16-10-16 10 5-18L5 24l18-1z"/></g>'
  ];
  return '<svg class="uzorak" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="pu' + i + '" width="60" height="60" patternUnits="userSpaceOnUse">' + p[i % p.length] + '</pattern></defs><rect width="100%" height="100%" fill="url(#pu' + i + ')"/></svg>';
}
function novaTema() { TH++; lsS('th', TH); return TH; }

/* ---------- zaglavlje igre ---------- */
function vrh(desno) {
  return '<div class="email">' + EMAIL + '</div><div class="traka"><button class="nazad" data-a="kuci">' + ico('home') + ' Početna</button><div class="red" style="-webkit-box-pack:end;-webkit-justify-content:flex-end;justify-content:flex-end">' +
    (desno || '') + '<button class="pill mali" data-a="muzika">' + ico(MUZ.on ? 'music' : 'mute') + '</button></div></div>';
}
function btPill(moji) {
  if (!btIgra()) return '';
  return '<span class="pill mali" style="background:#0f5e4e">' + esc(BT.ime || 'Ja') + ': <b id="mojiS">' + moji + '</b></span><span class="pill mali" style="background:#6b3fa0">' + esc(BT.prot || 'Protivnik') + ': <b id="protS">' + BT.protS + '</b></span>';
}
function rezDva(D) {
  return '<div class="red" style="margin:8px 0 0">' +
    '<div class="igr p1' + (D.cur === 0 ? ' na' : '') + '"><div class="im">' + esc(IGR.imena[0]) + '</div><div class="bo">' + D.s[0] + '</div></div>' +
    '<div class="igr p2' + (D.cur === 1 ? ' na' : '') + '"><div class="im">' + esc(IGR.imena[1]) + '</div><div class="bo">' + D.s[1] + '</div></div></div>';
}

/* ---------- Bluetooth: dva telefona ---------- */
function btSend(o) { if (window.AndroidBT && BT.veza) { try { AndroidBT.send(JSON.stringify(o)); } catch (e) { } } }
function javiBodove(s) { if (btIgra()) { btSend({ t: 'sc', s: s }); var m = $('mojiS'); if (m) m.innerHTML = s; } }
window.btEvent = function (tip, data) {
  if (tip === 'wait') { BT.status = 'Čekam da se drugi telefon poveže…'; osvjeziBT(); }
  else if (tip === 'conn') { BT.veza = true; BT.status = 'Povezano: ' + data; btSend({ t: 'hello', ime: BT.ime }); osvjeziBT(); }
  else if (tip === 'lost') { var bila = BT.veza; BT.veza = false; BT.status = 'Veza je prekinuta.'; osvjeziBT(); if (bila) poruka('Veza s drugim telefonom je prekinuta.', 'Bluetooth'); }
  else if (tip === 'err') { BT.status = 'Greška: ' + data + '. Provjeri da je Bluetooth uključen i da su telefoni upareni.'; osvjeziBT(); }
  else if (tip === 'perm') { osvjeziBT(); }
  else if (tip === 'msg') {
    var m; try { m = JSON.parse(data); } catch (e) { return; }
    if (m.t === 'hello') { BT.prot = m.ime || 'Protivnik'; osvjeziBT(); if (EKRAN === 'pocetna') pocetna(); }
    else if (m.t === 'start') { BT.protS = 0; BT.protKraj = false; zatvoriModal(); IGRE[m.g].solo(m.par, m.seed); }
    else if (m.t === 'sc') { BT.protS = m.s; var p = $('protS'); if (p) p.innerHTML = m.s; }
    else if (m.t === 'kraj') { BT.protS = m.s; BT.protKraj = true; if (EKRAN === 'kraj' && ZADNJI_KRAJ) kraj(ZADNJI_KRAJ); }
  }
};
function osvjeziBT() { if (MODAL === 'igraci') modalIgraci('bt'); }

/* ---------- izbor igrača ---------- */
function modalIgraci(mod) {
  mod = mod || IGR.mod;
  var h = '<div class="pehar">' + ico('users') + '</div><h2>Ko igra?</h2>' +
    '<button class="' + (mod === 'sam' ? 'dz' : 'do') + '" data-a="mod" data-v="sam">' + ico('user') + ' Sam (jedan igrač)</button>' +
    '<button class="' + (mod === 'dva' ? 'dz' : 'do') + '" data-a="mod" data-v="dva">' + ico('users') + ' Dvojica na jednom uređaju</button>' +
    '<button class="' + (mod === 'bt' ? 'dz' : 'do') + '" data-a="mod" data-v="bt">' + ico('bt') + ' Dvojica preko Bluetootha</button>';
  if (mod === 'dva') {
    h += '<div class="pit">Igrač broj 1 – upiši svoje ime:</div><input class="ulaz" id="ime1" maxlength="20" placeholder="Ime igrača 1" value="' + esc(IGR.imena[0]) + '">' +
      '<div class="pit">Igrač broj 2 – upiši svoje ime:</div><input class="ulaz" id="ime2" maxlength="20" placeholder="Ime igrača 2" value="' + esc(IGR.imena[1]) + '">' +
      '<div class="mala" style="margin-top:10px">Pitanje ide prvo igraču 1. Tačan odgovor +10 bodova i igra dalje. Netačan −10 bodova i pitanje ide drugom igraču.</div>' +
      '<button class="dz zeleno" data-a="spremiImena">' + ico('check') + ' Spremi i igraj</button>';
  } else if (mod === 'bt') {
    if (!window.AndroidBT) {
      h += '<div class="pod" style="margin-top:14px">Igra preko Bluetootha radi samo između dva Android telefona. Na računaru izaberi „Dvojica na jednom uređaju“.</div>';
    } else {
      h += '<div class="pit">Upiši svoje ime:</div><input class="ulaz" id="imeBT" maxlength="20" placeholder="Tvoje ime" value="' + esc(BT.ime || IGR.imena[0]) + '">';
      if (!AndroidBT.available()) h += '<div class="pod">Ovaj telefon nema Bluetooth.</div>';
      else if (!AndroidBT.permitted()) h += '<button class="dz" data-a="btDozvola">Dozvoli Bluetooth</button>';
      else if (!AndroidBT.enabled()) h += '<button class="dz" data-a="btUkljuci">Uključi Bluetooth</button>';
      else if (BT.veza) {
        h += '<div class="pod" style="margin-top:12px;color:#1f8a4c">' + ico('check') + ' ' + esc(BT.status) + '</div>' +
          '<div class="mala">' + (BT.domacin ? 'Ti si domaćin – ti biraš igru, a ista pitanja dobija i drugi telefon.' : 'Domaćin bira igru. Igra će se sama otvoriti.') + '</div>' +
          '<button class="dz zeleno" data-a="zatvori">Igraj</button><button class="do" data-a="btPrekini">Prekini vezu</button>';
      } else {
        var lista = []; try { lista = JSON.parse(AndroidBT.paired()); } catch (e) { }
        h += '<div class="mala" style="margin-top:10px">Telefoni moraju prvo biti upareni u postavkama Bluetootha. Jedan telefon bira „Ja sam domaćin“, a drugi bira telefon domaćina s liste.</div>' +
          '<button class="dz" data-a="btHost">' + ico('bt') + ' Ja sam domaćin</button><div class="pit">Poveži se na telefon:</div><div class="btlista">';
        for (var i = 0; i < lista.length; i++) h += '<button class="do" data-a="btJoin" data-v="' + esc(lista[i].a) + '">' + esc(lista[i].n) + '</button>';
        if (!lista.length) h += '<div class="mala">Nema uparenih telefona.</div>';
        h += '</div><button class="do" data-a="btPostavke">Postavke Bluetootha (uparivanje)</button>';
        if (BT.status) h += '<div class="pod" style="margin-top:10px">' + esc(BT.status) + '</div>';
      }
    }
  } else {
    h += '<button class="dz zeleno" data-a="spremiSam">' + ico('check') + ' Igraj sam</button>';
  }
  h += '<button class="do" data-a="zatvori">Zatvori</button>';
  otvoriModal(h, 'igraci');
  IGR._izbor = mod;
}
function uzmiImeBT() { var e = $('imeBT'); if (e && e.value.replace(/\s/g, '')) BT.ime = e.value.trim(); if (!BT.ime) BT.ime = 'Igrač'; }

/* ---------- početni ekran ---------- */
var EKRAN = '';
var KARTE = [
  { id: 'milioner', c: 'c1', ic: 'coins', h: 'Milioner', pod: '15 pitanja do miliona', op: 'Ljestvica bodova, sigurni pragovi i pomoći: 50:50, publika i poziv prijatelja.' },
  { id: 'sira', c: 'c7', ic: 'moon', h: 'Sira', pod: 'Život Muhammeda a.s.', op: '100 pitanja o životu Poslanika a.s. – od rođenja u Mekki do Oprosnog hadža.' },
  { id: 'asocijacije', c: 'c6', ic: 'oct', h: 'Asocijacije', pod: 'Osmougao', op: 'Otvaraj polja, pogodi rješenja kolona (20) i konačno rješenje (50 bodova).' },
  { id: 'kviskoteka', c: 'c4', ic: 'bolt', h: 'Kviskoteka', pod: 'Brza pitanja po temama', op: '60 sekundi, tema po izboru i bodovi za svaki tačan odgovor. Imaš i Kviska ×2!' },
  { id: 'slova', c: 'c2', ic: 't', h: 'Slova', pod: 'Brojke i slova', op: 'Od 12 ponuđenih slova sastavi najdužu islamsku riječ, npr. RAMAZAN.' },
  { id: 'brojke', c: 'c3', ic: 'calc', h: 'Brojke', pod: 'Brojke i slova', op: 'Računaj sa ponuđenim brojevima i pogodi traženi broj, npr. 2, 3, 5, 10 → 50.' },
  { id: 'ikre', c: 'c5', ic: 'book', h: 'Ikre', pod: 'Uči uz objašnjenje', op: 'Pitanja iz Ilmihala, a poslije svakog odgovora objašnjenje tačnog odgovora.' },
  { id: 'zica', c: 'c3', ic: 'bolt', h: 'Pređi žicu', pod: 'Velika igra u 14 dijelova', op: 'Žica, asfalt, cigle, farma, hram, pruga, krovovi, lavirint, kuglice, snježna trka, pećinar, zimska dostava, kockasti svijet i svemir – uđi u koji hoćeš!' },
  { id: 'tacno', c: 'c8', ic: 'check', h: 'Tačno ili netačno', pod: 'Brza igra', op: 'Je li ponuđeni odgovor tačan? 60 sekundi – što više tačnih procjena!' }
];
function nazivModa() {
  if (IGR.mod === 'dva') return esc(IGR.imena[0]) + ' i ' + esc(IGR.imena[1]);
  if (IGR.mod === 'bt') return BT.veza ? 'Bluetooth: ' + esc(BT.prot || 'povezan') : 'Bluetooth (nije povezan)';
  return 'Sam';
}
function pocetna() {
  ocisti(); EKRAN = 'pocetna';
  var h = '<div class="email">' + EMAIL + '</div>' +
    '<div class="traka"><button class="pill mali" data-a="igraci">' + ico(IGR.mod === 'sam' ? 'user' : (IGR.mod === 'bt' ? 'bt' : 'users')) + ' Igrači: ' + nazivModa() + '</button>' +
    '<button class="pill mali" data-a="muzika">' + ico(MUZ.on ? 'music' : 'mute') + ' Muzika</button></div>' +
    '<div class="zaglavlje"><div class="ar">رَبِّ زِدْنِي عِلْمًا</div><h1>Rabbi zidni ilma</h1><h2>Gospodaru moj, povećaj mi znanje</h2>' +
    '<p>Islamski kviz znanja iz Ilmihala i Sire – kao na televiziji: Milioner, Brojke i slova, Kviskoteka i Asocijacije. Odaberi igru!</p></div>';
  if (IGR.mod === 'bt' && BT.veza && !BT.domacin) h += '<div class="krem" style="padding:14px"><b>Domaćin bira igru.</b><div class="mala">Igra će se sama otvoriti kad domaćin izabere.</div></div>';
  h += '<div class="kartice">';
  for (var i = 0; i < KARTE.length; i++) {
    var k = KARTE[i];
    h += '<div class="karta" data-a="igra" data-v="' + k.id + '"><div class="ikonica ' + k.c + '">' + ico(k.ic, 2) + '</div><h3>' + k.h + '</h3><div class="pod">' + k.pod + '</div><div class="opis">' + k.op + '</div><div class="igraj">Igraj →</div></div>';
  }
  h += '</div><div class="email" style="text-align:center;margin-top:16px">Elvir Fijuljanin · ' + EMAIL + '</div>';
  app.innerHTML = h;
  window.scrollTo(0, 0);
}

/* ---------- pitanja ---------- */
function pripremi(q) {
  var op = mijesaj([q.t, q.w[0], q.w[1], q.w[2]]);
  var ti = 0; for (var i = 0; i < 4; i++) if (op[i] === q.t) ti = i;
  return { p: q.p, op: op, ti: ti, o: q.o, k: q.k, n: q.n, slika: slikaZa(q), t: q.t };
}
function izKategorije(k) { var r = []; for (var i = 0; i < PITANJA.length; i++) if (!k || k === 'sve' || PITANJA[i].k === k) r.push(PITANJA[i]); return r; }
function poNivou(n, pool) { var r = []; for (var i = 0; i < pool.length; i++) if (pool[i].n === n) r.push(pool[i]); return r; }
function uzmi(pool, broj) { var r = [], m = []; while (r.length < broj) { if (!m.length) m = mijesaj(pool); r.push(m.pop()); } return r; }
var SLOVA = ['A', 'B', 'C', 'D'];
function karticaPitanja(q, o) {
  o = o || {};
  var th = o.th || novaTema();
  var h = '<div class="pk th' + (th % 7) + '">' + uzorak(th) +
    '<span class="oznaka">' + ico('book') + ' ' + esc(o.oznaka || KATEGORIJE[q.k] || '') + '</span>' +
    (o.ko ? '<div class="ko">Pitanje za učesnika: ' + esc(o.ko) + '</div>' : '') +
    '<div class="pitanje">' + esc(q.p) + '</div>';
  if (o.izjava) h += '<div class="pitanje" style="font-size:26px;color:#ffe08a;margin-top:-6px">Odgovor: ' + esc(o.izjava) + '</div>';
  for (var i = 0; i < q.op.length; i++) {
    h += '<button class="odg" id="o' + i + '" data-a="' + (o.akcija || 'odg') + '" data-v="' + i + '"><span class="slovo">' + (o.slova ? o.slova[i] : SLOVA[i]) + '</span><span>' + esc(q.op[i]) + '</span></button>';
  }
  h += '<div class="poruka" id="poruka"></div><div id="ispod"></div></div>';
  return h;
}
function oznaciOdgovor(q, izbor) {
  for (var i = 0; i < q.op.length; i++) {
    var b = $('o' + i); if (!b) continue;
    if (i === q.ti) { b.className = 'odg tacno'; b.firstChild.innerHTML = ico('check', 3.5); }
    else if (i === izbor) { b.className = 'odg netacno'; b.firstChild.innerHTML = ico('x', 3.5); }
    else b.className = 'odg ugaseno';
  }
}
function setPoruka(t, ok) { var p = $('poruka'); if (p) { p.className = 'poruka ' + (ok ? 'da' : 'ne'); p.innerHTML = t; } }
function objHtml(t) { return '<div class="objasnjenje">' + ico('bulb') + '<div>' + esc(t) + '</div></div>'; }

/* ---------- KRAJ ---------- */
var ZADNJA = null, ZADNJI_KRAJ = null;
function dovaHtml(kome) {
  var d = DOVE[Math.floor(Math.random() * DOVE.length)];
  return '<div class="dova"><div style="font-size:20px;font-weight:900">' + (kome === 'Obojici' ? 'Obojici neka je hajirli! Dova za vas:' : (kome ? esc(kome) + ', neka ti je hajirli! Dova za tebe:' : 'Neka ti je hajirli! Dova za tebe:')) + '</div>' +
    '<div class="tr" style="margin-top:8px">' + esc(d.a) + '</div><div class="pr">„' + esc(d.p) + '“</div><div class="iz">(' + esc(d.i) + ')</div></div>';
}
function kraj(o) {
  ocisti(); EKRAN = 'kraj'; ZADNJI_KRAJ = o;
  var h = vrh() + '<div class="krem"><div class="pehar">' + ico('trophy', 2) + '</div><h2>' + esc(o.naslov || 'Kraj igre') + '</h2>';
  if (o.pod) h += '<div class="pod">' + esc(o.pod) + '</div>';
  var pobjednik = '';
  if (o.dva) {
    var s = o.dva;
    h += '<div class="red" style="margin-top:14px">' +
      '<div class="igr p1"><div class="im">' + esc(IGR.imena[0]) + '</div><div class="bo">' + s[0] + '</div></div>' +
      '<div class="igr p2"><div class="im">' + esc(IGR.imena[1]) + '</div><div class="bo">' + s[1] + '</div></div></div>';
    if (s[0] !== s[1]) pobjednik = IGR.imena[s[0] > s[1] ? 0 : 1];
    h += '<div class="veliki" style="font-size:40px">' + (pobjednik ? 'Pobjednik: ' + esc(pobjednik) + '!' : 'Neriješeno!') + '</div>';
  } else {
    h += '<div class="veliki">' + o.bodovi + '</div><div class="lbl">' + (o.lbl || 'BODOVA') + '</div>';
    if (btIgra()) {
      btSend({ t: 'kraj', s: o.bodovi });
      if (!BT.protKraj) h += '<div class="pod" style="margin-top:10px">Čeka se rezultat igrača ' + esc(BT.prot) + '… (' + BT.protS + ')</div>';
      else {
        h += '<div class="red" style="margin-top:12px"><div class="igr p1"><div class="im">' + esc(BT.ime) + '</div><div class="bo">' + o.bodovi + '</div></div><div class="igr p2"><div class="im">' + esc(BT.prot) + '</div><div class="bo">' + BT.protS + '</div></div></div>';
        if (o.bodovi !== BT.protS) pobjednik = o.bodovi > BT.protS ? BT.ime : BT.prot;
        h += '<div class="veliki" style="font-size:40px">' + (pobjednik ? 'Pobjednik: ' + esc(pobjednik) + '!' : 'Neriješeno!') + '</div>';
      }
    } else if (o.id) {
      var naj = lsG('naj_' + o.id, 0);
      if (o.bodovi > naj) { lsS('naj_' + o.id, o.bodovi); h += '<div class="pod" style="color:#1f8a4c;margin-top:8px">' + ico('star') + ' Novi lični rekord!</div>'; }
      else h += '<div class="mala" style="margin-top:8px">Najbolji rezultat: ' + naj + '</div>';
      if (o.bodovi > 0) pobjednik = '__sam';
    }
  }
  if (pobjednik === '__sam') h += '<div class="pod" style="color:#0f5e4e;margin-top:12px;font-size:26px">Čestitamo! Mašallah!</div>' + dovaHtml('');
  else if (pobjednik) h += '<div class="pod" style="color:#0f5e4e;margin-top:12px;font-size:26px">Čestitamo, ' + esc(pobjednik) + '! Mašallah!</div>' + dovaHtml(pobjednik);
  else if (o.dva || (btIgra() && BT.protKraj)) h += dovaHtml('Obojici');
  if (o.pit) h += '<div class="pit">' + esc(o.pit) + '</div>';
  if (o.obj) h += objHtml(o.obj);
  if (o.dodatak) h += o.dodatak;
  if (!(btIgra() && !BT.domacin)) h += '<button class="dz" data-a="ponovo">' + ico('replay') + ' Igraj ponovo</button>';
  h += '<button class="do" data-a="kuci">' + ico('home') + ' Druga igra</button></div>';
  app.innerHTML = h;
  if (pobjednik || o.dva) zvuk('kraj');
  window.scrollTo(0, 0);
}

/* ---------- početak igre (sjeme + Bluetooth) ---------- */
function zapocni(id, par, sj) {
  ocisti(); EKRAN = 'igra';
  if (sj === undefined || sj === null) {
    sj = novoSjeme();
    if (IGR.mod === 'bt' && BT.veza && BT.domacin) { BT.protS = 0; BT.protKraj = false; btSend({ t: 'start', g: id, par: par === undefined ? null : par, seed: sj }); }
  }
  seed(sj);
  ZADNJA = function () { IGRE[id].ulaz(); };
}

/* =============== MILIONER =============== */
var LJ = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
var M = null;
function milionerSolo(par, sj) {
  zapocni('milioner', par, sj);
  var sve = PITANJA, q = [];
  q = q.concat(uzmi(poNivou(1, sve), 5), uzmi(poNivou(2, sve), 5), uzmi(poNivou(3, sve), 5));
  M = { i: 0, q: q.map(pripremi), p50: 1, pub: 1, tel: 1, lock: false };
  milSljedece();
}
function milOsvojeno() { return M.i > 0 ? LJ[M.i - 1] : 0; }
function milSljedece() {
  var q = M.q[M.i];
  pokaziSliku(q.slika, 'Pitanje ' + (M.i + 1) + ' od 15 · ' + LJ[M.i] + ' bodova', milCrtaj);
}
function milCrtaj() {
  var q = M.q[M.i]; M.lock = false;
  app.innerHTML = vrh(btPill(milOsvojeno()) + '<span class="pill zlato">' + ico('coins') + ' ' + milOsvojeno() + '</span><button class="pill" data-a="ljestvica">' + ico('ladder') + ' Ljestvica</button>') +
    '<div class="red" style="margin-top:10px">' +
    '<button class="pomoc" data-a="p50"' + (M.p50 ? '' : ' disabled') + '>' + ico('pct') + ' 50 : 50</button>' +
    '<button class="pomoc" data-a="pub"' + (M.pub ? '' : ' disabled') + '>' + ico('users') + ' Pomoć publike</button>' +
    '<button class="pomoc" data-a="tel"' + (M.tel ? '' : ' disabled') + '>' + ico('phone') + ' Poziv prijatelja</button>' +
    '<button class="pomoc bijela" data-a="odustani">' + ico('flag') + ' Odustajem</button></div>' +
    karticaPitanja(q, { oznaka: KATEGORIJE[q.k] + ' · ' + LJ[M.i] + ' bodova' });
  window.scrollTo(0, 0);
}
function milOdgovor(i) {
  if (M.lock) return; M.lock = true;
  var q = M.q[M.i];
  $('o' + i).className = 'odg odabran';
  later(function () {
    oznaciOdgovor(q, i);
    if (i === q.ti) {
      zvuk('da'); M.i++;
      setPoruka('Tačno! ' + LJ[M.i - 1] + ' bodova', true); javiBodove(milOsvojeno());
      if (M.i >= 15) later(function () { kraj({ id: 'milioner', naslov: 'MILIONER!', pod: 'Odgovorio si na svih 15 pitanja. Mašallah!', bodovi: LJ[14] }); }, 1800);
      else later(milSljedece, 1800);
    } else {
      zvuk('ne'); setPoruka('Nije tačno.', false);
      var g = M.i >= 10 ? LJ[9] : (M.i >= 5 ? LJ[4] : 0);
      javiBodove(g);
      later(function () {
        kraj({ id: 'milioner', pod: 'Netačan odgovor na ' + (M.i + 1) + '. pitanju, ' + (g ? 'osvojen je siguran prag.' : 'prije prvog sigurnog praga.'), bodovi: g, pit: q.p, obj: q.o });
      }, 2200);
    }
  }, 1300);
}
function milLjestvica() {
  var h = '<h2>Ljestvica</h2>';
  for (var i = 14; i >= 0; i--) h += '<div class="lj' + (i === M.i ? ' sad' : (i < M.i ? ' proslo' : (i === 4 || i === 9 ? ' sig' : ''))) + '"><span>' + (i + 1) + '.' + (i === 4 || i === 9 ? ' ★' : '') + '</span><span>' + LJ[i] + '</span></div>';
  h += '<div class="mala" style="margin-top:8px">★ siguran prag – ti bodovi ostaju i ako pogriješiš.</div><button class="dz" data-a="zatvori">Zatvori</button>';
  otvoriModal(h);
}
function mil5050() {
  if (!M.p50 || M.lock) return; M.p50 = 0;
  var q = M.q[M.i], pogr = [];
  for (var i = 0; i < 4; i++) if (i !== q.ti) pogr.push(i);
  pogr = mijesaj(pogr); q.skr = [pogr[0], pogr[1]];
  milCrtaj();
  $('o' + pogr[0]).className = 'odg skriveno'; $('o' + pogr[1]).className = 'odg skriveno';
}
function milPublika() {
  if (!M.pub || M.lock) return; M.pub = 0;
  var q = M.q[M.i], skr = q.skr || [], ziv = [];
  for (var i = 0; i < 4; i++) if (skr.indexOf(i) < 0) ziv.push(i);
  var p = [0, 0, 0, 0], ost = 100, tac = q.n === 1 ? 55 + ri(25) : (q.n === 2 ? 42 + ri(25) : 30 + ri(25));
  if (rnd() < (q.n === 3 ? 0.2 : 0.08)) { var lo = ziv[ri(ziv.length)]; if (lo !== q.ti) tac = 20 + ri(10); }
  p[q.ti] = tac; ost -= tac;
  for (var k = 0; k < ziv.length; k++) if (ziv[k] !== q.ti) { var v = k === ziv.length - 1 || (k === ziv.length - 2 && ziv[ziv.length - 1] === q.ti) ? ost : ri(ost + 1); p[ziv[k]] = v; ost -= v; }
  if (ost > 0) p[q.ti] += ost;
  var h = '<div class="pehar">' + ico('users') + '</div><h2>Pomoć publike</h2><div style="height:200px;margin-top:10px">';
  for (var j = 0; j < 4; j++) h += '<div class="stub"><div class="n">' + p[j] + '%</div><div class="b" style="height:' + (p[j] * 1.5) + 'px"></div><div class="n">' + SLOVA[j] + '</div></div>';
  h += '</div><button class="dz" data-a="zatvori">Zatvori</button>';
  otvoriModal(h); milCrtaj(); vratiSkrivene();
}
function vratiSkrivene() { var q = M.q[M.i]; if (q.skr) { $('o' + q.skr[0]).className = 'odg skriveno'; $('o' + q.skr[1]).className = 'odg skriveno'; } }
function milPrijatelj() {
  if (!M.tel || M.lock) return; M.tel = 0;
  var q = M.q[M.i], skr = q.skr || [], siguran = q.n === 1 ? 0.92 : (q.n === 2 ? 0.8 : 0.62), izbor = q.ti, sig = 'siguran sam';
  if (rnd() > siguran) { var dr = []; for (var i = 0; i < 4; i++) if (i !== q.ti && skr.indexOf(i) < 0) dr.push(i); if (dr.length) { izbor = dr[ri(dr.length)]; } sig = 'nisam baš siguran'; }
  else if (q.n === 3) sig = 'mislim, ali nisam sto posto siguran';
  otvoriModal('<div class="pehar">' + ico('phone') + '</div><h2>Poziv prijatelja</h2><div class="pod" style="font-size:24px">„Selam alejkum! Pitanje: ' + esc(q.p) + '<br><br>Ja bih rekao <b style="color:#0f5e4e">' + SLOVA[izbor] + ': ' + esc(q.op[izbor]) + '</b> – ' + sig + '.“</div><button class="dz" data-a="zatvori">Hvala!</button>');
  milCrtaj(); vratiSkrivene();
}

/* =============== DUEL – dvojica na jednom uređaju =============== */
var D = null;
function duel(cfg) {
  D = { cfg: cfg, q: cfg.pitanja, i: 0, cur: 0, s: [0, 0], lock: false, tim: null };
  duelSljedece();
}
function duelSljedece() {
  if (D.i >= D.q.length) { kraj({ naslov: D.cfg.naziv + ' – kraj', pod: 'Odigrano je ' + D.q.length + ' pitanja.', dva: D.s }); return; }
  var q = D.q[D.i];
  if (D.cfg.slike !== false) pokaziSliku(q.slika, 'Pitanje za učesnika: ' + IGR.imena[D.cur], duelCrtaj);
  else duelCrtaj();
}
function duelCrtaj() {
  var q = D.q[D.i]; D.lock = false;
  app.innerHTML = vrh('<span class="pill mali">Pitanje ' + (D.i + 1) + ' / ' + D.q.length + '</span>') + rezDva(D) +
    tajmerHtml({ ost: 20, uk: 20 }) +
    karticaPitanja(q, { ko: IGR.imena[D.cur], oznaka: D.cfg.naziv + ' · ' + (KATEGORIJE[q.k] || ''), izjava: q.izjava, slova: q.slova });
  D.tim = Tajmer(20, null, function () { duelOdgovor(-1); });
  window.scrollTo(0, 0);
}
function duelOdgovor(i) {
  if (D.lock) return; D.lock = true; if (D.tim) D.tim.stop = true;
  var q = D.q[D.i], ime = IGR.imena[D.cur];
  oznaciOdgovor(q, i);
  var ok = i === q.ti;
  if (ok) { D.s[D.cur] += 10; zvuk('da'); setPoruka('Tačno! ' + esc(ime) + ' +10', true); }
  else { D.s[D.cur] -= 10; zvuk('ne'); setPoruka((i < 0 ? 'Vrijeme je isteklo! ' : 'Nije tačno! ') + esc(ime) + ' −10', false); }
  if (!ok) D.cur = 1 - D.cur;
  D.i++;
  var isp = $('ispod');
  if (D.cfg.objasni && q.o) {
    isp.innerHTML = objHtml(q.o) + '<div class="ko">Sljedeće pitanje: ' + esc(IGR.imena[D.cur]) + '</div><button class="dz" data-a="duelDalje">Dalje →</button>';
  } else {
    isp.innerHTML = '<div class="ko">Sljedeće pitanje: ' + esc(IGR.imena[D.cur]) + '</div>';
    later(duelSljedece, 2200);
  }
}
function duelPitanja(pool, broj, ascend) {
  var r;
  if (ascend) {
    var a = Math.round(broj * 0.35), b = Math.round(broj * 0.35);
    r = uzmi(poNivou(1, pool), a).concat(uzmi(poNivou(2, pool), b), uzmi(poNivou(3, pool), broj - a - b));
  } else r = uzmi(pool, broj);
  return r.map(pripremi);
}

/* =============== izbor teme =============== */
function izborTeme(naslov, ikona, cb, samoIlmihal) {
  ocisti(); EKRAN = 'izbor';
  var h = vrh() + '<div class="zaglavlje"><h1>' + naslov + '</h1><p>Izaberi temu</p></div><div class="kartice">';
  var boje = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], n = 0;
  h += '<div class="karta" data-a="tema" data-v="sve"><div class="ikonica c1">' + ico('star', 2) + '</div><h3>Sve teme</h3><div class="opis">Pitanja iz svih oblasti.</div><div class="igraj">Igraj →</div></div>';
  for (var k in KATEGORIJE) {
    if (samoIlmihal && k === 'si') continue;
    n++;
    h += '<div class="karta" data-a="tema" data-v="' + k + '"><div class="ikonica ' + boje[n % 8] + '">' + ico(ikona, 2) + '</div><h3>' + KATEGORIJE[k] + '</h3><div class="opis">' + izKategorije(k).length + ' pitanja</div><div class="igraj">Igraj →</div></div>';
  }
  app.innerHTML = h + '</div>';
  IZBOR_CB = cb;
  window.scrollTo(0, 0);
}
var IZBOR_CB = null;

/* =============== KVISKOTEKA =============== */
var K = null;
function kviskotekaSolo(par, sj) {
  zapocni('kviskoteka', par, sj);
  K = { s: 0, pool: uzmi(izKategorije(par), 60).map(pripremi), i: 0, kvisko: 1, aktivan: false, lock: false, tema: par };
  K.tim = Tajmer(60, null, function () { kviskoKraj(); });
  K.tim.pauza = true;
  kviskoSljedece();
}
function kviskoSljedece() {
  var q = K.pool[K.i % K.pool.length];
  K.tim.pauza = true;
  pokaziSliku(q.slika, 'Kviskoteka · ' + (KATEGORIJE[q.k] || ''), kviskoCrtaj);
}
function kviskoCrtaj() {
  var q = K.pool[K.i % K.pool.length]; K.lock = false;
  app.innerHTML = vrh(btPill(K.s) + '<span class="pill zlato">' + ico('star') + ' ' + K.s + '</span>') +
    '<div class="red" style="margin-top:8px"><button class="pomoc" data-a="kvisko"' + (K.kvisko ? '' : ' disabled') + '>' + ico('bolt') + (K.aktivan ? ' Kvisko je aktivan!' : ' Kvisko ×2') + '</button></div>' +
    tajmerHtml(K.tim) + karticaPitanja(q, { oznaka: 'Kviskoteka · ' + (KATEGORIJE[q.k] || '') });
  K.tim.pauza = false;
}
function kviskoOdgovor(i) {
  if (K.lock) return; K.lock = true; K.tim.pauza = true;
  var q = K.pool[K.i % K.pool.length];
  oznaciOdgovor(q, i);
  if (i === q.ti) { var b = K.aktivan ? 20 : 10; K.s += b; K.aktivan = false; zvuk('da'); setPoruka('Tačno! +' + b, true); }
  else { zvuk('ne'); if (K.aktivan) { K.aktivan = false; setPoruka('Nije tačno – Kvisko je izgubljen.', false); } else setPoruka('Nije tačno.', false); }
  javiBodove(K.s);
  K.i++;
  later(function () { if (K.tim.ost > 0) kviskoSljedece(); }, 1100);
}
function kviskoKraj() { kraj({ id: 'kviskoteka', naslov: 'Vrijeme je isteklo!', pod: 'Kviskoteka – ' + (K.tema === 'sve' ? 'sve teme' : KATEGORIJE[K.tema]) + '. Tačnih odgovora: ' + (K.s / 10 | 0), bodovi: K.s }); }

/* =============== IKRE i SIRA (učenje uz objašnjenje) =============== */
var U = null;
function ucenje(id, naziv, pool, broj, sj, par) {
  zapocni(id, par, sj);
  U = { id: id, naziv: naziv, q: uzmi(pool, Math.min(broj, pool.length)).map(pripremi), i: 0, s: 0, tacnih: 0, lock: false };
  ucSljedece();
}
function ucSljedece() {
  if (U.i >= U.q.length) {
    kraj({ id: U.id, naslov: U.naziv + ' – kraj', pod: 'Tačnih odgovora: ' + U.tacnih + ' od ' + U.q.length + '.', bodovi: U.s }); return;
  }
  var q = U.q[U.i];
  pokaziSliku(q.slika, U.naziv + ' · pitanje ' + (U.i + 1) + ' od ' + U.q.length, ucCrtaj);
}
function ucCrtaj() {
  var q = U.q[U.i]; U.lock = false;
  app.innerHTML = vrh(btPill(U.s) + '<span class="pill mali">' + (U.i + 1) + ' / ' + U.q.length + '</span><span class="pill zlato">' + ico('star') + ' ' + U.s + '</span>') +
    karticaPitanja(q, { oznaka: U.naziv + ' · ' + (KATEGORIJE[q.k] || '') });
  window.scrollTo(0, 0);
}
function ucOdgovor(i) {
  if (U.lock) return; U.lock = true;
  var q = U.q[U.i];
  oznaciOdgovor(q, i);
  if (i === q.ti) { U.s += 10; U.tacnih++; zvuk('da'); setPoruka('Tačno! +10', true); } else { zvuk('ne'); setPoruka('Nije tačno.', false); }
  javiBodove(U.s);
  U.i++;
  $('ispod').innerHTML = objHtml(q.o) + '<button class="dz" data-a="ucDalje">Dalje →</button>';
}

/* =============== TAČNO ILI NETAČNO =============== */
function izjava(q) {
  var p = pripremi(q), tacna = rnd() < 0.5, pon = tacna ? q.t : q.w[ri(3)];
  return { p: q.p, izjava: pon, op: ['TAČNO', 'NETAČNO'], ti: tacna ? 0 : 1, o: q.o, k: q.k, slika: p.slika, slova: [ico('check', 3.5), ico('x', 3.5)] };
}
var TN = null;
function tacnoSolo(par, sj) {
  zapocni('tacno', par, sj);
  TN = { s: 0, i: 0, q: uzmi(PITANJA, 80).map(izjava), lock: false };
  TN.tim = Tajmer(60, null, function () { kraj({ id: 'tacno', naslov: 'Vrijeme je isteklo!', pod: 'Tačno ili netačno – procjena: ' + TN.i + ' izjava.', bodovi: TN.s }); });
  tnCrtaj();
}
function tnCrtaj() {
  var q = TN.q[TN.i % TN.q.length]; TN.lock = false;
  app.innerHTML = vrh(btPill(TN.s) + '<span class="pill zlato">' + ico('star') + ' ' + TN.s + '</span>') + tajmerHtml(TN.tim) +
    karticaPitanja(q, { oznaka: 'Tačno ili netačno · ' + (KATEGORIJE[q.k] || ''), izjava: q.izjava, slova: q.slova, akcija: 'tn' });
}
function tnOdgovor(i) {
  if (TN.lock) return; TN.lock = true;
  var q = TN.q[TN.i % TN.q.length];
  oznaciOdgovor(q, i);
  if (i === q.ti) { TN.s += 10; zvuk('da'); setPoruka('Tačno! +10', true); } else { TN.s -= 10; zvuk('ne'); setPoruka('Pogrešno! −10', false); }
  javiBodove(TN.s);
  TN.i++;
  later(function () { if (TN.tim.ost > 0) tnCrtaj(); }, 900);
}

/* =============== SLOVA =============== */
function tok(w) {
  w = String(w).toUpperCase(); var r = [], i = 0;
  while (i < w.length) { var d = w.substr(i, 2); if (d === 'DŽ' || d === 'LJ' || d === 'NJ') { r.push(d); i += 2; } else { var c = w.charAt(i); if (/[A-ZČĆŠŽĐ]/.test(c)) r.push(c); i++; } }
  return r;
}
var RJ = {}, RJLISTA = [];
(function () { for (var i = 0; i < RIJECI.length; i++) { if (!RIJECI[i]) continue; var t = tok(RIJECI[i]), k = t.join(''); if (!RJ[k]) { RJ[k] = t; RJLISTA.push(t); } } })();
var BAZEN = 'AAAAEEEIIIOOUURRNNSSTTKKMMLLVDJBPZHGCČŠŽ'.split('');
var SL = null;
function slovaSolo(par, sj) { zapocni('slova', par, sj); SL = { runde: [0], r: 0, s: [0, 0], dva: false }; slRunda(); }
function slovaDuel() { zapocni('slova'); SL = { runde: [0, 1, 0, 1], r: 0, s: [0, 0], dva: true }; slNajava(); }
function slNajava() {
  var ko = SL.runde[SL.r];
  app.innerHTML = vrh() + rezDva({ cur: ko, s: SL.s }) + '<div class="krem"><div class="pehar">' + ico('t', 2) + '</div><h2>Slova – runda ' + (SL.r + 1) + ' od ' + SL.runde.length + '</h2><div class="pod" style="font-size:28px">Na redu je: <b style="color:#b5541f">' + esc(IGR.imena[ko]) + '</b></div><button class="dz" data-a="slStart">Počni</button></div>';
}
function slRunda() {
  EKRAN = 'igra';
  var duge = []; for (var i = 0; i < RJLISTA.length; i++) if (RJLISTA[i].length >= 6 && RJLISTA[i].length <= 10) duge.push(RJLISTA[i]);
  var cilj = duge[ri(duge.length)], pl = cilj.slice();
  while (pl.length < 12) pl.push(BAZEN[ri(BAZEN.length)]);
  SL.pl = mijesaj(pl); SL.izb = []; SL.lock = false; SL.cilj = cilj;
  SL.tim = Tajmer(60, null, function () { slProvjeri(); });
  slCrtaj();
}
function slCrtaj() {
  var h = vrh(btPill(SL.s[0]) + (SL.dva ? '' : '<span class="pill zlato">' + ico('star') + ' ' + SL.s[0] + '</span>'));
  if (SL.dva) h += rezDva({ cur: SL.runde[SL.r], s: SL.s });
  h += tajmerHtml(SL.tim) + '<div class="pk th' + (TH % 7) + '">' + uzorak(TH) + '<span class="oznaka">' + ico('t') + ' Slova' + (SL.dva ? ' · ' + esc(IGR.imena[SL.runde[SL.r]]) : '') + '</span>' +
    '<div class="pitanje" style="font-size:24px">Sastavi što dužu islamsku riječ od ponuđenih slova</div><div class="plocice">';
  for (var i = 0; i < SL.pl.length; i++) h += '<button class="plocica' + (SL.izb.indexOf(i) >= 0 ? ' iskor' : '') + '" data-a="slovo" data-v="' + i + '">' + SL.pl[i] + '</button>';
  var rijec = ''; for (var j = 0; j < SL.izb.length; j++) rijec += SL.pl[SL.izb[j]];
  h += '</div><div class="izraz">' + (rijec || '&nbsp;') + '</div><div class="red" style="-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;margin-top:10px">' +
    '<button class="pill" data-a="slBrisi">⌫ Obriši</button><button class="pill" data-a="slOcisti">Očisti</button><button class="pill zlato" data-a="slPotvrdi">' + ico('check') + ' Potvrdi</button></div></div>';
  app.innerHTML = h;
}
function moze(t, pl) { var bro = {}, i; for (i = 0; i < pl.length; i++) bro[pl[i]] = (bro[pl[i]] || 0) + 1; for (i = 0; i < t.length; i++) { if (!bro[t[i]]) return false; bro[t[i]]--; } return true; }
function slProvjeri() {
  if (SL.lock) return; SL.lock = true; SL.tim.stop = true;
  var t = []; for (var j = 0; j < SL.izb.length; j++) t.push(SL.pl[SL.izb[j]]);
  var kljuc = t.join(''), ok = !!RJ[kljuc] && t.length > 1;
  var naj = SL.cilj; for (var i = 0; i < RJLISTA.length; i++) if (RJLISTA[i].length > naj.length && moze(RJLISTA[i], SL.pl)) naj = RJLISTA[i];
  var b = ok ? t.length * 5 + (t.length >= naj.length ? 10 : 0) : (SL.dva ? -10 : 0);
  var ko = SL.dva ? SL.runde[SL.r] : 0;
  SL.s[ko] += b; SL.zadnji = { t: kljuc, b: b, ko: ko };
  zvuk(ok ? 'da' : 'ne'); javiBodove(SL.s[0]);
  var h = vrh() + (SL.dva ? rezDva({ cur: ko, s: SL.s }) : '') + '<div class="krem"><h2>' + (ok ? 'Bravo!' : 'Riječ nije priznata') + '</h2>' +
    '<div class="pod">Tvoja riječ: <b style="color:#0f5e4e">' + (kljuc || '—') + '</b> (' + t.length + ' slova)</div>' +
    '<div class="veliki" style="font-size:56px">' + (b > 0 ? '+' : '') + b + '</div><div class="lbl">BODOVA</div>' +
    objHtml('Najduža islamska riječ od ovih slova: ' + naj.join('') + ' (' + naj.length + ' slova)');
  if (!ok && t.length > 1) h += '<button class="do" data-a="slPriznaj">' + ico('check') + ' Učitelj priznaje riječ</button>';
  h += '<button class="dz" data-a="slDalje">Dalje →</button></div>';
  app.innerHTML = h;
}
function slDalje() {
  SL.r++;
  if (SL.r >= SL.runde.length) {
    if (SL.dva) kraj({ naslov: 'Slova – kraj', dva: SL.s });
    else kraj({ id: 'slova', naslov: 'Slova – kraj', bodovi: SL.s[0] });
    return;
  }
  ocisti(); if (SL.dva) slNajava(); else slRunda();
}

/* =============== BROJKE =============== */
var BR = null;
function brojkeSolo(par, sj) { zapocni('brojke', par, sj); BR = { runde: [0], r: 0, s: [0, 0], dva: false }; brRunda(); }
function brojkeDuel() { zapocni('brojke'); BR = { runde: [0, 1, 0, 1], r: 0, s: [0, 0], dva: true }; brNajava(); }
function brNajava() {
  var ko = BR.runde[BR.r];
  app.innerHTML = vrh() + rezDva({ cur: ko, s: BR.s }) + '<div class="krem"><div class="pehar">' + ico('calc', 2) + '</div><h2>Brojke – runda ' + (BR.r + 1) + ' od ' + BR.runde.length + '</h2><div class="pod" style="font-size:28px">Na redu je: <b style="color:#b5541f">' + esc(IGR.imena[ko]) + '</b></div><button class="dz" data-a="brStart">Počni</button></div>';
}
function brRunda() {
  EKRAN = 'igra';
  BR.cilj = 100 + ri(900);
  BR.br = [1 + ri(9), 1 + ri(9), 1 + ri(9), 1 + ri(9), [10, 15, 20][ri(3)], [25, 50, 75, 100][ri(4)]];
  BR.ex = []; BR.lock = false;
  BR.tim = Tajmer(90, null, function () { brProvjeri(); });
  brCrtaj();
}
function brKoristen(i) { for (var k = 0; k < BR.ex.length; k++) if (BR.ex[k].t === 'n' && BR.ex[k].i === i) return true; return false; }
function brTekst() { var s = ''; for (var k = 0; k < BR.ex.length; k++) s += (BR.ex[k].t === 'o' ? ' ' + BR.ex[k].v + ' ' : BR.ex[k].v); return s; }
function brCrtaj() {
  var h = vrh(btPill(BR.s[0]) + (BR.dva ? '' : '<span class="pill zlato">' + ico('star') + ' ' + BR.s[0] + '</span>'));
  if (BR.dva) h += rezDva({ cur: BR.runde[BR.r], s: BR.s });
  var v = brIzracunaj();
  h += tajmerHtml(BR.tim) + '<div class="pk th' + ((TH + 3) % 7) + '">' + uzorak(TH + 2) + '<span class="oznaka">' + ico('calc') + ' Brojke' + (BR.dva ? ' · ' + esc(IGR.imena[BR.runde[BR.r]]) : '') + '</span>' +
    '<div class="pod" style="text-align:center;margin-top:10px;font-weight:900">Traženi broj</div><div class="cilj">' + BR.cilj + '</div><div class="plocice">';
  for (var i = 0; i < 6; i++) h += '<button class="plocica' + (i >= 4 ? ' veliki' : '') + (brKoristen(i) ? ' iskor' : '') + '" data-a="broj" data-v="' + i + '">' + BR.br[i] + '</button>';
  h += '</div><div class="plocice">';
  var ops = ['+', '−', '×', '÷', '(', ')'];
  for (var j = 0; j < ops.length; j++) h += '<button class="plocica op" data-a="op" data-v="' + ops[j] + '">' + ops[j] + '</button>';
  h += '</div><div class="izraz">' + (brTekst() || '&nbsp;') + '</div><div class="ko" id="brRez">' + (v.g ? esc(v.g) : (v.v !== null ? '= ' + v.v : '')) + '</div>' +
    '<div class="red" style="-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;margin-top:10px"><button class="pill" data-a="brBrisi">⌫ Obriši</button><button class="pill" data-a="brOcisti">Očisti</button><button class="pill zlato" data-a="brPotvrdi">' + ico('check') + ' Potvrdi</button></div></div>';
  app.innerHTML = h;
}
function brIzracunaj() {
  var t = BR.ex, p = 0, gr = '';
  if (!t.length) return { v: null };
  function izraz() { var v = clan(); while (v !== null && p < t.length && t[p].t === 'o' && (t[p].v === '+' || t[p].v === '−')) { var o = t[p++].v, d = clan(); if (d === null) return null; v = o === '+' ? v + d : v - d; } return v; }
  function clan() { var v = faktor(); while (v !== null && p < t.length && t[p].t === 'o' && (t[p].v === '×' || t[p].v === '÷')) { var o = t[p++].v, d = faktor(); if (d === null) return null; if (o === '×') v = v * d; else { if (d === 0 || v % d !== 0) { gr = 'Dijeljenje mora biti bez ostatka'; return null; } v = v / d; } } return v; }
  function faktor() { if (p >= t.length) return null; var x = t[p]; if (x.t === 'n') { p++; var v = x.v; while (p < t.length && t[p].t === 'n') { v = v * 10 + t[p].v; p++; gr = 'Brojevi se ne smiju spajati'; } return v; } if (x.v === '(') { p++; var v2 = izraz(); if (p < t.length && t[p].v === ')') { p++; return v2; } return null; } return null; }
  var v = izraz();
  if (gr) return { v: null, g: gr };
  if (v === null || p < t.length) return { v: null };
  return { v: v };
}
function brRijesi(br, cilj) {
  var naj = { d: 1e9, e: '' }, cvor = 0;
  function rek(a) {
    for (var i = 0; i < a.length; i++) { var d = Math.abs(a[i].v - cilj); if (d < naj.d) { naj = { d: d, e: a[i].e, v: a[i].v }; if (d === 0) return true; } }
    if (++cvor > 250000) return true;
    for (var x = 0; x < a.length; x++) for (var y = x + 1; y < a.length; y++) {
      var A = a[x], B = a[y], ost = [];
      for (var z = 0; z < a.length; z++) if (z !== x && z !== y) ost.push(a[z]);
      var m = [{ v: A.v + B.v, e: '(' + A.e + ' + ' + B.e + ')' }];
      if (A.v > 1 && B.v > 1) m.push({ v: A.v * B.v, e: '(' + A.e + ' × ' + B.e + ')' });
      if (A.v > B.v) m.push({ v: A.v - B.v, e: '(' + A.e + ' − ' + B.e + ')' });
      if (B.v > A.v) m.push({ v: B.v - A.v, e: '(' + B.e + ' − ' + A.e + ')' });
      if (B.v > 1 && A.v % B.v === 0) m.push({ v: A.v / B.v, e: '(' + A.e + ' ÷ ' + B.e + ')' });
      if (A.v > 1 && B.v % A.v === 0) m.push({ v: B.v / A.v, e: '(' + B.e + ' ÷ ' + A.e + ')' });
      for (var k = 0; k < m.length; k++) { if (rek(ost.concat([m[k]]))) return true; }
    }
    return false;
  }
  var poc = []; for (var i = 0; i < br.length; i++) poc.push({ v: br[i], e: String(br[i]) });
  rek(poc);
  return naj;
}
function bezZagrada(e) {
  if (e.charAt(0) !== '(') return e;
  var d = 0;
  for (var i = 0; i < e.length; i++) { if (e.charAt(i) === '(') d++; else if (e.charAt(i) === ')') { d--; if (d === 0 && i < e.length - 1) return e; } }
  return e.substring(1, e.length - 1);
}
function brProvjeri() {
  if (BR.lock) return; BR.lock = true; BR.tim.stop = true;
  var r = brIzracunaj(), ko = BR.dva ? BR.runde[BR.r] : 0, b, raz = r.v === null ? null : Math.abs(r.v - BR.cilj);
  if (raz === null) b = BR.dva ? -10 : 0; else if (raz === 0) b = 30; else if (raz <= 5) b = 20; else if (raz <= 10) b = 10; else b = BR.dva ? -10 : 0;
  BR.s[ko] += b; zvuk(b > 0 ? 'da' : 'ne'); javiBodove(BR.s[0]);
  app.innerHTML = vrh() + (BR.dva ? rezDva({ cur: ko, s: BR.s }) : '') + '<div class="krem"><h2>' + (raz === 0 ? 'Tačno pogođeno!' : (b > 0 ? 'Blizu!' : 'Nije pogođeno')) + '</h2>' +
    '<div class="pod">Traženi broj: <b>' + BR.cilj + '</b><br>Tvoj račun: <b style="color:#0f5e4e">' + (brTekst() || '—') + (r.v !== null ? ' = ' + r.v : '') + '</b></div>' +
    '<div class="veliki" style="font-size:56px">' + (b > 0 ? '+' : '') + b + '</div><div class="lbl">BODOVA</div><div id="brRj"><div class="mala">Računam rješenje…</div></div>' +
    '<button class="dz" data-a="brDalje">Dalje →</button></div>';
  later(function () {
    var n = brRijesi(BR.br, BR.cilj), el = $('brRj');
    if (el) el.innerHTML = objHtml((n.d === 0 ? 'Rješenje: ' : 'Najbliže: ') + bezZagrada(n.e) + ' = ' + n.v);
  }, 80);
}
function brDalje() {
  BR.r++;
  if (BR.r >= BR.runde.length) { if (BR.dva) kraj({ naslov: 'Brojke – kraj', dva: BR.s }); else kraj({ id: 'brojke', naslov: 'Brojke – kraj', bodovi: BR.s[0] }); return; }
  ocisti(); if (BR.dva) brNajava(); else brRunda();
}

/* =============== ASOCIJACIJE (osmougao) =============== */
var AS = null;
function norm(s) { return String(s).toUpperCase().replace(/[ČĆ]/g, 'C').replace(/Š/g, 'S').replace(/Ž/g, 'Z').replace(/Đ/g, 'DJ').replace(/[^A-Z0-9]/g, ''); }
function asocijacijeIgra(par, sj, dva) {
  zapocni('asocijacije', par, sj);
  var zadnji = lsG('as_zadnji', -1), i = ri(ASOCIJACIJE.length);
  if (i === zadnji && !btIgra()) i = (i + 1) % ASOCIJACIJE.length;
  lsS('as_zadnji', i);
  AS = { a: ASOCIJACIJE[i], otv: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], kol: [0, 0, 0, 0], fin: false, dva: !!dva, cur: 0, s: [0, 0], otvorio: false, gotovo: false };
  asCrtaj();
}
function asPolje(k, j) {
  var o = AS.otv[k][j];
  return '<button class="polje osm' + (o ? ' otv' : '') + '" data-a="asP" data-v="' + k + j + '">' + (o ? esc(AS.a.s[k][j]) : SLOVA[k] + (j + 1)) + '</button>';
}
function asRj(k) {
  var o = AS.kol[k];
  return '<button class="polje rj osm' + (o ? ' otv' : '') + '" data-a="asK" data-v="' + k + '">' + (o ? esc(AS.a.s[k][4]) : SLOVA[k] + ' ?') + '</button>';
}
function asCrtaj() {
  var h = vrh(btPill(AS.s[0]) + (AS.dva ? '' : '<span class="pill zlato">' + ico('star') + ' ' + AS.s[0] + '</span>'));
  if (AS.dva) h += rezDva(AS) + '<div class="ko">Na redu: ' + esc(IGR.imena[AS.cur]) + (AS.otvorio ? ' – pogađaj ili predaj red' : ' – otvori jedno polje') + '</div>';
  h += '<div class="ploca"><div class="okvir8 osm"></div><div class="unutra8 osm"></div><div class="sadrzaj">' +
    '<div class="as-red">' + asPolje(0, 0) + asPolje(0, 1) + asPolje(0, 2) + asPolje(0, 3) + '</div>' +
    '<div class="as-red"><div style="width:50%;display:-webkit-box;display:-webkit-flex;display:flex">' + asRj(0) + '</div></div>' +
    '<div class="as-sredina"><div class="as-kol">' + asPolje(3, 0) + asPolje(3, 1) + asPolje(3, 2) + asPolje(3, 3) + '</div>' +
    '<div class="as-centar">' + asRj(3) + '<button class="polje fin osm' + (AS.fin ? ' otv' : '') + '" data-a="asF">' + (AS.fin ? esc(AS.a.k) : 'KONAČNO ?') + '</button>' + asRj(1) + '</div>' +
    '<div class="as-kol">' + asPolje(1, 0) + asPolje(1, 1) + asPolje(1, 2) + asPolje(1, 3) + '</div></div>' +
    '<div class="as-red"><div style="width:50%;display:-webkit-box;display:-webkit-flex;display:flex">' + asRj(2) + '</div></div>' +
    '<div class="as-red">' + asPolje(2, 0) + asPolje(2, 1) + asPolje(2, 2) + asPolje(2, 3) + '</div>' +
    '</div></div><div class="mala" style="color:#d5e1ee;text-align:center">Rješenje kolone: 20 bodova · Konačno rješenje: 50 bodova' + (AS.dva ? ' · Pogrešan odgovor: −10 i red prelazi drugom igraču' : '') + '</div>' +
    '<div class="red" style="-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center">' +
    (AS.dva ? '<button class="pomoc" data-a="asPredaj">Predaj red</button>' : '') + '<button class="pomoc bijela" data-a="asOtkrij">' + ico('flag') + ' Otkrij sve</button></div>';
  app.innerHTML = h;
}
function asOtvori(k, j) {
  if (AS.gotovo || AS.otv[k][j]) return;
  if (AS.dva && AS.otvorio) { poruka('Već si otvorio polje. Sada pogađaj rješenje (klikni na kolonu ili KONAČNO) ili predaj red.'); return; }
  AS.otv[k][j] = 1; AS.otvorio = true; zvuk('klik'); asCrtaj();
}
function asPitaj(k) {
  if (AS.gotovo) return;
  if (k >= 0 && AS.kol[k]) return;
  var nas = k >= 0 ? 'Rješenje kolone ' + SLOVA[k] : 'Konačno rješenje';
  otvoriModal('<h2>' + nas + '</h2>' + (AS.dva ? '<div class="pod">Odgovara: ' + esc(IGR.imena[AS.cur]) + '</div>' : '') +
    '<input class="ulaz" id="asUlaz" autocomplete="off" placeholder="Upiši rješenje"><button class="dz zeleno" data-a="asProvjeri" data-v="' + k + '">' + ico('check') + ' Provjeri</button><button class="do" data-a="zatvori">Odustani</button>', 'as');
  var u = $('asUlaz'); try { u.focus(); } catch (e) { }
  u.onkeydown = function (e) { if ((e.keyCode || e.which) === 13) asProvjeri(k); };
}
function asTacno(lista, glavni, unos) { var n = norm(unos); if (!n) return false; if (n === norm(glavni)) return true; for (var i = 0; i < lista.length; i++) if (n === norm(lista[i])) return true; return false; }
function asProvjeri(k) {
  var u = $('asUlaz'); if (!u) return; var unos = u.value; zatvoriModal();
  var ok = k >= 0 ? asTacno(AS.a.s[k][5], AS.a.s[k][4], unos) : asTacno(AS.a.ka, AS.a.k, unos);
  if (ok) {
    zvuk('da');
    if (k >= 0) { AS.kol[k] = 1; for (var j = 0; j < 4; j++) AS.otv[k][j] = 1; AS.s[AS.cur] += 20; AS.otvorio = false; asCrtaj(); }
    else {
      AS.s[AS.cur] += 50; asSveOtvori(); AS.gotovo = true; asCrtaj();
      javiBodove(AS.s[0]);
      later(function () { asKraj(true); }, 2600); return;
    }
  } else {
    zvuk('ne');
    if (AS.dva) { AS.s[AS.cur] -= 10; AS.cur = 1 - AS.cur; AS.otvorio = false; asCrtaj(); poruka('„' + esc(unos || '…') + '“ nije tačno. −10 bodova. Sada je na redu ' + esc(IGR.imena[AS.cur]) + '.'); }
    else { asCrtaj(); poruka('„' + esc(unos || '…') + '“ nije tačno. Otvori još neko polje pa pokušaj ponovo.'); }
  }
  javiBodove(AS.s[0]);
}
function asSveOtvori() { for (var k = 0; k < 4; k++) { AS.kol[k] = 1; for (var j = 0; j < 4; j++) AS.otv[k][j] = 1; } AS.fin = true; }
function asKraj(pogodjeno) {
  var sh = '<div class="objasnjenje">' + ico('bulb') + '<div>Konačno rješenje: ' + esc(AS.a.k) + '<br>Kolone: ' + esc(AS.a.s[0][4] + ', ' + AS.a.s[1][4] + ', ' + AS.a.s[2][4] + ', ' + AS.a.s[3][4]) + '</div></div>';
  if (AS.dva) kraj({ naslov: 'Asocijacija riješena!', pod: pogodjeno ? 'Konačno rješenje je pogođeno.' : 'Rješenja su otkrivena.', dva: AS.s, dodatak: sh });
  else kraj({ id: 'asocijacije', naslov: pogodjeno ? 'Asocijacija riješena!' : 'Kraj asocijacije', bodovi: AS.s[0], dodatak: sh });
}

/* =============== registar igara =============== */
var IGRE = {
  milioner: {
    ulaz: function () { if (dvojica()) { zapocni('milioner'); duel({ naziv: 'Milioner', pitanja: duelPitanja(PITANJA, 20, true) }); } else milionerSolo(); },
    solo: milionerSolo
  },
  sira: {
    ulaz: function () {
      if (dvojica()) { zapocni('sira'); duel({ naziv: 'Sira', pitanja: duelPitanja(izKategorije('si'), 20), objasni: true }); return; }
      ocisti(); EKRAN = 'izbor';
      app.innerHTML = vrh() + '<div class="zaglavlje"><h1>Sira – život Muhammeda a.s.</h1><p>' + izKategorije('si').length + ' pitanja o životu Poslanika a.s.</p></div>' +
        '<div class="krem"><button class="dz" data-a="siraBroj" data-v="15">15 pitanja</button><button class="dz" data-a="siraBroj" data-v="30">30 pitanja</button><button class="do" data-a="siraBroj" data-v="200">Sva pitanja</button></div>';
    },
    solo: function (par, sj) { ucenje('sira', 'Sira', izKategorije('si'), par || 15, sj, par || 15); }
  },
  asocijacije: {
    ulaz: function () { asocijacijeIgra(null, null, dvojica()); },
    solo: function (par, sj) { asocijacijeIgra(par, sj, false); }
  },
  kviskoteka: {
    ulaz: function () {
      izborTeme('Kviskoteka', 'bolt', function (t) {
        if (dvojica()) { zapocni('kviskoteka', t); duel({ naziv: 'Kviskoteka', pitanja: duelPitanja(izKategorije(t), 20) }); }
        else kviskotekaSolo(t);
      });
    },
    solo: kviskotekaSolo
  },
  slova: { ulaz: function () { if (dvojica()) slovaDuel(); else slovaSolo(); }, solo: slovaSolo },
  brojke: { ulaz: function () { if (dvojica()) brojkeDuel(); else brojkeSolo(); }, solo: brojkeSolo },
  ikre: {
    ulaz: function () {
      izborTeme('Ikre', 'book', function (t) {
        if (dvojica()) { zapocni('ikre', t); duel({ naziv: 'Ikre', pitanja: duelPitanja(izKategorije(t), 20), objasni: true }); }
        else IGRE.ikre.solo(t);
      }, true);
    },
    solo: function (par, sj) { ucenje('ikre', 'Ikre', izKategorije(par === 'sve' ? null : par), 10, sj, par); }
  },
  zica: { ulaz: function () { if (dvojica()) zicaDuel(); else zicaSolo(); }, solo: function (par, sj) { zicaSolo(par, sj); } },
  tacno: {
    ulaz: function () {
      if (dvojica()) { zapocni('tacno'); var q = uzmi(PITANJA, 20).map(izjava); duel({ naziv: 'Tačno ili netačno', pitanja: q, slike: false }); }
      else tacnoSolo();
    },
    solo: tacnoSolo
  }
};

/* =============== klikovi =============== */
var AKCIJE = {
  kuci: function () { pocetna(); },
  zatvori: function () { zatvoriModal(); },
  muzika: function () { modalMuzika(); },
  muzOnOff: function () { MUZ.on = !MUZ.on; lsS('m_on', MUZ.on); pustiMuziku(); modalMuzika(); },
  muzBiraj: function () {
    if (window.AndroidMusic && AndroidMusic.pick) AndroidMusic.pick();
    else { var f = $('fajlMuz'); if (f) f.click(); }
  },
  muzVrati: function () {
    if (window.AndroidMusic && AndroidMusic.clear) { try { AndroidMusic.clear(); } catch (e) { } }
    MUZ.put = ''; MUZ.ime = ''; lsS('m_put', ''); lsS('m_ime', ''); postaviMuziku(); modalMuzika();
  },
  igraci: function () { modalIgraci(); },
  mod: function (v) { modalIgraci(v); },
  spremiSam: function () { IGR.mod = 'sam'; lsS('mod', 'sam'); if (window.AndroidBT && BT.veza) { AndroidBT.close(); BT.veza = false; } zatvoriModal(); pocetna(); },
  spremiImena: function () {
    var a = $('ime1').value.trim(), b = $('ime2').value.trim();
    if (!a || !b) { $('ime1').style.borderColor = a ? '#c9a227' : '#c0392b'; $('ime2').style.borderColor = b ? '#c9a227' : '#c0392b'; return; }
    IGR.imena = [a, b]; IGR.mod = 'dva'; lsS('imena', IGR.imena); lsS('mod', 'dva');
    zatvoriModal(); pocetna();
    if (IGR._igra) { var g = IGR._igra; IGR._igra = null; IGRE[g].ulaz(); }
  },
  btDozvola: function () { AndroidBT.ask(); },
  btUkljuci: function () { AndroidBT.enable(); later(osvjeziBT, 2500); },
  btPostavke: function () { AndroidBT.settings(); },
  btHost: function () { uzmiImeBT(); IGR.mod = 'bt'; BT.domacin = true; BT.status = 'Pokrećem…'; AndroidBT.host(); osvjeziBT(); },
  btJoin: function (v) { uzmiImeBT(); IGR.mod = 'bt'; BT.domacin = false; BT.status = 'Povezujem se…'; AndroidBT.join(v); osvjeziBT(); },
  btPrekini: function () { AndroidBT.close(); BT.veza = false; BT.status = ''; IGR.mod = 'sam'; zatvoriModal(); pocetna(); },
  igra: function (v) {
    if (IGR.mod === 'bt' && BT.veza && !BT.domacin) { poruka('Igru bira domaćin. Sačekaj, igra će se sama otvoriti.'); return; }
    if (IGR.mod === 'dva' && (!IGR.imena[0] || !IGR.imena[1])) { IGR._igra = v; modalIgraci('dva'); return; }
    IGRE[v].ulaz();
  },
  tema: function (v) { if (IZBOR_CB) IZBOR_CB(v); },
  siraBroj: function (v) { IGRE.sira.solo(parseInt(v, 10)); },
  ponovo: function () { if (ZADNJA) ZADNJA(); else pocetna(); },
  odg: function () { },
  tn: function (v) { if (AKTIVNA === 'tacno-solo') tnOdgovor(parseInt(v, 10)); else duelOdgovor(parseInt(v, 10)); },
  duelDalje: function () { duelSljedece(); },
  ucDalje: function () { ucSljedece(); },
  ljestvica: function () { milLjestvica(); },
  p50: function () { mil5050(); },
  pub: function () { milPublika(); },
  tel: function () { milPrijatelj(); },
  odustani: function () {
    if (M.lock) return;
    otvoriModal('<h2>Odustaješ?</h2><div class="pod">Zadržavaš ' + milOsvojeno() + ' bodova.</div><button class="dz" data-a="odustaniDa">Da, odustajem</button><button class="do" data-a="zatvori">Ne, igram dalje</button>');
  },
  odustaniDa: function () { var q = M.q[M.i]; javiBodove(milOsvojeno()); kraj({ id: 'milioner', naslov: 'Odustao si', pod: 'Zadržao si osvojene bodove. Tačan odgovor bio je: ' + q.t, bodovi: milOsvojeno(), pit: q.p, obj: q.o }); },
  kvisko: function () { if (K.kvisko && !K.lock) { K.kvisko = 0; K.aktivan = true; var b = document.querySelector('[data-a=kvisko]'); if (b) { b.innerHTML = ico('bolt') + ' Kvisko je aktivan!'; b.setAttribute('disabled', 'disabled'); } } },
  slovo: function (v) { var i = parseInt(v, 10); if (SL.lock || SL.izb.indexOf(i) >= 0) return; SL.izb.push(i); zvuk('klik'); slCrtaj(); },
  slBrisi: function () { if (!SL.lock) { SL.izb.pop(); slCrtaj(); } },
  slOcisti: function () { if (!SL.lock) { SL.izb = []; slCrtaj(); } },
  slPotvrdi: function () { slProvjeri(); },
  slPriznaj: function () {
    var z = SL.zadnji, n = tok(z.t).length, b = n * 5 - z.b;
    SL.s[z.ko] += b; z.b = n * 5; javiBodove(SL.s[0]);
    var e = document.querySelector('[data-a=slPriznaj]'); if (e) { e.outerHTML = '<div class="pod" style="color:#1f8a4c">' + ico('check') + ' Riječ je priznata: +' + n * 5 + ' bodova</div>'; }
  },
  slDalje: function () { slDalje(); },
  slStart: function () { slRunda(); },
  zicaStart: function () { zicaDuelStart(); },
  zicaOd: function (v) { zicaPocniSolo(parseInt(v, 10)); },
  broj: function (v) { var i = parseInt(v, 10); if (BR.lock || brKoristen(i)) return; BR.ex.push({ t: 'n', v: BR.br[i], i: i }); zvuk('klik'); brCrtaj(); },
  op: function (v) { if (BR.lock) return; BR.ex.push(v === '(' || v === ')' ? { t: 'z', v: v } : { t: 'o', v: v }); brCrtaj(); },
  brBrisi: function () { if (!BR.lock) { BR.ex.pop(); brCrtaj(); } },
  brOcisti: function () { if (!BR.lock) { BR.ex = []; brCrtaj(); } },
  brPotvrdi: function () { brProvjeri(); },
  brDalje: function () { brDalje(); },
  brStart: function () { brRunda(); },
  asP: function (v) { asOtvori(parseInt(v.charAt(0), 10), parseInt(v.charAt(1), 10)); },
  asK: function (v) { asPitaj(parseInt(v, 10)); },
  asF: function () { asPitaj(-1); },
  asProvjeri: function (v) { asProvjeri(parseInt(v, 10)); },
  asPredaj: function () { if (AS.gotovo) return; AS.cur = 1 - AS.cur; AS.otvorio = false; asCrtaj(); },
  asOtkrij: function () {
    if (AS.gotovo) return;
    otvoriModal('<h2>Otkriti sve?</h2><div class="pod">Igra se završava i prikazuju se sva rješenja.</div><button class="dz" data-a="asOtkrijDa">Da, otkrij</button><button class="do" data-a="zatvori">Ne</button>');
  },
  asOtkrijDa: function () { zatvoriModal(); asSveOtvori(); AS.gotovo = true; asCrtaj(); later(function () { asKraj(false); }, 2500); }
};
/* koja igra s pitanjima je trenutno aktivna */
var AKTIVNA = '';
function M_AKTIVNO() { return AKTIVNA === 'milioner-solo'; }
function U_AKTIVNO() { return AKTIVNA === 'ucenje'; }
function K_AKTIVNO() { return AKTIVNA === 'kviskoteka-solo'; }
(function () {
  var a = milCrtaj, b = ucCrtaj, c = kviskoCrtaj, d = duelCrtaj, e = tnCrtaj;
  milCrtaj = function () { AKTIVNA = 'milioner-solo'; a(); };
  ucCrtaj = function () { AKTIVNA = 'ucenje'; b(); };
  kviskoCrtaj = function () { AKTIVNA = 'kviskoteka-solo'; c(); };
  duelCrtaj = function () { AKTIVNA = 'duel'; d(); };
  tnCrtaj = function () { AKTIVNA = 'tacno-solo'; e(); };
  AKCIJE.odg = function (v) {
    var i = parseInt(v, 10);
    if (AKTIVNA === 'milioner-solo') milOdgovor(i);
    else if (AKTIVNA === 'ucenje') ucOdgovor(i);
    else if (AKTIVNA === 'kviskoteka-solo') kviskoOdgovor(i);
    else if (AKTIVNA === 'duel') duelOdgovor(i);
  };
})();

function naKlik(e) {
  var el = e.target;
  while (el && el !== document.body && !(el.getAttribute && el.getAttribute('data-a'))) el = el.parentNode;
  if (!el || el === document.body || !el.getAttribute) return;
  if (el.disabled) return;
  var a = el.getAttribute('data-a'), v = el.getAttribute('data-v');
  if (AKCIJE[a]) { e.preventDefault(); AKCIJE[a](v, el); }
}
document.addEventListener('click', naKlik, false);
$('modal').addEventListener('click', function (e) { if (e.target === $('modal')) zatvoriModal(); }, false);

/* Android dugme Nazad */
window.kvizBack = function () {
  if (MODAL) { zatvoriModal(); return true; }
  if (window.ZC) { zicaStop(); pocetna(); return true; }
  if (EKRAN !== 'pocetna') { pocetna(); return true; }
  return false;
};

postaviMuziku();
pocetna();
