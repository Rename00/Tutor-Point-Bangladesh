/* ============================================================
   TUTORPOINT BANGLADESH · OnlineClass (onlineclass.html)
   Realtime virtual classroom for guardians · teachers · students
   - schedule a class with any chat contact (online / offline)
   - classroom: shared whiteboard (strokes sync across tabs via
     the realtime store), class chat, session timer, participants
   - offline classes show the 2D map directions instead
   ============================================================ */

let activeCls = null;
let drawing = false, curStroke = null;

const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const me = () => TPB_AUTH.name();
const otherOf = (c) => TPB_STORE.isMe(c.tutor) ? (c.student || c.guardian || '—') : c.tutor;
const fmtDT = (ts) => new Date(ts).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------------- my classes list ---------------- */
function renderClasses() {
  const el = document.getElementById('clsList');
  const list = TPB_STORE.myClasses();
  document.getElementById('clsCount').textContent = T('oc.threads', { a: list.length });
  const live = list.filter(c => c.status === 'live').length;
  document.getElementById('cSess').textContent = T('oc.sb', { a: list.length, b: live });
  const liveEl = document.getElementById('ocLive');
  if (liveEl) liveEl.textContent = live;

  el.innerHTML = list.length ? list.map(c => `
    <div class="cls-item ${c.id === activeCls ? 'on' : ''} ${c.status}" data-cls="${c.id}">
      <div class="cls-top">
        <span class="cls-title">${esc(c.title)}</span>
        <span class="lvl ${c.status === 'live' ? 'lvl-confirmed' : c.status === 'ended' ? '' : 'lvl-pending'}">${c.status.toUpperCase()}</span>
      </div>
      <div class="cls-sub"><i data-icon="${c.mode === 'online' ? 'video' : 'pin'}"></i>
        ${c.mode === 'online' ? 'Online class' : esc(c.upazila ? c.upazila + ', ' + c.district : c.district || 'Offline')}
        · ${esc(otherOf(c))}</div>
      <div class="cls-time mono">${fmtDT(c.scheduledAt)} · ${c.durationMin} min</div>
    </div>`).join('')
    : `<div class="empty">${T('oc.noClasses')}</div>`;
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(el);
}

/* ---------------- classroom pane ---------------- */
function renderRoom() {
  const c = activeCls ? TPB_STORE.cls(activeCls) : null;
  const head = document.getElementById('roomHead');
  const board = document.getElementById('boardWrap');
  const chatRow = document.getElementById('clsChatRow');
  const lock = document.getElementById('clsLock');

  if (!c) {
    head.innerHTML = `
      <div class="avatar"><i data-icon="video"></i></div>
      <div style="min-width:0">
        <div class="ch-name">${T('oc.pickClass')}</div>
        <div class="ch-sub" id="roomMeta">${T('oc.roomSub')}</div>
      </div>`;
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(head);
    board.style.display = 'none'; chatRow.style.display = 'none'; lock.innerHTML = '';
    return;
  }
  const iAmHost = c.by === me() || TPB_STORE.isMe(c.by);
  head.innerHTML = `
    <div class="avatar ${c.mode === 'online' ? 'cyan' : 'amber'}"><i data-icon="${c.mode === 'online' ? 'video' : 'pin'}"></i></div>
    <div style="min-width:0">
      <div class="ch-name">${esc(c.title)}</div>
      <div class="ch-sub" id="roomMetaSub">${esc(otherOf(c))} · ${c.mode === 'online' ? 'ONLINE' : esc((c.upazila ? c.upazila + ', ' : '') + (c.district || ''))} · ${fmtDT(c.scheduledAt)}</div>
    </div>
    <div class="live-badges" style="margin-left:auto">
      ${c.status !== 'ended' ? `<button class="btn primary" id="joinBtn"><i data-icon="video"></i><span>${c.status === 'live' ? T('oc.join') : T('oc.start')}</span></button>` : ''}
      ${iAmHost && c.status === 'live' ? `<button class="btn ghost" id="endBtn"><i data-icon="power"></i><span>${T('oc.end')}</span></button>` : ''}
      ${c.mode === 'offline' ? `<a class="btn" href="map.html?cls=${c.id}" data-ts-gs><i data-icon="map"></i><span>${T('oc.directions')}</span></a>` : ''}
    </div>`;
  const meta = document.getElementById('roomMetaSub');
  if (meta) meta.innerHTML = `${esc(otherOf(c))} · ${T('oc.by')} ${esc(c.by)} · ${c.status.toUpperCase()}`;
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(head);

  const join = document.getElementById('joinBtn');
  if (join) join.onclick = () => {
    if (c.status !== 'live') TPB_STORE.write(TPB_STORE.CLASSES,
      TPB_STORE.classes().map(x => x.id === c.id ? { ...x, status: 'live', startedAt: Date.now() } : x));
    toast(T('oc.joinedToast', { a: c.title }), 'ok');
  };
  const end = document.getElementById('endBtn');
  if (end) end.onclick = () => {
    TPB_STORE.setClassStatus(c.id, 'ended');
    toast(T('oc.endedToast'), 'info');
  };

  board.style.display = c.mode === 'online' ? '' : 'none';
  chatRow.style.display = '';
  lock.innerHTML = c.mode === 'offline' ? `
    <div class="lockbanner"><i data-icon="pin"></i>
      ${T('oc.offlineNote', { a: c.upazila ? `${c.upazila}, ${c.district}` : (c.district || '') })}
      <a class="mini-btn" href="map.html?cls=${c.id}"><i data-icon="map"></i>${T('oc.directions')}</a>
    </div>` : '';

  if (c.mode === 'online') fitBoard();
  renderChat(c); renderParticipants(c);
}

/* ---------------- whiteboard (strokes sync across tabs) ---------------- */
function fitBoard() {
  const cv = document.getElementById('boardCv');
  const wrap = document.getElementById('boardWrap');
  if (!cv || wrap.style.display === 'none') return;
  const r = wrap.getBoundingClientRect();
  cv.width = Math.max(320, r.width - 2);
  cv.height = Math.max(220, r.height - 2);
  redraw();
}
function redraw() {
  const cv = document.getElementById('boardCv');
  if (!cv || !activeCls) return;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const strokes = TPB_STORE.board(activeCls);
  strokes.forEach(s => {
    ctx.strokeStyle = s.c || '#e9effc';
    ctx.lineWidth = (s.w || 2.2) * (cv.width / 640);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    s.pts.forEach(([x, y], i) => {
      const X = x * cv.width, Y = y * cv.height;
      i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    });
    ctx.stroke();
  });
}
function pointerPos(e) {
  const r = document.getElementById('boardCv').getBoundingClientRect();
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
}
function bindBoard() {
  const cv = document.getElementById('boardCv');
  cv.addEventListener('pointerdown', (e) => {
    if (!activeCls || TPB_STORE.cls(activeCls).status === 'ended') return;
    drawing = true; cv.setPointerCapture(e.pointerId);
    curStroke = { t: 's', c: document.getElementById('penColor').value, w: +document.getElementById('penW').value, pts: [pointerPos(e)], by: me() };
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drawing || !curStroke) return;
    curStroke.pts.push(pointerPos(e));
    redrawLive(curStroke);
  });
  const finish = () => {
    if (!drawing) return;
    drawing = false;
    if (curStroke && curStroke.pts.length > 1) TPB_STORE.pushStroke(activeCls, curStroke);
    curStroke = null; redraw();
  };
  cv.addEventListener('pointerup', finish);
  cv.addEventListener('pointerleave', finish);
  document.getElementById('clearBoard').onclick = () => { TPB_STORE.clearBoard(activeCls); redraw(); };
}
function redrawLive(s) {
  const cv = document.getElementById('boardCv');
  const ctx = cv.getContext('2d');
  ctx.strokeStyle = s.c; ctx.lineWidth = s.w * (cv.width / 640);
  ctx.lineCap = 'round';
  const p = s.pts;
  ctx.beginPath();
  ctx.moveTo(p[p.length - 2][0] * cv.width, p[p.length - 2][1] * cv.height);
  ctx.lineTo(p[p.length - 1][0] * cv.width, p[p.length - 1][1] * cv.height);
  ctx.stroke();
}

/* ---------------- class chat + participants + timer ---------------- */
function renderChat(c) {
  const box = document.getElementById('clsMsgbox');
  const msgs = TPB_STORE.clsChat(c.id);
  box.innerHTML = msgs.length ? msgs.map(m => {
    const mine = m.side === me();
    return `<div class="msg ${mine ? 'me' : 'them'}">${esc(m.text)}<span class="mt">${esc(m.side)} · ${m.time}</span></div>`;
  }).join('') : `<div class="empty">${T('oc.chatEmpty')}</div>`;
  box.scrollTop = box.scrollHeight;
}
function renderParticipants(c) {
  const el = document.getElementById('clsPeople');
  const list = [c.tutor, c.student, c.guardian].filter(Boolean)
    .concat(c.students || []).filter((n, i, a) => a.indexOf(n) === i);
  el.innerHTML = list.map(n => `
    <span class="chip-x ${TPB_STORE.isMe(n) ? 'c' : ''}"><i data-icon="user"></i>${esc(n)}${TPB_STORE.isMe(n) ? ` · ${T('oc.you')}` : ''}</span>`).join('');
  if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(el);
}
function tickTimer() {
  const el = document.getElementById('clsTimer');
  const c = activeCls && TPB_STORE.cls(activeCls);
  if (!c || !el) return;
  if (c.status === 'live' && c.startedAt) {
    const s = Math.max(0, Math.floor((Date.now() - c.startedAt) / 1000));
    el.textContent = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    el.style.color = 'var(--ok)';
  } else if (c.status === 'ended') { el.textContent = T('oc.ended'); el.style.color = 'var(--dim)'; }
  else { el.textContent = T('oc.notLive'); el.style.color = 'var(--warn)'; }
}

/* ---------------- schedule modal ---------------- */
function contacts() {
  const set = new Set();
  TPB_STORE.myThreads().filter(t => t.status === 'open').forEach(t => {
    const o = TPB_STORE.isMe(t.tutor) ? t.guardian : t.tutor;
    if (o && !TPB_STORE.isMe(o)) set.add(o);
  });
  return [...set];
}
function openSchedule() {
  const cs = contacts();
  const sel = document.getElementById('scPartner');
  sel.innerHTML = cs.length
    ? cs.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')
    : '<option value="">—</option>';
  const dirs = (typeof TPB_LOC !== 'undefined') ? TPB_LOC.list() : [];
  document.getElementById('scDistrict').innerHTML = dirs.map(d => `<option value="${d}">${d}</option>`).join('');
  fillUps();
  document.getElementById('scWhen').value = new Date(Date.now() + 36e5 * 2).toISOString().slice(0, 16);
  openModal('scModal');
}
function fillUps() {
  const d = document.getElementById('scDistrict').value;
  document.getElementById('scUp').innerHTML = '<option value="">—</option>' +
    TPB_LOC.upazilasOf(d).map(u => `<option value="${u}">${u}</option>`).join('');
}
function submitSchedule(e) {
  e.preventDefault();
  const partner = document.getElementById('scPartner').value;
  const title = document.getElementById('scTitle').value.trim();
  const mode = document.querySelector('input[name=scMode]:checked').value;
  if (!partner) { toast(T('oc.needContact'), 'warn'); return; }
  if (!title) { toast(T('oc.needTitle'), 'warn'); return; }
  const when = new Date(document.getElementById('scWhen').value).getTime();
  TPB_STORE.addClass({
    id: 'cls' + Date.now(),
    title, tutor: partner, student: me(),
    subject: document.getElementById('scSubject').value || title,
    mode, district: document.getElementById('scDistrict').value,
    upazila: mode === 'offline' ? document.getElementById('scUp').value : '',
    area: document.getElementById('scArea').value.trim(),
    scheduledAt: isFinite(when) ? when : Date.now() + 36e5,
    durationMin: +document.getElementById('scDur').value || 60,
    status: 'scheduled', by: me(),
  });
  closeModal('scModal');
  toast(T('oc.scheduledToast', { a: partner }), 'ok');
  renderClasses();
}

/* ---------------- realtime + boot ---------------- */
function refresh() { renderClasses(); renderRoom(); tickTimer(); }

document.addEventListener('DOMContentLoaded', () => {
  if (!TPB_AUTH.requireAuth()) return;
  TPB_AUTH.decorate();
  document.getElementById('schedBtn').onclick = openSchedule;
  document.getElementById('scDistrict').addEventListener('change', fillUps);
  document.getElementById('scModeOnline').addEventListener('change', () =>
    document.getElementById('offlineFields').style.display = 'none');
  document.getElementById('scModeOffline').addEventListener('change', () =>
    document.getElementById('offlineFields').style.display = '');
  document.getElementById('scForm').addEventListener('submit', submitSchedule);
  document.getElementById('clsSend').onclick = () => {
    const inp = document.getElementById('clsMsg');
    const txt = inp.value.trim();
    if (!txt || !activeCls) return;
    TPB_STORE.pushMsg(TPB_STORE.chatKey(activeCls), {
      side: me(), text: txt, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    });
    inp.value = '';
  };
  document.getElementById('clsMsg').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('clsSend').click();
  });
  document.getElementById('clsList').addEventListener('click', (e) => {
    const it = e.target.closest('[data-cls]');
    if (it) { activeCls = it.dataset.cls; renderClasses(); renderRoom(); tickTimer(); }
  });
  bindBoard();
  window.addEventListener('resize', fitBoard);
  const openId = new URLSearchParams(location.search).get('open');
  if (openId && TPB_STORE.cls(openId)) {
    activeCls = openId;
    /* deep link = joining the room: flip scheduled classes live */
    const c0 = TPB_STORE.cls(openId);
    if (c0.status === 'scheduled') {
      TPB_STORE.write(TPB_STORE.CLASSES, TPB_STORE.classes().map(x =>
        x.id === openId ? { ...x, status: 'live', startedAt: Date.now() } : x));
    }
  }
  TPB_STORE.onChange(() => refresh());
  refresh();
  setInterval(tickTimer, 1000);
});
