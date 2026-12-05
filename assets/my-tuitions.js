/* ============================================================
   TUTORPOINT BANGLADESH · my-tuitions.js v1.0
   Role-aware "MY TUITIONS" page:
   · guardian → my tuition posts (applications + hired tutor)
   · student  → my class requests (status on every request)
   · teacher  → my applications on the tuition board
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!TPB_AUTH.requireAuth()) return;
  TPB_AUTH.decorate();

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const badge = s => {
    const v = String(s || 'PENDING').toUpperCase();
    const cls = (v === 'APPROVED' || v === 'PAID' || v === 'OPEN' || v === 'LIVE') ? 'lvl-confirmed'
      : (v === 'REJECTED' || v === 'CLOSED' || v === 'ENDED') ? 'lvl-rejected' : 'lvl-pending';
    return `<span class="lvl ${cls}">${esc(v)}</span>`;
  };

  function rows() {
    if (TPB_AUTH.isGuardian()) {
      const out = [];
      TPB_STORE.posts().filter(p => TPB_STORE.isMe(p.guardian)).forEach(p => {
        const apps = TPB_STORE.appsForPost(p.id);
        const hired = apps.filter(a => a.status === 'APPROVED');
        const when = p.created || (p.posted ? Date.now() - p.posted * 86400000 : Date.now());
        out.push({
          id: p.id,
          d: when,
          t: p.title || p.postTitle || 'Tuition post',
          sub: `${T('mt.postedOn')} ${new Date(when).toLocaleDateString()} · ${T('mt.appsCount', { a: apps.length })}`
            + (hired.length ? ` · ${T('mt.hiredTo', { a: hired[0].tutor })}` : '')
            + (p.exp ? ` · ${tk(p.exp)}/mo` : ''),
          s: p.status || 'open',
        });
      });
      return out;
    }
    if (TPB_AUTH.isStudent()) {
      return TPB_STORE.mySApps().filter(a => TPB_STORE.isMe(a.student)).map(a => ({
        appId: a.id,
        d: a.created || Date.now(),
        t: a.subject || a.post || 'Class request',
        sub: `${T('mt.withTutor', { a: a.tutor })} · ${new Date(a.created || Date.now()).toLocaleDateString()}`,
        s: a.status || 'PENDING',
      }));
    }
    return TPB_STORE.myApps().map(a => ({
      appId: a.id,
      d: a.created || Date.now(),
      t: a.postTitle || 'Tuition',
      sub: `${T('mt.byGuardian', { a: a.guardian })}${a.exp ? ' · ' + tk(a.exp) + '/mo' : ''} · ${new Date(a.created || Date.now()).toLocaleDateString()}`,
      s: a.status || 'PENDING',
    }));
  }

  function render() {
    const el = document.getElementById('mtList');
    if (!el) return;
    const g = TPB_AUTH.isGuardian(), s = TPB_AUTH.isStudent();
    const hint = document.getElementById('mtSub');
    hint.textContent = g ? T('mt.subG') : s ? T('mt.subS') : T('mt.subT');

    const list = rows().sort((a, b) => (b.d || 0) - (a.d || 0));
    const active = list.filter(r => ['PENDING', 'OPEN', 'LIVE'].includes(String(r.s).toUpperCase())).length;
    const done = list.filter(r => ['APPROVED', 'PAID'].includes(String(r.s).toUpperCase())).length;
    document.getElementById('mtTotal').textContent = list.length;
    document.getElementById('mtActive').textContent = active;
    document.getElementById('mtDone').textContent = done;

    el.innerHTML = list.length ? list.map((r, i) => {
      /* inline actions per role: guardian manages the post · student and
         teacher can withdraw/cancel anything still PENDING */
      const acts = [];
      if (g && r.id != null) {
        acts.push(`<a class="mini-btn" href="post-tuition.html?edit=${encodeURIComponent(r.id)}">EDIT</a>`);
        if (String(r.s).toLowerCase() === 'open') acts.push(`<button class="mini-btn ghost-mb" data-cancel="${esc(r.id)}">CANCEL</button>`);
        acts.push(`<button class="mini-btn ghost-mb" data-del="${esc(r.id)}">DELETE</button>`);
      }
      if (!g && String(r.s).toUpperCase() === 'PENDING' && r.appId != null) {
        acts.push(`<button class="mini-btn ghost-mb" data-withdraw="${esc(r.appId)}" data-kind="${s ? 'sapp' : 'app'}">WITHDRAW</button>`);
      }
      return `<li><span class="rk">◈</span>
      <span class="nm">${esc(r.t)}<br><span class="doc-sub">${r.sub}</span></span>
      <span class="sc">${badge(r.s)}${acts.length ? '<span style="margin-left:8px">' + acts.join('') + '</span>' : ''}</span></li>`;
    }).join('')
      : `<li><span class="rk">·</span><span class="nm" style="color:var(--dim)">${T(g ? 'mt.emptyG' : s ? 'mt.emptyS' : 'mt.emptyT')}</span></li>`;
  }

  /* actions: edit (deep link) · delete · cancel · withdraw (all confirmed) */
  document.getElementById('mtList').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    const can = e.target.closest('[data-cancel]');
    const wd = e.target.closest('[data-withdraw]');
    if (del) {
      const p = TPB_STORE.posts().find(x => String(x.id) === String(del.dataset.del));
      confirmBox(T('tj.delTitle', 'Delete tuition post?'),
        T('tj.delMsg', { a: p ? (p.title || '') : '' }) || ('Delete "' + (p ? p.title : 'this post') + '" permanently?'),
        T('tj.delOk', 'DELETE')).then((v) => {
          if (!v) return;
          TPB_STORE.removePost(+del.dataset.del);
          toast(T('tj.delToast', 'Post deleted.'), 'info');
          render();
        });
    }
    if (can) {
      const p = TPB_STORE.posts().find(x => String(x.id) === String(can.dataset.cancel));
      confirmBox(T('tj.cancelTitle', 'Cancel this tuition?'),
        T('tj.cancelMsg', { a: p ? (p.title || '') : '' }) || ('The post will be hidden from the board — reopen any time.'),
        T('tj.cancelOk', 'CANCEL POST')).then((v) => {
          if (!v) return;
          TPB_STORE.togglePostStatus(+can.dataset.cancel);
          toast(T('tj.closedToast'), 'info', 4200);
          render();
        });
    }
    if (wd) {
      confirmBox(T('mt.withdrawTitle', 'Withdraw application?'),
        T('mt.withdrawMsg', 'Your pending application will be removed.'), T('mt.withdrawOk', 'WITHDRAW'))
        .then((v) => {
          if (!v) return;
          if (wd.dataset.kind === 'sapp') TPB_STORE.withdrawSApp(wd.dataset.withdraw);
          else TPB_STORE.withdrawApp(wd.dataset.withdraw);
          toast(T('mt.withdrawn', 'Application withdrawn.'), 'info');
          render();
        });
    }
  });

  render();
  if (TPB_STORE.onChange) TPB_STORE.onChange(render);
});
