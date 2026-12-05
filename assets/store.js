/* ============================================================
   TUTORPOINT BANGLADESH · shared realtime store (localStorage)
   posts · applications · chat threads (approval-gated) · messages
   No demo data: every list starts empty and fills with real
   actions. All changes broadcast to every open tab instantly
   (BroadcastChannel + storage events + rev polling fallback).
   ============================================================ */

const TPB_STORE = {
  POSTS: 'tpb_posts',     /* tuition posts created by guardians  */
  APPS: 'tpb_apps',       /* tutor applications: PENDING/APPROVED/REJECTED */
  THREADS: 'tpb_threads', /* chat threads: pending = locked, open = chat unlocked */
  MSGS: 'tpb_msgs',       /* { threadId: [{side: 'guardian'|'tutor'|'system', text, time}] } */
  REV: 'tpb_rev',         /* realtime change revision counter */
  NOTIFS: 'tpb_notifs',   /* { id, user, kind ok|info|warn, tk, p, href, at, read } */
  SAVED: 'tpb_saved',     /* { user, postId, at } — teacher's bookmarked posts */

  read(k, fb) {
    try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? fb : v; }
    catch (e) { return fb; }
  },

  /* raw write without publishing (used for the rev counter itself) */
  _set(k, raw) { try { localStorage.setItem(k, raw); } catch (e) {} },

  /* write + publish only when the value actually changed (prevents echo loops) */
  write(k, v) {
    const raw = JSON.stringify(v);
    let old = null;
    try { old = localStorage.getItem(k); } catch (e) {}
    this._set(k, raw);
    if (old !== raw) this.publish([k]);
  },

  /* ---------------- realtime sync (every open tab) ---------------- */
  _lastRev: 0,

  rev() { return this.read(this.REV, 0); },

  publish(keys) {
    const r = this.rev() + 1;
    this._set(this.REV, JSON.stringify(r));
    this._lastRev = r;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        (this._chan = this._chan || new BroadcastChannel('tpb_sync')).postMessage({ rev: r, keys });
      } catch (e) {}
    }
    try { window.dispatchEvent(new CustomEvent('tpb:change', { detail: { rev: r, keys } })); } catch (e) {}
  },

  /* subscribe to store changes: local writes, other tabs (BroadcastChannel +
     storage event) and the 1.5s rev poll as a final fallback. */
  onChange(cb) {
    const fire = (rev, keys, foreign) => {
      if (foreign && rev) {
        if (rev <= this._lastRev) return;   /* already handled via channel/poll */
        this._lastRev = rev;
      }
      cb({ keys: keys || [], foreign: !!foreign });
    };
    const onLocal = (e) => fire(e.detail && e.detail.rev, e.detail && e.detail.keys, false);
    const onBC = (e) => fire(e.data && e.data.rev, e.data && e.data.keys, true);
    const onStorage = (e) => {
      if (!e.key || !e.key.startsWith('tpb_')) return;
      fire(e.key === this.REV ? this.rev() : null, [e.key], true);
    };
    if (typeof BroadcastChannel !== 'undefined' && this._chan) {
      this._chan.addEventListener('message', onBC);
    }
    window.addEventListener('tpb:change', onLocal);
    window.addEventListener('storage', onStorage);
    if (!this._poll) {
      this._poll = setInterval(() => {
        const r = this.rev();
        if (r > this._lastRev) fire(r, ['*'], true);
      }, 1500);
    }
    return () => {
      if (this._chan) this._chan.removeEventListener('message', onBC);
      window.removeEventListener('tpb:change', onLocal);
      window.removeEventListener('storage', onStorage);
    };
  },

  /* identity: a stored participant is "me" on exact or first-name match
     (NASIR ↔ Nasir Uddin), so threads work with any sign-in name */
  isMe(name) {
    if (typeof TPB_AUTH === 'undefined') return false;
    const me = TPB_AUTH.name().toUpperCase();
    const n = String(name || '').toUpperCase();
    return n === me || n.split(' ')[0] === me;
  },

  /* ---------- posts (guardian side) ---------- */
  posts() { return this.read(this.POSTS, []); },
  addPost(p) { p = { status: 'open', ...p }; const a = this.posts(); a.unshift(p); this.write(this.POSTS, a); return p; },
  updatePost(id, patch) {
    const a = this.posts();
    const i = a.findIndex(x => x.id === id);
    if (i < 0) return null;
    a[i] = { ...a[i], ...patch, id };
    this.write(this.POSTS, a);
    return a[i];
  },
  removePost(id) { this.write(this.POSTS, this.posts().filter(x => x.id !== id)); },

  /* ---------- CONTACT PRIVACY (v3 form) ----------
     Exact address + phone are stored on the post but NEVER rendered
     publicly. Backend note: with a real API these fields must live
     behind an authorized endpoint — the public listing response must
     omit phonePrivate / location.house / location.road / location.block
     / location.full entirely, and reveal them only for the approving
     guardian, the APPROVED tutor of that post, or an admin. */
  approvedAppsForPost(postId) { return this.apps().filter(x => x.postId === postId && x.status === 'APPROVED'); },
  canViewContact(post) {
    if (!post) return false;
    if (this.isMe(post.guardian)) return true;                 /* the guardian themself */
    return this.apps().some(x => x.postId === post.id && x.status === 'APPROVED' && this.isMe(x.tutor));
  },
  contactFor(post) {
    if (!this.canViewContact(post)) return null;
    const loc = post.location || {};
    const addr = [loc.house, loc.road, loc.block, loc.area, loc.city, loc.district].filter(Boolean).join(', ');
    return { phone: post.phonePrivate || '', address: addr || loc.full || '' };
  },

  /* ---------- applications (tutor applies → guardian approves) ---------- */
  apps() { return this.read(this.APPS, []); },
  addApp(a) {
    const arr = this.apps(); arr.unshift(a); this.write(this.APPS, arr);
    if (a.guardian) this.addNotif(a.guardian, 'info', 'nt.applied', { a: a.tutor, b: a.postTitle }, 'approvals.html');
    return a;
  },
  setAppStatus(id, status) {
    this.write(this.APPS, this.apps().map(x => x.id === id ? { ...x, status } : x));
    if (status === 'APPROVED' || status === 'REJECTED') {
      const a = this.apps().find(x => x.id === id);
      if (a) [a.tutor, a.guardian, a.student].filter(Boolean)
        .filter(n => !this.isMe(n))
        .forEach(n => this.addNotif(n, status === 'APPROVED' ? 'ok' : 'warn',
          status === 'APPROVED' ? 'nt.approved' : 'nt.rejected', { a: a.postTitle }, 'chat.html'));
    }
  },
  appFor(postId) { return this.apps().find(x => x.postId === postId && this.isMe(x.tutor)); },
  appsForPost(postId) { return this.apps().filter(x => x.postId === postId); },
  myApps() { return this.apps().filter(x => this.isMe(x.tutor)); },

  /* guardian approves an application → chat thread unlocks with the tutor */
  approveApp(id) {
    const app = this.apps().find(x => x.id === id);
    if (!app) return null;
    this.setAppStatus(id, 'APPROVED');
    let th = this.threads().find(t => t.tutor === app.tutor && t.post === app.postTitle);
    if (!th) {
      th = this.addThread({
        id: 'th' + Date.now(),
        tutor: app.tutor,
        guardian: app.guardian || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : 'GUARDIAN'),
        post: app.postTitle,
        status: 'open',
        created: Date.now(),
        read: {},
      });
    } else {
      this.setThreadStatus(th.id, 'open');
    }
    /* the approving guardian owns the conversation — needed when they approve
       an application that arrived for another guardian's post */
    if (typeof TPB_AUTH !== 'undefined' && TPB_AUTH.isGuardian() && !this.isMe(th.guardian)) {
      const g = TPB_AUTH.name();
      this.write(this.THREADS, this.threads().map(t => t.id === th.id ? { ...t, guardian: g } : t));
      th.guardian = g;
    }
    this.pushMsg(th.id, {
      side: 'system',
      text: 'Application approved — chat unlocked. Say salam and schedule the free demo class.',
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    });
    return { app, thread: th };
  },

  /* ---------- threads ---------- */
  threads() { return this.read(this.THREADS, []); },
  addThread(t) { const a = this.threads(); a.unshift(t); this.write(this.THREADS, a); return t; },
  thread(id) { return this.threads().find(t => t.id === id); },
  directThread(tutor, guardian) {
    return this.threads().find(t => t.post === null && t.tutor === tutor && t.guardian === guardian);
  },
  setThreadStatus(id, status) {
    this.write(this.THREADS, this.threads().map(t => t.id === id ? { ...t, status } : t));
  },
  markRead(id, role) {
    this.write(this.THREADS, this.threads().map(t =>
      t.id === id ? { ...t, read: { ...(t.read || {}), [role]: this.msgs(id).length } } : t));
  },
  /* threads where I participate on either side (by name) */
  myThreads() {
    return this.threads().filter(t => this.isMe(t.tutor) || this.isMe(t.guardian));
  },

  /* ---------- messages ---------- */
  msgs(id) { return this.read(this.MSGS, {})[id] || []; },
  pushMsg(id, m) {
    const all = this.read(this.MSGS, {});
    (all[id] = all[id] || []).push(m);
    this.write(this.MSGS, all);
    if (m.side === 'tutor' || m.side === 'guardian') {
      const th = this.threads().find(t => t.id === id);
      if (th) {
        const other = m.side === 'tutor' ? th.guardian : th.tutor;
        if (other) this.addNotif(other, 'info', 'nt.message', { a: m.side === 'tutor' ? th.tutor : th.guardian }, 'chat.html');
      }
    }
  },

  /* ---------- payments: guardian pays tutor → both get the slip ---------- */
  PAYMENTS: 'tpb_payments', /* { id, appId, postId, postTitle, guardian, tutor, months, amount, method, sender, trxId, at, status } */

  payments() { return this.read(this.PAYMENTS, []); },
  addPayment(p) {
    const a = this.payments(); a.unshift(p); this.write(this.PAYMENTS, a);
    [p.guardian, p.tutor].filter(Boolean).forEach(n =>
      this.addNotif(n, 'ok', 'nt.payment', { a: p.amount, b: p.method }, 'payments.html'));
    return p;
  },
  myPayments() { return this.payments().filter(p => this.isMe(p.guardian) || this.isMe(p.tutor)); },
  paidForApp(appId) { return this.payments().find(p => p.appId === appId); },

  /* ---------- notifications (per-user · realtime) ---------- */
  notifs() { return this.read(this.NOTIFS, []); },
  addNotif(user, kind, tk, p = {}, href = '#') {
    if (!user || String(user).toUpperCase() === 'GUARDIAN') return null;
    const n = { id: 'n' + Date.now() + Math.floor(Math.random() * 1e4), user, kind, tk, p, href, at: Date.now(), read: false };
    const arr = this.notifs(); arr.unshift(n);
    this.write(this.NOTIFS, arr.slice(0, 120));
    return n;
  },
  notifsFor(me) {
    const u = String(me || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase();
    return this.notifs().filter(n => String(n.user).toUpperCase() === u);
  },
  unreadNotifs() { return this.notifsFor().filter(n => !n.read).length; },
  markNotifRead(id) { this.write(this.NOTIFS, this.notifs().map(n => n.id === id ? { ...n, read: true } : n)); },
  markAllNotifsRead() {
    const u = String(typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '').toUpperCase();
    this.write(this.NOTIFS, this.notifs().map(n => String(n.user).toUpperCase() === u ? { ...n, read: true } : n));
  },
  clearMyNotifs() {
    const u = String(typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '').toUpperCase();
    this.write(this.NOTIFS, this.notifs().filter(n => String(n.user).toUpperCase() !== u));
  },

  /* ---------- teacher's saved tuition posts ---------- */
  savedBy(me) {
    const u = String(me || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase();
    return this.read(this.SAVED, []).filter(s => String(s.user).toUpperCase() === u);
  },
  isSaved(postId) { return this.savedBy().some(s => String(s.postId) === String(postId)); },
  toggleSaved(postId) {
    const me = typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '';
    const arr = this.read(this.SAVED, []);
    const i = arr.findIndex(s => String(s.user).toUpperCase() === String(me).toUpperCase() && String(s.postId) === String(postId));
    if (i >= 0) arr.splice(i, 1); else arr.unshift({ user: me, postId, at: Date.now() });
    this.write(this.SAVED, arr);
    return i < 0;
  },

  /* ---------- guardian's saved tutors (bookmarked teacher cards) ---------- */
  SAVED_TUTORS: 'tpb_saved_tutors', /* { user, tutor, at } */
  savedTutors(me) {
    const u = String(me || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase();
    return this.read(this.SAVED_TUTORS, []).filter(s => String(s.user).toUpperCase() === u);
  },
  isSavedTutor(tutor) {
    return this.savedTutors().some(s => String(s.tutor).toUpperCase() === String(tutor || '').toUpperCase());
  },
  toggleSavedTutor(tutor) {
    const me = typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '';
    const arr = this.read(this.SAVED_TUTORS, []);
    const i = arr.findIndex(s => String(s.user).toUpperCase() === String(me).toUpperCase() && String(s.tutor).toUpperCase() === String(tutor).toUpperCase());
    if (i >= 0) arr.splice(i, 1); else arr.unshift({ user: me, tutor, at: Date.now() });
    this.write(this.SAVED_TUTORS, arr);
    return i < 0;
  },

  /* ---------- reviews: guardians rate hired teachers (shown on profiles) ---------- */
  REVIEWS: 'tpb_reviews', /* { id, by, for, stars, text, at } */
  reviews() { return this.read(this.REVIEWS, []); },
  addReview(r) {
    const arr = this.reviews();
    arr.unshift({ ...r, id: 'rv' + Date.now(), at: Date.now() });
    this.write(this.REVIEWS, arr);
    this.addNotif(r.for, 'ok', 'nt.review', { a: r.stars, b: r.by }, 'profile.html');
    return arr[0];
  },
  reviewsFor(u) {
    return this.reviews().filter(r => String(r.for).toUpperCase() === String(u || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase());
  },
  reviewsBy(u) {
    return this.reviews().filter(r => String(r.by).toUpperCase() === String(u || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase());
  },
  avgStars(u) {
    const list = this.reviewsFor(u);
    return list.length ? Math.round(list.reduce((s, r) => s + (+r.stars || 0), 0) / list.length * 10) / 10 : 0;
  },
  togglePostStatus(id) {
    this.write(this.POSTS, this.posts().map(p => p.id === id ? { ...p, status: p.status === 'closed' ? 'open' : 'closed' } : p));
  },

  /* hired matches = APPROVED applications on either of my two sides.
     Guardians see the tutors they hired; tutors see the guardians who hired them. */
  hiredMatches() {
    return this.apps().filter(a =>
      a.status === 'APPROVED' && (this.isMe(a.guardian) || this.isMe(a.tutor)));
  },
  /* approved hires still awaiting payment (drives the nav badge) */
  unpaidHires() { return this.hiredMatches().filter(a => !this.paidForApp(a.id)); },

  /* ---------- user profiles: photo · bio · description · documents ---------- */
  PROFILES: 'tpb_profiles', /* { [NAME]: {name, email, phone, photo, bio, desc, docs:{nid|birth|studentId|cv}, role, updated} } */

  profiles() { return this.read(this.PROFILES, {}); },
  profile(name) { return this.profiles()[String(name || '').toUpperCase()] || {}; },
  upsertProfile(name, patch) {
    const all = this.profiles();
    const key = String(name || '').toUpperCase();
    all[key] = { ...(all[key] || {}), name, ...patch, updated: Date.now() };
    this.write(this.PROFILES, all);
    return all[key];
  },
  /* a document: { label, name, kind, data(dataURL), at }
     slots: nidF · nidB · birth · cv · studentIdF · studentIdB
     legacy single-image slots (nid, studentId) still count as their front side */
  saveDoc(name, slot, doc) {
    const was = this.isVerified(name);
    const p = this.profile(name);
    const docs = { ...(p.docs || {}), [slot]: doc };
    const res = this.upsertProfile(name, { docs });
    if (!was && this.isVerified(name)) this.addNotif(name, 'ok', 'nt.nowVerified', {}, 'profile.html');
    return res;
  },
  hasDoc(d, front, legacy) { return !!(d[front] || (legacy && d[legacy])); },
  /* identity verified = NID (front/back) or birth certificate on file */
  isVerified(name) {
    const d = this.profile(name).docs || {};
    return !!(this.hasDoc(d, 'nidF', 'nid') || d.nidB || d.birth);
  },
  /* tutor apply-ready = identity verified AND Student ID (front/back) AND CV on file */
  tutorDocsReady(name) {
    const d = this.profile(name).docs || {};
    return this.isVerified(name) && !!d.cv && this.hasDoc(d, 'studentIdF', 'studentId');
  },
  missingTutorDocs(name) {
    const d = this.profile(name).docs || {};
    const miss = [];
    if (!(this.hasDoc(d, 'nidF', 'nid') || d.nidB || d.birth)) miss.push('identity');
    if (!this.hasDoc(d, 'studentIdF', 'studentId')) miss.push('studentId');
    if (!d.cv) miss.push('cv');
    return miss;
  },

  /* threads where the other side wrote after my last read */
  unread() {
    const role = (typeof TPB_AUTH !== 'undefined') ? TPB_AUTH.role() : 'guardian';
    return this.myThreads().filter(t => t.status === 'open').reduce((n, t) => {
      const m = this.msgs(t.id);
      const rd = (t.read || {})[role] || 0;
      return n + (m.length > rd && m.length && m[m.length - 1].side !== role ? 1 : 0);
    }, 0);
  }
};

/* ============================================================
   v3 · STUDENT ROLE · TUTOR DIRECTORY · ONLINE CLASS
   ============================================================ */
Object.assign(TPB_STORE, {
  /* ---------- tutor directory: public cards of LOGGED-IN teachers ----------
     { user, subjects[], classes[], medium, division, district, upazila, rate,
       online, offline, demoSlots[], about, published, tone } */
  DIRS: 'tpb_dirs',

  dirs() { return this.read(this.DIRS, []); },
  dirFor(user) { return this.dirs().find(d => String(d.user).toUpperCase() === String(user || '').toUpperCase()); },
  upsertDir(user, patch) {
    const all = this.dirs();
    const i = all.findIndex(d => String(d.user).toUpperCase() === String(user || '').toUpperCase());
    const card = { ...(i >= 0 ? all[i] : { user }), user, ...patch, published: true, updated: Date.now() };
    /* identity verification is read live from profiles — never trust the card */
    card.verified = this.isVerified(user);
    if (i >= 0) all[i] = card; else all.unshift(card);
    this.write(this.DIRS, all);
    return card;
  },
  removeDir(user) {
    this.write(this.DIRS, this.dirs().filter(d => String(d.user).toUpperCase() !== String(user || '').toUpperCase()));
  },
  /* the find-tutors board: real published teachers only (no demo data) */
  publishedDirs() { return this.dirs().filter(d => d.published); },

  /* ---------- student applications: student asks a teacher for a class ----------
     { id, student, tutor, subject, classLevel, mode 'online'|'offline',
       days, note, district, upazila, status PENDING/APPROVED/REJECTED, created } */
  SAPPS: 'tpb_sapps',

  sApps() { return this.read(this.SAPPS, []); },
  addSApp(a) { const arr = this.sApps(); arr.unshift(a); this.write(this.SAPPS, arr); return a; },
  setSAppStatus(id, status) {
    this.write(this.SAPPS, this.sApps().map(x => x.id === id ? { ...x, status } : x));
  },
  mySApps() { return this.sApps().filter(x => this.isMe(x.student) || this.isMe(x.tutor)); },
  sAppsForTutor(tutor) { return this.sApps().filter(x => String(x.tutor).toUpperCase() === String(tutor || '').toUpperCase()); },
  sAppForTutorStudent(tutor, student, subject) {
    return this.sApps().find(x => x.tutor === tutor && x.student === student && x.subject === subject && x.status === 'APPROVED');
  },

  /* teacher approves a student's class request → chat unlocks + class appears */
  approveSApp(id) {
    const app = this.sApps().find(x => x.id === id);
    if (!app) return null;
    this.setSAppStatus(id, 'APPROVED');
    let th = this.threads().find(t => t.post === null &&
      String(t.tutor).toUpperCase() === String(app.tutor).toUpperCase() &&
      String(t.guardian || '').toUpperCase() === String(app.student).toUpperCase());
    if (!th) {
      th = this.addThread({
        id: 'th' + Date.now(), tutor: app.tutor, guardian: app.student,
        post: null, status: 'open', created: Date.now(), read: {},
      });
    } else this.setThreadStatus(th.id, 'open');
    this.pushMsg(th.id, {
      side: 'system',
      text: 'Class request approved — chat unlocked. You can start an Online Class from the chat header or the OnlineClass page.',
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    });
    this.addClass({
      id: 'cls' + Date.now(), title: app.subject + ' class · ' + app.classLevel,
      tutor: app.tutor, student: app.student, subject: app.subject,
      mode: app.mode, district: app.district || '', upazila: app.upazila || '',
      scheduledAt: Date.now() + 864e5, durationMin: 60, status: 'scheduled', by: app.tutor,
    });
    return { app, thread: th };
  },

  /* ---------- online classes (OnlineClass room) ----------
     { id, title, tutor, student, guardian?, subject, mode 'online'|'offline',
       district, upazila, scheduledAt, durationMin, status scheduled|live|ended, by } */
  CLASSES: 'tpb_classes',

  classes() { return this.read(this.CLASSES, []); },
  addClass(c) {
    const a = this.classes(); a.unshift(c); this.write(this.CLASSES, a);
    const when = c.scheduledAt ? new Date(c.scheduledAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    [c.tutor, c.student, c.guardian].filter(Boolean)
      .filter(n => !this.isMe(n))
      .forEach(n => this.addNotif(n, 'info', 'nt.class', { a: c.title || 'Class', b: when }, 'onlineclass.html'));
    return c;
  },
  cls(id) { return this.classes().find(c => c.id === id); },
  myClasses() {
    return this.classes().filter(c =>
      this.isMe(c.tutor) || this.isMe(c.student) || this.isMe(c.guardian) ||
      (c.students || []).some(s => this.isMe(s)));
  },
  setClassStatus(id, status) {
    this.write(this.CLASSES, this.classes().map(c => c.id === id ? { ...c, status } : c));
  },
  updateClass(id, patch) {
    this.write(this.CLASSES, this.classes().map(c => c.id === id ? { ...c, ...patch, id } : c));
  },
  /* whiteboard strokes + classroom chat live in MSGS under virtual ids */
  boardKey(id) { return 'cls-board-' + id; },
  board(id) { return this.msgs(this.boardKey(id)); },
  pushStroke(id, stroke) { this.pushMsg(this.boardKey(id), stroke); },
  clearBoard(id) { this.write(this.MSGS, { ...this.read(this.MSGS, {}), [this.boardKey(id)]: [] }); },
  chatKey(id) { return 'cls-chat-' + id; },
  clsChat(id) { return this.msgs(this.chatKey(id)); },

  /* ---------- tuition board: teachers see VERIFIED guardians only ----------
     drafts (status 'draft') and closed posts never appear publicly.
     MODERATION: admin approval gates visibility too — posts without a
     moderation field (legacy seeds) are treated as approved, while new
     posts enter the queue as 'PENDING' until the admin approves them. */
  visiblePosts() {
    return this.posts().filter(p => p.status === 'open'
      && (!p.moderation || p.moderation === 'APPROVED')
      && (this.isVerified(p.guardian) || !!p.verified));
  },

  /* ---------- admin moderation: approve / reject / request info ----------
     writes the moderation state + an approval-history entry on the post
     and notifies the guardian. Admin-side only — the guardian's own
     post management (edit / close) is untouched. */
  moderatePost(id, status, note, by) {
    const arr = this.posts();
    const p = arr.find(x => String(x.id) === String(id));
    if (!p) return null;
    p.moderation = status;
    p.modNote = note || '';
    p.moderationLog = [...(p.moderationLog || []), { status, note: note || '', by: by || 'ADMIN', at: Date.now() }];
    this.write(this.POSTS, arr);
    if (p.guardian) this.addNotif(p.guardian, status === 'APPROVED' ? 'ok' : status === 'REJECTED' ? 'warn' : 'info',
      'nt.moderated', { a: p.title, b: status }, 'post-tuition.html');
    return p;
  },

  /* hired matches: tutor↔guardian applications + tutor↔student approved classes */
  hiredMatches() {
    const base = this.apps().filter(a =>
      a.status === 'APPROVED' && (this.isMe(a.guardian) || this.isMe(a.tutor)));
    const student = this.sApps().filter(s =>
      s.status === 'APPROVED' && (this.isMe(s.student) || this.isMe(s.tutor)))
      .map(s => ({
        id: s.id, appId: s.id, postId: null,
        postTitle: (s.mode === 'online' ? 'Online' : 'Offline') + ' class · ' + s.subject,
        guardian: s.student, tutor: s.tutor, studentApp: true, amount: s.rate || 0,
        created: s.created, exp: s.rate || 0,
      }));
    return base.concat(student);
  },
});

/* ============================================================
   v5 · OPERATIONAL DATA — attendance, lesson logs, progress,
   support tickets, admin verification & moderation, account
   rename. All collections start EMPTY (no demo data anywhere).
   ============================================================ */
Object.assign(TPB_STORE, {
  ATT: 'tpb_att',       /* { id, classId, tutor, student, subject, day 'YYYY-MM-DD', ts, in, out, status PRESENT|LATE|ABSENT, note } */
  LOGS: 'tpb_logs',     /* { id, classId, tutor, student, subject, at, topics, hw, hwDone, notes[] } */
  PROGRESS: 'tpb_progress', /* { id, student, tutor, subject, month 'YYYY-MM', stars, comment, at } */
  TICKETS: 'tpb_tickets',   /* { id, user, role, subject, msg, at, status OPEN|ANSWERED|CLOSED, reply, repliedAt } */
  VERDICTS: 'tpb_verdicts', /* { [NAME]: { verdict 'APPROVED'|'REJECTED', by 'ADMIN', at } } */

  /* ---------- rename an account across every stored record ---------- */
  renameUser(oldName, newName) {
    const o = String(oldName || '').trim();
    const n = String(newName || '').trim();
    if (!o || !n) return false;
    if (o.toUpperCase() === n.toUpperCase()) { this.upsertProfile(o, { name: n, displayName: n }); return true; }
    const eq = (v) => String(v == null ? '' : v).toUpperCase() === o.toUpperCase();
    const swap = (arr, ...fields) => arr.map(x => {
      const c = { ...x };
      fields.forEach(f => { if (eq(c[f])) c[f] = n; });
      return c;
    });
    /* profile map: re-key (merge if the target already exists) */
    const profs = this.profiles();
    const k = o.toUpperCase(), nk = n.toUpperCase();
    if (profs[k]) {
      profs[nk] = { ...profs[k], ...(profs[nk] || {}), name: n, displayName: n, updated: Date.now() };
      delete profs[k];
      this.write(this.PROFILES, profs);
    }
    this.write(this.POSTS, swap(this.posts(), 'guardian'));
    this.write(this.APPS, swap(this.apps(), 'guardian', 'tutor'));
    this.write(this.THREADS, swap(this.threads(), 'guardian', 'tutor'));
    this.write(this.NOTIFS, swap(this.notifs(), 'user'));
    this.write(this.SAVED, swap(this.read(this.SAVED, []), 'user'));
    this.write(this.SAVED_TUTORS, swap(this.read(this.SAVED_TUTORS, []), 'user'));
    this.write(this.PAYMENTS, swap(this.payments(), 'guardian', 'tutor', 'sender'));
    this.write(this.REVIEWS, swap(this.read(this.REVIEWS, []), 'by', 'for'));
    this.write(this.SAPPS, swap(this.sApps(), 'student', 'tutor', 'guardian'));
    this.write(this.CLASSES, swap(this.classes(), 'tutor', 'student', 'guardian', 'by'));
    this.write(this.DIRS, swap(this.dirs(), 'user'));
    this.write(this.ATT, swap(this.attendance(), 'tutor', 'student'));
    this.write(this.LOGS, swap(this.logs(), 'tutor', 'student'));
    this.write(this.PROGRESS, swap(this.progressAll(), 'tutor', 'student'));
    this.write(this.TICKETS, swap(this.tickets(), 'user'));
    const verd = this.read(this.VERDICTS, {});
    if (verd[k]) { verd[nk] = verd[k]; delete verd[k]; this.write(this.VERDICTS, verd); }
    return true;
  },

  /* ---------- attendance (tutor checks in/out · guardian & student see it) ---------- */
  attendance() { return this.read(this.ATT, []); },
  dayKey(ts) {
    const d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  markAttendance(rec) {
    const key = rec.classId + '@' + rec.day;
    const arr = this.attendance().filter(a => a.classId + '@' + a.day !== key);
    arr.unshift({ ...rec, id: 'at' + Date.now() });
    this.write(this.ATT, arr);
    return arr[0];
  },
  setAttendanceStatus(classId, day, status) {
    this.write(this.ATT, this.attendance().map(a =>
      a.classId === classId && a.day === day ? { ...a, status, out: status === 'ABSENT' ? '' : a.out } : a));
  },
  attendanceFor(user) {
    const u = String(user || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase();
    return this.attendance().filter(a =>
      String(a.tutor || '').toUpperCase() === u || String(a.student || '').toUpperCase() === u);
  },
  attendanceRate(user) {
    const list = this.attendanceFor(user);
    if (!list.length) return null;
    const present = list.filter(a => a.status !== 'ABSENT').length;
    return Math.round(100 * present / list.length);
  },

  /* ---------- lesson logs (teacher notes + homework · feeds remarks) ---------- */
  logs() { return this.read(this.LOGS, []); },
  addLog(l) {
    const arr = this.logs();
    arr.unshift({ ...l, id: 'lg' + Date.now() + Math.floor(Math.random() * 1e3) });
    this.write(this.LOGS, arr);
    if (l.student && String(l.student).toUpperCase() !== String(l.tutor || '').toUpperCase())
      this.addNotif(l.student, 'info', 'nt.lessonLog', { a: l.subject || 'Class' }, 'schedule.html');
    return arr[0];
  },
  setHwDone(id, done) {
    this.write(this.LOGS, this.logs().map(l => l.id === id ? { ...l, hwDone: !!done } : l));
  },
  logsFor(user) {
    const u = String(user || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase();
    return this.logs().filter(l =>
      String(l.tutor || '').toUpperCase() === u || String(l.student || '').toUpperCase() === u);
  },

  /* ---------- monthly progress reports (tutor writes · student & guardian read) ---------- */
  progressAll() { return this.read(this.PROGRESS, []); },
  addProgress(p) {
    const arr = this.progressAll().filter(x =>
      !(x.student === p.student && x.tutor === p.tutor && x.subject === p.subject && x.month === p.month));
    arr.unshift({ ...p, id: 'pg' + Date.now(), at: Date.now() });
    this.write(this.PROGRESS, arr);
    this.addNotif(p.student, 'ok', 'nt.progress', { a: p.subject, b: p.month }, 'schedule.html');
    return arr[0];
  },
  progressFor(user) {
    const u = String(user || (typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '')).toUpperCase();
    return this.progressAll().filter(p => String(p.student || '').toUpperCase() === u);
  },

  /* ---------- support tickets (any user files · admin answers) ---------- */
  tickets() { return this.read(this.TICKETS, []); },
  myTickets() {
    const u = String(typeof TPB_AUTH !== 'undefined' ? TPB_AUTH.name() : '').toUpperCase();
    return this.tickets().filter(t => String(t.user || '').toUpperCase() === u);
  },
  addTicket(t) {
    const arr = this.tickets();
    arr.unshift({ ...t, id: 'tk' + Date.now(), at: Date.now(), status: 'OPEN', reply: '' });
    this.write(this.TICKETS, arr);
    this.addNotif('ADMIN', 'info', 'nt.ticket', { a: t.subject }, 'admin/support.html');
    return arr[0];
  },
  replyTicket(id, reply) {
    this.write(this.TICKETS, this.tickets().map(t => t.id === id
      ? { ...t, reply, repliedAt: Date.now(), status: 'ANSWERED' } : t));
    const tk2 = this.tickets().find(x => x.id === id);
    if (tk2) this.addNotif(tk2.user, 'ok', 'nt.ticketReply', { a: tk2.subject }, 'profile.html');
  },
  setTicketStatus(id, status) { this.write(this.TICKETS, this.tickets().map(t => t.id === id ? { ...t, status } : t)); },

  /* ---------- admin verification verdicts (override docs-based auto verify) ---------- */
  verdicts() { return this.read(this.VERDICTS, {}); },
  setVerification(name, verdict) {
    const v = this.verdicts();
    const key = String(name || '').toUpperCase();
    if (verdict) v[key] = { verdict, by: 'ADMIN', at: Date.now() }; else delete v[key];
    this.write(this.VERDICTS, v);
    if (verdict) this.addNotif(name, verdict === 'APPROVED' ? 'ok' : 'warn',
      verdict === 'APPROVED' ? 'nt.adminVerified' : 'nt.adminRejected', {}, 'profile.html');
  },
  verdictFor(name) {
    const v = this.verdicts()[String(name || '').toUpperCase()];
    return v ? v.verdict : null;
  },

  /* ---------- admin post moderation (reject hides from the board) ---------- */
  setAdminPostStatus(id, st) {
    this.updatePost(id, { adminStatus: st });
    const p = this.posts().find(x => x.id === id);
    if (p) this.addNotif(p.guardian, st === 'REJECTED' ? 'warn' : 'ok',
      st === 'REJECTED' ? 'nt.postRemoved' : 'nt.postApproved', { a: p.title }, 'my-tuitions.html');
  },

  /* ---------- withdrawals (teacher pulls a pending application ·
     student pulls a pending class request) ---------- */
  withdrawApp(id) {
    this.write(this.APPS, this.apps().filter(x => x.id !== id));
  },
  withdrawSApp(id) {
    this.write(this.SAPPS, this.sApps().filter(x => x.id !== id));
  },
});

/* v5 overrides: verification = admin verdict first, docs fallback · board hides
   admin-rejected posts · verified guardians list for the admin console */
TPB_STORE.isVerified = function (name) {
  const verdict = this.verdictFor(name);
  if (verdict) return verdict === 'APPROVED';
  const d = this.profile(name).docs || {};
  return !!(this.hasDoc(d, 'nidF', 'nid') || d.nidB || d.birth);
};
TPB_STORE.visiblePosts = function () {
  return this.posts().filter(p => p.status === 'open'
    && (!p.moderation || p.moderation === 'APPROVED')   /* admin moderation gate (see above) */
    && p.adminStatus !== 'REJECTED'
    && (this.isVerified(p.guardian) || !!p.verified));
};
