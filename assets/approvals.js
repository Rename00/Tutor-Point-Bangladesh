/* ============================================================
   TUTORPOINT BANGLADESH · approvals console (approvals.html) v3
   Role-aware:
   · GUARDIAN — approves teacher applications (chat unlocks)
   · TEACHER  — approves student class requests (chat + class
                created, online or offline)
   · STUDENT  — tracks their own requests
   ============================================================ */

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function T(key, vars) { return (typeof TPB_I18N !== 'undefined') ? TPB_I18N.t(key, vars) : key; }
function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}
function timeAgo(ts) {
  const m = Math.max(1, Math.round((Date.now() - (ts || Date.now())) / 6e4));
  if (m < 60) return m + 'm ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + 'h ago';
  return Math.round(h / 24) + 'd ago';
}

/* ---------------- counters into the shared panel ids ---------------- */
function setCounts(p, ok, no) {
  const sp = document.getElementById('stPending'); if (sp) sp.textContent = p;
  document.getElementById('cPend').textContent = p;
  document.getElementById('cOk').textContent = ok;
  document.getElementById('cNo').textContent = no;
  const apB = document.querySelector('#apBadge b');
  if (apB) apB.textContent = p;
  document.getElementById('sbPend').textContent = p;
  document.getElementById('sbOk').textContent = ok;
  document.getElementById('sbNo').textContent = no;
}

function setHead(kind) {
  const h = (id, key) => { const el = document.querySelector(`[data-i18n="${id}"]`); if (el) el.textContent = T(key); };
  if (kind === 'tutor') {
    h('ap.consoleH2', 'ap.tConsoleH2');
    h('ap.pendingH2', 'ap.tPendingH2');
    h('ap.decidedH2', 'ap.tDecidedH2');
    document.querySelectorAll('[data-i18n="ap.approveNote"]').forEach(el => el.textContent = T('ap.tApproveNote'));
    document.querySelectorAll('[data-i18n="ap.decidedNote"]').forEach(el => el.textContent = T('ap.tDecidedNote'));
    document.querySelectorAll('[data-i18n="ap.sbPending"]').forEach(el => el.textContent = T('ap.tSbPending'));
    document.querySelectorAll('[data-i18n="ap.sbApproved"]').forEach(el => el.textContent = T('ap.tSbApproved'));
  } else if (kind === 'student') {
    h('ap.consoleH2', 'ap.sConsoleH2');
    h('ap.pendingH2', 'ap.sPendingH2');
    h('ap.decidedH2', 'ap.sDecidedH2');
  }
}

/* ---------------- GUARDIAN view (teacher applications) ---------------- */
/* the post's DISPLAY name (typed by the guardian) — falls back to account name */
function guardianNameOf(a) {
  const p = TPB_STORE.posts().find(x => String(x.id) === String(a.postId));
  return (p && p.guardianName) || a.guardian;
}
function appRowHtml(a) {
  const mine = TPB_STORE.isMe(a.guardian);
  return `
  <div class="arow">
    <div class="avatar">${initials(a.tutor)}</div>
    <div class="arow-mid">
      <div class="arow-name">${esc(a.tutor)}${TPB_STORE.isVerified(a.tutor) ? ` <span class="vbadge"><i data-icon="badge"></i>${T('ui.verified')}</span>` : ''}
        <span class="lvl lvl-pending">${T('ap.lvlPending')}</span></div>
      <div class="arow-sub">${T('ap.appliedFor', { a: esc(a.postTitle) })}${mine ? ` · <span class="you">${T('ap.yourPost')}</span>` : ' · ' + T('ap.postedBy', { a: esc(guardianNameOf(a)) })}
        · ${T('ap.expects', { a: tk(a.exp || 0), b: daysName(a.days || '3 days'), c: timeAgo(a.created) })}</div>
    </div>
    <div class="arow-acts">
      <button class="mini-btn" data-ok="${a.id}">${T('ap.approveUnlock')}</button>
      <button class="mini-btn ghost-mb" data-no="${a.id}">${T('ap.rejectBtn')}</button>
    </div>
  </div>`;
}
function decidedRowHtml(a) {
  const ok = a.status === 'APPROVED';
  const mine = TPB_STORE.isMe(a.guardian);
  const th = TPB_STORE.threads().find(t => t.tutor === a.tutor && t.post === a.postTitle);
  return `
  <div class="arow ${ok ? 'ok' : 'no'}">
    <div class="avatar ${ok ? '' : 'red'}">${initials(a.tutor)}</div>
    <div class="arow-mid">
      <div class="arow-name">${esc(a.tutor)}${TPB_STORE.isVerified(a.tutor) ? ` <span class="vbadge"><i data-icon="badge"></i>${T('ui.verified')}</span>` : ''}
        <span class="lvl ${ok ? 'lvl-confirmed' : 'lvl-rejected'}">${ok ? T('ap.lvlApproved') : T('ap.lvlRejected')}</span></div>
      <div class="arow-sub"><b>${esc(a.postTitle)}</b>${mine ? ` · ${T('ap.yourPost')}` : ' · ' + T('ap.postedBy', { a: esc(guardianNameOf(a)) })} · ${T('ap.decidedSub', { a: '', b: timeAgo(a.created) })}</div>
    </div>
    <div class="arow-acts">
      ${ok ? `<button class="mini-btn" data-chat="${th ? th.id : ''}">${T('ap.openChat')}</button>` : ''}
    </div>
  </div>`;
}

function renderGuardian() {
  const apps = TPB_STORE.apps();
  const pending = apps.filter(a => a.status === 'PENDING');
  const approved = apps.filter(a => a.status === 'APPROVED');
  const rejected = apps.filter(a => a.status === 'REJECTED');
  setCounts(pending.length, approved.length, rejected.length);
  document.getElementById('pendingList').innerHTML = pending.length
    ? pending.map(appRowHtml).join('')
    : `<div class="empty">${T('ap.pendingEmpty')}</div>`;
  const decided = [...approved, ...rejected];
  document.getElementById('decidedList').innerHTML = decided.length
    ? decided.map(decidedRowHtml).join('')
    : `<div class="empty">${T('ap.noDecisions')}</div>`;
}

/* ---------------- TEACHER view (student class requests) ---------------- */
function sAppRowHtml(a) {
  return `
  <div class="arow">
    <div class="avatar cyan">${initials(a.student)}</div>
    <div class="arow-mid">
      <div class="arow-name">${esc(a.student)}
        <span class="lvl lvl-pending">${T('ap.lvlPending')}</span></div>
      <div class="arow-sub"><b>${esc(a.subject)}</b> · ${esc(a.classLevel || '')} ·
        <span class="lvl">${a.mode === 'online' ? 'ONLINE' : 'OFFLINE'}</span>
        ${a.mode === 'offline' && (a.district || a.upazila) ? ` · <a href="map.html?to=${encodeURIComponent(a.district || '')}&up=${encodeURIComponent(a.upazila || '')}"><i data-icon="map"></i>${esc(a.upazila ? a.upazila + ', ' : '')}${esc(a.district || '')}</a>` : ''}
        · ${timeAgo(a.created)}${a.note ? ` — “${esc(a.note)}”` : ''}</div>
    </div>
    <div class="arow-acts">
      <button class="mini-btn" data-sok="${a.id}">${T('ap.tApprove')}</button>
      <button class="mini-btn ghost-mb" data-sno="${a.id}">${T('ap.rejectBtn')}</button>
    </div>
  </div>`;
}
function sDecidedRowHtml(a) {
  const ok = a.status === 'APPROVED';
  const th = TPB_STORE.threads().find(t => t.post === null &&
    String(t.tutor).toUpperCase() === String(a.tutor).toUpperCase() &&
    String(t.guardian || '').toUpperCase() === String(a.student).toUpperCase());
  return `
  <div class="arow ${ok ? 'ok' : 'no'}">
    <div class="avatar ${ok ? 'cyan' : 'red'}">${initials(a.student)}</div>
    <div class="arow-mid">
      <div class="arow-name">${esc(a.student)}
        <span class="lvl ${ok ? 'lvl-confirmed' : 'lvl-rejected'}">${ok ? T('ap.lvlApproved') : T('ap.lvlRejected')}</span></div>
      <div class="arow-sub"><b>${esc(a.subject)}</b> · ${esc(a.classLevel || '')} · ${a.mode.toUpperCase()} · ${timeAgo(a.created)}</div>
    </div>
    <div class="arow-acts">
      ${ok ? `<button class="mini-btn" data-chat="${th ? th.id : ''}">${T('ap.openChat')}</button>` : ''}
    </div>
  </div>`;
}

function renderTutor() {
  const apps = TPB_STORE.sApps().filter(a => TPB_STORE.isMe(a.tutor));
  const pending = apps.filter(a => a.status === 'PENDING');
  const approved = apps.filter(a => a.status === 'APPROVED');
  const rejected = apps.filter(a => a.status === 'REJECTED');
  setCounts(pending.length, approved.length, rejected.length);
  document.getElementById('pendingList').innerHTML = pending.length
    ? pending.map(sAppRowHtml).join('')
    : `<div class="empty">${T('ap.tPendingEmpty')}</div>`;
  const decided = [...approved, ...rejected];
  document.getElementById('decidedList').innerHTML = decided.length
    ? decided.map(sDecidedRowHtml).join('')
    : `<div class="empty">${T('ap.noDecisions')}</div>`;
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(document.querySelector('main.grid'));
}

/* ---------------- STUDENT view (own requests) ---------------- */
function mySRowHtml(a) {
  const cls = a.status === 'APPROVED' ? 'lvl-confirmed' : a.status === 'REJECTED' ? 'lvl-rejected' : 'lvl-pending';
  return `
  <div class="arow ${a.status === 'APPROVED' ? 'ok' : a.status === 'REJECTED' ? 'no' : ''}">
    <div class="avatar ${a.status === 'APPROVED' ? 'cyan' : ''}">${initials(a.tutor)}</div>
    <div class="arow-mid">
      <div class="arow-name">${esc(a.tutor)}
        <span class="lvl ${cls}">${a.status}</span></div>
      <div class="arow-sub"><b>${esc(a.subject)}</b> · ${esc(a.classLevel || '')} · ${a.mode.toUpperCase()}
        · ${timeAgo(a.created)}${a.note ? ` — “${esc(a.note)}”` : ''}</div>
    </div>
    <div class="arow-acts">
      ${a.status === 'APPROVED' ? `<button class="mini-btn" data-opencls="1">${T('oc.goClass')}</button>` : ''}
    </div>
  </div>`;
}

function renderStudent() {
  const mine = TPB_STORE.sApps().filter(a => TPB_STORE.isMe(a.student));
  const pending = mine.filter(a => a.status === 'PENDING');
  const decided = mine.filter(a => a.status !== 'PENDING');
  setCounts(pending.length, decided.filter(a => a.status === 'APPROVED').length, decided.filter(a => a.status === 'REJECTED').length);
  document.getElementById('pendingList').innerHTML = pending.length
    ? pending.map(mySRowHtml).join('')
    : `<div class="empty">${T('ap.sPendingEmpty')}</div>`;
  document.getElementById('decidedList').innerHTML = decided.length
    ? decided.map(mySRowHtml).join('')
    : `<div class="empty">${T('ap.noDecisions')}</div>`;
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(document.querySelector('main.grid'));
}

/* ---------------- dispatch ---------------- */
function render() {
  if (TPB_AUTH.isTutor()) { setHead('tutor'); renderTutor(); return; }
  if (TPB_AUTH.isStudent()) { setHead('student'); renderStudent(); return; }
  setHead('guardian'); renderGuardian();
}

/* ---------------- actions ---------------- */
function approve(id) {
  const res = TPB_STORE.approveApp(id);
  if (!res) return;
  toast(T('ap.approveToast', { a: res.app.tutor }), 'ok', 5200);
  render();
  TPB_AUTH.decorate();
}
function reject(id) {
  const app = TPB_STORE.apps().find(x => x.id === id);
  if (!app) return;
  TPB_STORE.setAppStatus(id, 'REJECTED');
  toast(T('ap.rejectToast', { a: app.tutor }), 'info', 4500);
  render();
}
function approveS(id) {
  const res = TPB_STORE.approveSApp(id);
  if (!res) return;
  toast(T('ap.tApproveToast', { a: res.app.student }), 'ok', 5200);
  render();
  TPB_AUTH.decorate();
}
function rejectS(id) {
  TPB_STORE.setSAppStatus(id, 'REJECTED');
  const a = TPB_STORE.sApps().find(x => x.id === id);
  toast(T('ap.rejectToast', { a: a ? a.student : '' }), 'info', 4500);
  render();
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (window.TPB_AUTH && !TPB_AUTH.isAuthed()) return; /* redirecting to login */
  render();

  TPB_STORE.onChange(() => {
    render();
    TPB_AUTH.decorate();
  });

  document.querySelector('main.grid').addEventListener('click', (e) => {
    const ok = e.target.closest('[data-ok]');
    const no = e.target.closest('[data-no]');
    const sok = e.target.closest('[data-sok]');
    const sno = e.target.closest('[data-sno]');
    const chat = e.target.closest('[data-chat]');
    const ocls = e.target.closest('[data-opencls]');
    if (ok) approve(ok.dataset.ok);
    if (no) reject(no.dataset.no);
    if (sok) approveS(sok.dataset.sok);
    if (sno) rejectS(sno.dataset.sno);
    if (chat) location.href = chat.dataset.chat ? 'chat.html?th=' + chat.dataset.chat : 'chat.html';
    if (ocls) location.href = 'onlineclass.html';
  });
});
