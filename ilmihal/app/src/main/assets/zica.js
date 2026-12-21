/* Pređi žicu – velika igra u 14 dijelova (Elvir Fijuljanin)
   1 Žica · 2 Asfalt · 3 Zemlja cigli · 4 Farma · 5 Hram u džungli (3D) · 6 Pruga (3D) · 7 Krovovi · 8 Lavirint s kuglicom */
var ZC = null;
var DIJELOVI = [
  { naziv: 'ŽICA', tip: 'side', duz: 8000, v0: 300, v1: 450, tlo: 250, zvukF: 3000, metal: true, balans: true },
  { naziv: 'ASFALT', tip: 'side', duz: 9000, v0: 330, v1: 520, tlo: 335, zvukF: 520 },
  { naziv: 'ZEMLJA CIGLI', tip: 'side', duz: 11000, v0: 330, v1: 500, tlo: 335, zvukF: 700, rupe: true },
  { naziv: 'FARMA', tip: 'side', duz: 22000, v0: 330, v1: 560, tlo: 335, zvukF: 380, rupe: true, dupli: true },
  { naziv: 'HRAM U DŽUNGLI', tip: '3d', duz: 1300, v0: 13, v1: 21, tema: 'hram', zvukF: 800 },
  { naziv: 'PRUGA', tip: '3d', duz: 1500, v0: 15, v1: 25, tema: 'pruga', zvukF: 600 },
  { naziv: 'KROVOVI', tip: 'side', duz: 14000, v0: 380, v1: 620, tlo: 320, zvukF: 900, rupe: true, dupli: true },
  { naziv: 'LAVIRINT S KUGLICOM', tip: 'maze', zvukF: 220 },
  { naziv: 'KUGLICE U NIZU', tip: 'zuma', zvukF: 260 },
  { naziv: 'SNJEŽNA TRKA', tip: 'snijeg', duz: 900, zvukF: 1800 },
  { naziv: 'PEĆINAR', tip: 'pecina', zvukF: 300 },
  { naziv: 'ZIMSKA DOSTAVA', tip: 'dostava', duz: 10000, zvukF: 2400 },
  { naziv: 'KOCKASTI SVIJET', tip: 'kocke', duz: 700, zvukF: 650 },
  { naziv: 'SVEMIRSKI STRIJELAC', tip: 'svemir', zvukF: 150 }
];

/* ================= ZVUK ================= */
function zicaZvukInit() {
  var a = ac(); if (!a) return null;
  if (AC.resume) { try { AC.resume(); } catch (e) { } }
  var z = { a: a };
  try {
    var len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = w * 0.6 + last * 3; }
    z.buf = buf;
    z.src = a.createBufferSource(); z.src.buffer = buf; z.src.loop = true;
    z.filt = a.createBiquadFilter(); z.filt.type = 'bandpass'; z.filt.frequency.value = 3200; z.filt.Q.value = 0.8;
    z.g = a.createGain ? a.createGain() : a.createGainNode(); z.g.gain.value = 0;
    z.src.connect(z.filt); z.filt.connect(z.g); z.g.connect(a.destination);
    z.osc = a.createOscillator(); z.osc.type = 'sine'; z.osc.frequency.value = 1350;
    z.og = a.createGain ? a.createGain() : a.createGainNode(); z.og.gain.value = 0;
    z.osc.connect(z.og); z.og.connect(a.destination);
    if (z.src.start) { z.src.start(0); z.osc.start(0); } else { z.src.noteOn(0); z.osc.noteOn(0); }
  } catch (e) { }
  return z;
}
function zicaZvukStop(z) {
  if (!z) return;
  try { z.g.gain.value = 0; z.og.gain.value = 0; } catch (e) { }
  try { if (z.src.stop) { z.src.stop(0); z.osc.stop(0); } else { z.src.noteOff(0); z.osc.noteOff(0); } } catch (e) { }
}
function zicaKlizanje(z, jacina, D, brzina) {
  if (!z || !z.g) return;
  var t = z.a.currentTime;
  try {
    var f = D ? D.zvukF : 600;
    z.g.gain.setTargetAtTime(jacina * (D && D.metal ? 0.09 : 0.12), t, 0.05);
    z.filt.frequency.setTargetAtTime(f * (0.8 + brzina * 0.4), t, 0.1);
    z.filt.Q.setTargetAtTime(D && D.metal ? 1.4 : 0.6, t, 0.1);
    z.og.gain.setTargetAtTime(D && D.metal ? jacina * 0.018 : 0, t, 0.05);
    z.osc.frequency.setTargetAtTime(1200 + brzina * 300 + Math.sin(t * 9) * 25, t, 0.05);
  } catch (e) { }
}
function zicaSum(z, f0, f1, d, vol) {
  if (!z || !z.buf) return;
  try {
    var a = z.a, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain ? a.createGain() : a.createGainNode(), t = a.currentTime;
    s.buffer = z.buf; f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f); f.connect(g); g.connect(a.destination);
    if (s.start) { s.start(t, Math.random()); s.stop(t + d + 0.05); } else { s.noteOn(t); s.noteOff(t + d + 0.05); }
  } catch (e) { }
}
function zicaSweep(f0, f1, d, tip, vol) {
  try { var a = ac(), o = a.createOscillator(), g = a.createGain ? a.createGain() : a.createGainNode(), t = a.currentTime;
    o.type = tip || 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.08); o.connect(g); g.connect(a.destination);
    if (o.start) { o.start(t); o.stop(t + d + 0.1); } else { o.noteOn(t); o.noteOff(t + d + 0.1); } } catch (e) { }
}
function zicaSkokZvuk(z, dupli) { zicaSweep(dupli ? 420 : 260, dupli ? 1100 : 820, 0.2, 'triangle', 0.2); zicaSum(z, 900, 3500, 0.3, 0.25); }
function zicaUdaracZvuk(z) { ton(110, 0, 0.35, 'square', 0.2); ton(70, 0.05, 0.4, 'sine', 0.3); zicaSum(z, 400, 120, 0.4, 0.5); }
function zicaTrubaZvuk() { ton(415, 0, 0.18, 'square', 0.07); ton(523, 0.2, 0.25, 'square', 0.07); }
function zicaNovcicZvuk() { ton(988, 0, 0.08, 'square', 0.07); ton(1319, 0.07, 0.25, 'square', 0.07); }
function zicaGaziZvuk() { zicaSweep(500, 120, 0.18, 'square', 0.15); }
function zicaPadZvuk() { zicaSweep(700, 80, 0.8, 'sine', 0.25); }
function zicaVozZvuk() { ton(330, 0, 0.5, 'sawtooth', 0.05); ton(415, 0, 0.5, 'sawtooth', 0.05); }

/* ================= POZADINE ================= */
function zicaPozadina() {
  var p = { pl1: [], pl2: [], obl: [], drv: [], zgr1: [], zgr2: [], br: [] }, i, x;
  for (i = 0; i < 40; i++) p.pl1.push(60 + Math.random() * 90);
  for (i = 0; i < 40; i++) p.pl2.push(40 + Math.random() * 70);
  for (i = 0; i < 40; i++) p.br.push(30 + Math.random() * 60);
  for (i = 0; i < 12; i++) p.obl.push({ x: i * 260 + Math.random() * 120, y: 30 + Math.random() * 90, s: 0.6 + Math.random() * 0.8 });
  for (i = 0; i < 60; i++) p.drv.push({ x: i * 45 + Math.random() * 25, h: 30 + Math.random() * 40, t: Math.random() < 0.5 });
  for (x = 0; x < 2400;) { var w = 50 + Math.random() * 70; p.zgr1.push({ x: x, w: w, h: 80 + Math.random() * 140, pr: [] }); x += w + 6; }
  for (x = 0; x < 2400;) { var w2 = 70 + Math.random() * 90, z = { x: x, w: w2, h: 60 + Math.random() * 110, pr: [], b: ['#3b2a5c', '#2d2450', '#4a2f5e', '#2a3358'][Math.floor(Math.random() * 4)] }; for (var k = 0; k < 40; k++) z.pr.push(Math.random() < 0.55); p.zgr2.push(z); x += w2 + 10; }
  for (i = 0; i < p.zgr1.length; i++) for (var k2 = 0; k2 < 60; k2++) p.zgr1[i].pr.push(Math.random() < 0.35);
  return p;
}

/* ================= START / STOP ================= */
function zicaPocni(ime, odDijela, gotovo) {
  zicaStop();
  var box = document.createElement('div');
  box.id = 'zicaBox';
  box.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:30;background:#000;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none';
  box.innerHTML = '<canvas id="zicaCan" style="display:block;width:100%;height:100%"></canvas>' +
    '<div style="position:absolute;left:10px;top:10px"><button class="nazad" id="zicaIzlaz">' + ico('home') + ' Izlaz</button> <button class="nazad" id="zicaPauza">❚❚</button></div>';
  document.body.appendChild(box);
  var can = $('zicaCan');
  ZC = {
    box: box, can: can, ctx: can.getContext('2d'), ime: ime || '', gotovo: gotovo,
    zivoti: 3, bodovi: 0, novcici: 0, t: 0, pauza: false, kraj: false, natpis: '', natpisT: 0,
    iskre: [], tresi: 0, poz: zicaPozadina(), zvuk: zicaZvukInit(), zadnjiT: 0, sjeme: rnd, tilt: null, tiltT: -99, joy: null, tipke: {}
  };
  zicaVelicina();
  window.addEventListener('resize', zicaVelicina, false);
  ZC.ori = function (e) { if (!ZC || e.gamma === null || e.gamma === undefined) return; ZC.tilt = { b: e.beta || 0, g: e.gamma || 0 }; ZC.tiltT = ZC.t; };
  window.addEventListener('deviceorientation', ZC.ori, false);
  can.addEventListener('touchstart', function (e) { e.preventDefault(); var t = e.changedTouches[0]; zicaDolje(t.clientX, t.clientY); }, false);
  can.addEventListener('touchmove', function (e) { e.preventDefault(); var t = e.changedTouches[0]; zicaPomak(t.clientX, t.clientY); }, false);
  can.addEventListener('touchend', function (e) { e.preventDefault(); var t = e.changedTouches[0]; zicaGore(t.clientX, t.clientY); }, false);
  can.addEventListener('mousedown', function (e) { e.preventDefault(); ZC.mis = true; zicaDolje(e.clientX, e.clientY); }, false);
  can.addEventListener('mousemove', function (e) { if (ZC && ZC.mis) zicaPomak(e.clientX, e.clientY); }, false);
  can.addEventListener('mouseup', function (e) { if (ZC) { ZC.mis = false; zicaGore(e.clientX, e.clientY); } }, false);
  ZC.tipka = function (e) { zicaTipka(e, true); };
  ZC.tipkaGore = function (e) { zicaTipka(e, false); };
  document.addEventListener('keydown', ZC.tipka, false);
  document.addEventListener('keyup', ZC.tipkaGore, false);
  $('zicaIzlaz').onclick = function (e) { e.stopPropagation(); zicaStop(); pocetna(); };
  $('zicaPauza').onclick = function (e) { e.stopPropagation(); zicaPauziraj(); };
  ZC.raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (f) { return setTimeout(function () { f(new Date().getTime()); }, 16); };
  zicaUDio(ZC, odDijela || 0, true);
  ZC.raf.call(window, zicaPetlja);
  try { aud.volume = MUZ.vol * 0.35; } catch (e) { }
}
function zicaVelicina() {
  if (!ZC) return;
  var r = Math.min(window.devicePixelRatio || 1, 2);
  ZC.W = window.innerWidth; ZC.H = window.innerHeight; ZC.r = r;
  ZC.can.width = ZC.W * r; ZC.can.height = ZC.H * r;
  ZC.s = Math.min(ZC.H / 400, ZC.W / 560);
  ZC.VW = ZC.W / ZC.s;
  ZC.oy = (ZC.H - 400 * ZC.s) * 0.55;
  if (ZC.lav) zicaLavirintMjere(ZC);
  if (ZC.zu) zumaPutanja(ZC);
  if (ZC.pc) pecinaMjere(ZC);
}
function zicaStop() {
  if (!ZC) return;
  var z = ZC; ZC = null;
  zicaZvukStop(z.zvuk);
  window.removeEventListener('resize', zicaVelicina, false);
  window.removeEventListener('deviceorientation', z.ori, false);
  document.removeEventListener('keydown', z.tipka, false);
  document.removeEventListener('keyup', z.tipkaGore, false);
  try { if (z.ucAud) { z.ucAud.pause(); z.ucAud.src = ''; } } catch (e) { }
  if (z.box && z.box.parentNode) z.box.parentNode.removeChild(z.box);
  try { aud.volume = MUZ.vol; } catch (e) { }
}
function zicaPauziraj() { if (!ZC || ZC.kraj) return; ZC.pauza = !ZC.pauza; $('zicaPauza').innerHTML = ZC.pauza ? '▶' : '❚❚'; if (ZC.pauza) zicaKlizanje(ZC.zvuk, 0, ZC.D, 0); }

/* ================= ULAZ U DIO ================= */
function zicaUDio(Z, i, prvi) {
  Z.dio = i; Z.D = DIJELOVI[i];
  Z.x = 0; Z.v = Z.D.v0 || 0; Z.y = 0; Z.vy = 0; Z.naZemlji = true; Z.skokovi = 0; Z.korak = 0;
  Z.prep = []; Z.rupe = []; Z.plat = []; Z.kov = []; Z.sljedeca = 900; Z.nepov = 1.5; Z.odbrojavanje = 3.2; Z.prelaz = prvi ? 0 : 1.0;
  Z.dist = 0; Z.lane = 0; Z.laneX = 0; Z.slide = 0; Z.obj = []; Z.okretDir = 0; Z.okretAnim = 0; Z.lav = null;
  if (Z.D.tip === '3d') Z.sljedeca = 35;
  Z.zu = null; Z.sn = null; Z.pc = null; Z.ds = null; Z.kc = null; Z.sv = null;
  if (Z.D.tip === 'dostava') dostavaInit(Z);
  if (Z.D.tip === 'kocke') kockeInit(Z);
  if (Z.D.tip === 'svemir') svemirInit(Z);
  if (Z.D.tip === 'maze') zicaLavirintNovi(Z, 1);
  if (Z.D.tip === 'zuma') zumaInit(Z);
  if (Z.D.tip === 'snijeg') snijegInit(Z);
  if (Z.D.tip === 'pecina') pecinaInit(Z);
  if (!prvi) { Z.zivoti = Math.min(5, Z.zivoti + 1); Z.bodovi += 300; zvuk('kraj'); }
  Z.natpis = 'DIO ' + (i + 1) + ' – ' + Z.D.naziv; Z.natpisT = 3.2;
  if (Z.gotovo && Z.gotovo.cuvaj) Z.gotovo.cuvaj(i);
}

/* ================= KONTROLE ================= */
function zicaDolje(x, y) {
  var Z = ZC; if (!Z || Z.kraj) return;
  naPrviDodir();
  if (Z.pauza) { zicaPauziraj(); return; }
  Z.dod = { x: x, y: y, sw: false };
  if (Z.D.tip === 'side') zicaSkoci();
  if (Z.D.tip === 'maze') Z.joy = { x0: x, y0: y, x: x, y: y };
  if (Z.D.tip === 'zuma') zumaKlik(Z, x, y);
  if (Z.D.tip === 'pecina') pecinaDolje(Z, x, y);
  if (Z.D.tip === 'svemir') svemirDolje(Z, x, y);
  if (Z.D.tip === 'dostava' && Z.ds) Z.dod.cy0 = Z.ds.cy;
}
function zicaPomak(x, y) {
  var Z = ZC; if (!Z || !Z.dod) return;
  if (Z.D.tip === 'maze' && Z.joy) { Z.joy.x = x; Z.joy.y = y; return; }
  if (Z.D.tip === 'pecina') { pecinaPomak(Z, x, y); return; }
  if (Z.D.tip === 'svemir') { svemirPomak(Z, x, y); return; }
  if (Z.D.tip === 'dostava') { if (Math.abs(y - Z.dod.y) > 8 || Math.abs(x - Z.dod.x) > 8) Z.dod.sw = true; if (Z.ds) Z.ds.cy = Math.max(40, Math.min(330, Z.dod.cy0 + (y - Z.dod.y) / Z.s * 1.2)); return; }
  if ((Z.D.tip !== '3d' && Z.D.tip !== 'snijeg' && Z.D.tip !== 'kocke') || Z.dod.sw) return;
  var dx = x - Z.dod.x, dy = y - Z.dod.y;
  if (Math.abs(dx) > 28 || Math.abs(dy) > 28) {
    Z.dod.sw = true;
    if (Math.abs(dx) > Math.abs(dy)) zicaStrana(dx > 0 ? 1 : -1);
    else if (dy < 0) zicaSkoci(); else zicaSagni();
  }
}
function zicaGore(x, y) {
  var Z = ZC; if (!Z) return;
  if ((Z.D.tip === '3d' || Z.D.tip === 'kocke') && Z.dod && !Z.dod.sw) zicaSkoci();
  if (Z.D.tip === 'dostava' && Z.dod && !Z.dod.sw) dostavaBaci(Z);
  if (Z.D.tip === 'svemir') svemirGore(Z);
  if (Z.D.tip === 'pecina') pecinaGore(Z);
  Z.dod = null; Z.joy = null;
}
function zicaTipka(e, dolje) {
  var Z = ZC; if (!Z) return;
  var k = e.keyCode || e.which;
  if ([32, 37, 38, 39, 40, 65, 68, 83, 87].indexOf(k) >= 0) e.preventDefault();
  Z.tipke[k] = dolje;
  if (!dolje) return;
  if (k === 80 || k === 27) { zicaPauziraj(); return; }
  if (Z.D.tip === 'maze' || Z.D.tip === 'pecina' || Z.D.tip === 'svemir') return;
  if (Z.D.tip === 'dostava') { if (k === 32) dostavaBaci(Z); return; }
  if (Z.D.tip === 'zuma') { if (k === 32 && Z.zu) zumaKlik(Z, Z.zu.cx, Z.zu.cy); return; }
  if (k === 32 || k === 38 || k === 87) zicaSkoci();
  else if (k === 37 || k === 65) zicaStrana(-1);
  else if (k === 39 || k === 68) zicaStrana(1);
  else if (k === 40 || k === 83) zicaSagni();
}
function zicaSkoci() {
  var Z = ZC; if (!Z || Z.kraj || Z.pauza || Z.odbrojavanje > 0) return;
  if (Z.D.tip === 'side') {
    if (Z.naZemlji) { Z.vy = 640; Z.naZemlji = false; Z.skokovi = 1; zicaSkokZvuk(Z.zvuk); }
    else if (Z.D.dupli && Z.skokovi < 2) { Z.vy = 580; Z.skokovi = 2; zicaSkokZvuk(Z.zvuk, true); for (var i = 0; i < 6; i++) zicaIskra(Z, '#ffffff'); }
  } else if (Z.D.tip === 'kocke') { kockeSkoci(Z);
  } else if (Z.D.tip === '3d') {
    if (Z.y <= 0.01) { Z.vy = 7.4; Z.slide = 0; zicaSkokZvuk(Z.zvuk); }
  }
}
function zicaSagni() {
  if (ZC && ZC.D.tip === 'kocke' && ZC.odbrojavanje <= 0) { kockeSagni(ZC); return; }
  var Z = ZC; if (!Z || Z.D.tip !== '3d' || Z.odbrojavanje > 0 || Z.pauza) return;
  Z.slide = 0.75; if (Z.y > 0) Z.vy = -14; zicaSum(Z.zvuk, 1500, 300, 0.3, 0.3);
}
function zicaStrana(d) {
  if (ZC && ZC.D.tip === 'kocke') { kockeStrana(ZC, d); return; }
  var Z0 = ZC; if (Z0 && Z0.D.tip === 'snijeg' && Z0.odbrojavanje <= 0 && !Z0.pauza) { snijegStrana(Z0, d); return; }
  var Z = ZC; if (!Z || Z.D.tip !== '3d' || Z.odbrojavanje > 0 || Z.pauza) return;
  var okr = zicaSljedeciOkret(Z);
  if (okr && okr.z - Z.dist < 13) { Z.okretDir = d; zicaSum(Z.zvuk, 600, 1800, 0.2, 0.3); return; }
  var n = Math.max(-1, Math.min(1, Z.lane + d));
  if (n !== Z.lane) { Z.lane = n; zicaSum(Z.zvuk, 800, 2400, 0.15, 0.2); }
}

/* ================= PETLJA ================= */
function zicaPetlja(ts) {
  var Z = ZC; if (!Z) return;
  if (!ts) ts = new Date().getTime();
  var dt = Z.zadnjiT ? Math.min((ts - Z.zadnjiT) / 1000, 0.05) : 0.016; Z.zadnjiT = ts;
  if (!Z.pauza) zicaKorak(Z, dt);
  if (!ZC || Z.zavrseno) return;
  zicaCrtaj(Z);
  Z.raf.call(window, zicaPetlja);
}
function zicaKorak(Z, dt) {
  Z.t += dt;
  if (Z.uc) return;
  if (Z.natpisT > 0) Z.natpisT -= dt;
  if (Z.prelaz > 0) Z.prelaz -= dt;
  if (Z.tresi > 0) Z.tresi -= dt;
  for (var j = Z.iskre.length - 1; j >= 0; j--) { var s = Z.iskre[j]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; s.z -= dt; if (s.z <= 0) Z.iskre.splice(j, 1); }
  if (Z.kraj) {
    Z.krajT -= dt; zicaKlizanje(Z.zvuk, 0, Z.D, 0);
    if (Z.krajT <= 0 && !Z.zavrseno) { Z.zavrseno = true; var g = Z.gotovo, b = Z.bodovi, pob = Z.pobjeda, dio = Z.dio; later(function () { zicaStop(); g(b, pob, dio); }, 30); }
    return;
  }
  if (Z.odbrojavanje > 0) { Z.odbrojavanje -= dt; zicaKlizanje(Z.zvuk, 0, Z.D, 0); if (Z.D.tip === 'side' || Z.D.tip === '3d' || Z.D.tip === 'snijeg') return; }
  if (Z.nepov > 0) Z.nepov -= dt;
  if (Z.D.tip === 'side') zicaKorakSide(Z, dt);
  else if (Z.D.tip === '3d') zicaKorak3D(Z, dt);
  else if (Z.D.tip === 'zuma') zumaKorak(Z, dt);
  else if (Z.D.tip === 'snijeg') snijegKorak(Z, dt);
  else if (Z.D.tip === 'pecina') pecinaKorak(Z, dt);
  else if (Z.D.tip === 'dostava') dostavaKorak(Z, dt);
  else if (Z.D.tip === 'kocke') kockeKorak(Z, dt);
  else if (Z.D.tip === 'svemir') svemirKorak(Z, dt);
  else zicaKorakLavirint(Z, dt);
}
function zicaUdaren(Z, poruka) {
  if (Z.nepov > 0 || Z.kraj) return false;
  Z.zivoti--; Z.nepov = 1.6; Z.tresi = 0.4; zicaUdaracZvuk(Z.zvuk);
  if (navigator.vibrate) { try { navigator.vibrate(200); } catch (e) { } }
  if (Z.zivoti <= 0) { Z.kraj = true; Z.pobjeda = false; Z.krajT = 2.2; Z.natpis = 'Kraj! Pokušaj ponovo.'; Z.natpisT = 3; zvuk('ne'); }
  else { Z.natpis = (poruka || 'Au!') + ' Života: ' + Z.zivoti; Z.natpisT = 1.5; }
  return true;
}
function zicaSljedeciDio(Z) {
  if (Z.dio + 1 >= DIJELOVI.length) { zicaPobjeda(Z); return; }
  if (Z.uc) return;
  ucenjePocni(Z, Z.dio + 1);
}
function zicaPobjeda(Z) { Z.kraj = true; Z.pobjeda = true; Z.krajT = 3; Z.natpis = 'CILJ! Prešao si sve! Mašallah!'; Z.natpisT = 4; Z.bodovi += 1000 + Z.zivoti * 200; zvuk('kraj'); }
function zicaIskra(Z, boja) {
  var tlo = Z.D.tlo || 300;
  Z.iskre.push({ x: 104 + Math.random() * 14, y: tlo - Z.y, vx: -80 - Math.random() * 160, vy: -60 - Math.random() * 140, z: 0.25 + Math.random() * 0.35, c: boja || (Z.D.metal ? (Math.random() < 0.5 ? '#ffe08a' : '#ff9f3b') : '#bbbbbb') });
}

/* ================= BOČNI DIJELOVI ================= */
function zicaNaRupi(Z, x) { for (var i = 0; i < Z.rupe.length; i++) { var r = Z.rupe[i]; if (x - 4 > r.x && x + 4 < r.x + r.w) return r; } return null; }
function zicaOslonac(Z, maxY) {
  var best = zicaNaRupi(Z, Z.x) ? -9999 : 0;
  for (var i = 0; i < Z.plat.length; i++) { var p = Z.plat[i]; if (Z.x + 12 > p.x && Z.x - 10 < p.x + p.w && p.h <= maxY + 0.5 && p.h > best) best = p.h; }
  return best;
}
function zicaKorakSide(Z, dt) {
  var D = Z.D, nap = Z.x / D.duz;
  var cilj = D.v0 + nap * (D.v1 - D.v0);
  Z.v += (cilj - Z.v) * Math.min(1, dt * 0.8);
  var stariY = Z.y;
  Z.x += Z.v * dt; Z.korak += Z.v * dt;
  if (Z.naZemlji) {
    var o = zicaOslonac(Z, Z.y);
    if (o < Z.y - 1) { Z.naZemlji = false; Z.vy = 0; Z.skokovi = 1; }
    else Z.y = o;
  } else {
    Z.vy -= 1750 * dt; Z.y += Z.vy * dt;
    if (Z.vy <= 0) {
      var o2 = zicaOslonac(Z, stariY);
      if (o2 > -9000 && Z.y <= o2) { Z.y = o2; Z.vy = 0; Z.naZemlji = true; Z.skokovi = 0; zicaSum(Z.zvuk, 300, 150, 0.15, 0.25); for (var q = 0; q < 5; q++) zicaIskra(Z); }
    }
  }
  if (Z.y < -110) {
    var r = zicaNaRupi(Z, Z.x) || { x: Z.x, w: 0 };
    zicaPadZvuk();
    Z.nepov = 0;
    zicaUdaren(Z, 'Pao si!');
    Z.x = r.x + r.w + 40; Z.y = 0; Z.vy = 0; Z.naZemlji = true; Z.skokovi = 0; Z.nepov = 1.8;
    for (var c = Z.prep.length - 1; c >= 0; c--) if (Z.prep[c].x > Z.x - 50 && Z.prep[c].x < Z.x + 300) Z.prep.splice(c, 1);
  }
  zicaKlizanje(Z.zvuk, Z.naZemlji ? 1 : 0, D, Z.v / 600);
  if (Z.naZemlji && D.metal && Math.random() < dt * 30) zicaIskra(Z);
  Z.bodovi += Z.v * dt / 10;
  if (Z.x >= D.duz) { zicaSljedeciDio(Z); return; }
  while (Z.sljedeca < Z.x + Z.VW + 400 && Z.sljedeca < D.duz - 500) zicaGenerisi(Z);
  var px = Z.x;
  for (var i = Z.prep.length - 1; i >= 0; i--) {
    var ob = Z.prep[i];
    if (ob.vx && !ob.mrtav) { ob.x -= ob.vx * dt; if (ob.tip === 'auto' && !ob.truba && ob.x - Z.x < 520 && ob.x - Z.x > 200) { ob.truba = true; if (Math.random() < 0.5) zicaTrubaZvuk(); } }
    if (ob.mrtav) { ob.mrtavT -= dt; if (ob.mrtavT <= 0) { Z.prep.splice(i, 1); continue; } }
    if (ob.x + ob.w < Z.x - 300) { Z.prep.splice(i, 1); continue; }
    if (ob.mrtav) continue;
    var y0 = ob.y0 || 0;
    var preklop = px + 16 > ob.x + 6 && px - 14 < ob.x + ob.w - 6 && Z.y < y0 + ob.h - 6 && Z.y + 66 > y0 + 4;
    if (preklop) {
      if (ob.gazi && Z.vy < 0 && stariY >= y0 + ob.h * 0.45) {
        ob.mrtav = true; ob.mrtavT = 0.6; Z.vy = 460; Z.naZemlji = false; Z.skokovi = 1; Z.bodovi += 50; zicaGaziZvuk();
        Z.natpis = '+50'; Z.natpisT = 0.5;
      } else zicaUdaren(Z);
    }
    if (!ob.prosao && ob.x + ob.w < px - 14) { ob.prosao = true; Z.bodovi += 25; }
  }
  for (var k = Z.kov.length - 1; k >= 0; k--) {
    var n = Z.kov[k];
    if (n.x < Z.x - 300) { Z.kov.splice(k, 1); continue; }
    if (!n.uzet && Math.abs(n.x - (px + 2)) < 24 && n.h > Z.y - 10 && n.h < Z.y + 78) { n.uzet = true; n.t = 0.4; Z.novcici++; Z.bodovi += 10; zicaNovcicZvuk(); }
    if (n.uzet) { n.t -= dt; n.h += 200 * dt; if (n.t <= 0) Z.kov.splice(k, 1); }
  }
  for (var rr = Z.rupe.length - 1; rr >= 0; rr--) if (Z.rupe[rr].x + Z.rupe[rr].w < Z.x - 400) Z.rupe.splice(rr, 1);
  for (var pp = Z.plat.length - 1; pp >= 0; pp--) if (Z.plat[pp].x + Z.plat[pp].w < Z.x - 400) Z.plat.splice(pp, 1);
}

/* ---------- generatori sadržaja ---------- */
function zR() { return ZC.sjeme(); }
function zI(n) { return Math.floor(ZC.sjeme() * n); }
function zicaLuk(Z, x, h, n, razm, tip) { for (var i = 0; i < n; i++) Z.kov.push({ x: x + i * razm, h: h + Math.sin(i / (n - 1 || 1) * Math.PI) * 30, tip: tip || 'zlatnik' }); }
function zicaRed(Z, x, h, n, razm, tip) { for (var i = 0; i < n; i++) Z.kov.push({ x: x + i * razm, h: h, tip: tip || 'zlatnik' }); }
function zicaGenerisi(Z) {
  var D = Z.D, x = Z.sljedeca, nap = Z.x / D.duz, tezina = 1 - nap * 0.3, r = zR(), dal;
  if (Z.dio === 0) {
    var o;
    if (r < 0.4) o = { tip: 'ptica', w: 38, h: 30, b: ['#2b2b2b', '#5a3d1a', '#1f3b5c'][zI(3)] };
    else if (r < 0.75) o = { tip: 'sanduk', w: 42, h: 42 };
    else if (r < 0.9) o = { tip: 'stezaljka', w: 26, h: 56 };
    else o = { tip: 'sanduk2', w: 46, h: 64 };
    o.x = x; Z.prep.push(o);
    if (zR() < 0.4) zicaLuk(Z, x - 10, 90, 3, 26);
    dal = 420 + zI(380);
  } else if (Z.dio === 1) {
    if (r < 0.65) Z.prep.push({ x: x, tip: 'auto', w: 132, h: 50, vx: (90 + zI(120)) * (1 + nap * 0.5), b: ['#c0392b', '#1a4f80', '#c9a227', '#138a6e', '#6b3fa0', '#e8e8e8', '#222'][zI(7)] });
    else if (r < 0.85) { Z.prep.push({ x: x, tip: 'cunj', w: 30, h: 42 }); zicaLuk(Z, x - 20, 95, 3, 30); }
    else Z.prep.push({ x: x, tip: 'auto', w: 150, h: 62, vx: 60 + zI(60), b: '#d9871e', kombi: true });
    dal = 520 + zI(480);
    if (Z.prep[Z.prep.length - 1].vx) dal += Z.prep[Z.prep.length - 1].vx * 1.2;
  } else if (Z.dio === 2) {
    if (r < 0.24) { var w = 90 + zI(60) + nap * 30; Z.rupe.push({ x: x, w: w }); zicaLuk(Z, x + 10, 100, 3, (w - 20) / 2); dal = w + 320 + zI(200); }
    else if (r < 0.48) { var n = 3 + zI(3); Z.plat.push({ x: x, w: n * 40, h: 95, tip: 'cigla' }); zicaRed(Z, x + 20, 125, n, 40); if (zR() < 0.55) Z.prep.push({ x: x + 60, tip: 'buba', w: 34, h: 26, vx: 45, gazi: true }); dal = n * 40 + 330; }
    else if (r < 0.68) { Z.prep.push({ x: x, tip: 'buba', w: 34, h: 26, vx: 45 + zI(30) + nap * 40, gazi: true }); dal = 320 + zI(200); }
    else if (r < 0.85) { Z.plat.push({ x: x, w: 60, h: 75, tip: 'cigla' }); Z.plat.push({ x: x + 140, w: 80, h: 135, tip: 'zvijezda' }); zicaRed(Z, x + 155, 165, 2, 30); if (zR() < 0.6) Z.rupe.push({ x: x + 70, w: 120 }); dal = 420; }
    else { Z.prep.push({ x: x, tip: 'stub', w: 40, h: 46 }); Z.plat.push({ x: x + 110, w: 40, h: 110, tip: 'zvijezda' }); zicaRed(Z, x + 120, 140, 1, 30); dal = 380; }
  } else if (Z.dio === 3) {
    if (r < 0.2) { var w2 = 120 + zI(90) + nap * 60; Z.rupe.push({ x: x, w: w2, voda: true }); zicaLuk(Z, x + 10, 120, 4, (w2 - 20) / 3, 'mlijeko'); dal = w2 + 360 + zI(220); }
    else if (r < 0.38) { Z.prep.push({ x: x, tip: 'guska', w: 40, h: 40, vx: 70 + zI(50) + nap * 60, gazi: true }); dal = 340 + zI(220); }
    else if (r < 0.55) { Z.prep.push({ x: x, tip: 'ograda', w: 56, h: 42 }); zicaLuk(Z, x - 10, 100, 3, 30, 'jabuka'); dal = 360 + zI(220); }
    else if (r < 0.7) { Z.prep.push({ x: x, tip: 'bala', w: 52, h: 48 }); Z.kov.push({ x: x + 26, h: 90, tip: 'mlijeko' }); dal = 360 + zI(200); }
    else if (r < 0.88) { Z.plat.push({ x: x, w: 150, h: 85, tip: 'plast' }); zicaRed(Z, x + 25, 115, 4, 32, 'jabuka'); if (zR() < 0.5) Z.prep.push({ x: x + 60, tip: 'guska', w: 40, h: 40, vx: 60, gazi: true }); dal = 470; }
    else { Z.prep.push({ x: x, tip: 'kola', w: 92, h: 58 }); dal = 420 + zI(200); }
  } else if (Z.dio === 6) {
    if (r < 0.3) { var w3 = 110 + zI(100) + nap * 70; Z.rupe.push({ x: x, w: w3, krov: true }); zicaLuk(Z, x + 10, 130, 4, (w3 - 20) / 3, 'zvijezda'); dal = w3 + 340 + zI(200); }
    else if (r < 0.48) { Z.prep.push({ x: x, tip: 'dimnjak', w: 34, h: 54 }); dal = 330 + zI(220); }
    else if (r < 0.66) { Z.prep.push({ x: x + 200, tip: 'golub', w: 40, h: 26, y0: 50 + zI(50), vx: 110 + nap * 80, gazi: true }); dal = 380 + zI(200); }
    else if (r < 0.82) { Z.plat.push({ x: x, w: 90, h: 95, tip: 'rezervoar' }); zicaRed(Z, x + 15, 125, 3, 30, 'zvijezda'); dal = 360; }
    else { Z.prep.push({ x: x, tip: 'antena', w: 16, h: 74 }); dal = 320 + zI(200); }
  } else dal = 500;
  Z.sljedeca += dal * tezina;
}

/* ================= 3D DIJELOVI (hram, pruga) ================= */
var LANE = 1.3;
function zicaSljedeciOkret(Z) { for (var i = 0; i < Z.obj.length; i++) { var o = Z.obj[i]; if (o.tip === 'skret' && !o.gotov) return o; } return null; }
function zicaGenerisi3D(Z) {
  var z = Z.sljedeca, nap = Z.dist / Z.D.duz, r = zR(), dal;
  if (Z.D.tema === 'hram') {
    if (r < 0.18) { Z.obj.push({ z: z, tip: 'rupa', lane: -2, len: 2.6 }); dal = 14; }
    else if (r < 0.34) { Z.obj.push({ z: z, tip: 'grana', lane: -2, len: 0.6 }); dal = 13; }
    else if (r < 0.54) { var l = zI(3) - 1; Z.obj.push({ z: z, tip: 'vatra', lane: l, len: 1 }); if (zR() < 0.5 + nap * 0.4) Z.obj.push({ z: z, tip: 'vatra', lane: l === 1 ? -1 : l + 1, len: 1 }); zicaKov3D(Z, z + 3, l === 0 ? 1 : 0, 4); dal = 12; }
    else if (r < 0.72) { var sl = zI(3) - 1; for (var k = -1; k <= 1; k++) if (k !== sl) Z.obj.push({ z: z, tip: 'kamen', lane: k, len: 1.2 }); zicaKov3D(Z, z - 4, sl, 5); dal = 13; }
    else if (r < 0.86 && z > 60) { Z.obj.push({ z: z, tip: 'skret', lane: -2, len: 0.2, dir: zR() < 0.5 ? -1 : 1 }); dal = 20; }
    else { zicaKov3D(Z, z, zI(3) - 1, 6); dal = 11; }
  } else {
    var slob = zI(3) - 1, duz = 0;
    for (var k2 = -1; k2 <= 1; k2++) {
      if (k2 === slob) continue;
      var q = zR();
      if (q < 0.5 + nap * 0.2) { var lv = 9 + zI(10); Z.obj.push({ z: z, tip: 'voz', lane: k2, len: lv, vz: nap > 0.45 && zR() < 0.4 ? 6 : 0, b: ['#c0392b', '#1a4f80', '#138a6e', '#c9a227'][zI(4)] }); duz = Math.max(duz, lv); }
      else if (q < 0.78) { Z.obj.push({ z: z, tip: 'rampa', lane: k2, len: 0.5 }); duz = Math.max(duz, 1); }
      else { Z.obj.push({ z: z, tip: 'visoka', lane: k2, len: 0.5 }); duz = Math.max(duz, 1); }
    }
    zicaKov3D(Z, z, slob, 5);
    dal = duz + 9 + zI(6) - nap * 3;
  }
  Z.sljedeca += dal * (1 - nap * 0.15);
}
function zicaKov3D(Z, z, lane, n) { for (var i = 0; i < n; i++) Z.kov.push({ z: z + i * 1.6, lane: lane }); }
function zicaKorak3D(Z, dt) {
  var D = Z.D, nap = Z.dist / D.duz;
  var cilj = D.v0 + nap * (D.v1 - D.v0);
  Z.v += (cilj - Z.v) * Math.min(1, dt);
  Z.dist += Z.v * dt; Z.korak += Z.v * dt * 30;
  Z.laneX += (Z.lane - Z.laneX) * Math.min(1, dt * 12);
  if (Z.y > 0 || Z.vy > 0) { Z.vy -= 20 * dt; Z.y += Z.vy * dt; if (Z.y <= 0) { Z.y = 0; Z.vy = 0; zicaSum(Z.zvuk, 300, 150, 0.15, 0.2); } }
  if (Z.slide > 0) Z.slide -= dt;
  if (Z.okretAnim > 0) Z.okretAnim -= dt;
  zicaKlizanje(Z.zvuk, Z.y <= 0 ? 1 : 0, D, Z.v / 25);
  Z.bodovi += Z.v * dt * 1.5;
  if (Z.dist >= D.duz) { zicaSljedeciDio(Z); return; }
  while (Z.sljedeca < Z.dist + 90 && Z.sljedeca < D.duz - 15) zicaGenerisi3D(Z);
  var p = Z.dist + 0.8, mojaTraka = Math.round(Z.laneX);
  for (var i = Z.obj.length - 1; i >= 0; i--) {
    var o = Z.obj[i];
    if (o.vz) { o.z -= o.vz * dt; if (!o.zvuk && o.z - Z.dist < 40) { o.zvuk = true; zicaVozZvuk(); } }
    if (o.z + o.len < Z.dist - 3) { Z.obj.splice(i, 1); continue; }
    if (o.gotov) continue;
    if (o.tip === 'skret') {
      if (o.z - Z.dist < 14 && !o.najava) { o.najava = true; Z.natpis = o.dir < 0 ? '← SKRENI LIJEVO' : 'SKRENI DESNO →'; Z.natpisT = 1.4; }
      if (p >= o.z) {
        o.gotov = true;
        if (Z.okretDir === o.dir) { Z.okretAnim = 0.5; Z.okretSmjer = o.dir; Z.bodovi += 40; zicaSum(Z.zvuk, 400, 2000, 0.4, 0.3); }
        else zicaUdaren(Z, 'Nisi skrenuo!');
        Z.okretDir = 0;
      }
      continue;
    }
    if (o.z <= p && o.z + o.len >= p - 0.5) {
      var traka = o.lane === -2 || o.lane === mojaTraka;
      if (!traka) continue;
      var udar = false;
      if (o.tip === 'rupa') udar = Z.y < 0.2;
      else if (o.tip === 'grana' || o.tip === 'visoka') udar = Z.slide <= 0;
      else if (o.tip === 'vatra' || o.tip === 'rampa') udar = Z.y < 0.55;
      else udar = true;
      if (udar) { o.gotov = true; if (zicaUdaren(Z, o.tip === 'rupa' ? 'Upao si u rupu!' : (o.tip === 'voz' ? 'Voz!' : 'Au!')) && o.tip === 'rupa') zicaPadZvuk(); }
    } else if (o.z + o.len < p - 0.5) { o.gotov = true; Z.bodovi += 20; }
  }
  for (var k = Z.kov.length - 1; k >= 0; k--) {
    var n = Z.kov[k];
    if (n.z < Z.dist - 2) { Z.kov.splice(k, 1); continue; }
    if (Math.abs(n.z - p) < 0.7 && n.lane === mojaTraka && Z.y < 1.3) { Z.novcici++; Z.bodovi += 10; zicaNovcicZvuk(); Z.kov.splice(k, 1); }
  }
}

/* ================= LAVIRINT S KUGLICOM ================= */
function zicaLavirintNovi(Z, nivo) {
  var pol = Z.W > Z.H, C, R;
  if (nivo === 1) { C = pol ? 12 : 7; R = pol ? 7 : 11; } else { C = pol ? 16 : 9; R = pol ? 9 : 14; }
  var c = [], i, j;
  for (i = 0; i < C * R; i++) c.push({ n: 1, e: 1, s: 1, w: 1, v: 0, rupa: false });
  var st = [0]; c[0].v = 1;
  while (st.length) {
    var cur = st[st.length - 1], cx = cur % C, cy = Math.floor(cur / C), nb = [];
    if (cy > 0 && !c[cur - C].v) nb.push(['n', cur - C, 's']);
    if (cx < C - 1 && !c[cur + 1].v) nb.push(['e', cur + 1, 'w']);
    if (cy < R - 1 && !c[cur + C].v) nb.push(['s', cur + C, 'n']);
    if (cx > 0 && !c[cur - 1].v) nb.push(['w', cur - 1, 'e']);
    if (!nb.length) { st.pop(); continue; }
    var b = nb[zI(nb.length)]; c[cur][b[0]] = 0; c[b[1]][b[2]] = 0; c[b[1]].v = 1; st.push(b[1]);
  }
  for (i = 0; i < Math.floor(C * R / 10); i++) { var k = zI(C * R), kx = k % C; if (kx < C - 1) { c[k].e = 0; c[k + 1].w = 0; } }
  var pret = {}, q = [0], cilj = C * R - 1; pret[0] = -1;
  while (q.length) { var u = q.shift(); if (u === cilj) break; var ux = u % C; var sus = []; if (!c[u].n) sus.push(u - C); if (!c[u].s) sus.push(u + C); if (!c[u].e && ux < C - 1) sus.push(u + 1); if (!c[u].w && ux > 0) sus.push(u - 1); for (j = 0; j < sus.length; j++) if (pret[sus[j]] === undefined) { pret[sus[j]] = u; q.push(sus[j]); } }
  var naPutu = {}; for (var t = cilj; t !== -1 && t !== undefined; t = pret[t]) naPutu[t] = 1;
  var udio = nivo === 1 ? 0.22 : 0.32;
  for (i = 1; i < C * R - 1; i++) if (!naPutu[i] && zR() < udio) c[i].rupa = true;
  Z.lav = { C: C, R: R, c: c, nivo: nivo, x: 0, y: 0, vx: 0, vy: 0, pad: 0, bt: 0 };
  zicaLavirintMjere(Z);
  Z.lav.x = Z.lav.cel / 2; Z.lav.y = Z.lav.cel / 2;
  Z.tiltBaza = null;
}
function zicaLavirintMjere(Z) {
  var L = Z.lav; if (!L) return;
  var gornji = 96, dostW = Z.W - 24, dostH = Z.H - gornji - 22;
  var cel = Math.floor(Math.min(dostW / L.C, dostH / L.R));
  var stara = L.cel || cel;
  L.cel = cel; L.ox = Math.floor((Z.W - cel * L.C) / 2); L.oy = gornji + Math.floor((dostH - cel * L.R) / 2);
  L.x = L.x * cel / stara; L.y = L.y * cel / stara; L.r = cel * 0.27;
}
function zicaKorakLavirint(Z, dt) {
  var L = Z.lav; if (!L) return;
  var ax = 0, ay = 0;
  if (Z.tilt && Z.t - Z.tiltT < 1) {
    var or = window.orientation || 0, b = Z.tilt.b, g = Z.tilt.g, tx, ty;
    if (or === 90) { tx = b; ty = -g; } else if (or === -90) { tx = -b; ty = g; } else if (or === 180) { tx = -g; ty = -b; } else { tx = g; ty = b; }
    if (Z.tiltBaza === null) Z.tiltBaza = ty;
    ax = Math.max(-1, Math.min(1, tx / 25)); ay = Math.max(-1, Math.min(1, (ty - Z.tiltBaza) / 25));
  }
  if (Z.joy) { var dx = Z.joy.x - Z.joy.x0, dy = Z.joy.y - Z.joy.y0; ax = Math.max(-1, Math.min(1, dx / 70)); ay = Math.max(-1, Math.min(1, dy / 70)); }
  var T = Z.tipke; if (T[37] || T[65]) ax = -1; if (T[39] || T[68]) ax = 1; if (T[38] || T[87]) ay = -1; if (T[40] || T[83]) ay = 1;
  if (Z.odbrojavanje > 0) { ax = 0; ay = 0; }
  var cel = L.cel, acc = cel * 22;
  if (L.pad > 0) {
    L.pad -= dt;
    if (L.pad <= 0) { L.x = cel / 2; L.y = cel / 2; L.vx = 0; L.vy = 0; Z.nepov = 1; }
    zicaKlizanje(Z.zvuk, 0, Z.D, 0);
    return;
  }
  L.vx += ax * acc * dt; L.vy += ay * acc * dt;
  var tr = Math.pow(0.35, dt); L.vx *= tr; L.vy *= tr;
  var mx = cel * 9, sp = Math.sqrt(L.vx * L.vx + L.vy * L.vy); if (sp > mx) { L.vx *= mx / sp; L.vy *= mx / sp; }
  var koraci = 5, h = dt / koraci, r = L.r;
  for (var s = 0; s < koraci; s++) {
    L.x += L.vx * h; L.y += L.vy * h;
    var cx = Math.max(0, Math.min(L.C - 1, Math.floor(L.x / cel))), cy = Math.max(0, Math.min(L.R - 1, Math.floor(L.y / cel))), c = L.c[cy * L.C + cx];
    var lx = cx * cel, ly = cy * cel, deb = cel * 0.07;
    if (c.e && L.x + r > lx + cel - deb) { L.x = lx + cel - deb - r; zicaOdbij(L, 'x'); }
    if (c.w && L.x - r < lx + deb) { L.x = lx + deb + r; zicaOdbij(L, 'x'); }
    if (c.s && L.y + r > ly + cel - deb) { L.y = ly + cel - deb - r; zicaOdbij(L, 'y'); }
    if (c.n && L.y - r < ly + deb) { L.y = ly + deb + r; zicaOdbij(L, 'y'); }
    var ug = [[lx, ly], [lx + cel, ly], [lx, ly + cel], [lx + cel, ly + cel]];
    for (var u = 0; u < 4; u++) { var ddx = L.x - ug[u][0], ddy = L.y - ug[u][1], d = Math.sqrt(ddx * ddx + ddy * ddy), min = r + deb; if (d < min && d > 0.01) { L.x = ug[u][0] + ddx / d * min; L.y = ug[u][1] + ddy / d * min; var dot = (L.vx * ddx + L.vy * ddy) / d; if (dot < 0) { L.vx -= 1.4 * dot * ddx / d; L.vy -= 1.4 * dot * ddy / d; } } }
    L.x = Math.max(r, Math.min(L.C * cel - r, L.x)); L.y = Math.max(r, Math.min(L.R * cel - r, L.y));
  }
  if (L.bt > 0) L.bt -= dt;
  sp = Math.sqrt(L.vx * L.vx + L.vy * L.vy);
  zicaKlizanje(Z.zvuk, Math.min(1, sp / (cel * 4)), Z.D, sp / (cel * 9));
  Z.bodovi += sp * dt / cel * 0.5;
  var ccx = Math.floor(L.x / cel), ccy = Math.floor(L.y / cel), cc = L.c[ccy * L.C + ccx];
  if (cc && cc.rupa && Z.nepov <= 0) {
    var hx = ccx * cel + cel / 2, hy = ccy * cel + cel / 2;
    if (Math.abs(L.x - hx) < cel * 0.22 && Math.abs(L.y - hy) < cel * 0.22) { L.pad = 0.7; L.px = hx; L.py = hy; zicaPadZvuk(); zicaUdaren(Z, 'Kuglica je upala!'); Z.nepov = 0.7; }
  }
  if (ccx === L.C - 1 && ccy === L.R - 1) {
    var gx = ccx * cel + cel / 2, gy = ccy * cel + cel / 2;
    if (Math.abs(L.x - gx) < cel * 0.3 && Math.abs(L.y - gy) < cel * 0.3) {
      Z.bodovi += 400;
      if (L.nivo === 1) { zvuk('kraj'); zicaLavirintNovi(Z, 2); Z.natpis = 'Lavirint 2 – teži!'; Z.natpisT = 2.5; Z.odbrojavanje = 1.5; }
      else { Z.bodovi += 200; zicaSljedeciDio(Z); }
    }
  }
}
function zicaOdbij(L, os) {
  var v = os === 'x' ? L.vx : L.vy;
  if (Math.abs(v) > L.cel * 2.5 && L.bt <= 0) { L.bt = 0.08; ton(180 + Math.random() * 60, 0, 0.06, 'square', Math.min(0.15, Math.abs(v) / (L.cel * 60))); }
  if (os === 'x') L.vx = -L.vx * 0.35; else L.vy = -L.vy * 0.35;
}

/* ================= CRTANJE ================= */
function zicaCrtaj(Z) {
  var c = Z.ctx, r = Z.r;
  c.setTransform(r, 0, 0, r, 0, 0);
  if (Z.D.tip === 'maze') zicaCrtajLavirint(Z, c);
  else if (Z.D.tip === 'zuma') zumaCrtaj(Z, c);
  else if (Z.D.tip === 'snijeg') snijegCrtaj(Z, c);
  else if (Z.D.tip === 'pecina') pecinaCrtaj(Z, c);
  else if (Z.D.tip === 'dostava') dostavaCrtaj(Z, c);
  else if (Z.D.tip === 'kocke') kockeCrtaj(Z, c);
  else if (Z.D.tip === 'svemir') svemirCrtaj(Z, c);
  else if (Z.D.tip === '3d') zicaCrtaj3D(Z, c);
  else zicaCrtajSide(Z, c);
  c.setTransform(r, 0, 0, r, 0, 0);
  if (Z.prelaz > 0) { c.fillStyle = 'rgba(0,0,0,' + Math.min(1, Z.prelaz) + ')'; c.fillRect(0, 0, Z.W, Z.H); }
  zicaHud(Z, c);
}
var NEBA = [
  ['#1d5fa3', '#7fb6e0', '#f3d29a'], ['#1b1440', '#5a2d6b', '#e0794a'], ['#4aa3ff', '#8fd0ff', '#d6f0ff'], ['#ffb46b', '#ffd9a0', '#fff0cf'],
  null, null, ['#050d24', '#142a5c', '#2b3f73']
];
function zicaCrtajSide(Z, c) {
  var s = Z.s, r = Z.r, tx = 0, ty = 0, D = Z.D;
  if (Z.tresi > 0) { tx = (Math.random() - 0.5) * 12; ty = (Math.random() - 0.5) * 12; }
  var n = NEBA[Z.dio], g = c.createLinearGradient(0, 0, 0, Z.H);
  g.addColorStop(0, n[0]); g.addColorStop(0.55, n[1]); g.addColorStop(1, n[2]);
  c.fillStyle = g; c.fillRect(0, 0, Z.W, Z.H);
  c.setTransform(r * s, 0, 0, r * s, r * tx, r * (Z.oy + ty));
  var tlo = D.tlo;
  if (Z.dio === 0) zicaSvijet1(Z, c); else if (Z.dio === 1) zicaSvijet2(Z, c); else if (Z.dio === 2) zicaSvijet3(Z, c); else if (Z.dio === 3) zicaSvijet4(Z, c); else zicaSvijet7(Z, c);
  for (var p = 0; p < Z.plat.length; p++) { var pl = Z.plat[p], sx = 110 + (pl.x - Z.x); if (sx < Z.VW + 50 && sx + pl.w > -50) zicaPlatforma(c, pl, sx, tlo); }
  for (var k = 0; k < Z.kov.length; k++) { var nv = Z.kov[k], nx = 110 + (nv.x - Z.x); if (nx > -30 && nx < Z.VW + 30) zicaNovcic(c, nx, tlo - nv.h, nv.tip, Z.t, nv.uzet ? nv.t / 0.4 : 1); }
  for (var i = 0; i < Z.prep.length; i++) { var o = Z.prep[i], ox = 110 + (o.x - Z.x); if (ox > Z.VW + 200 || ox < -200) continue; zicaPrepreka(c, o, ox, tlo - (o.y0 || 0), Z); }
  for (var j = 0; j < Z.iskre.length; j++) { var q = Z.iskre[j]; c.globalAlpha = Math.max(0, q.z * 2.5); c.fillStyle = q.c; c.fillRect(q.x, q.y - 2, 3, 3); }
  c.globalAlpha = 1;
  if (!(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) zicaCovjek(c, 110, tlo - Z.y, Z);
}
function zicaTlo(Z, c, tlo, boja, vrh, dno, dekor) {
  var VW = Z.VW, i;
  var rupe = Z.rupe.slice().sort(function (a, b) { return a.x - b.x; });
  var seg = [], x0 = Z.x - 200;
  for (i = 0; i < rupe.length; i++) { if (rupe[i].x + rupe[i].w < x0) continue; seg.push([x0, rupe[i].x]); x0 = rupe[i].x + rupe[i].w; }
  seg.push([x0, Z.x + VW + 200]);
  for (i = 0; i < seg.length; i++) {
    var a = 110 + (seg[i][0] - Z.x), b = 110 + (seg[i][1] - Z.x);
    if (b < -60 || a > VW + 60) continue;
    c.fillStyle = boja; c.fillRect(a, tlo, b - a, 3000);
    c.fillStyle = vrh; c.fillRect(a, tlo, b - a, 8);
    if (dekor) dekor(a, b);
  }
  for (i = 0; i < rupe.length; i++) {
    var ra = 110 + (rupe[i].x - Z.x);
    if (ra > VW + 60 || ra + rupe[i].w < -60) continue;
    if (rupe[i].voda) { c.fillStyle = '#2d8fd1'; c.fillRect(ra, tlo + 26, rupe[i].w, 3000); c.fillStyle = 'rgba(255,255,255,.5)'; for (var w = 0; w < rupe[i].w - 10; w += 22) c.fillRect(ra + w + (Z.t * 20) % 12, tlo + 30, 10, 2); }
    else { var dg = c.createLinearGradient(0, tlo, 0, tlo + 90); dg.addColorStop(0, dno); dg.addColorStop(1, '#000'); c.fillStyle = dg; c.fillRect(ra, tlo, rupe[i].w, 3000); }
  }
}
function zicaSvijet3(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x;
  for (i = 0; i < p.obl.length; i++) { var o = p.obl[i], ox = ((o.x - Z.x * 0.1) % 3120 + 3120) % 3120 - 200; zicaOblak(c, ox, o.y, o.s); }
  var off = Z.x * 0.3;
  for (i = 0; i < 30; i++) { x = ((i * 170 - off) % 5100 + 5100) % 5100 - 150; if (x > VW + 150) continue; var hh = 40 + p.br[i] * 0.9; c.fillStyle = i % 2 ? '#3fa34d' : '#5cbf5f'; c.beginPath(); c.arc(x, 340, hh, Math.PI, 0); c.fill(); }
  off = Z.x * 0.7;
  for (i = 0; i < 30; i++) { x = ((i * 260 - off) % 7800 + 7800) % 7800 - 100; if (x > VW + 100) continue; c.fillStyle = '#2f8f3e'; c.beginPath(); c.arc(x, 336, 16, Math.PI, 0); c.arc(x + 18, 336, 20, Math.PI, 0); c.arc(x + 38, 336, 14, Math.PI, 0); c.fill(); }
  var tlo = Z.D.tlo;
  zicaTlo(Z, c, tlo, '#b5651d', '#3fa34d', '#5a2d0c', function (a, b) {
    c.fillStyle = 'rgba(0,0,0,.18)';
    var st = 110 + (Math.floor((Z.x - 200) / 30) * 30 - Z.x);
    for (var xx = st; xx < b; xx += 30) if (xx > a) c.fillRect(xx, tlo + 8, 2, 70);
    for (var yy = tlo + 24; yy < tlo + 80; yy += 16) c.fillRect(a, yy, b - a, 2);
  });
  zicaKapija(c, 110 + (Z.D.duz - Z.x), tlo, DIJELOVI[Z.dio + 1].naziv);
}
function zicaSvijet4(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x;
  c.fillStyle = '#fff1b8'; c.beginPath(); c.arc(VW * 0.2, 80, 34, 0, 7); c.fill();
  for (i = 0; i < p.obl.length; i++) { var o = p.obl[i], ox = ((o.x - Z.x * 0.08) % 3120 + 3120) % 3120 - 200; zicaOblak(c, ox, o.y, o.s * 0.8); }
  c.fillStyle = '#9fc35a'; c.fillRect(-50, 250, VW + 100, 100);
  for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#c9b24a' : '#86b04a'; c.fillRect(-50, 262 + i * 12, VW + 100, 6); }
  var off = Z.x * 0.2;
  for (i = 0; i < 6; i++) {
    x = ((i * 900 - off) % 5400 + 5400) % 5400 - 200; if (x > VW + 200) continue;
    if (i % 2 === 0) { c.fillStyle = '#a3302b'; c.fillRect(x, 200, 110, 60); c.beginPath(); c.moveTo(x - 8, 202); c.lineTo(x + 55, 160); c.lineTo(x + 118, 202); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + 40, 220, 30, 40); c.strokeStyle = '#a3302b'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 40, 220); c.lineTo(x + 70, 260); c.moveTo(x + 70, 220); c.lineTo(x + 40, 260); c.stroke(); }
    else { c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(x + 10, 260); c.lineTo(x + 18, 180); c.lineTo(x + 30, 180); c.lineTo(x + 38, 260); c.fill(); c.save(); c.translate(x + 24, 180); c.rotate(Z.t * 1.5); c.fillStyle = '#8a6a3a'; for (var kr = 0; kr < 4; kr++) { c.rotate(Math.PI / 2); c.fillRect(-3, 0, 6, 40); } c.restore(); }
  }
  off = Z.x * 0.6;
  c.fillStyle = '#c49a5a'; for (x = -((off % 40) + 40) % 40; x < VW + 40; x += 40) c.fillRect(x, 300, 6, 34);
  c.fillRect(-50, 306, VW + 100, 5); c.fillRect(-50, 320, VW + 100, 5);
  var tlo = Z.D.tlo;
  zicaTlo(Z, c, tlo, '#7a5230', '#4caf50', '#3d2a17', function (a, b) { c.fillStyle = 'rgba(255,255,255,.08)'; for (var xx = a; xx < b; xx += 37) c.fillRect(xx, tlo + 20 + (Math.abs(xx | 0) % 3) * 10, 6, 3); });
  zicaKapija(c, 110 + (Z.D.duz - Z.x), tlo, DIJELOVI[Z.dio + 1].naziv);
}
function zicaSvijet7(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x, k;
  c.fillStyle = 'rgba(255,255,255,.8)'; for (i = 0; i < 50; i++) c.fillRect((i * 97 + 13) % VW, (i * 53) % 200, (i % 4 ? 1.5 : 2.5), (i % 4 ? 1.5 : 2.5));
  var mg = c.createRadialGradient(VW * 0.75, 90, 10, VW * 0.75, 90, 110); mg.addColorStop(0, 'rgba(255,250,220,.5)'); mg.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = mg; c.fillRect(VW * 0.75 - 110, -20, 220, 220);
  c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(VW * 0.75, 90, 42, 0, 7); c.fill();
  var off = Z.x * 0.15;
  for (i = 0; i < p.zgr1.length; i++) { var z = p.zgr1[i]; x = ((z.x - off) % 2400 + 2400) % 2400 - 100; if (x > VW + 60) continue; c.fillStyle = '#101a3a'; c.fillRect(x, 300 - z.h, z.w, z.h + 100); c.fillStyle = 'rgba(255,214,120,.45)'; for (k = 0; k < z.pr.length; k++) if (z.pr[k]) { var wx = x + 6 + (k % 4) * (z.w - 12) / 4, wy = 310 - z.h + Math.floor(k / 4) * 13; if (wy < 300) c.fillRect(wx, wy, 5, 6); } }
  var tlo = Z.D.tlo;
  zicaTlo(Z, c, tlo, '#3a2f4a', '#6b5a7a', '#05060f', function (a, b) {
    c.fillStyle = '#2a2236'; c.fillRect(a, tlo + 8, b - a, 3000);
    c.fillStyle = 'rgba(255,214,120,.6)';
    var st = 110 + (Math.floor((Z.x - 200) / 46) * 46 - Z.x);
    for (var xx = st; xx < b - 20; xx += 46) { if (xx < a + 10) continue; for (var yy = tlo + 30; yy < tlo + 150; yy += 34) if ((Math.abs(Math.floor((xx - 110 + Z.x) / 46)) + yy) % 3) c.fillRect(xx, yy, 14, 16); }
    c.fillStyle = '#8a7a9a'; c.fillRect(a, tlo, b - a, 4);
  });
  zicaKapija(c, 110 + (Z.D.duz - Z.x), tlo, DIJELOVI[Z.dio + 1].naziv);
}
function zicaKapija(c, x, tlo, naziv) {
  if (x > 3000 || x < -300) return;
  c.fillStyle = '#c9a227'; c.fillRect(x - 6, tlo - 120, 10, 120); c.fillRect(x + 186, tlo - 120, 10, 120);
  c.fillStyle = '#0f5e4e'; zicaZaobljeno(c, x - 14, tlo - 150, 220, 40, 10); c.fill();
  c.fillStyle = '#ffd65a'; c.font = 'bold 15px sans-serif'; var t = '→ ' + naziv; c.fillText(t, x + 96 - c.measureText(t).width / 2, tlo - 124);
}
function zicaPlatforma(c, p, x, tlo) {
  var y = tlo - p.h, w = p.w, i;
  if (p.tip === 'cigla') {
    c.fillStyle = '#c0622b'; c.fillRect(x, y, w, 30);
    c.fillStyle = '#8a3f14'; c.fillRect(x, y + 14, w, 2); c.fillRect(x, y + 28, w, 2);
    for (i = 0; i < w; i += 20) { c.fillRect(x + i, y, 2, 14); c.fillRect(x + i + 10, y + 14, 2, 14); }
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y, w, 3);
  } else if (p.tip === 'zvijezda') {
    c.fillStyle = '#e8a817'; c.fillRect(x, y, w, 34); c.strokeStyle = '#8a5a0a'; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, w - 3, 31);
    zicaZvijezda(c, x + w / 2, y + 17, 10, '#fff6c4');
  } else if (p.tip === 'plast') {
    c.fillStyle = '#e0b84a'; c.beginPath(); c.moveTo(x, tlo); c.quadraticCurveTo(x + 5, y - 6, x + w / 2, y - 8); c.quadraticCurveTo(x + w - 5, y - 6, x + w, tlo); c.fill();
    c.strokeStyle = '#b8902a'; c.lineWidth = 2; for (i = 10; i < w; i += 14) { c.beginPath(); c.moveTo(x + i, y + 6); c.lineTo(x + i - 6, tlo - 4); c.stroke(); }
  } else if (p.tip === 'rezervoar') {
    c.fillStyle = '#5a4630'; c.fillRect(x + 10, y + 30, 6, p.h - 30); c.fillRect(x + w - 16, y + 30, 6, p.h - 30);
    c.fillStyle = '#8a6a3a'; c.fillRect(x, y, w, 34); c.fillStyle = '#6b4a22'; for (i = 8; i < w; i += 12) c.fillRect(x + i, y, 2, 34);
    c.fillStyle = '#4a3418'; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + w / 2, y - 18); c.lineTo(x + w + 4, y); c.fill();
  }
}
function zicaZvijezda(c, x, y, r, boja) {
  c.fillStyle = boja; c.beginPath();
  for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
function zicaNovcic(c, x, y, tip, t, a) {
  c.globalAlpha = Math.max(0, Math.min(1, a));
  if (tip === 'mlijeko') {
    c.fillStyle = '#fff'; zicaZaobljeno(c, x - 7, y - 10, 14, 22, 4); c.fill(); c.fillRect(x - 4, y - 16, 8, 7); c.fillStyle = '#2d8fd1'; c.fillRect(x - 7, y - 2, 14, 6); c.fillStyle = '#c0392b'; c.fillRect(x - 4, y - 18, 8, 3);
  } else if (tip === 'jabuka') {
    c.fillStyle = '#d63031'; c.beginPath(); c.arc(x - 3, y, 8, 0, 7); c.arc(x + 3, y, 8, 0, 7); c.fill(); c.fillStyle = '#5a3d1a'; c.fillRect(x - 1, y - 12, 2, 5); c.fillStyle = '#2ecc71'; c.beginPath(); c.arc(x + 5, y - 10, 3, 0, 7); c.fill();
  } else if (tip === 'zvijezda') {
    zicaZvijezda(c, x, y, 11, '#ffd65a'); zicaZvijezda(c, x, y, 5, '#fff6c4');
  } else {
    var sw = Math.abs(Math.cos(t * 4 + x * 0.05));
    c.fillStyle = '#c9a227'; c.beginPath(); if (c.ellipse) c.ellipse(x, y, 9 * sw + 1.5, 10, 0, 0, 7); else c.arc(x, y, 9, 0, 7); c.fill();
    c.fillStyle = '#ffe08a'; c.beginPath(); if (c.ellipse) c.ellipse(x, y, 6 * sw + 0.5, 7, 0, 0, 7); else c.arc(x, y, 6, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
function zicaSvijet1(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x, L1 = Z.D.duz;
  var sg = c.createRadialGradient(VW * 0.78, 70, 5, VW * 0.78, 70, 90); sg.addColorStop(0, 'rgba(255,248,200,1)'); sg.addColorStop(0.3, 'rgba(255,230,150,.8)'); sg.addColorStop(1, 'rgba(255,230,150,0)');
  c.fillStyle = sg; c.fillRect(VW * 0.78 - 90, -20, 180, 180);
  c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(VW * 0.78, 70, 26, 0, 7); c.fill();
  for (i = 0; i < p.obl.length; i++) { var o = p.obl[i], ox = ((o.x - Z.x * 0.08) % 3120 + 3120) % 3120 - 200; zicaOblak(c, ox, o.y, o.s); }
  zicaPlanine(c, Z.x * 0.12, p.pl1, 200, '#6f8fb3', 140, VW);
  zicaPlanine(c, Z.x * 0.25, p.pl2, 240, '#4f6f8f', 110, VW);
  var dg = c.createLinearGradient(0, 260, 0, 420); dg.addColorStop(0, '#2f6b4a'); dg.addColorStop(1, '#173d2a');
  c.fillStyle = dg; c.fillRect(-50, 300, VW + 100, 200);
  var off = Z.x * 0.5;
  for (i = 0; i < p.drv.length; i++) { var d = p.drv[i]; x = ((d.x - off) % 2700 + 2700) % 2700 - 100; if (x > VW + 50) continue; zicaDrvo(c, x, 330 + (i % 3) * 14, d.h, d.t); }
  c.fillStyle = 'rgba(120,190,230,.55)'; c.fillRect(-50, 385, VW + 100, 10);
  c.fillStyle = '#173d2a'; c.fillRect(-50, 410, VW + 100, 3000);
  var razmak = 600, prvi = Math.floor((Z.x - 200) / razmak) * razmak;
  for (x = prvi; x < Z.x + VW + razmak; x += razmak) {
    var sx = 110 + (x - Z.x);
    if (x < 0 || x > L1 + 200) continue;
    c.fillStyle = '#5a3d1a'; c.fillRect(sx - 7, 236, 14, 3000);
    c.fillStyle = '#3f2a12'; c.fillRect(sx - 18, 236, 36, 8);
    c.fillStyle = '#7a5a2b'; c.fillRect(sx - 7, 236, 4, 3000);
  }
  var kraj = Math.min(VW + 50, 110 + L1 + 200 - Z.x);
  c.strokeStyle = '#2b2b2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(-50, 250); c.lineTo(kraj, 250); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-50, 249); c.lineTo(kraj, 249); c.stroke();
  var kx = 110 + (L1 + 150 - Z.x);
  if (kx < VW + 100) { c.fillStyle = '#7a5a2b'; c.fillRect(kx, 250, 400, 14); }
  zicaKapija(c, 110 + (L1 - Z.x), 250, DIJELOVI[1].naziv);
  zicaZastavica(c, 110 + (L1 / 2 - Z.x), 250, '½');
}
function zicaSvijet2(Z, c) {
  var VW = Z.VW, p = Z.poz, i, x, k;
  c.fillStyle = 'rgba(255,255,255,.7)'; for (i = 0; i < 30; i++) c.fillRect((i * 97) % VW, (i * 37) % 120, 2, 2);
  c.fillStyle = '#fff1c1'; c.beginPath(); c.arc(VW * 0.8, 60, 20, 0, Math.PI * 2, false); c.arc(VW * 0.8 + 9, 55, 18, Math.PI * 2, 0, true); c.fill();
  var off = Z.x * 0.15;
  for (i = 0; i < p.zgr1.length; i++) {
    var z = p.zgr1[i]; x = ((z.x - off) % 2400 + 2400) % 2400 - 100; if (x > VW + 60) continue;
    c.fillStyle = '#2a1f45'; c.fillRect(x, 290 - z.h, z.w, z.h);
    c.fillStyle = 'rgba(255,214,120,.55)';
    for (k = 0; k < z.pr.length; k++) if (z.pr[k]) { var wx = x + 6 + (k % 4) * (z.w - 12) / 4, wy = 300 - z.h + 4 + Math.floor(k / 4) * 13; if (wy < 285) c.fillRect(wx, wy, 5, 6); }
  }
  var dx = ((900 - Z.x * 0.15) % 2400 + 2400) % 2400 - 100;
  c.fillStyle = '#21183a'; c.fillRect(dx, 215, 90, 75); c.beginPath(); c.arc(dx + 45, 215, 32, Math.PI, 0); c.fill(); c.fillRect(dx + 100, 150, 12, 140); c.beginPath(); c.moveTo(dx + 98, 150); c.lineTo(dx + 106, 120); c.lineTo(dx + 114, 150); c.fill();
  c.fillStyle = '#ffd65a'; c.beginPath(); c.arc(dx + 45, 176, 4, 0, 7); c.fill();
  off = Z.x * 0.4;
  for (i = 0; i < p.zgr2.length; i++) {
    var z2 = p.zgr2[i]; x = ((z2.x - off) % 2400 + 2400) % 2400 - 120; if (x > VW + 60) continue;
    c.fillStyle = z2.b; c.fillRect(x, 300 - z2.h, z2.w, z2.h);
    for (k = 0; k < z2.pr.length; k++) { var wx2 = x + 8 + (k % 5) * (z2.w - 16) / 5, wy2 = 308 - z2.h + Math.floor(k / 5) * 16; if (wy2 > 290) continue; c.fillStyle = z2.pr[k] ? '#ffd98a' : '#1d1733'; c.fillRect(wx2, wy2, 8, 9); }
  }
  c.fillStyle = '#8a8a93'; c.fillRect(-50, 300, VW + 100, 22);
  c.fillStyle = '#6d6d76'; for (x = -((Z.x) % 40); x < VW + 40; x += 40) c.fillRect(x, 300, 2, 22);
  c.fillStyle = '#c9c9d0'; c.fillRect(-50, 320, VW + 100, 4);
  var cg = c.createLinearGradient(0, 324, 0, 420); cg.addColorStop(0, '#3a3a42'); cg.addColorStop(1, '#22222a');
  c.fillStyle = cg; c.fillRect(-50, 324, VW + 100, 200); c.fillStyle = '#22222a'; c.fillRect(-50, 420, VW + 100, 3000);
  c.fillStyle = '#f2f2f2'; for (x = -((Z.x * 1) % 90); x < VW + 90; x += 90) c.fillRect(x, 372, 46, 5);
  var razmak = 360, prvi = Math.floor((Z.x - 200) / razmak) * razmak;
  for (x = prvi; x < Z.x + VW + razmak; x += razmak) {
    var sx = 110 + (x - Z.x) + 60;
    c.fillStyle = '#2b2b33'; c.fillRect(sx, 200, 6, 104); c.fillRect(sx, 200, 34, 5);
    var lg = c.createRadialGradient(sx + 32, 210, 2, sx + 32, 250, 80); lg.addColorStop(0, 'rgba(255,220,140,.55)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(sx + 26, 206); c.lineTo(sx - 10, 330); c.lineTo(sx + 80, 330); c.closePath(); c.fill();
    c.fillStyle = '#ffe6a8'; c.fillRect(sx + 26, 204, 12, 4);
  }
  zicaKapija(c, 110 + (Z.D.duz - Z.x), 335, DIJELOVI[2].naziv);
}
function zicaOblak(c, x, y, s) {
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath();
  c.arc(x, y, 18 * s, 0, 7); c.arc(x + 22 * s, y - 10 * s, 22 * s, 0, 7); c.arc(x + 48 * s, y, 18 * s, 0, 7); c.arc(x + 24 * s, y + 6 * s, 18 * s, 0, 7); c.fill();
}
function zicaPlanine(c, off, vis, baza, boja, korak, VW) {
  c.fillStyle = boja; c.beginPath(); c.moveTo(-50, 420);
  var n = vis.length, x0 = -((off % korak) + korak) % korak - korak, idx = Math.floor(off / korak);
  for (var x = x0, j = 0; x < VW + korak * 2; x += korak, j++) { var h = vis[((idx + j) % n + n) % n]; c.lineTo(x, baza - h); c.lineTo(x + korak / 2, baza - h * 0.6 + 20); }
  c.lineTo(VW + 50, 420); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  for (var x2 = x0, j2 = 0; x2 < VW + korak * 2; x2 += korak, j2++) { var h2 = vis[((idx + j2) % n + n) % n]; if (h2 > 80) { c.beginPath(); c.moveTo(x2, baza - h2); c.lineTo(x2 - 12, baza - h2 + 16); c.lineTo(x2 + 12, baza - h2 + 16); c.closePath(); c.fill(); } }
}
function zicaDrvo(c, x, y, h, t) {
  c.fillStyle = '#4a3216'; c.fillRect(x - 2, y - 6, 4, 10);
  c.fillStyle = t ? '#1f6b3f' : '#2a8a52'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - h * 0.32, y - 4); c.lineTo(x + h * 0.32, y - 4); c.closePath(); c.fill();
}
function zicaZastavica(c, x, y, t) {
  c.fillStyle = '#ddd'; c.fillRect(x, y - 60, 3, 60);
  c.fillStyle = '#1f8a4c'; c.beginPath(); c.moveTo(x + 3, y - 60); c.lineTo(x + 30, y - 52); c.lineTo(x + 3, y - 44); c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 10px sans-serif'; c.fillText(t, x + 7, y - 49);
}
function zicaElipsa(c, x, y, rx, ry, rot) { c.beginPath(); if (c.ellipse) c.ellipse(x, y, rx, ry, rot || 0, 0, 7); else { c.save(); c.translate(x, y); c.scale(1, ry / rx); c.arc(0, 0, rx, 0, 7); c.restore(); } c.fill(); }
function zicaPrepreka(c, o, x, tlo, Z) {
  var t = Z.t;
  if (o.mrtav) { c.save(); c.translate(x + o.w / 2, tlo); c.scale(1, 0.3); c.translate(-x - o.w / 2, -tlo); }
  if (o.tip === 'ptica' || o.tip === 'golub') {
    var mah = Math.sin(t * 14 + o.x) * 8, b = o.b || '#4a4a5a';
    if (o.tip === 'golub') mah = Math.sin(t * 20) * 12;
    c.fillStyle = b; zicaElipsa(c, x + 19, tlo - 14, 17, 11);
    c.beginPath(); c.arc(x + 6, tlo - 22, 8, 0, 7); c.fill();
    c.fillStyle = '#f39c12'; c.beginPath(); c.moveTo(x - 1, tlo - 23); c.lineTo(x - 9, tlo - 20); c.lineTo(x - 1, tlo - 18); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 4, tlo - 24, 2.5, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(x + 3.5, tlo - 24, 1.2, 0, 7); c.fill();
    c.strokeStyle = b; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 18, tlo - 18); c.lineTo(x + 30, tlo - 26 - mah); c.stroke();
    if (o.tip === 'ptica') { c.strokeStyle = '#f39c12'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 16, tlo - 4); c.lineTo(x + 16, tlo); c.moveTo(x + 22, tlo - 4); c.lineTo(x + 22, tlo); c.stroke(); }
  } else if (o.tip === 'sanduk' || o.tip === 'sanduk2' || o.tip === 'bala') {
    var h = o.h;
    c.fillStyle = o.tip === 'bala' ? '#e0b84a' : '#a8742f'; c.fillRect(x, tlo - h, o.w, h);
    c.strokeStyle = o.tip === 'bala' ? '#b8902a' : '#6b4a22'; c.lineWidth = 3; c.strokeRect(x + 1.5, tlo - h + 1.5, o.w - 3, h - 3);
    if (o.tip === 'bala') { c.fillStyle = '#8a5a1a'; c.fillRect(x + 12, tlo - h, 4, h); c.fillRect(x + o.w - 16, tlo - h, 4, h); }
    else { c.beginPath(); c.moveTo(x + 3, tlo - h + 3); c.lineTo(x + o.w - 3, tlo - 3); c.moveTo(x + o.w - 3, tlo - h + 3); c.lineTo(x + 3, tlo - 3); c.stroke(); }
    if (o.tip === 'sanduk2') { c.beginPath(); c.moveTo(x, tlo - h / 2); c.lineTo(x + o.w, tlo - h / 2); c.stroke(); }
  } else if (o.tip === 'stezaljka') {
    c.fillStyle = '#7f8c8d'; c.fillRect(x + 8, tlo - o.h, 10, o.h);
    c.fillStyle = '#c0392b'; c.fillRect(x, tlo - o.h, o.w, 12); c.fillStyle = '#fff'; c.fillRect(x + 4, tlo - o.h + 3, 6, 6); c.fillRect(x + 16, tlo - o.h + 3, 6, 6);
    c.fillStyle = '#95a5a6'; c.fillRect(x + 2, tlo - 10, o.w - 4, 10);
  } else if (o.tip === 'cunj') {
    c.fillStyle = '#e8611a'; c.beginPath(); c.moveTo(x + o.w / 2, tlo - o.h); c.lineTo(x + o.w - 2, tlo - 4); c.lineTo(x + 2, tlo - 4); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.fillRect(x + 8, tlo - 26, o.w - 16, 6);
    c.fillStyle = '#c94f12'; c.fillRect(x - 3, tlo - 5, o.w + 6, 5);
  } else if (o.tip === 'stub') {
    c.fillStyle = '#7f8c8d'; c.fillRect(x, tlo - o.h, o.w, o.h); c.fillStyle = '#95a5a6'; c.fillRect(x, tlo - o.h, o.w, 6); c.fillStyle = '#5d6d6e'; c.fillRect(x + 6, tlo - o.h + 14, 10, 8); c.fillRect(x + 22, tlo - o.h + 28, 10, 8);
  } else if (o.tip === 'buba') {
    var noge = Math.sin(t * 16) * 3;
    c.fillStyle = '#222'; c.fillRect(x + 6, tlo - 6 + noge, 4, 6); c.fillRect(x + 24, tlo - 6 - noge, 4, 6);
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x + 18, tlo - 12, 15, Math.PI, 0); c.fill(); c.fillRect(x + 3, tlo - 12, 30, 6);
    c.fillStyle = '#111'; c.fillRect(x + 17, tlo - 27, 2, 21); c.beginPath(); c.arc(x + 11, tlo - 17, 3, 0, 7); c.arc(x + 25, tlo - 18, 3, 0, 7); c.arc(x + 18, tlo - 22, 2.5, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 2, tlo - 12, 7, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, tlo - 14, 2.2, 0, 7); c.fill();
  } else if (o.tip === 'guska') {
    var kor = Math.sin(t * 14) * 4;
    c.strokeStyle = '#f39c12'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 18, tlo - 10); c.lineTo(x + 16 + kor, tlo); c.moveTo(x + 24, tlo - 10); c.lineTo(x + 26 - kor, tlo); c.stroke();
    c.fillStyle = '#f5f5f5'; zicaElipsa(c, x + 24, tlo - 18, 16, 11, 0.2);
    c.strokeStyle = '#f5f5f5'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 12, tlo - 22); c.quadraticCurveTo(x + 4, tlo - 32, x + 8, tlo - 40); c.stroke();
    c.fillStyle = '#f5f5f5'; c.beginPath(); c.arc(x + 8, tlo - 40, 6, 0, 7); c.fill();
    c.fillStyle = '#f39c12'; c.beginPath(); c.moveTo(x + 3, tlo - 41); c.lineTo(x - 7, tlo - 38); c.lineTo(x + 3, tlo - 36); c.fill();
    c.fillStyle = '#000'; c.beginPath(); c.arc(x + 6, tlo - 42, 1.5, 0, 7); c.fill();
    c.strokeStyle = '#c0392b'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, tlo - 47); c.lineTo(x + 10, tlo - 45); c.stroke();
    c.fillStyle = '#ddd'; zicaElipsa(c, x + 28, tlo - 20, 9, 5, 0.3);
  } else if (o.tip === 'ograda') {
    c.fillStyle = '#a8742f'; c.fillRect(x + 4, tlo - o.h, 7, o.h); c.fillRect(x + o.w - 11, tlo - o.h, 7, o.h); c.fillRect(x, tlo - o.h + 8, o.w, 7); c.fillRect(x, tlo - o.h + 24, o.w, 7);
    c.fillStyle = '#6b4a22'; c.fillRect(x, tlo - o.h + 13, o.w, 2); c.fillRect(x, tlo - o.h + 29, o.w, 2);
  } else if (o.tip === 'kola') {
    c.fillStyle = '#8a5a2a'; c.fillRect(x, tlo - o.h, o.w, o.h - 16); c.fillStyle = '#6b4a22'; for (var kk = 6; kk < o.w; kk += 14) c.fillRect(x + kk, tlo - o.h, 3, o.h - 16);
    c.fillStyle = '#e0b84a'; c.beginPath(); c.arc(x + o.w / 2, tlo - o.h, o.w / 2 - 4, Math.PI, 0); c.fill();
    zicaTocak(c, x + 20, tlo - 10, 11, (Z.x + o.x) * 0.02); zicaTocak(c, x + o.w - 20, tlo - 10, 11, (Z.x + o.x) * 0.02);
  } else if (o.tip === 'dimnjak') {
    c.fillStyle = '#8e3b2a'; c.fillRect(x, tlo - o.h, o.w, o.h); c.fillStyle = '#6b2a1d'; for (var dy = 8; dy < o.h; dy += 10) c.fillRect(x, tlo - o.h + dy, o.w, 2);
    c.fillStyle = '#5a2418'; c.fillRect(x - 4, tlo - o.h, o.w + 8, 7);
    c.fillStyle = 'rgba(200,200,220,.35)'; for (var dm = 0; dm < 3; dm++) { c.beginPath(); c.arc(x + o.w / 2 + Math.sin(t * 2 + dm) * 6, tlo - o.h - 12 - dm * 14 - (t * 20) % 14, 7 + dm * 2, 0, 7); c.fill(); }
  } else if (o.tip === 'antena') {
    c.strokeStyle = '#aab'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 8, tlo); c.lineTo(x + 8, tlo - o.h); c.moveTo(x - 6, tlo - o.h + 10); c.lineTo(x + 22, tlo - o.h + 10); c.moveTo(x - 2, tlo - o.h + 24); c.lineTo(x + 18, tlo - o.h + 24); c.stroke();
    c.fillStyle = Math.floor(t * 2) % 2 ? '#ff4040' : '#802020'; c.beginPath(); c.arc(x + 8, tlo - o.h, 3, 0, 7); c.fill();
  } else if (o.tip === 'auto') {
    var w = o.w, hh = o.h, k = o.kombi;
    var sg = c.createLinearGradient(x, 0, x - 120, 0); sg.addColorStop(0, 'rgba(255,240,180,.45)'); sg.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = sg; c.beginPath(); c.moveTo(x + 4, tlo - 26); c.lineTo(x - 130, tlo - 45); c.lineTo(x - 130, tlo + 5); c.lineTo(x + 4, tlo - 14); c.fill();
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, tlo - 2, w, 4);
    c.fillStyle = o.b;
    zicaZaobljeno(c, x, tlo - hh * 0.55 - 6, w, hh * 0.55, 8); c.fill();
    if (k) { zicaZaobljeno(c, x + 14, tlo - hh - 4, w - 18, hh * 0.55, 8); c.fill(); }
    else { c.beginPath(); c.moveTo(x + 28, tlo - hh * 0.55 - 6); c.lineTo(x + 46, tlo - hh - 2); c.lineTo(x + w - 34, tlo - hh - 2); c.lineTo(x + w - 14, tlo - hh * 0.55 - 6); c.closePath(); c.fill(); }
    c.fillStyle = '#9fd3f0';
    if (k) { c.fillRect(x + 20, tlo - hh + 2, 26, 16); c.fillRect(x + 52, tlo - hh + 2, 34, 16); c.fillRect(x + 92, tlo - hh + 2, 34, 16); }
    else { c.beginPath(); c.moveTo(x + 34, tlo - hh * 0.55 - 8); c.lineTo(x + 48, tlo - hh + 3); c.lineTo(x + w / 2 - 2, tlo - hh + 3); c.lineTo(x + w / 2 - 2, tlo - hh * 0.55 - 8); c.fill();
      c.beginPath(); c.moveTo(x + w / 2 + 3, tlo - hh * 0.55 - 8); c.lineTo(x + w / 2 + 3, tlo - hh + 3); c.lineTo(x + w - 37, tlo - hh + 3); c.lineTo(x + w - 20, tlo - hh * 0.55 - 8); c.fill(); }
    c.fillStyle = '#fff6c4'; c.fillRect(x, tlo - 26, 7, 8);
    c.fillStyle = '#e74c3c'; c.fillRect(x + w - 5, tlo - 26, 5, 8);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 8, tlo - hh * 0.55 - 3, w - 16, 3);
    var tr = (Z.x + o.x) * 0.08;
    zicaTocak(c, x + 28, tlo - 8, 12, tr); zicaTocak(c, x + w - 28, tlo - 8, 12, tr);
  }
  if (o.mrtav) c.restore();
}
function zicaZaobljeno(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w - r, y + r, r, -Math.PI / 2, 0); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); c.closePath(); }
function zicaTocak(c, x, y, r, a) {
  c.fillStyle = '#151515'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = '#9aa0a6'; c.beginPath(); c.arc(x, y, r * 0.5, 0, 7); c.fill();
  c.strokeStyle = '#555'; c.lineWidth = 2; c.beginPath();
  for (var i = 0; i < 3; i++) { var u = -a + i * 2.094; c.moveTo(x, y); c.lineTo(x + Math.cos(u) * r * 0.5, y + Math.sin(u) * r * 0.5); }
  c.stroke();
}
function zicaUd(c, x1, y1, x2, y2, deb, boja) { c.strokeStyle = boja; c.lineWidth = deb; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function zicaCovjek(c, x, y, Z) {
  var t = Z.t, uZraku = !Z.naZemlji, balans = Z.D.balans;
  var kuk = y - 34, rame = y - 60, glava = y - 72;
  var njih = balans ? Math.sin(t * 3) * 0.12 : 0;
  c.save(); c.translate(x, y); c.rotate(njih * 0.4); c.translate(-x, -y);
  var hlace = '#1d3557', jakna = '#1f8a4c', koza = '#e8b98a';
  var n1x, n1y, n2x, n2y, k1x, k1y, k2x, k2y;
  if (uZraku) { k1x = x + 12; k1y = kuk + 6; n1x = x + 4; n1y = y - 10; k2x = x + 6; k2y = kuk + 10; n2x = x - 6; n2y = y - 8; }
  else if (balans) { k1x = x + 8; k1y = kuk + 16; n1x = x + 12; n1y = y; k2x = x - 6; k2y = kuk + 16; n2x = x - 12; n2y = y; }
  else { var a = Math.sin(Z.korak / 26); k1x = x + 6 + a * 8; k1y = kuk + 16; n1x = x + a * 18; n1y = y - (a > 0 ? 0 : 3); k2x = x + 2 - a * 8; k2y = kuk + 16; n2x = x - a * 18; n2y = y - (a < 0 ? 0 : 3); }
  zicaUd(c, x, kuk, k2x, k2y, 9, '#16294a'); zicaUd(c, k2x, k2y, n2x, n2y, 8, '#16294a');
  zicaPatika(c, n2x, n2y, Z, true);
  zicaUd(c, x, kuk, x + 3, rame, 15, jakna);
  var r2x, r2y;
  if (balans) { r2x = x - 30; r2y = rame - 4 + Math.sin(t * 3) * 8; } else if (uZraku) { r2x = x - 18; r2y = rame - 22; } else { r2x = x - Math.sin(Z.korak / 26) * 18; r2y = rame + 22; }
  zicaUd(c, x + 2, rame + 2, r2x, r2y, 7, '#18703f'); c.fillStyle = koza; c.beginPath(); c.arc(r2x, r2y, 4, 0, 7); c.fill();
  zicaUd(c, x, kuk, k1x, k1y, 9, hlace); zicaUd(c, k1x, k1y, n1x, n1y, 8, hlace);
  zicaPatika(c, n1x, n1y, Z, false);
  var r1x, r1y;
  if (balans) { r1x = x + 32; r1y = rame - 4 - Math.sin(t * 3) * 8; } else if (uZraku) { r1x = x + 22; r1y = rame - 20; } else { r1x = x + Math.sin(Z.korak / 26) * 18; r1y = rame + 22; }
  zicaUd(c, x + 3, rame + 2, r1x, r1y, 7, jakna); c.fillStyle = koza; c.beginPath(); c.arc(r1x, r1y, 4, 0, 7); c.fill();
  c.fillStyle = koza; c.beginPath(); c.arc(x + 5, glava, 10, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 5, glava - 3, 10.5, Math.PI, 0); c.fill();
  c.fillStyle = '#e6e6e6'; c.fillRect(x - 6, glava - 4, 22, 3);
  c.fillStyle = '#222'; c.beginPath(); c.arc(x + 10, glava + 1, 1.6, 0, 7); c.fill();
  c.strokeStyle = '#7a4a2a'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 9, glava + 4, 3, 0.2, 1.4); c.stroke();
  if (Z.ime) { c.fillStyle = 'rgba(0,0,0,.45)'; c.font = 'bold 11px sans-serif'; var tw = c.measureText(Z.ime).width; c.fillRect(x + 5 - tw / 2 - 5, glava - 32, tw + 10, 16); c.fillStyle = '#ffe08a'; c.fillText(Z.ime, x + 5 - tw / 2, glava - 20); }
  c.restore();
}
function zicaPatika(c, x, y, Z, zad) {
  c.fillStyle = zad ? '#b0303a' : '#d63a46'; zicaZaobljeno(c, x - 7, y - 7, 17, 7, 3); c.fill();
  if (Z.D.balans) { c.fillStyle = '#555'; c.fillRect(x - 6, y - 1, 15, 2); }
  else { c.fillStyle = '#333'; c.fillRect(x - 7, y - 1, 17, 2); var a = Z.korak * 0.2; zicaTocak(c, x - 4, y + 3, 3, a); zicaTocak(c, x + 1.5, y + 3, 3, a); zicaTocak(c, x + 7, y + 3, 3, a); }
}

/* ---------- 3D crtanje ---------- */
function zicaCrtaj3D(Z, c) {
  var s = Z.s, r = Z.r, VW = Z.VW, D = Z.D, hram = D.tema === 'hram';
  var tx = 0; if (Z.tresi > 0) tx = (Math.random() - 0.5) * 12;
  var g = c.createLinearGradient(0, 0, 0, Z.H);
  if (hram) { g.addColorStop(0, '#2b6b5a'); g.addColorStop(0.5, '#e0a35a'); g.addColorStop(1, '#3a2a16'); }
  else { g.addColorStop(0, '#3a8fd8'); g.addColorStop(0.5, '#a8d8ff'); g.addColorStop(1, '#5a5048'); }
  c.fillStyle = g; c.fillRect(0, 0, Z.W, Z.H);
  var pomak = 0;
  if (Z.okretAnim > 0) pomak = -Z.okretSmjer * (Z.okretAnim / 0.5) * VW * 0.5;
  c.setTransform(r * s, 0, 0, r * s, r * (tx + pomak * s), r * Z.oy);
  var cx = VW / 2, hor = 150;
  function Y(z) { return hor + 3.42 * 220 / (z + 3); }
  function S(z) { return 220 / (z + 3); }
  if (hram) {
    c.fillStyle = '#3d6b4a'; c.beginPath(); c.moveTo(-50, hor + 10);
    for (var i = 0; i <= 20; i++) c.lineTo(-50 + i * (VW + 100) / 20, hor - 10 - ((i * 37) % 30));
    c.lineTo(VW + 50, hor + 10); c.fill();
    c.fillStyle = '#5a4a32'; var tx2 = cx - 40; c.fillRect(tx2, hor - 70, 80, 72); c.fillRect(tx2 + 10, hor - 92, 60, 22); c.fillRect(tx2 + 22, hor - 108, 36, 16);
    c.fillStyle = '#2a1f12'; c.fillRect(cx - 10, hor - 40, 20, 42);
  } else {
    var p = Z.poz;
    for (var b = 0; b < 26; b++) { var bx = (b * 47) % (VW + 100) - 50, bh = 30 + p.br[b % p.br.length]; c.fillStyle = b % 2 ? '#7d8fa8' : '#93a5bd'; c.fillRect(bx, hor - bh, 40, bh + 5); }
  }
  var faza = Z.dist % 3.2, RW = 2.15;
  c.fillStyle = hram ? '#1f4a2a' : '#6b6458'; c.fillRect(-50, hor, VW + 100, 3000);
  for (var k = 44; k >= 0; k--) {
    var za = k * 1.6 - faza, zb = za + 1.6;
    if (zb < -0.6) continue; if (za < -0.6) za = -0.6;
    var sa = S(za), sb = S(zb), ya = Y(za), yb = Y(zb);
    var par = (k + Math.floor(Z.dist / 1.6)) % 2;
    if (hram) {
      c.fillStyle = par ? '#8a7a5c' : '#7a6a4e';
      c.beginPath(); c.moveTo(cx - RW * sa, ya); c.lineTo(cx + RW * sa, ya); c.lineTo(cx + RW * sb, yb); c.lineTo(cx - RW * sb, yb); c.fill();
      c.fillStyle = par ? '#5b4b33' : '#4e4029';
      c.beginPath(); c.moveTo(cx - RW * sa, ya); c.lineTo(cx - RW * sb, yb); c.lineTo(cx - RW * sb, yb - 0.9 * sb); c.lineTo(cx - RW * sa, ya - 0.9 * sa); c.fill();
      c.beginPath(); c.moveTo(cx + RW * sa, ya); c.lineTo(cx + RW * sb, yb); c.lineTo(cx + RW * sb, yb - 0.9 * sb); c.lineTo(cx + RW * sa, ya - 0.9 * sa); c.fill();
      c.fillStyle = '#2f6b3a'; c.fillRect(cx - RW * sa - 0.15 * sa, ya - 0.95 * sa, 0.3 * sa, 0.12 * sa); c.fillRect(cx + RW * sa - 0.15 * sa, ya - 0.95 * sa, 0.3 * sa, 0.12 * sa);
    } else {
      c.fillStyle = par ? '#7a7062' : '#71685b';
      c.beginPath(); c.moveTo(cx - RW * sa, ya); c.lineTo(cx + RW * sa, ya); c.lineTo(cx + RW * sb, yb); c.lineTo(cx - RW * sb, yb); c.fill();
      c.fillStyle = '#5a3d1a';
      for (var l = -1; l <= 1; l++) { var lx = l * LANE; c.fillRect(cx + (lx - 0.55) * sa, ya - Math.max(1, 0.08 * sa), 1.1 * sa, Math.max(1, 0.12 * sa)); }
      c.fillStyle = par ? '#c9302c' : '#2b6cb0';
      c.beginPath(); c.moveTo(cx - RW * sa, ya); c.lineTo(cx - RW * sb, yb); c.lineTo(cx - RW * sb, yb - 1.4 * sb); c.lineTo(cx - RW * sa, ya - 1.4 * sa); c.fill();
      c.beginPath(); c.moveTo(cx + RW * sa, ya); c.lineTo(cx + RW * sb, yb); c.lineTo(cx + RW * sb, yb - 1.4 * sb); c.lineTo(cx + RW * sa, ya - 1.4 * sa); c.fill();
    }
  }
  if (!hram) {
    c.strokeStyle = '#c0c4c8'; c.lineWidth = 1.5;
    for (var l2 = -1; l2 <= 1; l2++) for (var sd = -1; sd <= 1; sd += 2) { var ox = l2 * LANE + sd * 0.38; c.beginPath(); c.moveTo(cx + ox * S(-0.6), Y(-0.6)); c.lineTo(cx + ox * S(70), Y(70)); c.stroke(); }
  }
  var lista = [], i2;
  for (i2 = 0; i2 < Z.obj.length; i2++) lista.push({ z: Z.obj[i2].z - Z.dist, o: Z.obj[i2] });
  for (i2 = 0; i2 < Z.kov.length; i2++) lista.push({ z: Z.kov[i2].z - Z.dist, k: Z.kov[i2] });
  lista.push({ z: 0.8, igrac: true });
  lista.sort(function (a, b) { return b.z - a.z; });
  for (i2 = 0; i2 < lista.length; i2++) {
    var e = lista[i2];
    if (e.z > 70) continue;
    if (e.igrac) { if (!(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) zicaIgrac3D(Z, c, cx + Z.laneX * LANE * S(0.8), Y(0.8), S(0.8)); continue; }
    if (e.k) { if (e.z < -0.5) continue; var ks = S(e.z); zicaNovcic3D(c, cx + e.k.lane * LANE * ks, Y(e.z) - 0.7 * ks, ks, Z.t); continue; }
    if (e.z + e.o.len < -0.6) continue;
    zicaObjekat3D(c, e.o, Math.max(-0.5, e.z), e.z + e.o.len, cx, Y, S, Z, hram);
  }
}
function zicaNovcic3D(c, x, y, s, t) {
  var sw = Math.abs(Math.cos(t * 4 + y * 0.1));
  c.fillStyle = '#c9a227'; zicaElipsa(c, x, y, (0.28 * sw + 0.04) * s, 0.3 * s);
  c.fillStyle = '#ffe08a'; zicaElipsa(c, x, y, (0.18 * sw + 0.02) * s, 0.2 * s);
}
function zicaKutija3D(c, cx, Y, S, lane, z1, z2, w, h, bojaPred, bojaVrh, bojaStr) {
  var lx = lane * LANE, s1 = S(z1), s2 = S(z2), y1 = Y(z1), y2 = Y(z2);
  var l1 = cx + (lx - w / 2) * s1, r1 = cx + (lx + w / 2) * s1, l2 = cx + (lx - w / 2) * s2, r2 = cx + (lx + w / 2) * s2;
  c.fillStyle = bojaVrh; c.beginPath(); c.moveTo(l1, y1 - h * s1); c.lineTo(r1, y1 - h * s1); c.lineTo(r2, y2 - h * s2); c.lineTo(l2, y2 - h * s2); c.fill();
  c.fillStyle = bojaStr;
  if (lx < 0) { c.beginPath(); c.moveTo(r1, y1); c.lineTo(r2, y2); c.lineTo(r2, y2 - h * s2); c.lineTo(r1, y1 - h * s1); c.fill(); }
  else if (lx > 0) { c.beginPath(); c.moveTo(l1, y1); c.lineTo(l2, y2); c.lineTo(l2, y2 - h * s2); c.lineTo(l1, y1 - h * s1); c.fill(); }
  c.fillStyle = bojaPred; c.fillRect(l1, y1 - h * s1, r1 - l1, h * s1);
  return { l: l1, r: r1, y: y1, s: s1 };
}
function zicaObjekat3D(c, o, z, zKraj, cx, Y, S, Z, hram) {
  var s = S(z), y = Y(z), RW = 2.15, f;
  if (o.tip === 'rupa') {
    var s2 = S(zKraj), y2 = Y(zKraj);
    c.fillStyle = '#0a0603'; c.beginPath(); c.moveTo(cx - RW * s, y); c.lineTo(cx + RW * s, y); c.lineTo(cx + RW * s2, y2); c.lineTo(cx - RW * s2, y2); c.fill();
    c.fillStyle = 'rgba(255,120,40,.25)'; c.fillRect(cx - RW * s2, y2, RW * 2 * s2, Math.max(1, s2 * 0.05));
  } else if (o.tip === 'grana') {
    c.fillStyle = '#5a3d1a'; c.fillRect(cx - (RW + 0.3) * s, y - 1.35 * s, (RW + 0.3) * 2 * s, 0.32 * s);
    c.fillStyle = '#3d8c55'; for (var i = -2; i <= 2; i++) { c.beginPath(); c.arc(cx + i * 0.9 * s, y - 1.25 * s, 0.3 * s, 0, 7); c.fill(); }
  } else if (o.tip === 'vatra') {
    var lx = o.lane * LANE, fl = Z.t * 10;
    c.fillStyle = '#5a4a32'; c.fillRect(cx + (lx - 0.45) * s, y - 0.15 * s, 0.9 * s, 0.15 * s);
    for (f = 0; f < 3; f++) { var ff = 0.5 + 0.15 * Math.sin(fl + f * 2); c.fillStyle = f === 0 ? '#e8611a' : (f === 1 ? '#f39c12' : '#ffe08a'); c.beginPath(); c.moveTo(cx + (lx - 0.4 + f * 0.1) * s, y - 0.1 * s); c.quadraticCurveTo(cx + lx * s, y - (ff + 0.2 - f * 0.15) * s * 2, cx + (lx + 0.4 - f * 0.1) * s, y - 0.1 * s); c.fill(); }
  } else if (o.tip === 'kamen') {
    zicaKutija3D(c, cx, Y, S, o.lane, z, zKraj, 1.1, 1.3, '#8a8a7a', '#a5a593', '#6b6b5e');
    c.fillStyle = '#3d8c55'; c.fillRect(cx + (o.lane * LANE - 0.55) * s, y - 1.3 * s, 1.1 * s, 0.12 * s);
  } else if (o.tip === 'skret') {
    var zz = z + 2.5, s3 = S(zz), y3 = Y(zz), d = o.dir;
    c.fillStyle = hram ? '#8a7a5c' : '#7a7062'; c.beginPath(); c.moveTo(cx + d * RW * s3, y3); c.lineTo(cx + d * 2000, y3 - 2); c.lineTo(cx + d * 2000, Y(z - 0.4) + 6); c.lineTo(cx + d * RW * S(z - 0.4), Y(z - 0.4)); c.fill();
    c.fillStyle = hram ? '#2f5a3a' : '#555'; c.fillRect(cx - RW * s3, y3 - 2.4 * s3, RW * 2 * s3, 2.4 * s3);
    c.fillStyle = '#ffd65a'; var ax = cx, ay = y - 0.05 * s;
    c.beginPath(); c.moveTo(ax - d * 0.8 * s, ay - 0.12 * s); c.lineTo(ax + d * 0.3 * s, ay - 0.12 * s); c.lineTo(ax + d * 0.3 * s, ay - 0.35 * s); c.lineTo(ax + d * 0.9 * s, ay); c.lineTo(ax + d * 0.3 * s, ay + 0.35 * s); c.lineTo(ax + d * 0.3 * s, ay + 0.12 * s); c.lineTo(ax - d * 0.8 * s, ay + 0.12 * s); c.closePath(); c.fill();
  } else if (o.tip === 'voz') {
    var r = zicaKutija3D(c, cx, Y, S, o.lane, z, zKraj, 1.15, 1.75, o.b, '#d9d9d9', '#555');
    c.fillStyle = '#bfe3f5'; c.fillRect(r.l + 0.15 * r.s, r.y - 1.55 * r.s, (r.r - r.l) - 0.3 * r.s, 0.55 * r.s);
    c.fillStyle = '#fff6c4'; c.beginPath(); c.arc(r.l + 0.22 * r.s, r.y - 0.4 * r.s, 0.1 * r.s, 0, 7); c.arc(r.r - 0.22 * r.s, r.y - 0.4 * r.s, 0.1 * r.s, 0, 7); c.fill();
    c.fillStyle = '#222'; c.fillRect(r.l, r.y - 0.12 * r.s, r.r - r.l, 0.12 * r.s);
  } else if (o.tip === 'rampa') {
    var lx2 = o.lane * LANE;
    c.fillStyle = '#555'; c.fillRect(cx + (lx2 - 0.5) * s, y - 0.6 * s, 0.08 * s, 0.6 * s); c.fillRect(cx + (lx2 + 0.42) * s, y - 0.6 * s, 0.08 * s, 0.6 * s);
    for (f = 0; f < 6; f++) { c.fillStyle = f % 2 ? '#fff' : '#d63031'; c.fillRect(cx + (lx2 - 0.55 + f * 0.183) * s, y - 0.62 * s, 0.183 * s, 0.25 * s); }
  } else if (o.tip === 'visoka') {
    var lx3 = o.lane * LANE;
    c.fillStyle = '#444'; c.fillRect(cx + (lx3 - 0.55) * s, y - 1.6 * s, 0.1 * s, 1.6 * s); c.fillRect(cx + (lx3 + 0.45) * s, y - 1.6 * s, 0.1 * s, 1.6 * s);
    for (f = 0; f < 6; f++) { c.fillStyle = f % 2 ? '#ffd65a' : '#222'; c.fillRect(cx + (lx3 - 0.55 + f * 0.183) * s, y - 1.45 * s, 0.183 * s, 0.3 * s); }
  }
}
function zicaIgrac3D(Z, c, x, y, s) {
  var k = s / 57, h = Z.y * s, slide = Z.slide > 0;
  c.fillStyle = 'rgba(0,0,0,.3)'; zicaElipsa(c, x, y, 22 * k, 6 * k);
  c.save(); c.translate(x, y - h); c.scale(k, k);
  var a = Math.sin(Z.korak * 0.35), uz = Z.y > 0;
  if (slide) {
    zicaUd(c, -10, -6, -16, 0, 9, '#16294a'); zicaUd(c, 10, -6, 16, 0, 9, '#16294a');
    c.fillStyle = '#1f8a4c'; zicaZaobljeno(c, -16, -30, 32, 26, 8); c.fill();
    c.fillStyle = '#e8b98a'; c.beginPath(); c.arc(0, -36, 10, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -38, 10.5, Math.PI, 0); c.fill(); c.fillRect(-10.5, -38, 21, 6);
  } else {
    var lN = uz ? -10 : -Math.max(0, a) * 6, dN = uz ? -10 : -Math.max(0, -a) * 6;
    zicaUd(c, -7, -34, -9, -18 + lN * 0.5, 9, '#16294a'); zicaUd(c, -9, -18 + lN * 0.5, -8, lN, 8, '#16294a');
    zicaUd(c, 7, -34, 9, -18 + dN * 0.5, 9, '#16294a'); zicaUd(c, 9, -18 + dN * 0.5, 8, dN, 8, '#16294a');
    c.fillStyle = '#d63a46'; c.fillRect(-13, lN - 3, 10, 6); c.fillRect(3, dN - 3, 10, 6);
    c.fillStyle = '#1f8a4c'; zicaZaobljeno(c, -14, -64, 28, 32, 8); c.fill();
    c.fillStyle = '#18703f'; c.fillRect(-2, -62, 4, 28);
    zicaUd(c, -13, -58, -22, -40 - a * 8, 7, '#1f8a4c'); zicaUd(c, 13, -58, 22, -40 + a * 8, 7, '#1f8a4c');
    c.fillStyle = '#e8b98a'; c.beginPath(); c.arc(-22, -40 - a * 8, 4, 0, 7); c.arc(22, -40 + a * 8, 4, 0, 7); c.fill();
    c.fillStyle = '#e8b98a'; c.beginPath(); c.arc(0, -74, 11, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -76, 11.5, Math.PI, 0); c.fill(); c.fillRect(-11.5, -77, 23, 7);
    c.fillStyle = '#e6e6e6'; c.fillRect(-11.5, -72, 23, 2);
  }
  c.restore();
}

/* ---------- lavirint crtanje ---------- */
function zicaCrtajLavirint(Z, c) {
  var L = Z.lav, W = Z.W, H = Z.H;
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b2a4d'); g.addColorStop(1, '#04142a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!L) return;
  var cel = L.cel, ox = L.ox, oy = L.oy, bw = cel * L.C, bh = cel * L.R, i, x, y;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(ox - 6, oy + 6, bw + 16, bh + 10);
  var dg = c.createLinearGradient(ox, oy, ox + bw, oy + bh); dg.addColorStop(0, '#d9a866'); dg.addColorStop(0.5, '#c8924f'); dg.addColorStop(1, '#b07a3a');
  c.fillStyle = dg; c.fillRect(ox, oy, bw, bh);
  c.strokeStyle = 'rgba(120,70,20,.18)'; c.lineWidth = 1;
  for (i = 0; i < bh; i += 7) { c.beginPath(); c.moveTo(ox, oy + i); c.bezierCurveTo(ox + bw * 0.3, oy + i + 3, ox + bw * 0.7, oy + i - 3, ox + bw, oy + i); c.stroke(); }
  for (y = 0; y < L.R; y++) for (x = 0; x < L.C; x++) {
    var cc = L.c[y * L.C + x]; if (!cc.rupa) continue;
    var hx = ox + x * cel + cel / 2, hy = oy + y * cel + cel / 2, hr = cel * 0.32;
    var hg = c.createRadialGradient(hx, hy - hr * 0.2, hr * 0.1, hx, hy, hr); hg.addColorStop(0, '#000'); hg.addColorStop(0.75, '#1a0e04'); hg.addColorStop(1, '#5a3510');
    c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill();
  }
  c.strokeStyle = '#1f8a4c'; c.lineWidth = cel * 0.06; c.beginPath(); c.arc(ox + cel / 2, oy + cel / 2, cel * 0.32, 0, 7); c.stroke();
  var gx = ox + (L.C - 0.5) * cel, gy = oy + (L.R - 0.5) * cel, pul = 1 + Math.sin(Z.t * 5) * 0.08;
  var gg = c.createRadialGradient(gx, gy, 2, gx, gy, cel * 0.6); gg.addColorStop(0, 'rgba(255,230,120,.9)'); gg.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = gg; c.fillRect(gx - cel, gy - cel, cel * 2, cel * 2);
  c.fillStyle = '#c9a227'; c.beginPath(); c.arc(gx, gy, cel * 0.34 * pul, 0, 7); c.fill();
  zicaZvijezda(c, gx, gy, cel * 0.22 * pul, '#fff6c4');
  var deb = cel * 0.14;
  c.lineCap = 'round';
  for (var pass = 0; pass < 2; pass++) {
    c.strokeStyle = pass ? '#6b3f14' : 'rgba(0,0,0,.35)'; c.lineWidth = deb;
    var dx = pass ? 0 : deb * 0.4, dy = pass ? 0 : deb * 0.5;
    c.beginPath();
    for (y = 0; y < L.R; y++) for (x = 0; x < L.C; x++) {
      var w = L.c[y * L.C + x], lx = ox + x * cel + dx, ly = oy + y * cel + dy;
      if (w.n) { c.moveTo(lx, ly); c.lineTo(lx + cel, ly); }
      if (w.w) { c.moveTo(lx, ly); c.lineTo(lx, ly + cel); }
      if (y === L.R - 1 && w.s) { c.moveTo(lx, ly + cel); c.lineTo(lx + cel, ly + cel); }
      if (x === L.C - 1 && w.e) { c.moveTo(lx + cel, ly); c.lineTo(lx + cel, ly + cel); }
    }
    c.stroke();
  }
  var bx = ox + L.x, by = oy + L.y, br = L.r;
  if (L.pad > 0) { var f = L.pad / 0.7; bx = ox + L.px + (L.x - L.px) * f; by = oy + L.py + (L.y - L.py) * f; br = L.r * f; }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(bx + br * 0.35, by + br * 0.45, br, 0, 7); c.fill();
  var kg = c.createRadialGradient(bx - br * 0.35, by - br * 0.4, br * 0.1, bx, by, br);
  kg.addColorStop(0, '#ffffff'); kg.addColorStop(0.35, '#c9ced6'); kg.addColorStop(1, '#4a5260');
  c.fillStyle = kg; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill();
  if (!Z.tilt || Z.t - Z.tiltT > 1.5) {
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 14px sans-serif';
    var u = 'Nagni telefon ili prevuci prstom (strelice na tastaturi)';
    c.fillText(u, (W - c.measureText(u).width) / 2, H - 6);
  }
  if (Z.joy) { c.strokeStyle = 'rgba(255,214,90,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(Z.joy.x0, Z.joy.y0, 40, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,214,90,.8)'; var jx = Math.max(-40, Math.min(40, Z.joy.x - Z.joy.x0)), jy = Math.max(-40, Math.min(40, Z.joy.y - Z.joy.y0)); c.beginPath(); c.arc(Z.joy.x0 + jx, Z.joy.y0 + jy, 16, 0, 7); c.fill(); }
}

/* ---------- HUD ---------- */
function zicaHud(Z, c) {
  var W = Z.W, H = Z.H, D = Z.D;
  var bw = Math.min(W * 0.5, 360), bx = W - bw - 14, by = 14;
  c.fillStyle = 'rgba(0,0,0,.5)'; zicaZaobljeno(c, bx - 8, by - 6, bw + 16, 44, 12); c.fill();
  var pr = 0;
  if (D.tip === 'side') pr = Z.x / D.duz; else if (D.tip === '3d') pr = Z.dist / D.duz; else if (D.tip === 'snijeg') pr = Z.sn ? Z.sn.dist / D.duz : 0; else if (D.tip === 'zuma') pr = Z.zu ? Z.zu.oznaka / Z.zu.ukupno : 0; else if (D.tip === 'pecina') pr = Z.pc ? 1 - Z.pc.zem / Z.pc.ukupno : 0; else if (D.tip === 'dostava') pr = Z.ds ? Z.ds.x / D.duz : 0; else if (D.tip === 'kocke') pr = Z.kc ? Z.kc.dist / D.duz : 0; else if (D.tip === 'svemir') pr = Z.sv ? (Z.sv.boss ? 0.9 + 0.1 * (1 - Z.sv.boss.hp / Z.sv.boss.maxHp) : Math.min(0.9, Z.sv.vrijeme / Z.sv.trajanje * 0.9)) : 0; else pr = Z.lav ? (Z.lav.nivo - 1) / 2 + 0.25 : 0;
  pr = Math.max(0, Math.min(1, pr));
  var n = DIJELOVI.length, sw = bw / n;
  for (var i = 0; i < n; i++) { c.fillStyle = i < Z.dio ? '#2b8f73' : (i === Z.dio ? '#555' : '#333'); c.fillRect(bx + i * sw + 1, by + 22, sw - 2, 8); }
  c.fillStyle = '#ffd65a'; c.fillRect(bx + Z.dio * sw + 1, by + 22, (sw - 2) * pr, 8);
  c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.fillText('Dio ' + (Z.dio + 1) + '/' + n + ': ' + D.naziv, bx, by + 13);
  var ly = 62, sr = Math.max(3, Z.zivoti);
  c.fillStyle = 'rgba(0,0,0,.5)'; zicaZaobljeno(c, 10, ly, 150 + sr * 24, 36, 14); c.fill();
  for (var z = 0; z < sr; z++) zicaSrce(c, 28 + z * 24, ly + 18, z < Z.zivoti);
  c.fillStyle = '#ffd65a'; c.font = 'bold 18px sans-serif'; c.fillText(Math.floor(Z.bodovi) + '', 24 + sr * 24, ly + 25);
  zicaNovcic(c, 24 + sr * 24 + 82, ly + 18, 'zlatnik', Z.t, 1);
  c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; c.fillText('' + Z.novcici, 24 + sr * 24 + 96, ly + 23);
  if (typeof btIgra === 'function' && btIgra()) { c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; c.fillText((BT.prot || 'Protivnik') + ': ' + BT.protS, 14, ly + 56); }
  var tekst = '', vel = 32;
  if (Z.odbrojavanje > 0 && (D.tip === 'side' || D.tip === '3d' || D.tip === 'snijeg' || D.tip === 'dostava' || D.tip === 'kocke' || D.tip === 'svemir')) {
    var nn = Math.ceil(Z.odbrojavanje - 0.2); tekst = nn > 0 ? String(nn) : 'KRENI!'; vel = 70;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, H * 0.6, W, 64);
    var u = D.tip === 'dostava' ? 'Prevuci gore-dolje, kratko dodirni da baciš poklon u dimnjak!' : D.tip === 'kocke' ? 'Prevuci: ↑ skok na višu kocku, ← → staza, ↓ brže dolje' : D.tip === 'svemir' ? 'Vozi brod prstom – puca sam! Skupljaj P (oružje) i Š (štit).' : D.tip === 'snijeg' ? 'Prevuci prstom ← → – skupljaj snijeg, grudvom premosti vodu!' : D.tip === '3d' ? 'Prevuci prstom: ← → traka, ↑ skok, ↓ sagni se' : (D.dupli ? 'Dodirni za skok, dodirni opet u zraku za DUPLI SKOK!' : 'Dodirni ekran (ili SPACE) da skočiš!');
    var vu = 17; c.font = 'bold ' + vu + 'px sans-serif'; while (c.measureText(u).width > W - 20 && vu > 11) { vu--; c.font = 'bold ' + vu + 'px sans-serif'; }
    c.fillStyle = '#fff'; c.fillText(u, (W - c.measureText(u).width) / 2, H * 0.6 + 26);
    c.fillStyle = '#ffd65a'; c.font = 'bold 16px sans-serif'; var dn = 'DIO ' + (Z.dio + 1) + ' – ' + D.naziv; c.fillText(dn, (W - c.measureText(dn).width) / 2, H * 0.6 + 52);
  } else if (Z.natpisT > 0) tekst = Z.natpis;
  else if (Z.pauza) tekst = 'PAUZA – dodirni za nastavak';
  if (tekst) {
    c.font = 'bold ' + vel + 'px sans-serif';
    while (c.measureText(tekst).width > W - 30 && vel > 16) { vel -= 2; c.font = 'bold ' + vel + 'px sans-serif'; }
    var tw = c.measureText(tekst).width, ty = (D.tip === 'maze' || D.tip === 'pecina' || D.tip === 'zuma') ? H * 0.5 : H * 0.4;
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(tekst, (W - tw) / 2, ty);
    c.fillStyle = '#ffd65a'; c.fillText(tekst, (W - tw) / 2, ty);
  }
}
function zicaSrce(c, x, y, puno) {
  c.fillStyle = puno ? '#e74c3c' : 'rgba(255,255,255,.25)';
  c.beginPath(); c.moveTo(x, y + 8); c.bezierCurveTo(x - 14, y - 2, x - 8, y - 14, x, y - 6); c.bezierCurveTo(x + 8, y - 14, x + 14, y - 2, x, y + 8); c.fill();
}

/* ================= UKLJUČIVANJE U KVIZ ================= */
var ZD = null;
function zicaPocniSolo(odDijela, sj) {
  zapocni('zica', odDijela, sj);
  var cb = function (b, pob, dio) {
    b = Math.floor(b); javiBodove(b);
    kraj({ id: 'zica', naslov: pob ? 'Prešao si sve dijelove!' : 'Kraj igre', pod: pob ? 'Stigao si do samog cilja. Mašallah!' : 'Stigao si do dijela ' + (dio + 1) + ': ' + DIJELOVI[dio].naziv + '. Sljedeći put možeš nastaviti od tog dijela.', bodovi: b });
  };
  cb.cuvaj = function (i) { if (!btIgra() && i > lsG('zica_dio', 0)) lsS('zica_dio', i); };
  zicaPocni(btIgra() ? BT.ime : '', odDijela || 0, cb);
  javiBodove(0);
}
function zicaSolo(par, sj) {
  if (par !== undefined && par !== null) { zicaPocniSolo(par, sj); return; }
  ocisti(); EKRAN = 'izbor';
  var boje = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
  var opis = ['Kliži po žici, preskači ptice i sanduke.', 'Na rolerima kroz grad, preskači auta.', 'Rupe, cigle, novčići i bube – kao Super Mario.', 'Najduži dio – dupli skok, guske i bare.', 'Trči kroz hram, skreći lijevo-desno, saginji se.', 'Tri trake, vozovi i rampe.', 'Noć, krovovi, dupli skok i zvjezdice.', 'Nagni telefon i dovedi kuglicu do zvijezde.', 'Gađaj kuglicama – 3 iste boje nestaju.', 'Guraj grudvu, premosti vodu, pobijedi u trci.', 'Otkopaj svu zemlju, pazi na kamene lopte!', 'Leteće sanke – ubaci poklone u dimnjake.', 'Kockasta ostrva – skači, skupljaj dragulje.', 'Svemirska pucačina i veliki brod na kraju.'];
  var h = vrh() + '<div class="zaglavlje"><h1>Pređi žicu</h1><p>' + DIJELOVI.length + ' dijelova – uđi u koji god hoćeš. Kad pređeš jedan dio, igra sama ide na sljedeći.</p></div><div class="kartice">';
  for (var i = 0; i < DIJELOVI.length; i++) h += '<div class="karta" data-a="zicaOd" data-v="' + i + '"><div class="ikonica ' + boje[i % 8] + '" style="font-size:30px;font-weight:900">' + (i + 1) + '</div><h3>' + DIJELOVI[i].naziv + '</h3><div class="opis">' + opis[i] + '</div><div class="igraj">Igraj →</div></div>';
  app.innerHTML = h + '</div>';
  window.scrollTo(0, 0);
}
function zicaDuel() { zapocni('zica'); ZD = { s: [0, 0], cur: 0 }; zicaNajava(); }
function zicaNajava() {
  app.innerHTML = vrh() + rezDva({ cur: ZD.cur, s: ZD.s }) + '<div class="krem"><div class="pehar">' + ico('bolt', 2) + '</div><h2>Pređi žicu</h2><div class="pod" style="font-size:28px">Na redu je: <b style="color:#b5541f">' + esc(IGR.imena[ZD.cur]) + '</b></div><div class="mala" style="margin-top:8px">14 dijelova – od žice do svemira. Ko skupi više bodova – pobjeđuje.</div><button class="dz" data-a="zicaStart">Počni</button></div>';
}
function zicaDuelStart() {
  zicaPocni(IGR.imena[ZD.cur], 0, function (b) {
    ZD.s[ZD.cur] = Math.floor(b);
    if (ZD.cur === 0) { ZD.cur = 1; zicaNajava(); }
    else kraj({ naslov: 'Pređi žicu – kraj', pod: 'Ko je skupio više bodova?', dva: ZD.s });
  });
}
