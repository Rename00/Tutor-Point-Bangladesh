/* ============================================================
   TUTORPOINT BANGLADESH · chat (chat.html)
   approval-gated guardian ↔ tutor messaging — realtime:
   every message syncs instantly to all open tabs/windows.
   ============================================================ */

let activeId = null;

const role = () => TPB_AUTH.role();                     /* 'guardian' | 'tutor' */
const otherRole = () => role() === 'tutor' ? 'guardian' : 'tutor';

/* ---------------- helpers ---------------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}
function otherOf(t) {
  /* the participant whose name is not "me" */
  return TPB_STORE.isMe(t.guardian) ? t.tutor : t.guardian;
}
function nowHM() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }

function unreadOf(t) {
  const m = TPB_STORE.msgs(t.id);
  const rd = (t.read || {})[role()] || 0;
  if (t.status !== 'open' || !m.length || m.length <= rd) return 0;
  return m[m.length - 1].side !== role() ? m.length - rd : 0;
}

/* ---------------- thread list ---------------- */
function renderThreads() {
  const list = TPB_STORE.myThreads();
  const el = document.getElementById('thList');
  document.getElementById('thCount').textContent = T('ch.threads', { a: list.length });
  document.getElementById('cSess').textContent = T('ch.sbConversations') + ' ' + list.length;
  document.getElementById('cTotal').textContent = list.reduce((n, t) => n + TPB_STORE.msgs(t.id).length, 0);

  el.innerHTML = list.length ? list.map((t, i) => {
    const m = TPB_STORE.msgs(t.id);
    const last = m.length ? m[m.length - 1] : null;
    const un = unreadOf(t);
    const tone = i % 3 === 1 ? 'cyan' : i % 3 === 2 ? 'amber' : '';
    return `
    <div class="th-item ${t.id === activeId ? 'on' : ''}" data-th="${t.id}">
      <div class="avatar ${tone}">${initials(otherOf(t))}</div>
      <div class="th-mid">
        <div class="th-name">${esc(otherOf(t))}
          <span class="lvl ${t.status === 'open' ? 'lvl-confirmed' : 'lvl-pending'}">${t.status === 'open' ? T('ch.open') : T('ch.lockedPending')}</span></div>
        <div class="th-sub">${last ? esc(last.text) : T('ch.noMsgsSub')}</div>
      </div>
      <div class="th-side">
        <div class="th-time">${last ? last.time : ''}</div>
        ${un ? `<span class="th-unread">${un}</span>` : ''}
      </div>
    </div>`;
  }).join('') : `<div class="empty">${T('ch.noThreads')}</div>`;
}

/* ---------------- chat pane ---------------- */
function renderChat() {
  const t = activeId ? TPB_STORE.thread(activeId) : null;
  const box = document.getElementById('msgbox');
  const lock = document.getElementById('lockbox');
  const row = document.getElementById('chatInputRow');
  const st = document.getElementById('chStatus');

  if (!t) {
    const scBtn0 = document.getElementById('startClass');
    if (scBtn0) scBtn0.style.display = 'none';
    document.getElementById('chName').textContent = T('ch.noConv');
    document.getElementById('chSub').textContent = T('ch.pickConv');
    document.getElementById('chAvatar').textContent = '—';
    box.innerHTML = `<div class="empty">${T('ch.noConvEmpty')}</div>`;
    lock.innerHTML = '';
    row.style.display = 'none';
    st.textContent = T('ch.selectConv');
    return;
  }

  const other = otherOf(t);
  const scBtn = document.getElementById('startClass');
  if (scBtn) scBtn.style.display = t.status === 'open' ? '' : 'none';
  document.getElementById('chName').textContent = other;
  document.getElementById('chSub').textContent =
    (t.post ? T('ch.re', { a: t.post }) : T('ch.direct')) + ' · ' +
    otherRole().toUpperCase() + ' · ' + (t.status === 'open' ? T('ch.chatUnlockedSub') : T('ch.awaiting'));
  document.getElementById('chAvatar').textContent = initials(other);

  const msgs = TPB_STORE.msgs(t.id);
  /* read receipts: my message at index i is READ once the other side's
     read-count has passed it (threads keep per-role read counts) */
  const theirRead = (t.read || {})[otherRole()] || 0;
  box.innerHTML = msgs.length ? msgs.map((m, i) => {
    if (m.side === 'system') {
      return `<div class="msg-sys">✓ ${esc(m.text)} · ${m.time}</div>`;
    }
    let ticks = '';
    if (m.side === role() && t.status === 'open') {
      ticks = (theirRead >= i + 1)
        ? '<span class="rt rt-read">✓✓</span>'
        : '<span class="rt">✓</span>';
    }
    return `
    <div class="msg ${m.side === role() ? 'me' : 'them'}">${esc(m.text)}
      <span class="mt">${m.side === role() ? T('ch.you') : m.side.toUpperCase()} · ${m.time}${ticks}</span></div>`;
  }).join('') : `<div class="empty">${T('ch.noMsgs')}</div>`;
  box.scrollTop = box.scrollHeight;

  if (t.status === 'pending') {
    row.style.display = 'none';
    if (role() === 'tutor') {
      st.textContent = T('ch.lockedStatus');
      lock.innerHTML = `<div class="lockbanner locked"><i data-icon="lock"></i>${T('ch.lockedMsg', { a: esc(t.post) })}</div>`;
    } else {
      st.textContent = T('ch.appPending');
      lock.innerHTML = `<div class="lockbanner"><i data-icon="sparkle"></i>${T('ch.appliedMsg', { a: esc(t.tutor), b: esc(t.post) })}
        <button class="mini-btn" id="approveHere">${T('ch.approveUnlock')}</button></div>`;
      document.getElementById('approveHere').addEventListener('click', () => approveThread(t.id));
    }
  } else {
    lock.innerHTML = '';
    row.style.display = 'flex';
    st.textContent = T('ch.unlocked');
  }
}

function renderAll() {
  renderThreads();
  renderChat();
  const badge = TPB_STORE.unread();
  document.querySelectorAll('[data-msgbadge]').forEach(el => { el.textContent = badge > 0 ? badge : ''; });
}

function openThread(id) {
  activeId = id;
  TPB_STORE.markRead(id, role());
  renderAll();
}

/* guardian approves a pending application right from the chat pane */
function approveThread(id) {
  const t = TPB_STORE.thread(id);
  if (!t) return;
  const app = TPB_STORE.apps().find(a => a.tutor === t.tutor && a.postTitle === t.post);
  const res = app ? TPB_STORE.approveApp(app.id) : null;
  if (res) {
    TPB_STORE.markRead(id, role());
    toast(T('ch.approveToast', { a: t.tutor }), 'ok', 4500);
  }
  renderAll();
}

/* ---------------- sending (realtime — the other tab sees it instantly) ---------------- */
function send() {
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  const t = activeId ? TPB_STORE.thread(activeId) : null;
  if (!t || t.status !== 'open' || !text) return;
  input.value = '';
  TPB_STORE.pushMsg(t.id, { side: role(), text, time: nowHM() });
  TPB_STORE.markRead(t.id, role());
  renderAll();
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (window.TPB_AUTH && !TPB_AUTH.isAuthed()) return; /* redirecting to login */
  renderAll();
  /* deep link (chat.html?th=<id>, e.g. OPEN CHAT from the approvals console) */
  const want = new URLSearchParams(location.search).get('th');
  const first = (want && TPB_STORE.myThreads().find(t => t.id === want)) || TPB_STORE.myThreads()[0];
  if (first) openThread(first.id);

  /* realtime: any change from any tab re-renders from the shared store */
  TPB_STORE.onChange(() => {
    renderAll();
    if (activeId && document.hasFocus()) TPB_STORE.markRead(activeId, role());
  });

  /* returning to this tab: mark the open thread read + refresh */
  window.addEventListener('focus', () => {
    if (activeId) TPB_STORE.markRead(activeId, role());
    renderAll();
  });

  document.getElementById('thList').addEventListener('click', (e) => {
    const it = e.target.closest('[data-th]');
    if (it) openThread(it.dataset.th);
  });

  document.getElementById('sendBtn').addEventListener('click', send);
  document.getElementById('msgInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send();
  });
});


/* v3: START ONLINE CLASS with the open-thread partner */
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('startClass');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (!activeId) return;
    const t = TPB_STORE.thread(activeId);
    if (!t || t.status !== 'open') return;
    const other = TPB_STORE.isMe(t.tutor) ? t.guardian : t.tutor;
    const cls = TPB_STORE.addClass({
      id: 'cls' + Date.now(),
      title: t.post ? t.post.slice(0, 40) : 'Live class',
      tutor: other, student: TPB_AUTH.name(),
      subject: t.post || 'Live class', mode: 'online',
      district: '', upazila: '', area: '',
      scheduledAt: Date.now(), durationMin: 60,
      status: 'live', startedAt: Date.now(), by: TPB_AUTH.name(),
    });
    TPB_STORE.pushMsg(activeId, {
      side: 'system',
      text: 'OnlineClass started — joining the live room.',
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    });
    location.href = 'onlineclass.html?open=' + cls.id;
  });
});
