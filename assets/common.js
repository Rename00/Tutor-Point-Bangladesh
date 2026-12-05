/* ============================================================
   TUTORPOINT BANGLADESH · shared helpers
   ============================================================ */

/* live clock for any element with id="clock" */
(function clockLoop() {
  const el = document.getElementById('clock');
  if (!el) return;
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString('en-GB');
    setTimeout(tick, 1000);
  };
  tick();
})();

/* toast notifications (aria-live so screen readers announce them — #37) */
function toast(msg, type = 'ok', ms = 3800) {
  let box = document.querySelector('.toasts');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toasts';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'warn' ? ' warn' : type === 'info' ? ' info' : '');
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, ms);
}

/* animated number counter: animateCount(el, 12400, '+') */
function animateCount(el, target, suffix = '', ms = 1400) {
  if (!el) return;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / ms);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ৳ formatting (Bengali taka) */
function tk(n) {
  const s = String(n);
  const useGlyph = supportsTaka();
  return (useGlyph ? '\u09F3' : 'Tk ') + s;
}
function supportsTaka() {
  try {
    const c = document.createElement('canvas').getContext('2d');
    c.font = '16px monospace';
    const w = c.measureText('\u09F3').width;
    c.font = '16px "Noto Sans Bengali"';
    return Math.abs(c.measureText('\u09F3').width - w) > 0.01 || w > 2;
  } catch (e) { return false; }
}

/* star rating row: starsHtml(4.9) -> ★★★★★ <small>4.9 (212)</small> */
function starsHtml(rating, reviews) {
  const full = Math.round(rating);
  return '<span class="stars">' + '★'.repeat(full) + '<small> ' +
    rating.toFixed(1) + (reviews ? ' (' + reviews + ')' : '') + '</small></span>';
}

/* modal helpers (opening focuses the first field for quick entry) */
function openModal(id) {
  document.getElementById(id).classList.add('open');
  const f = document.getElementById(id).querySelector('input:not([type=hidden]), select, textarea');
  if (f) setTimeout(() => f.focus(), 80);
}
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

document.addEventListener('click', (e) => {
  const ov = e.target.closest('.modal-overlay');
  if (ov && e.target === ov) ov.classList.remove('open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});

/* footer year */
document.querySelectorAll('[data-year]').forEach(el => {
  el.textContent = new Date().getFullYear();
});

/* role-gate panel: shown when the wrong role opens a restricted page */
function denyGate(title, msg, href, cta) {
  return `<section class="col" style="grid-column:1/-1">
    <div class="denygate">
      <div class="dg-mark">✗</div>
      <h2>${title}</h2>
      <p>${msg}</p>
      <a class="btn primary" href="${href}">${cta}</a>
    </div></section>`;
}

/* ============================================================
   THEME + LANGUAGE switchers (persisted · injected into PROFILE)
   sci-fi (default) · dark · light   |   EN · বাংলা
   ============================================================ */
const TPB_THEME = {
  KEY: 'tpb_theme',
  MODES: ['sci-fi', 'dark', 'light'],
  get() {
    try { const v = localStorage.getItem(this.KEY); return this.MODES.includes(v) ? v : 'sci-fi'; }
    catch (e) { return 'sci-fi'; }
  },
  set(mode) {
    try { localStorage.setItem(this.KEY, mode); } catch (e) {}
    document.documentElement.dataset.theme = mode;
    document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    try { window.dispatchEvent(new CustomEvent('tpb:theme', { detail: { mode } })); } catch (e) {}
  }
};
TPB_THEME.set(TPB_THEME.get());

(function injectTopbarExtras() {
  /* Admin panel pages (admin/*.html set html[data-app="admin"]) build their
     own top-right cluster (admin-core.js) with admin menu options — the
     guardian/teacher bell + bookmarks + profile dropdowns stay public-only,
     so the two sections never overlap options. */
  if (document.documentElement.dataset.app === 'admin') return;
  const MODES = [
    ['sci-fi', 'sparkle', 'Aurora glass mode'],
    ['dark', 'moon', 'Classic dark mode'],
    ['light', 'sun', 'Light daylight mode'],
  ];
  const segHtml =
    '<div class="seg" id="modeSeg" role="group">' +
    MODES.map(([m, ic, tip]) => `<button data-mode="${m}" title="${tip}"><i data-icon="${ic}"></i><span>${m.toUpperCase()}</span></button>`).join('') +
    '</div>' +
    '<div class="seg lang" id="langSeg" role="group">' +
    '<button data-lang="en" title="English"><i data-icon="globe"></i><span>EN</span></button>' +
    '<button data-lang="bn" title="বাংলা"><span>বাংলা</span></button>' +
    '</div>';

  const topbar = document.querySelector('.topbar');
  if (!topbar) {
    /* login / landing without a navbar: floating switcher */
    const bar = document.createElement('div');
    bar.className = 'modebar floating';
    bar.innerHTML = segHtml;
    bar.style.cssText = 'position:fixed;top:12px;right:14px;z-index:150;';
    document.body.appendChild(bar);
  } else {
    /* v4.6: topbar right cluster = THREE independent dropdown toggles:
       🔔 notifications (unread count + mark-as-read feed) ·
       🔖 bookmarks (saved tutors / saved students·posts) ·
       👤 profile menu (MY PROFILE · MY TUITIONS · PAYMENTS · SIGN OUT —
       the account links moved here from the old bookmarks panel) */
    const tr = document.createElement('div');
    tr.className = 'top-right';
    tr.innerHTML =
      '<button class="bell-btn" data-nftoggle aria-haspopup="true" aria-expanded="false" aria-controls="nfMenu" aria-label="NOTIFICATIONS" title="NOTIFICATIONS" data-i18n-title="nav.notifs">' +
      '<i data-icon="bell"></i><span class="navbadge" data-notifbadge></span></button>' +
      '<button class="bell-btn bm-btn" data-bmtoggle aria-haspopup="true" aria-expanded="false" aria-controls="bmMenu" aria-label="BOOKMARKS" title="BOOKMARKS" data-i18n-title="nav.bookmarks">' +
      '<i data-icon="bookmark"></i></button>' +
      '<button class="bell-btn pf-btn" data-pftoggle aria-haspopup="true" aria-expanded="false" aria-controls="pfMenu" aria-label="MY PROFILE" title="MY PROFILE" data-i18n-title="pf.myProfileChip">' +
      '<span class="me-av">•</span></button>';
    /* share the FIRST row with the logo & title (nav links wrap below) */
    const brand = topbar.querySelector('.brand');
    if (brand) brand.insertAdjacentElement('afterend', tr); else topbar.appendChild(tr);

    /* build the theme + language segs inside the profile preferences panel if present */
    const pth = document.getElementById('prefThemes');
    const plg = document.getElementById('prefLangs');
    if (pth || plg) {
      const wrap = document.createElement('div');
      wrap.innerHTML = segHtml;
      const ms = wrap.querySelector('#modeSeg');
      const ls = wrap.querySelector('#langSeg');
      if (pth && ms) pth.appendChild(ms);
      if (plg && ls) plg.appendChild(ls);
    }
  }

  const ms = document.getElementById('modeSeg');
  if (ms) {
    ms.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (b) TPB_THEME.set(b.dataset.mode);
    });
    ms.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === TPB_THEME.get()));
  }
  const ls = document.getElementById('langSeg');
  if (ls) ls.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && typeof TPB_I18N !== 'undefined') TPB_I18N.setLang(b.dataset.lang);
  });

  /* THREE INDEPENDENT DROPDOWNS (notifications · bookmarks · profile).
     Poll until auth.js is up (timers can fire during parser yields), then
     build each panel exactly once. Panels re-render on every open — the
     store can change any time. One open at a time; outside click and
     Escape close; navigation uses plain app links (this site is a vanilla
     multi-page app, so links play the router role). */
  let menuTries = 0;
  (function injectMenus() {
    try {
    if (!topbar) return;
    const host = topbar.querySelector('.top-right');
    if (!host || host.querySelector('.nf-menu')) return;
    const nfBtn = host.querySelector('[data-nftoggle]');
    const bmBtn = host.querySelector('[data-bmtoggle]');
    const pfBtn = host.querySelector('[data-pftoggle]');
    if (!nfBtn || !bmBtn || !pfBtn) return;
    if (typeof TPB_AUTH === 'undefined' || !TPB_AUTH.isAuthed()) {
      if (++menuTries > 60) return;   /* ~3s then give up (login page / signed out) */
      return setTimeout(injectMenus, 50);
    }
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const T9 = (key, vars) => (typeof TPB_I18N !== 'undefined' && TPB_I18N.t) ? TPB_I18N.t(key, vars) : key;

    /* avatar in the profile toggle (photo when uploaded, else initial) */
    (function setAv() {
      const p = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.profile(TPB_AUTH.name()) : {};
      const nm = TPB_AUTH.name() || '?';
      pfBtn.querySelector('.me-av').innerHTML =
        p.photo ? `<img src="${p.photo}" alt="">` : esc(nm.charAt(0));
    })();

    /* live rename: saving DISPLAY NAME on the profile page fires tpb:rename —
       refresh the avatar initial + any open profile menu instantly */
    window.addEventListener('tpb:rename', () => {
      try {
        const p = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.profile(TPB_AUTH.name()) : {};
        const nm = TPB_AUTH.name() || '?';
        pfBtn.querySelector('.me-av').innerHTML =
          p.photo ? `<img src="${p.photo}" alt="">` : esc(nm.charAt(0));
        if (typeof renderPf === 'function' && pfPanel.classList.contains('open')) renderPf();
      } catch (e) {}
    });

    /* ---- panels ---- */
    const nfPanel = document.createElement('div');
    nfPanel.className = 'me-menu nf-menu'; nfPanel.id = 'nfMenu'; nfPanel.setAttribute('role', 'menu');
    nfPanel.innerHTML = '<div class="bm-head"><i data-icon="bell"></i><span data-i18n="nav.notifs">NOTIFICATIONS</span>' +
      '<span class="nf-count" data-nfcount>0</span>' +
      '<button class="mini-btn nf-markall" data-nfmarkall data-i18n="nn.markAll">MARK ALL READ</button></div>' +
      '<div class="nf-list"></div>' +
      '<a class="nf-foot" href="notifications.html"><i data-icon="arrow"></i><span data-i18n="nn.viewAll">VIEW ALL</span></a>';

    const bmPanel = document.createElement('div');
    bmPanel.className = 'me-menu bm-menu'; bmPanel.id = 'bmMenu'; bmPanel.setAttribute('role', 'menu');
    bmPanel.innerHTML = '<div class="bm-head"><i data-icon="bookmark"></i><span data-i18n="nav.bookmarks">BOOKMARKS</span></div>' +
      '<div class="bm-list"></div><div class="bm-hint" data-bmhint></div>';

    const pfPanel = document.createElement('div');
    pfPanel.className = 'me-menu pf-menu'; pfPanel.id = 'pfMenu'; pfPanel.setAttribute('role', 'menu');
    pfPanel.innerHTML = '<div class="me-menu-head"><span class="me-av lg"></span><span><b class="mm-nm"></b><small class="mm-role"></small></span></div>' +
      '<a href="profile.html"><i data-icon="user"></i><span data-i18n="pf.myProfileChip">MY PROFILE</span></a>' +
      '<a href="my-tuitions.html"><i data-icon="briefcase"></i><span data-i18n="nav.myTuitions">MY TUITIONS</span></a>' +
      '<a href="payments.html"><i data-icon="wallet"></i><span data-i18n="nav.pay">PAYMENTS</span></a>' +
      '<a href="settings.html"><i data-icon="lock"></i><span data-i18n="nav.settings">SETTINGS</span></a>' +
      '<a href="support.html"><i data-icon="info"></i><span data-i18n="nav.support">SUPPORT</span></a>' +
      '<a href="#" data-signout><i data-icon="power"></i><span data-i18n="nav.signOut">SIGN OUT</span></a>';
    host.append(nfPanel, bmPanel, pfPanel);
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(host);

    /* ---- renderers (re-run on every open) ---- */
    function nfTimeAgo(ts) {
      const d = Date.now() - (ts || 0);
      if (d < 6e4) return 'just now';
      if (d < 36e5) return Math.round(d / 6e4) + 'm ago';
      if (d < 864e5) return Math.round(d / 36e5) + 'h ago';
      return Math.round(d / 864e5) + 'd ago';
    }
    const KIND_ICON = { ok: 'check', info: 'info', warn: 'alert' };

    function renderNf() {
      let items = [], unread = 0;
      try { items = TPB_STORE.notifsFor(); } catch (e) {}
      unread = items.filter(n => !n.read).length;
      nfPanel.querySelector('[data-nfcount]').textContent = unread;
      const cnt = nfPanel.querySelector('.nf-markall');
      cnt.style.display = unread ? '' : 'none';
      nfPanel.querySelector('.nf-list').innerHTML = items.length ? items.map(n => `
        <div class="nf-item ${n.kind}${n.read ? '' : ' unread'}" data-nid="${n.id}" data-href="${esc(n.href || '#')}" role="menuitem" tabindex="0">
          <i data-icon="${KIND_ICON[n.kind] || 'info'}"></i>
          <span class="nf-main"><span class="nf-txt">${T9(n.tk, n.p || {})}</span>
          <span class="nf-time">${nfTimeAgo(n.at)}${n.read ? '' : ' · UNREAD'}</span></span>
          ${n.read ? '' : '<span class="nf-dot"></span>'}
        </div>`).join('') : `<div class="bm-empty" data-i18n="nn.empty">${T9('nn.empty')}</div>`;
    }

    function renderBm() {
      const list = bmPanel.querySelector('.bm-list');
      const hint = bmPanel.querySelector('[data-bmhint]');
      let html = '', tutor = false, post = false;
      try {
        const isTutor = TPB_AUTH.isTutor();
        if (!isTutor) {
          const sts = (TPB_STORE.savedTutors ? TPB_STORE.savedTutors() : []);
          tutor = sts.length > 0;
          if (tutor) {
            html += '<div class="bm-sec" data-i18n="bm.savedTutors">SAVED TUTORS</div>';
            sts.slice(0, 8).forEach((s) => {
              const d = (TPB_STORE.dirFor && TPB_STORE.dirFor(s.tutor)) || {};
              const sub = (d.subjects || []).slice(0, 2).join(', ') || d.district || '';
              html += '<a class="bm-item" data-nav="tutors.html?tutor=' + encodeURIComponent(s.tutor) + '" role="menuitem">' +
                '<span class="me-av">' + esc(String(s.tutor).charAt(0)) + '</span>' +
                '<span class="bm-item-main"><b>' + esc(s.tutor) + '</b><small>' + esc(sub) + '</small></span>' +
                '<button class="bm-x" data-bmx="tutor" data-name="' + esc(s.tutor) + '" title="remove bookmark" aria-label="remove bookmark">✕</button></a>';
            });
          }
        } else {
          const sps = (TPB_STORE.savedBy ? TPB_STORE.savedBy() : []);
          post = sps.length > 0;
          if (post) {
            html += '<div class="bm-sec" data-i18n="bm.savedStudents">SAVED STUDENTS · POSTS</div>';
            sps.slice(0, 8).forEach((s) => {
              const p = (TPB_STORE.posts ? TPB_STORE.posts() : []).find((x) => x.id === s.postId) || {};
              const where = [p.area, p.up, p.city].filter(Boolean).join(', ');
              html += '<a class="bm-item" data-nav="tuitions.html?post=' + encodeURIComponent(s.postId) + '" role="menuitem">' +
                '<span class="me-av"><i data-icon="briefcase"></i></span>' +
                '<span class="bm-item-main"><b>' + esc(p.title || 'TUITION POST') + '</b><small>' + esc(where) + '</small></span>' +
                '<button class="bm-x" data-bmx="post" data-id="' + esc(s.postId) + '" title="remove bookmark" aria-label="remove bookmark">✕</button></a>';
            });
          }
        }
        if (!html) html = '<div class="bm-empty" data-i18n="bm.empty">' + T9('bm.empty') + '</div>';
        hint.textContent = isTutor ? T9('bm.hintPost') : T9('bm.hintTutor');
      } catch (e2) { html = '<div class="bm-empty">NO BOOKMARKS YET</div>'; }
      list.innerHTML = html;
      if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(list);
    }

    function renderPf() {
      const role = TPB_AUTH.isTutor() ? 'TEACHER' : (TPB_AUTH.isStudent ? (TPB_AUTH.isStudent() ? 'STUDENT' : 'GUARDIAN') : 'GUARDIAN');
      pfPanel.querySelector('.mm-nm').textContent = TPB_AUTH.name() || '—';
      pfPanel.querySelector('.mm-role').textContent = role;
      const p = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.profile(TPB_AUTH.name()) : {};
      const nm = TPB_AUTH.name() || '?';
      pfPanel.querySelector('.me-menu-head .me-av').innerHTML =
        p.photo ? `<img src="${p.photo}" alt="">` : esc(nm.charAt(0));
    }

    /* ---- shared dropdown manager: one open at a time ---- */
    const menus = [
      { btn: nfBtn, panel: nfPanel, render: renderNf },
      { btn: bmBtn, panel: bmPanel, render: renderBm },
      { btn: pfBtn, panel: pfPanel, render: renderPf },
    ];
    function closeAll(except) {
      menus.forEach(m => {
        if (m.panel !== except) { m.panel.classList.remove('open'); m.btn.setAttribute('aria-expanded', 'false'); }
      });
    }
    menus.forEach(m => {
      m.btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !m.panel.classList.contains('open');
        closeAll(m.panel);
        if (willOpen) { m.render(); m.panel.classList.add('open'); }
        m.btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(m.panel);
      });
    });
    document.addEventListener('click', (e) => {
      if (!host.contains(e.target)) closeAll(null);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeAll(null); }
      if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('nf-item')) e.target.click();
    });
    /* realtime: refresh any open panel + the avatar when the store changes */
    if (typeof TPB_STORE !== 'undefined' && TPB_STORE.onChange) {
      TPB_STORE.onChange(() => {
        menus.forEach(m => { if (m.panel.classList.contains('open')) m.render(); });
      });
    }

    /* ---- panel actions (delegated — panels re-render freely) ---- */
    nfPanel.addEventListener('click', (e) => {
      const mk = e.target.closest('[data-nfmarkall]');
      if (mk) { TPB_STORE.markAllNotifsRead(); renderNf(); if (typeof TPB_AUTH !== 'undefined') TPB_AUTH.decorate(); return; }
      const item = e.target.closest('[data-nid]');
      if (item) {
        TPB_STORE.markNotifRead(item.dataset.nid);
        if (typeof TPB_AUTH !== 'undefined') TPB_AUTH.decorate();
        const href = item.dataset.href;
        if (href && href !== '#') location.href = href; else renderNf();
      }
    });
    bmPanel.addEventListener('click', (e) => {
      const x = e.target.closest('[data-bmx]');
      if (x) {
        e.preventDefault(); e.stopPropagation();
        if (x.dataset.bmx === 'tutor') TPB_STORE.toggleSavedTutor(x.dataset.name);
        else TPB_STORE.toggleSaved(x.dataset.id);
        toast('Bookmark removed.', 'info', 2600);
        renderBm();
        return;
      }
      const nav = e.target.closest('[data-nav]');
      if (nav && !e.target.closest('[data-bmx]')) location.href = nav.dataset.nav;
    });
    pfPanel.addEventListener('click', (e) => {
      const so = e.target.closest('[data-signout]');
      if (so) { e.preventDefault(); TPB_AUTH.signOut(); }
    });
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(host);
    } catch (e) { if (window.console) console.warn('dropdowns inject:', e); }
  })();
})();

/* ============================================================
   ICON ENGINE — inline SVG sprite, zero dependencies.
   Templates write <i data-icon="wallet"></i>; the engine swaps
   in <svg class="ic"><use href="#i-wallet"/></svg> — including
   for nodes added later (MutationObserver), so dynamic JS
   renders get icons without calling anything.
   ============================================================ */
const TPB_UI = (() => {
  const P = {
    cap: '<path d="M2.5 9.5L12 4.5l9.5 5-9.5 5-9.5-5z"/><path d="M6 11.5v4.2c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.2"/><path d="M21.5 9.5v5.5"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    apps: '<circle cx="5" cy="5" r="1.9"/><circle cx="12" cy="5" r="1.9"/><circle cx="19" cy="5" r="1.9"/><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/><circle cx="5" cy="19" r="1.9"/><circle cx="12" cy="19" r="1.9"/><circle cx="19" cy="19" r="1.9"/>',
    x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.7-4.7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.3 2.9-5 6.5-5s6.5 1.7 6.5 5"/><path d="M15.5 4.6a3.5 3.5 0 010 6.8"/><path d="M17.5 15.3c2.4.7 4 2.2 4 4.7"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M9 7.5V6a2 2 0 012-2h2a2 2 0 012 2v1.5"/><path d="M3 13h18"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8.5v7"/><path d="M8.5 12h7"/>',
    badge: '<path d="M12 3l7 2.8v5.4c0 4.6-3.4 7.6-7 9.8-3.6-2.2-7-5.2-7-9.8V5.8z"/><path d="M9 11.6l2.1 2.1 4-4.3"/>',
    wallet: '<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/><circle cx="17" cy="14.5" r="1.4"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8z"/>',
    power: '<path d="M18.4 6.6a9 9 0 11-12.8 0"/><path d="M12 2.5v9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 1.8"/>',
    upload: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
    file: '<path d="M6.5 3.5h7.5l4.5 4.5v12a1 1 0 01-1 1h-11a1 1 0 01-1-1v-16a1 1 0 011-1z"/><path d="M14 3v5h5"/><path d="M9.5 13h5"/><path d="M9.5 16.5h5"/>',
    id: '<rect x="2.5" y="5" width="19" height="14.5" rx="2.5"/><circle cx="8" cy="10.5" r="2"/><path d="M5.5 16.5c.6-1.6 1.5-2.2 2.5-2.2s1.9.6 2.5 2.2"/><path d="M13.5 9.5h5"/><path d="M13.5 13h5"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    'eye-off': '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/><path d="M4 4l16 16"/>',
    trash: '<path d="M4.5 6.5h15"/><path d="M9.5 6.5V5A1.5 1.5 0 0111 3.5h2A1.5 1.5 0 0114.5 5v1.5"/><path d="M6.5 6.5l.8 13a1.5 1.5 0 001.5 1.4h6.4a1.5 1.5 0 001.5-1.4l.8-13"/><path d="M10 10.5v6"/><path d="M14 10.5v6"/>',
    edit: '<path d="M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z"/>',
    send: '<path d="M21.5 2.5L11 13"/><path d="M21.5 2.5L14.5 21l-3.5-8-8-3.5z"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.8l-5.3 2.9 1.1-5.9L3.5 9.7l5.9-.8z"/>',
    pin: '<path d="M12 21s-7-5.8-7-11a7 7 0 0114 0c0 5.2-7 11-7 11z"/><circle cx="12" cy="9.8" r="2.4"/>',
    banknote: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01"/><path d="M17.5 12h.01"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/><path d="M12 14.5v2.5"/>',
    camera: '<path d="M4 8.5h2.6l1.6-2.5h7.6l1.6 2.5H20a1.5 1.5 0 011.5 1.5v9a1.5 1.5 0 01-1.5 1.5H4A1.5 1.5 0 012.5 19v-9A1.5 1.5 0 014 8.5z"/><circle cx="12" cy="13.5" r="3.2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17"/><path d="M8.5 3v4"/><path d="M15.5 3v4"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
    chart: '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 22V12h6v10"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 010 18"/><path d="M12 3a14 14 0 000 18"/>',
    moon: '<path d="M20.5 14.2A8.5 8.5 0 119.8 3.5a7 7 0 0010.7 10.7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5"/><path d="M12 19v2.5"/><path d="M4.9 4.9l1.8 1.8"/><path d="M17.3 17.3l1.8 1.8"/><path d="M2.5 12H5"/><path d="M19 12h2.5"/><path d="M4.9 19.1l1.8-1.8"/><path d="M17.3 6.7l1.8-1.8"/>',
    sparkle: '<path d="M12 3.5l1.7 4.4 4.4 1.7-4.4 1.7L12 15.7l-1.7-4.4-4.4-1.7 4.4-1.7z"/><path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
    arrow: '<path d="M4.5 12h15"/><path d="M13 5.5l6.5 6.5-6.5 6.5"/>',
    bell: '<path d="M17.5 9.5a5.5 5.5 0 10-11 0c0 5.5-2.3 6.8-2.3 6.8h15.6s-2.3-1.3-2.3-6.8"/><path d="M10.2 19.5a2.2 2.2 0 003.6 0"/>',
    bookmark: '<path d="M7 3.5h10a1.5 1.5 0 011.5 1.5v15.5L12 16.2l-6.5 4.3V5A1.5 1.5 0 017 3.5z"/>',
    chev: '<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8.2h.01"/><path d="M12 11.5v5"/>',
    alert: '<path d="M10.4 4.2L2.6 17.6a1.9 1.9 0 001.6 2.9h15.6a1.9 1.9 0 001.6-2.9L13.6 4.2a1.9 1.9 0 00-3.2 0z"/><path d="M12 9.5v4"/><path d="M12 17h.01"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17.5l5-4.5 4 3 3.5-2.5 3.5 2.8"/>',
    video: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M10 9.2l4.5 2.8L10 14.8z"/><path d="M2.5 10.5h.01"/><path d="M21.5 10.5h.01"/>',
    map: '<path d="M9 3.5L3.5 5.5v15L9 18.5l6 2 5.5-2v-15L15 5.5z"/><path d="M9 3.5v15"/><path d="M15 5.5v15"/>',
  };

  function buildSprite() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('style', 'display:none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = Object.entries(P).map(([k, v]) =>
      `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
    document.body.appendChild(svg);
  }

  function refreshIcons(root) {
    (root || document).querySelectorAll('i[data-icon]').forEach(el => {
      const name = el.dataset.icon;
      if (!P[name]) return;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'ic');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = `<use href="#i-${name}"/>`;
      el.replaceWith(svg);
    });
  }

  function init() {
    buildSprite();
    refreshIcons();
    /* dynamic templates (card renders, slips, threads…) get icons too */
    new MutationObserver(muts => {
      muts.forEach(m => {
        m.addedNodes.forEach(n => {
          if (n.nodeType !== 1) return;
          if (n.matches('i[data-icon]')) refreshIcons(n.parentElement || undefined);
          else if (n.querySelector && n.querySelector('i[data-icon]')) refreshIcons(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { refreshIcons };
})();

/* bottom-bar MENU tab (data-menu) — the topnav becomes a glass dropdown under
   the header listing every working navigation; closes on outside tap / Esc */
document.addEventListener('click', (e) => {
  const mb = e.target.closest('[data-menu]');
  if (mb) document.body.classList.toggle('nav-open');
  else if (!e.target.closest('.topnav')) document.body.classList.remove('nav-open');
  const link = e.target.closest('.topnav a, .tabbar a');
  if (link) document.body.classList.remove('nav-open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.body.classList.remove('nav-open');
});

/* aurora orbs: soft animated glass background behind every page */
(function orbs() {
  const add = () => {
    if (document.querySelector('.orbs')) return;
    const d = document.createElement('div');
    d.className = 'orbs';
    d.innerHTML = '<span class="o1"></span><span class="o2"></span><span class="o3"></span>';
    document.body.prepend(d);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();

/* a11y (#37): skip-to-content link for keyboard users */
(function skipLink() {
  const add = () => {
    if (document.querySelector('.skip-link')) return;
    const a = document.createElement('a');
    a.className = 'skip-link';
    a.href = '#';
    a.textContent = 'SKIP TO CONTENT';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const main = document.querySelector('main') || document.body;
      main.setAttribute('tabindex', '-1');
      main.focus();
    });
    document.body.prepend(a);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();

/* ============================================================
   v5 · SHARED UI KIT (TPB_UI_KIT) — Phase-4 building blocks:
   · confirmBox(title, msg, okLabel, danger) → Promise<boolean>
     styled glass dialog, closes on outside click / Escape
   · busy(btn, on, label)  → loading state on any button
   · check(fields)         → form validation (toast + focus first bad)
   · emptyBox(icon, text)  → consistent empty-state HTML
   · fileOk(file, opts)    → file type + size validation
   ============================================================ */
const TPB_UI_KIT = (() => {
  const T9 = (k, d, v) => {
    const has = (typeof TPB_I18N !== 'undefined' && TPB_I18N.DICT && TPB_I18N.DICT[k]);
    return has ? TPB_I18N.t(k, v) : (d || k);
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- confirm dialog (returns a Promise<boolean>) ---- */
  let cfHost = null;
  function ensureHost() {
    if (cfHost) return cfHost;
    cfHost = document.createElement('div');
    cfHost.className = 'modal-overlay';
    cfHost.id = 'cfModal';
    cfHost.innerHTML = `<div class="modal cf-modal" role="alertdialog" aria-modal="true">
      <div class="cf-head"><i data-icon="alert"></i><h3 id="cfTitle"></h3></div>
      <p id="cfMsg"></p>
      <div class="btnrow">
        <button class="btn ghost" id="cfNo"></button>
        <button class="btn btn-red" id="cfYes"></button>
      </div></div>`;
    document.body.appendChild(cfHost);
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(cfHost);
    return cfHost;
  }
  function confirmBox(title, msg, okLabel, danger = true) {
    return new Promise((resolve) => {
      const h = ensureHost();
      h.querySelector('#cfTitle').textContent = title;
      h.querySelector('#cfMsg').textContent = msg;
      const yes = h.querySelector('#cfYes'), no = h.querySelector('#cfNo');
      yes.textContent = okLabel || T9('ui.confirm', 'CONFIRM');
      no.textContent = T9('ui.cancel', 'CANCEL');
      yes.className = 'btn ' + (danger ? 'btn-red' : 'primary');
      h.classList.add('open');
      yes.focus();
      const done = (v) => {
        h.classList.remove('open');
        yes.removeEventListener('click', onY); no.removeEventListener('click', onN);
        h.removeEventListener('click', onOv); document.removeEventListener('keydown', onKey);
        resolve(v);
      };
      const onY = () => done(true), onN = () => done(false);
      const onOv = (e) => { if (e.target === h) done(false); };
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      yes.addEventListener('click', onY); no.addEventListener('click', onN);
      h.addEventListener('click', onOv); document.addEventListener('keydown', onKey);
    });
  }

  /* ---- loading state on any button (keeps width, shows spinner dots) ---- */
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) {
      if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add('is-busy');
      btn.innerHTML = `<span class="spinner"></span>${esc(label || T9('ui.working', 'WORKING…'))}`;
    } else {
      btn.disabled = false;
      btn.classList.remove('is-busy');
      if (btn.dataset.origLabel) btn.innerHTML = btn.dataset.origLabel;
    }
  }

  /* ---- validation: check([{el, test, msg}]) → boolean (toasts + focuses) ---- */
  function check(fields) {
    for (const f of fields) {
      const el = f.el;
      const v = el ? String(el.value || '').trim() : '';
      const bad = f.test ? !f.test(v, el) : !v;
      el && el.classList.toggle('invalid', !!bad);
      if (bad) {
        const lbl = el && el.closest('.fld') && el.closest('.fld').querySelector('label')
          ? el.closest('.fld').querySelector('label').textContent.trim() : '';
        toast(f.msg || T9('ui.needField', lbl ? lbl + ' is required' : 'Please fill in the required field.', { a: lbl }), 'warn');
        if (el) { el.focus(); el.addEventListener('input', () => el.classList.remove('invalid'), { once: true }); }
        return false;
      }
    }
    return true;
  }

  /* ---- consistent empty state ---- */
  function emptyBox(icon, text) {
    return `<div class="empty-kit"><i data-icon="${icon || 'info'}"></i><span>${esc(text)}</span></div>`;
  }

  /* ---- file validation: { maxMB, accept:['image/','application/pdf'] } ---- */
  function fileOk(file, opts = {}) {
    const maxMB = opts.maxMB || 2.2;
    if (file.size > maxMB * 1024 * 1024) {
      toast(T9('ui.fileBig', 'File is too large — maximum ' + maxMB + ' MB.', { a: String(maxMB) }), 'warn');
      return false;
    }
    const ok = (opts.accept || ['image/', 'application/pdf']).some(t => (file.type || '').startsWith(t)
      || (t === '.pdf' && /\.pdf$/i.test(file.name)));
    if (!ok) { toast(T9('ui.fileType', 'File type not supported — use JPG, PNG or PDF.'), 'warn'); return false; }
    return true;
  }

  return { confirmBox, busy, check, emptyBox, fileOk };
})();
/* global alias so page scripts can call confirmBox(...) directly */
function confirmBox(title, msg, okLabel, danger) {
  return TPB_UI_KIT.confirmBox(title, msg, okLabel, danger);
}
