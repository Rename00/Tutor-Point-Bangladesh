/* ============================================================
   TUTORPOINT BANGLADESH · role dashboard widgets (v2.0)
   100% REAL STORE DATA — the old mock object is gone. Every
   widget renders from TPB_STORE collections and every action
   writes back to the store (approvals, check-in/out, lesson
   logs, homework, applications) and syncs to all open tabs.
   Empty collections show consistent empty states — nothing is
   invented anywhere.
   ============================================================ */
(function () {

  /* ================== helpers ================== */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => (typeof tk === 'function' ? tk(n) : '৳' + Number(n || 0).toLocaleString('en-IN'));
  const chip = (st) => ({
    PRESENT: 'lvl-confirmed', PAID: 'lvl-confirmed', APPROVED: 'lvl-confirmed', HIRED: 'lvl-confirmed',
    LIVE: 'lvl-confirmed', DONE: 'lvl-confirmed', OPEN: 'lvl-confirmed',
    LATE: 'lvl-pending', PENDING: 'lvl-pending', SCHEDULED: 'lvl-pending',
    ABSENT: 'lvl-rejected', REJECTED: 'lvl-rejected', CLOSED: 'lvl-rejected',
  }[String(st || '').toUpperCase()] || 'lvl-pending');
  const T9 = (k, d, v) => {
    const has = (typeof TPB_I18N !== 'undefined' && TPB_I18N.DICT && TPB_I18N.DICT[k]);
    return has ? TPB_I18N.t(k, v) : (d || k);
  };
  const emptyBox = (icon, text) => (typeof TPB_UI_KIT !== 'undefined')
    ? TPB_UI_KIT.emptyBox(icon, text) : `<div class="empty">${esc(text)}</div>`;
  const dayLabel = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const hm = (ts) => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const panel = (title, note, body, cls) => `
    <div class="panel dw-panel${cls ? ' ' + cls : ''}">
      <div class="panel-head"><h2>${title}</h2>${note ? `<span class="p-note">${note}</span>` : ''}</div>
      ${body}
    </div>`;
  const tile = (label, icon, big, small, color) => `
    <div class="dw-tile"><label>${label}</label><b${color ? ` style="color:${color}"` : ''}><i data-icon="${icon}"></i>${big}</b><small>${small}</small></div>`;

  const store = () => TPB_STORE;

  /* ================== GUARDIAN ================== */
  /* a "child card" = one APPROVED hire (tutor + tuition). All attendance,
     remarks and progress flow from the tutor's own entries for that tuition. */
  function guardianHires() {
    return store().hiredMatches().filter(a => store().isMe(a.guardian));
  }
  function guardianPanels(hire) {
    const me = TPB_AUTH.name();
    /* sessions, remarks and progress = everything logged FOR this student —
       the guardian cares about their child's data regardless of which tutor */
    const att = store().attendanceFor(me);
    const logs = store().logsFor(me);
    const progress = store().progressFor(me);
    const pays = store().myPayments();
    const dueList = store().unpaidHires().filter(a => store().isMe(a.guardian));
    const due = dueList.reduce((n, a) => n + (a.exp || a.amount || 0), 0);

    /* 1 · active tutors + this month's logged classes */
    const nowM = store().dayKey().slice(0, 7);
    const monthDone = store().attendanceFor(me).filter(a => (a.day || '').startsWith(nowM) && a.status !== 'ABSENT').length;
    const pct = Math.min(100, Math.round(100 * monthDone / 12));
    const p1 = panel('◈ ACTIVE TUTORS & MONTHLY CLASSES', hire ? esc(hire.tutor) : '', `
      <div class="dw-big"><b>${monthDone}</b><span>/ 12 CLASSES THIS MONTH</span></div>
      <div class="pbar-row"><span class="lb">DONE</span><div class="pbar"><div class="pfill" style="width:${pct}%"></div></div><span class="vl">${pct}%</span></div>
      <div class="th-list">${guardianHires().map((h) => `
        <div class="th-item">
          <div class="avatar cyan"><i data-icon="user"></i></div>
          <div class="th-mid"><div class="th-name">${esc(h.tutor)}</div>
          <div class="th-sub">${esc(h.postTitle)} · since ${dayLabel(h.created || Date.now())}</div></div>
          <div class="th-side"><span class="dw-rate">${money(h.exp || h.amount || 0)}/mo</span></div>
        </div>`).join('') || emptyBox('user', T9('dw.noHires', 'No hired tutors yet — approve an application to start a tuition.'))}</div>`);

    /* 2 · payment due & receipts (real payments only) */
    const p2 = panel('◈ PAYMENT DUE & RECEIPTS', 'bKash · NAGAD · ROCKET', `
      <div class="dw-payrow">
        <div class="dw-due"><span>MONTHLY DUE</span><b>${money(due)}</b><small>${dueList.length} UNPAID HIRE${dueList.length === 1 ? '' : 'S'}</small></div>
        <a class="btn primary" href="payments.html" id="payNowBtn"><i data-icon="banknote"></i><span>PAY NOW</span></a>
      </div>
      <div class="dw-slips">${pays.slice(0, 4).map((s) => `
        <div class="dw-slip"><i data-icon="file"></i><span class="dw-slip-txn">${esc(s.trxId || s.id)}</span>
        <span class="dw-slip-meta">${esc(s.method || '')} · ${dayLabel(s.at || Date.now())}</span><b>${money(s.amount)}</b></div>`).join('') || emptyBox('file', T9('dw.noSlips', 'No payments recorded yet.'))}</div>`);

    /* 3 · application & demo tracker — REAL approve / reject */
    const myPosts = store().posts().filter(p => store().isMe(p.guardian));
    const apps = [];
    myPosts.forEach(p => store().appsForPost(p.id).forEach(a => apps.push({ ...a, post: p })));
    apps.sort((a, b) => (b.created || 0) - (a.created || 0));
    const pend = apps.filter(a => a.status === 'PENDING').length;
    const p3 = panel('◈ TUTOR APPLICATIONS', pend + ' pending', apps.length ? apps.map((a) => {
      const acts = a.status === 'PENDING'
        ? `<button class="mini-btn" data-gok="${a.id}">APPROVE</button>
           <button class="mini-btn ghost-mb" data-gno="${a.id}">REJECT</button>`
        : a.status === 'APPROVED' ? '<span class="lvl lvl-confirmed">HIRED ✓</span>' : '<span class="lvl lvl-rejected">DECLINED</span>';
      return `
      <div class="dw-app">
        <div class="avatar amber"><i data-icon="user"></i></div>
        <div class="th-mid"><div class="th-name">${esc(a.tutor)} <span class="lvl ${chip(a.status)}">${a.status}</span></div>
        <div class="th-sub">${esc(a.postTitle || '')} · asked ${money(a.exp || 0)}/mo</div></div>
        <div class="dw-app-acts">${acts}</div>
      </div>`;
    }).join('') : emptyBox('badge', T9('dw.noApps', 'No applications yet — publish a tuition post and teachers will apply.')));

    /* 4 · attendance & session log (tutor check-in/out) */
    const p4 = panel('◈ ATTENDANCE & SESSION LOG', att.length + ' sessions', `
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>DATE</th><th>TUTOR</th><th>SUBJECT</th><th>IN</th><th>OUT</th><th>STATUS</th></tr></thead>
        <tbody>${att.slice(0, 8).map((a) => `<tr>
          <td>${esc(a.day)}</td><td>${esc(a.tutor)}</td><td class="g">${esc(a.subject || '')}</td>
          <td>${esc(a.in || '—')}</td><td>${esc(a.out || '—')}</td>
          <td><span class="lvl ${chip(a.status)}">${a.status}</span></td></tr>`).join('')
        || `<tr><td colspan="6" class="empty">${esc(T9('dw.noAtt', 'No sessions logged yet — appears when the tutor checks in.'))}</td></tr>`}</tbody>
      </table></div>`, 'dw-wide');

    /* 5 · tutor remarks, homework & progress reports */
    const remarks = logs.map((l) => `
      <div class="dw-remark">
        <div class="dw-remark-top"><span class="dw-rt"><i data-icon="star"></i>${esc(l.tutor)} · ${esc(l.subject || '')}</span><span class="dw-rat">${dayLabel(l.at).toUpperCase()}</span></div>
        ${l.topics ? `<p>${esc(l.topics)}</p>` : ''}
        ${l.hw ? `<div class="dw-hw"><i data-icon="book"></i><span><b>HOMEWORK:</b> ${esc(l.hw)}</span></div>` : ''}
      </div>`).join('');
    const p5 = panel('◈ TUTOR REMARKS & PROGRESS', progress.length + ' reports', (remarks || progress || '').length ? remarks + progress.map((r) => `
      <div class="dw-remark">
        <div class="dw-remark-top"><span class="dw-rt"><i data-icon="chart"></i>PROGRESS · ${esc(r.subject || '')} · ${esc(r.month)}</span><span class="dw-rat">${'★'.repeat(+r.stars || 0)}</span></div>
        <p>${esc(r.comment || '')}</p>
      </div>`).join('') : emptyBox('star', T9('dw.noRemarks', 'No tutor remarks yet — lesson notes from your tutors appear here.')), 'dw-wide');

    return p1 + p2 + p3 + p4 + p5;
  }

  function renderGuardian(host) {
    const hires = guardianHires();
    const S = window.__dwG || { idx: 0 };
    window.__dwG = S;
    if (S.idx >= hires.length) S.idx = 0;
    const hire = hires[S.idx] || null;
    const sw = hires.length > 1 ? `
      <div class="child-switcher" id="childSwitcher">
        <button class="cs-btn" id="csBtn" aria-haspopup="listbox" aria-expanded="false">
          <span class="cs-av">${esc((hire ? hire.tutor : 'A').charAt(0))}</span>
          <span class="cs-name"><b>${esc(hire ? hire.tutor : 'ALL')}</b><small>${esc(hire ? hire.postTitle : 'overview')}</small></span>
          <i data-icon="chev"></i>
        </button>
        <div class="cs-menu" role="listbox" aria-label="Tuitions">
          <button class="cs-item${S.idx === -1 ? ' on' : ''}" data-ci="-1" role="option">ALL TUITIONS</button>
          ${hires.map((h, i) => `
          <button class="cs-item${i === S.idx ? ' on' : ''}" data-ci="${i}" role="option">
            <span class="cs-av sm">${esc(h.tutor.charAt(0))}</span>
            <span class="cs-name"><b>${esc(h.tutor)}</b><small>${esc(h.postTitle)}</small></span>
          </button>`).join('')}
        </div>
      </div>` : '';
    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ GUARDIAN COMMAND CENTER</h2>
        <span class="dw-sub">Live data from your posts, approvals, payments and tutors' session logs</span></div>
        ${sw}
      </div>
      <div class="dw-grid">${guardianPanels(hire)}</div>`;

    const swEl = host.querySelector('#childSwitcher');
    if (swEl) {
      swEl.querySelector('#csBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        const open = swEl.classList.toggle('open');
        swEl.querySelector('#csBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      swEl.querySelectorAll('.cs-item').forEach((b) => b.addEventListener('click', () => {
        S.idx = Number(b.dataset.ci);
        renderGuardian(host);
      }));
      const close = (e) => { if (!swEl.contains(e.target)) swEl.classList.remove('open'); };
      const escKey = (e) => { if (e.key === 'Escape') swEl.classList.remove('open'); };
      document.addEventListener('click', close);
      document.addEventListener('keydown', escKey);
      window.__dwGcleanup = () => {
        document.removeEventListener('click', close);
        document.removeEventListener('keydown', escKey);
      };
    }
    host.addEventListener('click', (e) => {
      const ok = e.target.closest('[data-gok]');
      const no = e.target.closest('[data-gno]');
      if (ok) {
        const btn = ok;
        TPB_UI_KIT.busy(btn, true, '…');
        store().approveApp(ok.dataset.gok);
        TPB_UI_KIT.busy(btn, false);
        toast(T9('dw.approvedToast', 'Application approved — chat unlocked.'), 'ok', 4200);
      }
      if (no) {
        const app = store().apps().find(x => x.id === no.dataset.gno);
        confirmBox(T9('dw.rejectTitle', 'Reject application?'),
          T9('dw.rejectMsg', 'Reject ' + (app ? app.tutor : 'this application') + '? They will be notified.', { a: app ? app.tutor : '' }),
          T9('dw.rejectOk', 'REJECT')).then((v) => {
            if (!v) return;
            store().setAppStatus(no.dataset.gno, 'REJECTED');
            toast(T9('dw.rejectedToast', 'Application rejected.'), 'info', 3800);
          });
      }
    });
  }

  /* ================== TEACHER ================== */
  function renderTutor(host) {
    const me = TPB_AUTH.name();
    const cls = store().myClasses().filter(c => store().isMe(c.tutor) || store().isMe(c.by))
      .sort((a, b) => (a.scheduledAt || 0) - (b.scheduledAt || 0));
    const att = store().attendanceFor(me);
    const nowM = store().dayKey().slice(0, 7);
    const monthDone = att.filter(a => (a.day || '').startsWith(nowM) && a.status !== 'ABSENT').length;
    const posts = store().visiblePosts()
      .filter(p => !store().isMe(p.guardian) && !store().myApps().some(a => a.postId === p.id))
      .slice(0, 3);
    const apps = store().myApps();
    const pays = store().myPayments();
    const totalEarn = pays.reduce((n, p) => n + (p.amount || 0), 0);
    const pendingEarn = store().unpaidHires().reduce((n, a) => n + (a.exp || a.amount || 0), 0);
    const myClsLogs = cls;

    /* 1 · active tuitions tiles */
    const wpct = Math.min(100, Math.round(100 * monthDone / 16));
    const p1 = panel('◈ ACTIVE TUITIONS & COMPLETED CLASSES', 'this month', `
      <div class="dw-tiles">
        ${tile('ACTIVE TUITIONS', 'briefcase', store().hiredMatches().filter(a => store().isMe(a.tutor)).length, 'approved hires')}
        ${tile('SESSIONS · THIS MONTH', 'calendar', monthDone, 'from check-ins')}
        ${tile('COMPLETED CLASSES', 'check', cls.filter(c => c.status === 'ended').length, 'all students')}
      </div>
      <div class="pbar-row"><span class="lb">MONTH GOAL</span><div class="pbar"><div class="pfill" style="width:${wpct}%"></div></div><span class="vl">${wpct}%</span></div>`);

    /* 2 · today's & upcoming classes + REAL check-in / check-out */
    const p2 = panel("◈ TODAY'S & UPCOMING CLASSES", 'check in / out logs attendance', cls.slice(0, 5).map((c) => {
      const rec = att.find(a => a.classId === c.id && a.day === store().dayKey());
      const isOnline = String(c.mode).toLowerCase() === 'online';
      let chipHtml, acts;
      if (c.status === 'ended' || (rec && rec.out)) {
        chipHtml = `<span class="lvl lvl-confirmed">DONE · ${esc(rec ? rec.in : '')}–${esc(rec ? rec.out : '')}</span>`;
        acts = `<a class="mini-btn ghost-mb" href="onlineclass.html?open=${encodeURIComponent(c.id)}"><i data-icon="video"></i>REOPEN</a>`;
      } else if (rec && rec.in) {
        chipHtml = `<span class="lvl lvl-demo">CHECKED IN · ${esc(rec.in)}</span>`;
        acts = `<a class="mini-btn" href="onlineclass.html?open=${encodeURIComponent(c.id)}"><i data-icon="video"></i>JOIN</a>
          <button class="mini-btn" data-co="${c.id}">CHECK OUT</button>`;
      } else {
        chipHtml = `<span class="lvl lvl-pending">SCHEDULED</span>`;
        acts = `<a class="mini-btn" href="onlineclass.html?open=${encodeURIComponent(c.id)}"><i data-icon="video"></i>${isOnline ? 'JOIN' : 'START'}</a>
          <button class="mini-btn" data-ci="${c.id}">CHECK IN</button>`;
      }
      const who = c.student || c.guardian || '';
      return `
      <div class="dw-cls">
        <span class="dw-cls-time">${c.scheduledAt ? hm(c.scheduledAt) : '—'}</span>
        <div class="th-mid"><div class="th-name">${esc(c.title || c.subject || 'Class')} ${chipHtml}</div>
        <div class="th-sub">${esc(who)} · ${esc(String(c.mode || '').toUpperCase())}</div></div>
        <div class="dw-app-acts">${acts}</div>
      </div>`;
    }).join('') || emptyBox('video', T9('dw.noCls', 'No classes scheduled yet — approved applications create classes automatically.')), 'dw-wide');

    /* 3 · matched tuitions from the real board + REAL apply */
    const p3 = panel('◈ MATCHED TUITIONS · LIVE BOARD', 'open posts', posts.map((m) => `
      <div class="dw-cls">
        <div class="th-mid"><div class="th-name">${esc(m.title || 'Tuition post')}</div>
        <div class="th-sub">${esc(m.area || '')}${m.up ? ', ' + esc(m.up) : ''} · ${m.days || 3} days/wk</div></div>
        <span class="dw-rate">${money(m.pay)}/mo</span>
        <button class="mini-btn" data-apply="${m.id}">APPLY</button>
      </div>`).join('') || emptyBox('briefcase', T9('dw.noMatch', 'No open posts right now — check FIND TUITIONS for the full board.')));

    /* 4 · application status tracker (real) */
    const cnt = (s) => apps.filter(a => a.status === s).length;
    const p4 = panel('◈ APPLICATION STATUS TRACKER', apps.length + ' total', `
      <div class="dw-apps-legend">
        <span class="lvl lvl-pending">PENDING · ${cnt('PENDING')}</span>
        <span class="lvl lvl-confirmed">APPROVED · ${cnt('APPROVED')}</span>
        <span class="lvl lvl-rejected">REJECTED · ${cnt('REJECTED')}</span>
      </div>
      ${apps.slice(0, 4).map((a) => `
      <div class="dw-cls">
        <div class="th-mid"><div class="th-name">${esc(a.postTitle || 'Tuition')} <span class="lvl ${chip(a.status)}">${a.status}</span></div>
        <div class="th-sub">guardian ${esc(a.guardian || '')}</div></div>
        <a class="mini-btn ghost-mb" href="my-tuitions.html">DETAILS</a>
      </div>`).join('') || emptyBox('badge', T9('dw.noMyApps', 'You have not applied anywhere yet.'))}`);

    /* 5 · earnings & payout (real payments) */
    const p5 = panel('◈ EARNINGS & PAYOUT SUMMARY', 'from recorded payments', `
      <div class="dw-tiles">
        ${tile('TOTAL EARNED', 'banknote', money(totalEarn), 'lifetime on TutorPoint')}
        ${tile('PENDING PAYOUT', 'wallet', money(pendingEarn), 'unpaid hires', 'var(--warn)')}
        ${tile('PAYMENTS RECORDED', 'file', pays.length, 'slips issued')}
      </div>
      <div class="dw-logs-h">RECENT PAYMENTS</div>
      ${pays.slice(0, 4).map((h) => `
      <div class="dw-slip"><i data-icon="wallet"></i><span class="dw-slip-txn">${esc(h.trxId || h.id)}</span>
      <span class="dw-slip-meta">${esc(h.method || '')} · ${dayLabel(h.at || Date.now())}</span><b>${money(h.amount)}</b>
      <span class="lvl ${chip(h.status || 'PAID')}">PAID</span></div>`).join('') || emptyBox('banknote', T9('dw.noEarn', 'No payments recorded yet.'))}`, 'dw-wide');

    /* 6 · lesson note & homework logger → saved to the store (student + guardian see it) */
    const p6 = panel('◈ LESSON NOTE & HOMEWORK LOGGER', 'saved live to the student', `
      <div class="fld"><label>CLASS</label>
        <select id="lnCls">${myClsLogs.map((c) => `<option value="${esc(c.id)}">${esc(c.title || c.subject || 'Class')} — ${esc(c.student || c.guardian || '')}</option>`).join('')}</select></div>
      <div class="fld"><label>TOPICS COVERED</label>
        <textarea id="lnTopics" rows="2" placeholder="e.g. Completed Newton's laws + FBD practice"></textarea></div>
      <div class="fld"><label>HOMEWORK ASSIGNED</label>
        <textarea id="lnHw" rows="2" placeholder="e.g. Exercise 4.2 · Q1-Q8"></textarea></div>
      <div class="fld"><label>CLASS NOTES / MATERIALS (ONE PER LINE)</label>
        <textarea id="lnNotes" rows="2" placeholder="e.g. Forces chapter notes&#10;Formula sheet · Term 2"></textarea></div>
      <button class="btn primary" id="lnSave"><i data-icon="send"></i><span>SAVE LESSON LOG</span></button>
      <div class="dw-logs-h">RECENT LESSON LOGS</div>
      ${store().logsFor(me).filter(l => store().isMe(l.tutor)).slice(0, 3).map((l) => `
      <div class="dw-log"><b>${esc(l.subject || 'Class')} — ${esc(l.student || '')}</b> <small>· ${dayLabel(l.at)}</small><br>${esc(l.topics || '')}${l.hw ? ` · <b>HW:</b> ${esc(l.hw)}` : ''}</div>`).join('') || emptyBox('book', T9('dw.noLogs', 'No lesson logs yet — save your first one above.'))}`);

    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ TEACHER COMMAND CENTER</h2>
        <span class="dw-sub">Live data — check-ins, applications, earnings and lesson logs all save to the store</span></div>
        <span class="dw-chip"><i data-icon="briefcase"></i>${store().hiredMatches().filter(a => store().isMe(a.tutor)).length} ACTIVE TUITIONS</span>
      </div>
      <div class="dw-grid">${p1 + p2 + p3 + p4 + p5 + p6}</div>`;

    host.querySelectorAll('[data-ci]').forEach((b) => b.addEventListener('click', () => {
      const c = store().cls(b.dataset.ci);
      if (!c) return;
      store().markAttendance({
        classId: c.id, tutor: c.tutor || me, student: c.student || c.guardian || '',
        subject: c.title || c.subject || '', day: store().dayKey(), ts: Date.now(),
        in: hm(Date.now()), out: '', status: 'PRESENT',
      });
      toast('Checked in at ' + hm(Date.now()) + ' — attendance logged.', 'ok', 3600);
      renderTutor(host);
    }));
    host.querySelectorAll('[data-co]').forEach((b) => b.addEventListener('click', () => {
      const c = store().cls(b.dataset.co);
      const day = store().dayKey();
      const rec = store().attendanceFor(me).find(a => a.classId === b.dataset.co && a.day === day);
      if (rec) store().markAttendance({ ...rec, out: hm(Date.now()) });
      if (c) store().setClassStatus(c.id, 'ended');
      toast('Checked out — session logged (' + (rec ? rec.in : '') + ' → ' + hm(Date.now()) + ').', 'ok', 3600);
      renderTutor(host);
    }));
    host.querySelectorAll('[data-apply]').forEach((b) => b.addEventListener('click', () => {
      const p = store().posts().find(x => String(x.id) === String(b.dataset.apply));
      if (!p) return;
      const btn = b;
      TPB_UI_KIT.busy(btn, true, '…');
      store().addApp({
        id: 'ap' + Date.now(), postId: p.id, tutor: me, guardian: p.guardian,
        postTitle: p.title || 'Tuition', exp: p.pay || 0, days: p.days || 3,
        status: 'PENDING', created: Date.now(),
      });
      TPB_UI_KIT.busy(btn, false);
      toast('Application sent for "' + (p.title || 'the tuition') + '" — the guardian is notified.', 'ok', 4200);
      renderTutor(host);
    }));
    host.querySelector('#lnSave').addEventListener('click', () => {
      const sel = host.querySelector('#lnCls');
      const topics = host.querySelector('#lnTopics').value.trim();
      const hw = host.querySelector('#lnHw').value.trim();
      const notes = host.querySelector('#lnNotes').value.split('\n').map(x => x.trim()).filter(Boolean);
      if (!sel.value) { toast(T9('dw.needCls', 'Select a class first — approved hires create classes.'), 'warn'); return; }
      if (!topics && !hw && !notes.length) { toast(T9('dw.needLog', 'Write the topics covered, homework or notes before saving.'), 'warn'); return; }
      const c = store().cls(sel.value);
      const btn = host.querySelector('#lnSave');
      TPB_UI_KIT.busy(btn, true, 'SAVING…');
      store().addLog({
        classId: c ? c.id : '', tutor: me, student: c ? (c.student || c.guardian || '') : '',
        subject: c ? (c.title || c.subject || '') : '', at: Date.now(), topics, hw, notes, hwDone: false,
      });
      TPB_UI_KIT.busy(btn, false);
      toast('Lesson log saved — ' + (c ? (c.student || c.guardian || 'the student') : 'student') + ' and their guardian can see it.', 'ok', 4200);
      renderTutor(host);
    });
  }

  /* ================== STUDENT ================== */
  function renderStudent(host) {
    const me = TPB_AUTH.name();
    const cls = store().myClasses().sort((a, b) => (a.scheduledAt || 0) - (b.scheduledAt || 0));
    const att = store().attendanceFor(me);
    const logs = store().logsFor(me).filter(l => store().isMe(l.student));
    const progress = store().progressFor(me);
    const hires = store().hiredMatches().filter(a => store().isMe(a.student) || store().isMe(a.guardian));
    const nowM = store().dayKey().slice(0, 7);
    const monthAtt = att.filter(a => (a.day || '').startsWith(nowM));
    const present = monthAtt.filter(a => a.status !== 'ABSENT').length;
    const rate = store().attendanceRate(me);
    const ended = store().classes().filter(c => (store().isMe(c.tutor) || store().isMe(c.student) || store().isMe(c.guardian)) && c.status === 'ended');
    const hours = Math.round(ended.reduce((n, c) => n + (c.durationMin || 60), 0) / 60);
    const days = new Set(att.map(a => a.day));
    const hwItems = logs.filter(l => l.hw);
    const hwOpen = hwItems.filter(l => !l.hwDone).length;

    /* 1 · attendance streak & learned hours */
    const wpct = monthAtt.length ? Math.round(100 * present / Math.max(1, monthAtt.length)) : 0;
    const p1 = panel('◈ STUDY STREAK & LEARNED HOURS', 'from real session logs', `
      <div class="dw-tiles">
        ${tile('ACTIVE DAYS', 'sparkle', days.size + ' DAYS', 'with logged sessions')}
        ${tile('LEARNED HOURS', 'clock', hours + ' HRS', 'ended classes × 60 min')}
        ${tile('THIS MONTH', 'calendar', present + '/' + monthAtt.length, 'attended sessions')}
      </div>
      <div class="pbar-row"><span class="lb">ATTENDANCE</span><div class="pbar"><div class="pfill" style="width:${wpct}%"></div></div><span class="vl">${rate === null ? '—' : rate + '%'}</span></div>`);

    /* 2 · upcoming classes */
    const upcoming = cls.filter(c => c.status !== 'ended' && (c.scheduledAt || 0) > Date.now() - 6 * 36e5);
    const p2 = panel("◈ MY CLASS SCHEDULE", upcoming.length + ' upcoming', upcoming.slice(0, 4).map((c) => `
      <div class="dw-cls">
        <span class="dw-cls-time">${c.scheduledAt ? hm(c.scheduledAt) : '—'}</span>
        <div class="th-mid"><div class="th-name">${esc(c.title || c.subject || 'Class')}</div>
        <div class="th-sub">${esc(store().isMe(c.tutor) ? (c.student || '') : (c.tutor || ''))} · ${esc(String(c.mode || '').toUpperCase())}</div></div>
        <a class="mini-btn" href="onlineclass.html?open=${encodeURIComponent(c.id)}"><i data-icon="video"></i>JOIN</a>
      </div>`).join('') || emptyBox('video', T9('dw.noUpc', 'No upcoming classes — approved requests create the schedule.')));

    /* 3 · homework & progress (real lesson logs + reports) */
    const p3 = panel('◈ HOMEWORK & PROGRESS REPORTS', hwOpen + ' pending', `
      ${hwItems.slice(0, 5).map((l) => `
      <div class="dw-cls">
        <div class="th-mid"><div class="th-name">${esc(l.hw)} <span class="lvl ${l.hwDone ? 'lvl-confirmed' : 'lvl-pending'}">${l.hwDone ? 'DONE' : 'PENDING'}</span></div>
        <div class="th-sub">${esc(l.subject || '')} · ${esc(l.tutor || '')} · ${dayLabel(l.at)}</div></div>
        ${l.hwDone ? '' : `<button class="mini-btn" data-hwdone="${l.id}">MARK DONE</button>`}
      </div>`).join('')}
      ${progress.slice(0, 3).map((r) => `
      <div class="dw-remark">
        <div class="dw-remark-top"><span class="dw-rt"><i data-icon="chart"></i>PROGRESS · ${esc(r.subject || '')} · ${esc(r.month)}</span><span class="dw-rat">${'★'.repeat(+r.stars || 0)}</span></div>
        <p>${esc(r.comment || '')}</p>
      </div>`).join('')}
      ${(!hwItems.length && !progress.length) ? emptyBox('book', T9('dw.noHw', 'No homework or reports yet — your tutor\'s lesson logs appear here.')) : ''}`, 'dw-wide');

    /* 4 · class notes & materials (from lesson logs) */
    const notes = [];
    logs.forEach(l => (l.notes || []).forEach(n => notes.push({ subj: l.subject || 'Class', t: n })));
    const p4 = panel('◈ CLASS NOTES & MATERIALS', notes.length + ' items', notes.length ? notes.slice(0, 6).map((g) => `
      <div class="dw-mat"><i data-icon="file"></i><span>${esc(g.t)}</span>
        <span class="lvl lvl-done" style="margin-left:auto">${esc(g.subj)}</span></div>`).join('')
      : emptyBox('book', T9('dw.noNotes', 'No class notes shared yet — materials from your tutor appear here.')));

    /* 5 · my tutors */
    const p5 = panel('◈ MY TUTORS', hires.length + ' approved', hires.map((h) => `
      <div class="dw-cls">
        <div class="avatar cyan"><i data-icon="user"></i></div>
        <div class="th-mid"><div class="th-name">${esc(h.tutor)}</div>
        <div class="th-sub">${esc(h.postTitle || '')}</div></div>
        <a class="mini-btn" href="chat.html"><i data-icon="chat"></i>MESSAGE</a>
      </div>`).join('') || emptyBox('user', T9('dw.noTutors2', 'No tutors yet — request a class from FIND TUTORS.')));

    /* 6 · upcoming milestones (next classes + exams from logs) */
    const exams = logs.filter(l => l.examDate).map(l => ({ t: l.examDate + ' · ' + (l.subject || ''), at: Date.now() }));
    const ms = upcoming.slice(0, 3).map((c) => ({
      t: c.title || 'Class', d: c.scheduledAt, who: store().isMe(c.tutor) ? (c.student || '') : (c.tutor || ''),
    }));
    const p6 = panel('◈ UPCOMING SCHEDULE MILESTONES', ms.length + ' upcoming', ms.length ? ms.map((m) => {
      const daysLeft = Math.max(1, Math.ceil((m.d - Date.now()) / 864e5));
      const p = Math.max(8, Math.min(95, 100 - daysLeft * 6));
      return `
      <div class="dw-ms">
        <div class="dw-ms-top">
          <div><b>${esc(m.t)}</b><span class="dw-ms-date" style="display:block;margin-top:4px">${new Date(m.d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · with ${esc(m.who)}</span></div>
          <div class="dw-ms-days"><b>${daysLeft}</b><span>DAYS LEFT</span></div>
        </div>
        <div class="pbar-row" style="margin-bottom:0"><span class="lb">PREP</span><div class="pbar"><div class="pfill" style="width:${p}%"></div></div><span class="vl">${p}%</span></div>
      </div>`;
    }).join('') : emptyBox('calendar', T9('dw.noMs', 'No upcoming sessions — your schedule appears here.')));

    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ STUDENT LEARNING CENTER</h2>
        <span class="dw-sub">Live data — attendance, homework and progress from your tutors</span></div>
        <span class="dw-chip"><i data-icon="calendar"></i>${days.size}-DAY STREAK</span>
      </div>
      <div class="dw-grid">${p1 + p2 + p3 + p4 + p5 + p6}</div>`;

    host.querySelectorAll('[data-hwdone]').forEach((b) => b.addEventListener('click', () => {
      store().setHwDone(b.dataset.hwdone, true);
      toast('Homework marked done — your tutor can see it.', 'ok', 3600);
      renderStudent(host);
    }));
  }

  /* ================== ADMIN (dashboard overview) ================== */
  function renderAdmin(host) {
    const users = Object.keys(store().profiles()).length;
    const posts = store().posts().length;
    const apps = store().apps().length + store().sApps().length;
    const tickets = store().tickets().filter(t => t.status !== 'CLOSED').length;
    const teachers = store().dirs().length;
    const verified = store().dirs().filter(d => store().isVerified(d.user)).length;
    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ ADMIN OVERVIEW</h2>
        <span class="dw-sub">Live network statistics — full moderation tools are in the ADMIN CONSOLE</span></div>
        <a class="btn primary" href="admin/dashboard.html"><i data-icon="grid"></i><span>OPEN ADMIN CONSOLE</span></a>
      </div>
      <div class="dw-grid">
        ${panel('◈ NETWORK SNAPSHOT', 'live counts', `
        <div class="dw-tiles">
          ${tile('REGISTERED USERS', 'users', users, 'profiles on this device')}
          ${tile('TUITION POSTS', 'briefcase', posts, 'all statuses')}
          ${tile('APPLICATIONS', 'badge', apps, 'tuition + class requests')}
          ${tile('OPEN TICKETS', 'chat', tickets, 'support queue', tickets ? 'var(--warn)' : '')}
          ${tile('TEACHER CARDS', 'id', teachers, 'published to directory')}
          ${tile('VERIFIED TEACHERS', 'badge', verified, 'admin or ID verified')}
        </div>`, 'dw-wide')}
        ${panel('◈ RECENT ACTIVITY', 'latest events', (function () {
          const evs = [];
          store().posts().forEach(p => evs.push({ at: p.created || Date.now(), t: 'POST · ' + (p.title || '') }));
          store().apps().forEach(a => evs.push({ at: a.created || Date.now(), t: 'APPLICATION · ' + (a.tutor || '') + ' → ' + (a.postTitle || '') }));
          store().tickets().forEach(t => evs.push({ at: t.at, t: 'TICKET · ' + (t.subject || '') }));
          evs.sort((a, b) => b.at - a.at);
          return evs.slice(0, 6).map(e => `
          <div class="dw-log"><b>${esc(e.t)}</b> <small>· ${dayLabel(e.at)}</small></div>`).join('')
          || emptyBox('info', 'No activity yet.');
        })())}
      </div>`;
  }

  /* ================== mount ================== */
  function mount() {
    const host = document.getElementById('dashWidgets');
    if (!host) return;
    let r = 'guardian';
    try { r = (typeof TPB_AUTH !== 'undefined' && TPB_AUTH.role ? TPB_AUTH.role() : r) || r; } catch (e) {}
    if (window.__dwGcleanup) { window.__dwGcleanup(); window.__dwGcleanup = null; }
    const fn = { guardian: renderGuardian, tutor: renderTutor, student: renderStudent, admin: renderAdmin }[String(r).toLowerCase()] || renderGuardian;
    host.innerHTML = '';
    try { fn(host); } catch (e) { if (window.console) console.warn('dash widgets:', e); host.innerHTML = ''; }
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(host);
  }

  document.addEventListener('DOMContentLoaded', mount);
  /* realtime: any store change from any tab re-renders the widgets */
  if (window.TPB_STORE && TPB_STORE.onChange) TPB_STORE.onChange(() => mount());
})();
