/* ============================================================
   TUTORPOINT BANGLADESH · post tuition (post-tuition.html)
   guardian posts a tuition + approves tutor applications
   ============================================================ */

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* district + upazila selectors from the national dataset (v3) */
function fillDistricts() {
  if (typeof TPB_LOC === 'undefined') return;
  const sel = document.getElementById('ptCity');
  if (!sel) return;
  const groups = TPB_LOC.DIVISIONS.map(d =>
    `<optgroup label="${d.name}">` +
    TPB_LOC.districtsOf(d.name).map(x => `<option value="${x}">${x}</option>`).join('') +
    '</optgroup>').join('');
  sel.innerHTML = groups;
  sel.value = 'Dhaka';
  fillUps();
  sel.addEventListener('change', fillUps);
}
function fillUps() {
  const d = document.getElementById('ptCity').value;
  const up = document.getElementById('ptUp');
  if (!up) return;
  up.innerHTML = '<option value="">—</option>' +
    TPB_LOC.upazilasOf(d).map(u => `<option>${u}</option>`).join('');
}
function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}
function postedLabel(d) { return d === 0 ? T('tj.today') : T('tj.daysAgo', { a: d }); }

let nextPostId = 200;
let nextAppId = 300;

/* ---------------- render : my posts + applications ---------------- */
function render() {
  const posts = TPB_STORE.posts().filter(pp => TPB_STORE.isMe(pp.guardian));   /* MY posts only */
  const wrap = document.getElementById('myPosts');
  const appsAll = posts.reduce((n, p) => n + TPB_STORE.appsForPost(p.id).length, 0);

  /* stPosts is an optional legacy stat slot — may be absent on some layouts */
  const stP = document.getElementById('stPosts');
  if (stP) stP.textContent = posts.length;
  document.getElementById('appCount').textContent = appsAll;
  document.getElementById('ptSess').textContent = 'MY POSTS: ' + posts.length;
  document.getElementById('ptApps').textContent = appsAll;

  wrap.innerHTML = posts.length ? posts.map(p => {
    const apps = TPB_STORE.appsForPost(p.id);
    return `
    <div class="mypost">
      <h3>${esc(p.title)} ${p.status === 'closed' ? `<span class="lvl lvl-rejected">${T('tj.postClosed')}</span>` : `<span class="lvl lvl-confirmed"><i data-icon="check"></i>LIVE</span>`}${TPB_STORE.isVerified(p.guardian) ? ` <span class="vbadge"><i data-icon="badge"></i>${T('tj.vGuardian')}</span>` : ''} <button class="mini-btn" data-togglepost="${p.id}" style="margin-left:6px">${p.status === 'closed' ? T('tj.reopenPost') : T('tj.closePost')}</button></h3>
      <div class="mp-meta">
        <span>${T('pt.pay')} <b>${tk(p.pay)}/mo</b></span>
        <span><i data-icon="pin"></i><b>${esc(p.area || '')}${p.up ? esc(', ' + p.up) : ''} · ${cityName(p.city)}</b>
          <a class="mini-btn" style="margin-left:6px" href="map.html?post=${p.id}"><i data-icon="map"></i>${T('ui.map')}</a></span>
        <span>${T('pt.days')} <b>${p.days}/wk</b></span>
        <span>${typeName(p.type).toUpperCase()}</span>
        <span>${T('pt.posted')} <b>${postedLabel(p.posted)}</b></span>
      </div>
      ${apps.length ? apps.map(a => appRowHtml(a)).join('')
        : `<div class="app-none">${T('pt.appNone')}</div>`}
    </div>`;
  }).join('') : `<div class="empty">${T('pt.noPosts')}</div>`;
}

function appRowHtml(a) {
  const cls = a.status === 'APPROVED' ? 'lvl-confirmed' : a.status === 'REJECTED' ? 'lvl-rejected' : 'lvl-pending';
  const acts = a.status === 'PENDING'
    ? `<div class="app-acts">
         <button class="mini-btn" data-ok="${a.id}">${T('pt.approve')}</button>
         <button class="mini-btn ghost-mb" data-no="${a.id}">${T('pt.reject')}</button>
       </div>`
    : '';
  return `
  <div class="app-row">
    <div class="avatar mini">${initials(a.tutor)}</div>
    <div class="app-mid">
      <div class="app-name">${esc(a.tutor)}${TPB_STORE.isVerified(a.tutor) ? ' <span class="vbadge">✓</span>' : ''}</div>
      <div class="app-sub">${T('pt.expects', { a: tk(a.exp || 0), b: daysName(a.days || '3 days'), c: postedLabel(daysAgo(a.created)) })}</div>
    </div>
    <span class="lvl ${cls}">${a.status}</span>
    ${acts}
  </div>`;
}
function daysAgo(ts) { return Math.max(0, Math.round((Date.now() - ts) / 864e5)); }

/* ---------------- approve / reject ---------------- */
function approve(appId) {
  const res = TPB_STORE.approveApp(appId);
  if (!res) return;
  toast(T('pt.approvedToast', { a: res.app.tutor }), 'ok', 5000);
  render();
  TPB_AUTH.decorate();
}

function reject(appId) {
  const app = TPB_STORE.apps().find(x => x.id === appId);
  if (!app) return;
  TPB_STORE.setAppStatus(appId, 'REJECTED');
  toast(T('pt.declinedToast', { a: app.tutor }), 'info', 4000);
  render();
}

/* ---------------- submit new post ---------------- */
function submitPost() {
  if (!TPB_STORE.isVerified(TPB_AUTH.name())) { toast(T('dg.msgVerify'), 'warn', 5000); return; }   /* belt & suspenders */
  const name = TPB_AUTH.name();   /* always the logged-in guardian, never a typed name */
  const phone = document.getElementById('ptPhone').value.trim();
  const city = document.getElementById('ptCity').value;
  const up = document.getElementById('ptUp') ? document.getElementById('ptUp').value : '';
  const area = document.getElementById('ptArea').value.trim() || (up ? up + ', ' + city : city);
  const level = document.getElementById('ptClass').value;
  const subjects = [...document.querySelectorAll('#ptSubjects input:checked')].map(x => x.value);
  const medium = document.getElementById('ptMedium').value;
  const type = document.getElementById('ptType').value;
  const days = +document.getElementById('ptDays').value;
  const pay = +document.getElementById('ptPay').value;
  const pref = document.getElementById('ptPref').value;

  if (!name || !phone) { toast(T('pt.needNamePhone'), 'warn'); return; }
  if (!subjects.length) { toast(T('pt.needSubject'), 'warn'); return; }
  if (!pay || pay < 500) { toast(T('pt.needPay'), 'warn'); return; }

  const post = TPB_STORE.addPost({
    id: nextPostId++,
    title: level + ' · ' + subjects.slice(0, 2).join(' + ') + (subjects.length > 2 ? ' +' + (subjects.length - 2) : ''),
    guardian: name,
    verified: TPB_STORE.isVerified(name),
    area: area,
    up: up,
    city: city,
    loc: TPB_LOC.centroidOf(city).map((v, i) => +(v + (up ? (i ? 0.03 : 0.02) : 0)).toFixed(4)),
    classes: [level],
    subjects,
    medium,
    type,
    pay,
    days,
    pref,
    posted: 0,
    match: 78 + Math.round(Math.random() * 14),
    tone: [' ', 'cyan', 'amber'][nextPostId % 3],
  });

  toast(T('pt.postedToast'), 'ok', 5000);
  if (!TPB_STORE.isVerified(TPB_AUTH.name())) toast(T('pt.verifyHint'), 'info', 6500);
  resetForm();
  render();
}

function resetForm() {
  document.getElementById('ptPhone').value = '';
  document.getElementById('ptArea').value = '';
  document.getElementById('ptName').value = TPB_AUTH.name();
  document.getElementById('ptName').readOnly = true;   /* identity locked to the logged-in guardian */
  document.querySelectorAll('#ptSubjects input').forEach(x => { x.checked = false; });
  document.getElementById('ptPay').value = 6000;
  updateSubCount();
}

function updateSubCount() {
  const n = document.querySelectorAll('#ptSubjects input:checked').length;
  document.getElementById('ptSubCount').textContent = T('pt.selected', { a: n });
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (window.TPB_AUTH && !TPB_AUTH.isAuthed()) return; /* redirecting to login */

  /* only guardians can post tuition — teacher & student accounts get the gate */
  if (TPB_AUTH.isTutor()) {
    document.querySelector('main.grid').innerHTML = denyGate(
      T('dg.title'), T('dg.msgPost'), 'tuitions.html', T('nav.findTuitions'));
    return;
  }
  if (TPB_AUTH.role() === 'student') {
    document.querySelector('main.grid').innerHTML = denyGate(
      T('dg.title'), T('dg.msgStudent'), 'tutors.html', T('nav.findTutors'));
    return;
  }

  /* only VERIFIED guardians can post — verification happens in MY PROFILE */
  if (!TPB_STORE.isVerified(TPB_AUTH.name())) {
    document.querySelector('main.grid').innerHTML = denyGate(
      T('dg.titleVerify'), T('dg.msgVerify'), 'profile.html', T('dg.ctaVerify'));
    return;
  }

  nextPostId = 200 + TPB_STORE.posts().length + 1;
  nextAppId = 300 + TPB_STORE.apps().length + 1;
  document.getElementById('ptName').value = TPB_AUTH.name();
  document.getElementById('ptName').readOnly = true;   /* identity locked to the logged-in guardian */
  updateSubCount();
  render();

  /* realtime: new applications from teacher tabs re-render my posts */
  TPB_STORE.onChange(() => {
    render();
    TPB_AUTH.decorate();
  });

  document.getElementById('ptSubmit').addEventListener('click', submitPost);
  document.getElementById('ptReset').addEventListener('click', () => { resetForm(); toast(T('pt.formCleared'), 'info'); });
  document.getElementById('ptSubjects').addEventListener('change', updateSubCount);

  document.getElementById('myPosts').addEventListener('click', (e) => {
    const ok = e.target.closest('[data-ok]');
    const no = e.target.closest('[data-no]');
    if (ok) approve(ok.dataset.ok);
    if (no) reject(no.dataset.no);
    const tp = e.target.closest('[data-togglepost]');
    if (tp) {
      TPB_STORE.togglePostStatus(+tp.dataset.togglepost);
      const now = TPB_STORE.posts().find(x => x.id === +tp.dataset.togglepost);
      toast(now && now.status === 'closed' ? T('tj.closedToast') : T('tj.reopenedToast'), 'info', 4200);
    }
  });
});


/* v3: populate district/upazila selectors on load */
document.addEventListener('DOMContentLoaded', () => { fillDistricts(); });
