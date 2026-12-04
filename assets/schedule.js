/* ============================================================
   TUTORPOINT BANGLADESH · schedule.js v1.0
   Teacher schedule — every class booked with me (as tutor),
   earliest first, with day labels and a direct link into the
   MEETING room (onlineclass.html?open=<classId>).
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!TPB_AUTH.requireAuth()) return;
  TPB_AUTH.decorate();

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const timeOf = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  function dayLabel(ts) {
    const d = new Date(ts), now = new Date();
    const day0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day0(d) - day0(now)) / 86400000);
    if (diff === 0) return T('sc.today');
    if (diff === 1) return T('sc.tomorrow');
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function myClasses() {
    const me = TPB_AUTH.name();
    return TPB_STORE.classes()
      .filter(c => TPB_STORE.isMe(c.tutor) || TPB_STORE.isMe(c.by))
      .sort((a, b) => (a.scheduledAt || 0) - (b.scheduledAt || 0));
  }

  function render() {
    const el = document.getElementById('scList');
    if (!el) return;
    const list = myClasses();
    el.innerHTML = list.length ? list.map(c => {
      const st = String(c.status || 'scheduled').toUpperCase();
      const cls = st === 'LIVE' ? 'lvl-confirmed' : st === 'ENDED' ? 'lvl-rejected' : 'lvl-pending';
      const who = c.student || c.guardian || '';
      const when = c.scheduledAt ? `${dayLabel(c.scheduledAt)} · ${timeOf(c.scheduledAt)}` : T('sc.unscheduled');
      return `<li><span class="rk">${c.scheduledAt ? timeOf(c.scheduledAt) : '—'}</span>
        <span class="nm">${esc(c.title || c.subject || 'Class')}
          <br><span class="doc-sub">${esc(when)}${who ? ' · ' + T('sc.with', { a: who }) : ''}${c.mode ? ' · ' + esc(String(c.mode).toUpperCase()) : ''}</span></span>
        <span class="sc"><span class="lvl ${cls}">${esc(st)}</span>
          <a class="mini-btn" href="onlineclass.html?open=${encodeURIComponent(c.id || '')}" style="margin-left:6px"><i data-icon="video"></i>${T('sc.openRoom')}</a></span></li>`;
    }).join('')
      : `<li><span class="rk">—</span><span class="nm" style="color:var(--dim)">${T('sc.empty')}</span></li>`;
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(el);
  }

  render();
  if (TPB_STORE.onChange) TPB_STORE.onChange(render);
});
