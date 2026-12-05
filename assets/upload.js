/* ============================================================
   TPB_UPLOAD · shared upload widget (v3.4)
   ------------------------------------------------------------
   Makes every upload control fully working:
   • clicking the zone / button  → opens the hidden <input type="file">
   • dragging a file over        → highlighted drop zone
   • dropping / picking a file   → validate() then onFile(file)
   • TPB_UPLOAD.size()           → human-readable file size
   • TPB_UPLOAD.previewURL()     → instant local image preview
   • TPB_UPLOAD.validate(file, {maxMB, accept[]}) → type + size
     validation with toast feedback (Phase-4 #33/#34)
   Remove/clear lives with each zone's pending state in the page.
   ============================================================ */
window.TPB_UPLOAD = (() => {

  /* bytes → '812 B' / '24.5 KB' / '1.8 MB' */
  function size(b) {
    if (b == null || isNaN(b)) return '';
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }

  /* instant, local (object-url) preview for images; '' for other kinds */
  function previewURL(file) {
    try {
      return (file && (file.type || '').startsWith('image/')) ? URL.createObjectURL(file) : '';
    } catch (e) { return ''; }
  }

  /* type + size gate: returns true when the file may be processed */
  function validate(file, opts = {}) {
    const maxMB = opts.maxMB || 2.2;
    if (!file) return false;
    if (file.size > maxMB * 1024 * 1024) {
      const msg = (typeof TPB_I18N !== 'undefined' && TPB_I18N.DICT && TPB_I18N.DICT['ui.fileBig'])
        ? TPB_I18N.t('ui.fileBig', { a: String(maxMB) }) : 'File is too large — maximum ' + maxMB + ' MB.';
      if (typeof toast === 'function') toast(msg, 'warn');
      return false;
    }
    const accept = opts.accept || ['image/', 'application/pdf'];
    const ok = accept.some(t => (file.type || '').startsWith(t)
      || (t === '.pdf' && /\.pdf$/i.test(file.name))
      || (t === '.doc' && /\.(docx?|odt)$/i.test(file.name)));
    if (!ok) {
      const msg = (typeof TPB_I18N !== 'undefined' && TPB_I18N.DICT && TPB_I18N.DICT['ui.fileType'])
        ? TPB_I18N.t('ui.fileType') : 'File type not supported — use JPG, PNG or PDF.';
      if (typeof toast === 'function') toast(msg, 'warn');
      return false;
    }
    return true;
  }

  /* wire one zone: click anywhere (except real buttons/links) opens the
     picker; drag-over highlights; drop or change validates then delivers. */
  function attach(zone, input, onFile, opts) {
    if (!zone || !input || typeof onFile !== 'function') return;
    const pass = (f) => {
      if (f && opts && !validate(f, opts)) return;
      if (f) onFile(f);
    };

    zone.addEventListener('click', (e) => {
      if (e.target.closest('button, a, [data-view], [data-del], [data-upclear]')) return;
      input.click();
    });

    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => {
      e.preventDefault(); e.stopPropagation();
      zone.classList.add('dragging');
    }));

    ['dragleave', 'dragend', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => {
      e.preventDefault(); e.stopPropagation();
      zone.classList.remove('dragging');
      if (ev === 'drop') {
        const dt = e.dataTransfer;
        const f = dt && dt.files && dt.files[0];
        pass(f);
      }
    }));

    input.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';                       /* allow re-picking same file */
      pass(f);
    });
  }

  return { size, previewURL, validate, attach };
})();
