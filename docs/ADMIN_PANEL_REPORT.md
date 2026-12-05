# TutorPoint Bangladesh — Admin Panel Report (Task 03 · v2 redesign)

**Scope:** FRONTEND-ONLY admin panel. No backend, database, API or real
authentication. Live data (tuition posts, applications, notifications) is read
from the on-device demo store; users, verifications, payments, tickets,
reviews and analytics are clearly-labeled demonstration data.

**Task 03 goal:** rebuild the admin section so it shares the exact
guardian/teacher design language, with zero overlapping components or
duplicated options, every page and function verified working, and the missing
options added.

---

## 1. What changed in v2

### 1.1 One design system, zero overlap

The v1 panel used a fixed sidebar shell — a different design language from
the public site. v2 replaces it with the **public guardian/teacher chrome**,
reused verbatim from `style.css` + `glass.css` + `theme.css`:

| Component | Reused from the public site |
|---|---|
| Header | floating glass `.topbar` (sticky, rounded, brand with logo image) |
| Navigation | `.topnav` chips (icon + label + live badge) |
| Top-right cluster | `.top-right` with `.bell-btn` bell + `.me-chip` avatar + `.me-menu` dropdown |
| Mobile | bottom `.tabbar` (6 slots + MENU → glass dropdown) |
| Stats | `.panel.stats-strip` with `.tstat` chips (live counts + clock) |
| Alerts | `.alertstrip` (moderation-queue summary + OPEN QUEUE action) |
| Content | `.panel` / `.panel-head` / `.tabs` / `.badge` / `.lvl` / `.mini-btn` / `.btn` / modals / toasts |
| Footer | `.statusbar` with ● LIVE |

`admin/assets/admin-style.css` v2.0 **no longer re-styles any public class**;
it only adds `adm-`-prefixed widgets (KPI cards, admin tables, filter rows,
redacted doc mock, ticket thread, login card). Admin pages set
`html[data-app="admin"]`, and `common.js` skips the public bell/bookmark/
profile injection on admin pages — each section keeps its own top-right
options with no dead buttons and no overlap.

### 1.2 Restructured navigation (no duplicated options)

- One topnav chip per page (13 chips): Dashboard, Users, Tuitions,
  Applications, Verification, Payments, Messages, Notifications, Support,
  Reviews, Reports, Logs, Settings.
- Views inside a page stay in the page's own `.tabs` row (Pending / Approved /
  Rejected / Completed / role tabs / payments views) — **chip = page, tab =
  view**, so every option exists exactly once.
- Live pending-work badges on the Tuitions, Applications, Verification,
  Payments and Support chips; the bell shows the total.
- The avatar menu holds Admin Profile · Activity Logs · Support Center ·
  Back to Website · Logout plus the theme/language switchers (the same
  pattern as the public profile cluster).
- Mobile: HOME / USERS / POSTS / APPS / PAY tab bar + MENU tab opening the
  full chip list as a glass dropdown.

### 1.3 Options added in v2

- **CSV export on Users** (current filtered list) and **on Activity Logs** —
  joining Payments/Reports which already had export UI.
- **Live stats strip** (staff, role, posts, pending, verify, tickets,
  refunds, clock) on every admin page.
- **Moderation-queue alert strip** with counts + OPEN QUEUE deep link, and an
  "ALL CLEAR" state when nothing is pending.
- **Bell badge** with the total pending-work count across the five queues.
- Profile dropdown with quick links + theme/language switchers on every page.

### 1.4 Bugs found and fixed during the v2 pass

1. **Static i18n keys baked raw** — `TPB_I18N.init()` ran before the admin
   dictionary merged; `admin-i18n.js` now re-applies after the merge (fixed
   raw `ad.*` strings on the login page and static page texts).
2. **`window.TPB_STORE` guard always false** — the store is a `const`, so
   pending-post/application counts silently read 0 everywhere; guards now use
   `typeof TPB_STORE !== 'undefined'`.
3. **Badge alias mismatch** — chips keyed `pendPosts`/`pendApps` vs counts
   keys `pendingPosts`/`pendingApps`; alias map added.
4. **Invalid sprite icons** — the sidebar/topbar used icon names that don't
   exist in the shared SVG sprite (shield, layers, inbox, zap, flag, list,
   life, settings, wrench, logout, arrow-left) and rendered blank; all
   replaced with real sprite icons.
5. **Numeric application IDs crashed the applications table** —
   `(a.id || '').slice` → `String(a.id || '').slice`.
6. **String-or-array post fields crashed the tuitions table** — joins now
   normalize via `arr()` (legacy seeds store strings).
7. **Unstyled `.btn.danger`** (settings logout) → `.btn.btn-red`; duplicate
   `modeSeg`/`langSeg` IDs on settings → class-only segs bound centrally.
8. **Topbar wrap** — 13 chips pushed the bell/avatar cluster to the bottom
   row; the cluster is now pinned to the brand row and chips wrap below.

## 2. Files

| File | Version | Purpose |
|---|---|---|
| `admin/login.html` | v2 | Admin sign-in (validation, show/hide, remember email, demo disclosure) |
| `admin/dashboard.html` | v2 | 10 KPIs, 4 charts, recent posts/users/admin activity, quick moderation |
| `admin/users.html` | v2 | Role tabs, search/filters, suspend (two-click arm), reactivate, reported view, CSV |
| `admin/tuitions.html` | v2 | Live moderation tabs + filters, detail modal, approve/reject/info with note |
| `admin/applications.html` | v2 | Live application views, teacher profile overlay, advisory final review |
| `admin/verification.html` | v2 | Role queues, redacted doc reveal (logged), approve/reject/re-upload, history |
| `admin/payments.html` | v2 | KPIs, method filter, invoice preview, refund marking, reports + CSV/PDF |
| `admin/support.html` | v2 | Ticket queue, reply, internal notes, agent assignment, status management |
| `admin/messages.html` | v2 | Read-only thread monitor + flagging (empty state when no threads) |
| `admin/notifications.html` | v2 | Broadcast composer → real demo-store notifications + history |
| `admin/reviews.html` | v2 | Review oversight, flagging, flagged-only view |
| `admin/reports.html` | v2 | Six report tables, monthly chart, date filter, CSV |
| `admin/logs.html` | v2 | Admin action log + CSV + clear |
| `admin/settings.html` | v2 | Profile, notification prefs, theme/language, security disclosure, demo config |
| `admin/assets/admin-core.js` | v2.1 | Shell (topbar/chips/tabbar/strip/alert/statusbar), helpers, modal/CSV/chart wrappers |
| `admin/assets/admin-data.js` | v1.2 | Isolated demo layer (`tpb_admin_v1`) + mutators + live counters |
| `admin/assets/admin-i18n.js` | v1.3 | Admin EN/বাংলা dictionary merged into the shared engine (+ re-apply fix) |
| `admin/assets/admin-style.css` | v2.0 | `adm-`-prefixed widgets only — no public class is re-styled |
| `assets/common.js` | v3.1 | `html[data-app="admin"]` guard (public dropdowns stay public-only) |
| All `*.html` | — | `data-app="admin"` boot flag, asset version bumps |

## 3. Verification (browser-automated E2E, this pass)

- **Login:** invalid → inline errors; valid → redirect; already-signed-in →
  straight to panel; logout clears flag → login. ✓
- **Shell on all 13 pages:** topbar + 13 chips + badges, stats strip values,
  alert strip (queue counts / ALL CLEAR), statusbar totals, 0 unreplaced
  icons, **0 console errors**. ✓
- **Live moderation loop (two tabs):** guardian post → `PENDING` (hidden from
  the teacher board) → admin chip/bell/alert update → approve with note →
  `APPROVED` → visible via `visiblePosts()` → guardian notified → approval
  history written. ✓
- **Users:** search, two-click suspend arm, reactivate, reported filter, CSV
  click. ✓
- **Verification:** authorized reveal (logged) ×2, approve → queue 6→5. ✓
- **Support:** reply sent, thread updated, status → OPEN. ✓
- **Notifications:** broadcast delivered to real demo-store recipients
  (`nt.broadcast`) + history row. ✓
- **Applications:** advisory review CLEARED with note (numeric-ID crash
  fixed). ✓
- **Reviews:** flagging + flagged-only view. ✓
- **Payments:** refund marking, 22-row table, reports charts. ✓
- **Reports:** date filter, chart, CSV. ✓
- **Themes:** sci-fi → dark → light cycle with chart rebuild + seg sync;
  **English → বাংলা** full reload (title, chips, strip, alert, tabs). ✓
- **Profile menu:** open, option list, outside-click close, logout. ✓
- **Mobile 375 px:** no horizontal scroll, 6-slot tabbar, MENU glass dropdown
  with 13 links, tables scroll inside their wrappers. ✓
- **Public regressions:** 11 public pages re-crawled signed-in — 0 errors,
  public bell/bookmark/profile dropdowns intact. ✓

## 4. Known limitations (unchanged)

- Frontend demonstration only — the admin "session" is a sessionStorage flag
  and protects nothing; real auth arrives with the backend.
- Users, verifications, payments, tickets, reviews and analytics are
  generated demo data; contact details are placeholders.
- Document previews are mock cards; CSV/PDF export is client-side only.
- Broadcast push, server-side aggregation and per-document authorization are
  backend work (see Task 02 report §7 for the integration list).

## 5. Follow-up update (Dec 4, 2026) — logo unification + live user tickets

- **Admin login logo:** the generic `badge` icon on `admin/login.html` was
  replaced with the same `assets/logo.png` brand mark used across the users
  section (Guardians / Teachers / Students), the public site and the panel
  topbars — one mark on every page of the website, web app and admin panel
  (the PDF payment slip now carries it too). Verified: image loads (256 px)
  on the login card in all three themes.
- **Live user tickets in the Support Center:** tickets filed by normal users
  on the new site `support.html` (bug / feature / account / payment /
  classroom / other, with optional technical details) now surface in
  `admin/support.html` as `LIVE USER TICKET` rows read from `TPB_STORE`
  (same pattern as tuition posts). Admin reply / status / assignment write
  back through `TPB_ADMIN.live*()` helpers, so the user sees the answer on
  their Support page instantly and gets a notification (`nt.ticketReply`).
  The Support badge counts live tickets (`4 demo + 1 live = 5` verified).
- **Re-tested:** admin login → Support Center shows the live BUG ticket from
  "Nusrat Jahan · GUARDIAN" → reply delivered → user side shows ANSWERED +
  DEV TEAM REPLY + bell notification. All admin pages reload clean (0
  console errors, `admin-data.js v1.3`).
