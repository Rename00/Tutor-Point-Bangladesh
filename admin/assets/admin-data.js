/* ============================================================
   TUTORPOINT BANGLADESH · admin-data.js v1.0
   ISOLATED DEMONSTRATION DATA LAYER for the Admin Panel.
   - Persisted separately from the user demo store (tpb_admin_v1).
   - NOTHING here is a real record: users, payments, tickets,
     verifications and reviews are generated for the UI demo.
   - Tuition posts + applications are read LIVE from TPB_STORE
     (see admin pages) so moderation really controls the board.
   - Future REST API: replace this object's accessors with
     fetch() calls — pages only talk to TPB_ADMIN.
   ============================================================ */

const TPB_ADMIN = {
  KEY: 'tpb_admin_v1',

  /* ---------------- persistence ---------------- */
  _state: null,
  state() {
    if (this._state) return this._state;
    try { this._state = JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) { this._state = null; }
    if (!this._state) { this._state = this.seed(); this.save(); }
    return this._state;
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.state())); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('tpb:admin')); } catch (e) {}
  },
  reset() { try { localStorage.removeItem(this.KEY); } catch (e) {} this._state = null; this.save(); },

  /* ---------------- demonstration seed ---------------- */
  seed() {
    const D = (m, d) => new Date(2026, m - 1, d).toISOString();
    const users = [
      ['Nusrat Jahan', 'guardian', 'nusrat.j@gmail.com', '+8801711223344', 'Dhaka', true,  'ACTIVE',    D(1, 9),  D(11, 28), 0],
      ['Rahim Uddin', 'teacher', 'rahim.uddin@gmail.com', '+8801811223344', 'Dhaka', true, 'ACTIVE',    D(1, 14), D(11, 30), 0],
      ['Salma Khatun', 'guardian', 'salma.k@gmail.com', '+8801911223344', 'Chattogram', true, 'ACTIVE', D(2, 3),  D(11, 27), 0],
      ['Tanjina Rahman', 'teacher', 'tanjina.r@gmail.com', '+8801611223344', 'Dhaka', true, 'ACTIVE', D(2, 11), D(11, 29), 0],
      ['Mahin Chowdhury', 'student', 'mahin.c@gmail.com', '+8801511223344', 'Sylhet', false, 'ACTIVE', D(2, 20), D(11, 25), 0],
      ['Farhana Akter', 'guardian', 'farhana.a@gmail.com', '+8801713223344', 'Khulna', false, 'ACTIVE', D(3, 5), D(11, 24), 1],
      ['Sajid Hasan', 'teacher', 'sajid.h@gmail.com', '+8801823223344', 'Rajshahi', false, 'ACTIVE', D(3, 18), D(11, 21), 0],
      ['Rumana Parvin', 'guardian', 'rumana.p@gmail.com', '+8801933223344', 'Dhaka', true, 'ACTIVE', D(4, 2), D(11, 20), 0],
      ['Imran Kabir', 'teacher', 'imran.k@gmail.com', '+8801633223344', 'Dhaka', false, 'SUSPENDED', D(4, 15), D(10, 8), 2],
      ['Nabila Sultana', 'student', 'nabila.s@gmail.com', '+8801533223344', 'Barishal', false, 'ACTIVE', D(5, 1), D(11, 18), 0],
      ['Kamrul Islam', 'guardian', 'kamrul.i@gmail.com', '+8801744223344', 'Cumilla', true, 'ACTIVE', D(5, 22), D(11, 16), 0],
      ['Shirin Akter', 'teacher', 'shirin.a@gmail.com', '+8801844223344', 'Bogura', true, 'ACTIVE', D(6, 4), D(11, 15), 0],
      ['Jubayer Ahmed', 'student', 'jubayer.a@gmail.com', '+8801544223344', 'Dhaka', false, 'ACTIVE', D(6, 26), D(11, 14), 0],
      ['Mitu Rahman', 'guardian', 'mitu.r@gmail.com', '+8801755223344', 'Narayanganj', false, 'ACTIVE', D(7, 8), D(11, 12), 1],
      ['Arif Mahmud', 'teacher', 'arif.m@gmail.com', '+8801855223344', 'Mymensingh', false, 'ACTIVE', D(7, 19), D(11, 11), 0],
      ['Tasnim Khan', 'guardian', 'tasnim.k@gmail.com', '+8801955223344', 'Dhaka', true, 'ACTIVE', D(8, 3), D(11, 10), 0],
      ['Rakib Hossain', 'teacher', 'rakib.h@gmail.com', '+8801666223344', 'Dhaka', false, 'ACTIVE', D(8, 21), D(11, 9), 0],
      ['Sumaiya Islam', 'student', 'sumaiya.i@gmail.com', '+8801566223344', 'Gazipur', false, 'ACTIVE', D(9, 2), D(11, 8), 0],
      ['Golam Mostofa', 'guardian', 'golam.m@gmail.com', '+8801766223344', 'Faridpur', true, 'ACTIVE', D(9, 17), D(11, 7), 0],
      ['Pinky Das', 'teacher', 'pinky.d@gmail.com', '+8801866223344', 'Khulna', false, 'ACTIVE', D(10, 6), D(11, 6), 0],
      ['Shafin Ahmed', 'student', 'shafin.a@gmail.com', '+8801577223344', 'Dhaka', false, 'ACTIVE', D(10, 22), D(11, 5), 0],
      ['Rehana Sultana', 'guardian', 'rehana.s@gmail.com', '+8801777223344', 'Rangpur', false, 'ACTIVE', D(11, 3), D(11, 4), 0],
      ['Naeem Talukder', 'teacher', 'naeem.t@gmail.com', '+8801877223344', 'Chattogram', true, 'ACTIVE', D(11, 12), D(11, 3), 0],
      ['Ayman Sadiq', 'student', 'ayman.s@gmail.com', '+8801588223344', 'Jashore', false, 'ACTIVE', D(11, 20), D(11, 2), 0],
    ].map((u, i) => ({
      id: 'u' + (101 + i), name: u[0], role: u[1], email: u[2], phone: u[3], city: u[4],
      verified: u[5], status: u[6], joined: u[7], lastActive: u[8], reports: u[9],
      activity: ['Posted a tuition', 'Signed in', 'Updated profile', 'Sent a message', 'Completed a payment'][i % 5] + ' · ' + u[0].split(' ')[0],
    }));

    const admins = [
      { id: 'a1', name: 'TutorPoint Root Admin', role: 'admin', email: 'admin@tutorpointbd.com', phone: '—', city: '—', verified: true, status: 'ACTIVE', joined: D(1, 1), lastActive: D(12, 4), reports: 0, activity: 'Super-admin (seeded by the backend, pending)' },
      { id: 'a2', name: 'Moderator · Rahat', role: 'admin', email: 'rahat.mod@tutorpointbd.com', phone: '—', city: '—', verified: true, status: 'ACTIVE', joined: D(3, 12), lastActive: D(12, 3), reports: 0, activity: 'Tuitions + verifications queue' },
      { id: 'a3', name: 'Support Lead · Mimi', role: 'admin', email: 'mimi.support@tutorpointbd.com', phone: '—', city: '—', verified: true, status: 'ACTIVE', joined: D(6, 9), lastActive: D(12, 2), reports: 0, activity: 'Support Center coordination' },
    ];

    const verifications = [
      { id: 'v1', user: 'Sajid Hasan', role: 'teacher', type: 'NID', status: 'PENDING', submitted: D(11, 24), notes: '', history: [{ at: D(11, 24), ev: 'Submitted NID front + back' }] },
      { id: 'v2', user: 'Arif Mahmud', role: 'teacher', type: 'NID', status: 'PENDING', submitted: D(11, 26), notes: '', history: [{ at: D(11, 26), ev: 'Submitted NID front + back' }] },
      { id: 'v3', user: 'Rakib Hossain', role: 'teacher', type: 'BIRTH', status: 'PENDING', submitted: D(11, 28), notes: '', history: [{ at: D(11, 28), ev: 'Submitted birth certificate' }] },
      { id: 'v4', user: 'Farhana Akter', role: 'guardian', type: 'NID', status: 'PENDING', submitted: D(11, 27), notes: '', history: [{ at: D(11, 27), ev: 'Submitted NID front + back' }] },
      { id: 'v5', user: 'Mitu Rahman', role: 'guardian', type: 'NID', status: 'PENDING', submitted: D(11, 29), notes: '', history: [{ at: D(11, 29), ev: 'Submitted NID front + back' }] },
      { id: 'v6', user: 'Shafin Ahmed', role: 'student', type: 'STUDENT_ID', status: 'PENDING', submitted: D(11, 30), notes: '', history: [{ at: D(11, 30), ev: 'Submitted student ID card' }] },
      { id: 'v7', user: 'Pinky Das', role: 'teacher', type: 'NID', status: 'REUPLOAD', submitted: D(11, 18), notes: 'Back side is blurred — please re-upload.', history: [{ at: D(11, 18), ev: 'Submitted' }, { at: D(11, 21), ev: 'Re-upload requested' }] },
      { id: 'v8', user: 'Naeem Talukder', role: 'teacher', type: 'NID', status: 'APPROVED', submitted: D(11, 10), notes: 'Documents match the profile name.', history: [{ at: D(11, 10), ev: 'Submitted' }, { at: D(11, 12), ev: 'Approved' }] },
    ];

    const methods = ['bKash', 'Nagad', 'Rocket', 'SSLCommerz', 'Cash'];
    const purposes = ['Tuition fee (1st month)', 'Tuition fee (monthly)', 'Platform commission', 'Tutor payout', 'Demo subscription'];
    const statuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'PENDING', 'FAILED', 'REFUND_REQ', 'SUCCESS', 'REFUNDED'];
    const names = users.map(u => u.name);
    const payments = Array.from({ length: 22 }, (_, i) => {
      const st = statuses[i % statuses.length];
      const m = methods[i % methods.length];
      const day = 28 - i;
      return {
        id: 'tx' + (501 + i), invoice: 'INV-2026-' + (1200 + i), user: names[i % names.length],
        role: i % 3 === 0 ? 'guardian' : 'teacher', method: m,
        amount: [4200, 5500, 6800, 3500, 9000, 5000][i % 6], fee: Math.round([4200, 5500, 6800, 3500, 9000, 5000][i % 6] * 0.05),
        status: st, purpose: purposes[i % purposes.length], date: D(11 - (i % 3), Math.max(1, day)),
        ref: 'APP-' + (8800 + i), contact: '+88017XXXXXX' + (10 + i),
      };
    });

    const tickets = [
      { id: 'TP-1041', subject: 'Tuition post not visible on the board', category: 'TUITION', priority: 'HIGH', status: 'NEW', user: 'Kamrul Islam', urole: 'guardian', agent: 'Unassigned', created: D(12, 2), updated: D(12, 2), rating: null,
        thread: [{ side: 'user', text: 'I posted a Class 8 tuition this morning but teachers say they cannot see it.', at: D(12, 2) }], notes: [] },
      { id: 'TP-1042', subject: 'Verification badge not showing', category: 'VERIFICATION', priority: 'MEDIUM', status: 'IN_PROGRESS', user: 'Shirin Akter', urole: 'teacher', agent: 'Support Lead · Mimi', created: D(11, 30), updated: D(12, 1), rating: null,
        thread: [{ side: 'user', text: 'My NID was approved but the profile still shows unverified.', at: D(11, 30) }, { side: 'agent', text: 'We are re-syncing the badge — 24h at most.', at: D(12, 1) }], notes: ['Check whether the approval reached the profile sync job.'] },
      { id: 'TP-1043', subject: 'bKash payment marked pending after deduction', category: 'PAYMENT', priority: 'URGENT', status: 'OPEN', user: 'Tasnim Khan', urole: 'guardian', agent: 'Unassigned', created: D(12, 1), updated: D(12, 1), rating: null,
        thread: [{ side: 'user', text: 'bKash deducted ৳5,500 but the invoice still says PENDING.', at: D(12, 1) }], notes: [] },
      { id: 'TP-1044', subject: 'Cannot upload NID back side photo', category: 'TECHNICAL', priority: 'MEDIUM', status: 'RESOLVED', user: 'Arif Mahmud', urole: 'teacher', agent: 'Support Lead · Mimi', created: D(11, 27), updated: D(11, 28), rating: 5,
        thread: [{ side: 'user', text: 'Upload fails with the 4MB photo.', at: D(11, 27) }, { side: 'agent', text: 'Compress under 2MB — fixed in the latest build.', at: D(11, 28) }], notes: [] },
      { id: 'TP-1045', subject: 'Teacher keeps messaging after rejection', category: 'MEDIA', priority: 'HIGH', status: 'OPEN', user: 'Rumana Parvin', urole: 'guardian', agent: 'Support Lead · Mimi', created: D(11, 29), updated: D(11, 30), rating: null,
        thread: [{ side: 'user', text: 'I rejected an application but the thread still lets him write.', at: D(11, 29) }, { side: 'agent', text: 'Flagged for review — thread lock on rejection is queued.', at: D(11, 30) }], notes: ['Coordinate with the tuition-media workflow owners.'] },
      { id: 'TP-1046', subject: 'How to change the guardian display name on a post', category: 'GENERAL', priority: 'LOW', status: 'CLOSED', user: 'Nusrat Jahan', urole: 'guardian', agent: 'Support Lead · Mimi', created: D(11, 25), updated: D(11, 26), rating: 4,
        thread: [{ side: 'user', text: 'The post form asks for a name — is it the account name?', at: D(11, 25) }, { side: 'agent', text: 'You can type any display name — it appears on the board.', at: D(11, 26) }], notes: [] },
    ];

    const reviews = [
      { id: 'r1', by: 'Nusrat Jahan', byRole: 'guardian', to: 'Rahim Uddin', toRole: 'teacher', stars: 5, text: 'Very patient with Class 9 physics — grades improved within a month.', date: D(11, 20), flagged: false },
      { id: 'r2', by: 'Salma Khatun', byRole: 'guardian', to: 'Tanjina Rahman', toRole: 'teacher', stars: 4, text: 'Good English teaching, sometimes late for the evening slot.', date: D(11, 22), flagged: false },
      { id: 'r3', by: 'Kamrul Islam', byRole: 'guardian', to: 'Imran Kabir', toRole: 'teacher', stars: 1, text: 'Asked for payment outside the platform — suspicious.', date: D(11, 24), flagged: true },
      { id: 'r4', by: 'Tanjina Rahman', byRole: 'teacher', to: 'Tasnim Khan', toRole: 'guardian', stars: 5, text: 'Polite and well-organized guardian, clear requirements.', date: D(11, 26), flagged: false },
      { id: 'r5', by: 'Sumaiya Islam', byRole: 'student', to: 'Pinky Das', toRole: 'teacher', stars: 4, text: 'Explains math slowly and clearly.', date: D(11, 28), flagged: false },
    ];

    const logs = [
      { id: 'l1', at: D(12, 3), actor: 'Moderator · Rahat', action: 'APPROVE POST', target: 'Class 9 · Physics', meta: 'board visibility granted' },
      { id: 'l2', at: D(12, 2), actor: 'Moderator · Rahat', action: 'APPROVE VERIFICATION', target: 'Naeem Talukder', meta: 'NID' },
      { id: 'l3', at: D(12, 1), actor: 'Support Lead · Mimi', action: 'RESOLVE TICKET', target: 'TP-1044', meta: 'upload size fix' },
      { id: 'l4', at: D(11, 30), actor: 'TutorPoint Root Admin', action: 'BROADCAST', target: 'ALL USERS', meta: 'December fee schedule' },
      { id: 'l5', at: D(11, 29), actor: 'Moderator · Rahat', action: 'SUSPEND USER', target: 'Imran Kabir', meta: 'off-platform payment reports ×2' },
    ];

    const broadcasts = [
      { id: 'b1', at: D(11, 30), audience: 'ALL', title: 'December fee schedule', body: 'Monthly tuition fees for December are collected between the 5th and the 10th.', delivered: 26 },
    ];

    /* demonstration analytics series (12 months of 2026) */
    const growth = {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      guardians: [18, 24, 31, 38, 44, 52, 58, 63, 70, 76, 84, 91],
      teachers: [12, 15, 21, 26, 30, 35, 41, 47, 52, 58, 64, 72],
      students: [6, 8, 11, 14, 18, 21, 25, 29, 33, 38, 43, 49],
    };
    const posting = [14, 19, 24, 22, 27, 31, 29, 34, 38, 41, 45, 43];
    const applications = { pending: 9, approved: 26, rejected: 11 };
    const activity = [41, 55, 63, 60, 72, 81, 78, 92, 101, 110, 122, 118];

    return { users, admins: admins, verifications, payments, tickets, reviews, logs, broadcasts, growth, posting, applications, activity, prefs: { autoApprove: false, alertPosts: true, alertVerify: true, alertTickets: true, twofa: false } };
  },

  /* ---------------- mutators (demo) ---------------- */
  log(action, target, meta = '') {
    const s = this.state();
    s.logs.unshift({ id: 'l' + Date.now(), at: new Date().toISOString(), actor: sessionStorage.getItem('tpb_admin_name') || 'ADMIN (demo)', action, target, meta });
    if (s.logs.length > 200) s.logs.length = 200;
  },
  setUserStatus(id, status) {
    const s = this.state();
    const u = s.users.find(x => x.id === id); if (!u) return;
    u.status = status;
    this.log(status === 'SUSPENDED' ? 'SUSPEND USER' : 'REACTIVATE USER', u.name, 'demo');
    this.save();
  },
  decideVerification(id, status, note) {
    const s = this.state();
    const v = s.verifications.find(x => x.id === id); if (!v) return;
    v.status = status; v.notes = note || v.notes;
    v.history.push({ at: new Date().toISOString(), ev: status + (note ? ' — ' + note : '') });
    this.log('VERIFICATION ' + status, v.user, v.type);
    this.save();
  },
  setPaymentStatus(id, status) {
    const s = this.state();
    const p = s.payments.find(x => x.id === id); if (!p) return;
    p.status = status;
    this.log('PAYMENT ' + status, p.invoice, p.method + ' · ৳' + p.amount);
    this.save();
  },
  setTicketStatus(id, status) {
    const s = this.state();
    const t = s.tickets.find(x => x.id === id); if (!t) return;
    t.status = status; t.updated = new Date().toISOString();
    this.log('TICKET ' + status, t.id, t.subject);
    this.save();
  },
  assignTicket(id, agent) {
    const s = this.state();
    const t = s.tickets.find(x => x.id === id); if (!t) return;
    t.agent = agent; t.updated = new Date().toISOString();
    this.log('ASSIGN TICKET', t.id, agent);
    this.save();
  },
  ticketMsg(id, msg, internal) {
    const s = this.state();
    const t = s.tickets.find(x => x.id === id); if (!t || !msg) return;
    t.thread.push({ side: internal ? 'internal' : 'agent', text: msg, at: new Date().toISOString() });
    t.updated = new Date().toISOString();
    if (t.status === 'NEW') t.status = 'OPEN';
    this.save();
  },
  flagReview(id, flagged) {
    const s = this.state();
    const r = s.reviews.find(x => x.id === id); if (!r) return;
    r.flagged = flagged;
    this.log(flagged ? 'FLAG REVIEW' : 'UNFLAG REVIEW', r.to, '★' + r.stars);
    this.save();
  },
  broadcast(audience, title, body, delivered) {
    const s = this.state();
    s.broadcasts.unshift({ id: 'b' + Date.now(), at: new Date().toISOString(), audience, title, body, delivered });
    this.log('BROADCAST', audience, title + ' · ' + delivered + ' recipients');
    this.save();
  },
  setPref(k, v) { const s = this.state(); s.prefs[k] = v; this.save(); },

  /* ---------------- badge counters ---------------- */
  counts() {
    const s = this.state();
    const pendPosts = (typeof TPB_STORE !== 'undefined' ? TPB_STORE.posts().filter(p => p.moderation === 'PENDING') : []).length;
    const pendApps = (typeof TPB_STORE !== 'undefined' ? TPB_STORE.apps().filter(a => a.status === 'PENDING') : []).length;
    const liveOpen = this.liveTickets().filter(t => t.status === 'NEW' || t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;
    return {
      pendingPosts: pendPosts,
      pendingApps: pendApps,
      pendingVerify: s.verifications.filter(v => v.status === 'PENDING').length,
      openTickets: s.tickets.filter(t => t.status === 'NEW' || t.status === 'OPEN' || t.status === 'IN_PROGRESS').length + liveOpen,
      refundReq: s.payments.filter(p => p.status === 'REFUND_REQ').length,
    };
  },

  /* ---------------- LIVE user tickets (support.html → dev team) ----------------
     Every ticket a user files on the site's Support page lands here the same
     way tuition posts do: read straight from TPB_STORE (tpb_tickets), mapped
     into the admin ticket shape. Replies/status changes route back through
     TPB_STORE so the user sees the answer on their Support page instantly. */
  liveTickets() {
    try {
      if (typeof TPB_STORE === 'undefined' || !TPB_STORE.tickets) return [];
      const CAT = { BUG: 'BUG', FEATURE: 'FEATURE', ACCOUNT: 'ACCOUNT', PAYMENT: 'PAYMENTS', CLASS: 'CLASSROOM', OTHER: 'GENERAL' };
      const catOf = (s) => {
        const m = /^\[(BUG|FEATURE|ACCOUNT|PAYMENT|CLASS|OTHER)\]/.exec(String(s || ''));
        return m ? CAT[m[1]] : 'GENERAL';
      };
      const iso = (ts) => new Date(ts || Date.now()).toISOString();
      return TPB_STORE.tickets().map(t => {
        const status = t.status === 'ANSWERED' ? 'OPEN' : (t.status === 'CLOSED' ? 'CLOSED' : 'NEW');
        const thread = [{ side: 'user', text: t.msg || '', at: iso(t.at) }];
        if (t.reply) thread.push({ side: 'agent', text: t.reply, at: iso(t.repliedAt) });
        return {
          id: 'TP-U' + String(t.id || '').replace(/\D/g, '').slice(-6),
          srcId: t.id,
          live: true,
          subject: String(t.subject || '').replace(/^\[(BUG|FEATURE|ACCOUNT|PAYMENT|CLASS|OTHER)\]\s*/, ''),
          category: catOf(t.subject),
          priority: /^\[BUG\]/.test(String(t.subject || '')) ? 'HIGH' : 'MEDIUM',
          status,
          user: t.user || '—',
          urole: String(t.role || 'user').toLowerCase(),
          agent: t.agent || 'Dev Team',
          created: iso(t.at),
          updated: iso(t.repliedAt || t.at),
          rating: null,
          thread,
          notes: t.notes || [],
        };
      });
    } catch (e) { return []; }
  },

  /* write-back helpers for LIVE tickets — the record of truth is TPB_STORE */
  liveReply(srcId, msg) {
    if (typeof TPB_STORE === 'undefined' || !msg) return;
    TPB_STORE.replyTicket(srcId, msg);
    this.log('TICKET REPLY (live)', srcId, msg.slice(0, 60));
  },
  liveNote(srcId, note) {
    if (typeof TPB_STORE === 'undefined' || !note) return;
    const all = TPB_STORE.tickets().map(t => t.id === srcId
      ? { ...t, notes: [...(t.notes || []), note] } : t);
    TPB_STORE.write(TPB_STORE.TICKETS, all);
    this.log('TICKET NOTE (live)', srcId, note.slice(0, 60));
  },
  liveStatus(srcId, adminStatus) {
    if (typeof TPB_STORE === 'undefined') return;
    const userStatus = { NEW: 'OPEN', OPEN: 'OPEN', IN_PROGRESS: 'OPEN', RESOLVED: 'ANSWERED', CLOSED: 'CLOSED' }[adminStatus] || 'OPEN';
    TPB_STORE.setTicketStatus(srcId, userStatus);
    this.log('TICKET ' + adminStatus + ' (live)', srcId, userStatus);
  },
  liveAgent(srcId, agent) {
    if (typeof TPB_STORE === 'undefined') return;
    TPB_STORE.write(TPB_STORE.TICKETS, TPB_STORE.tickets().map(t => t.id === srcId ? { ...t, agent } : t));
    this.log('ASSIGN TICKET (live)', srcId, agent);
  },
};
