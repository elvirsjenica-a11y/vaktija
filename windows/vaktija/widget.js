var T = (location.search.match(/t=(\w+)/) || [0, 'sat'])[1];
var cfg = T === 'kal' ? defKal() : defSat(), times = [];
var $ = function (id) { return document.getElementById(id); };
var W = 0, H = 0, u = 1, wd = 250, hd = 110;

function rects() {
  var m = cfg.margin, gap = 6, ph = (hd - 2 * m) * cfg.hp / 100, t = (cfg.kal.on && cfg.hp < 100) ? m : (hd - ph) / 2;
  var lw = (wd - 2 * m - gap) * cfg.split / 100;
  return { L: [m, t, lw, ph], R: [m + lw + gap, t, wd - 2 * m - gap - lw, ph] };
}
function place(el, r) {
  el.style.left = r[0] * u + 'px'; el.style.top = r[1] * u + 'px'; el.style.width = r[2] * u + 'px'; el.style.height = r[3] * u + 'px';
}
function layout() {
  W = innerWidth; H = innerHeight;
  u = Math.min(W / 250, H / 110); if (T === 'kal') u = 1;
  wd = W / u; hd = H / u;
  var bg = $('bg'), b = cfg.bg;
  place(bg, [0, 0, wd, hd]);
  bg.style.background = b.cyc ? '' : rgba(b.col, b.op); bg.style.transition = 'background-color 1s linear'; bg.style.borderRadius = b.r * u + 'px';
  var panels = T !== 'kal';
  $('pl').style.display = $('pr').style.display = panels ? 'flex' : 'none';
  if (panels) {
    var r = rects();
    place($('pl'), r.L); place($('pr'), r.R);
    [['pl', cfg.L], ['pr', cfg.R]].forEach(function (p) {
      var e = $(p[0]), c = p[1];
      e.style.borderRadius = c.r * u + 'px';
      if (p[0] === 'pl' && !c.pcyc) e.style.background = rgba(c.col, c.op);
    });
    var ph = r.L[3], clockChars = cfg.sec ? 8 : 5;
    fit($('clk'), cfg.L, Math.min(ph * .6, r.L[2] * .94 / (clockChars * .6)) * cfg.L.size / 100);
    var ns = r.R[3] * .18;
    $('nm').style.fontSize = ns * u + 'px';
    fit($('cd'), cfg.R, Math.min(r.R[3] * .5, r.R[2] * .94 / (7 * .6)) * cfg.R.size / 100);
  }
  kalLayout();
}
function fit(e, c, size) {
  e.style.fontSize = size * u + 'px';
  e.style.fontFamily = '"' + c.font + '",sans-serif';
  e.style.fontWeight = c.weight; e.style.fontStyle = c.italic ? 'italic' : 'normal';
  e.style.textShadow = shadowCss(c, u);
}
function kalLayout() {
  var k = cfg.kal, e = $('kal');
  e.style.display = k.on ? 'block' : 'none';
  if (!k.on) return;
  var sw = k.s / 100 * wd, sh = sw / ASP, th = k.rot * Math.PI / 180;
  var bw = sw * Math.abs(Math.cos(th)) + sh * Math.abs(Math.sin(th)), bh = sw * Math.abs(Math.sin(th)) + sh * Math.abs(Math.cos(th));
  var f = Math.min(1, wd / bw, hd / bh); sw *= f; sh *= f;
  e.style.width = sw * u + 'px'; e.style.height = sh * u + 'px';
  var cx = k.x / 100 * wd, cy = k.y / 100 * hd;
  e.style.left = (cx - sw / 2) * u + 'px'; e.style.top = (cy - sh / 2) * u + 'px';
  e.style.transform = 'rotate(' + k.rot + 'deg)';
  e.style.opacity = k.op / 100;
  $('ks').style.opacity = k.gloss / 100;
  e.className = T === 'kal' ? 'drag' : 'nodrag';
  e.style.cursor = T === 'kal' ? 'move' : 'grab';
}
function pad(n) { return (n < 10 ? '0' : '') + n; }
function tick() {
  var now = new Date(), t = now.getTime();
  if (T !== 'kal') {
    $('clk').textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + (cfg.sec ? ':' + pad(now.getSeconds()) : '');
    var nx = null;
    for (var i = 0; i < times.length; i++) if (times[i].at > t) { nx = times[i]; break; }
    var cdTxt = '--:--', alert = false;
    if (nx) {
      var s = Math.max(0, Math.round((nx.at - t) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sc = s % 60;
      cdTxt = h > 0 ? h + ':' + pad(m) + ':' + pad(sc) : pad(m) + ':' + pad(sc);
      alert = nx.at - t <= cfg.alertMin * 60000;
      $('nm').textContent = nx.n.toUpperCase();
    } else $('nm').textContent = 'VAKTIJA';
    $('cd').textContent = cdTxt;
    $('pr').style.background = alert ? rgba(cfg.alertCol, cfg.R.op) : cfg.R.pcyc ? rgbOp(kolor(Math.floor(t / (cfg.R.pspd * 1000)) + 80), cfg.R.op) : rgba(cfg.R.col, cfg.R.op);
    if (cfg.L.pcyc) $('pl').style.background = rgbOp(kolor(Math.floor(t / (cfg.L.pspd * 1000)) + 40), cfg.L.op);
    if (cfg.bg.cyc) $('bg').style.background = rgbOp(kolor(Math.floor(t / (cfg.bg.spd * 1000))), cfg.bg.op);
    ['L', 'R'].forEach(function (k) {
      var c = cfg[k], col = c.cyc ? kolor(Math.floor(t / (c.spd * 1000)) % 200) : c.txt;
      var el = k === 'L' ? $('clk') : $('cd');
      el.style.transition = 'color 1s linear'; el.style.color = col;
      if (k === 'R') $('nm').style.color = col;
    });
  }
  var k = cfg.kal;
  $('km').style.backgroundColor = k.cyc ? kolor(Math.floor(t / (k.spd * 1000)) % 200) : kolor(k.col);
}

function save() { vk.setCfg(T, cfg); }
(function dragGlyph() {
  if (T === 'kal') return;
  var e = $('kal'), st = null;
  e.addEventListener('pointerdown', function (ev) { st = { x: ev.clientX, y: ev.clientY, kx: cfg.kal.x, ky: cfg.kal.y }; e.setPointerCapture(ev.pointerId); e.style.cursor = 'grabbing'; });
  e.addEventListener('pointermove', function (ev) {
    if (!st) return;
    cfg.kal.x = Math.max(0, Math.min(100, st.kx + (ev.clientX - st.x) / W * 100));
    cfg.kal.y = Math.max(0, Math.min(100, st.ky + (ev.clientY - st.y) / H * 100));
    kalLayout();
  });
  e.addEventListener('pointerup', function () { if (st) { st = null; e.style.cursor = 'grab'; save(); } });
  e.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    if (ev.shiftKey) cfg.kal.rot = ((Math.round(cfg.kal.rot + (ev.deltaY > 0 ? 5 : -5)) % 360) + 360) % 360;
    else cfg.kal.s = Math.max(10, Math.min(100, cfg.kal.s + (ev.deltaY > 0 ? -2 : 2)));
    kalLayout(); save();
  }, { passive: false });
})();

$('bSet').onclick = function () { vk.settings(T); };
$('bApp').onclick = function () { vk.openApp(); };
$('bX').onclick = function () { vk.closeWidget(T); };
$('bTop').onclick = function () { vk.getTop().then(function (v) { vk.setTop(!v); }); };
addEventListener('resize', layout);
vk.onCfg(function (t, c) { if (t === T) { cfg = merge(T === 'kal' ? defKal() : defSat(), c); layout(); tick(); } });
vk.onTimes(function (j) { try { times = JSON.parse(j); } catch (e) {} });
Promise.all([vk.getCfg(T), vk.getTimes()]).then(function (r) {
  if (r[0]) cfg = merge(T === 'kal' ? defKal() : defSat(), r[0]);
  try { times = JSON.parse(r[1]); } catch (e) {}
  layout(); tick(); setInterval(tick, 250);
});
