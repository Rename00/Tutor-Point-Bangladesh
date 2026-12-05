/* ============================================================
   TUTORPOINT BANGLADESH · tuition board (tuitions.html)
   open tuition posts + filters + matching + apply flow
   tutor applies → guardian approves → chat unlocks
   Realtime: the board reads the shared store only — no demo
   posts; every tuition a guardian publishes appears instantly
   in all open tabs.
   ============================================================ */

const state = { q: '', subject: 'All', cls: 'All', city: 'All', medium: 'All', type: 'All', minPay: 2000, saved: false, sort: 'match' };

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* i18n shortcut (TPB_I18N injected before this file) */
function T(key, vars) {
  return (typeof TPB_I18N !== 'undefined') ? TPB_I18N.t(key, vars) : key;
}

/* guardian verification = NID / birth certificate on file in the profile
   store (or the legacy flag from older posts) */
function guardianVerified(t) {
  try { return TPB_STORE.isVerified(t.guardian) || !!t.verified; }
  catch (e) { return !!t.verified; }
}

/* avatar with real profile photo when the user uploaded one */
function avatarHtml(name, tone) {
  let photo = '';
  try { photo = TPB_STORE.profile(name).photo || ''; } catch (e) {}
  return photo
    ? `<div class="avatar ${tone || ''}"><img src="${photo}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" alt=""></div>`
    : `<div class="avatar ${tone || ''}">${initials(name)}</div>`;
}

/* board = tuition posts by VERIFIED guardians only (v3 rule) */
function boardPosts() {
  return TPB_STORE.visiblePosts();
}

/* ---------------- filtering ---------------- */
function applyFilters() {
  let list = boardPosts().filter(t => {
    if (state.subject !== 'All' && !t.subjects.includes(state.subject)) return false;
    if (state.cls !== 'All' && !t.classes.includes(state.cls)) return false;
    if (state.city !== 'All' && t.city !== state.city) return false;
    if (state.medium !== 'All' && t.medium !== state.medium) return false;
    if (state.type !== 'All' && t.type !== state.type) return false;
    if (t.pay < state.minPay) return false;
    if (state.saved && !TPB_STORE.isSaved(t.id)) return false;
    if (state.q) {
      const hay = (t.title + ' ' + t.guardian + ' ' + (t.guardianName || '') + ' ' + t.area + ' ' + t.subjects.join(' ')).toLowerCase();
      if (!hay.includes(state.q.toLowerCase())) return false;
    }
    return true;
  });
  const s = state.sort;
  list.sort((a, b) =>
    s === 'match' ? b.match - a.match :
    s === 'new' ? a.posted - b.posted :
    s === 'pay-desc' ? b.pay - a.pay :
    a.pay - b.pay);
  return list;
}

/* ---------------- render ---------------- */
function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}
function postedLabel(d) { return d === 0 ? T('tj.today') : T('tj.daysAgo', { a: d }); }
function mscClass(m) { return m >= 90 ? 'high' : m >= 80 ? 'mid' : 'low'; }

/* my application state for a post drives the card button.
   Teachers apply; guardians only browse (posting + approvals are theirs). */
function appBtnHtml(t) {
  if (t.status === 'closed') return `<button class="btn wide" disabled>${T('tj.postClosed')}</button>`;
  if (typeof TPB_AUTH !== 'undefined' && TPB_AUTH.isGuardian()) {
    return `<button class="btn wide" disabled title="${T('tj.teacherApplyTitle')}">${T('tj.teachersApply')}</button>`;
  }
  const app = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.appFor(t.id) : null;
  if (!app) {
    return `<button class="btn wide ${t.match >= 90 ? 'primary' : ''}" data-apply="${t.id}">
      ${t.match >= 90 ? T('tj.applyNow') : T('tj.applyNow')}</button>`;
  }
  if (app.status === 'APPROVED') {
    return `<button class="btn primary wide" data-chat="${t.id}">✉ ${T('tj.openChat')}</button>`;
  }
  if (app.status === 'REJECTED') {
    return `<button class="btn wide" disabled>✗ ${T('tj.declined')}</button>`;
  }
  return `<button class="btn wide" disabled>⏳ ${T('tj.pending')}</button>`;
}

/* contact privacy block under each card — exact address + phone stay
   hidden until the guardian approves THIS teacher (see store.canViewContact) */
function contactBlock(t) {
  let ok = false;
  try { ok = TPB_STORE.canViewContact(t); } catch (e) { ok = false; }
  if (ok) {
    const c = TPB_STORE.contactFor(t);
    return `<div class="tc-contact"><i data-icon="lock"></i><span><b>APPROVED CONTACT:</b> ${esc(c.phone || '—')}${c.address ? ' · ' + esc(c.address) : ''}</span></div>`;
  }
  return `<div class="tc-contact locked"><i data-icon="lock"></i><span>Phone &amp; exact address hidden — revealed only after the guardian approves your application</span></div>`;
}

function cardHtml(t) {
  const gv = guardianVerified(t);
  return `
  <article class="tcard" data-id="${t.id}">
    <div class="tc-top">
      ${avatarHtml(t.guardianName || t.guardian, t.tone)}
      <div style="min-width:0">
        <div class="tc-name"><span>${esc(t.title)}</span>${gv ? `<span class="vbadge"><i data-icon="badge"></i>${T('tj.vGuardian')}</span>` : ''}${t.status === 'closed' ? ` <span class="lvl lvl-rejected">${T('tj.postClosed')}</span>` : ''}</div>
        <div class="tc-uni">${T('tj.guardian')} ${esc(t.guardianName || t.guardian)}</div>
      </div>
      <div class="tc-rate"><b class="msc ${mscClass(t.match)}">${t.match}%</b><i>${T('tj.match')}</i></div>
    </div>
    <div class="chips">${t.subjects.map(s => `<span class="chip-x">${esc(subName(s))}</span>`).join('')}
      ${t.classes.map(c => `<span class="chip-x c">${esc(subName(c))}</span>`).join('')}
      ${t.mode === 'both' ? '<span class="chip-x a">ONLINE + HOME</span>' : `<span class="chip-x a">${esc(typeName(t.type))}</span>`}
      ${t.mode === 'both' || t.type === 'Online' ? '' : ''}</div>
    <div class="tc-meta">
      <span><i data-icon="banknote"></i>${T('tj.pay')} <b class="pay">${tk(t.pay)}${t.payType === 'perclass' ? '/class' : '/mo'}</b></span>
      <span><i data-icon="pin"></i><b>${esc(t.area || '')}${t.up ? esc(', ' + t.up) : ''}${t.city ? ' · ' + esc(t.city) : ''}</b></span>
      <span><i data-icon="calendar"></i>${T('tj.days')} <b>${t.days}/wk</b></span>
      <span><i data-icon="clock"></i>${T('tj.posted')} <b>${postedLabel(t.posted)}</b></span>
      ${t.pref !== 'Any' ? `<span><i data-icon="user"></i>${T('tj.prefers')} <b>${esc(t.pref)}</b></span>` : ''}
    </div>
    ${contactBlock(t)}
    <div class="arow-acts">${appBtnHtml(t)}
      ${typeof TPB_AUTH !== 'undefined' && TPB_AUTH.role() === 'tutor'
        ? `<button class="mini-btn save-btn${TPB_STORE.isSaved(t.id) ? ' on' : ''}" data-save="${t.id}" title="${T('tj.savePost')}"><i data-icon="star"></i></button>` : ''}
      <a class="mini-btn" href="map.html?post=${t.id}"><i data-icon="map"></i>${T('ui.map')}</a>
    </div>
  </article>`;
}

function render() {
  const list = applyFilters();
  const grid = document.getElementById('jgrid');
  const count = document.getElementById('resCount');
  const all = boardPosts();
  const avg = all.length ? Math.round(all.reduce((s, t) => s + t.pay, 0) / all.length) : 0;
  if (count) count.textContent = T('tj.matchedOf', { a: list.length, b: all.length });
  const rawCount = TPB_STORE.posts().length;
  const emptyMsg = all.length
    ? (rawCount > all.length
      ? T('tj.emptyUnverified', { a: rawCount - all.length })
      : T('tj.emptyFiltered'))
    : T('tj.emptyBoard');
  grid.innerHTML = list.length
    ? list.map(cardHtml).join('')
    : `<div class="empty" style="grid-column:1/-1">${emptyMsg}</div>`;

  /* fPosts / fNew are optional legacy footer slots — guard so boot never aborts */
  const fP = document.getElementById('fPosts');
  if (fP) fP.textContent = all.length;
  const fN = document.getElementById('fNew');
  if (fN) fN.textContent = all.filter(t => t.posted <= 2).length;
  document.getElementById('avgPay').textContent = tk(avg) + '/mo';
  document.getElementById('sNew48').textContent = all.filter(t => t.posted <= 2).length;
  document.getElementById('sApplied').textContent = TPB_STORE.myApps().length;

  renderMyApps();
}

/* MY APPLICATIONS panel — status of every application I sent (tutor side) */
function renderMyApps() {
  const el = document.getElementById('myApps');
  if (!el) return;
  if (typeof TPB_AUTH !== 'undefined' && TPB_AUTH.isGuardian()) {
    el.innerHTML = `<li><span class="rk">·</span><span class="nm" style="color:var(--dim)">${T('tj.appsGuardianNote')}</span></li>`;
    return;
  }
  const apps = TPB_STORE.myApps();
  el.innerHTML = apps.length ? apps.map(a => {
    const cls = a.status === 'APPROVED' ? 'lvl-confirmed' : a.status === 'REJECTED' ? 'lvl-rejected' : 'lvl-pending';
    const chat = a.status === 'APPROVED' ? `<button class="mini-btn" data-chat="${a.postId}" style="margin-left:8px"><i data-icon="chat"></i>${T('ui.chat')}</button>` : '';
    return `<li><span class="rk">✦</span>
      <span class="nm">${esc(a.postTitle)}</span>
      <span class="sc"><span class="lvl ${cls}">${a.status}</span>${chat}</span></li>`;
  }).join('') : `<li><span class="rk">·</span><span class="nm" style="color:var(--dim)">${T('tj.appsEmpty')}</span></li>`;
}

/* ---------------- apply flow ---------------- */
let applyingPost = null;

/* document gate: teachers must have NID/birth certificate + Student ID + CV
   on file (MY PROFILE) before they can apply on any tuition */
function docsGateModal() {
  if (!document.getElementById('docGate')) {
    const miss = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.missingTutorDocs(TPB_AUTH.name()) : [];
    const items = [
      ['identity', T('pf.ckId')],
      ['studentId', T('pf.ckStudent')],
      ['cv', T('pf.ckCv')],
    ];
    const ov = document.createElement('div');
    ov.className = 'modal-overlay'; ov.id = 'docGate';
    ov.innerHTML = `<div class="modal" style="width:min(520px,94vw)">
      <div class="modal-head"><h3>${T('tj.gateTitle')}</h3><button id="dgClose">✕</button></div>
      <div class="modal-body">
        <p class="doc-sub" style="margin-bottom:12px;line-height:1.8">${T('tj.gateMsg')}</p>
        <div class="checklist">${items.map(([k, label]) => {
          const ok = !miss.includes(k);
          return `<div class="ck ${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${label}</div>`;
        }).join('')}</div>
        <div class="btnrow">
          <a class="btn primary" href="profile.html">✦ ${T('tj.gateCta')}</a>
          <button class="btn ghost" id="dgCancel">${T('ui.cancel')}</button>
        </div>
      </div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.classList.remove('open'); });
    document.getElementById('dgClose').addEventListener('click', () => ov.classList.remove('open'));
    document.getElementById('dgCancel').addEventListener('click', () => ov.classList.remove('open'));
  }
  openModal('docGate');
}

function openApply(id) {
  applyingPost = boardPosts().find(t => t.id === +id);
  if (!applyingPost) return;
  /* gate: incomplete teacher profile → document checklist instead of the form */
  if (typeof TPB_STORE !== 'undefined' && !TPB_STORE.tutorDocsReady(TPB_AUTH.name())) {
    docsGateModal();
    return;
  }
  document.getElementById('apTitle').textContent = applyingPost.title;
  document.getElementById('apGuardian').textContent =
    (applyingPost.guardianName || applyingPost.guardian) + (guardianVerified(applyingPost) ? ' · ✓ ' + T('ui.verified') : ' · ' + T('ui.unverified'));
  document.getElementById('apLoc').textContent = applyingPost.area + ' · ' + applyingPost.days + ' days/wk';
  document.getElementById('apPay').textContent = tk(applyingPost.pay) + (applyingPost.payType === 'perclass' ? ' / class' : ' / month');

  /* CONTACT PRIVACY: phone + exact address only for the approved teacher */
  let cv = false;
  try { cv = TPB_STORE.canViewContact(applyingPost); } catch (e) { cv = false; }
  const grid = document.querySelector('#apModal .detail-grid');
  if (grid) {
    let row = document.getElementById('apContactRow');
    if (!row) {
      grid.insertAdjacentHTML('beforeend',
        '<div class="d" id="apContactRow" style="grid-column:1/-1"><div class="dk">GUARDIAN CONTACT</div><div class="dv" id="apContact">--</div></div>');
    }
    const c = cv ? TPB_STORE.contactFor(applyingPost) : null;
    document.getElementById('apContact').innerHTML = c
      ? `<b>${esc(c.phone || '—')}</b>${c.address ? ' · ' + esc(c.address) : ''}`
      : `<span class="lvl lvl-pending">HIDDEN UNTIL APPROVAL</span> &nbsp;general area only: ${esc(applyingPost.area || '—')}`;
  }
  document.getElementById('apName').value = typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '';
  document.getElementById('apPhone').value = '';
  document.getElementById('apExp').value = applyingPost.pay;
  document.getElementById('apDays').value = applyingPost.days + ' days';
  document.getElementById('apNote').value = '';
  openModal('apModal');
}

function sendApplication() {
  const name = document.getElementById('apName').value.trim();
  const phone = document.getElementById('apPhone').value.trim();
  const exp = document.getElementById('apExp').value.trim();
  const days = document.getElementById('apDays').value;
  const note = document.getElementById('apNote').value.trim();
  if (!name || !phone) {
    toast(T('tj.needNamePhone'), 'warn');
    return;
  }
  closeModal('apModal');

  const tid = 'th' + Date.now();

  /* record the application (guardian approves it on POST TUITION) */
  TPB_STORE.addApp({
    id: 'app' + Date.now(),
    postId: applyingPost.id,
    postTitle: applyingPost.title,
    tutor: TPB_AUTH.name(),
    guardian: applyingPost.guardian,
    status: 'PENDING',
    exp: +exp || applyingPost.pay,
    days,
    created: Date.now(),
  });

  /* open a pending (locked) thread — unlocks on guardian approval */
  TPB_STORE.addThread({
    id: tid,
    tutor: TPB_AUTH.name(),
    guardian: applyingPost.guardian,
    post: applyingPost.title,
    status: 'pending',
    created: Date.now(),
  });
  TPB_STORE.pushMsg(tid, { side: 'tutor', text: `Admired guardian, I applied for "${applyingPost.title}". ${note ? note + '. ' : ''}Please review my application.`, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) });

  toast(T('tj.sentToast', { a: applyingPost.guardianName || applyingPost.guardian }), 'ok', 5200);
  render();
}

function renderTopMatch() {
  const el = document.getElementById('topMatch');
  if (!el) return;
  const top = [...boardPosts()].sort((a, b) => b.match - a.match).slice(0, 5);
  el.innerHTML = top.map((t, i) =>
    `<li><span class="rk">#${i + 1}</span><span class="nm">${esc(t.title)} · ${esc(t.city)}</span><span class="sc">${t.match}%</span></li>`
  ).join('');
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (window.TPB_AUTH && !TPB_AUTH.isAuthed()) return; /* redirecting to login */

  /* FIND TUITIONS is a tutor space — guardians manage their posts instead */
  if (TPB_AUTH.isGuardian()) {
    document.querySelector('main.grid').innerHTML = denyGate(
      T('dg.titleTutors'), T('dg.msgTuitions'), 'post-tuition.html', T('dg.goPosts'));
    TPB_AUTH.decorate();
    return;
  }
  render();
  renderTopMatch();

  /* realtime: any post/application change from any tab re-renders the board */
  TPB_STORE.onChange(() => {
    render();
    renderTopMatch();
    TPB_AUTH.decorate();
  });

  const bind = (id, key, ev = 'change') => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener(ev, () => {
      state[key] = ev === 'change' && el.type === 'checkbox' ? el.checked : el.value;
      render();
    });
  };
  bind('q', 'q', 'input');
  bind('fSubject', 'subject');
  bind('fClass', 'cls');
  bind('fCity', 'city');
  bind('fMedium', 'medium');
  bind('fType', 'type');
  bind('fSort', 'sort');
  bind('fSaved', 'saved', 'click');

  const pay = document.getElementById('fPay');
  pay.addEventListener('input', () => {
    state.minPay = +pay.value;
    document.getElementById('fPayVal').textContent = '≥ ' + tk(pay.value) + '/mo';
    render();
  });

  document.getElementById('fReset').addEventListener('click', () => {
    Object.assign(state, { q: '', subject: 'All', cls: 'All', city: 'All', medium: 'All', type: 'All', minPay: 2000, saved: false, sort: 'match' });
    const resets = { q: 'q', fSubject: 'subject', fClass: 'cls', fCity: 'city', fMedium: 'medium', fType: 'type', fSort: 'sort' };
    Object.entries(resets).forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.value = state[key];
    });
    pay.value = 2000;
    const fs = document.getElementById('fSaved'); if (fs) fs.checked = false;
    document.getElementById('fPayVal').textContent = '≥ ' + tk(2000) + '/mo';
    render();
    toast(T('tj.resetToast'), 'info');
  });

  document.getElementById('jgrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-apply]');
    const ch = e.target.closest('[data-chat]');
    if (b) openApply(b.dataset.apply);
    const sv = e.target.closest('[data-save]');
    if (sv) {
      const on = TPB_STORE.toggleSaved(+sv.dataset.save);
      toast(T(on ? 'tj.savedToast' : 'tj.unsavedToast'), 'info');
      return;
    }
    if (ch) location.href = 'chat.html';
  });

  document.getElementById('myApps').addEventListener('click', (e) => {
    if (e.target.closest('[data-chat]')) location.href = 'chat.html';
  });

  document.getElementById('apSend').addEventListener('click', sendApplication);
  document.getElementById('apCancel').addEventListener('click', () => closeModal('apModal'));
  document.getElementById('apClose').addEventListener('click', () => closeModal('apModal'));

  /* deep link: bookmark dropdown → tuitions.html?post=ID opens that post's card */
  const qP = new URLSearchParams(location.search).get('post');
  if (qP) {
    const p = TPB_STORE.visiblePosts().find(x => String(x.id) === qP);
    if (p) setTimeout(() => openApply(p.id), 350);
  }
});
