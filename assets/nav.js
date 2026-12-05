/* ============================================================
   TUTORPOINT BANGLADESH · shared nav builder (nav.js v4.2)
   Injects the role-specific topnav links + mobile tab bar on
   every app page from ONE definition. Navbar serial per role:
   · GUARDIAN & STUDENT : DASHBOARD · FIND TUTORS · POST TUITION ·
     MY TUITIONS · APPROVALS · MESSAGES · MEETING · PAYMENTS
   · TEACHER            : DASHBOARD · FIND TUITIONS · MY TUITIONS ·
     SCHEDULE · APPROVALS · MESSAGES · MEETING · PAYMENTS
   (gates still hide role-specific links: guardians AND students
   post tuition; only teachers see the board + schedule.)
   Bottom tab bar: CLASS slot replaced by POST · SCHEDULE added
   (teachers). The old ME tab is now a MENU tab (app-grid icon)
   that opens the full navigation list. There is NO three-line
   burger in the topbar — the top-right cluster is the
   notifications bell + bookmarks + profile avatar only.
   ============================================================ */
(function () {
  const page = location.pathname.split('/').pop() || 'index.html';

  const A_BADGE = '<span class="navbadge" data-apprbadge></span>';
  const M_BADGE = '<span class="navbadge" data-msgbadge></span>';
  const P_BADGE = '<span class="navbadge" data-paybadge></span>';

  /* [href, icon, i18nKey, fallback, gate, badge]  gate:'' | data-* */
  const NAV_GUARDIAN_STUDENT = [
    ['dashboard.html',    'home',      'nav.dashboard',   'DASHBOARD',    '',                ''],
    ['tutors.html',       'users',     'nav.findTutors',  'FIND TUTORS',  'data-gs-only',    ''],
    ['post-tuition.html', 'plus',      'nav.post',        'POST TUITION', '',                ''],
    ['my-tuitions.html',  'briefcase', 'nav.myTuitions',  'MY TUITIONS',  'data-gs-only',    ''],
    ['approvals.html',    'badge',     'nav.approvals',   'APPROVALS',    '',                A_BADGE],
    ['chat.html',         'chat',      'nav.messages',    'MESSAGES',     '',                M_BADGE],
    ['onlineclass.html',  'video',     'nav.online',      'MEETING',      '',                ''],
    ['payments.html',     'wallet',    'nav.pay',         'PAYMENTS',     '',                P_BADGE],
    /* NOTIFICATIONS + BOOKMARKS + PROFILE live in the top-right cluster
       (bell + bookmarks panel + avatar injected by common.js) */
  ];
  const NAV_TEACHER = [
    ['dashboard.html',    'home',      'nav.dashboard',   'DASHBOARD',     '',                ''],
    ['tuitions.html',     'briefcase', 'nav.findTuitions','FIND TUITIONS', 'data-tutor-only', ''],
    ['my-tuitions.html',  'briefcase', 'nav.myTuitions',  'MY TUITIONS',   'data-tutor-only', ''],
    ['schedule.html',     'calendar',  'nav.schedule',    'SCHEDULE',      'data-tutor-only', ''],
    ['approvals.html',    'badge',     'nav.approvals',   'APPROVALS',     '',                A_BADGE],
    ['chat.html',         'chat',      'nav.messages',    'MESSAGES',      '',                M_BADGE],
    ['onlineclass.html',  'video',     'nav.online',      'MEETING',       '',                ''],
    ['payments.html',     'wallet',    'nav.pay',         'PAYMENTS',      '',                P_BADGE],
  ];
  const AD_BADGE = '<span class="navbadge" data-apprbadge></span>';
  const NAV_ADMIN = [
    ['dashboard.html',    'home',      'nav.dashboard',   'DASHBOARD',     '',                ''],
    ['admin/dashboard.html', 'grid',   'nav.admin',    'ADMIN CONSOLE', '',                AD_BADGE],
    ['chat.html',         'chat',      'nav.messages',    'MESSAGES',      '',                M_BADGE],
    ['notifications.html','bell',      'nav.notifs',      'NOTIFICATIONS', '',                ''],
  ];
  const TABS = [
    ['dashboard.html',   'home',  'tab.home',   'HOME',   ''],
    ['tutors.html',      'users', 'tab.tutors', 'TUTORS', 'data-gs-only'],
    ['post-tuition.html','plus',  'tab.post',   'POST',   'data-gs-only'],
    ['tuitions.html',    'briefcase', 'tab.board', 'BOARD', 'data-tutor-only'],
    ['schedule.html',    'calendar', 'tab.schedule', 'SCHEDULE', 'data-tutor-only'],
    ['admin/dashboard.html', 'grid', 'nav.admin',  'ADMIN',  'data-admin-only'],
    ['chat.html',        'chat',  'tab.chat',   'CHAT',   ''],
    ['MENU',             'apps',  'nav.menu',   'MENU',   ''],
  ];

  /* role check so gated links are never even rendered for the wrong role */
  function role() {
    let r = 'guardian';
    try { r = sessionStorage.getItem('tpb_role') || document.documentElement.dataset.userrole || 'guardian'; } catch (e) {}
    return r;
  }
  function gateOk(gate) {
    if (!gate) return true;
    const r = role();
    return {
      'data-guardian-only': r === 'guardian',
      'data-tutor-only': r === 'tutor',
      'data-student-only': r === 'student',
      'data-admin-only': r === 'admin',
      'data-gs-only': r === 'guardian' || r === 'student',
      'data-gt-only': r === 'guardian' || r === 'tutor',
      'data-ts-only': r === 'tutor' || r === 'student',
    }[gate] !== false;
  }

  function buildNav() {
    const list = role() === 'tutor' ? NAV_TEACHER : role() === 'admin' ? NAV_ADMIN : NAV_GUARDIAN_STUDENT;
    const links = list.filter(([, , , , gate]) => gateOk(gate)).map(([href, ic, key, fb, gate, badge]) => {
      const on = href === page ? ' class="on"' : '';
      return `<a${on} href="${href}" ${gate}><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span>${badge}</a>`
        .replace(' >', '>').replace('  >', ' >');
    }).join('\n    ');
    /* ACCOUNT group (Settings + Support) — hidden inside the desktop chip bar,
       revealed as the last section of the bottom-bar MENU dropdown (≤980px).
       Every role gets it: guardians, teachers, students and admins. */
    return links + `
    <span class="mn-x mn-divider" data-i18n="nav.account">ACCOUNT</span>
    <a class="mn-x" href="settings.html"><i data-icon="lock"></i><span data-i18n="nav.settings">SETTINGS</span></a>
    <a class="mn-x" href="support.html"><i data-icon="info"></i><span data-i18n="nav.support">SUPPORT</span></a>`;
  }

  function buildTabs() {
    return TABS.filter(([, , , , gate]) => gateOk(gate)).map(([href, ic, key, fb, gate]) => {
      if (href === 'MENU') {
        /* bottom-right MENU tab — opens the full navigation list
           (the topnav rendered as a glass dropdown) */
        return `<button class="tab" data-menu aria-haspopup="true"><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span></button>`;
      }
      const on = href === page ? ' class="on"' : '';
      const badge = href === 'chat.html' ? '<span class="navbadge" data-msgbadge></span>' : '';
      return `<a${on} href="${href}" ${gate}><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span>${badge}</a>`
        .replace(' >', '>').replace('  >', ' >');
    }).join('\n    ');
  }

  function init() {
    const nav = document.querySelector('.topnav');
    if (nav) {
      nav.innerHTML = buildNav();
      if (typeof TPB_I18N !== 'undefined' && TPB_I18N.apply) TPB_I18N.apply(nav);
    }
    const header = document.querySelector('header.topbar');
    let tb = document.querySelector('.tabbar');
    if (header && !tb && page !== 'index.html' && page !== 'login.html') {
      tb = document.createElement('nav');
      tb.className = 'tabbar';
      header.insertAdjacentElement('afterend', tb);
    }
    if (tb && page !== 'index.html' && page !== 'login.html') {
      tb.innerHTML = buildTabs();
      if (typeof TPB_I18N !== 'undefined' && TPB_I18N.apply) TPB_I18N.apply(tb);
    }
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
