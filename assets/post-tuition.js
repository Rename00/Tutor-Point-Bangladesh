/* ============================================================
   TUTORPOINT BANGLADESH · post tuition v3.0 (post-tuition.html)
   Guardian tuition posting form — 12 sections, dependent
   dropdowns (curriculum → level → class → subjects → topics),
   per-subject requirements, schedule, salary estimator, privacy
   system (contact hidden until guardian approval), draft /
   publish / edit + preview. Preserves the original post schema
   (title/guardian/area/city/subjects/pay/days/type…) so the
   tuition board, map, payments and approvals keep working.
   ============================================================ */

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let nextPostId = 200;
let nextAppId = 300;

/* ---------------- form state ---------------- */
const PT = {
  selSubs: [],          /* selected subjects in pick order */
  subjectReq: {},       /* subject → { type: 'FULL'|'TOPICS'|'BOTH', topics: [{name, cls}] } */
  customSubs: [],       /* "Other" subjects added by the guardian */
  editingId: null,      /* draft post currently being edited */
};

const FIELDS = ['ptName', 'ptPhone', 'ptStudent', 'ptSGender', 'ptInstType', 'ptInst',
  'ptCur', 'ptLevel', 'ptClass', 'ptClassCustom', 'ptProgram', 'ptDept', 'ptUniYear',
  'ptSubSearch', 'ptPerf', 'ptGoalOther', 'ptTGender', 'ptTExp',
  'ptDays', 'ptDaysCustom', 'ptDur', 'ptDurCustom', 'ptTime', 'ptTimeCustom',
  'ptStart', 'ptStartCustom', 'ptPayType', 'ptPay', 'ptMode', 'ptMedium',
  'ptPlatOther', 'ptInternet', 'ptDiv', 'ptCity', 'ptUp', 'ptArea',
  'ptHouse', 'ptRoad', 'ptBlock', 'ptFull', 'ptExtra'];
const CHECKS = { ptGoals: [], ptTQuals: [], ptPrefDays: [], ptPlatforms: [] };

const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

/* ---------------- tiny helpers ---------------- */
function initials(name) {
  return String(name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}
function postedLabel(d) { return d === 0 ? T('tj.today') : T('tj.daysAgo', { a: d }); }
function daysAgo(ts) { return Math.max(0, Math.round((Date.now() - ts) / 864e5)); }
function fillCheckGrid(id, items) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = items.map(x =>
    `<label class="checkline"><input type="checkbox" value="${esc(x)}"> <span>${esc(x.toUpperCase())}</span></label>`).join('');
}
function saveLocal() {
  try {
    const f = {};
    FIELDS.forEach(id => { const el = document.getElementById(id); if (el) f[id] = el.value; });
    const c = {};
    Object.keys(CHECKS).forEach(id => { c[id] = [...document.querySelectorAll('#' + id + ' input:checked')].map(x => x.value); });
    localStorage.setItem('tpb_pt_form', JSON.stringify({ f, c, subs: PT.selSubs, req: PT.subjectReq, custom: PT.customSubs, editingId: PT.editingId }));
  } catch (e) {}
}
let saveTimer = null;
function saveLocalDebounced() { clearTimeout(saveTimer); saveTimer = setTimeout(saveLocal, 300); }

/* ---------------- SECTION 01 · guardian ---------------- */
function prefillGuardian() {
  /* the NAME box starts blank — every guardian types the name they want
     shown on this post (it becomes the post's guardianName). Phone still
     prefills from the account profile. */
  const el = document.getElementById('ptName');
  el.readOnly = false;
  if (!el.value) el.value = '';
  const prof = TPB_STORE.profile(TPB_AUTH.name());
  const phone = document.getElementById('ptPhone');
  if (!phone.value && prof.phone) phone.value = prof.phone;
}

/* ---------------- SECTION 03 · academic dependency chain ---------------- */
function fillCurricula() {
  const sel = document.getElementById('ptCur');
  sel.innerHTML = '<option value="">— select —</option>' +
    TPB_FORM.curricula().map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
}
function onCurChange() {
  fillLevels();
  fillClasses();
  fillSubjects();
  syncUniWrap();
  saveLocal();
}
function fillLevels() {
  const cur = document.getElementById('ptCur').value;
  const sel = document.getElementById('ptLevel');
  const levels = cur ? TPB_FORM.levelsOf(cur) : [];
  sel.innerHTML = '<option value="">— select —</option>' +
    levels.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join('');
}
function onLevelChange() {
  fillClasses();
  fillSubjects();
  syncUniWrap();
  saveLocal();
}
function fillClasses() {
  const cur = document.getElementById('ptCur').value;
  const level = document.getElementById('ptLevel').value;
  const sel = document.getElementById('ptClass');
  const classes = (cur && level) ? TPB_FORM.classesOf(cur, level) : [];
  sel.innerHTML = '<option value="">— select —</option>' +
    classes.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  /* a "custom year" input appears when the dataset marks Other… */
  const custom = classes.find(c => /Other|Custom/.test(c));
  document.getElementById('ptClassCustomWrap').style.display = custom ? '' : 'none';
  if (!custom) document.getElementById('ptClassCustom').value = '';
  syncUniWrap();
}
function onClassChange() {
  fillSubjects();
  syncUniWrap();
  saveLocal();
}
function syncUniWrap() {
  const level = document.getElementById('ptLevel').value;
  const uni = TPB_FORM.isUniversity(level);
  document.getElementById('ptUniWrap').style.display = uni ? '' : 'none';
  if (uni) {
    const key = level === 'Postgraduate' ? 'postgraduate' : 'undergraduate';
    const prog = document.getElementById('ptProgram');
    if (!prog.dataset.filled || prog.dataset.filled !== key) {
      prog.innerHTML = '<option value="">— select —</option>' +
        TPB_FORM.PROGRAMS[key].map(p => `<option>${esc(p)}</option>`).join('');
      prog.dataset.filled = key;
    }
    const dept = document.getElementById('ptDept');
    if (!dept.dataset.filled) {
      dept.innerHTML = '<option value="">— select —</option>' +
        TPB_FORM.DEPARTMENTS.map(d => `<option>${esc(d)}</option>`).join('');
      dept.dataset.filled = '1';
    }
    const yr = document.getElementById('ptUniYear');
    if (!yr.value) yr.value = document.getElementById('ptClass').value || '';
  }
}

/* ---------------- SECTION 03D · subject selection (search + other + dedupe) ---------------- */
function onSubjectSearch() { fillSubjects(); }
function fillSubjects() {
  const cur = document.getElementById('ptCur').value;
  const level = document.getElementById('ptLevel').value;
  const grid = document.getElementById('ptSubjects');
  if (!cur || !level) { grid.innerHTML = `<div class="empty">select curriculum + level first</div>`; PT.selSubs = []; renderReqCards(); updateSubCount(); return; }
  const q = document.getElementById('ptSubSearch').value.trim().toLowerCase();
  const list = TPB_FORM.subjectsOf(cur, level).filter(s => !q || s.toLowerCase().includes(q));
  grid.innerHTML = list.map(s => `
    <label class="checkline"><input type="checkbox" value="${esc(s)}"${PT.selSubs.includes(s) ? ' checked' : ''}> <span>${esc(s.toUpperCase())}</span></label>`).join('')
    + PT.customSubs.filter(s => !q || s.toLowerCase().includes(q)).map(s => `
    <label class="checkline on-custom"><input type="checkbox" value="${esc(s)}" checked> <span>${esc(s.toUpperCase())}</span> <b class="pt-x" data-delsub="${esc(s)}" title="remove">✕</b></label>`).join('');
  grid.querySelectorAll('input[type=checkbox]').forEach(x => x.addEventListener('change', onSubjectToggle));
  grid.querySelectorAll('[data-delsub]').forEach(b => b.addEventListener('click', (e) => {
    e.preventDefault();
    const s = b.dataset.delsub;
    PT.customSubs = PT.customSubs.filter(x => x !== s);
    PT.selSubs = PT.selSubs.filter(x => x !== s);
    delete PT.subjectReq[s];
    fillSubjects(); renderReqCards(); saveLocal();
  }));
  document.getElementById('ptSubOtherWrap').style.display = list.some(s => s === 'Other Subject…') || PT.customSubs.length ? '' : 'none';
  updateSubCount();
}
function onSubjectToggle(e) {
  const s = e.target.value;
  if (e.target.checked) {
    if (!PT.selSubs.includes(s)) PT.selSubs.push(s);
    if (!PT.subjectReq[s]) PT.subjectReq[s] = { type: 'FULL', topics: [] };
  } else {
    PT.selSubs = PT.selSubs.filter(x => x !== s);
    delete PT.subjectReq[s];
  }
  updateSubCount();
  renderReqCards();
  saveLocal();
}
function updateSubCount() {
  document.getElementById('ptSubCount').textContent = T('pt.selected', { a: PT.selSubs.length });
}
function addCustomSubject() {
  const inp = document.getElementById('ptSubOther');
  const s = inp.value.trim();
  if (!s) return;
  const cur = document.getElementById('ptCur').value;
  if (cur && TPB_FORM.subjectsOf(cur, document.getElementById('ptLevel').value).some(x => x.toLowerCase() === s.toLowerCase())) {
    toast('That subject is already in the list — tick it instead.', 'warn'); return;
  }
  if (PT.customSubs.some(x => x.toLowerCase() === s.toLowerCase()) || PT.selSubs.some(x => x.toLowerCase() === s.toLowerCase())) {
    toast('Subject already selected.', 'warn'); return;
  }
  PT.customSubs.push(s);
  if (!PT.selSubs.includes(s)) PT.selSubs.push(s);
  PT.subjectReq[s] = PT.subjectReq[s] || { type: 'FULL', topics: [] };
  inp.value = '';
  fillSubjects(); renderReqCards(); saveLocal();
}

/* ---------------- SECTION 04 · per-subject requirements + topics ---------------- */
function renderReqCards() {
  const wrap = document.getElementById('ptReqCards');
  const empty = document.getElementById('ptReqEmpty');
  if (!PT.selSubs.length) { wrap.innerHTML = `<div class="empty" id="ptReqEmpty">select subjects above to configure their requirements</div>`; return; }
  if (empty) empty.remove();
  wrap.innerHTML = PT.selSubs.map(s => {
    const r = PT.subjectReq[s] || (PT.subjectReq[s] = { type: 'FULL', topics: [] });
    const showTopics = r.type !== 'FULL';
    const all = TPB_FORM.topicsOf(s);
    const customT = r.topics.map(t => t.name).filter(n => !all.includes(n));
    return `
    <div class="req-card" data-sub="${esc(s)}">
      <div class="req-head"><span class="req-name">${esc(s.toUpperCase())}</span>
        <span class="lvl ${r.type === 'FULL' ? 'lvl-confirmed' : 'lvl-demo'}">${r.type === 'FULL' ? 'FULL SYLLABUS' : r.type === 'TOPICS' ? 'TOPIC-BASED' : 'FULL + TOPICS'}</span></div>
      <div class="req-type">
        <label class="checkline"><input type="radio" name="rt-${esc(s)}" value="FULL"${r.type === 'FULL' ? ' checked' : ''}> <span>FULL SUBJECT</span></label>
        <label class="checkline"><input type="radio" name="rt-${esc(s)}" value="TOPICS"${r.type === 'TOPICS' ? ' checked' : ''}> <span>SPECIFIC TOPICS</span></label>
        <label class="checkline"><input type="radio" name="rt-${esc(s)}" value="BOTH"${r.type === 'BOTH' ? ' checked' : ''}> <span>FULL + TOPICS</span></label>
      </div>
      <div class="req-topics" style="display:${showTopics ? '' : 'none'}">
        <input type="text" class="topic-search" placeholder="🔍 search topics…">
        <div class="topic-list">${all.map(t => {
          const on = r.topics.some(x => x.name === t);
          const cls = (r.topics.find(x => x.name === t) || {}).cls;
          return `
          <div class="topic-chip${on ? ' on' : ''}" data-t="${esc(t)}">
            <label class="tc-main"><input type="checkbox"${on ? ' checked' : ''}> ${esc(t)}</label>
            ${on ? `<input type="number" class="tpc-cls" min="1" max="20" placeholder="#" value="${cls || ''}" title="required classes for this topic (optional)">` : ''}
          </div>`;
        }).join('') + customT.map(t => `
          <div class="topic-chip on custom" data-t="${esc(t)}">
            <label class="tc-main"><input type="checkbox" checked> ${esc(t)} <i>CUSTOM</i></label>
            <input type="number" class="tpc-cls" min="1" max="20" placeholder="#" value="${(r.topics.find(x => x.name === t) || {}).cls || ''}" title="required classes (optional)">
          </div>`).join('')}</div>
        <div class="pt-inline"><input type="text" class="topic-custom" placeholder="Other / custom topic…"><button class="mini-btn" data-addtopic="${esc(s)}">ADD TOPIC</button></div>
        <small class="pt-hint">optional # = required classes for that topic (e.g. Algebra: 4 classes)</small>
      </div>
    </div>`;
  }).join('');

  /* wire the cards */
  wrap.querySelectorAll('.req-card').forEach(card => {
    const s = card.dataset.sub;
    card.querySelectorAll('[name="rt-' + s + '"]').forEach(r => r.addEventListener('change', () => {
      PT.subjectReq[s].type = r.value;
      renderReqCards(); saveLocal();
    }));
    const search = card.querySelector('.topic-search');
    if (search) search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      card.querySelectorAll('.topic-chip').forEach(chip => {
        chip.style.display = !q || chip.dataset.t.toLowerCase().includes(q) ? '' : 'none';
      });
    });
    card.querySelectorAll('.topic-chip input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
      const t = cb.closest('.topic-chip').dataset.t;
      if (cb.checked) {
        if (!PT.subjectReq[s].topics.some(x => x.name === t)) PT.subjectReq[s].topics.push({ name: t, cls: null });
      } else {
        PT.subjectReq[s].topics = PT.subjectReq[s].topics.filter(x => x.name !== t);
      }
      renderReqCards(); saveLocal();
    }));
    card.querySelectorAll('.tpc-cls').forEach(n => n.addEventListener('change', () => {
      const t = n.closest('.topic-chip').dataset.t;
      const item = PT.subjectReq[s].topics.find(x => x.name === t);
      if (item) item.cls = n.value ? Math.min(20, Math.max(1, +n.value)) : null;
      saveLocal();
    }));
    const addBtn = card.querySelector('[data-addtopic]');
    if (addBtn) addBtn.addEventListener('click', () => {
      const inp = card.querySelector('.topic-custom');
      const t = inp.value.trim();
      if (!t) return;
      if (TPB_FORM.topicsOf(s).some(x => x.toLowerCase() === t.toLowerCase()) || PT.subjectReq[s].topics.some(x => x.name.toLowerCase() === t.toLowerCase())) {
        toast('Topic already added for ' + s + '.', 'warn'); return;
      }
      PT.subjectReq[s].topics.push({ name: t, cls: null });
      renderReqCards(); saveLocal();
    });
  });
}

/* ---------------- SECTION 07/08 · custom inputs + salary estimate ---------------- */
function syncScheduleWraps() {
  const show = (id, on) => { document.getElementById(id).style.display = on ? '' : 'none'; };
  show('ptDaysCustomWrap', document.getElementById('ptDays').value === 'Custom');
  show('ptDurCustomWrap', document.getElementById('ptDur').value === 'Custom');
  show('ptTimeCustomWrap', document.getElementById('ptTime').value === 'Custom');
  show('ptStartCustomWrap', document.getElementById('ptStart').value === 'Custom');
}
function numericDaysPerWeek() {
  const v = document.getElementById('ptDays').value;
  if (v === 'Custom') {
    const m = document.getElementById('ptDaysCustom').value.match(/\d+/);
    return m ? Math.max(1, Math.min(7, +m[0])) : 0;
  }
  return +v || 0;
}
function syncPayUi() {
  const perClass = document.getElementById('ptPayType').value === 'perclass';
  document.getElementById('ptPayLabel').textContent = perClass ? 'AMOUNT PER CLASS (৳) *' : 'MONTHLY SALARY (৳) *';
  const est = document.getElementById('ptEst');
  const dw = numericDaysPerWeek();
  if (perClass && dw) {
    est.style.display = '';
    const pay = +document.getElementById('ptPay').value || 0;
    const monthly = Math.round(dw * 4.33 * pay);
    document.getElementById('ptEstVal').textContent = tk(monthly);
    document.getElementById('ptEstCalc').textContent = dw;
  } else est.style.display = 'none';
}
function syncModeUi() {
  const mode = document.getElementById('ptMode').value;
  document.getElementById('ptOnlineWrap').style.display = mode === 'offline' ? 'none' : '';
  const onlineOnly = mode === 'online';
  document.getElementById('ptLocWrap').style.display = onlineOnly ? 'none' : '';
  document.getElementById('ptOnlineLocNote').style.display = onlineOnly ? '' : 'none';
}
function syncPlatOther() {
  const on = [...document.querySelectorAll('#ptPlatforms input:checked')].some(x => x.value === 'Other…');
  document.getElementById('ptPlatOtherWrap').style.display = on ? '' : 'none';
}
function syncGoalOther() {
  const on = [...document.querySelectorAll('#ptGoals input:checked')].some(x => x.value === 'Other…');
  document.getElementById('ptGoalOther').closest('.fld').style.opacity = on ? '1' : '.55';
}

/* ---------------- SECTION 10 · division → district → upazila ---------------- */
function fillDivisions() {
  if (typeof TPB_LOC === 'undefined') return;
  const div = document.getElementById('ptDiv');
  div.innerHTML = '<option value="">— select —</option>' + TPB_LOC.DIVISIONS.map(d => `<option>${esc(d.name)}</option>`).join('');
  const dist = document.getElementById('ptCity');
  dist.innerHTML = TPB_LOC.DIVISIONS.map(d =>
    `<optgroup label="${esc(d.name)}">` +
    TPB_LOC.districtsOf(d.name).map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('') +
    '</optgroup>').join('');
  dist.value = 'Dhaka';
  fillUps();
}
function fillUps() {
  const d = document.getElementById('ptCity').value;
  const up = document.getElementById('ptUp');
  if (typeof TPB_LOC === 'undefined' || !up) return;
  up.innerHTML = '<option value="">—</option>' + TPB_LOC.upazilasOf(d).map(u => `<option>${esc(u)}</option>`).join('');
}

/* ---------------- SECTION 12 · preview modal ---------------- */
function pRow(k, v) { return `<div class="pt-prow"><span class="pt-pk">${k}</span><span class="pt-pv">${v || '—'}</span></div>`; }
function sectionSum() {
  const g = id => document.getElementById(id).value.trim();
  const reqRows = PT.selSubs.map(s => {
    const r = PT.subjectReq[s];
    const topics = r.type === 'FULL' ? 'covers full syllabus'
      : r.topics.length ? r.topics.map(t => esc(t.name) + (t.cls ? ` (${t.cls} class${t.cls > 1 ? 'es' : ''})` : '')).join(' · ') : '<i>no topics selected yet</i>';
    return `<div class="pt-prow"><span class="pt-pk">${esc(s)}</span><span class="pt-pv">${r.type === 'FULL' ? 'FULL SUBJECT' : r.type === 'TOPICS' ? 'SPECIFIC TOPICS' : 'FULL + TOPICS'} — ${topics}</span></div>`;
  }).join('');
  const mode = g('ptMode');
  const locSafe = mode === 'online'
    ? 'online-only · no physical address required'
    : `${g('ptArea') || '—'}${g('ptUp') ? ', ' + g('ptUp') : ''} · ${g('ptCity')}` + (g('ptFull') || g('ptHouse') ? ' <span class="lvl lvl-pending">EXACT ADDRESS · PRIVATE</span>' : '');
  const payType = document.getElementById('ptPayType').value;
  return `
    <div class="pt-psec"><h4>01 · GUARDIAN <button class="mini-btn" data-goto="s01">EDIT</button></h4>
      ${pRow('Name', esc(g('ptName')))}${pRow('Phone', esc(g('ptPhone')) + ' <span class="lvl lvl-pending">PRIVATE UNTIL APPROVAL</span>')}</div>
    <div class="pt-psec"><h4>02 · STUDENT <button class="mini-btn" data-goto="s02">EDIT</button></h4>
      ${pRow('Name', esc(g('ptStudent')))}${pRow('Gender', esc(g('ptSGender')))}${pRow('Institution', esc(g('ptInstType') + ' · ' + g('ptInst')))}</div>
    <div class="pt-psec"><h4>03 · ACADEMIC <button class="mini-btn" data-goto="s03">EDIT</button></h4>
      ${pRow('Curriculum', esc((document.getElementById('ptCur').selectedOptions[0] || {}).textContent || ''))}
      ${pRow('Level', esc(g('ptLevel')))}${pRow('Class / Year', esc(g('ptClass')) + (g('ptClassCustom') ? ' (' + esc(g('ptClassCustom')) + ')' : ''))}
      ${TPB_FORM.isUniversity(g('ptLevel')) ? pRow('Program · Dept', esc(g('ptProgram') + ' · ' + g('ptDept'))) : ''}</div>
    <div class="pt-psec"><h4>04 · SUBJECT REQUIREMENTS <button class="mini-btn" data-goto="s04">EDIT</button></h4>${reqRows || '—'}</div>
    <div class="pt-psec"><h4>05 · LEARNING REQUIREMENTS <button class="mini-btn" data-goto="s05">EDIT</button></h4>
      ${pRow('Performance', esc(g('ptPerf')))}${pRow('Goals', esc([...document.querySelectorAll('#ptGoals input:checked')].map(x => x.value).join(', ') + (g('ptGoalOther') ? ' · ' + g('ptGoalOther') : '')))}</div>
    <div class="pt-psec"><h4>06 · TEACHER REQUIREMENTS <button class="mini-btn" data-goto="s06">EDIT</button></h4>
      ${pRow('Gender', esc(g('ptTGender')))}${pRow('Experience', esc(g('ptTExp') || 'any'))}
      ${pRow('Qualifications', esc([...document.querySelectorAll('#ptTQuals input:checked')].map(x => x.value).join(', ')))}</div>
    <div class="pt-psec"><h4>07 · SCHEDULE <button class="mini-btn" data-goto="s07">EDIT</button></h4>
      ${pRow('Classes / week', esc(g('ptDays') === 'Custom' ? g('ptDaysCustom') || 'custom' : g('ptDays')))}
      ${pRow('Duration', esc(g('ptDur') === 'Custom' ? g('ptDurCustom') || 'custom' : g('ptDur')))}
      ${pRow('Days', esc([...document.querySelectorAll('#ptPrefDays input:checked')].map(x => x.value).join(', ')))}
      ${pRow('Time', esc(g('ptTime') === 'Custom' ? g('ptTimeCustom') || 'custom' : g('ptTime')))}
      ${pRow('Start', esc(g('ptStart') === 'Custom' ? g('ptStartCustom') || 'custom date' : g('ptStart')))}</div>
    <div class="pt-psec"><h4>08 · SALARY <button class="mini-btn" data-goto="s08">EDIT</button></h4>
      ${pRow('Type', payType === 'perclass' ? 'Per Class Payment' : 'Monthly Payment')}
      ${pRow('Amount', tk(+g('ptPay') || 0) + (payType === 'perclass' ? ' / class' : ' / month'))}
      ${payType === 'perclass' && document.getElementById('ptEst').style.display !== 'none' ? pRow('Estimate', '≈ ' + document.getElementById('ptEstVal').textContent + ' / month (estimate only)') : ''}</div>
    <div class="pt-psec"><h4>09 · PREFERENCES <button class="mini-btn" data-goto="s09">EDIT</button></h4>
      ${pRow('Mode', mode === 'offline' ? 'Offline (Home Tuition)' : mode === 'online' ? 'Online Tuition' : 'Both Online and Offline')}
      ${pRow('Medium', esc(g('ptMedium')))}
      ${mode !== 'offline' ? pRow('Platform', esc([...document.querySelectorAll('#ptPlatforms input:checked')].map(x => x.value).join(', ') + (g('ptPlatOther') ? ' · ' + g('ptPlatOther') : ''))) : ''}</div>
    <div class="pt-psec"><h4>10 · LOCATION (PRIVACY-SAFE) <button class="mini-btn" data-goto="s10">EDIT</button></h4>
      ${pRow('Visible to teachers', locSafe)}</div>
    <div class="pt-psec"><h4>11 · INSTRUCTIONS <button class="mini-btn" data-goto="s11">EDIT</button></h4>
      ${pRow('Notes', esc(g('ptExtra')) || '—')}</div>`;
}
function openPreview() {
  if (!validate(false)) return;
  let ov = document.getElementById('ptPrev');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay'; ov.id = 'ptPrev';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `<div class="modal" style="width:min(680px,96vw)">
    <div class="modal-head"><h3>TUITION PREVIEW</h3><button class="pt-close">✕</button></div>
    <div class="modal-body pt-preview">${sectionSum()}
      <div class="btnrow" style="margin-top:14px">
        <button class="btn" id="ptPrevDraft"><i data-icon="file"></i><span>SAVE AS DRAFT</span></button>
        <button class="btn primary" id="ptPrevPublish"><i data-icon="check"></i><span>PUBLISH TUITION ✓</span></button>
      </div>
    </div></div>`;
  openModal('ptPrev');
  ov.querySelector('.pt-close').addEventListener('click', () => closeModal('ptPrev'));
  ov.addEventListener('click', (e) => { if (e.target === ov) closeModal('ptPrev'); });
  ov.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
    closeModal('ptPrev');
    document.getElementById(b.dataset.goto).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  ov.querySelector('#ptPrevDraft').addEventListener('click', () => { closeModal('ptPrev'); submitPost('draft'); });
  ov.querySelector('#ptPrevPublish').addEventListener('click', () => { closeModal('ptPrev'); submitPost('open'); });
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(ov);
}

/* ---------------- validation ---------------- */
function needPhoneOk(v) { return /^(\+?8801|01)[3-9]\d{8}$/.test(v.replace(/[\s-]/g, '')); }
function validate(final) {
  const g = id => document.getElementById(id).value.trim();
  const go = (msg, elId) => { toast(msg, 'warn'); if (elId) document.getElementById(elId).scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; };
  if (!g('ptName')) return go('Enter the guardian name to show on this post — you can type any name you prefer.', 's01');
  if (!g('ptPhone') || !needPhoneOk(g('ptPhone'))) return go('Enter a valid phone — e.g. +8801712345678 or 01712345678.', 's01');
  if (!g('ptStudent')) return go('Enter the student name.', 's02');
  if (!g('ptSGender')) return go('Select the student gender.', 's02');
  if (!g('ptInstType') || !g('ptInst')) return go('Select the institution type and enter the institution name.', 's02');
  if (!g('ptCur') || !g('ptLevel') || !g('ptClass')) return go('Select curriculum, level and class/year.', 's03');
  if (!PT.selSubs.length) return go('Select at least one subject.', 's03');
  for (const s of PT.selSubs) {
    const r = PT.subjectReq[s];
    if (r && r.type !== 'FULL' && !r.topics.length) return go('Select at least one topic for ' + s + ' (or set it to FULL SUBJECT).', 's04');
  }
  const pay = +g('ptPay');
  if (!pay || pay < 100) return go('Enter a salary/amount of at least ৳100.', 's08');
  const mode = g('ptMode');
  if (mode !== 'online' && !g('ptCity')) return go('Select the district for offline tuition.', 's10');
  if (mode !== 'online' && !g('ptArea')) return go('Enter the area / locality (general area only — stays visible).', 's10');
  if (final && TPB_STORE.posts().some(p => p.id !== PT.editingId && p.status !== 'draft' &&
      p.student && p.student.name === g('ptStudent') && p.level === g('ptLevel') && p.classes[0] === g('ptClass')))
    return go('An identical tuition for this student is already live.', 's12');
  return true;
}

/* ---------------- submit : collect + publish/draft ---------------- */
function collectPost() {
  const g = id => document.getElementById(id).value.trim();
  const name = TPB_AUTH.name();   /* ownership stays with the logged-in account */
  /* the typed name is what the post DISPLAYS on the board, applications
     and maps — fall back to the account name when left blank */
  const displayName = g('ptName') || name;
  const city = g('ptCity') || 'Dhaka';
  const up = g('ptUp');
  const area = g('ptArea') || (up ? up + ', ' + city : city);
  const mode = g('ptMode');
  const level = g('ptLevel');
  const klass = g('ptClass') + (g('ptClassCustom') ? ' (' + g('ptClassCustom') + ')' : '');
  const payType = g('ptPayType');
  const dw = numericDaysPerWeek() || 3;
  const subjReq = PT.selSubs.map(s => ({ subject: s, type: PT.subjectReq[s].type, topics: PT.subjectReq[s].topics.map(t => ({ ...t })) }));
  const phone = g('ptPhone').replace(/[\s-]/g, '');
  const normPhone = phone.startsWith('+880') ? phone : phone.startsWith('880') ? '+' + phone : phone.startsWith('01') ? '+880' + phone : phone;
  const est = payType === 'perclass' ? Math.round(dw * 4.33 * (+g('ptPay') || 0)) : null;
  return {
    /* ---- legacy schema fields (board / map / payments compatibility) ---- */
    id: PT.editingId || nextPostId++,
    title: klass + ' · ' + PT.selSubs.slice(0, 2).join(' + ') + (PT.selSubs.length > 2 ? ' +' + (PT.selSubs.length - 2) : ''),
    guardian: name,
    guardianName: displayName,
    verified: TPB_STORE.isVerified(name),
    /* admin moderation queue: new posts await approval before the
       teacher board shows them (admin panel → TUITION MANAGEMENT) */
    moderation: 'PENDING',
    area, up, city,
    loc: typeof TPB_LOC !== 'undefined' ? TPB_LOC.centroidOf(city).map((v, i) => +(v + (up ? (i ? 0.03 : 0.02) : 0)).toFixed(4)) : [23.7, 90.4],
    classes: [klass],
    subjects: [...PT.selSubs],
    medium: g('ptMedium'),
    type: mode === 'online' ? 'Online' : 'Home',
    pay: +g('ptPay') || 0,
    days: dw,
    pref: g('ptTGender') || 'Any',
    posted: 0,
    match: 78 + Math.round(Math.random() * 14),
    tone: [' ', 'cyan', 'amber'][nextPostId % 3],
    /* ---- new structured fields (v3 form) ---- */
    status: 'draft',
    mode,
    payType,
    est,
    student: { name: g('ptStudent'), gender: g('ptSGender'), instType: g('ptInstType'), inst: g('ptInst') },
    curriculumId: g('ptCur'),
    curriculum: (document.getElementById('ptCur').selectedOptions[0] || {}).textContent || '',
    level,
    classLabel: klass,
    uni: TPB_FORM.isUniversity(level) ? { program: g('ptProgram'), dept: g('ptDept'), year: g('ptUniYear') } : null,
    subjReq,
    perf: g('ptPerf'),
    goals: [...document.querySelectorAll('#ptGoals input:checked')].map(x => x.value),
    goalOther: g('ptGoalOther'),
    teacherReq: {
      gender: g('ptTGender') || 'Any',
      quals: [...document.querySelectorAll('#ptTQuals input:checked')].map(x => x.value),
      exp: g('ptTExp'),
    },
    schedule: {
      daysPerWeek: g('ptDays'), daysCustom: g('ptDaysCustom'),
      duration: g('ptDur'), durCustom: g('ptDurCustom'),
      prefDays: [...document.querySelectorAll('#ptPrefDays input:checked')].map(x => x.value),
      time: g('ptTime'), timeCustom: g('ptTimeCustom'),
      start: g('ptStart'), startCustom: g('ptStartCustom'),
    },
    onlinePrefs: mode === 'offline' ? null : {
      platforms: [...document.querySelectorAll('#ptPlatforms input:checked')].map(x => x.value),
      other: g('ptPlatOther'),
      internet: g('ptInternet'),
    },
    location: {
      division: g('ptDiv'), district: city, city: up, area,
      house: g('ptHouse'), road: g('ptRoad'), block: g('ptBlock'), full: g('ptFull'),
    },
    phonePrivate: normPhone,   /* never exposed before approval — see canViewContact() */
    extra: g('ptExtra'),
  };
}

function submitPost(kind) {
  if (!TPB_STORE.isVerified(TPB_AUTH.name())) { toast(T('dg.msgVerify'), 'warn', 5000); return; }
  if (!validate(kind !== 'draft')) return;
  const post = collectPost();
  post.status = kind === 'draft' ? 'draft' : 'open';
  if (PT.editingId) {
    TPB_STORE.updatePost(PT.editingId, post);
    toast(kind === 'draft' ? 'Draft updated.' : T('pt.postedToast'), 'ok', 5000);
  } else {
    TPB_STORE.addPost(post);
    toast(kind === 'draft' ? 'Saved as draft — publish it from MY TUITION POSTS when ready.' : T('pt.postedToast'), 'ok', 5000);
    if (!TPB_STORE.isVerified(TPB_AUTH.name())) toast(T('pt.verifyHint'), 'info', 6500);
  }
  if (kind === 'open') { PT.editingId = null; try { localStorage.removeItem('tpb_pt_form'); } catch (e) {} resetForm(); }
  else saveLocal();
  render();
}

/* ---------------- my posts + applications (drafts included) ---------------- */
function render() {
  const posts = TPB_STORE.posts().filter(pp => TPB_STORE.isMe(pp.guardian));   /* MY posts only */
  const wrap = document.getElementById('myPosts');
  const appsAll = posts.reduce((n, p) => n + TPB_STORE.appsForPost(p.id).length, 0);

  const stP = document.getElementById('stPosts');
  if (stP) stP.textContent = posts.length;
  document.getElementById('appCount').textContent = appsAll;
  document.getElementById('ptSess').textContent = 'MY POSTS: ' + posts.length;
  document.getElementById('ptApps').textContent = appsAll;

  wrap.innerHTML = posts.length ? posts.map(p => {
    const apps = TPB_STORE.appsForPost(p.id);
    const isDraft = p.status === 'draft';
    const modChip = p.moderation === 'PENDING' ? ` <span class="lvl lvl-pending">IN REVIEW</span>`
      : p.moderation === 'REJECTED' ? ` <span class="lvl lvl-rejected">NOT APPROVED</span>`
      : p.moderation === 'INFO' ? ` <span class="lvl lvl-pending">INFO REQUESTED</span>` : '';
    const chip = isDraft ? `<span class="lvl lvl-pending">DRAFT</span>`
      : p.status === 'closed' ? `<span class="lvl lvl-rejected">${T('tj.postClosed')}</span>`
      : `<span class="lvl lvl-confirmed"><i data-icon="check"></i>LIVE</span>${modChip}`;
    const draftActs = isDraft ? `
      <span style="margin-left:6px">
        <button class="mini-btn" data-publish="${p.id}">PUBLISH</button>
        <button class="mini-btn" data-edit="${p.id}">EDIT</button>
        <button class="mini-btn ghost-mb" data-del="${p.id}">DELETE</button>
      </span>` : '';
    const liveActs = `
      <span style="margin-left:6px">
        <button class="mini-btn" data-edit="${p.id}">EDIT</button>
        <button class="mini-btn ghost-mb" data-del="${p.id}">DELETE</button>
      </span>`;
    return `
    <div class="mypost${isDraft ? ' is-draft' : ''}">
      <h3>${esc(p.title)} ${chip}${TPB_STORE.isVerified(p.guardian) ? ` <span class="vbadge"><i data-icon="badge"></i>${T('tj.vGuardian')}</span>` : ''}
        ${isDraft ? draftActs : liveActs + ` <button class="mini-btn" data-togglepost="${p.id}" style="margin-left:6px">${p.status === 'closed' ? T('tj.reopenPost') : T('tj.cancelPost')}</button>`}</h3>
      <div class="mp-meta">
        <span>${T('pt.pay')} <b>${tk(p.pay)}${p.payType === 'perclass' ? '/class' : '/mo'}</b></span>
        <span><i data-icon="pin"></i><b>${esc(p.area || '')}${p.up ? esc(', ' + p.up) : ''} · ${cityName(p.city)}</b>
          ${p.mode !== 'online' ? `<a class="mini-btn" style="margin-left:6px" href="map.html?post=${p.id}"><i data-icon="map"></i>${T('ui.map')}</a>` : ''}</span>
        <span>${T('pt.days')} <b>${p.days}/wk</b></span>
        <span>${p.mode === 'both' ? 'ONLINE + HOME' : typeName(p.type).toUpperCase()}</span>
        <span>${T('pt.posted')} <b>${postedLabel(p.posted)}</b></span>
      </div>
      ${apps.length ? apps.map(a => appRowHtml(a)).join('')
        : isDraft ? `<div class="app-none">draft — teachers cannot see it until you publish</div>` : `<div class="app-none">${T('pt.appNone')}</div>`}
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

/* ---------------- approve / reject (approval unlocks contact + chat) ---------------- */
function approve(appId) {
  const res = TPB_STORE.approveApp(appId);
  if (!res) return;
  toast(T('pt.approvedToast', { a: res.app.tutor }), 'ok', 5000);
  toast('Contact number & exact address are now visible to ' + res.app.tutor + ' only.', 'info', 6500);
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

/* ---------------- edit / delete / publish drafts ---------------- */
function editDraft(id) {
  const p = TPB_STORE.posts().find(x => x.id === id);
  if (!p) return;
  PT.editingId = id;
  PT.selSubs = [...(p.subjects || [])];
  PT.subjectReq = {};
  (p.subjReq || []).forEach(r => { PT.subjectReq[r.subject] = { type: r.type, topics: r.topics.map(t => ({ ...t })) }; });
  PT.selSubs.forEach(s => { PT.subjectReq[s] = PT.subjectReq[s] || { type: 'FULL', topics: [] }; });
  const set = (id2, v) => { const el = document.getElementById(id2); if (el) el.value = v == null ? '' : v; };
  set('ptPhone', p.phonePrivate);
  set('ptName', p.guardianName || '');   /* the typed display name from the original post */
  set('ptStudent', (p.student || {}).name); set('ptSGender', (p.student || {}).gender);
  set('ptInstType', (p.student || {}).instType); set('ptInst', (p.student || {}).inst);
  set('ptCur', p.curriculumId); fillLevels(); set('ptLevel', p.level); fillClasses();
  const clsSel = document.getElementById('ptClass');
  const match = [...clsSel.options].find(o => o.value === p.classLabel);
  if (match) clsSel.value = p.classLabel;
  set('ptClassCustom', /\((.+)\)/.test(p.classLabel || '') ? p.classLabel.match(/\((.+)\)/)[1] : '');
  fillSubjects();
  set('ptPerf', p.perf); set('ptGoalOther', p.goalOther);
  set('ptTGender', (p.teacherReq || {}).gender || 'Any'); set('ptTExp', (p.teacherReq || {}).exp);
  const sched = p.schedule || {};
  set('ptDays', sched.daysPerWeek || '3'); set('ptDaysCustom', sched.daysCustom);
  set('ptDur', sched.duration || '1.5 Hours'); set('ptDurCustom', sched.durCustom);
  set('ptTime', sched.time || 'Afternoon'); set('ptTimeCustom', sched.timeCustom);
  set('ptStart', sched.start || 'Immediately'); set('ptStartCustom', sched.startCustom);
  set('ptPayType', p.payType || 'monthly'); set('ptPay', p.pay);
  set('ptMode', p.mode || 'offline'); set('ptMedium', p.medium);
  const loc = p.location || {};
  set('ptDiv', loc.division); set('ptCity', loc.district || 'Dhaka'); fillUps();
  set('ptUp', loc.city); set('ptArea', loc.area);
  set('ptHouse', loc.house); set('ptRoad', loc.road); set('ptBlock', loc.block); set('ptFull', loc.full);
  set('ptExtra', p.extra);
  /* checkbox grids */
  const setChecks = (id, vals) => {
    document.querySelectorAll('#' + id + ' input[type=checkbox]').forEach(cb => { cb.checked = (vals || []).includes(cb.value); });
  };
  setChecks('ptGoals', p.goals);
  setChecks('ptTQuals', (p.teacherReq || {}).quals);
  setChecks('ptPrefDays', (sched || {}).prefDays);
  setChecks('ptPlatforms', (p.onlinePrefs || {}).platforms);
  /* custom subjects: any selected subject not in the current pool */
  const pool = TPB_FORM.subjectsOf(p.curriculumId, p.level);
  PT.customSubs = PT.selSubs.filter(s => !pool.includes(s));
  fillSubjects();
  syncScheduleWraps(); syncPayUi(); syncModeUi(); syncUniWrap(); renderReqCards();
  saveLocal();
  toast(p.status === 'draft'
    ? 'Editing draft — review & publish to save changes.'
    : T('pt.editLive', 'Editing your live post — publish to save changes.'), 'info', 4500);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------- reset ---------------- */
function resetForm() {
  PT.selSubs = []; PT.subjectReq = {}; PT.customSubs = []; PT.editingId = null;
      FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.id === 'ptPay') { el.value = 6000; return; }
    if (el.id === 'ptDays') { el.value = '3'; return; }
    if (el.id === 'ptDur') { el.value = '1.5 Hours'; return; }
    if (el.id === 'ptTime') { el.value = 'Afternoon'; return; }
    if (el.id === 'ptStart') { el.value = 'Immediately'; return; }
    if (el.id === 'ptPayType') { el.value = 'monthly'; return; }
    if (el.id === 'ptMode') { el.value = 'offline'; return; }
    if (el.id === 'ptMedium') { el.value = 'Bangla'; return; }
    if (el.id === 'ptTGender') { el.value = 'Any'; return; }
    el.value = '';
  });
  Object.keys(CHECKS).forEach(id => document.querySelectorAll('#' + id + ' input').forEach(x => { x.checked = false; }));
  document.getElementById('ptCity').value = 'Dhaka';
  fillUps();
  prefillGuardian();   /* restore account data (name + profile phone) after reset */
  fillCurricula(); fillLevels(); fillClasses(); fillSubjects();
  syncScheduleWraps(); syncPayUi(); syncModeUi(); syncUniWrap(); renderReqCards();
  try { localStorage.removeItem('tpb_pt_form'); } catch (e) {}
}

/* ---------------- restore unsaved form data ---------------- */
function restoreLocal() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem('tpb_pt_form')); } catch (e) {}
  if (!d) return false;
  const set = (id, v) => { const el = document.getElementById(id); if (el && v != null && v !== '') el.value = v; };
  Object.entries(d.f || {}).forEach(([id, v]) => set(id, v));
  fillLevels();
  fillClasses();
  fillSubjects();
  Object.entries(d.c || {}).forEach(([id, vals]) => {
    document.querySelectorAll('#' + id + ' input[type=checkbox]').forEach(cb => { cb.checked = (vals || []).includes(cb.value); });
  });
  PT.selSubs = d.subs || [];
  PT.customSubs = d.custom || [];
  PT.subjectReq = d.req || {};
  PT.selSubs.forEach(s => { PT.subjectReq[s] = PT.subjectReq[s] || { type: 'FULL', topics: [] }; });
  PT.editingId = d.editingId || null;
  fillSubjects(); renderReqCards();
  syncScheduleWraps(); syncPayUi(); syncModeUi(); syncUniWrap();
  return true;
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (window.TPB_AUTH && !TPB_AUTH.isAuthed()) return; /* redirecting to login */

  /* guardians AND students post tuition — only teacher accounts get the gate */
  if (TPB_AUTH.isTutor()) {
    document.querySelector('main.grid').innerHTML = denyGate(
      T('dg.title'), T('dg.msgPost'), 'tuitions.html', T('nav.findTuitions'));
    return;
  }
  /* only VERIFIED accounts can post — verification happens in MY PROFILE */
  if (!TPB_STORE.isVerified(TPB_AUTH.name())) {
    document.querySelector('main.grid').innerHTML = denyGate(
      T('dg.titleVerify'), T('dg.msgVerify'), 'profile.html', T('dg.ctaVerify'));
    return;
  }

  nextPostId = 200 + TPB_STORE.posts().length + 1;
  nextAppId = 300 + TPB_STORE.apps().length + 1;

  /* build static grids + dependent selectors */
  fillCurricula();
  fillDivisions();
  fillCheckGrid('ptGoals', TPB_FORM.GOALS);
  fillCheckGrid('ptTQuals', TPB_FORM.T_QUALS);
  fillCheckGrid('ptPrefDays', DAYS);
  fillCheckGrid('ptPlatforms', TPB_FORM.PLATFORMS);
  const expSel = document.getElementById('ptTExp');
  expSel.innerHTML = '<option value="">— any —</option>' + TPB_FORM.T_EXP.map(x => `<option>${esc(x)}</option>`).join('');
  prefillGuardian();
  const restored = restoreLocal();
  if (!restored) { fillSubjects(); renderReqCards(); syncScheduleWraps(); syncPayUi(); syncModeUi(); syncUniWrap(); }
  updateSubCount();
  render();

  /* deep link: MY TUITIONS / dashboard → post-tuition.html?edit=<id>
     (works for drafts AND live posts; skips the restored local draft) */
  const qEdit = new URLSearchParams(location.search).get('edit');
  if (qEdit && TPB_STORE.posts().some(x => x.id === +qEdit && TPB_STORE.isMe(x.guardian))) {
    try { localStorage.removeItem('tpb_pt_form'); } catch (e) {}
    PT.editingId = null;
    editDraft(+qEdit);
  }

  /* realtime: new applications from teacher tabs re-render my posts */
  TPB_STORE.onChange(() => { render(); TPB_AUTH.decorate(); });

  /* section stepper */
  document.getElementById('ptSteps').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) document.getElementById(b.dataset.go).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* dependency chain */
  document.getElementById('ptCur').addEventListener('change', () => {
    /* curriculum changed → reset incompatible level, class, subjects, topics */
    PT.selSubs = []; PT.subjectReq = {}; PT.customSubs = [];
    document.getElementById('ptLevel').value = '';
    onCurChange();
  });
  document.getElementById('ptLevel').addEventListener('change', () => {
    PT.selSubs = []; PT.subjectReq = {}; PT.customSubs = [];
    document.getElementById('ptClass').value = '';
    onLevelChange();
  });
  document.getElementById('ptClass').addEventListener('change', onClassChange);
  document.getElementById('ptClassCustom').addEventListener('input', saveLocalDebounced);
  document.getElementById('ptProgram').addEventListener('change', saveLocalDebounced);
  document.getElementById('ptDept').addEventListener('change', saveLocalDebounced);
  document.getElementById('ptUniYear').addEventListener('input', saveLocalDebounced);
  document.getElementById('ptSubSearch').addEventListener('input', onSubjectSearch);
  document.getElementById('ptSubOtherAdd').addEventListener('click', addCustomSubject);
  document.getElementById('ptSubOther').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSubject(); } });

  /* schedule + salary + mode */
  ['ptDays', 'ptDur', 'ptTime', 'ptStart'].forEach(id =>
    document.getElementById(id).addEventListener('change', () => { syncScheduleWraps(); syncPayUi(); saveLocal(); }));
  ['ptPay', 'ptDaysCustom'].forEach(id =>
    document.getElementById(id).addEventListener('input', () => { syncPayUi(); saveLocalDebounced(); }));
  document.getElementById('ptPayType').addEventListener('change', () => { syncPayUi(); saveLocal(); });
  document.getElementById('ptMode').addEventListener('change', () => { syncModeUi(); saveLocal(); });
  document.getElementById('ptCity').addEventListener('change', fillUps);
  document.getElementById('ptDiv').addEventListener('change', saveLocalDebounced);
  document.getElementById('ptUp').addEventListener('change', saveLocalDebounced);
  document.getElementById('ptArea').addEventListener('input', saveLocalDebounced);
  document.getElementById('ptExtra').addEventListener('input', () => {
    document.getElementById('ptExtraCount').textContent = document.getElementById('ptExtra').value.length + ' / 500 characters';
    saveLocalDebounced();
  });
  ['ptGoals', 'ptTQuals', 'ptPrefDays', 'ptPlatforms'].forEach(id =>
    document.getElementById(id).addEventListener('change', () => { if (id === 'ptPlatforms') syncPlatOther(); if (id === 'ptGoals') syncGoalOther(); saveLocal(); }));
  ['ptStudent', 'ptSGender', 'ptInstType', 'ptInst', 'ptPerf', 'ptGoalOther', 'ptTGender', 'ptTExp',
   'ptHouse', 'ptRoad', 'ptBlock', 'ptFull', 'ptInternet', 'ptPlatOther'].forEach(id =>
    document.getElementById(id).addEventListener('input', saveLocalDebounced));
  document.getElementById('ptPhone').addEventListener('input', saveLocalDebounced);

  /* preview / draft / reset */
  document.getElementById('ptPreview').addEventListener('click', openPreview);
  document.getElementById('ptDraftBtn').addEventListener('click', () => submitPost('draft'));
  document.getElementById('ptReset').addEventListener('click', () => { resetForm(); toast(T('pt.formCleared'), 'info'); });

  /* my posts: approve / reject / toggle / draft actions */
  document.getElementById('myPosts').addEventListener('click', (e) => {
    const ok = e.target.closest('[data-ok]');
    const no = e.target.closest('[data-no]');
    if (ok) approve(ok.dataset.ok);
    if (no) reject(no.dataset.no);
    const pub = e.target.closest('[data-publish]');
    if (pub) {
      TPB_STORE.updatePost(+pub.dataset.publish, { status: 'open' });
      toast('Tuition published — teachers can see it on the board now.', 'ok', 4500);
      render();
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) editDraft(+ed.dataset.edit);
    const del = e.target.closest('[data-del]');
    if (del) {
      const p = TPB_STORE.posts().find(x => x.id === +del.dataset.del);
      confirmBox(T('tj.delTitle', 'Delete tuition post?'),
        T('tj.delMsg', { a: p ? (p.title || '') : '' }) || ('Delete "' + (p ? p.title : 'this post') + '" permanently? Applications on it are removed too.'),
        T('tj.delOk', 'DELETE')).then((v) => {
          if (!v) return;
          TPB_STORE.removePost(+del.dataset.del);
          if (PT.editingId === +del.dataset.del) { PT.editingId = null; try { localStorage.removeItem('tpb_pt_form'); } catch (err) {} }
          toast(T('tj.delToast', 'Post deleted.'), 'info');
          render();
        });
    }
    const tp = e.target.closest('[data-togglepost]');
    if (tp) {
      const was = TPB_STORE.posts().find(x => x.id === +tp.dataset.togglepost);
      if (was && was.status !== 'closed') {
        confirmBox(T('tj.cancelTitle', 'Cancel this tuition?'),
          T('tj.cancelMsg', { a: was.title || '' }) || ('The post "' + (was.title || '') + '" will be hidden from the board. You can reopen it any time.'),
          T('tj.cancelOk', 'CANCEL POST')).then((v) => {
            if (!v) return;
            TPB_STORE.togglePostStatus(+tp.dataset.togglepost);
            toast(T('tj.closedToast'), 'info', 4200);
            render();
          });
      } else {
        TPB_STORE.togglePostStatus(+tp.dataset.togglepost);
        toast(T('tj.reopenedToast'), 'info', 4200);
        render();
      }
    }
  });
});
