/* ============================================================
   TUTORPOINT BANGLADESH · auth front-end (UI only)
   Mock session + role — wire the real backend later.
   ============================================================ */

const TPB_AUTH = {
  KEY: 'tpb_auth',
  USER: 'tpb_user',
  ROLE: 'tpb_role',

  isAuthed() {
    try { return sessionStorage.getItem(this.KEY) === '1'; } catch (e) { return false; }
  },
  name() {
    try { return sessionStorage.getItem(this.USER) || this.roleLabel(); } catch (e) { return 'GUARDIAN'; }
  },
  role() {
    try { return sessionStorage.getItem(this.ROLE) || 'guardian'; } catch (e) { return 'guardian'; }
  },
  roleLabel() { return this.role() === 'tutor' ? 'TEACHER' : this.role().toUpperCase(); },
  isGuardian() { return this.role() === 'guardian'; },
  isTutor() { return this.role() === 'tutor'; },
  isStudent() { return this.role() === 'student'; },

  signIn(displayName, role = 'guardian') {
    try {
      sessionStorage.setItem(this.KEY, '1');
      if (displayName) sessionStorage.setItem(this.USER, displayName);
      sessionStorage.setItem(this.ROLE, role);
    } catch (e) { /* private mode — session only lives in-page */ }
  },
  signOut() {
    try {
      sessionStorage.removeItem(this.KEY);
      sessionStorage.removeItem(this.USER);
      sessionStorage.removeItem(this.ROLE);
    } catch (e) {}
    location.href = 'login.html';
  },
  /* display-name change from the profile page: update the session pointer,
     refresh badges/[data-user] everywhere and let the topbar re-render */
  rename(displayName) {
    try { sessionStorage.setItem(this.USER, displayName); } catch (e) {}
    this.decorate();
    try { window.dispatchEvent(new CustomEvent('tpb:rename', { detail: { name: displayName } })); } catch (e) {}
  },

  /* entry flow: logo splash for a few seconds, then reveal (authed) or
     redirect to the login page (new user). Call on the landing page. */
  entryWithSplash(splashMs = 2200) {
    const splash = document.getElementById('splash');
    const go = () => {
      if (this.isAuthed()) {
        if (splash) splash.classList.add('hide');
      } else {
        location.href = 'login.html?next=' + encodeURIComponent('index.html');
      }
    };
    setTimeout(go, splashMs);
  },

  /* protected pages: bounce new users straight to login.
     Returns true when the session is valid so callers can skip setup. */
  requireAuth() {
    if (!this.isAuthed()) {
      location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() || 'index.html');
      return false;
    }
    return true;
  },

  /* personalize [data-user] / [data-role], fill unread badges, wire [data-signout].
     Role gating: [data-guardian-only] shows for guardians, [data-tutor-only] for tutors. */
  decorate() {
    document.querySelectorAll('[data-user]').forEach(el => { el.textContent = this.name(); });
    document.querySelectorAll('[data-role]').forEach(el => { el.textContent = this.roleLabel(); });
    const g = this.isGuardian(), t = this.isTutor(), s = this.isStudent(), ad = this.role() === 'admin';
    document.querySelectorAll('[data-guardian-only]').forEach(el => { el.style.display = g ? '' : 'none'; });
    document.querySelectorAll('[data-tutor-only]').forEach(el => { el.style.display = t ? '' : 'none'; });
    document.querySelectorAll('[data-student-only]').forEach(el => { el.style.display = s ? '' : 'none'; });
    document.querySelectorAll('[data-admin-only]').forEach(el => { el.style.display = ad ? '' : 'none'; });
    document.querySelectorAll('[data-gs-only]').forEach(el => { el.style.display = (g || s) ? '' : 'none'; });
    document.querySelectorAll('[data-ts-only]').forEach(el => { el.style.display = (t || s) ? '' : 'none'; });
    document.querySelectorAll('[data-gt-only]').forEach(el => { el.style.display = (g || t) ? '' : 'none'; });
    const badge = typeof TPB_STORE !== 'undefined' ? TPB_STORE.unread() : 0;
    document.querySelectorAll('[data-msgbadge]').forEach(el => { el.textContent = badge > 0 ? badge : ''; });
    const nbc = (typeof TPB_STORE !== 'undefined' && TPB_STORE.unreadNotifs) ? TPB_STORE.unreadNotifs() : 0;
    /* notifications badge = unread COUNT on the bell (dropdown shows details) */
    document.querySelectorAll('[data-notifbadge]').forEach(el => {
      el.textContent = nbc > 0 ? nbc : '';
      el.classList.toggle('dot', nbc > 0);
    });
    document.querySelectorAll('[data-notifcount]').forEach(el => { el.textContent = nbc; });
    /* approvals inbox: guardians approve teacher applications · teachers approve
       student class requests · students see their own pending requests ·
       admins watch open support tickets + moderated posts */
    let pend = 0;
    if (typeof TPB_STORE !== 'undefined') {
      if (ad) pend = (TPB_STORE.tickets ? TPB_STORE.tickets().filter(x => x.status !== 'CLOSED').length : 0)
        + (TPB_STORE.posts ? TPB_STORE.posts().filter(p => p.adminStatus === 'REJECTED').length : 0);
      else pend = g ? TPB_STORE.apps().filter(a => a.status === 'PENDING').length
        : t ? TPB_STORE.sApps().filter(a => a.status === 'PENDING').length
        : s ? TPB_STORE.sApps().filter(a => a.status === 'PENDING' && this.isMe(a.student)).length : 0;
    }
    document.querySelectorAll('[data-apprbadge]').forEach(el => { el.textContent = pend > 0 ? pend : ''; });
    /* unpaid hires (guardian/student owes · tutor awaits) — payments nav badge */
    const unpaid = (typeof TPB_STORE !== 'undefined' && TPB_STORE.unpaidHires)
      ? TPB_STORE.unpaidHires().length : 0;
    document.querySelectorAll('[data-paybadge]').forEach(el => { el.textContent = unpaid > 0 ? unpaid : ''; });
    /* bookmark icons carry NO count badge — saved items live in the account menu */
    document.querySelectorAll('[data-signout]').forEach(el => {
      el.addEventListener('click', (e) => { e.preventDefault(); this.signOut(); });
    });
  }
};

/* realtime: refresh badges + user chips whenever ANY tab changes the store */
window.addEventListener('tpb:change', () => { try { if (TPB_AUTH.isAuthed()) TPB_AUTH.decorate(); } catch (e) {} });
