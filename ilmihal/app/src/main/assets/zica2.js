/* Pređi žicu – dodatni dijelovi: 9 Kuglice u nizu · 10 Snježna trka · 11 Pećinar (Elvir Fijuljanin) */

/* ======================= 9. KUGLICE U NIZU ======================= */
var ZU_BOJE = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'];
function zumaInit(Z) {
  var zu = { kugle: [], red: [], puc: [], cest: [], combo: 0, uvod: true, ukupno: 60, oznaka: 0 };
  Z.zu = zu;
  zumaPutanja(Z);
  var zadnja = -1, k;
  while (zu.red.length < zu.ukupno) { var c = zI(4); if (c === zadnja) c = (c + 1) % 4; var n = 1 + zI(3); for (k = 0; k < n && zu.red.length < zu.ukupno; k++) zu.red.push(c); zadnja = c; }
  zu.cur = zu.red[0]; zu.next = zu.red[1]; zu.ang = -Math.PI / 2;
}
function zumaPutanja(Z) {
  var zu = Z.zu, W = Z.W, H = Z.H, gore = 100;
  var cx = W / 2, cy = gore + (H - gore) / 2, Rx = (W / 2) * 0.9, Ry = ((H - gore) / 2) * 0.9, R0 = Math.min(Rx, Ry);
  var xs = [], ys = [], dl = [0], N = 1600, okr = 2.25, min = 0.3;
  for (var i = 0; i <= N; i++) {
    var t = i / N, f = 1 - (1 - min) * t, a = Math.PI + t * okr * Math.PI * 2;
    xs.push(cx + Math.cos(a) * Rx * f); ys.push(cy + Math.sin(a) * Ry * f);
    if (i) dl.push(dl[i - 1] + Math.sqrt(Math.pow(xs[i] - xs[i - 1], 2) + Math.pow(ys[i] - ys[i - 1], 2)));
  }
  var stara = zu.len;
  zu.xs = xs; zu.ys = ys; zu.dl = dl; zu.len = dl[N]; zu.cx = cx; zu.cy = cy;
  zu.D = Math.max(16, Math.min(34, R0 * 0.1));
  if (stara) for (var k = 0; k < zu.kugle.length; k++) zu.kugle[k].s *= zu.len / stara;
}
function zumaPoz(zu, s) {
  var dl = zu.dl, lo = 0, hi = dl.length - 1;
  if (s <= 0) return { x: zu.xs[0], y: zu.ys[0] };
  if (s >= dl[hi]) return { x: zu.xs[hi], y: zu.ys[hi] };
  while (hi - lo > 1) { var m = (lo + hi) >> 1; if (dl[m] < s) lo = m; else hi = m; }
  var f = (s - dl[lo]) / (dl[hi] - dl[lo] || 1);
  return { x: zu.xs[lo] + (zu.xs[hi] - zu.xs[lo]) * f, y: zu.ys[lo] + (zu.ys[hi] - zu.ys[lo]) * f };
}
function zumaBojeNaStazi(zu) { var b = {}, l = []; for (var i = 0; i < zu.kugle.length; i++) b[zu.kugle[i].c] = 1; for (var k in b) l.push(+k); if (!l.length) l = [zu.red.length ? zu.red[0] : 0]; return l; }
function zumaNovaBoja(zu) { var l = zumaBojeNaStazi(zu); return l[zI(l.length)]; }
function zumaKlik(Z, x, y) {
  var zu = Z.zu; if (!zu || Z.odbrojavanje > 0) return;
  var dx = x - zu.cx, dy = y - zu.cy;
  if (dx * dx + dy * dy < 45 * 45) { var t = zu.cur; zu.cur = zu.next; zu.next = t; zicaSum(Z.zvuk, 800, 1600, 0.12, 0.2); return; }
  zu.ang = Math.atan2(dy, dx);
  if (zu.puc.length >= 2) return;
  var br = Math.max(700, Z.W * 1.3);
  zu.puc.push({ x: zu.cx + Math.cos(zu.ang) * zu.D * 1.4, y: zu.cy + Math.sin(zu.ang) * zu.D * 1.4, vx: Math.cos(zu.ang) * br, vy: Math.sin(zu.ang) * br, c: zu.cur });
  zu.cur = zu.next; zu.next = zumaNovaBoja(zu);
  zicaSweep(900, 300, 0.12, 'square', 0.08);
}
function zumaProvjeri(Z, m) {
  var zu = Z.zu, k = zu.kugle, D = zu.D;
  if (m < 0 || m >= k.length) return false;
  var c = k[m].c, l = m, r = m;
  while (l - 1 >= 0 && k[l - 1].c === c && k[l - 1].s - k[l].s <= D + 1.5) l--;
  while (r + 1 < k.length && k[r + 1].c === c && k[r].s - k[r + 1].s <= D + 1.5) r++;
  var n = r - l + 1, prag = (!zu.red.length && k.length <= 3) ? 2 : 3;
  if (n < prag) return false;
  zu.combo++;
  for (var i = l; i <= r; i++) { var p = zumaPoz(zu, k[i].s); for (var e = 0; e < 5; e++) zu.cest.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, z: 0.5, c: ZU_BOJE[c] }); }
  k.splice(l, r - l + 1);
  zu.oznaka += n;
  var b = n * 10 * zu.combo; Z.bodovi += b;
  Z.natpis = (zu.combo > 1 ? 'KOMBO ×' + zu.combo + '!  ' : '') + '+' + b; Z.natpisT = 0.9;
  ton(660 + zu.combo * 110, 0, 0.12, 'triangle', 0.15); ton(990 + zu.combo * 110, 0.08, 0.2, 'triangle', 0.15);
  return true;
}
function zumaKorak(Z, dt) {
  var zu = Z.zu; if (!zu || Z.odbrojavanje > 0) return;
  var k = zu.kugle, D = zu.D, i;
  /* nove kuglice ulaze */
  if (zu.red.length && (!k.length || k[k.length - 1].s >= D)) { var s0 = k.length ? k[k.length - 1].s - D : 0; k.push({ c: zu.red.shift(), s: Math.max(0, s0) }); }
  if (k.length) { var bl = zumaBojeNaStazi(zu); if (bl.indexOf(zu.cur) < 0) zu.cur = bl[zI(bl.length)]; if (bl.indexOf(zu.next) < 0) zu.next = bl[zI(bl.length)]; }
  var ukupnoNap = 1 - (zu.red.length + k.length) / zu.ukupno;
  var v = zu.uvod ? 260 : (18 + 14 * ukupnoNap) * (zu.D / 24);
  if (zu.uvod && k.length && k[0].s > zu.len * 0.25) zu.uvod = false;
  if (k.length) {
    k[k.length - 1].s += v * dt;
    for (i = k.length - 2; i >= 0; i--) if (k[i].s < k[i + 1].s + D) k[i].s = k[i + 1].s + D;
    /* magnet – iste boje privlače prednji dio nazad */
    for (i = 0; i < k.length - 1; i++) {
      var rup = k[i].s - k[i + 1].s - D;
      if (rup > 0.5 && k[i].c === k[i + 1].c) {
        var pom = Math.min(rup, 520 * dt);
        for (var j = 0; j <= i; j++) k[j].s -= pom;
        if (rup - pom <= 0.5) { if (!zumaProvjeri(Z, i + 1)) zu.combo = 0; }
        break;
      }
    }
  }
  /* pucnji */
  for (i = zu.puc.length - 1; i >= 0; i--) {
    var p = zu.puc[i]; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < -50 || p.y < -50 || p.x > Z.W + 50 || p.y > Z.H + 50) { zu.puc.splice(i, 1); zu.combo = 0; continue; }
    for (var m = 0; m < k.length; m++) {
      var q = zumaPoz(zu, k[m].s), dx = p.x - q.x, dy = p.y - q.y;
      if (dx * dx + dy * dy < D * D * 0.85) {
        k.splice(m, 0, { c: p.c, s: k[m].s + D });
        for (var t = m - 1; t >= 0; t--) if (k[t].s < k[t + 1].s + D) k[t].s = k[t + 1].s + D;
        zu.puc.splice(i, 1);
        zicaSum(Z.zvuk, 500, 200, 0.08, 0.2);
        if (!zumaProvjeri(Z, m)) zu.combo = 0;
        break;
      }
    }
  }
  for (i = zu.cest.length - 1; i >= 0; i--) { var c = zu.cest[i]; c.x += c.vx * dt; c.y += c.vy * dt; c.z -= dt; if (c.z <= 0) zu.cest.splice(i, 1); }
  /* rupa */
  if (k.length && k[0].s >= zu.len) {
    var ost = zu.red.length + k.length;
    zicaPadZvuk(); zicaUdaren(Z, 'Kuglice su stigle do rupe!'); Z.nepov = 0;
    zu.red = []; for (i = 0; i < ost; i++) zu.red.push(i < k.length ? k[k.length - 1 - i].c : zI(4));
    zu.kugle = []; zu.uvod = true; zu.puc = [];
    return;
  }
  zicaKlizanje(Z.zvuk, k.length ? 0.35 : 0, Z.D, 0.3);
  if (!zu.red.length && !k.length && !Z.kraj) { Z.bodovi += 500; zicaSljedeciDio(Z); }
}
function zumaKugla(c, x, y, r, boja) {
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + r * 0.15, y + r * 0.2, r, 0, 7); c.fill();
  var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, boja); g.addColorStop(1, 'rgba(0,0,0,.55)');
  c.fillStyle = boja; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function zumaCrtaj(Z, c) {
  var zu = Z.zu, W = Z.W, H = Z.H, i;
  var g = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.max(W, H) * 0.7);
  g.addColorStop(0, '#d8b77a'); g.addColorStop(1, '#6b4a22'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(90,60,20,.25)'; c.lineWidth = 2;
  for (var x = 0; x < W; x += 60) for (var y = 100; y < H; y += 60) c.strokeRect(x + ((y / 60) % 2) * 30, y, 60, 60);
  if (!zu) return;
  /* žlijeb staze */
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (var pass = 0; pass < 2; pass++) {
    c.strokeStyle = pass ? '#3a2510' : 'rgba(255,240,200,.35)'; c.lineWidth = pass ? zu.D * 1.15 : zu.D * 1.45;
    c.beginPath(); c.moveTo(zu.xs[0], zu.ys[0]); for (i = 4; i < zu.xs.length; i += 4) c.lineTo(zu.xs[i], zu.ys[i]); c.stroke();
  }
  /* ulaz i rupa */
  var n = zu.xs.length - 1, hx = zu.xs[n], hy = zu.ys[n];
  var opas = zu.kugle.length && zu.kugle[0].s > zu.len * 0.8;
  c.fillStyle = opas ? 'rgba(255,60,40,' + (0.35 + 0.25 * Math.sin(Z.t * 10)) + ')' : 'rgba(255,214,90,.3)'; c.beginPath(); c.arc(hx, hy, zu.D * 1.6, 0, 7); c.fill();
  c.fillStyle = '#0a0603'; c.beginPath(); c.arc(hx, hy, zu.D * 1.05, 0, 7); c.fill();
  c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.beginPath(); c.arc(hx, hy, zu.D * 1.1, 0, 7); c.stroke();
  c.fillStyle = '#2a1a0a'; c.beginPath(); c.arc(zu.xs[0], zu.ys[0], zu.D * 1.1, 0, 7); c.fill();
  /* kuglice */
  for (i = zu.kugle.length - 1; i >= 0; i--) { var p = zumaPoz(zu, zu.kugle[i].s); zumaKugla(c, p.x, p.y, zu.D / 2, ZU_BOJE[zu.kugle[i].c]); }
  for (i = 0; i < zu.puc.length; i++) zumaKugla(c, zu.puc[i].x, zu.puc[i].y, zu.D / 2, ZU_BOJE[zu.puc[i].c]);
  for (i = 0; i < zu.cest.length; i++) { var q = zu.cest[i]; c.globalAlpha = Math.max(0, q.z * 2); c.fillStyle = q.c; c.fillRect(q.x - 3, q.y - 3, 6, 6); }
  c.globalAlpha = 1;
  /* top u sredini */
  var cx = zu.cx, cy = zu.cy, R = zu.D * 1.5;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(cx + 4, cy + 6, R * 1.1, 0, 7); c.fill();
  var tg = c.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 2, cx, cy, R * 1.1); tg.addColorStop(0, '#fff3b0'); tg.addColorStop(0.5, '#c9a227'); tg.addColorStop(1, '#6b4f0c');
  c.fillStyle = tg; c.beginPath(); c.arc(cx, cy, R * 1.05, 0, 7); c.fill();
  c.save(); c.translate(cx, cy); c.rotate(zu.ang);
  c.fillStyle = '#8a6a12'; c.fillRect(0, -R * 0.38, R * 1.5, R * 0.76);
  c.fillStyle = '#c9a227'; c.fillRect(R * 1.3, -R * 0.45, R * 0.3, R * 0.9);
  c.restore();
  zumaKugla(c, cx + Math.cos(zu.ang) * R * 1.45, cy + Math.sin(zu.ang) * R * 1.45, zu.D / 2, ZU_BOJE[zu.cur]);
  zumaKugla(c, cx, cy, zu.D * 0.32, ZU_BOJE[zu.next]);
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 13px sans-serif';
  var u = 'Dodirni gdje gađaš · dodirni top da zamijeniš boju · ostalo: ' + (zu.red.length + zu.kugle.length);
  c.fillText(u, Math.max(6, (W - c.measureText(u).width) / 2), H - 8);
}

/* ======================= 10. SNJEŽNA TRKA ======================= */
function snijegInit(Z) {
  Z.sn = { dist: 0, v: 11, lane: 0, laneX: 0, r: 0.35, obj: [], most: [], sljedeca: 25, pad: 0,
    prot: [{ dist: 0, lane: -1, boja: '#e8611a', ime: 'Narandžasti', r: 0.4, off: 0, cilj: 3 }, { dist: 0, lane: 1, boja: '#5b4cd6', ime: 'Plavi', r: 0.4, off: 0, cilj: -2 }], gotovo: false };
}
function snijegGenerisi(Z) {
  var sn = Z.sn, z = sn.sljedeca, nap = sn.dist / Z.D.duz, r = zR(), dal;
  if (r < 0.32) { var len = 3 + zI(3) + nap * 3; sn.obj.push({ z: z, tip: 'voda', len: len, treba: 0.25 + len * 0.09 }); dal = len + 22 - nap * 6; }
  else if (r < 0.62) { var l = zI(3) - 1; sn.obj.push({ z: z, tip: 'led', lane: l, len: 1 }); if (zR() < 0.3 + nap * 0.4) sn.obj.push({ z: z + 4, tip: 'led', lane: l === 1 ? 0 : l + 1, len: 1 }); dal = 12; }
  else { sn.obj.push({ z: z, tip: 'hrpa', lane: zI(3) - 1, len: 1 }); if (zR() < 0.4) sn.obj.push({ z: z + 5, tip: 'hrpa', lane: zI(3) - 1, len: 1 }); dal = 10; }
  sn.sljedeca += dal;
}
function snijegKorak(Z, dt) {
  var sn = Z.sn, D = Z.D; if (!sn || Z.odbrojavanje > 0) return;
  var nap = sn.dist / D.duz;
  sn.v += ((11 + nap * 7) - sn.v) * dt;
  sn.dist += sn.v * dt; Z.korak += sn.v * dt * 30;
  sn.laneX += (sn.lane - sn.laneX) * Math.min(1, dt * 10);
  var naVodi = false, p = sn.dist + 0.8 + sn.r + 0.6;
  for (var i = sn.obj.length - 1; i >= 0; i--) {
    var o = sn.obj[i];
    if (o.z + o.len < sn.dist - 4) { sn.obj.splice(i, 1); continue; }
    if (o.gotov) continue;
    if (o.tip === 'voda' && p >= o.z) {
      o.gotov = true;
      if (sn.r >= o.treba) { sn.most.push({ z: o.z + o.len / 2, r: Math.max(o.treba, o.len / 2.2), lane: Math.round(sn.laneX) }); sn.r = Math.max(0.3, sn.r - o.treba * 0.6); Z.bodovi += 60; Z.natpis = 'Most od grudve! +60'; Z.natpisT = 1; zicaSum(Z.zvuk, 300, 120, 0.4, 0.5); }
      else { zicaPadZvuk(); zicaSum(Z.zvuk, 2000, 200, 0.6, 0.5); Z.nepov = 0; zicaUdaren(Z, 'Grudva premala – pao si u vodu!'); sn.dist = o.z + o.len + 0.5; sn.r = 0.45; for (var pp = 0; pp < sn.prot.length; pp++) { sn.prot[pp].off = (sn.prot[pp].off || 0) + 6; sn.prot[pp].cilj = (sn.prot[pp].cilj || 0) + 6; } }
    } else if ((o.tip === 'led' || o.tip === 'hrpa') && Math.abs(o.z - p) < 0.6 && o.lane === Math.round(sn.laneX)) {
      o.gotov = true;
      if (o.tip === 'hrpa') { sn.r = Math.min(1.7, sn.r + 0.3); Z.bodovi += 15; zicaNovcicZvuk(); }
      else { sn.r -= 0.35; zicaUdaracZvuk(Z.zvuk); if (sn.r < 0.25) { zicaUdaren(Z, 'Led je razbio grudvu!'); sn.r = 0.4; } else { Z.natpis = 'Led! Grudva se smanjila'; Z.natpisT = 1; } }
    }
    if (o.tip === 'voda' && sn.dist + 0.8 >= o.z && sn.dist + 0.8 <= o.z + o.len) naVodi = true;
  }
  if (!naVodi) sn.r = Math.min(1.8, sn.r + 0.15 * dt * sn.v / 11);
  zicaKlizanje(Z.zvuk, naVodi ? 0.3 : 1, D, sn.v / 18 * (0.5 + sn.r));
  Z.bodovi += sn.v * dt;
  while (sn.sljedeca < sn.dist + 80 && sn.sljedeca < D.duz - 10) snijegGenerisi(Z);
  for (var k = 0; k < sn.prot.length; k++) {
    var pr = sn.prot[k];
    pr.tm = (pr.tm || 0) - dt; if (pr.tm <= 0) { pr.tm = 3 + zR() * 3; pr.cilj = -8 + zR() * 10 + nap * 2; }
    pr.off = (pr.off || 0) + ((pr.cilj || 0) - (pr.off || 0)) * dt * 0.35;
    pr.dist = sn.dist + pr.off; pr.r = 0.5 + 0.4 * Math.abs(Math.sin(pr.dist * 0.05));
  }
  if (sn.dist >= D.duz && !sn.gotovo) {
    sn.gotovo = true;
    var mj = 1; for (var q = 0; q < sn.prot.length; q++) if (sn.prot[q].dist > sn.dist) mj++;
    var bon = [0, 600, 350, 150][mj]; Z.bodovi += bon;
    zicaSljedeciDio(Z);
    Z.natpis = mj + '. mjesto u trci! +' + bon; Z.natpisT = 3;
  }
}
function snijegStrana(Z, d) { var sn = Z.sn; if (!sn) return; var n = Math.max(-1, Math.min(1, sn.lane + d)); if (n !== sn.lane) { sn.lane = n; zicaSum(Z.zvuk, 800, 2400, 0.15, 0.2); } }
function snijegCrtaj(Z, c) {
  var sn = Z.sn, s = Z.s, r = Z.r, VW = Z.VW, i;
  var g = c.createLinearGradient(0, 0, 0, Z.H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(0.35, '#c9ecff'); g.addColorStop(0.36, '#2fa4e7'); g.addColorStop(1, '#1b7fc9');
  c.fillStyle = g; c.fillRect(0, 0, Z.W, Z.H);
  if (!sn) return;
  var tx = Z.tresi > 0 ? (Math.random() - 0.5) * 10 : 0;
  c.setTransform(r * s, 0, 0, r * s, r * tx, r * Z.oy);
  var cx = VW / 2, hor = 150, LN = 1.3;
  function Y(z) { return hor + 3.42 * 220 / (z + 3); }
  function S(z) { return 220 / (z + 3); }
  /* planine u daljini */
  c.fillStyle = '#e8f6ff'; c.beginPath(); c.moveTo(-50, hor);
  for (i = 0; i <= 12; i++) c.lineTo(-50 + i * (VW + 100) / 12, hor - 20 - ((i * 53) % 40)); c.lineTo(VW + 50, hor); c.fill();
  c.fillStyle = '#2fa4e7'; c.fillRect(-50, hor, VW + 100, 3000);
  /* talasi */
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5;
  for (i = 0; i < 18; i++) { var zz = ((i * 4 - sn.dist) % 72 + 72) % 72, sw = S(zz), yw = Y(zz); for (var w = -6; w <= 6; w++) { c.beginPath(); c.arc(cx + w * 1.6 * sw + ((i % 2) * 0.8 * sw), yw, 0.5 * sw, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
  /* staza – tri bijele trake sa ogradama */
  var faza = sn.dist % 2;
  for (var k = 40; k >= 0; k--) {
    var za = k * 1.8 - faza, zb = za + 1.8; if (zb < -0.6) continue; if (za < -0.6) za = -0.6;
    var uVodi = false; for (var v = 0; v < sn.obj.length; v++) { var o = sn.obj[v]; if (o.tip === 'voda' && za + 0.9 + sn.dist > o.z && za + 0.9 + sn.dist < o.z + o.len) uVodi = true; }
    if (uVodi) continue;
    var sa = S(za), sb = S(zb), ya = Y(za), yb = Y(zb);
    for (var l = -1; l <= 1; l++) {
      var lx = l * LN;
      c.fillStyle = (k + Math.floor(sn.dist / 1.8)) % 2 ? '#f4fbff' : '#e3f2fb';
      c.beginPath(); c.moveTo(cx + (lx - 0.5) * sa, ya); c.lineTo(cx + (lx + 0.5) * sa, ya); c.lineTo(cx + (lx + 0.5) * sb, yb); c.lineTo(cx + (lx - 0.5) * sb, yb); c.fill();
      var bo = ['#e8611a', '#1f8a4c', '#5b4cd6'][l + 1];
      c.fillStyle = bo;
      c.beginPath(); c.moveTo(cx + (lx - 0.62) * sa, ya); c.lineTo(cx + (lx - 0.5) * sa, ya); c.lineTo(cx + (lx - 0.5) * sb, yb); c.lineTo(cx + (lx - 0.62) * sb, yb); c.fill();
      c.beginPath(); c.moveTo(cx + (lx + 0.5) * sa, ya); c.lineTo(cx + (lx + 0.62) * sa, ya); c.lineTo(cx + (lx + 0.62) * sb, yb); c.lineTo(cx + (lx + 0.5) * sb, yb); c.fill();
    }
  }
  /* mostovi od grudvi */
  for (i = 0; i < sn.most.length; i++) { var m = sn.most[i], mz = m.z - sn.dist; if (mz < -2 || mz > 70) continue; var ms = S(Math.max(-0.5, mz)); snijegGrudva(c, cx + m.lane * LN * ms, Y(Math.max(-0.5, mz)) - m.r * 0.4 * ms, m.r * ms); }
  /* objekti, protivnici, igrač – od daljih */
  var lista = [];
  for (i = 0; i < sn.obj.length; i++) if (sn.obj[i].tip !== 'voda' && !sn.obj[i].gotov) lista.push({ z: sn.obj[i].z - sn.dist, o: sn.obj[i] });
  for (i = 0; i < sn.prot.length; i++) lista.push({ z: sn.prot[i].dist - sn.dist + 0.8, p: sn.prot[i] });
  lista.push({ z: 0.8, ja: true });
  lista.sort(function (a, b) { return b.z - a.z; });
  for (i = 0; i < lista.length; i++) {
    var e = lista[i]; if (e.z > 70 || e.z < -0.4) continue;
    var es = S(e.z), ey = Y(e.z);
    if (e.o) {
      var ox = cx + e.o.lane * LN * es;
      if (e.o.tip === 'led') { c.fillStyle = '#9fe0ff'; c.fillRect(ox - 0.4 * es, ey - 0.7 * es, 0.8 * es, 0.7 * es); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(ox - 0.3 * es, ey - 0.62 * es, 0.12 * es, 0.5 * es); c.strokeStyle = '#4aa3d8'; c.lineWidth = 1; c.strokeRect(ox - 0.4 * es, ey - 0.7 * es, 0.8 * es, 0.7 * es); }
      else { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ox, ey, 0.42 * es, Math.PI, 0); c.fill(); c.fillStyle = '#d6ecf7'; c.beginPath(); c.arc(ox + 0.12 * es, ey, 0.25 * es, Math.PI, 0); c.fill(); }
    } else {
      var pl = e.ja ? sn.laneX : e.p.lane, rr = e.ja ? sn.r : e.p.r, boja = e.ja ? '#1f8a4c' : e.p.boja;
      var gz = e.z + rr + 0.6, gs = S(gz), gx = cx + pl * LN * gs;
      snijegGrudva(c, gx, Y(gz) - rr * gs * 0.95, rr * gs);
      if (!(e.ja && Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) snijegTrkac(c, cx + pl * LN * es, ey, es, boja, Z.korak, e.ja);
      if (!e.ja) { c.fillStyle = '#fff'; c.font = 'bold ' + Math.max(8, 0.22 * es) + 'px sans-serif'; c.fillText(e.p.ime, cx + pl * LN * es - 0.4 * es, ey - 1.7 * es); }
    }
  }
  /* trka – pozicije */
  c.setTransform(r, 0, 0, r, 0, 0);
  var poz = [{ ime: 'Ti', d: sn.dist, b: '#1f8a4c' }].concat(sn.prot.map(function (p) { return { ime: p.ime, d: p.dist, b: p.boja }; }));
  var bx = 14, by = Z.H - 60, bw = Math.min(260, Z.W - 28);
  c.fillStyle = 'rgba(0,0,0,.45)'; zicaZaobljeno(c, bx - 6, by - 8, bw + 12, 52, 10); c.fill();
  for (i = 0; i < poz.length; i++) { var fx = bx + bw * Math.min(1, poz[i].d / Z.D.duz); c.fillStyle = poz[i].b; c.beginPath(); c.arc(fx, by + 8 + i * 13, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 10px sans-serif'; c.fillText(poz[i].ime, Math.min(fx + 8, bx + bw - 40), by + 12 + i * 13); }
  c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.fillText('Grudva: ' + Math.round(sn.r * 100), bx + bw - 70, by - 12);
  var sv = null; for (i = 0; i < sn.obj.length; i++) { var ov = sn.obj[i]; if (ov.tip === 'voda' && !ov.gotov && ov.z - sn.dist < 40) { sv = ov; break; } }
  if (sv) { var dovoljno = sn.r >= sv.treba; c.fillStyle = dovoljno ? '#2ecc71' : '#ff6b6b'; c.font = 'bold 16px sans-serif'; var tv = 'Voda! Treba grudva ' + Math.round(sv.treba * 100) + (dovoljno ? ' ✓' : ' – skupljaj snijeg!'); c.fillText(tv, (Z.W - c.measureText(tv).width) / 2, 112); }
}
function snijegGrudva(c, x, y, r) {
  var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#e8f4fb'); g.addColorStop(1, '#a9c8db');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#223'; c.lineWidth = Math.max(1, r * 0.06); c.stroke();
}
function snijegTrkac(c, x, y, s, boja, korak, ja) {
  var k = s / 57, a = Math.sin(korak * 0.35);
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(0,0,0,.25)'; zicaElipsa(c, 0, 0, 20, 5);
  zicaUd(c, -7, -34, -9, -18, 9, boja); zicaUd(c, -9, -18, -8, -Math.max(0, a) * 6, 8, boja);
  zicaUd(c, 7, -34, 9, -18, 9, boja); zicaUd(c, 9, -18, 8, -Math.max(0, -a) * 6, 8, boja);
  c.fillStyle = boja; zicaZaobljeno(c, -14, -64, 28, 32, 8); c.fill();
  zicaUd(c, -12, -58, -16, -78, 7, boja); zicaUd(c, 12, -58, 16, -78, 7, boja);
  c.beginPath(); c.arc(0, -74, 11, 0, 7); c.fill();
  if (ja) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -76, 11.5, Math.PI, 0); c.fill(); }
  c.restore();
}

/* ======================= 11. PEĆINAR ======================= */
function pecinaInit(Z) {
  var pol = Z.W > Z.H, C = pol ? 17 : 11, R = pol ? 10 : 15, g = [], x, y;
  for (y = 0; y < R; y++) for (x = 0; x < C; x++) {
    var t = 1;
    if (x === 0 || y === 0 || x === C - 1 || y === R - 1) t = 3;
    else if (y < R - 2 && zR() < 0.2) t = 2;
    else if (zR() < 0.05) t = 0;
    else if (zR() < 0.03) t = 3;
    g.push(t);
  }
  for (y = 1; y < R - 1; y++) for (x = 1; x < C - 1; x++) if (g[y * C + x] === 2 && g[(y + 1) * C + x] === 3) g[y * C + x] = 1;
  g[1 * C + 1] = 0; g[1 * C + 2] = 1; g[2 * C + 1] = 1;
  if (g[2 * C + 1] === 2) g[2 * C + 1] = 1;
  var zem = 0; for (var i = 0; i < g.length; i++) if (g[i] === 1) zem++;
  Z.pc = { C: C, R: R, g: g, px: 1, py: 1, zem: zem, ukupno: zem, pad: {}, tik: 0, hod: 0, dir: null, cest: [], smjer: 1, mrtav: 0 };
  pecinaMjere(Z);
}
function pecinaMjere(Z) {
  var pc = Z.pc; if (!pc) return;
  var pol = Z.W > Z.H, gornji = 100, desno = pol ? 190 : 12, dolje = pol ? 12 : 170;
  var cel = Math.floor(Math.min((Z.W - desno - 12) / pc.C, (Z.H - gornji - dolje) / pc.R));
  pc.cel = cel; pc.ox = Math.floor(pol ? 12 + (Z.W - desno - 12 - cel * pc.C) / 2 : (Z.W - cel * pc.C) / 2); pc.oy = gornji + Math.floor((Z.H - gornji - dolje - cel * pc.R) / 2);
  pc.dp = pol ? { x: Z.W - 100, y: Z.H - 110, r: 34 } : { x: Z.W / 2, y: Z.H - 85, r: 34 };
}
function pecinaDolje(Z, x, y) {
  var pc = Z.pc; if (!pc) return;
  var d = pc.dp, dx = x - d.x, dy = y - d.y;
  if (Math.abs(dx) < d.r * 2.6 && Math.abs(dy) < d.r * 2.6 && (Math.abs(dx) > d.r * 0.5 || Math.abs(dy) > d.r * 0.5)) {
    pc.dir = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; pc.dpad = true; pc.hod = 0; return;
  }
  pc.sw = { x: x, y: y };
}
function pecinaPomak(Z, x, y) {
  var pc = Z.pc; if (!pc) return;
  if (pc.dpad) { var d = pc.dp, dx = x - d.x, dy = y - d.y; if (Math.abs(dx) > d.r * 0.4 || Math.abs(dy) > d.r * 0.4) pc.dir = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; return; }
  if (!pc.sw) return;
  var ex = x - pc.sw.x, ey = y - pc.sw.y;
  if (Math.abs(ex) > 26 || Math.abs(ey) > 26) { pc.dir = Math.abs(ex) > Math.abs(ey) ? [ex > 0 ? 1 : -1, 0] : [0, ey > 0 ? 1 : -1]; pc.hod = 0; pc.sw = { x: x, y: y }; pc.jedan = true; }
}
function pecinaGore(Z) { var pc = Z.pc; if (!pc) return; if (pc.dpad || !pc.jedan) pc.dir = null; pc.dpad = false; pc.sw = null; }
function pecinaKorak(Z, dt) {
  var pc = Z.pc; if (!pc || Z.odbrojavanje > 0) return;
  var C = pc.C, g = pc.g, T = Z.tipke, i;
  for (i = pc.cest.length - 1; i >= 0; i--) { var q = pc.cest[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.z -= dt; if (q.z <= 0) pc.cest.splice(i, 1); }
  if (pc.mrtav > 0) { pc.mrtav -= dt; if (pc.mrtav <= 0) { pc.px = 1; pc.py = 1; if (g[C + 1] === 2) g[C + 1] = 0; delete pc.pad[C + 1]; } return; }
  var kd = null;
  if (T[37] || T[65]) kd = [-1, 0]; else if (T[39] || T[68]) kd = [1, 0]; else if (T[38] || T[87]) kd = [0, -1]; else if (T[40] || T[83]) kd = [0, 1];
  var dir = kd || pc.dir;
  pc.hod -= dt;
  if (dir && pc.hod <= 0) {
    pc.hod = 0.17;
    if (dir[0]) pc.smjer = dir[0];
    var nx = pc.px + dir[0], ny = pc.py + dir[1], ni = ny * C + nx, t = g[ni];
    if (t === 1) { g[ni] = 0; pc.zem--; Z.bodovi += 5; zicaSum(Z.zvuk, 300, 120, 0.1, 0.25); pc.px = nx; pc.py = ny; for (var e = 0; e < 4; e++) pc.cest.push({ x: (nx + 0.5) * pc.cel, y: (ny + 0.5) * pc.cel, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 100, z: 0.4, c: '#8a5a2a' }); }
    else if (t === 0) { pc.px = nx; pc.py = ny; }
    else if (t === 2 && dir[1] === 0 && !pc.pad[ni]) {
      var bi = ny * C + nx + dir[0];
      if (g[bi] === 0 && !(pc.py === ny && pc.px === nx + dir[0])) { g[bi] = 2; g[ni] = 0; pc.px = nx; pc.py = ny; zicaSum(Z.zvuk, 200, 100, 0.2, 0.3); }
    }
    if (pc.jedan) { pc.dir = null; pc.jedan = false; }
  }
  /* padanje kamenih lopti */
  pc.tik -= dt;
  if (pc.tik <= 0) {
    pc.tik = 0.14;
    for (var y = pc.R - 2; y >= 1; y--) for (var x = 1; x < C - 1; x++) {
      var idx = y * C + x; if (g[idx] !== 2) continue;
      var ispod = idx + C, igracIspod = pc.px === x && pc.py === y + 1;
      if (pc.pad[idx]) {
        if (igracIspod) { g[idx] = 0; delete pc.pad[idx]; pecinaRazbij(Z, x, y + 1); if (Z.nepov <= 0) { pc.mrtav = 1.2; zicaUdaren(Z, 'Lopta te pogodila!'); Z.nepov = 2.5; } }
        else if (g[ispod] === 0) { g[ispod] = 2; g[idx] = 0; delete pc.pad[idx]; pc.pad[ispod] = 1; }
        else { g[idx] = 0; delete pc.pad[idx]; pecinaRazbij(Z, x, y); Z.bodovi += 10; }
      } else if (g[ispod] === 0 && !igracIspod) { g[ispod] = 2; g[idx] = 0; pc.pad[ispod] = 1; }
    }
  }
  zicaKlizanje(Z.zvuk, 0, Z.D, 0);
  if (pc.zem <= 0 && !Z.kraj && !Z.uc) { Z.bodovi += 800; zicaSljedeciDio(Z); }
}
function pecinaRazbij(Z, x, y) {
  var pc = Z.pc;
  ton(90, 0, 0.3, 'square', 0.18); zicaSum(Z.zvuk, 600, 100, 0.35, 0.5);
  for (var e = 0; e < 10; e++) pc.cest.push({ x: (x + 0.5) * pc.cel, y: (y + 0.5) * pc.cel, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 160, z: 0.6, c: e % 2 ? '#9aa0a6' : '#6d7278' });
}
function pecinaCrtaj(Z, c) {
  var pc = Z.pc, W = Z.W, H = Z.H;
  var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1a0e'); bg.addColorStop(1, '#120a04'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  if (!pc) return;
  var cel = pc.cel, ox = pc.ox, oy = pc.oy, C = pc.C, x, y;
  for (y = 0; y < pc.R; y++) for (x = 0; x < C; x++) {
    var t = pc.g[y * C + x], X = ox + x * cel, Y = oy + y * cel;
    if (t === 3) { c.fillStyle = '#4a4440'; c.fillRect(X, Y, cel, cel); c.fillStyle = '#5d5651'; c.fillRect(X + 2, Y + 2, cel * 0.5, cel * 0.4); c.fillStyle = '#38332f'; c.fillRect(X + cel * 0.5, Y + cel * 0.55, cel * 0.45, cel * 0.4); }
    else if (t === 1) { c.fillStyle = '#8a5a2a'; c.fillRect(X, Y, cel, cel); c.fillStyle = '#a8742f'; c.fillRect(X + cel * 0.15, Y + cel * 0.2, cel * 0.12, cel * 0.1); c.fillRect(X + cel * 0.6, Y + cel * 0.55, cel * 0.14, cel * 0.1); c.fillStyle = '#6b4220'; c.fillRect(X + cel * 0.35, Y + cel * 0.7, cel * 0.1, cel * 0.1); c.fillRect(X + cel * 0.7, Y + cel * 0.15, cel * 0.1, cel * 0.1); }
    else { c.fillStyle = '#1c120a'; c.fillRect(X, Y, cel, cel); }
    if (t === 2) {
      var r = cel * 0.44, bx = X + cel / 2, by = Y + cel / 2;
      var g = c.createRadialGradient(bx - r * 0.35, by - r * 0.4, r * 0.1, bx, by, r); g.addColorStop(0, '#d9dde2'); g.addColorStop(0.5, '#8d939a'); g.addColorStop(1, '#3d4247');
      c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.beginPath(); c.arc(bx + r * 0.2, by + r * 0.1, r * 0.35, 0.5, 2.5); c.stroke();
    }
  }
  /* pećinar */
  if (!(pc.mrtav > 0) && !(Z.nepov > 0 && Math.floor(Z.t * 12) % 2 === 0)) pecinaCovjek(c, ox + (pc.px + 0.5) * cel, oy + (pc.py + 1) * cel, cel, pc.smjer, Z.t);
  for (var i = 0; i < pc.cest.length; i++) { var q = pc.cest[i]; c.globalAlpha = Math.max(0, q.z * 2); c.fillStyle = q.c; c.fillRect(ox + q.x - 2, oy + q.y - 2, 4, 4); }
  c.globalAlpha = 1;
  /* d-pad */
  var d = pc.dp; c.globalAlpha = 0.55;
  var str = [[0, -1, '▲'], [0, 1, '▼'], [-1, 0, '◀'], [1, 0, '▶']];
  for (var s = 0; s < 4; s++) { var ax = d.x + str[s][0] * d.r * 1.4, ay = d.y + str[s][1] * d.r * 1.4; c.fillStyle = '#c9a227'; c.beginPath(); c.arc(ax, ay, d.r * 0.75, 0, 7); c.fill(); c.fillStyle = '#173d36'; c.font = 'bold ' + Math.round(d.r * 0.8) + 'px sans-serif'; var tw = c.measureText(str[s][2]).width; c.fillText(str[s][2], ax - tw / 2, ay + d.r * 0.3); }
  c.globalAlpha = 1;
  c.fillStyle = '#ffd65a'; c.font = 'bold 15px sans-serif'; var u = 'Preostalo zemlje: ' + pc.zem + ' / ' + pc.ukupno;
  c.fillText(u, 14, H - 10);
}
function pecinaCovjek(c, x, y, cel, smjer, t) {
  var k = cel / 34;
  c.save(); c.translate(x, y); c.scale(smjer * k, k);
  c.fillStyle = '#5a3d1a'; c.fillRect(-6, -10, 5, 10); c.fillRect(2, -10, 5, 10);
  c.fillStyle = '#e8b98a'; c.fillRect(-7, -2, 6, 2); c.fillRect(2, -2, 6, 2);
  c.fillStyle = '#d9871e'; c.beginPath(); c.moveTo(-9, -10); c.lineTo(9, -10); c.lineTo(7, -24); c.lineTo(-7, -24); c.fill();
  c.fillStyle = '#8a4b12'; c.fillRect(-6, -18, 3, 3); c.fillRect(2, -14, 3, 3);
  c.fillStyle = '#e8b98a'; c.beginPath(); c.arc(0, -29, 6, 0, 7); c.fill();
  c.fillStyle = '#4a2a10'; c.beginPath(); c.arc(-1, -31, 6.5, Math.PI * 0.9, Math.PI * 2.1); c.fill();
  c.fillStyle = '#000'; c.fillRect(2, -30, 1.6, 1.6);
  var mah = Math.sin(t * 8) * 0.3;
  c.save(); c.translate(7, -20); c.rotate(-0.6 + mah); c.fillStyle = '#7a4a1a'; c.fillRect(-1.5, -14, 3, 14); c.beginPath(); c.arc(0, -15, 3.5, 0, 7); c.fill(); c.restore();
  c.restore();
}
