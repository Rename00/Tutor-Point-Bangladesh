/* ============================================================
   TUTORPOINT BANGLADESH · admin-core.js v2.0
   Admin Panel shell + shared UI helpers — REBUILT on the public
   guardian/teacher chrome. The admin pages now use the exact same
   components as the rest of the site (floating glass .topbar,
   .topnav chips, .tabbar mobile bar, .panel.stats-strip tstats,
   .alertstrip, .statusbar) — no separate sidebar, no parallel
   design. Admin-specific widgets keep the adm- prefix and reuse
   the shared variables, so the two sections never overlap.
   - Route guard: a sessionStorage demonstration flag — NOT real
     authentication; real auth arrives with the backend.
   - Reuses the public design system: style.css variables, glass
     panels, .lvl badges, toast(), openModal/closeModal,
     TPB_THEME + TPB_I18N (EN/বাংলা). html[data-app="admin"] keeps
     the public bell/bookmark/profile dropdowns out of this shell.
   ============================================================ */

const ADM = {
  /* ---------------- route guard (demonstration only) ---------------- */
  requireAdmin() {
    let ok = false;
    try { ok = sessionStorage.getItem('tpb_admin') === '1'; } catch (e) {}
    if (!ok) { location.replace('login.html'); return false; }
    return true;
  },
  signOut() {
    try {
      TPB_ADMIN.log('LOGOUT', 'admin panel', 'demo session ended');
      sessionStorage.removeItem('tpb_admin');
      sessionStorage.removeItem('tpb_admin_name');
      sessionStorage.removeItem('tpb_admin_at');
    } catch (e) {}
    location.href = 'login.html';
  },

  /* ---------------- page-level navigation (spec §4, v2) ----------
     ONE chip per admin page in the glass topnav — the guardian/
     teacher pattern. Views inside a page (Pending / Approved /
     Rejected / role tabs…) stay in the page's own .tabs row, so
     every option exists exactly once: chip = page, tab = view. */
  CHIPS: [
    ['dashboard.html',    'home',      'ad.mDashboard',    'DASHBOARD',    ''],
    ['users.html',        'users',     'ad.mAllUsers',     'USERS',        ''],
    ['tuitions.html',     'briefcase', 'ad.mAllPosts',     'TUITIONS',     'pendPosts'],
    ['applications.html', 'send',      'ad.mAllApps',      'APPLICATIONS', 'pendApps'],
    ['verification.html', 'badge',     'ad.mVerification', 'VERIFICATION', 'pendingVerify'],
    ['payments.html',     'wallet',    'ad.mPayments',     'PAYMENTS',     'refundReq'],
    ['messages.html',     'chat',      'ad.mMessages',     'MESSAGES',     ''],
    ['notifications.html','bell',      'ad.mNotifications','NOTIFICATIONS',''],
    ['support.html',      'info',      'ad.mSupport',      'SUPPORT',      'openTickets'],
    ['reviews.html',      'star',      'ad.mReviews',      'REVIEWS',      ''],
    ['reports.html',      'chart',     'ad.mReports',      'REPORTS',      ''],
    ['logs.html',         'file',      'ad.mLogs',         'LOGS',         ''],
    ['settings.html',     'lock',      'ad.mSettings',     'SETTINGS',     ''],
  ],
  /* bottom tab bar (mobile) — mirrors the public 6-slot pattern */
  TABS: [
    ['dashboard.html',    'home',      'tab.home',  'HOME',  ''],
    ['users.html',        'users',     'ad.tbUsers','USERS', ''],
    ['tuitions.html',     'briefcase', 'ad.tbPosts','POSTS', ''],
    ['applications.html', 'send',      'ad.tbApps', 'APPS',  ''],
    ['payments.html',     'wallet',    'tab.pay',   'PAY',   ''],
    ['MENU',              'apps',      'nav.menu',  'MENU',  ''],
  ],

  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  money(n) { return '৳' + Number(n || 0).toLocaleString('en-IN'); },
  timeAgo(iso) {
    const d = typeof iso === 'number' ? iso : Date.parse(iso);
    if (isNaN(d)) return '—';
    const s = Math.max(1, Math.round((Date.now() - d) / 1000));
    if (s < 60) return s + 's ago';
    if (s < 3600) return Math.round(s / 60) + 'm ago';
    if (s < 86400) return Math.round(s / 3600) + 'h ago';
    return Math.round(s / 86400) + 'd ago';
  },
  fmtDate(iso) {
    const d = typeof iso === 'number' ? new Date(iso) : new Date(iso);
    if (isNaN(d)) return '—';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  stars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); },

  badge(status) {
    const S = String(status || '').toUpperCase();
    const cls = { APPROVED: 'lvl-confirmed', SUCCESS: 'lvl-confirmed', ACTIVE: 'lvl-confirmed', RESOLVED: 'lvl-confirmed', PENDING: 'lvl-pending', NEW: 'lvl-pending', OPEN: 'lvl-pending', IN_PROGRESS: 'lvl-pending', PENDING_REVIEW: 'lvl-pending', REFUND_REQ: 'lvl-pending', REJECTED: 'lvl-rejected', FAILED: 'lvl-rejected', SUSPENDED: 'lvl-rejected', CLOSED: 'lvl-demo', REFUNDED: 'lvl-demo', REUPLOAD: 'lvl-demo', CLEARED: 'lvl-confirmed', BLOCKED: 'lvl-rejected', AUTO: 'lvl-demo' }[S] || 'lvl-demo';
    return `<span class="lvl ${cls}">${this.esc(S.replace(/_/g, ' '))}</span>`;
  },

  /* ---------------- shell boot ---------------- */
  boot(opts) {
    if (!this.requireAdmin()) return false;
    this.renderShell(opts || {});
    this.refreshIcons();
    this.bindShell();
    this.clock();
    this.refreshBadges();
    return true;
  },

  page() { return (location.pathname.split('/').pop() || 'dashboard.html').split('?')[0]; },

  renderShell(opts) {
    const page = this.page();
    const adminName = sessionStorage.getItem('tpb_admin_name') || 'Root Admin';
    const c = TPB_ADMIN.counts();
    const pendTotal = c.pendingPosts + c.pendingApps + c.pendingVerify + c.openTickets + c.refundReq;

    const chips = this.CHIPS.map(([href, ic, key, fb, bkey]) => {
      const on = href === page ? ' on' : '';
      const b = bkey ? `<span class="navbadge" data-adm-badge="${bkey}"></span>` : '';
      return `<a class="topnav-link${on}" href="${href}"><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span>${b}</a>`;
    }).join('\n    ');

    const tabs = this.TABS.map(([href, ic, key, fb]) => {
      if (href === 'MENU') {
        return `<button data-menu aria-haspopup="true"><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span></button>`;
      }
      const on = href === page ? ' class="on"' : '';
      return `<a${on} href="${href}"><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span></a>`;
    }).join('\n    ');

    const strip = (label, id, cls) =>
      `<div class="tstat"><label>${label}</label><b ${id ? `id="${id}" ` : ''}class="${cls || ''}" data-strip>—</b></div>`;

    const shell = `
      <header class="topbar">
        <a class="brand" href="dashboard.html">
          <span class="brand-mark logo-mark"><img class="brand-logo" src="../assets/logo.png?v=1.0" alt="TutorPoint logo"></span>
          <span class="brand-name">TUTOR<b>POINT</b><small data-i18n="ad.panel">ADMIN CONTROL PANEL</small></span>
        </a>
        <nav class="topnav">
          ${chips}
        </nav>
        <div class="top-right">
          <a class="bell-btn" href="notifications.html" title="NOTIFICATIONS" data-i18n-title="nav.notifs" aria-label="NOTIFICATIONS"><i data-icon="bell"></i><span class="navbadge" id="admBellBadge"></span></a>
          <div class="me-wrap" data-adm-me>
            <button class="bell-btn pf-btn" data-adm-avatar aria-haspopup="true" aria-expanded="false" title="${this.esc(adminName)}"><span class="me-av">${this.esc(adminName.charAt(0))}</span></button>
            <div class="me-menu" data-adm-menu role="menu">
              <div class="me-menu-head"><span class="me-av lg">${this.esc(adminName.charAt(0))}</span><span><b class="mm-nm">${this.esc(adminName)}</b><small class="mm-role" data-i18n="ad.meRole">ADMINISTRATOR</small></span></div>
              <a href="settings.html" role="menuitem"><i data-icon="user"></i><span data-i18n="ad.mProfile">Admin Profile</span></a>
              <a href="logs.html" role="menuitem"><i data-icon="file"></i><span data-i18n="ad.mLogs">Activity Logs</span></a>
              <a href="support.html" role="menuitem"><i data-icon="info"></i><span data-i18n="ad.mSupport">Support Center</span></a>
              <a href="../index.html" role="menuitem"><i data-icon="globe"></i><span data-i18n="ad.backToSite">BACK TO WEBSITE</span></a>
              <a href="#" data-adm-logout role="menuitem"><i data-icon="power"></i><span data-i18n="ad.mLogout">Logout</span></a>
              <div class="adm-menu-prefs">
                <div class="seg" id="modeSeg" role="group" aria-label="Theme">
                  <button data-mode="sci-fi" title="Aurora glass mode"><i data-icon="sparkle"></i><span>SCI-FI</span></button>
                  <button data-mode="dark" title="Dark mode"><i data-icon="moon"></i><span>DARK</span></button>
                  <button data-mode="light" title="Light mode"><i data-icon="sun"></i><span>LIGHT</span></button>
                </div>
                <div class="seg lang" id="langSeg" role="group" aria-label="Language">
                  <button data-lang="en" title="English"><i data-icon="globe"></i><span>EN</span></button>
                  <button data-lang="bn" title="বাংলা"><span>বাংলা</span></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <nav class="tabbar">
        ${tabs}
      </nav>
      <section class="panel stats-strip" id="admStrip" aria-label="Live admin statistics">
        ${strip(T('ts.loggedIn'), 'admStName', 'a')}
        ${strip(T('ts.role'), '', 'g')}
        ${strip(T('ad.stPosts'), 'admStPosts', 'c')}
        ${strip(T('ad.stPending'), 'admStPend', 'w')}
        ${strip(T('ad.stVerify'), 'admStVerify', 'w')}
        ${strip(T('ad.stTickets'), 'admStTickets', 'w')}
        ${strip(T('ad.stRefunds'), 'admStRefunds', 'w')}
        ${strip(T('ts.clock'), 'clock', 'a')}
      </section>
      <div class="alertstrip" id="admAlert">
        <span class="as-icon"><i data-icon="bell"></i></span>
        <div class="adm-alert-txt">
          <span id="alertStripText"></span>
          <span class="as-sub" id="admAlertSub"></span>
        </div>
        <span class="grow"></span>
        <a class="mini-btn" id="admAlertBtn" href="tuitions.html?moderation=PENDING"><i data-icon="arrow"></i><span data-i18n="ad.openQueue">OPEN QUEUE</span></a>
      </div>
      <main class="adm-content">
        <div class="adm-page-head">
          <h1>${this.esc(opts.title || T('ad.dbTitle'))}</h1>
          <span class="badge b-amber" data-i18n="ad.demoShort">DEMO</span>
          ${opts.sub ? `<span class="adm-page-sub">${this.esc(opts.sub)}</span>` : ''}
        </div>
        ${opts.bodyHtml || ''}
      </main>
      <footer class="statusbar">
        <span data-i18n="ad.panel">ADMIN CONTROL PANEL</span>
        <span>PENDING: <b id="admFootPend">0</b></span>
        <span>TICKETS: <b id="admFootTickets">0</b></span>
        <span data-i18n="ad.demoData">Demonstration data — not real records</span>
        <span class="grow"></span>
        <span class="conn">● ${TPB_STORE ? 'LIVE' : 'OFFLINE'}</span>
      </footer>`;

    const host = document.getElementById('admShell');
    host.innerHTML = shell;
    document.title = 'TutorPoint :: Admin · ' + (opts.title || 'Admin');

    /* theme + language — same engines as the public site */
    this.syncSegs();
    document.documentElement.dataset.lang = TPB_I18N.lang();
    /* the shell was rendered after i18n's initial DOM pass — re-apply now
       so data-i18n attributes inside the fresh topnav/strip resolve */
    if (TPB_I18N.apply) TPB_I18N.apply(host);

    this.renderAlert();
  },

  /* live stats strip + alert strip + bell/statusbar counts */
  renderAlert() {
    const c = TPB_ADMIN.counts();
    const pend = c.pendingPosts + c.pendingApps + c.pendingVerify + c.openTickets + c.refundReq;
    const alert = document.getElementById('admAlert');
    if (alert) {
      alert.classList.add('active');
      const t = document.getElementById('alertStripText');
      const s = document.getElementById('admAlertSub');
      const btn = document.getElementById('admAlertBtn');
      if (pend > 0) {
        t.textContent = T('ad.alertPend', { a: c.pendingPosts, b: c.pendingVerify, c: c.openTickets });
        s.textContent = T('ad.alertPendSub');
        if (btn) btn.style.display = '';
      } else {
        t.textContent = T('ad.alertClear');
        s.textContent = T('ad.alertClearSub');
        if (btn) btn.style.display = 'none';
      }
      if (TPB_UI && TPB_UI.refreshIcons) TPB_UI.refreshIcons(alert);
    }
    const posts = (typeof TPB_STORE !== 'undefined' ? TPB_STORE.posts().length : 0);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('admStName', sessionStorage.getItem('tpb_admin_name') || 'ROOT ADMIN');
    const roleEl = document.querySelector('#admStrip .tstat:nth-child(2) b');
    if (roleEl) roleEl.textContent = 'ADMIN';
    set('admStPosts', posts);
    set('admStPend', c.pendingPosts + c.pendingApps);
    set('admStVerify', c.pendingVerify);
    set('admStTickets', c.openTickets);
    set('admStRefunds', c.refundReq);
    set('admFootPend', pend);
    set('admFootTickets', c.openTickets);
  },

  /* nav badge chips + bell count — one attribute-driven pass */
  refreshBadges() {
    const c = TPB_ADMIN.counts();
    const sum = c.pendingPosts + c.pendingApps + c.pendingVerify + c.openTickets + c.refundReq;
    const alias = { pendPosts: 'pendingPosts', pendApps: 'pendingApps' };
    document.querySelectorAll('[data-adm-badge]').forEach(el => {
      el.textContent = c[alias[el.dataset.admBadge] || el.dataset.admBadge] || '';
    });
    const bell = document.getElementById('admBellBadge');
    if (bell) bell.textContent = sum || '';
    this.renderAlert();
    if (TPB_UI && TPB_UI.refreshIcons) TPB_UI.refreshIcons(document.getElementById('admShell') || document);
  },

  /* theme/lang seg sync — public ids (modeSeg/langSeg) are kept in
     sync by TPB_THEME.set / TPB_I18N.setLang; class-only segs (the
     settings page panels) are re-synced here on every change */
  syncSegs() {
    const mode = TPB_THEME.get(), lang = TPB_I18N.lang();
    document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    document.querySelectorAll('#langSeg button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    document.querySelectorAll('.seg:not(#modeSeg)').forEach(seg => {
      if (seg.classList.contains('lang')) seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
      else seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    });
  },

  /* #clock is rendered after common.js' clock loop scanned the DOM —
     run the same en-GB tick here */
  clock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const tick = () => { el.textContent = new Date().toLocaleTimeString('en-GB'); setTimeout(tick, 1000); };
    tick();
  },

  bindShell() {
    const host = document.getElementById('admShell');
    if (!host) return;
    host.addEventListener('click', (e) => {
      const lg = e.target.closest('[data-adm-logout]');
      if (lg) { e.preventDefault(); this.signOut(); return; }
      const av = e.target.closest('[data-adm-avatar]');
      if (av) {
        e.stopPropagation();
        const wrap = av.closest('[data-adm-me]');
        const menu = wrap.querySelector('[data-adm-menu]');
        const open = !menu.classList.contains('open');
        menu.classList.toggle('open', open);
        wrap.classList.toggle('menu-open', open);
        av.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      const inside = e.target.closest('[data-adm-me]');
      if (!inside) host.querySelectorAll('[data-adm-menu].open').forEach(m => {
        m.classList.remove('open');
        const w = m.closest('[data-adm-me]');
        if (w) w.classList.remove('menu-open');
      });
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-adm-me]')) {
        document.querySelectorAll('[data-adm-menu].open').forEach(m => {
          m.classList.remove('open');
          const w = m.closest('[data-adm-me]');
          if (w) w.classList.remove('menu-open');
        });
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('[data-adm-menu].open').forEach(m => {
          m.classList.remove('open');
          const w = m.closest('[data-adm-me]');
          if (w) w.classList.remove('menu-open');
        });
      }
    });
    /* theme + language segs (delegated across every .seg on the page) */
    host.addEventListener('click', (e) => {
      const b = e.target.closest('.seg button');
      if (!b) return;
      if (b.dataset.mode) TPB_THEME.set(b.dataset.mode);
      if (b.dataset.lang) TPB_I18N.setLang(b.dataset.lang);
      this.syncSegs();
    });
    window.addEventListener('tpb:theme', () => { this.syncSegs(); this.refreshCharts(); });
    window.addEventListener('tpb:admin', () => this.refreshBadges());
    if (typeof TPB_STORE !== 'undefined' && TPB_STORE.onChange) TPB_STORE.onChange(() => this.refreshBadges());
  },

  refreshIcons() {
    if (window.TPB_UI && TPB_UI.refreshIcons) TPB_UI.refreshIcons(document.getElementById('admShell') || document);
  },

  /* ---------------- shared page helpers ---------------- */
  kpi(label, ic, value, note, tone) {
    return `<div class="adm-kpi${tone ? ' ' + tone : ''}">
      <div class="adm-kpi-ic"><i data-icon="${ic}"></i></div>
      <div><div class="adm-kpi-v">${value}</div><div class="adm-kpi-l">${label}</div>${note ? `<div class="adm-kpi-n">${note}</div>` : ''}</div>
    </div>`;
  },
  panel(title, note, inner, wide) {
    return `<section class="panel adm-panel${wide ? ' adm-wide' : ''}">
      <div class="panel-head"><h2>${title}</h2><span class="p-note">${note || ''}</span></div>
      ${inner}
    </section>`;
  },
  tblWrap(id, headHtml, bodyId) {
    return `<div class="adm-tbl-wrap"><table class="adm-tbl" id="${id}"><thead>${headHtml}</thead><tbody id="${bodyId}"></tbody></table></div>`;
  },
  empty(ic, msg) {
    return `<div class="adm-empty"><i data-icon="${ic}"></i><p>${msg}</p></div>`;
  },
  /* public .tabs pills inside a neutral row (margin reset) */
  tabs(id, items, active) {
    return `<div class="adm-tabrow"><div class="tabs" id="${id}">` + items.map(([k, label]) =>
      `<button data-t="${k}" class="${k === active ? 'on' : ''}">${label}</button>`).join('') + `</div></div>`;
  },
  filters(inner) { return `<div class="adm-filters">${inner}</div>`; },

  modal(id, title, bodyHtml) {
    let m = document.getElementById(id);
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal-overlay'; m.id = id;
      m.innerHTML = `<div class="modal adm-modal"><div class="modal-head"><h3>${title}</h3><button class="icon-btn" data-close><i data-icon="x"></i></button></div><div class="modal-body">${bodyHtml}</div></div>`;
      m.addEventListener('click', (e) => {
        if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('open');
      });
      document.body.appendChild(m);
    } else {
      m.querySelector('.modal-head h3').innerHTML = title;
      m.querySelector('.modal-body').innerHTML = bodyHtml;
    }
    this.refreshIcons();
    return m;
  },
  openModal(id) {
    /* just reveal the modal created by modal(id, title, body) — do NOT
       re-run modal() here, it would wipe the freshly written body */
    const m = document.getElementById(id);
    if (m) { m.classList.add('open'); this.refreshIcons(); }
  },

  /* ---------------- CSV / PDF export UI ---------------- */
  exportCSV(name, rows) {
    const csv = rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(T('ad.csvDone', { a: name + '.csv' }), 'ok');
  },
  exportPDF() { toast('PDF export opens the browser print dialog (backend replaces it later).', 'info', 4200); window.print(); },

  /* ---------------- Chart.js wrapper (theme-aware) ---------------- */
  charts: {},
  chartColors() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, fb) => (cs.getPropertyValue(n) || '').trim() || fb;
    return {
      text: v('--dim', '#94a3c4'), grid: 'rgba(148,163,196,.14)',
      p1: v('--p1', '#8b5cf6'), p2: v('--p2', '#22d3ee'), p3: v('--p3', '#f472b6'),
      ok: v('--ok', '#34d399'), warn: v('--warn', '#fbbf24'), bad: v('--bad', '#fb7185'),
    };
  },
  chart(id, cfg) {
    const el = document.getElementById(id);
    if (!el || typeof Chart === 'undefined') return;
    if (this.charts[id]) { this.charts[id].destroy(); delete this.charts[id]; }
    const C = this.chartColors();
    Chart.defaults.color = C.text;
    Chart.defaults.borderColor = C.grid;
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    this.charts[id] = new Chart(el, cfg);
  },
  refreshCharts() {
    if (typeof window['admBuildCharts'] === 'function') window.admBuildCharts();
  },

  /* log helper shortcut */
  act(action, target, meta) { TPB_ADMIN.log(action, target, meta || ''); },
};
