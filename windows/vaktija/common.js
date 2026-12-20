/* Shared by the widget and the settings window. */
var ASP = 800 / 304;
function hsv(h, s, v) {
  var f = function (n) { var k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return 'rgb(' + Math.round(f(5) * 255) + ',' + Math.round(f(3) * 255) + ',' + Math.round(f(1) * 255) + ')';
}
/* 200 colours: 20 hues x 10 tones (from open and light to closed and dark) */
function kolor(i) {
  i = ((i % 200) + 200) % 200;
  var t = [[.25, 1], [.45, 1], [.65, 1], [.85, 1], [1, 1], [1, .85], [1, .7], [1, .55], [1, .4], [1, .28]][Math.floor(i / 20)];
  return hsv((i % 20) * 18, t[0], t[1]);
}
function rgbOp(c, op) { return c.replace('rgb(', 'rgba(').replace(')', ',' + (op / 100) + ')'); }
var FONTS = ['Arial', 'Arial Black', 'Arial Narrow', 'Calibri', 'Cambria', 'Candara', 'Century Gothic', 'Comic Sans MS',
  'Consolas', 'Constantia', 'Corbel', 'Courier New', 'Franklin Gothic Medium', 'Georgia', 'Impact', 'Lucida Console',
  'Lucida Sans Unicode', 'Palatino Linotype', 'Segoe Print', 'Segoe Script', 'Segoe UI', 'Tahoma', 'Times New Roman',
  'Trebuchet MS', 'Verdana', 'Brush Script MT', 'Monotype Corsiva', 'Bookman Old Style', 'Garamond', 'Rockwell',
  'Traditional Arabic', 'Simplified Arabic', 'Sakkal Majalla', 'Arabic Typesetting'];
var FX = ['Bez efekta', 'Meka sjena', 'Reljef', 'Bijeli sjaj', 'Zlatni sjaj', 'Neon plavi', 'Obris'];
function field(c) {
  return { col: '#1b2a3a', op: 100, r: 14, txt: '#ffffff', font: 'Arial Black', weight: 900, italic: false, fx: 1,
    depth: 0, angle: 45, dcol: '#000000', size: 100, cyc: false, spd: 2, pcyc: false, pspd: 2 };
}
function defSat() {
  var l = field(), r = field();
  r.col = '#1565d8'; r.font = 'Segoe UI'; r.weight = 700;
  return { bg: { col: '#0f1822', op: 100, r: 18, cyc: false, spd: 2 }, L: l, R: r, sec: true, split: 54, hp: 62, margin: 6,
    alertCol: '#e02424', alertMin: 5,
    kal: { on: true, x: 50, y: 83, s: 34, rot: 0, op: 100, cyc: true, col: 22, spd: 2, gloss: 60 } };
}
function defKal() {
  return { bg: { col: '#000000', op: 0, r: 0, cyc: false, spd: 2 }, L: field(), R: field(), sec: true, split: 54, hp: 62, margin: 6,
    alertCol: '#e02424', alertMin: 5, panels: false,
    kal: { on: true, x: 50, y: 50, s: 92, rot: 0, op: 100, cyc: true, col: 22, spd: 2, gloss: 60 } };
}
function merge(a, b) {
  if (!b) return a;
  for (var k in b) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) merge(a[k], b[k]);
    else a[k] = b[k];
  }
  return a;
}
function shadowCss(c, u) {
  var s = [], d = +c.depth || 0, a = (+c.angle || 0) * Math.PI / 180;
  for (var i = 1; i <= d; i++) s.push((Math.cos(a) * i * u / 2).toFixed(1) + 'px ' + (Math.sin(a) * i * u / 2).toFixed(1) + 'px 0 ' + c.dcol);
  var p = [null, '0 ' + 2 * u + 'px ' + 4 * u + 'px rgba(0,0,0,.65)', '-1px -1px 0 #fff,1px 1px 0 rgba(0,0,0,.6)',
    '0 0 ' + 7 * u + 'px #fff', '0 0 ' + 7 * u + 'px #ffc928,0 0 ' + 14 * u + 'px #ffc928',
    '0 0 ' + 5 * u + 'px #00e5ff,0 0 ' + 11 * u + 'px #00e5ff,0 0 ' + 20 * u + 'px #00e5ff',
    '-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000,1px 1px 0 #000'][c.fx | 0];
  if (p) s.push(p);
  return s.length ? s.join(',') : 'none';
}
function rgba(hex, op) {
  var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex) || [0, '00', '00', '00'];
  return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + (op / 100) + ')';
}
