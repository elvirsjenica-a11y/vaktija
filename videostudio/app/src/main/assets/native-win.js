/* Most za Windows (Electron): isti window.Native kao na Androidu, ali s datotekama na disku i ffmpeg-om. */
(function () {
  'use strict';
  if (window.Native || typeof require !== 'function' || !window.process || !process.versions || !process.versions.electron) return;
  const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
  const { shell, ipcRenderer } = require('electron');
  const DIRS = { video: 'Videos', audio: 'Music', image: 'Pictures', other: 'Downloads' };
  const defDir = k => path.join(os.homedir(), DIRS[k] || 'Downloads', 'VideoStudio');
  const FF = (() => {
    const c = [path.join(process.resourcesPath || '', 'ffmpeg.exe'), path.join(__dirname || '', 'ffmpeg.exe')];
    for (const p of c) { try { if (p && fs.existsSync(p)) return p; } catch (e) { } }
    return null;
  })();
  const J = o => JSON.stringify(o);
  const outs = {}; let nid = 1, enc = null;
  function dirFor(kind, loc) {
    let l = {};
    try { l = JSON.parse(loc || '{}') || {}; } catch (e) { }
    if (l.type === 'dir' && l.uri) return l.uri;
    if (l.type === 'temp') return os.tmpdir();
    if (l.type === 'download') return defDir('other');
    return defDir(kind);
  }
  function uniq(dir, name) {
    fs.mkdirSync(dir, { recursive: true });
    let p = path.join(dir, name), n = 1;
    const ext = path.extname(name), base = name.slice(0, name.length - ext.length);
    while (fs.existsSync(p)) p = path.join(dir, `${base} (${n++})${ext}`);
    return p;
  }
  const res = f => J({ ok: true, uri: f, file: f, path: f, name: path.basename(f) });
  function codecArgs(fmt, br) {
    const k = Math.max(16, Math.round(br / 1000)) + 'k';
    switch (fmt) {
      case 'm4a': return [['-c:a', 'aac', '-b:a', k]];
      case 'aac': return [['-c:a', 'aac', '-b:a', k, '-f', 'adts']];
      case 'ogg': return [['-c:a', 'libopus', '-b:a', k], ['-c:a', 'libvorbis', '-b:a', k]];
      case 'webm': return [['-c:a', 'libopus', '-b:a', k], ['-c:a', 'libvorbis', '-b:a', k]];
      case '3gp': return [['-c:a', 'libvo_amrwbenc', '-ar', '16000', '-ac', '1', '-b:a', '23.85k'], ['-c:a', 'libopencore_amrnb', '-ar', '8000', '-ac', '1', '-b:a', '12.2k']];
      case 'amr': return [['-c:a', 'libvo_amrwbenc', '-ar', '16000', '-ac', '1', '-b:a', '23.85k', '-f', 'amr'], ['-c:a', 'libopencore_amrnb', '-ar', '8000', '-ac', '1', '-b:a', '12.2k', '-f', 'amr']];
    }
    return [[]];
  }
  window.Native = {
    platform: () => 'win',
    sdk: () => 0,
    defaultDir: k => defDir(k),
    hasSd: () => false,
    saveStart: (n, m, k) => window.Native.saveStart2(n, m, k, '{}'),
    saveStart2(name, mime, kind, loc) {
      try { const f = uniq(dirFor(kind, loc), name); const fd = fs.openSync(f, 'w'); const id = nid++; outs[id] = { fd, f }; return id; }
      catch (e) { console.error(e); return -1; }
    },
    saveChunk(id, b64) { const o = outs[id]; if (!o) return false; try { fs.writeSync(o.fd, Buffer.from(b64, 'base64')); return true; } catch (e) { return false; } },
    saveEnd(id) { const o = outs[id]; delete outs[id]; if (!o) return J({ ok: false }); try { fs.closeSync(o.fd); return res(o.f); } catch (e) { return J({ ok: false, err: String(e) }); } },
    saveCancel(id) { const o = outs[id]; delete outs[id]; if (!o) return; try { fs.closeSync(o.fd); fs.unlinkSync(o.f); } catch (e) { } },
    canEncode: () => !!FF,
    canTranscode: () => !!FF,
    encStart(fmt, sr, ch, br) {
      if (!FF) return 'Nedostaje ffmpeg.exe';
      try { const tmp = path.join(os.tmpdir(), 'vs_pcm_' + Date.now() + '.raw'); enc = { fmt, sr, ch, br, tmp, fd: fs.openSync(tmp, 'w') }; return ''; }
      catch (e) { return String(e); }
    },
    encFeed(b64) { if (!enc) return 'nema enkodera'; try { fs.writeSync(enc.fd, Buffer.from(b64, 'base64')); return ''; } catch (e) { return String(e); } },
    encFinish: (n, m) => window.Native.encFinish2(n, m, '{}'),
    encFinish2(name, mime, loc) {
      const e = enc; enc = null;
      if (!e) return J({ ok: false, err: 'nema enkodera' });
      try { fs.closeSync(e.fd); } catch (er) { }
      let out;
      try { out = uniq(dirFor('audio', loc), name); } catch (er) { return J({ ok: false, err: String(er) }); }
      let last = '';
      for (const a of codecArgs(e.fmt, e.br)) {
        const r = cp.spawnSync(FF, ['-hide_banner', '-y', '-f', 's16le', '-ar', String(e.sr), '-ac', String(e.ch), '-i', e.tmp].concat(a, [out]), { windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
        if (r.status === 0) { try { fs.unlinkSync(e.tmp); } catch (er) { } return res(out); }
        last = String(r.stderr || r.error || '').split('\n').filter(Boolean).slice(-2).join(' ');
        try { fs.unlinkSync(out); } catch (er) { }
      }
      try { fs.unlinkSync(e.tmp); } catch (er) { }
      return J({ ok: false, err: 'ffmpeg: ' + last });
    },
    encAbort() { if (enc) { try { fs.closeSync(enc.fd); fs.unlinkSync(enc.tmp); } catch (e) { } } enc = null; },
    transcode(src, name, loc, vbr) {
      let out;
      try { out = uniq(dirFor('video', loc), name); } catch (e) { setTimeout(() => window.__tc && window.__tc({ done: true, ok: false, err: String(e) }), 0); return; }
      const args = ['-hide_banner', '-y', '-i', src, '-c:v', 'libx264', '-preset', 'veryfast', '-b:v', String(Math.round((vbr || 5e6) / 1000)) + 'k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out];
      const p = cp.spawn(FF, args, { windowsHide: true });
      let tail = '';
      const total = (typeof S !== 'undefined' && S.total) || 0;
      p.stderr.on('data', d => {
        const s = String(d); tail = (tail + s).slice(-600);
        const m = /time=(\d+):(\d+):(\d+\.?\d*)/.exec(s);
        if (m && total && window.__tc) window.__tc({ p: Math.min(1, (+m[1] * 3600 + +m[2] * 60 + +m[3]) / total) });
      });
      p.on('close', code => {
        try { fs.unlinkSync(src); } catch (e) { }
        if (!window.__tc) return;
        if (code === 0) window.__tc(Object.assign({ done: true }, JSON.parse(res(out))));
        else { try { fs.unlinkSync(out); } catch (e) { } window.__tc({ done: true, ok: false, err: 'ffmpeg: ' + tail.split('\n').filter(Boolean).slice(-2).join(' ') }); }
      });
    },
    rename(uri, file, newName) {
      const p = file || uri;
      try {
        const np = path.join(path.dirname(p), newName);
        if (fs.existsSync(np)) return J({ ok: false, err: 'Datoteka s tim imenom već postoji' });
        fs.renameSync(p, np);
        return J({ ok: true, uri: np, file: np, name: newName });
      } catch (e) { return J({ ok: false, err: String(e) }); }
    },
    pickFolder() {
      const r = ipcRenderer.sendSync('pick-folder');
      setTimeout(() => window.onFolderPicked && window.onFolderPicked(r ? { ok: true, uri: r, label: r } : { ok: false }), 0);
    },
    share(uri) { try { shell.showItemInFolder(uri); } catch (e) { } },
    open(uri) { try { shell.openPath(uri); } catch (e) { } },
    keepAwake(on) { ipcRenderer.send('awake', !!on); },
    exitApp() { window.close(); },
  };
})();
