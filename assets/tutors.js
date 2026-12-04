/* ============================================================
   TUTORPOINT BANGLADESH · find teachers (tutors.html) v3
   REAL teachers only — the demo card list is gone. A teacher
   appears here the moment they publish their public tutor card
   from the profile page (subjects, district, rate, online/offline).
   guardians → book a free demo · students → request a class
   (online / offline) · everyone → 2D map directions.
   ============================================================ */

const state = { q: '', subject: 'All', cls: 'All', city: 'All', medium: 'All', gender: 'Any', maxRate: 20000, onlineOnly: false, sort: 'new' };
let booking = null, requesting = null;

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function T(key, vars) { return (typeof TPB_I18N !== 'undefined') ? TPB_I18N.t(key, vars) : key; }
function initials(name) { return String(name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase(); }

function avatarHtml(name, tone) {
  let photo = '';
  try { photo = TPB_STORE.profile(name).photo || ''; } catch (e) {}
  return photo
    ? `<div class="avatar ${tone || ''}"><img src="${photo}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" alt=""></div>`
    : `<div class="avatar ${tone || ''}">${initials(name)}</div>`;
}

/* ---------------- filtering ---------------- */
function applyFilters() {
  const all = TPB_STORE.publishedDirs();
  let list = all.filter(t => {
    if (state.subject !== 'All' && !(t.subjects || []).includes(state.subject)) return false;
    if (state.cls !== 'All' && !(t.classes || []).includes(state.cls)) return false;
    if (state.city !== 'All' && t.district !== state.city) return false;
    if (state.medium !== 'All' && t.medium !== state.medium) return false;
    if (state.gender !== 'Any' && t.gender && t.gender !== state.gender) return false;
    if ((t.rate || 0) > state.maxRate) return false;
    if (!TPB_STORE.isVerified(t.user)) return false;   /* only ✓ verified teachers are listed */
    if (state.onlineOnly && !t.online) return false;
    if (state.q) {
      const hay = (t.user + ' ' + (t.subjects || []).join(' ') + ' ' + (t.district || '') + ' ' + (t.upazila || '') + ' ' + (t.about || '')).toLowerCase();
      if (!hay.includes(state.q.toLowerCase())) return false;
    }
    return true;
  });
  const s = state.sort;
  list.sort((a, b) =>
    s === 'rate-asc' ? (a.rate || 0) - (b.rate || 0) :
    s === 'rate-desc' ? (b.rate || 0) - (a.rate || 0) :
    s === 'name' ? String(a.user).localeCompare(String(b.user)) :
    (b.updated || 0) - (a.updated || 0));
  return { list, all };
}

/* ---------------- render ---------------- */
function cardHtml(t) {
  const verified = TPB_STORE.isVerified(t.user);
  const role = typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.role() : 'guardian';
  const isMine = TPB_STORE.isMe(t.user);
  const chips = (t.subjects || []).map(s => `<span class="chip-x">${esc(s)}</span>`).join('')
    + (t.classes || []).map(c => `<span class="chip-x c">${esc(c)}</span>`).join('')
    + (t.online ? `<span class="chip-x a"><i data-icon="video"></i>ONLINE</span>` : '')
    + (t.offline ? `<span class="chip-x"><i data-icon="pin"></i>OFFLINE</span>` : '');
  const meta = `
    <div class="tc-meta">
      <span><i data-icon="banknote"></i>${T('tt.rate')} <b class="pay">${tk(t.rate || 0)}/mo</b></span>
      <span><i data-icon="pin"></i><b>${esc(t.upazila ? t.upazila + ', ' : '')}${esc(t.district || '')}</b></span>
      ${t.medium ? `<span><i data-icon="book"></i><b>${esc(t.medium)}</b></span>` : ''}
    </div>`;
  let actions = '';
  if (role === 'guardian') {
    actions = `<div class="arow-acts">
      <button class="mini-btn save-btn${TPB_STORE.isSavedTutor(t.user) ? ' on' : ''}" data-stutor="${esc(t.user)}" title="${T('tt.saveTutor')}"><i data-icon="star"></i></button>
      <button class="btn primary" data-book="${esc(t.user)}"><i data-icon="calendar"></i>${T('tt.bookDemo')}</button>
      <a class="mini-btn" href="map.html?dir=${encodeURIComponent(t.user)}"><i data-icon="map"></i>${T('ui.map')}</a>
    </div>`;
  } else if (role === 'student') {
    actions = `<div class="arow-acts">
      <button class="mini-btn save-btn${TPB_STORE.isSavedTutor(t.user) ? ' on' : ''}" data-stutor="${esc(t.user)}" title="${T('tt.saveTutor')}"><i data-icon="star"></i></button>
      <button class="btn primary" data-req="${esc(t.user)}"><i data-icon="video"></i>${T('rq.title')}</button>
      <a class="mini-btn" href="map.html?dir=${encodeURIComponent(t.user)}"><i data-icon="map"></i>${T('ui.map')}</a>
    </div>`;
  } else if (isMine) {
    actions = `<div class="arow-acts"><a class="mini-btn" href="profile.html"><i data-icon="edit"></i>${T('tt.editCard')}</a></div>`;
  }
  return `
  <article class="tcard">
    <div class="tc-top">
      ${avatarHtml(t.user, t.tone)}
      <div style="min-width:0">
        <div class="tc-name"><span>${esc(t.user)}</span>${verified ? `<span class="vbadge"><i data-icon="badge"></i>${T('ui.verified')}</span>` : `<span class="vbadge gray">${T('tt.unverified')}</span>`}</div>
        <div class="tc-uni">${T('tt.teacher')} · ${(t.classes || []).slice(0, 3).join(' · ') || T('tt.anyLevel')}</div>
      </div>
      <div class="tc-rate"><b>${tk(t.rate || 0)}</b><i>/mo</i></div>
    </div>
    ${t.about ? `<p class="tc-about">${esc(t.about)}</p>` : ''}
    <div class="chips">${chips}</div>
    ${meta}
    ${actions}
  </article>`;
}

function render() {
  const { list, all } = applyFilters();
  const grid = document.getElementById('tgrid');
  const role = typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.role() : 'guardian';

  let headNote = '';
  if (role === 'tutor') {
    headNote = `<div class="lockbanner" style="margin-bottom:12px"><i data-icon="info"></i>${T('tt.tutorNote', { a: TPB_STORE.dirFor(TPB_AUTH.name()) ? 1 : 0 })}
      <a class="mini-btn" href="profile.html"><i data-icon="edit"></i>${T('tt.goCard')}</a></div>`;
  }
  const cards = list.length
    ? list.map(cardHtml).join('')
    : `<div class="empty" style="grid-column:1/-1">${all.length ? T('tt.emptyFiltered') : T('tt.emptyDir')}</div>`;
  grid.innerHTML = headNote + cards;

  document.getElementById('resCount').textContent = list.length;
  const districts = new Set(all.map(t => t.district).filter(Boolean));
  /* footer counters — guard missing slots so boot never aborts */
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('fSess', T('tt.sbTeachers') + ' ' + all.length);
  setTxt('fOnline', all.filter(t => t.online).length);
  setTxt('fSubjects', new Set(all.flatMap(t => t.subjects || [])).size || all.length);
  setTxt('fCities', districts.size);

  /* newest teachers panel (real data — verified only, like the grid) */
  const top = document.getElementById('topRated');
  if (top) {
    const newest = all.filter(t => TPB_STORE.isVerified(t.user)).slice(0, 5);
    top.innerHTML = newest.length ? newest.map(t => `
      <li><span class="rk"><i data-icon="star"></i></span>
        <span class="nm">${esc(t.user)}</span>
        <span class="sc">${tk(t.rate || 0)}/mo · ✓</span></li>`).join('')
      : `<li><span class="nm" style="color:var(--dim)">${T('tt.emptyDirShort')}</span></li>`;
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(top);
  }
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(grid);
}

/* ---------------- demo booking (guardian) ---------------- */
function bookDemo(user) {
  const card = TPB_STORE.dirFor(user);
  if (!card) return;
  booking = card;
  document.getElementById('bkTutor').textContent = card.user;
  document.getElementById('bkUni').textContent =
    (card.classes || []).join(', ') + ' · ' + (card.district || '');
  document.getElementById('bkRate').textContent = tk(card.rate || 0) + '/mo' +
    (card.demoSlots && card.demoSlots.length ? ' · ' + card.demoSlots.join(' / ') : '');
  document.getElementById('bkSlot').innerHTML = (card.demoSlots && card.demoSlots.length
    ? card.demoSlots : ['Sat 4:00 PM', 'Sun 5:00 PM', 'Mon 6:00 PM'])
    .map(s => `<option>${s}</option>`).join('');
  openModal('bkModal');
}
function confirmBooking(e) {
  e.preventDefault();
  if (!booking) return;
  const name = document.getElementById('bkName').value.trim();
  if (!name) { toast(T('tt.needName'), 'warn'); return; }
  const slot = document.getElementById('bkSlot').value;
  const pay = document.getElementById('bkPay').value;
  let th = TPB_STORE.threads().find(t => t.post === null &&
    String(t.tutor).toUpperCase() === String(booking.user).toUpperCase() && TPB_STORE.isMe(t.guardian));
  if (!th) {
    th = TPB_STORE.addThread({ id: 'th' + Date.now(), tutor: booking.user, guardian: TPB_AUTH.name(), post: null, status: 'open', created: Date.now(), read: {} });
  }
  TPB_STORE.pushMsg(th.id, {
    side: 'system',
    text: T('tt.demoMsg', { a: name, b: slot, c: pay }),
    time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  });
  TPB_STORE.addNotif(booking.user, 'info', 'nt.demoReq', { a: name, b: slot }, 'chat.html');
  const n = TPB_STORE.read('tpb_demos', 0) + 1;
  TPB_STORE.write('tpb_demos', n);
  document.getElementById('fDemo').textContent = n;
  closeModal('bkModal');
  toast(T('tt.demoToast', { a: booking.user }), 'ok', 5200);
  booking = null;
}

/* ---------------- class request (student) ---------------- */
function requestClass(user) {
  const card = TPB_STORE.dirFor(user);
  if (!card) return;
  requesting = card;
  document.getElementById('rqTutor').textContent = card.user;
  document.getElementById('rqMeta').textContent =
    (card.subjects || []).join(', ') + ' · ' + tk(card.rate || 0) + '/mo';
  document.getElementById('rqDistrict').innerHTML =
    TPB_LOC.list().map(d => `<option ${d === card.district ? 'selected' : ''} value="${d}">${d}</option>`).join('');
  fillRqUps();
  openModal('rqModal');
}
function fillRqUps() {
  const d = document.getElementById('rqDistrict').value;
  document.getElementById('rqUp').innerHTML = '<option value="">—</option>' +
    TPB_LOC.upazilasOf(d).map(u => `<option>${u}</option>`).join('');
}
function submitRequest(e) {
  e.preventDefault();
  if (!requesting) return;
  const subject = document.getElementById('rqSubject').value.trim();
  if (!subject) { toast(T('rq.needSubject'), 'warn'); return; }
  const mode = document.querySelector('input[name=rqMode]:checked').value;
  TPB_STORE.addSApp({
    id: 'sa' + Date.now(),
    student: TPB_AUTH.name(), tutor: requesting.user,
    subject, classLevel: document.getElementById('rqClass').value,
    mode,
    district: document.getElementById('rqDistrict').value,
    upazila: mode === 'offline' ? document.getElementById('rqUp').value : '',
    note: document.getElementById('rqNote').value.trim(),
    rate: requesting.rate || 0,
    status: 'PENDING', created: Date.now(),
  });
  closeModal('rqModal');
  toast(T('rq.sentToast', { a: requesting.user }), 'ok', 5200);
  requesting = null;
}

/* ---------------- filters wiring ---------------- */
function bindFilters() {
  document.getElementById('fCity').innerHTML =
    '<option value="All">' + T('f.all') + '</option>' +
    TPB_LOC.list().sort().map(d => `<option value="${d}">${d}</option>`).join('');
  document.getElementById('fClass').innerHTML =
    '<option value="All">' + T('f.all') + '</option>' +
    ['Class 1-5', 'Class 6-8', 'SSC', 'HSC', 'Admission', 'IELTS', 'University'].map(c => `<option value="${c}">${c}</option>`).join('');
  document.getElementById('fSubject').innerHTML =
    '<option value="All">' + T('f.all') + '</option>' +
    ['Mathematics', 'Higher Math', 'Physics', 'Chemistry', 'Biology', 'ICT', 'English', 'Bangla', 'Accounting', 'Business Studies', 'Social Science', 'IELTS']
      .map(s => `<option value="${s}">${s}</option>`).join('');

  document.getElementById('q').addEventListener('input', (e) => { state.q = e.target.value; render(); });
  document.getElementById('fSubject').addEventListener('change', (e) => { state.subject = e.target.value; render(); });
  document.getElementById('fClass').addEventListener('change', (e) => { state.cls = e.target.value; render(); });
  document.getElementById('fCity').addEventListener('change', (e) => { state.city = e.target.value; render(); });
  document.getElementById('fMedium').addEventListener('change', (e) => { state.medium = e.target.value; render(); });
  document.getElementById('fGender').addEventListener('change', (e) => { state.gender = e.target.value; render(); });
  document.getElementById('fSort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  document.getElementById('fOnlineOnly').addEventListener('change', (e) => { state.onlineOnly = e.target.checked; render(); });
  document.getElementById('fRate').addEventListener('input', (e) => {
    state.maxRate = +e.target.value;
    document.getElementById('fRateVal').textContent = '≤ ' + tk(state.maxRate) + '/mo';
    render();
  });
  document.getElementById('fReset').addEventListener('click', () => {
    Object.assign(state, { q: '', subject: 'All', cls: 'All', city: 'All', medium: 'All', gender: 'Any', maxRate: 20000, onlineOnly: false, sort: 'new' });
    document.getElementById('q').value = '';
    ['fSubject', 'fClass', 'fCity', 'fMedium'].forEach(id => { document.getElementById(id).value = 'All'; });
    document.getElementById('fGender').value = 'Any';
    document.getElementById('fRate').value = 20000;
    document.getElementById('fRateVal').textContent = '≤ ' + tk(20000) + '/mo';
    document.getElementById('fOnlineOnly').checked = false;
    document.getElementById('fSort').value = 'new';
    render();
  });
}

/* ---------------- boot ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!TPB_AUTH.requireAuth()) return;
  TPB_AUTH.decorate();
  document.getElementById('fRate').max = 20000;
  document.getElementById('fRateVal').textContent = '≤ ' + tk(20000) + '/mo';
  bindFilters();
  render();
  /* deep link: bookmark dropdown → tutors.html?tutor=Name opens that tutor's card */
  const qT = new URLSearchParams(location.search).get('tutor');
  if (qT) {
    const c = TPB_STORE.dirFor(decodeURIComponent(qT));
    if (c) setTimeout(() => bookDemo(c.user), 350);
  }
  document.getElementById('tgrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (b) return bookDemo(b.dataset.book);
    const r = e.target.closest('[data-req]');
    if (r) return requestClass(r.dataset.req);
    const sv = e.target.closest('[data-stutor]');
    if (sv) {
      const on = TPB_STORE.toggleSavedTutor(sv.dataset.stutor);
      toast(T(on ? 'tt.stutorSaved' : 'tt.stutorRemoved'), 'info');
      render();
    }
  });
  document.getElementById('bkConfirm').addEventListener('click', confirmBooking);
  document.getElementById('bkCancel').addEventListener('click', () => closeModal('bkModal'));
  document.getElementById('bkClose').addEventListener('click', () => closeModal('bkModal'));
  document.getElementById('rqDistrict').addEventListener('change', fillRqUps);
  document.getElementById('rqSend').addEventListener('click', submitRequest);
  document.getElementById('rqCancel').addEventListener('click', () => closeModal('rqModal'));
  document.getElementById('rqClose').addEventListener('click', () => closeModal('rqModal'));
  document.getElementById('fDemo').textContent = TPB_STORE.read('tpb_demos', 0);
  TPB_STORE.onChange(() => render());
});
