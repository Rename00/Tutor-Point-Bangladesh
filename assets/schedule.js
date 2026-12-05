/* ============================================================
   TUTORPOINT BANGLADESH · schedule.js v2.0
   Class schedule management (25) + attendance (26) + progress
   reports (27) — all on real store data:
   · tutor  : add classes, reschedule, cancel, check-in/out,
              mark absent, write monthly progress reports
   · student: schedule, attendance history + rate, reports
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!TPB_AUTH.requireAuth()) return;
  TPB_AUTH.decorate();

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const timeOf = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const S = () => TPB_STORE;
  const T9 = (k, d, v) => {
    const has = (typeof TPB_I18N !== 'undefined' && TPB_I18N.DICT && TPB_I18N.DICT[k]);
    return has ? TPB_I18N.t(k, v) : (d || k);
  };

  function dayLabel(ts) {
    const d = new Date(ts), now = new Date();
    const day0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day0(d) - day0(now)) / 86400000);
    if (diff === 0) return T9('sc.today', 'Today');
    if (diff === 1) return T9('sc.tomorrow', 'Tomorrow');
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function myClasses() {
    return S().classes()
      .filter(c => S().isMe(c.tutor) || S().isMe(c.by) || S().isMe(c.student) || S().isMe(c.guardian))
      .sort((a, b) => (a.scheduledAt || 0) - (b.scheduledAt || 0));
  }

  /* students the tutor can report on = approved matches + classes */
  function myStudents() {
    const set = new Map();
    S().hiredMatches().filter(a => S().isMe(a.tutor)).forEach(a => {
      set.set(a.guardian, (a.postTitle || 'Tuition'));
    });
    S().classes().filter(c => S().isMe(c.tutor) && (c.student || c.guardian)).forEach(c => {
      if (!set.has(c.student || c.guardian)) set.set(c.student || c.guardian, c.title || c.subject || 'Class');
    });
    return [...set.entries()].map(([name, src]) => ({ name, src }));
  }

  /* ---------------- list render (tutor + student + guardian) ---------------- */
  function render() {
    const el = document.getElementById('scList');
    if (!el) return;
    const isT = TPB_AUTH.isTutor();
    const sub = document.getElementById('scSub');
    if (sub) sub.textContent = isT ? T9('sc.sub', 'classes booked with you, earliest first') : T9('sc.subStu', 'your upcoming classes');
    const list = myClasses();
    el.innerHTML = list.length ? list.map(c => {
      const st = String(c.status || 'scheduled').toUpperCase();
      const cls = st === 'LIVE' ? 'lvl-confirmed' : st === 'ENDED' ? 'lvl-rejected' : st === 'CANCELLED' ? 'lvl-rejected' : 'lvl-pending';
      const who = c.student || c.guardian || '';
      const when = c.scheduledAt ? `${dayLabel(c.scheduledAt)} · ${timeOf(c.scheduledAt)}` : T9('sc.unscheduled', 'not scheduled yet');
      const isMine = S().isMe(c.tutor) || S().isMe(c.by);
      const acts = [];
      if (isMine && st !== 'CANCELLED') {
        acts.push(`<button class="mini-btn" data-resched="${esc(c.id)}">${T9('sc.resched', 'RESCHEDULE')}</button>`);
        if (st !== 'ended') acts.push(`<button class="mini-btn ghost-mb" data-cancelcls="${esc(c.id)}">${T9('sc.cancel', 'CANCEL')}</button>`);
      }
      return `<li><span class="rk">${c.scheduledAt ? timeOf(c.scheduledAt) : '—'}</span>
        <span class="nm">${esc(c.title || c.subject || 'Class')}
          <br><span class="doc-sub">${esc(when)}${who ? ' · ' + T9('sc.with', 'with {a}', { a: who }) : ''}${c.mode ? ' · ' + esc(String(c.mode).toUpperCase()) : ''}</span></span>
        <span class="sc"><span class="lvl ${cls}">${esc(st)}</span>
          ${st !== 'CANCELLED' ? `<a class="mini-btn" href="onlineclass.html?open=${encodeURIComponent(c.id || '')}" style="margin-left:6px"><i data-icon="video"></i>${T9('sc.openRoom', 'OPEN ROOM')}</a>` : ''}
          ${acts.length ? acts.join('') : ''}</span></li>`;
    }).join('')
      : `<li><span class="rk">—</span><span class="nm" style="color:var(--dim)">${T9('sc.empty', 'No classes on the schedule yet.')}</span></li>`;
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(el);
    renderAttendance();
    renderProgress();
  }

  /* ---------------- attendance table (student view) ---------------- */
  function renderAttendance() {
    const el = document.getElementById('attBody');
    if (!el) return;
    const list = S().attendanceFor().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const rateEl = document.getElementById('attRate');
    const rate = S().attendanceRate();
    if (rateEl) rateEl.textContent = list.length ? T9('sc.rate', '{a}% attendance', { a: rate }) : '';
    el.innerHTML = list.length ? list.slice(0, 12).map(a => `
      <tr><td>${esc(a.day)}</td><td class="g">${esc(a.subject || '')}</td><td>${esc(a.tutor || '')}</td>
      <td>${esc(a.in || '—')}</td><td>${esc(a.out || '—')}</td>
      <td><span class="lvl ${a.status === 'PRESENT' ? 'lvl-confirmed' : a.status === 'LATE' ? 'lvl-pending' : 'lvl-rejected'}">${a.status}</span></td></tr>`).join('')
      : `<tr><td colspan="6" class="empty">${esc(T9('sc.noAtt', 'No attendance yet — appears when your tutor checks in.'))}</td></tr>`;
  }

  /* ---------------- progress reports (student view + tutor's saved list) ---------------- */
  function renderProgress() {
    const el = document.getElementById('pgList');
    if (!el) return;
    const mine = S().progressFor().sort((a, b) => (b.at || 0) - (a.at || 0));
    el.innerHTML = mine.length ? mine.map(r => `
      <li><span class="rk">${'★'.repeat(Math.max(1, Math.min(5, +r.stars || 3)))}</span>
        <span class="nm">${esc(r.subject || '')} · ${esc(r.month)}
          <br><span class="doc-sub">${esc(r.comment || '')}</span></span>
        <span class="sc"><span class="doc-sub">${esc(r.tutor || '')}</span></span></li>`).join('')
      : `<li><span class="rk">☆</span><span class="nm" style="color:var(--dim)">${T9('sc.noPg', 'No progress reports yet — your tutor writes them monthly.')}</span></li>`;
    /* tutor: fill the report writer's student select */
    const sel = document.getElementById('pgStudent');
    if (sel) {
      const cur = sel.value;
      const students = myStudents();
      sel.innerHTML = students.length
        ? students.map(s => `<option value="${esc(s.name)}">${esc(s.name)} — ${esc(s.src)}</option>`).join('')
        : `<option value="">${esc(T9('sc.noStudents', 'no approved students yet'))}</option>`;
      if (cur && students.some(s => s.name === cur)) sel.value = cur;
    }
  }

  /* ---------------- tutor: add class (25) ---------------- */
  const naSave = document.getElementById('naSave');
  if (naSave) naSave.addEventListener('click', () => {
    const student = document.getElementById('naStudent').value.trim();
    const subject = document.getElementById('naSubject').value.trim();
    const date = document.getElementById('naDate').value;
    const time = document.getElementById('naTime').value;
    if (!TPB_UI_KIT.check([
      { el: document.getElementById('naStudent'), msg: T9('sc.needStudent', 'Student name is required.') },
      { el: document.getElementById('naSubject'), msg: T9('sc.needSubject', 'Subject is required.') },
      { el: document.getElementById('naDate'), msg: T9('sc.needDate', 'Pick a date.') },
    ])) return;
    const when = new Date(date + 'T' + (time || '16:00') + ':00');
    if (isNaN(when.getTime())) { toast(T9('sc.badDate', 'That date/time is not valid.'), 'warn'); return; }
    const btn = naSave;
    TPB_UI_KIT.busy(btn, true, T9('ui.working', 'WORKING…'));
    const title = document.getElementById('naTitle').value.trim()
      || (subject + ' · ' + student);
    S().addClass({
      id: 'cls' + Date.now(),
      title,
      tutor: TPB_AUTH.name(), student,
      subject, mode: document.getElementById('naMode').value,
      scheduledAt: when.getTime(),
      durationMin: +document.getElementById('naDur').value || 60,
      status: 'scheduled', by: TPB_AUTH.name(),
    });
    TPB_UI_KIT.busy(btn, false);
    toast(T9('sc.added', 'Class added to the schedule — everyone invited can see it.'), 'ok', 4200);
    document.getElementById('naStudent').value = '';
    document.getElementById('naSubject').value = '';
    document.getElementById('naTitle').value = '';
    render();
  });

  /* ---------------- tutor: reschedule / cancel (25) ---------------- */
  document.getElementById('scList').addEventListener('click', (e) => {
    const rs = e.target.closest('[data-resched]');
    const cc = e.target.closest('[data-cancelcls]');
    if (rs) {
      const c = S().cls(rs.dataset.resched);
      if (!c) return;
      const input = prompt(T9('sc.reschedPrompt', 'New date & time (YYYY-MM-DD HH:MM)'), (() => {
        const d = new Date(c.scheduledAt || Date.now());
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
          + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      })());
      if (!input) return;
      const t = input.trim().replace(' ', 'T');
      const when = new Date(t.length === 16 ? t + ':00' : t);
      if (isNaN(when.getTime())) { toast(T9('sc.badDate', 'That date/time is not valid.'), 'warn'); return; }
      S().updateClass(c.id, { scheduledAt: when.getTime(), status: 'scheduled' });
      toast(T9('sc.reschedDone', 'Class rescheduled — attendees notified.'), 'ok', 4000);
      render();
    }
    if (cc) {
      const c = S().cls(cc.dataset.cancelcls);
      confirmBox(T9('sc.cancelTitle', 'Cancel this class?'),
        T9('sc.cancelMsg', { a: c ? (c.title || '') : '' }) || ('Cancel "' + (c ? c.title : 'this class') + '"? The student will be notified.'),
        T9('sc.cancelOk', 'CANCEL CLASS')).then((v) => {
          if (!v) return;
          S().setClassStatus(cc.dataset.cancelcls, 'cancelled');
          const c2 = S().cls(cc.dataset.cancelcls);
          if (c2) [c2.tutor, c2.student, c2.guardian].filter(Boolean)
            .forEach(n => S().addNotif(n, 'warn', 'nt.classCancelled', { a: c2.title || 'Class' }, 'schedule.html'));
          toast(T9('sc.cancelDone', 'Class cancelled.'), 'info');
          render();
        });
    }
  });

  /* ---------------- tutor: write progress report (27) ---------------- */
  const pgSave = document.getElementById('pgSave');
  if (pgSave) pgSave.addEventListener('click', () => {
    const student = document.getElementById('pgStudent').value;
    const subject = document.getElementById('pgSubject').value.trim();
    const month = document.getElementById('pgMonth').value;
    if (!TPB_UI_KIT.check([
      { el: document.getElementById('pgStudent'), msg: T9('sc.needStudent2', 'Pick a student — reports need approved students.') },
      { el: document.getElementById('pgSubject'), msg: T9('sc.needSubject', 'Subject is required.') },
      { el: document.getElementById('pgMonth'), msg: T9('sc.needMonth', 'Pick the report month.') },
    ])) return;
    const comment = document.getElementById('pgComment').value.trim();
    if (!comment) { toast(T9('sc.needComment', 'Write a short comment for the report.'), 'warn'); return; }
    const btn = pgSave;
    TPB_UI_KIT.busy(btn, true, T9('ui.working', 'WORKING…'));
    S().addProgress({
      student, tutor: TPB_AUTH.name(), subject, month,
      stars: +document.getElementById('pgStars').value || 3, comment,
    });
    TPB_UI_KIT.busy(btn, false);
    toast(T9('sc.pgSaved', 'Progress report saved — the student has been notified.'), 'ok', 4200);
    document.getElementById('pgComment').value = '';
    render();
  });

  render();
  if (TPB_STORE.onChange) TPB_STORE.onChange(render);
});
