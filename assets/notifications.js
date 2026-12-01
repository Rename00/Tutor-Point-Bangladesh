/* ============================================================
   TUTORPOINT BANGLADESH · notifications (notifications.html)
   realtime per-user activity feed — every item comes from a
   real store event: application, approval, payment, class,
   message, demo request, verification.
   ============================================================ */

function timeAgo(ts) {
  const d = Date.now() - (ts || 0);
  if (d < 6e4) return 'just now';
  if (d < 36e5) return Math.round(d / 6e4) + 'm ago';
  if (d < 864e5) return Math.round(d / 36e5) + 'h ago';
  return Math.round(d / 864e5) + 'd ago';
}

const KIND_KEY = { ok: 'nn.kOk', info: 'nn.kInfo', warn: 'nn.kWarn' };
const KIND_ICON = { ok: 'check', info: 'info', warn: 'alert' };

function renderNotifs() {
  const wrap = document.getElementById('notifList');
  if (!wrap) return;
  const items = TPB_STORE.notifsFor();
  const unread = items.filter(n => !n.read).length;
  const cnt = document.getElementById('nnCount');
  if (cnt) cnt.textContent = unread;

  wrap.innerHTML = items.length ? items.map(n => `
    <div class="fcard ${n.kind}${n.read ? '' : ' unread'}" data-nid="${n.id}" data-href="${n.href || '#'}">
      <div class="fcard-top">
        <span class="fcard-type"><i data-icon="${KIND_ICON[n.kind] || 'info'}"></i> ${T(KIND_KEY[n.kind] || 'nn.kInfo')}</span>
        <span class="fcard-time">${timeAgo(n.at)}</span>
      </div>
      <div class="fcard-sub">${T(n.tk, n.p || {})}${n.read ? '' : ` &nbsp;<b class="unread-tag">● ${T('nn.unread')}</b>`}</div>
    </div>`).join('') : `<div class="empty">${T('nn.empty')}</div>`;

  if (typeof TPB_UI !== 'undefined' && TPB_UI.refreshIcons) TPB_UI.refreshIcons(wrap);
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (window.TPB_AUTH && !TPB_AUTH.isAuthed()) return; /* redirecting to login */

  renderNotifs();
  TPB_AUTH.decorate();

  /* realtime: any change from any tab re-renders + refreshes the bell badge */
  TPB_STORE.onChange(() => {
    renderNotifs();
    TPB_AUTH.decorate();
  });

  document.getElementById('notifList').addEventListener('click', (e) => {
    const card = e.target.closest('[data-nid]');
    if (!card) return;
    TPB_STORE.markNotifRead(card.dataset.nid);
    const href = card.dataset.href;
    if (href && href !== '#') location.href = href; else renderNotifs();
  });

  document.getElementById('nnMarkAll').addEventListener('click', () => {
    TPB_STORE.markAllNotifsRead();
    toast(T('nn.allRead'), 'ok', 3200);
  });
  document.getElementById('nnClear').addEventListener('click', () => {
    TPB_STORE.clearMyNotifs();
    toast(T('nn.cleared'), 'info', 3200);
  });

  /* header clock */
  const ck = document.getElementById('clock');
  if (ck) setInterval(() => { ck.textContent = new Date().toLocaleTimeString('en-GB'); }, 1000);
});
