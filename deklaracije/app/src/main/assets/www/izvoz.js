'use strict';
/* Izvoz: Word (.docx), PDF, PNG. Bez dodatnih biblioteka. */
const u8 = s => new TextEncoder().encode(s);
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(fajlovi) {
  const del = [], cen = []; let poz = 0;
  for (const [ime, sad] of fajlovi) {
    const n = u8(ime), b = typeof sad === 'string' ? u8(sad) : sad, k = crc(b);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x5a21, true); h.setUint32(14, k, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
    del.push(new Uint8Array(h.buffer), n, b);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x5a21, true); c.setUint32(16, k, true); c.setUint32(20, b.length, true); c.setUint32(24, b.length, true); c.setUint16(28, n.length, true); c.setUint32(42, poz, true);
    cen.push(new Uint8Array(c.buffer), n); poz += 30 + n.length + b.length;
  }
  const cv = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, fajlovi.length, true); e.setUint16(10, fajlovi.length, true); e.setUint32(12, cv, true); e.setUint32(16, poz, true);
  return new Blob([...del, ...cen, new Uint8Array(e.buffer)]);
}
const uBajte = (c, tip, q) => new Promise((ok, ne) => c.toBlob(b => b ? b.arrayBuffer().then(a => ok(new Uint8Array(a))) : ne(new Error('Slika je prevelika')), tip, q));
const esc = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const EMU = mm => Math.round(mm * 36000);

const dodatakSenke = o => (o.sn ? 3 : 0) + (o.k === 'slika' && o.gl ? o.gl * 3 : 0);
function slikaPredmeta(o, S, dok) { // predmet sam, bez okretanja; vraca {c, p}
  const p = o.k === 'art' ? RAZMAK(o) : (o.lw || 0) / 2 + dodatakSenke(o), q = Math.min(S, 3500 / Math.max(o.w + 2 * p, o.h + 2 * p)), c = platno((o.w + 2 * p) * q, (o.h + 2 * p) * q), x = c.getContext('2d');
  x.scale(q, q); crtaj(x, { ...o, x: p, y: p, ro: 0 }, q, dok); return { c, p };
}

async function docx(d, nacin, napredak) { // nacin: 'slika' | 'tekst'
  const med = [], poznato = {}; let br = 1;
  const dodajSliku = async (kljuc, f) => { if (kljuc && poznato[kljuc]) return poznato[kljuc]; const n = med.length + 1; med.push(await uBajte(f(), 'image/png')); const r = 'rId' + (n + 10); if (kljuc) poznato[kljuc] = r; return r; };
  const rot = o => o.ro ? ` rot="${Math.round(((o.ro % 360) + 360) % 360 * 60000)}"` : '';
  const pic = (rid, x, y, w, h, ro, okvir) => { const i = br++; return `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${i}" name="Slika ${i}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm${ro}><a:off x="${EMU(x)}" y="${EMU(y)}"/><a:ext cx="${EMU(w)}" cy="${EMU(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${okvir ? '<a:ln w="5400"><a:solidFill><a:srgbClr val="888888"/></a:solidFill><a:prstDash val="dash"/></a:ln>' : ''}</pic:spPr></pic:pic>`; };
  const boja = f => typeof f === 'string' ? `<a:solidFill><a:srgbClr val="${f.slice(1)}"/></a:solidFill>` : `<a:gradFill><a:gsLst>${f.g.map((b, i) => `<a:gs pos="${Math.round(100000 * i / Math.max(1, f.g.length - 1))}"><a:srgbClr val="${b.slice(1)}"/></a:gs>`).join('')}</a:gsLst><a:lin ang="${Math.round((((f.u || 0) % 360) + 360) % 360 * 60000)}" scaled="0"/></a:gradFill>`;
  const tekst = (o, z) => { // z = razmera slova
    const i = br++; let n = 0;
    const pas = o.p.map(p => {
      n = p.li === '1' ? n + 1 : 0; const mx = Math.max(...p.r.map(r => r.s), 1), rp = r => `<w:rPr><w:rFonts w:ascii="${esc((poF[r.f] || { word: r.f }).word)}" w:hAnsi="${esc((poF[r.f] || { word: r.f }).word)}" w:cs="${esc((poF[r.f] || { word: r.f }).word)}"/>${r.b ? '<w:b/>' : ''}${r.i ? '<w:i/>' : ''}${r.vs ? '<w:caps/>' : ''}${r.st ? '<w:strike/>' : ''}<w:color w:val="${(r.c || '#000000').slice(1)}"/>${r.ls ? `<w:spacing w:val="${Math.round(r.ls * z * 20)}"/>` : ''}<w:sz w:val="${Math.max(2, Math.floor(r.s * z * 2 + .05))}"/>${r.u ? '<w:u w:val="single"/>' : ''}${r.hl ? `<w:shd w:val="clear" w:color="auto" w:fill="${r.hl.slice(1)}"/>` : ''}${r.v ? `<w:vertAlign w:val="${r.v > 0 ? 'superscript' : 'subscript'}"/>` : ''}<w:lang w:val="sr-Latn-RS"/></w:rPr>`;
      const uv = p.li ? 5 * Math.max(.6, p.r[0].s / 14) : 0, tw = Math.round(uv * z * 56.7);
      return `<w:p><w:pPr>${uv ? `<w:tabs><w:tab w:val="left" w:pos="${tw}"/></w:tabs>` : ''}<w:spacing w:before="${Math.round((p.pre || 0) * z * 20)}" w:after="${Math.round((p.po || 0) * z * 20)}" w:line="${Math.round(mx * 1.2 * (p.pr || 1) * z * 20)}" w:lineRule="exact"/>${uv ? `<w:ind w:left="${tw}" w:hanging="${tw}"/>` : p.uv ? `<w:ind w:left="${Math.round(p.uv * z * 56.7)}"/>` : ''}<w:jc w:val="${{ c: 'center', r: 'right', j: 'both' }[p.al] || 'left'}"/></w:pPr>${uv ? `<w:r>${rp(p.r[0])}<w:t>${p.li === '1' ? n + '.' : esc(p.li)}</w:t><w:tab/></w:r>` : ''}${p.r.map(r => `<w:r>${rp(r)}<w:t xml:space="preserve">${esc(r.t)}</w:t></w:r>`).join('')}</w:p>`;
    }).join('');
    const u = EMU((o.ru ?? 1) * z), prov = !o.fi && !o.lw && !o.ro, vh = (prov && !o.va ? Math.max(...o.p.map(p => Math.max(...p.r.map(r => r.s)))) * PT * 1.8 * z : 0), vw = prov && o.p.every(p => !p.al || p.al === 'l') ? o.w * z * .012 : 0; // malo mesta vise, da Word ne odsece zadnji red
    return (x, y) => `<wps:wsp><wps:cNvPr id="${i}" name="Tekst ${i}"/><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm${rot(o)}><a:off x="${EMU(x)}" y="${EMU(y)}"/><a:ext cx="${EMU(o.w * z + vw)}" cy="${EMU(o.h * z + vh)}"/></a:xfrm><a:prstGeom prst="${o.rr ? 'roundRect' : 'rect'}"><a:avLst/></a:prstGeom>${o.fi ? boja(o.fi) : '<a:noFill/>'}${o.lw ? `<a:ln w="${EMU(o.lw * z)}">${boja(o.lc || '#000000')}</a:ln>` : '<a:ln><a:noFill/></a:ln>'}</wps:spPr><wps:txbx><w:txbxContent>${pas}</w:txbxContent></wps:txbx><wps:bodyPr wrap="square" lIns="${u}" tIns="${u}" rIns="${u}" bIns="${u}" anchor="${{ c: 'ctr', b: 'b' }[o.va] || 't'}"><a:noAutofit/></wps:bodyPr></wps:wsp>`;
  };
  const mozeTekst = o => o.k === 'tekst' && (o.op === undefined || o.op === 1) && !o.p.some(p => p.r.some(r => r.o || r.se));
  const sidro = (x, y, w, h, uri, sad, iza, ime) => { const i = br++; return `<w:r><w:rPr><w:noProof/></w:rPr>${uri === 'pic' ? '' : '<mc:AlternateContent><mc:Choice Requires="' + uri + '">'}<w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${1000 + i}" behindDoc="${iza ? 1 : 0}" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>${EMU(x)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>${EMU(y)}</wp:posOffset></wp:positionV><wp:extent cx="${EMU(w)}" cy="${EMU(h)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${i}" name="${esc(ime)} ${i}"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="${{ pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture', wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape', wpg: 'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup' }[uri]}">${sad}</a:graphicData></a:graphic></wp:anchor></w:drawing>${uri === 'pic' ? '' : '</mc:Choice><mc:Fallback/></mc:AlternateContent>'}</w:r>`; };
  const RES = 14; // tacaka po mm (~355 dpi)
  const strane = [];
  for (let si = 0; si < d.strane.length; si++) {
    napredak && napredak(si, d.strane.length); await new Promise(r => setTimeout(r));
    const s = d.strane[si]; let x = '';
    const poz = s.poz || {};
    if (poz.fi || poz.sara || poz.sl || (s.ef && s.ef.n) || (s.okv && s.okv.lw)) { const r = await dodajSliku('', () => slikaStrane({ ...d, strane: [{ ...s, p: [] }] }, 0, 8)); x += sidro(0, 0, d.w, d.h, 'pic', pic(r, 0, 0, d.w, d.h, ''), 1, 'Pozadina'); }
    for (const o of s.p) {
      if (o.k === 'dekl' && d.dekl[o.d]) {
        const e = d.dekl[o.d], z = o.w / e.w;
        if (nacin === 'slika' || Math.abs(o.h / o.w - e.h / e.w) > .01) { const r = await dodajSliku('d' + o.d, () => slikaStrane(e, 0, Math.min(RES * z, 4000 / Math.max(e.w, e.h)))); x += sidro(o.x, o.y, o.w, o.h, 'pic', pic(r, 0, 0, o.w, o.h, rot(o), o.rez), 0, 'Deklaracija'); continue; }
        const es = e.strane[0]; const r0 = await dodajSliku('p' + o.d, () => slikaStrane({ ...e, strane: [{ ...es, p: [] }] }, 0, Math.min(8, 2000 / Math.max(e.w, e.h))));
        let g = pic(r0, 0, 0, o.w, o.h, '', o.rez), k = 0;
        for (const q of es.p) { k++; if (mozeTekst(q)) g += tekst(q, z)(q.x * z, q.y * z); else { // ono sto viri preko ivice etikete sece se, inace bi u Wordu pokrilo susednu
          const vi = q.k === 'art' ? RAZMAK(q) : (q.lw || 0) / 2 + dodatakSenke(q), bb = okvirSvih([{ ...q, x: q.x - vi, y: q.y - vi, w: q.w + 2 * vi, h: q.h + 2 * vi }]); if (bb.x0 < 0 || bb.y0 < 0 || bb.x1 > e.w || bb.y1 > e.h) { const x0 = Math.max(0, bb.x0), y0 = Math.max(0, bb.y0), sw = Math.min(e.w, bb.x1) - x0, sh = Math.min(e.h, bb.y1) - y0; if (sw <= .05 || sh <= .05) continue; const r = await dodajSliku('o' + o.d + '_' + k, () => { const S = Math.min(RES, 3500 / Math.max(sw, sh)), c = platno(sw * S, sh * S), t = c.getContext('2d'); t.scale(S, S); t.translate(-x0, -y0); crtaj(t, q, S, e); return c; }); g += pic(r, x0 * z, y0 * z, sw * z, sh * z, ''); continue; }
          let pd = 0; const kl = 'o' + o.d + '_' + k; const f = () => { const v = slikaPredmeta(q, RES, e); return v.c; }; pd = q.k === 'art' ? RAZMAK(q) : (q.lw || 0) / 2 + dodatakSenke(q); const r = await dodajSliku(kl, f); g += pic(r, (q.x - pd) * z, (q.y - pd) * z, (q.w + 2 * pd) * z, (q.h + 2 * pd) * z, rot(q)); } }
        const W = EMU(o.w), H = EMU(o.h); x += sidro(o.x, o.y, o.w, o.h, 'wpg', `<wpg:wgp><wpg:cNvGrpSpPr/><wpg:grpSpPr><a:xfrm${rot(o)}><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H}"/><a:chOff x="0" y="0"/><a:chExt cx="${W}" cy="${H}"/></a:xfrm></wpg:grpSpPr>${g}</wpg:wgp>`, 0, 'Deklaracija');
      } else if (mozeTekst(o)) x += sidro(o.x, o.y, o.w, o.h, 'wps', tekst(o, 1)(0, 0).replace(/ ?<wps:cNvPr[^>]*>/, ''), 0, 'Tekst');
      else { const v = slikaPredmeta(o, RES, d), r = await dodajSliku('', () => v.c); x += sidro(o.x - v.p, o.y - v.p, o.w + 2 * v.p, o.h + 2 * v.p, 'pic', pic(r, 0, 0, o.w + 2 * v.p, o.h + 2 * v.p, rot(o)), 0, 'Slika'); }
    }
    strane.push(`<w:p><w:pPr>${si ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr>${x}</w:p>`);
  }
  const tw = mm => Math.round(mm * 1440 / 25.4), NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const doc = `${X}<w:document ${NS}><w:body>${strane.join('')}<w:sectPr><w:pgSz w:w="${tw(d.w)}" w:h="${tw(d.h)}"${d.w > d.h ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="284" w:right="284" w:bottom="284" w:left="284" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  return zip([
    ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', doc],
    ['word/styles.xml', X + `<w:styles ${NS.split(' ')[0]}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="sr-Latn-RS"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`],
    ['word/_rels/document.xml.rels', X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}styles" Target="styles.xml"/>${med.map((_, i) => `<Relationship Id="rId${i + 11}" Type="${RT}image" Target="media/s${i + 1}.png"/>`).join('')}</Relationships>`],
    ...med.map((b, i) => [`word/media/s${i + 1}.png`, b]),
  ]);
}

async function pdf(d, napredak) {
  const del = [], off = []; let n = 0; const pis = x => { const b = typeof x === 'string' ? u8(x) : x; del.push(b); n += b.length; }, obj = (i, ...x) => { off[i] = n; pis(i + ' 0 obj\n'); x.forEach(pis); pis('\nendobj\n'); };
  const N = d.strane.length, W = (d.w / PT).toFixed(2), H = (d.h / PT).toFixed(2); pis('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${N}/Kids[${d.strane.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`);
  for (let i = 0; i < N; i++) {
    napredak && napredak(i, N); await new Promise(r => setTimeout(r));
    const Sp = Math.min(300 / 25.4, 4200 / Math.max(d.w, d.h)), c = d.crtez ? d.crtez(i, Sp) : slikaStrane(d, i, Sp), b = await uBajte(c, 'image/jpeg', .95), k = 3 + i * 3, s = `q ${W} 0 0 ${H} 0 0 cm /S Do Q`;
    obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</S ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`);
    obj(k + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`, b, '\nendstream');
    obj(k + 2, `<</Length ${s.length}>>stream\n${s}\nendstream`); c.width = c.height = 1;
  }
  const x = n, m = 3 + N * 3; pis(`xref\n0 ${m}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${m}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(del, { type: 'application/pdf' });
}
