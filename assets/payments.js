/* ============================================================
   TUTORPOINT BANGLADESH · payments (guardian → teacher)
   bKash / Nagad / SSL Commerz / Cash — simulated gateway.
   Guardian pays, BOTH sides get the transaction slip, and each
   can download the invoice as PDF (assets/invoice-pdf.js).
   ============================================================ */

const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---- payment methods (brand colors, live in the demo gateway) ---- */
const METHODS = {
  'bKash':       { c: '#e2136e', tip: 'Send Money · merchant 01700-000000' },
  'Nagad':       { c: '#f6921e', tip: 'Send Money · merchant 01700-000000' },
  'SSL Commerz': { c: '#0aa5e2', tip: 'Card / net-banking gateway' },
  'Cash':        { c: '#3ddc84', tip: 'Hand cash after the demo class' },
};

/* gateway TrxID, styled per provider */
function makeTrx(method) {
  const rnd = n => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ123456789'[Math.floor(Math.random() * 34)]).join('');
  return { 'bKash': 'BK' + rnd(8), 'Nagad': 'NG' + rnd(8), 'SSL Commerz': 'SSLC' + rnd(7), 'Cash': 'CSH-' + rnd(6) }[method] || 'TRX' + rnd(8);
}

const payState = { app: null, method: 'bKash', last: null };

/* ---------------- hire desk ---------------- */
function hireRow(a, pay) {
  const am = pay ? pay.amount : (a.exp || 0);
  const payer = TPB_AUTH.isGuardian() || TPB_AUTH.isStudent();
  const prof = TPB_STORE.profile(payer ? a.tutor : a.guardian);
  const other = payer
    ? `<div class="d"><div class="dk">${T('pay.fTeacher')}</div><div class="dv">${esc(a.tutor)}${prof.phone ? ' · ' + esc(prof.phone) : ''}</div></div>`
    : `<div class="d"><div class="dk">${T('pay.fGuardian')}</div><div class="dv">${esc(a.guardian)}${prof.phone ? ' · ' + esc(prof.phone) : ''}</div></div>`;
  const act = pay
    ? `<span class="lvl lvl-confirmed">✓ ${T('pay.paid')}</span>
       <button class="mini-btn" data-slip="${pay.id}" style="margin-left:8px">${T('pay.viewSlip')}</button>
       <button class="mini-btn" data-pdf="${pay.id}" style="margin-left:4px"><i data-icon="download"></i>PDF</button>`
    : (payer
      ? `<button class="btn primary" data-pay="${a.id}" style="padding:6px 14px">৳ ${T('pay.payNow')}</button>`
      : `<span class="lvl lvl-pending">${T('pay.awaiting')}</span>`);
  return `<div class="doc-slot ${pay ? 'done' : ''}" style="align-items:center">
    <span class="doc-ic"><i data-icon="${pay ? 'check' : 'banknote'}"></i></span>
    <div class="doc-mid">
      <div class="doc-name">${esc(a.postTitle)}</div>
      <div class="doc-sub">${T('pay.hiredOn', { a: new Date(a.created).toLocaleDateString() })} · ${T('pay.monthly')}: ${tk(am)}${pay ? ' · ' + esc(pay.method) + ' · ' + esc(pay.trxId) : ''}</div>
      <div class="detail-grid" style="margin-top:8px">${other}
        <div class="d"><div class="dk">${T('pay.fStatus')}</div><div class="dv">${act}</div></div>
      </div>
    </div>
  </div>`;
}

function renderHires() {
  const el = document.getElementById('hireList');
  const g = TPB_AUTH.isGuardian() || TPB_AUTH.isStudent();
  const hires = TPB_STORE.hiredMatches().filter(a => (g ? TPB_STORE.isMe(a.guardian) : TPB_STORE.isMe(a.tutor)));
  const unpaid = hires.filter(a => !TPB_STORE.paidForApp(a.id)).length;
  const badge = document.getElementById('payBadge');
  badge.style.display = unpaid ? '' : 'none';
  document.getElementById('cUnpaid').textContent = unpaid;

  el.innerHTML = hires.length ? hires.map(a => hireRow(a, TPB_STORE.paidForApp(a.id))).join('')
    : `<div class="empty">${g ? T('pay.noHiresG') : T('pay.noHiresT')}</div>`;
}

/* ---------------- transaction slips ---------------- */
function renderSlips() {
  const el = document.getElementById('slipList');
  const mine = TPB_STORE.myPayments();
  el.innerHTML = mine.length ? mine.map(p => {
    const meIsG = TPB_STORE.isMe(p.guardian);
    return `<div class="doc-slot done" style="align-items:center">
      <span class="doc-ic" style="border-color:${METHODS[p.method] ? METHODS[p.method].c : 'var(--line)'}66"><i data-icon="${p.method === 'Cash' ? 'banknote' : 'wallet'}"></i></span>
      <div class="doc-mid">
        <div class="doc-name">${esc(p.postTitle)}</div>
        <div class="doc-sub">${T('pay.slipMeta', { a: tk(p.amount), b: esc(p.method), c: esc(p.trxId), d: new Date(p.at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) })}</div>
        <div class="doc-sub">${meIsG ? T('pay.paidTo') : T('pay.paidBy')} <b>${esc(meIsG ? p.tutor : p.guardian)}</b></div>
      </div>
      <div class="doc-acts" style="display:flex;gap:6px">
        <button class="mini-btn" data-slip="${p.id}">${T('pay.viewSlip')}</button>
        <button class="mini-btn" data-pdf="${p.id}" title="PDF"><i data-icon="download"></i>PDF</button>
      </div>
    </div>`;
  }).join('') : `<div class="empty">${T('pay.noSlips')}</div>`;
}

function renderLedger() {
  const mine = TPB_STORE.myPayments();
  const total = mine.reduce((s, p) => s + (+p.amount || 0), 0);
  const unpaid = TPB_STORE.unpaidHires().length;
  document.getElementById('ledTotal').textContent = tk(total);
  document.getElementById('ledCount').textContent = mine.length;
  document.getElementById('ledUnpaid').textContent = unpaid;
  const stPaid = document.getElementById('stPaid');   /* optional legacy stat slot */
  if (stPaid) stPaid.textContent = mine.length ? tk(total) : '--';
  document.getElementById('sbPaid').textContent = tk(total);
  document.getElementById('sbTrx').textContent = mine.length;
  document.getElementById('mBkash').textContent = mine.filter(p => p.method === 'bKash').length;
  document.getElementById('mNagad').textContent = mine.filter(p => p.method === 'Nagad').length;
  document.getElementById('mSsl').textContent = mine.filter(p => p.method === 'SSL Commerz').length;
  document.getElementById('mCash').textContent = mine.filter(p => p.method === 'Cash').length;
  document.querySelectorAll('[data-paybadge]').forEach(el => {
    el.textContent = unpaid > 0 ? unpaid : '';
  });
}

function render() { renderHires(); renderSlips(); renderLedger(); }

/* ---------------- pay modal ---------------- */
function openPay(appId) {
  /* hired matches = tutor apps + approved student classes (v3) */
  payState.app = TPB_STORE.hiredMatches().find(a => a.id === appId);
  if (!payState.app) return;
  const a = payState.app;
  document.getElementById('pmTutor').textContent = a.tutor;
  document.getElementById('pmPost').textContent = a.postTitle;
  document.getElementById('pmAmount').value = a.exp || '';
  document.getElementById('pmMonths').value = '1';
  document.getElementById('pmSender').value = '';
  document.getElementById('pmNote').value = '';
  payState.method = 'bKash';
  renderMethods();
  document.getElementById('payGo').disabled = false;
  document.getElementById('payGo').textContent = '✓ ' + T('pay.confirmBtn');
  openModal('payModal');
}

function renderMethods() {
  document.getElementById('methodGrid').innerHTML = Object.keys(METHODS).map(m => {
    const M = METHODS[m], on = payState.method === m;
    return `<button class="method-card ${on ? 'on' : ''}" data-m="${m}" style="border-color:${on ? M.c : 'var(--line)'};${on ? `background:${M.c}18;` : ''}">
      <span class="mc-dot" style="background:${M.c}"></span>
      <span class="mc-name" style="${on ? `color:${M.c}` : ''}">${m}</span>
      <span class="mc-tip">${M.tip}</span>
    </button>`;
  }).join('');
  document.getElementById('pmSenderLabel').textContent = payState.method === 'Cash' ? T('pay.fSenderCash') : T('pay.fSender');
}

function doPay() {
  const a = payState.app;
  if (!a) return;
  const amount = Math.round(+document.getElementById('pmAmount').value || 0);
  const months = +document.getElementById('pmMonths').value || 1;
  const sender = document.getElementById('pmSender').value.trim();
  const note = document.getElementById('pmNote').value.trim();
  if (amount <= 0) { toast(T('pay.needAmount'), 'warn'); return; }
  if (!sender) { toast(T(payState.method === 'Cash' ? 'pay.needSenderCash' : 'pay.needSender'), 'warn'); return; }

  const btn = document.getElementById('payGo');
  btn.disabled = true;
  btn.textContent = '⟳ ' + T('pay.processing');
  setTimeout(() => {
    const pay = TPB_STORE.addPayment({
      id: 'pay' + Date.now(),
      invNo: 'TPB-INV-' + String(Date.now()).slice(-9),
      appId: a.id, postId: a.postId, postTitle: a.postTitle,
      guardian: a.guardian, tutor: a.tutor,
      months, amount, method: payState.method, sender,
      trxId: makeTrx(payState.method),
      note,
      at: Date.now(),
      status: 'PAID',
    });
    /* notify the shared chat thread — both sides read it */
    const th = TPB_STORE.threads().find(t =>
      t.tutor === pay.tutor && t.guardian === pay.guardian && t.post === pay.postTitle);
    if (th) TPB_STORE.pushMsg(th.id, {
      side: 'system',
      text: T('pay.chatMsg', { a: tk(pay.amount), b: pay.method, c: pay.trxId }),
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    });
    toast(T('pay.doneToast', { a: pay.trxId }), 'ok', 5000);
    render();
    closeModal('payModal');
    openSlip(pay.id);
  }, 900);
}

/* ---------------- slip modal (identical for both sides) ---------------- */
function openSlip(payId) {
  const p = TPB_STORE.payments().find(x => x.id === payId);
  if (!p) return;
  payState.last = payId;
  const gp = TPB_STORE.profile(p.guardian), tp = TPB_STORE.profile(p.tutor);
  const M = METHODS[p.method] || {};
  document.getElementById('slipBody').innerHTML = `
    <div class="slip">
      <div class="slip-head">
        <div class="brand-mark logo-mark" style="width:34px;height:34px;overflow:hidden"><img class="brand-logo" src="assets/logo.png?v=1.0" alt="TutorPoint logo" style="width:100%;height:100%;object-fit:cover;border-radius:11px;display:block"></div>
        <div><b style="font-family:var(--disp);letter-spacing:1px">TUTORPOINT BANGLADESH</b>
          <div class="doc-sub">${T('pay.slipSub')}</div></div>
        <span class="lvl lvl-confirmed" style="margin-left:auto"><i data-icon="check"></i>${T('pay.paid')}</span>
      </div>
      <div class="detail-grid">
        <div class="d"><div class="dk">${T('pay.fTrx')}</div><div class="dv" style="font-family:var(--mono);color:var(--green)">${esc(p.trxId)}</div></div>
        <div class="d"><div class="dk">${T('pay.fInvoiceNo')}</div><div class="dv">${esc(p.invNo)}</div></div>
        <div class="d"><div class="dk">${T('pay.fMethod')}</div><div class="dv"><span class="mc-dot" style="display:inline-block;background:${M.c || 'var(--green)'}"></span> ${esc(p.method)}</div></div>
        <div class="d"><div class="dk">${T('pay.fDate')}</div><div class="dv">${new Date(p.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div></div>
        <div class="d"><div class="dk">${T('pay.fFrom')}</div><div class="dv">${esc(p.guardian)}${gp.phone ? ' · ' + esc(gp.phone) : ''}</div></div>
        <div class="d"><div class="dk">${T('pay.fTo')}</div><div class="dv">${esc(p.tutor)}${tp.phone ? ' · ' + esc(tp.phone) : ''}</div></div>
        <div class="d"><div class="dk">${T('pay.fTuition')}</div><div class="dv">${esc(p.postTitle)}</div></div>
        <div class="d"><div class="dk">${T('pay.fMonths')}</div><div class="dv">${p.months}</div></div>
        ${p.sender ? `<div class="d"><div class="dk">${T('pay.fSenderRef')}</div><div class="dv">${esc(p.sender)}</div></div>` : ''}
        ${p.note ? `<div class="d" style="grid-column:1/-1"><div class="dk">${T('pay.fNote')}</div><div class="dv">${esc(p.note)}</div></div>` : ''}
      </div>
      <div class="slip-total"><span>${T('pay.totalPaid')}</span><b>${tk(p.amount)}</b></div>
      <p class="doc-sub" style="margin-top:10px">${T('pay.slipFoot')}</p>
    </div>
    <div class="btnrow" style="margin-top:14px">
      <button class="btn primary" id="slipPdf"><i data-icon="download"></i>${T('pay.downloadPdf')}</button>
      <button class="btn ghost" onclick="closeModal('slipModal')">${T('ui.close')}</button>
    </div>`;
  document.getElementById('slipPdf').addEventListener('click', () => TPB_PDF.downloadInvoice(p));
  openModal('slipModal');
}

function downloadPdfById(payId) {
  const p = TPB_STORE.payments().find(x => x.id === payId);
  if (!p) return;
  TPB_PDF.downloadInvoice(p);
  toast(T('pay.pdfToast', { a: p.trxId }), 'info');
}

/* ---------------- wire up ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  render();

  document.getElementById('methodGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (b) { payState.method = b.dataset.m; renderMethods(); }
  });
  document.getElementById('payGo').addEventListener('click', doPay);
  document.getElementById('payCancel').addEventListener('click', () => closeModal('payModal'));
  document.getElementById('payClose').addEventListener('click', () => closeModal('payModal'));
  document.getElementById('slipClose').addEventListener('click', () => closeModal('slipModal'));

  document.querySelector('main.grid').addEventListener('click', (e) => {
    const p = e.target.closest('[data-pay]');
    const s = e.target.closest('[data-slip]');
    const d = e.target.closest('[data-pdf]');
    if (p) openPay(p.dataset.pay);
    if (s) openSlip(s.dataset.slip);
    if (d) downloadPdfById(d.dataset.pdf);
  });

  /* realtime: payments / approvals changed in another tab → re-render */
  TPB_STORE.onChange(() => render());
});
