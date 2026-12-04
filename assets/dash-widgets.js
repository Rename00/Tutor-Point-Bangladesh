/* ============================================================
   TUTORPOINT BANGLADESH · role dashboard widgets (dash-widgets.js v1.0)
   MOCK-DATA ONLY — no backend / API / database integration yet.
   Every widget below renders from the MOCK object in this file.
   Actions (pay, apply, approve, check-in/out, lesson logs) update
   in-memory state only and give toast feedback — nothing is saved.
   ============================================================ */
(function () {
  /* ================== MOCK DATA (swap for a real API later) ================== */
  const MOCK = {
    guardian: {
      children: [
        {
          id: 'c1', name: 'Rafi Hasan', grade: 'Class 9 · Science', school: 'DRMC, Dhaka',
          tutors: [
            { name: 'Nusrat Jahan', subjects: 'Physics · Higher Math', rate: 4000, since: 'Aug 2026' },
            { name: 'Kamal Hossain', subjects: 'Chemistry', rate: 3000, since: 'Sep 2026' },
            { name: 'Sadia Islam', subjects: 'Mathematics', rate: 3500, since: 'Oct 2026' },
          ],
          month: { done: 9, target: 12 },
          attendance: [
            { date: '28 Nov', tutor: 'Nusrat Jahan', subj: 'Physics', in: '04:02 PM', out: '05:31 PM', dur: '1h 29m', st: 'PRESENT' },
            { date: '26 Nov', tutor: 'Sadia Islam', subj: 'Mathematics', in: '05:00 PM', out: '06:02 PM', dur: '1h 02m', st: 'PRESENT' },
            { date: '24 Nov', tutor: 'Kamal Hossain', subj: 'Chemistry', in: '—', out: '—', dur: '—', st: 'ABSENT' },
            { date: '21 Nov', tutor: 'Nusrat Jahan', subj: 'Physics', in: '04:11 PM', out: '05:30 PM', dur: '1h 19m', st: 'LATE' },
            { date: '19 Nov', tutor: 'Sadia Islam', subj: 'Mathematics', in: '05:00 PM', out: '06:05 PM', dur: '1h 05m', st: 'PRESENT' },
          ],
          remarks: [
            { tutor: 'Nusrat Jahan', subj: 'Physics', at: '2d ago', note: "Completed Newton's Laws numericals. Rafi still mixes up action-reaction pairs while drawing free-body diagrams — practising with real setups next class.", hw: 'Exercise 4.2 · Q1-Q8 + draw FBDs for 3 setups' },
            { tutor: 'Sadia Islam', subj: 'Mathematics', at: '4d ago', note: 'Good grip on trigonometric ratios now. Speed still drops on identity proofs under time pressure.', hw: 'Chapter 12 review sheet · Q1-Q15' },
            { tutor: 'Kamal Hossain', subj: 'Chemistry', at: '1w ago', note: 'Periodic trends chapter finished. Starting chemical bonding from next session.', hw: 'Memorize the group-wise trends table' },
          ],
        },
        {
          id: 'c2', name: 'Mitu Hasan', grade: 'Class 5', school: 'VNSC, Dhaka',
          tutors: [
            { name: 'Farhana Akter', subjects: 'English · Bangla', rate: 2500, since: 'Sep 2026' },
            { name: 'Rakib Mahmud', subjects: 'Elementary Math', rate: 2200, since: 'Oct 2026' },
          ],
          month: { done: 6, target: 8 },
          attendance: [
            { date: '27 Nov', tutor: 'Farhana Akter', subj: 'English', in: '03:59 PM', out: '04:58 PM', dur: '59m', st: 'PRESENT' },
            { date: '25 Nov', tutor: 'Rakib Mahmud', subj: 'Mathematics', in: '05:06 PM', out: '06:00 PM', dur: '54m', st: 'PRESENT' },
            { date: '22 Nov', tutor: 'Farhana Akter', subj: 'Bangla', in: '04:20 PM', out: '05:02 PM', dur: '42m', st: 'LATE' },
            { date: '20 Nov', tutor: 'Rakib Mahmud', subj: 'Mathematics', in: '—', out: '—', dur: '—', st: 'ABSENT' },
          ],
          remarks: [
            { tutor: 'Farhana Akter', subj: 'English', at: '1d ago', note: 'Reading fluency improving a lot. Mitu now answers comprehension questions without help.', hw: 'Unit 7 reading + 5 new spelling words' },
            { tutor: 'Rakib Mahmud', subj: 'Mathematics', at: '3d ago', note: 'Fractions chapter going well; word problems need more practice.', hw: 'Workbook pages 44-46' },
          ],
        },
      ],
      payment: {
        month: 'December 2026', due: 4500, nextDue: '15 Dec 2026',
        slips: [
          { txn: 'BKASH-8F4K2Q91ZT', amt: 4000, at: '02 Nov 2026', method: 'bKash' },
          { txn: 'NAGAD-N72P5M3XQA', amt: 4000, at: '03 Oct 2026', method: 'NAGAD' },
          { txn: 'BKASH-1Q9Z7K4LMV', amt: 4000, at: '01 Sep 2026', method: 'bKash' },
        ],
      },
      applications: [
        { tutor: 'Imran Kabir', subj: 'Higher Math · Class 9', exp: 5000, st: 'PENDING' },
        { tutor: 'Tanjina Rahman', subj: 'English · Class 5', exp: 3000, st: 'DEMO' },
        { tutor: 'Hasibul Karim', subj: 'Physics · Class 9', exp: 4500, st: 'PENDING' },
        { tutor: 'Nusrat Jahan', subj: 'Physics · Class 9', exp: 4000, st: 'APPROVED' },
      ],
    },

    tutor: {
      active: 3, doneWeek: 14, targetWeek: 16, doneMonth: 52,
      classes: [
        { id: 't1', time: '04:00 PM', student: 'Rafi Hasan', subj: 'Physics · Class 9', mode: 'ONLINE', st: 'checkedout', cin: '04:02 PM', cout: '05:30 PM' },
        { id: 't2', time: '06:00 PM', student: 'Ayesha Siddika', subj: 'Mathematics · Class 8', mode: 'HOME', st: 'pending' },
        { id: 't3', time: '08:30 PM', student: 'Tanvir Hasan', subj: 'Physics · Class 10', mode: 'ONLINE', st: 'pending' },
        { id: 't4', time: 'TOMORROW · 10:00 AM', student: 'Mehjabin Chowdhury', subj: 'Mathematics · Class 9', mode: 'ONLINE', st: 'pending' },
      ],
      matched: [
        { id: 'm1', title: 'Class 8 · Mathematics + General Science', area: 'Mirpur, Dhaka', pay: 5000, days: '3 days/week', match: 92 },
        { id: 'm2', title: 'Class 10 · Physics (SSC 2027 batch)', area: 'Dhanmondi, Dhaka', pay: 7000, days: '2 days/week', match: 87 },
        { id: 'm3', title: 'Class 7 · All Subjects (English Version)', area: 'Uttara Sector 4', pay: 6000, days: '5 days/week', match: 74 },
      ],
      apps: [
        { id: 'a1', title: 'Class 8 · Mathematics', guardian: 'S. Ahmed', area: 'Mirpur', st: 'PENDING' },
        { id: 'a2', title: 'Class 10 · Physics', guardian: 'R. Chowdhury', area: 'Dhanmondi', st: 'DEMO' },
        { id: 'a3', title: 'Class 9 · Higher Math', guardian: 'M. Karim', area: 'Bashundhara', st: 'PENDING' },
        { id: 'a4', title: 'Class 8 · General Science', guardian: 'F. Rahman', area: 'Motijheel', st: 'APPROVED' },
      ],
      earn: {
        total: 38400, pending: 6500, month: 12800,
        history: [
          { m: 'December 2026', amt: 6500, st: 'PENDING' },
          { m: 'November 2026', amt: 12800, st: 'PAID', txn: 'BKASH-4KQ91ZT8F2' },
          { m: 'October 2026', amt: 12400, st: 'PAID', txn: 'BKASH-7M3XQA72P5' },
          { m: 'September 2026', amt: 13200, st: 'PAID', txn: 'NAGAD-9ZT8F2KQ41' },
        ],
      },
      logs: [
        { cls: 'Physics · Class 9 — Rafi Hasan', at: '28 Nov', topics: "Newton's laws + free-body diagram practice", hw: 'Exercise 4.2 · Q1-Q8' },
        { cls: 'Mathematics · Class 8 — Ayesha Siddika', at: '27 Nov', topics: 'Algebraic fractions and simplification', hw: 'Worksheet 7 · Q1-Q12' },
      ],
    },

    student: {
      streak: 12, hours: 48, weekDone: 4, weekGoal: 6,
      schedule: [
        { time: '04:00 PM', subj: 'Physics', tutor: 'Nusrat Jahan', mode: 'ONLINE' },
        { time: '06:15 PM', subj: 'Mathematics', tutor: 'Sadia Islam', mode: 'HOME' },
        { time: '08:00 PM', subj: 'Chemistry', tutor: 'Kamal Hossain', mode: 'ONLINE' },
      ],
      homework: [
        { t: "Physics worksheet — Newton's Laws", subj: 'Physics', due: '05 Dec', st: 'PENDING' },
        { t: 'Trigonometry identities sheet', subj: 'Mathematics', due: '04 Dec', st: 'SUBMITTED' },
        { t: 'Bonding types — short essay', subj: 'Chemistry', due: '08 Dec', st: 'PENDING' },
        { t: 'Monthly test · Chapters 4-6', subj: 'Physics', due: 'Graded', st: 'GRADED', marks: '18/20', fb: 'Strong on numericals; revise the definitions section.' },
        { t: 'Class test 3 · Algebra', subj: 'Mathematics', due: 'Graded', st: 'GRADED', marks: '15/20', fb: 'Concepts fine — careless sign slips cost marks.' },
      ],
      materials: [
        { subj: 'Physics', items: ['Ch-3 Forces — class notes (PDF)', 'Newton numericals pack (PDF)', 'Formula sheet · Term 2'] },
        { subj: 'Mathematics', items: ['Trig identities master sheet', 'Algebra worksheet 7 (PDF)'] },
        { subj: 'Chemistry', items: ['Periodic trends table', 'Bonding diagrams deck (PDF)'] },
      ],
      tutors: [
        { name: 'Nusrat Jahan', subj: 'Physics · Class 9-10', since: 'Aug 2026' },
        { name: 'Sadia Islam', subj: 'Mathematics', since: 'Sep 2026' },
        { name: 'Kamal Hossain', subj: 'Chemistry', since: 'Sep 2026' },
      ],
      milestones: [
        { t: 'Physics Unit Test — Ch 4-6', d: '08 Dec 2026', days: 5, p: 60 },
        { t: 'SSC Mock Exam (Full Syllabus)', d: '12 Dec 2026', days: 9, p: 35 },
        { t: 'Mathematics Monthly Test', d: '18 Dec 2026', days: 15, p: 10 },
      ],
    },
  };

  /* ================== helpers ================== */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => (typeof tk === 'function' ? tk(n) : '৳' + Number(n || 0).toLocaleString('en-IN'));
  const chip = (st) => ({
    PRESENT: 'lvl-confirmed', PAID: 'lvl-confirmed', APPROVED: 'lvl-confirmed', HIRED: 'lvl-confirmed',
    LATE: 'lvl-pending', PENDING: 'lvl-pending', SUBMITTED: 'lvl-done', DEMO: 'lvl-demo', SUBMITTED_: 'lvl-done',
    ABSENT: 'lvl-rejected', REJECTED: 'lvl-rejected', GRADED: 'lvl-confirmed',
  }[st] || 'lvl-pending');

  /* mutable copies so quick actions feel live (in-memory only) */
  const state = { child: 0, gApps: null, tCls: null, tLogs: null, applied: {} };
  let swCleanup = null;   /* guardian switcher document listeners (removed on re-render) */

  const panel = (title, note, body, cls) => `
    <div class="panel dw-panel${cls ? ' ' + cls : ''}">
      <div class="panel-head"><h2>${title}</h2>${note ? `<span class="p-note">${note}</span>` : ''}</div>
      ${body}
    </div>`;

  const iconBtn = (id, act, label) =>
    `<button class="mini-btn" data-act="${act}" data-id="${id}">${label}</button>`;

  /* ================== GUARDIAN ================== */
  function switcherHtml(c, kids) {
    return `
    <div class="child-switcher" id="childSwitcher">
      <button class="cs-btn" id="csBtn" aria-haspopup="listbox" aria-expanded="false">
        <span class="cs-av">${esc(c.name.charAt(0))}</span>
        <span class="cs-name"><b>${esc(c.name)}</b><small>${esc(c.grade)}</small></span>
        <i data-icon="chev"></i>
      </button>
      <div class="cs-menu" role="listbox" aria-label="Children">
        ${kids.map((k, i) => `
        <button class="cs-item${i === state.child ? ' on' : ''}" data-ci="${i}" role="option">
          <span class="cs-av sm">${esc(k.name.charAt(0))}</span>
          <span class="cs-name"><b>${esc(k.name)}</b><small>${esc(k.grade)}</small></span>
          ${i === state.child ? '<i data-icon="check"></i>' : ''}
        </button>`).join('')}
      </div>
    </div>`;
  }

  function guardianPanels(c) {
    const M = MOCK.guardian;
    const pct = Math.round(100 * c.month.done / c.month.target);
    /* 1 · active tutors + monthly class counter */
    const p1 = panel('◈ ACTIVE TUTORS & MONTHLY CLASSES', esc(c.grade), `
      <div class="dw-big"><b>${c.month.done}</b><span>/ ${c.month.target} CLASSES THIS MONTH</span></div>
      <div class="pbar-row"><span class="lb">DONE</span><div class="pbar"><div class="pfill" style="width:${pct}%"></div></div><span class="vl">${pct}%</span></div>
      <div class="th-list">${c.tutors.map((t) => `
        <div class="th-item">
          <div class="avatar cyan"><i data-icon="user"></i></div>
          <div class="th-mid"><div class="th-name">${esc(t.name)}</div><div class="th-sub">${esc(t.subjects)} · since ${esc(t.since)}</div></div>
          <div class="th-side"><span class="dw-rate">${money(t.rate)}/mo</span></div>
        </div>`).join('')}</div>`);

    /* 2 · attendance & session log */
    const p2 = panel('◈ TUTOR ATTENDANCE & SESSION LOG', 'last 2 weeks', `
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>DATE</th><th>TUTOR</th><th>SUBJECT</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>DURATION</th><th>STATUS</th></tr></thead>
        <tbody>${c.attendance.map((a) => `<tr>
          <td>${esc(a.date)}</td><td>${esc(a.tutor)}</td><td class="g">${esc(a.subj)}</td>
          <td>${esc(a.in)}</td><td>${esc(a.out)}</td><td>${esc(a.dur)}</td>
          <td><span class="lvl ${chip(a.st)}">${a.st}</span></td></tr>`).join('')}</tbody>
      </table></div>`, 'dw-wide');

    /* 3 · payment due & receipts */
    const p3 = panel('◈ PAYMENT DUE & RECEIPTS', esc(M.payment.month), `
      <div class="dw-payrow">
        <div class="dw-due"><span>MONTHLY DUE</span><b>${money(M.payment.due)}</b><small>NEXT DUE DATE · ${esc(M.payment.nextDue)}</small></div>
        <button class="btn primary" id="payNowBtn"><i data-icon="banknote"></i><span>PAY NOW</span></button>
      </div>
      <div class="dw-slips">${M.payment.slips.map((s) => `
        <div class="dw-slip"><i data-icon="file"></i><span class="dw-slip-txn">${esc(s.txn)}</span>
        <span class="dw-slip-meta">${esc(s.method)} · ${esc(s.at)}</span><b>${money(s.amt)}</b></div>`).join('')}</div>`);

    /* 4 · application & demo tracker */
    const pend = state.gApps.filter((a) => a.st !== 'REJECTED' && a.st !== 'APPROVED').length;
    const p4 = panel('◈ TUTOR APPLICATIONS & DEMO CLASS', pend + ' in progress', state.gApps.map((a, i) => {
      const acts = a.st === 'PENDING'
        ? iconBtn(i, 'DEMO', 'DEMO') + iconBtn(i, 'APPROVED', 'APPROVE') + iconBtn(i, 'REJECTED', 'REJECT')
        : a.st === 'DEMO'
          ? iconBtn(i, 'APPROVED', 'APPROVE') + iconBtn(i, 'REJECTED', 'REJECT')
          : a.st === 'APPROVED' ? '<span class="lvl lvl-confirmed">HIRED ✓</span>' : '<span class="lvl lvl-rejected">DECLINED</span>';
      return `
      <div class="dw-app">
        <div class="avatar amber"><i data-icon="user"></i></div>
        <div class="th-mid"><div class="th-name">${esc(a.tutor)} <span class="lvl ${chip(a.st)}">${a.st === 'APPROVED' ? 'APPROVED' : a.st === 'REJECTED' ? 'REJECTED' : a.st}</span></div>
        <div class="th-sub">${esc(a.subj)} · asked ${money(a.exp)}/mo</div></div>
        <div class="dw-app-acts">${acts}</div>
      </div>`;
    }).join(''));

    /* 5 · remarks & homework feed */
    const p5 = panel('◈ TUTOR REMARKS & HOMEWORK FEED', esc(c.name), c.remarks.map((r) => `
      <div class="dw-remark">
        <div class="dw-remark-top"><span class="dw-rt"><i data-icon="star"></i>${esc(r.tutor)} · ${esc(r.subj)}</span><span class="dw-rat">${esc(r.at).toUpperCase()}</span></div>
        <p>${esc(r.note)}</p>
        <div class="dw-hw"><i data-icon="book"></i><span><b>HOMEWORK:</b> ${esc(r.hw)}</span></div>
      </div>`).join(''), 'dw-wide');

    return p1 + p3 + p4 + p2 + p5;
  }

  function renderGuardian(host) {
    const M = MOCK.guardian;
    if (!state.gApps) state.gApps = M.applications.map((a) => ({ ...a }));
    const c = M.children[state.child];
    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ GUARDIAN COMMAND CENTER</h2>
        <span class="dw-sub">Mock preview data · switch children instantly — nothing is saved</span></div>
        ${switcherHtml(c, M.children)}
      </div>
      <div class="dw-grid">${guardianPanels(c)}</div>`;

    const sw = host.querySelector('#childSwitcher');
    sw.querySelector('#csBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const open = sw.classList.toggle('open');
      sw.querySelector('#csBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    sw.querySelectorAll('.cs-item').forEach((b) => b.addEventListener('click', () => {
      state.child = Number(b.dataset.ci);
      renderGuardian(host);
    }));
    if (swCleanup) {
      document.removeEventListener('click', swCleanup.click);
      document.removeEventListener('keydown', swCleanup.key);
    }
    const close = (e) => { if (!sw.contains(e.target)) sw.classList.remove('open'); };
    const escKey = (e) => { if (e.key === 'Escape') sw.classList.remove('open'); };
    document.addEventListener('click', close);
    document.addEventListener('keydown', escKey);
    swCleanup = { click: close, key: escKey };

    host.querySelector('#payNowBtn').addEventListener('click', () => {
      toast('Demo mode — the bKash / NAGAD payment gateway will open here.', 'info');
    });
    host.querySelectorAll('[data-app], [data-act]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.id ?? b.dataset.app);
      const act = b.dataset.act;
      const a = state.gApps[i];
      if (!a || !act) return;
      a.st = act;
      toast('Demo: ' + a.tutor + ' marked ' + act + ' — guardian notified.', 'ok');
      renderGuardian(host);
    }));
  }

  /* ================== TEACHER ================== */
  function renderTutor(host) {
    const M = MOCK.tutor;
    if (!state.tCls) state.tCls = M.classes.map((c) => ({ ...c }));
    if (!state.tLogs) state.tLogs = M.logs.map((l) => ({ ...l }));

    /* 1 · active tuitions + completed classes */
    const wpct = Math.round(100 * M.doneWeek / M.targetWeek);
    const p1 = panel('◈ ACTIVE TUITIONS & COMPLETED CLASSES', 'this week / month', `
      <div class="dw-tiles">
        <div class="dw-tile"><label>ACTIVE TUITIONS</label><b><i data-icon="briefcase"></i>${M.active}</b><small>ongoing this term</small></div>
        <div class="dw-tile"><label>CLASSES · THIS WEEK</label><b>${M.doneWeek}<small style="display:inline">/${M.targetWeek}</small></b><small>target ${M.targetWeek}</small></div>
        <div class="dw-tile"><label>COMPLETED · THIS MONTH</label><b><i data-icon="check"></i>${M.doneMonth}</b><small>all students combined</small></div>
      </div>
      <div class="pbar-row"><span class="lb">WEEK GOAL</span><div class="pbar"><div class="pfill" style="width:${wpct}%"></div></div><span class="vl">${wpct}%</span></div>`);

    /* 2 · today's / upcoming classes + check-in / check-out */
    const p2 = panel("◈ TODAY'S & UPCOMING CLASSES", 'check in / out logs the session', state.tCls.map((c) => {
      let chipHtml, acts;
      if (c.st === 'checkedout') {
        chipHtml = `<span class="lvl lvl-confirmed">DONE · ${esc(c.cin)}–${esc(c.cout)}</span>`;
        acts = `<a class="mini-btn ghost-mb" href="onlineclass.html"><i data-icon="video"></i>REOPEN</a>`;
      } else if (c.st === 'checkedin') {
        chipHtml = `<span class="lvl lvl-demo">CHECKED IN · ${esc(c.cin)}</span>`;
        acts = `<a class="mini-btn" href="onlineclass.html"><i data-icon="video"></i>JOIN</a><button class="mini-btn" data-co="${c.id}">CHECK OUT</button>`;
      } else {
        chipHtml = `<span class="lvl lvl-pending">SCHEDULED</span>`;
        acts = `<a class="mini-btn" href="onlineclass.html"><i data-icon="video"></i>${c.mode === 'ONLINE' ? 'JOIN' : 'START'}</a><button class="mini-btn" data-ci="${c.id}">CHECK IN</button>`;
      }
      return `
      <div class="dw-cls">
        <span class="dw-cls-time">${esc(c.time)}</span>
        <div class="th-mid"><div class="th-name">${esc(c.subj)} ${chipHtml}</div><div class="th-sub">${esc(c.student)} · ${esc(c.mode)}</div></div>
        <div class="dw-app-acts">${acts}</div>
      </div>`;
    }).join(''), 'dw-wide');

    /* 3 · matched / recommended tuitions */
    const p3 = panel('◈ MATCHED & RECOMMENDED TUITIONS', 'from the tuition board', M.matched.map((m) => {
      const sent = state.applied[m.id];
      return `
      <div class="dw-cls">
        <div class="th-mid"><div class="th-name">${esc(m.title)} <span class="lvl lvl-done">${m.match}% MATCH</span></div>
        <div class="th-sub">${esc(m.area)} · ${esc(m.days)}</div></div>
        <span class="dw-rate">${money(m.pay)}/mo</span>
        ${sent ? '<span class="lvl lvl-confirmed">SENT ✓</span>' : `<button class="mini-btn" data-apply="${m.id}" data-title="${esc(m.title)}">APPLY</button>`}
      </div>`;
    }).join(''));

    /* 4 · application status tracker */
    const cnt = (s) => M.apps.filter((a) => a.st === s).length;
    const p4 = panel('◈ APPLICATION STATUS TRACKER', M.apps.length + ' total', `
      <div class="dw-apps-legend">
        <span class="lvl lvl-pending">PENDING · ${cnt('PENDING')}</span>
        <span class="lvl lvl-demo">DEMO · ${cnt('DEMO')}</span>
        <span class="lvl lvl-confirmed">APPROVED · ${cnt('APPROVED')}</span>
      </div>
      ${M.apps.map((a) => `
      <div class="dw-cls">
        <div class="th-mid"><div class="th-name">${esc(a.title)} <span class="lvl ${chip(a.st)}">${a.st}</span></div>
        <div class="th-sub">guardian ${esc(a.guardian)} · ${esc(a.area)}</div></div>
        <a class="mini-btn ghost-mb" href="approvals.html">DETAILS</a>
      </div>`).join('')}`);

    /* 5 · earnings & payout summary */
    const p5 = panel('◈ EARNINGS & PAYOUT SUMMARY', 'bKash · NAGAD · ROCKET', `
      <div class="dw-tiles">
        <div class="dw-tile"><label>TOTAL EARNED</label><b><i data-icon="banknote"></i>${money(M.earn.total)}</b><small>lifetime on TutorPoint</small></div>
        <div class="dw-tile"><label>PENDING PAYOUT</label><b style="color:var(--warn)">${money(M.earn.pending)}</b><small>release on 15 Dec</small></div>
        <div class="dw-tile"><label>THIS MONTH</label><b style="color:var(--ok)">${money(M.earn.month)}</b><small>December 2026</small></div>
      </div>
      <div class="dw-logs-h">PAYOUT HISTORY</div>
      ${M.earn.history.map((h) => `
      <div class="dw-slip"><i data-icon="wallet"></i><span class="dw-slip-txn">${esc(h.m)}</span>
      <span class="dw-slip-meta">${h.txn ? esc(h.txn) : 'processing'}</span><b>${money(h.amt)}</b>
      <span class="lvl ${chip(h.st)}">${h.st}</span></div>`).join('')}`, 'dw-wide');

    /* 6 · lesson note / homework logger */
    const p6 = panel('◈ LESSON NOTE & HOMEWORK LOGGER', 'after each session', `
      <div class="fld"><label>CLASS</label>
        <select id="lnCls">${state.tCls.map((c) => `<option value="${c.id}">${esc(c.subj)} — ${esc(c.student)}</option>`).join('')}</select></div>
      <div class="fld"><label>TOPICS COVERED</label>
        <textarea id="lnTopics" rows="2" placeholder="e.g. Completed Newton's laws + FBD practice"></textarea></div>
      <div class="fld"><label>HOMEWORK ASSIGNED</label>
        <textarea id="lnHw" rows="2" placeholder="e.g. Exercise 4.2 · Q1-Q8"></textarea></div>
      <button class="btn primary" id="lnSave"><i data-icon="send"></i><span>SAVE LESSON LOG</span></button>
      <div class="dw-logs-h">RECENT LESSON LOGS</div>
      ${state.tLogs.map((l) => `
      <div class="dw-log"><b>${esc(l.cls)}</b> <small>· ${esc(l.at)}</small><br>${esc(l.topics)}${l.hw ? ` · <b>HW:</b> ${esc(l.hw)}` : ''}</div>`).join('')}`);

    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ TEACHER COMMAND CENTER</h2>
        <span class="dw-sub">Mock preview data · check-in/out and lesson logs update on this page only</span></div>
        <span class="dw-chip"><i data-icon="briefcase"></i>${M.active} ACTIVE TUITIONS</span>
      </div>
      <div class="dw-grid">${p1 + p2 + p3 + p4 + p5 + p6}</div>`;

    host.querySelectorAll('[data-ci]').forEach((b) => b.addEventListener('click', () => {
      const c = state.tCls.find((x) => x.id === b.dataset.ci);
      if (!c) return;
      c.st = 'checkedin';
      c.cin = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      toast('Demo: checked in to ' + c.subj + ' at ' + c.cin + '.', 'ok');
      renderTutor(host);
    }));
    host.querySelectorAll('[data-co]').forEach((b) => b.addEventListener('click', () => {
      const c = state.tCls.find((x) => x.id === b.dataset.co);
      if (!c) return;
      c.st = 'checkedout';
      c.cout = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      toast('Demo: checked out — session logged (' + c.cin + ' → ' + c.cout + ').', 'ok');
      renderTutor(host);
    }));
    host.querySelectorAll('[data-apply]').forEach((b) => b.addEventListener('click', () => {
      state.applied[b.dataset.apply] = true;
      toast('Demo: application sent for "' + b.dataset.title + '".', 'ok');
      renderTutor(host);
    }));
    host.querySelector('#lnSave').addEventListener('click', () => {
      const cls = host.querySelector('#lnCls');
      const topics = host.querySelector('#lnTopics').value.trim();
      const hw = host.querySelector('#lnHw').value.trim();
      if (!topics) { toast('Write the topics covered before saving the log.', 'warn'); return; }
      const c = state.tCls.find((x) => x.id === cls.value);
      state.tLogs.unshift({ cls: (c ? c.subj + ' — ' + c.student : cls.value), at: 'Today', topics, hw });
      toast('Demo: lesson log saved for ' + (c ? c.student : 'the class') + '.', 'ok');
      renderTutor(host);
    });
  }

  /* ================== STUDENT ================== */
  function renderStudent(host) {
    const M = MOCK.student;

    /* 1 · study streak & learned hours */
    const wpct = Math.round(100 * M.weekDone / M.weekGoal);
    const p1 = panel('◈ STUDY STREAK & LEARNED HOURS', 'keep the chain alive', `
      <div class="dw-tiles">
        <div class="dw-tile"><label>STUDY STREAK</label><b><i data-icon="sparkle"></i>${M.streak} DAYS</b><small>active days in a row</small></div>
        <div class="dw-tile"><label>LEARNED HOURS</label><b><i data-icon="clock"></i>${M.hours} HRS</b><small>this month</small></div>
      </div>
      <div class="pbar-row"><span class="lb">WEEK GOAL</span><div class="pbar"><div class="pfill" style="width:${wpct}%"></div></div><span class="vl">${M.weekDone}/${M.weekGoal}</span></div>`);

    /* 2 · today's class schedule */
    const p2 = panel("◈ TODAY'S CLASS SCHEDULE", M.schedule.length + ' classes today', M.schedule.map((s) => `
      <div class="dw-cls">
        <span class="dw-cls-time">${esc(s.time)}</span>
        <div class="th-mid"><div class="th-name">${esc(s.subj)}</div><div class="th-sub">${esc(s.tutor)} · ${esc(s.mode)}</div></div>
        <a class="mini-btn" href="onlineclass.html"><i data-icon="video"></i>JOIN CLASS</a>
      </div>`).join(''));

    /* 3 · homework, assignments & test scores */
    const p3 = panel('◈ HOMEWORK, ASSIGNMENTS & TEST SCORES', 'latest first', M.homework.map((h) => `
      <div class="dw-cls">
        <div class="th-mid"><div class="th-name">${esc(h.t)} <span class="lvl ${chip(h.st)}">${h.st}</span></div>
        <div class="th-sub">${esc(h.subj)} · ${h.st === 'GRADED' ? 'marked ' + esc(h.marks || '') : 'due ' + esc(h.due)}</div>
        ${h.fb ? `<div class="dw-fb"><b>FEEDBACK:</b> ${esc(h.fb)}</div>` : ''}</div>
      </div>`).join(''), 'dw-wide');

    /* 4 · study materials & class notes */
    const p4 = panel('◈ STUDY MATERIALS & CLASS NOTES', 'shared by tutors', M.materials.map((g) => `
      <div class="dw-matg"><div class="dw-matg-h"><i data-icon="book"></i>${esc(g.subj).toUpperCase()}</div>
      ${g.items.map((it) => `
        <div class="dw-mat"><i data-icon="file"></i><span>${esc(it)}</span>
        <button class="mini-btn ghost-mb" data-dl="${esc(it)}"><i data-icon="download"></i>GET</button></div>`).join('')}
      </div>`).join(''));

    /* 5 · my tutors & subjects */
    const p5 = panel('◈ MY TUTORS & SUBJECTS', M.tutors.length + ' tutors', M.tutors.map((t) => `
      <div class="dw-cls">
        <div class="avatar cyan"><i data-icon="user"></i></div>
        <div class="th-mid"><div class="th-name">${esc(t.name)}</div><div class="th-sub">${esc(t.subj)} · since ${esc(t.since)}</div></div>
        <a class="mini-btn" href="chat.html"><i data-icon="chat"></i>MESSAGE</a>
      </div>`).join(''));

    /* 6 · upcoming milestones / exam countdown */
    const p6 = panel('◈ UPCOMING MILESTONES & EXAM COUNTDOWN', 'prep progress', M.milestones.map((m) => `
      <div class="dw-ms">
        <div class="dw-ms-top">
          <div><b>${esc(m.t)}</b><span class="dw-ms-date" style="display:block;margin-top:4px">${esc(m.d)}</span></div>
          <div class="dw-ms-days"><b>${m.days}</b><span>DAYS LEFT</span></div>
        </div>
        <div class="pbar-row" style="margin-bottom:0"><span class="lb">PREP</span><div class="pbar"><div class="pfill" style="width:${m.p}%"></div></div><span class="vl">${m.p}%</span></div>
      </div>`).join(''));

    host.innerHTML = `
      <div class="dw-band-head">
        <div><h2 class="dw-title">◈ STUDENT LEARNING CENTER</h2>
        <span class="dw-sub">Mock preview data · join classes, track homework and exam countdowns</span></div>
        <span class="dw-chip"><i data-icon="sparkle"></i>${M.streak}-DAY STREAK</span>
      </div>
      <div class="dw-grid">${p1 + p2 + p3 + p4 + p5 + p6}</div>`;

    host.querySelectorAll('[data-dl]').forEach((b) => b.addEventListener('click', () => {
      toast('Demo: "' + b.dataset.dl + '" will download here once storage is connected.', 'info');
    }));
  }

  /* ================== mount ================== */
  function mount() {
    const host = document.getElementById('dashWidgets');
    if (!host) return;
    let r = 'guardian';
    try { r = (typeof TPB_AUTH !== 'undefined' && TPB_AUTH.role ? TPB_AUTH.role() : r) || r; } catch (e) {}
    const fn = { guardian: renderGuardian, tutor: renderTutor, student: renderStudent }[String(r).toLowerCase()] || renderGuardian;
    host.innerHTML = '';
    try { fn(host); } catch (e) { if (window.console) console.warn('dash widgets:', e); host.innerHTML = ''; }
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(host);
  }

  document.addEventListener('DOMContentLoaded', mount);
})();
