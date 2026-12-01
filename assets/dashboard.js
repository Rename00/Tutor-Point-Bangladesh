/* ============================================================
   TUTORPOINT BANGLADESH · learning ops center (dashboard.html)
   charts + gauge + session feed + schedule
   100% real store data — no demo entries anywhere.
   ============================================================ */

const WEEK = { labels: ['SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI'] }; /* real counts filled in charts() */
const chartRefs = [];

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function timeAgo(ts) {
  const d = Date.now() - (ts || 0);
  if (d < 36e5) return Math.max(1, Math.round(d / 6e4)) + 'm ago';
  if (d < 864e5) return Math.round(d / 36e5) + 'h ago';
  return Math.round(d / 864e5) + 'd ago';
}
function fmtDT(ts) {
  return new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function otherOf(c) {
  return TPB_STORE.isMe(c.tutor) ? (c.student || c.guardian || '—') : (c.tutor || '—');
}

/* ---------------- real sessions = scheduled classes only ---------------- */
function realSessions() {
  return TPB_STORE.myClasses().map(c => ({
    id: String(c.id),
    at: c.scheduledAt || 0,
    time: c.scheduledAt ? fmtDT(c.scheduledAt) : T('db.pendingSchedule'),
    subject: c.title || c.subject || 'Class',
    with: otherOf(c),
    mode: c.mode === 'online' ? 'ONLINE' : 'HOME',
    dur: (c.durationMin || 60) + ' min',
    status: c.status === 'live' ? 'CONFIRMED' : c.status === 'ended' ? 'DONE' : 'PENDING',
    place: c.mode === 'online'
      ? T('db.placeOnline')
      : [(c.upazila || ''), (c.district || '')].filter(Boolean).join(', ') || '—',
  }));
}

/* ---------------- real feed = applications + payments + classes ---------------- */
function buildFeed() {
  const evs = [];
  TPB_STORE.apps().forEach(a => {
    if (TPB_STORE.isMe(a.tutor)) {
      evs.push({ at: a.created, kind: a.status === 'APPROVED' ? 'ok' : a.status === 'REJECTED' ? 'warn' : 'info',
        tk: 'db.feedAppT', sk: 'db.feedAppS', a: a.postTitle, b: a.status });
    } else if (TPB_STORE.isMe(a.guardian)) {
      evs.push({ at: a.created, kind: a.status === 'REJECTED' ? 'warn' : 'info',
        tk: 'db.feedNewAppT', sk: 'db.feedNewAppS', a: a.tutor, b: a.postTitle });
    }
  });
  TPB_STORE.myPayments().forEach(p => {
    evs.push({ at: p.at, kind: 'ok', tk: 'db.feedPayT', sk: 'db.feedPayS', a: tk(p.amount), b: p.method });
  });
  TPB_STORE.myClasses().forEach(c => {
    evs.push({ at: c.scheduledAt || 0, kind: c.status === 'live' ? 'ok' : 'info',
      tk: 'db.feedClassT', sk: 'db.feedClassS', a: c.title || 'Class', b: c.scheduledAt ? fmtDT(c.scheduledAt) : '—' });
  });
  return evs.filter(e => e.at).sort((x, y) => y.at - x.at).slice(0, 6)
    .map(e => ({ ...e, time: timeAgo(e.at) }));
}

/* ---------------- feed + table render ---------------- */
function renderFeed(filter = 'all') {
  const el = document.getElementById('feed');
  const items = buildFeed().filter(f => filter === 'all' ? true : filter === 'sessions' ? f.kind === 'ok' : f.kind !== 'ok');
  el.innerHTML = items.length ? items.map(f => `
    <div class="fcard ${f.kind}">
      <div class="fcard-top">
        <span class="fcard-type">${T(f.tk)}</span>
        <span class="fcard-time">${f.time}</span>
      </div>
      <div class="fcard-sub">${T(f.sk, { a: esc(f.a), b: esc(f.b) })}</div>
    </div>`).join('') : `<div class="empty">${T('db.noItems')}</div>`;
}

function renderTable() {
  const tb = document.getElementById('sessBody');
  const rows = realSessions();
  tb.innerHTML = rows.length ? rows.map(s => `
    <tr data-sid="${esc(s.id)}">
      <td>${s.time}</td><td class="g">${esc(s.subject)}</td><td>${esc(s.with)}</td>
      <td class="${s.mode === 'ONLINE' ? 'c' : 'a'}">${typeName(s.mode)}</td><td>—</td>
      <td><span class="lvl ${s.status === 'DONE' || s.status === 'CONFIRMED' ? 'lvl-confirmed' : 'lvl-pending'}">${s.status === 'DONE' ? T('db.stDone') : statusName(s.status)}</span></td>
    </tr>`).join('') : `<tr><td colspan="6" class="empty">${T('db.noSessions')}</td></tr>`;
}

function openSession(id) {
  const s = realSessions().find(x => x.id === String(id));
  if (!s) return;
  document.getElementById('mTitle').textContent = T('db.sessDetail') + ' · ' + s.subject;
  document.getElementById('mBody').innerHTML = `
    <div class="detail-grid">
      <div class="d"><div class="dk">${T('db.schedule')}</div><div class="dv">${s.time}</div></div>
      <div class="d"><div class="dk">${T('db.tutor')}</div><div class="dv">${esc(s.with)}</div></div>
      <div class="d"><div class="dk">${T('db.mode')}</div><div class="dv">${typeName(s.mode)}</div></div>
      <div class="d"><div class="dk">${T('db.duration')}</div><div class="dv">${s.dur}</div></div>
      <div class="d"><div class="dk">${T('db.status')}</div><div class="dv">${s.status === 'DONE' ? T('db.stDone') : statusName(s.status)}</div></div>
      <div class="d" style="grid-column:1/-1"><div class="dk">${T('db.placeNote')}</div><div class="dv">${esc(s.place)}</div></div>
    </div>
    <div class="btnrow" style="margin-top:16px">
      <a class="btn" href="onlineclass.html?open=${encodeURIComponent(s.id)}">${T('db.openClass')}</a>
      <a class="btn ghost" href="chat.html">${T('db.goMessages')}</a>
      <button class="btn ghost" onclick="closeModal('sessModal')">${T('db.close')}</button>
    </div>`;
  openModal('sessModal');
}

/* ---------------- charts (all real) ---------------- */
function weekCounts() {
  const evs = [];
  TPB_STORE.apps().forEach(a => { if (TPB_STORE.isMe(a.tutor) || TPB_STORE.isMe(a.guardian)) evs.push(a.created); });
  TPB_STORE.myPayments().forEach(p => evs.push(p.at));
  TPB_STORE.myClasses().forEach(c => evs.push(c.scheduledAt || 0));
  const cutoff = Date.now() - 7 * 864e5;
  const counts = WEEK.labels.map(() => 0);
  evs.filter(t => t && t >= cutoff).forEach(t => counts[(new Date(t).getDay() + 1) % 7]++);
  return counts;
}

function statusDist() {
  const mine = TPB_STORE.apps().filter(a => TPB_STORE.isMe(a.tutor) || TPB_STORE.isMe(a.guardian));
  return ['PENDING', 'APPROVED', 'REJECTED'].map(s => mine.filter(a => a.status === s).length);
}

function monthSpend() {
  const now = new Date();
  const labels = [], sums = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(d.toLocaleString('en-GB', { month: 'short' }).toUpperCase());
    sums.push(0);
  }
  TPB_STORE.myPayments().forEach(p => {
    const d = new Date(p.at || 0);
    const off = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
    if (off >= 0 && off <= 5) sums[5 - off] += p.amount || 0;
  });
  return { labels, sums };
}

function charts() {
  const cs = getComputedStyle(document.documentElement);
  const gridCol = (cs.getPropertyValue('--chart-grid') || 'rgba(14, 58, 42, .8)').trim();
  const tickCol = (cs.getPropertyValue('--chart-tick') || '#6f8f7d').trim();
  const tick = { color: tickCol, font: { family: "'JetBrains Mono', monospace", size: 10 } };
  const dayLabels = WEEK.labels.map(l => T('db.day.' + l));

  chartRefs.push(new Chart(document.getElementById('weekChart'), {
    type: 'line',
    data: {
      labels: dayLabels,
      datasets: [{
        label: T('db.tabSessions'), data: weekCounts(),
        borderColor: '#22d3ee', backgroundColor: 'rgba(34, 211, 238, .12)',
        fill: true, tension: .35, borderWidth: 2,
        pointBackgroundColor: '#8b5cf6', pointRadius: 3.5,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 900 },
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridCol }, ticks: tick },
        y: { grid: { color: gridCol }, ticks: { ...tick, stepSize: 1 }, beginAtZero: true, precision: 0 }
      }
    }
  }));

  const subjBorder = cs.getPropertyValue('--bg').trim() || '#030807';
  const dist = statusDist();
  chartRefs.push(new Chart(document.getElementById('subjChart'), {
    type: 'doughnut',
    data: {
      labels: [T('db.stPending'), T('db.stApproved'), T('db.stRejected')],
      datasets: [{
        data: dist,
        backgroundColor: ['rgba(251, 191, 36, .8)', 'rgba(52, 211, 153, .85)', 'rgba(244, 63, 94, .7)'],
        borderColor: subjBorder, borderWidth: 2,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '58%',
      plugins: { legend: { position: 'bottom', labels: { color: tickCol, font: { family: "'JetBrains Mono', monospace", size: 9.5 }, boxWidth: 10 } } }
    }
  }));

  const spend = monthSpend();
  chartRefs.push(new Chart(document.getElementById('spendChart'), {
    type: 'bar',
    data: {
      labels: spend.labels,
      datasets: [{
        label: T('db.feeH2'), data: spend.sums,
        backgroundColor: 'rgba(139, 92, 246, .55)', borderColor: '#8b5cf6', borderWidth: 1.5,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridCol }, ticks: tick },
        y: { grid: { color: gridCol }, ticks: tick, beginAtZero: true }
      }
    }
  }));
}
/* rebuild charts when the user switches theme (colors follow CSS vars) */
window.addEventListener('tpb:theme', () => {
  chartRefs.forEach(c => { try { c.destroy(); } catch (e) {} });
  chartRefs.length = 0;
  charts();
});

/* ---------------- gauge = real profile completeness ---------------- */
function completenessPct() {
  const p = TPB_STORE.profile(TPB_AUTH.name());
  const d = p.docs || {};
  const items = [!!p.photo, TPB_STORE.hasDoc(d, 'nidF', 'nid') || !!d.nidB || !!d.birth];
  if (TPB_AUTH.isTutor()) items.push(!!d.cv, TPB_STORE.hasDoc(d, 'studentIdF', 'studentId'));
  return Math.round(100 * items.filter(Boolean).length / items.length);
}
function gauge(pct) {
  const arc = document.getElementById('gaugeArc');
  const dash = 251;
  arc.style.transition = 'stroke-dashoffset 1.2s ease';
  arc.style.strokeDashoffset = dash * (1 - pct / 100);
  const needle = document.getElementById('gaugeNeedle');
  const deg = -90 + (pct / 100) * 180;
  needle.setAttribute('transform', `rotate(${deg} 100 110)`);
  document.getElementById('gaugeScore').textContent = pct;
  const lvl = document.getElementById('gaugeLevel');
  lvl.textContent = pct >= 85 ? T('db.excellent') : pct >= 60 ? T('db.onTrack') : pct >= 40 ? T('db.behind') : T('db.atRisk');
  lvl.className = 'gauge-lvl' + (pct < 40 ? ' warn' : '');
  const sub = document.querySelector('.gauge-sub');
  if (sub) sub.textContent = T('db.gaugeSub', { a: pct });
}

/* ---------------- real totals ---------------- */
function learnedHours() {
  const mins = TPB_STORE.myClasses()
    .filter(c => c.status === 'ended' || c.status === 'live')
    .reduce((n, c) => n + (c.durationMin || 60), 0);
  return Math.round(mins / 60);
}
function activeDays() {
  const days = new Set();
  TPB_STORE.apps().forEach(a => { if (TPB_STORE.isMe(a.tutor) || TPB_STORE.isMe(a.guardian)) days.add(new Date(a.created).toDateString()); });
  TPB_STORE.myPayments().forEach(p => days.add(new Date(p.at || 0).toDateString()));
  TPB_STORE.myClasses().forEach(c => days.add(new Date(c.scheduledAt || 0).toDateString()));
  days.delete(new Date(0).toDateString());
  return days.size;
}
function paymentsTotal() {
  return TPB_STORE.myPayments().reduce((n, p) => n + (p.amount || 0), 0);
}
function dueNow() {
  return TPB_STORE.hiredMatches().filter(a => !TPB_STORE.paidForApp(a.id)).reduce((n, a) => n + (a.exp || 0), 0);
}

/* ---------------- role panel (already real — kept from v3) ---------------- */
function rolePanel() {
  const role = TPB_AUTH.role();
  const main = document.querySelector('main.grid');
  if (!main) return;
  const old = document.getElementById('realPanel');
  if (old) old.remove();
  const cls = TPB_STORE.myClasses().slice(0, 4);
  const qa = role === 'tutor'
    ? [['tuitions.html', 'briefcase', 'nav.findTuitions'], ['profile.html', 'edit', 'tt.goCard'], ['onlineclass.html', 'video', 'nav.online']]
    : role === 'student'
      ? [['tutors.html', 'users', 'nav.findTutors'], ['onlineclass.html', 'video', 'nav.online'], ['approvals.html', 'badge', 'nav.approvals']]
      : [['post-tuition.html', 'plus', 'nav.post'], ['tutors.html', 'users', 'nav.findTutors'], ['approvals.html', 'badge', 'nav.approvals']];
  const sec = document.createElement('section');
  sec.className = 'col';
  sec.id = 'realPanel';
  sec.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h2>${T(role === 'tutor' ? 'db.tClassesH2' : 'db.classesH2')}</h2>
        <a class="mini-btn" href="onlineclass.html"><i data-icon="video"></i>${T('nav.online')}</a></div>
      <div>${cls.length ? cls.map(c => `
        <div class="th-item">
          <div class="avatar ${c.mode === 'online' ? 'cyan' : 'amber'}"><i data-icon="${c.mode === 'online' ? 'video' : 'pin'}"></i></div>
          <div class="th-mid">
            <div class="th-name">${esc(c.title)} <span class="lvl ${c.status === 'live' ? 'lvl-confirmed' : 'lvl-pending'}">${c.status.toUpperCase()}</span></div>
            <div class="th-sub">${esc(otherOf(c))} · ${new Date(c.scheduledAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
          </div>
          <div class="th-side">
            <a class="mini-btn" href="onlineclass.html?open=${c.id}">${T('oc.join')}</a>
            ${c.mode === 'offline' && c.district ? `<a class="mini-btn ghost-mb" href="map.html?cls=${c.id}"><i data-icon="map"></i>${T('ui.map')}</a>` : ''}
          </div>
        </div>`).join('') : `<div class="empty">${T('db.noRealClasses')}</div>`}</div>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>${T('db.quickRoleH2')}</h2><span class="p-note">${TPB_AUTH.roleLabel()}</span></div>
      <div class="btnrow">${qa.map(([href, ic, key]) => `<a class="btn" href="${href}"><i data-icon="${ic}"></i><span>${T(key)}</span></a>`).join('')}</div>
    </div>`;
  main.appendChild(sec);
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(sec);
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  renderFeed();
  renderTable();
  rolePanel();
  TPB_STORE.onChange(() => { rolePanel(); renderFeed(); renderTable(); });
  charts();
  gauge(completenessPct());

  /* top tutors = real published + verified teachers only */
  const tops = TPB_STORE.publishedDirs().filter(d => TPB_STORE.isVerified(d.user)).slice(0, 5);
  document.getElementById('topTutors').innerHTML = tops.length ? tops.map((t, i) =>
    `<li><span class="rk">#${i + 1}</span><span class="nm">${esc(t.user)}</span><span class="sc">✓ ${T('ui.verified')}</span></li>`
  ).join('') : `<li><span class="nm" style="color:var(--dim)">${T('db.noTutors')}</span></li>`;

  document.getElementById('feedTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#feedTabs button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    renderFeed(b.dataset.f);
  });

  document.getElementById('sessBody').addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-sid]');
    if (tr) openSession(tr.dataset.sid);
  });
  document.getElementById('mClose').addEventListener('click', () => closeModal('sessModal'));

  document.getElementById('bookBtn').addEventListener('click', () => {
    location.href = 'tutors.html';
  });
  document.getElementById('reportBtn').addEventListener('click', () => {
    toast(T('db.reportToast'), 'ok', 4500);
  });
  document.getElementById('modeBtn').addEventListener('click', () => {
    location.href = 'payments.html';
  });

  /* session badges + application status bars — real */
  const clsAll = TPB_STORE.myClasses();
  document.getElementById('bCompleted').textContent = clsAll.filter(c => c.status === 'ended').length;
  document.getElementById('bUpcoming').textContent = clsAll.filter(c => c.status !== 'ended' && c.scheduledAt > Date.now()).length;
  document.getElementById('bStreakTxt').textContent = T('db.streakDays', { a: activeDays() }).toUpperCase();
  const distBars = statusDist();
  const tot = Math.max(1, distBars.reduce((x, y) => x + y, 0));
  [['Pending', 0], ['Approved', 1], ['Rejected', 2]].forEach(([nm, i]) => {
    document.getElementById('v' + nm).textContent = distBars[i];
    document.getElementById('f' + nm).style.width = Math.round(100 * distBars[i] / tot) + '%';
  });
  const stNote = document.getElementById('appStatusNote');
  if (stNote) stNote.textContent = distBars.reduce((x, y) => x + y, 0) + ' total';

  /* top stats — real */
  animateCount(document.getElementById('stHours'), learnedHours(), ' hrs');
  document.getElementById('stStreak').textContent = T('db.streakDays', { a: activeDays() });
  document.getElementById('stSpend').textContent = tk(paymentsTotal());
  const upcoming = realSessions().filter(s => s.at > Date.now());
  document.getElementById('fSess').textContent = T('db.fThisWeek', { a: upcoming.length });
  document.getElementById('fHours').textContent = T('db.fHoursTotal', { a: learnedHours() });
  document.getElementById('fDue').textContent = T('db.fDue', { a: tk(dueNow()) });

  /* alert strip = next real upcoming class */
  const next = upcoming.sort((a, b) => a.at - b.at)[0];
  document.getElementById('alertStripText').textContent = next
    ? T('db.nextSession', { a: next.subject.toUpperCase(), b: String(next.with).toUpperCase(), c: next.time })
    : T('db.nextSessionEmpty');
  document.getElementById('alertStripSub').textContent = next
    ? T('db.autoReminder', { a: next.place })
    : T('db.autoReminderNone');
  document.querySelector('.alertstrip').classList.add('active');
});
