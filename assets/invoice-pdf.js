/* ============================================================
   TUTORPOINT BANGLADESH · invoice PDF engine (self-contained)
   Builds a real A4 PDF invoice / transaction slip in pure JS —
   no CDN, no dependencies, works offline. Base-14 fonts only
   (WinAnsi), so invoice text is ASCII; non-Latin characters
   (e.g. বাংলা names) are rendered as '?' — amounts and names
   typed in English always render correctly.
   ============================================================ */

const TPB_PDF = (() => {
  const PW = 595.28, PH = 841.89;           /* A4 portrait, points */
  const MX = 40;                             /* page margin */

  /* ---- standard Helvetica / Helvetica-Bold glyph widths (32..126, /1000) ---- */
  const W_HELV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const code = c => Math.min(126, Math.max(32, c.charCodeAt(0))) - 32;
  const textW = (s, size, bold) => {
    const t = bold ? W_BOLD : W_HELV;
    let w = 0;
    for (const ch of String(s)) w += t[code(ch)] || 556;
    return w * size / 1000;
  };

  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  /* invoices use base-14 fonts (WinAnsi): map common typographic chars,
     anything else outside printable ASCII → '?' */
  const ascii = s => String(s == null ? '' : s)
    .replace(/[\u00B7\u2022]/g, '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7e]/g, '?');

  const fmt2 = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------------- low-level drawing ops ---------------- */
  const o = [];
  const fill = (x, y, w, h, c) => o.push(`${c} ${x.toFixed(2)} ${(PH - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const stroke = (x, y, w, h, c, lw = 1) =>
    o.push(`${c} ${lw} w ${x.toFixed(2)} ${(PH - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  const line = (x1, y1, x2, y2, c, lw = 0.8) =>
    o.push(`${c} ${lw} w ${x1.toFixed(2)} ${(PH - y1).toFixed(2)} m ${x2.toFixed(2)} ${(PH - y2).toFixed(2)} l S`);
  const text = (s, x, y, size, c, bold = false, align) => {
    s = ascii(s);
    let tx = x;
    if (align === 'center') tx = x - textW(s, size, bold) / 2;
    if (align === 'right') tx = x - textW(s, size, bold);
    o.push(`BT ${c} /${bold ? 'F2' : 'F1'} ${size} Tf ${tx.toFixed(2)} ${(PH - y).toFixed(2)} Td (${esc(s)}) Tj ET`);
  };
  const mono = (s, x, y, size, c, align) => {
    s = ascii(s);
    let tx = x;
    const w = s.length * size * 0.6;
    if (align === 'center') tx = x - w / 2;
    if (align === 'right') tx = x - w;
    o.push(`BT ${c} /F3 ${size} Tf ${tx.toFixed(2)} ${(PH - y).toFixed(2)} Td (${esc(s)}) Tj ET`);
  };

  const C = {
    navy: '0.016 0.100 0.160 rg', navyS: '0.016 0.100 0.160 RG',
    cyan: '0.133 0.827 0.933 rg', cyanS: '0.133 0.827 0.933 RG',
    green: '0.239 0.863 0.518 rg', greenS: '0.239 0.863 0.518 RG',
    ink: '0.09 0.14 0.12 rg', gray: '0.42 0.49 0.47 rg', grayS: '0.42 0.49 0.47 RG',
    white: '1 1 1 rg', light: '0.945 0.972 0.955 rg', pale: '0.90 0.96 0.93 rg',
    band: '0.078 0.259 0.216 rg', bandS: '0.078 0.259 0.216 RG',
  };
  const RG = c => c.replace(' rg', ' RG');

  /* ---------------- invoice layout ---------------- */
  function build(d) {
    o.length = 0;
    const AMT = 'BDT ' + fmt2(d.amount);
    const ACCENT = d.method === 'Cash' ? C.green : C.cyan;

    /* header band */
    fill(0, 0, PW, 92, C.navy);
    fill(0, 92, PW, 3, ACCENT === C.green ? C.greenS : C.cyanS);
    fill(MX, 24, 48, 48, ACCENT);
    text('TP', MX + 24, 56, 21, C.white, true, 'center');
    text('TUTORPOINT BANGLADESH', 102, 40, 18, C.white, true);
    text('SMART TUTOR NETWORK', 102, 54, 8, '0.62 0.74 0.70 rg');
    text('PAYMENT INVOICE  ·  TRANSACTION SLIP', 102, 70, 9.5, ACCENT === C.green ? '0.239 0.863 0.518 rg' : '0.133 0.827 0.933 rg');
    /* PAID stamp */
    const stW = 96;
    stroke(PW - MX - stW, 30, stW, 34, C.greenS, 1.6);
    fill(PW - MX - stW + 1.2, 31.2, stW - 2.4, 31.6, C.navy);
    text(d.status || 'PAID', PW - MX - stW / 2, 52, 13, '0.239 0.863 0.518 rg', true, 'center');
    mono('TrxID ' + d.trxId, PW - MX - stW / 2, 74, 7.5, '0.62 0.74 0.70 rg', 'center');

    /* meta grid: 3 columns x 2 rows */
    let y = 118;
    const cols = [MX + 6, MX + 205, MX + 380];
    const meta = [
      ['INVOICE NO', d.invNo], ['DATE', d.dateStr], ['PAYMENT METHOD', d.method.toUpperCase()],
      ['PAID BY (SENDER)', d.sender || '—'], ['TIME', d.timeStr], ['STATUS', d.status || 'PAID'],
    ];
    meta.forEach(([k, v], i) => {
      const cx = cols[i % 3], cy = y + Math.floor(i / 3) * 34;
      text(k, cx, cy, 6.8, C.gray);
      text(v, cx, cy + 13, 10.5, C.ink, true);
    });
    line(MX, y + 66, PW - MX, y + 66, C.grayS, 0.6);

    /* parties */
    y = 206;
    const bw = (PW - MX * 2 - 14) / 2;
    [['PAID BY · GUARDIAN', d.guardian, d.guardianPhone, MX],
     ['PAID TO · TEACHER', d.tutor, d.tutorPhone, MX + bw + 14]].forEach(([hd, nm, ph, bx]) => {
      fill(bx, y, bw, 74, C.light);
      fill(bx, y, bw, 20, C.navy);
      text(hd, bx + 10, y + 13.5, 7.2, C.white, true);
      text(nm, bx + 10, y + 38, 12, C.ink, true);
      mono(ph || '+880 —', bx + 10, y + 56, 8.5, C.gray);
      stroke(bx, y, bw, 74, RG(C.grayS), 0.6);
    });

    /* line items */
    y = 308;
    const rows = [
      [`Monthly tuition fee — ${d.postTitle}`, `${d.months} month${d.months > 1 ? 's' : ''}`, AMT],
      ['TutorPoint coordination & receipt service', 'INCLUDED', 'BDT 0.00'],
    ];
    fill(MX, y, PW - MX * 2, 20, C.navy);
    text('DESCRIPTION', MX + 10, y + 13.5, 7.5, C.white, true);
    text('PERIOD', 388, y + 13.5, 7.5, C.white, true);
    text('AMOUNT', PW - MX - 10, y + 13.5, 7.5, C.white, true, 'right');
    let ty = y + 20;
    rows.forEach(([a, b, c2], i) => {
      if (i % 2 === 0) fill(MX, ty, PW - MX * 2, 26, C.light);
      text(a, MX + 10, ty + 17, 9.5, C.ink);
      text(b, 388, ty + 17, 8.5, C.gray);
      text(c2, PW - MX - 10, ty + 17, 9.5, C.ink, true, 'right');
      line(MX, ty + 26, PW - MX, ty + 26, C.grayS, 0.4);
      ty += 26;
    });
    fill(MX, ty, PW - MX * 2, 28, C.pale);
    text('TOTAL PAID', MX + 10, ty + 18.5, 10.5, C.ink, true);
    text(AMT, PW - MX - 10, ty + 18.5, 11.5, '0.02 0.45 0.28 rg', true, 'right');

    /* total band + method note */
    y = ty + 52;
    fill(MX, y, PW - MX * 2, 64, C.navy);
    fill(MX, y, 4, 64, RG(ACCENT));
    text('AMOUNT RECEIVED', MX + 18, y + 22, 7.5, '0.62 0.74 0.70 rg');
    text('BDT ' + fmt2(d.amount), MX + 18, y + 46, 17, C.white, true);
    mono(`VIA ${d.method.toUpperCase()}  ·  TRX ${d.trxId}  ·  ${d.dateStr} ${d.timeStr}`, MX + 250, y + 40, 8, '0.62 0.74 0.70 rg');

    /* notes */
    y += 90;
    const notes = [
      'This slip is generated automatically the moment the guardian completes the payment.',
      'The guardian and the teacher receive identical copies — verify the TrxID with your counterparty.',
      'Keep this invoice for your records; it is also available for download from PAYMENTS at any time.',
    ];
    text('NOTES', MX, y, 7.5, C.gray, true);
    notes.forEach((n2, i) => text('· ' + n2, MX, y + 15 + i * 13, 8.2, C.ink));

    /* signature blocks */
    y += 84;
    const sw = (PW - MX * 2 - 40) / 2;
    [['GUARDIAN SIGNATURE', d.guardian, MX], ['TEACHER SIGNATURE', d.tutor, MX + sw + 40]].forEach(([hd, nm, bx]) => {
      line(bx, y, bx + sw, y, C.grayS, 0.8);
      text(hd, bx + sw / 2, y + 14, 7, C.gray, false, 'center');
      text(nm, bx + sw / 2, y + 28, 9, C.ink, true, 'center');
    });

    /* footer */
    line(MX, PH - 64, PW - MX, PH - 64, C.grayS, 0.5);
    mono('TutorPoint Bangladesh  ·  demo build — payments are simulated locally on this device', MX, PH - 48, 6.8, C.gray);
    mono('generated ' + (d.genAt || ''), MX, PH - 38, 6.8, C.gray);
    mono('Page 1 / 1', PW - MX, PH - 43, 6.8, C.gray, 'right');

    const content = o.join('\n');
    const objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>',
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    ];
    let out = '%PDF-1.4\n';
    const offs = [];
    objs.forEach((b, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${b}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
      offs.map(x => String(x).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return out;
  }

  /* browser download: invoice PDF from a payment record */
  function downloadInvoice(pay) {
    const me = (typeof TPB_AUTH !== 'undefined') ? TPB_AUTH.name() : '';
    const prof = (typeof TPB_STORE !== 'undefined') ? (n => TPB_STORE.profile(n)) : (() => ({}));
    const doc = {
      invNo: pay.invNo || ('TPB-INV-' + String(parseInt(String(pay.id).replace(/\D/g, ''), 10)).slice(-9)),
      dateStr: new Date(pay.at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      timeStr: new Date(pay.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      method: pay.method, trxId: pay.trxId, sender: pay.sender,
      guardian: pay.guardian, tutor: pay.tutor,
      guardianPhone: prof(pay.guardian).phone, tutorPhone: prof(pay.tutor).phone,
      postTitle: pay.postTitle, months: pay.months || 1, amount: pay.amount,
      status: pay.status || 'PAID',
      genAt: new Date(pay.at).toISOString().replace('T', ' ').slice(0, 19) + ' UTC' +
        (me ? '  ·  copy: ' + me : ''),
    };
    const blob = new Blob([build(doc)], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `TutorPoint-Invoice-${doc.trxId || doc.invNo}.pdf`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }

  return { build, downloadInvoice };
})();
