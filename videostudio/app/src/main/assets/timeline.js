/* Vremenska linija: crtanje, pomjeranje, skraćivanje, zum. */
'use strict';
const lanes = $('#lanes'), tlin = $('#tlin'), tracksEl = $('#tracks'), ruler = $('#ruler');
const ROWH = 46;
let progScroll = false;

function padX() { return lanes.clientWidth / 2; }
function setScrollFromT() {
  progScroll = true;
  lanes.scrollLeft = S.T * S.pps;
  requestAnimationFrame(() => { progScroll = false; });
}
lanes.addEventListener('scroll', () => {
  if (progScroll || S.playing || dragging) return;
  seek(lanes.scrollLeft / S.pps);
});

function packLanes(items) {
  const ends = [];
  const sorted = [...items].sort((a, b) => a.start - b.start);
  for (const it of sorted) {
    let l = ends.findIndex(e => e <= it.start + 0.001);
    if (l < 0) { l = ends.length; ends.push(0); }
    ends[l] = it.start + it._len;
    it._lane = l;
  }
  return Math.max(1, ends.length);
}

function itemLabel(list, it) {
  if (list === 'text') return it.text.split('\n')[0] || 'Tekst';
  if (it.kind === 'color') return 'Boja';
  if (it.kind === 'shape') return 'Oblik';
  if (it.kind === 'blur') return it.mode === 'pixel' ? 'Pikselizacija' : 'Zamućenje';
  if (it.kind === 'fx') { const f = PFX.find(q => q[0] === it.type); return 'Efekt: ' + (f ? f[1] : ''); }
  if (it.kind === 'frame') { const f = FRAMES.find(q => q[0] === it.style); return 'Okvir: ' + (f ? f[1] : ''); }
  if (it.kind === 'draw') return 'Crtež';
  const m = S.media[it.mid];
  return m ? m.name : 'nedostaje';
}
function itemClass(list, it) {
  if (list === 'text') return 'tx';
  if (list === 'audio') return 'au';
  if (list === 'over') return { shape: 'sh', blur: 'bl', fx: 'pf', frame: 'fr', draw: 'dr' }[it.kind] || 'ov';
  if (it.kind === 'color') return 'col';
  const m = S.media[it.mid];
  return m && m.type === 'image' ? 'im' : 'v';
}

function renderTimeline() {
  const P = S.proj;
  if (!P) return;
  const pad = padX(), pps = S.pps;
  const width = Math.max(S.total, 5) * pps + pad * 2;
  tlin.style.width = width + 'px';
  // lenjir
  let step = pps > 120 ? 1 : pps > 50 ? 2 : pps > 20 ? 5 : pps > 8 ? 10 : 30;
  let rh = '';
  for (let t = 0; t <= Math.max(S.total, 5) + step; t += step) {
    rh += `<span style="left:${pad + t * pps}px">${fmtT(t, false)}</span><i style="left:${pad + t * pps}px"></i>`;
  }
  ruler.innerHTML = rh;
  const rows = [
    ['main', 'Video', ic('film')],
    ['over', 'Slojevi', ic('layer')],
    ['text', 'Tekst', ic('text')],
    ['audio', 'Zvuk', ic('music')],
  ];
  let html = '', names = '';
  for (const [list, , icon] of rows) {
    let nl = 1;
    if (list === 'main') P.main.forEach(c => { c._lane = 0; });
    else nl = packLanes(P[list]);
    const h = nl * ROWH + 4;
    names += `<div style="height:${h}px">${icon}</div>`;
    html += `<div class="trk" data-l="${list}" style="height:${h}px">`;
    const items = P[list];
    items.forEach((it, i) => {
      const st = list === 'main' ? it._start : it.start;
      const len = list === 'main' ? it._len : it._len;
      const sel = S.sel && S.sel.id === it.id;
      const left = pad + st * pps, w = Math.max(8, len * pps);
      const m = it.mid ? S.media[it.mid] : null;
      let bg = '';
      if (m && m.thumb && list !== 'audio') bg = `background-image:url(${m.thumb});`;
      if (it.kind === 'color') bg = `background:${it.grad ? `linear-gradient(90deg,${it.color},${it.color2})` : it.color};`;
      html += `<div class="it ${itemClass(list, it)}${sel ? ' sel' : ''}" data-l="${list}" data-id="${it.id}" style="left:${left}px;width:${w}px;top:${3 + (it._lane || 0) * ROWH}px;height:${ROWH - 6}px;${bg}">`;
      if (list === 'audio' && m && m.peaks) html += `<canvas data-w="${it.id}"></canvas>`;
      const tags = (it.mid && it.speed && it.speed !== 1 ? ' · ' + it.speed + '×' : '') + (it.mute ? ' · bez zvuka' : '') + (it.fx && it.fx !== 'none' ? ' · efekt' : '') + (it.kf && it.kf.length ? ' · kretanje' : '') + (it.afx && it.afx !== 'none' ? ' · filter zvuka' : '');
      html += `<span>${esc(itemLabel(list, it))}${tags}</span>`;
      if (sel) html += `<div class="hd l" data-h="l">‹</div><div class="hd r" data-h="r">›</div>`;
      html += `</div>`;
      if (list === 'main' && i < items.length - 1) {
        const x = pad + (it._start + it._len - it._tr / 2) * pps;
        html += `<button class="trn${it.tr.type !== 'none' ? ' on' : ''}" data-tr="${it.id}" style="left:${x}px">${ic('trans')}</button>`;
      }
    });
    html += `</div>`;
  }
  tracksEl.innerHTML = html;
  $('#tlnames').innerHTML = names;
  // valni oblik zvuka
  tracksEl.querySelectorAll('canvas[data-w]').forEach(c => {
    const it = P.audio.find(a => a.id === c.dataset.w); if (!it) return;
    const m = S.media[it.mid]; if (!m || !m.peaks) return;
    const w = c.width = Math.min(4000, Math.max(8, Math.round(it._len * pps))), h = c.height = ROWH - 10;
    const x = c.getContext('2d');
    x.fillStyle = '#9ff3ea';
    for (let px = 0; px < w; px++) {
      const t = it.in + (px / pps) * (it.speed || 1);
      const v = m.peaks[Math.floor(t * 20)] || 0;
      const vh = Math.max(1, v * h * (it.vol / 100));
      x.fillRect(px, (h - vh) / 2, 1, vh);
    }
  });
  setScrollFromT();
}

/* ---------- dodir na stavke ---------- */
let dragging = null;
tracksEl.addEventListener('click', e => {
  const tb = e.target.closest('[data-tr]');
  if (tb) { select('main', tb.dataset.tr); openSheet('trans'); return; }
});
tracksEl.addEventListener('pointerdown', e => {
  const hd = e.target.closest('.hd');
  const itEl = e.target.closest('.it');
  if (!itEl) return;
  const list = itEl.dataset.l, id = itEl.dataset.id;
  const it = S.proj[list].find(x => x.id === id);
  if (!it) return;
  const isSel = S.sel && S.sel.id === id;
  if (!isSel && !hd) { // samo odabir (kad se pusti bez pomjeranja)
    const x0 = e.clientX, y0 = e.clientY;
    const up = ev => {
      window.removeEventListener('pointerup', up);
      if (Math.abs(ev.clientX - x0) < 8 && Math.abs(ev.clientY - y0) < 8) select(list, id);
    };
    window.addEventListener('pointerup', up);
    return;
  }
  e.preventDefault();
  const snap0 = JSON.parse(JSON.stringify(it));
  dragging = { list, it, mode: hd ? hd.dataset.h : 'move', x0: e.clientX, y0: e.clientY, snap: snap0, moved: false, idx: S.proj.main.indexOf(it) };
  const mv = ev => {
    const d = dragging; if (!d) return;
    const dt = (ev.clientX - d.x0) / S.pps;
    if (Math.abs(ev.clientX - d.x0) > 4) d.moved = true;
    if (!d.moved) return;
    dragApply(d, dt);
    layout();
    renderTimeline();
    syncMedia(S.T, false); reqDraw(); updTime();
  };
  const up = () => {
    window.removeEventListener('pointermove', mv);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    const d = dragging; dragging = null;
    if (d && d.moved) changed(true);
    else if (d && d.mode === 'move') openSheet();
  };
  window.addEventListener('pointermove', mv);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
});

function dragApply(d, dt) {
  const it = d.it, s = d.snap, m = it.mid ? S.media[it.mid] : null;
  const timed = m && m.type !== 'image';
  const sp = it.speed || 1;
  if (d.mode === 'move') {
    if (d.list === 'main') {
      // premještanje klipa među klipovima
      const P = S.proj, cur = P.main.indexOf(it);
      const center = s._start + s._len / 2 + dt;
      let target = 0;
      P.main.forEach((c, i) => { if (c !== it && c._start + c._len / 2 < center) target++; });
      if (target !== cur) { P.main.splice(cur, 1); P.main.splice(target, 0, it); }
    } else it.start = Math.max(0, Math.round((s.start + dt) * 20) / 20);
    return;
  }
  if (d.mode === 'l') {
    if (timed) {
      const nin = clamp(s.in + dt * sp, 0, s.out - 0.1);
      it.in = nin;
      if (d.list !== 'main') it.start = Math.max(0, s.start + (nin - s.in) / sp);
    } else {
      const nd = clamp(s.dur - dt, 0.2, 3600);
      if (d.list !== 'main') it.start = Math.max(0, s.start + (s.dur - nd));
      it.dur = nd;
    }
  } else {
    if (timed) it.out = clamp(s.out + dt * sp, s.in + 0.1, m.dur || s.out);
    else it.dur = clamp(s.dur + dt, 0.2, 3600);
  }
}

/* ---------- zum vremenske linije ---------- */
function zoomTl(f) {
  S.pps = clamp(S.pps * f, 4, 400);
  renderTimeline();
}
let pinch = null;
lanes.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    pinch = { d: Math.abs(e.touches[0].clientX - e.touches[1].clientX), pps: S.pps };
  }
}, { passive: true });
lanes.addEventListener('touchmove', e => {
  if (pinch && e.touches.length === 2) {
    e.preventDefault();
    const d = Math.abs(e.touches[0].clientX - e.touches[1].clientX);
    const np = clamp(pinch.pps * d / Math.max(20, pinch.d), 4, 400);
    if (Math.abs(np - S.pps) > 0.5) { S.pps = np; renderTimeline(); }
  }
}, { passive: false });
lanes.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; });

/* ---------- dodir na pregledu (pomjeranje teksta i slojeva) ---------- */
(function () {
  let drag = null;
  cv.addEventListener('pointerdown', e => {
    if (!S.proj || S.exporting) return;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * cv.width, y = (e.clientY - r.top) / r.height * cv.height;
    let hit = null;
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (Math.abs(x - h.cx) <= h.w / 2 + 10 && Math.abs(y - h.cy) <= h.h / 2 + 10) { hit = h; break; }
    }
    if (!hit) { if (S.sel && (S.sel.list === 'text' || S.sel.list === 'over')) select(null); return; }
    if (!S.sel || S.sel.id !== hit.id) select(hit.list, hit.id);
    const it = S.proj[hit.list].find(o => o.id === hit.id);
    if (!it) return;
    const ef = effOf(it, S.T);
    drag = { it, x0: e.clientX, y0: e.clientY, ix: ef.x, iy: ef.y, r, moved: false };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = (e.clientX - drag.x0) / drag.r.width * 100, dy = (e.clientY - drag.y0) / drag.r.height * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.5) drag.moved = true;
    let nx = Math.round((drag.ix + dx) * 10) / 10, ny = Math.round((drag.iy + dy) * 10) / 10;
    // privlačenje na sredinu
    if (Math.abs(nx - 50) < 1.5) nx = 50;
    if (Math.abs(ny - 50) < 1.5) ny = 50;
    if (drag.it.kf && drag.it.kf.length) kfSet(drag.it, S.T - drag.it.start, { x: nx, y: ny });
    else { drag.it.x = nx; drag.it.y = ny; }
    reqDraw();
  });
  const end = () => { if (drag && drag.moved) { changed(false); refreshSheet(); } drag = null; };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
})();
