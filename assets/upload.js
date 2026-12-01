/* ============================================================
   TPB_UPLOAD · shared upload widget (v3.2)
   ------------------------------------------------------------
   Makes every upload control fully working:
   • clicking the zone / button  → opens the hidden <input type="file">
   • dragging a file over        → highlighted drop zone
   • dropping / picking a file   → onFile(file) fires
   • TPB_UPLOAD.size()           → human-readable file size
   • TPB_UPLOAD.previewURL()     → instant local image preview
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

  /* wire one zone: click anywhere (except real buttons/links) opens the
     picker; drag-over highlights; drop or change delivers the file. */
  function attach(zone, input, onFile) {
    if (!zone || !input || typeof onFile !== 'function') return;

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
        if (f) onFile(f);
      }
    }));

    input.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';                       /* allow re-picking same file */
      if (f) onFile(f);
    });
  }

  return { size, previewURL, attach };
})();
