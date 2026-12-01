/* ============================================================
   TUTORPOINT BANGLADESH · shared nav builder (nav.js v3.1)
   Injects the role-gated topnav links + mobile tab bar on every
   app page from ONE definition — so new pages (OnlineClass, Map)
   appear everywhere automatically. Runs before decorate().
   ============================================================ */
(function () {
  const page = location.pathname.split('/').pop() || 'index.html';

  /* [href, icon, i18nKey, fallback, gate, badge]  gate:'' | data-* */
  const NAV = [
    ['tutors.html',      'users',     'nav.findTutors',   'FIND TUTORS',   'data-gs-only', ''],
    ['tuitions.html',    'briefcase', 'nav.findTuitions', 'FIND TUITIONS', 'data-tutor-only', ''],
    ['post-tuition.html','plus',      'nav.post',         'POST TUITION',  'data-guardian-only', ''],
    ['approvals.html',   'badge',     'nav.approvals',    'APPROVALS',     'data-gt-only', '<span class="navbadge" data-apprbadge></span>'],
    ['payments.html',    'wallet',    'nav.pay',          'PAYMENTS',      '', '<span class="navbadge" data-paybadge></span>'],
    ['chat.html',        'chat',      'nav.messages',     'MESSAGES',      '', '<span class="navbadge" data-msgbadge></span>'],
    ['onlineclass.html', 'video',     'nav.online',       'MEET ONLINE',   '', ''],
    ['dashboard.html',   'grid',      'nav.dashboard',    'DASHBOARD',     '', ''],
    /* NOTIFICATIONS + PROFILE removed from this row: they already live in the
       top-right cluster (bell button + "My profile" chip injected by common.js) */
  ];
  const TABS = [
    ['dashboard.html',   'grid',  'tab.home',   'HOME',   ''],
    ['tutors.html',      'users', 'tab.tutors', 'TUTORS', 'data-gs-only'],
    ['tuitions.html',    'briefcase', 'tab.board', 'BOARD', 'data-tutor-only'],
    ['onlineclass.html', 'video', 'tab.class',  'CLASS',  ''],
    ['chat.html',        'chat',  'tab.chat',   'CHAT',   ''],
    ['profile.html',     'user',  'tab.me',     'ME',     ''],
  ];

  /* role check so gated links are never even rendered for the wrong role */
  function gateOk(gate) {
    if (!gate) return true;
    let r = 'guardian';
    try { r = sessionStorage.getItem('tpb_role') || document.documentElement.dataset.userrole || 'guardian'; } catch (e) {}
    return {
      'data-guardian-only': r === 'guardian',
      'data-tutor-only': r === 'tutor',
      'data-student-only': r === 'student',
      'data-gs-only': r === 'guardian' || r === 'student',
      'data-gt-only': r === 'guardian' || r === 'tutor',
      'data-ts-only': r === 'tutor' || r === 'student',
    }[gate] !== false;
  }

  function buildNav() {
    return NAV.filter(([, , , , gate]) => gateOk(gate)).map(([href, ic, key, fb, gate, badge]) => {
      if (href === 'signout') {
        return `<a href="#" data-signout><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span></a>`;
      }
      const on = href === page ? ' class="on"' : '';
      return `<a${on} href="${href}" ${gate}><i data-icon="${ic}"></i><span data-i18n="${key}">${fb}</span>${badge}</a>`
        .replace(' >', '>').replace('  >', ' >');
    }).join('\n    ');
  }

  function buildTabs() {
    return TABS.filter(([, , , , gate]) => gateOk(gate)).map(([href, ic, key, fb, gate]) => {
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
