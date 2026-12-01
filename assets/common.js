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

/* toast notifications */
function toast(msg, type = 'ok', ms = 3800) {
  let box = document.querySelector('.toasts');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toasts';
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
    /* v3.6: topbar right cluster = notifications bell + profile chip (beside logo & title).
       theme / language moved OUT of the navbar into the PROFILE preferences panel */
    const tr = document.createElement('div');
    tr.className = 'top-right';
    tr.innerHTML =
      '<a class="bell-btn" href="notifications.html" title="NOTIFICATIONS" data-i18n-title="nav.notifs">' +
      '<i data-icon="bell"></i><span class="navbadge" data-notifbadge></span></a>';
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

  /* profile chip into the top-right cluster (deferred: auth.js/store.js load after common.js) */
  setTimeout(() => {
    if (!topbar) return;
    const host = topbar.querySelector('.top-right');
    if (!host || host.querySelector('.me-chip')) return;
    if (typeof TPB_AUTH === 'undefined' || !TPB_AUTH.isAuthed()) return;
    const p = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.profile(TPB_AUTH.name()) : {};
    const chip = document.createElement('a');
    chip.className = 'me-chip';
    chip.href = 'profile.html';
    chip.title = 'MY PROFILE';
    chip.innerHTML =
      '<span class="me-av">' + (p.photo ? `<img src="${p.photo}" alt="">` : (TPB_AUTH.name() || '?').charAt(0)) + '</span>' +
      '<span class="me-nm">' + TPB_AUTH.name() + '</span>';
    host.appendChild(chip);
  }, 0);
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

/* mobile menu (topnav becomes a glass dropdown under the header) */
document.addEventListener('click', (e) => {
  const mb = e.target.closest('[data-menu]');
  if (mb) document.body.classList.toggle('nav-open');
  const link = e.target.closest('.topnav a, .tabbar a');
  if (link) document.body.classList.remove('nav-open');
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
