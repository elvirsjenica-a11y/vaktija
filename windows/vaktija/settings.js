var T = (location.search.match(/t=(\w+)/) || [0, 'sat'])[1];
var cfg = T === 'kal' ? defKal() : defSat(), tab = T === 'kal' ? 'kal' : 'bg';
var $ = function (id) { return document.getElementById(id); };
var F = $('f'), timer = null;

function save() { vk.setCfg(T, cfg); preview(); }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function row(label, ctl, v) { var r = el('div', 'r'); r.appendChild(el('label', 0, label)); r.appendChild(ctl); if (v) r.appendChild(v); F.appendChild(r); return r; }
function head(t) { F.appendChild(el('h4', 0, t)); }
function num(label, o, k, min, max, step) {
  var i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step || 1; i.value = o[k];
  var v = el('span', 'v', o[k]);
  i.oninput = function () { o[k] = +i.value; v.textContent = i.value; save(); };
  row(label, i, v);
}
function chk(label, o, k, after) {
  var i = el('input'); i.type = 'checkbox'; i.checked = !!o[k];
  i.onchange = function () { o[k] = i.checked; save(); if (after) build(); };
  row(label, i);
}
function sel(label, o, k, opts, numeric) {
  var s = el('select');
  opts.forEach(function (x, n) { var op = el('option', 0, x); op.value = numeric ? n : x; s.appendChild(op); });
  s.value = o[k];
  s.onchange = function () { o[k] = numeric ? +s.value : s.value; save(); };
  row(label, s);
}
function fontSel(label, o, k) {
  var i = el('input'); i.type = 'text'; i.value = o[k]; i.setAttribute('list', 'fl'); i.style.flex = 1;
  i.onchange = function () { o[k] = i.value; save(); };
  row(label, i);
  if (!$('fl')) { var d = el('datalist'); d.id = 'fl'; FONTS.forEach(function (f) { var op = el('option'); op.value = f; d.appendChild(op); }); document.body.appendChild(d); }
}
var THEME = ['#ffffff', '#000000', '#e7e6e6', '#44546a', '#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47'];
var STD = ['#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0'];
function mixc(h, m) {
  var a = Math.abs(m), to = m >= 0 ? 255 : 0, n = parseInt(h.slice(1), 16);
  var c = [n >> 16, (n >> 8) & 255, n & 255].map(function (x) { return Math.round(x * (1 - a) + to * a); });
  return '#' + c.map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
}
function col(label, o, k) {
  var box = el('div'), cur = el('input'); cur.type = 'color'; cur.value = o[k];
  var pal = el('div', 'pal');
  [0, .8, .6, .4, -.25, -.5].forEach(function (m) { THEME.forEach(function (c) { add(m ? mixc(c, m) : c); }); });
  STD.forEach(add);
  function add(c) {
    var i = el('i'); i.style.background = c; i.title = c;
    i.onclick = function () { o[k] = c; cur.value = c; save(); };
    pal.appendChild(i);
  }
  cur.oninput = function () { o[k] = cur.value; save(); };
  box.appendChild(cur); box.appendChild(pal); box.style.flex = 1;
  row(label, box);
}
function k100(label, o, k) {
  var pal = el('div', 'pal k100');
  for (var n = 0; n < 200; n++) (function (n) {
    var i = el('i'); i.style.background = kolor(n); if (o[k] === n) i.className = 'sel';
    i.onclick = function () { o[k] = n; o.cyc = false; save(); build(); };
    pal.appendChild(i);
  })(n);
  F.appendChild(el('div', 'note', label)); F.appendChild(pal);
}
function fieldUI(c, name, clock) {
  head(name);
  chk('Mijenjanje boje polja (200 boja)', c, 'pcyc', true);
  if (c.pcyc) num('Brzina polja (sekundi po boji)', c, 'pspd', 1, 10); else col('Boja polja', c, 'col'); num('Jačina polja', c, 'op', 0, 100); num('Zaobljenost', c, 'r', 0, 60);
  head(name + ': slova');
  fontSel('Font (iz Windowsa)', c, 'font');
  sel('Debljina', c, 'weight', ['100', '300', '400', '500', '700', '900']);
  chk('Kosa slova', c, 'italic'); num('Veličina slova (%)', c, 'size', 40, 200);
  chk('Mijenjanje boja slova (200 boja, svjetluca)', c, 'cyc', true);
  if (c.cyc) num('Brzina (sekundi po boji)', c, 'spd', 1, 10); else col('Boja slova', c, 'txt');
  sel('Efekat', c, 'fx', FX, true);
  num('3D dubina', c, 'depth', 0, 24); num('3D ugao (°)', c, 'angle', 0, 359); col('Boja 3D dubine', c, 'dcol');
}
var TABS = { bg: 'Pozadina', L: 'Sat', R: 'Odbrojavanje', al: 'Upozorenje', lay: 'Raspored', kal: 'Kaligrafija' };
function build() {
  var tb = $('tabs'); tb.innerHTML = '';
  Object.keys(TABS).forEach(function (k) {
    if (T === 'kal' && k !== 'kal') return;
    var b = el('button', k === tab ? 'on' : '', TABS[k]); b.onclick = function () { tab = k; build(); }; tb.appendChild(b);
  });
  var y = window.scrollY; F.innerHTML = '';
  if (tab === 'bg') { head('Pozadina vidžeta'); chk('Mijenjanje boje pozadine (200 boja)', cfg.bg, 'cyc', true); if (cfg.bg.cyc) num('Brzina (sekundi po boji)', cfg.bg, 'spd', 1, 10); else col('Boja', cfg.bg, 'col'); num('Jačina (0 = providno)', cfg.bg, 'op', 0, 100); num('Zaobljenost', cfg.bg, 'r', 0, 80); }
  if (tab === 'L') { chk('Prikaži sekunde', cfg, 'sec'); fieldUI(cfg.L, 'Polje sata', true); }
  if (tab === 'R') fieldUI(cfg.R, 'Polje odbrojavanja', false);
  if (tab === 'al') { head('Upozorenje prije namaza'); num('Minuta prije namaza', cfg, 'alertMin', 1, 30); col('Boja polja u upozorenju (umjesto crvene)', cfg, 'alertCol'); F.appendChild(el('div', 'note', 'Poslije nastupa namaza polje se vraća na svoju boju.')); }
  if (tab === 'lay') { head('Raspored'); num('Širina sata naspram odbrojavanja (%)', cfg, 'split', 30, 70); num('Visina polja (%)', cfg, 'hp', 40, 100); num('Razmak sa strana', cfg, 'margin', 0, 30);
    F.appendChild(el('div', 'note', 'Veličinu vidžeta mijenjate povlačenjem ruba prozora, a mjesto povlačenjem vidžeta mišem.')); }
  if (tab === 'kal') {
    var k = cfg.kal; head('Kaligrafija La ilahe illallah');
    chk('Prikaži kaligrafiju', k, 'on'); chk('Mijenjanje boja (200 boja)', k, 'cyc', true);
    if (k.cyc) num('Brzina (sekundi po boji)', k, 'spd', 1, 10); else k100('Boja natpisa. Redovi: otvorene, svijetle, sjajne, zatvorene, tamne', k, 'col');
    num('Lijevo – desno (%)', k, 'x', 0, 100); num('Gore – dolje (%)', k, 'y', 0, 100); num('Veličina (%)', k, 's', 10, 100);
    num('Okretanje (°)', k, 'rot', 0, 359); num('Jačina boje (%)', k, 'op', 10, 100); num('Sjaj (%)', k, 'gloss', 0, 100);
    F.appendChild(el('div', 'note', T === 'kal' ? 'Veličinu mijenjate i povlačenjem ruba prozora, a mjesto povlačenjem natpisa.' : 'U vidžetu natpis možete povući mišem, točkić miša ga uvećava, a Shift + točkić ga okreće.'));
  }
  var b = el('div', 'btns', '<button id="rs">Vrati početno</button>'); F.appendChild(b);
  $('rs').onclick = function () { cfg = T === 'kal' ? defKal() : defSat(); save(); build(); };
  window.scrollTo(0, y);
}
function preview() { return;
  var c = $('cv'), g = c.getContext('2d'); g.clearRect(0, 0, 360, 110);
  g.fillStyle = '#2b3440'; g.fillRect(0, 0, 360, 110);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '12px Segoe UI'; g.textAlign = 'center';
  g.fillText('Pogledajte vidžet na radnoj površini: promjene se vide odmah.', 180, 60);
}
vk.onCfg(function (t, c) { if (t === T) { cfg = merge(T === 'kal' ? defKal() : defSat(), c); build(); } });
vk.getCfg(T).then(function (c) { if (c) cfg = merge(T === 'kal' ? defKal() : defSat(), c); build(); preview(); });
