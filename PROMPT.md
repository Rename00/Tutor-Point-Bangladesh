# PROMPT — TutorPoint Bangladesh UI

> The exact prompt used to generate this user interface (adapted from the
> uploaded NIDS SOC-console design). Paste it into any AI coding assistant to
> regenerate or extend the site.

---

## The Prompt

```
Build "TutorPoint Bangladesh" (টিউটরপয়েন্ট বাংলাদেশ) — a tutor-booking
platform for Bangladeshi students and guardians — as a static multi-page
website with plain HTML, CSS and vanilla JavaScript (no build step, no
frameworks). Copy the visual language and page architecture of a dark
sci-fi dashboard (phosphor-green on black) and adapt it to an education
product. IMPORTANT: all naming must be education-friendly — no
cybersecurity terms anywhere (no "radar", "ops", "sentinel", "console",
"ops center"); the brand is simply TUTORPOINT.

### Entry flow (splash + login, UI-only auth)

- When the site URL is opened, show a full-screen SPLASH first: a
  responsive logo (pulsing "TP" brand mark, gradient TUTORPOINT wordmark,
  monospaced tagline, thin green loading bar) for ~2.2 seconds, all sizes
  in clamp() so it scales from phones to desktops.
- After the splash, NEW users are taken to login.html and must sign in
  before using the site; returning users (mock session flag) see the
  landing page. Protected pages redirect new visitors to login.html.
- login.html — auth screen in the same design: corner-bracket panel with
  the brand header, a CONTINUE AS role picker (◆ GUARDIAN / ✦ TUTOR — the
  chosen role is stored in the session and shown in every topbar), two
  tabs (SIGN IN / CREATE ACCOUNT), email (Gmail) + password fields with
  validation, "AUTHENTICATING…" button state, then redirect into the site.
  A divider "OR CONTINUE WITH" and two social buttons with inline SVG
  logos: Google (multicolor G) and Facebook (blue f). The auth system is
  UI-only for now — a mock sessionStorage flag gates the pages; the real
  OAuth/password backend is connected later. Signed-in pages show the user
  name + role in the topbar, an unread-messages pill on ✉ MESSAGES, and a
  ⏻ SIGN OUT link that clears the mock session.

### Roles & workflow (realtime store — no demo data)

Posting tuition is GUARDIAN-ONLY — teachers cannot post; they can only
find tuitions on the board and apply. There is NO demo/seed data: the
tuition board, applications, conversations and messages all start EMPTY
and fill only with real actions (empty states guide the first post /
first application). State lives in localStorage via assets/store.js and
every page re-renders LIVE when it changes:
- store.js publishes a revision on every real change; other tabs are
  notified via BroadcastChannel('tpb_sync'), the window 'storage' event
  and a 1.5s revision-poll fallback, so all open tabs stay in sync
  instantly (writes that change nothing publish nothing — no echo loops).
- Try it: sign in as a guardian in one tab/window and as a tutor in
  another — the tutor's apply lands in the guardian's APPROVALS console
  without a reload; the guardian's approval flips the tutor's board
  button to ✉ OPEN CHAT and unlocks the thread; chat messages appear on
  the other side instantly (no canned demo replies — both sides are real).

The two sides:
1. GUARDIAN posts a tuition on post-tuition.html (page + nav + landing
   card are hidden behind a GUARDIANS-ONLY deny gate for tutor accounts) —
   the post appears live on the FIND TUITIONS board for tutors.
2. TUTOR finds tuitions on the board and applies (modal: name, phone +880,
   expected pay, days/week, note). The application is PENDING and a locked
   chat thread opens with an intro message from the tutor. On the board,
   guardians see "✦ TEACHERS APPLY FOR THIS POST" instead of an apply
   button.
3. GUARDIAN opens the APPROVALS console (approvals.html — guardian-only
   nav link with a pending-count pill): every pending application with
   tutor, post, expected pay, days and applied time, plus ✓ APPROVE ·
   UNLOCK CHAT / ✗ REJECT buttons and a DECIDED list (approved rows carry
   a ✉ OPEN CHAT button that deep-links to the thread). Approving COMMITS
   the chat: the thread unlocks and a system message notes the approval.
   Inline approve also remains on MY TUITION POSTS (post-tuition.html)
   and inside pending chat threads.
4. Both sides chat on chat.html (realtime, read receipts + unread
   badges). Guardians can also contact any teacher directly from
   tutors.html (✉ CONTACT — no approval needed that way), and book free
   demo classes. Tutor nav = FIND TUITIONS / MESSAGES / MY DASHBOARD;
   guardian nav adds FIND TUTORS / POST TUITION / APPROVALS. The landing
   OPEN TUITIONS counter is live (real board size).

### Pages (plain files, relative links)

1. index.html — landing page:
   centered hero with huge gradient-clipped title "TUTORPOINT" (cyan → white →
   green), monospaced tagline "SMART TUTOR NETWORK · BANGLADESH ·
   টিউটরপয়েন্ট বাংলাদেশ", role-aware portal cards — guardians see FIND TUTORS
   (cyan), FIND TUITIONS (amber), POST TUITION (green), MY DASHBOARD (cyan);
   teachers see FIND TUITIONS (with teacher copy) and MY DASHBOARD — with
   glowing hover lift and an outline button ("BROWSE TUTORS →" /
   "BROWSE TUITIONS →" / "POST A TUITION →" / "OPEN MY DASHBOARD →"), an
   animated stat row (12,842+ tutors, 58 subjects, 64 districts, 4,218+
   open tuitions, 327 demos today) counting up on load, and a subject chip
   strip (Mathematics, Physics, Chemistry, Biology, English, ICT, Bangla,
   Accounting, IELTS, Admission, Higher Math).

2. tutors.html — "Find Tutors" directory (GUARDIANS ONLY — teacher accounts
   get a deny gate): sticky topbar (nav: FIND TUTORS [active] / FIND
   TUITIONS / POST TUITION / APPROVALS / MESSAGES / MY DASHBOARD / SIGN OUT
   — guardian links hidden on tutor accounts, logged-in name + role + live
   stats), then a 2-column grid. Left column = SEARCH FILTERS panel: text search
   (name/university), selects for Subject, Class/Level (Class 1-5, 6-8,
   SSC, HSC, Admission, IELTS), District (Dhaka, Chattogram, Sylhet,
   Khulna, Rajshahi), Medium (Bangla, English Version, Cambridge), tutor
   gender, an hourly-rate range slider (৳300–1000 with live label), a
   "verified tutors only" checkbox and a sort select; plus a TOP RATED
   list (#1–#5). Right column = results: responsive tutor card grid
   (initials avatar in green/cyan/amber, name with ✓ VERIFIED badge,
   university · department, ৳ rate per hour, ★ rating with review count,
   subject + class chips, city / medium / experience meta row, button row:
   "⚡ BOOK DEMO" + "✉ CONTACT") and a LIVE ACTIVITY panel — a scrolling
   monospaced log that prints boot lines and every booking as
   [BOOK]/[SMS] entries. Booking opens a modal (tutor summary, student
   name, guardian phone +880, preferred slot, payment method:
   bKash/Nagad/Rocket/Cash) that validates required fields, then shows a
   toast, logs to the activity feed, increments the statusbar demo
   counter and disables the card button as "✓ DEMO REQUESTED". ✉ CONTACT
   creates an open chat thread with that teacher (intro message from the
   guardian) and jumps to chat.html.

3. dashboard.html — "My Dashboard" student progress center:
   same topbar (logged-in chip, stats: learned hours / study streak /
   December spend / clock), an amber alert strip announcing the next
   confirmed session with place + reminder note, then a 3-column grid:
   · left — ACTIVITY FEED with ALL/SESSIONS/NOTICES tabs and bordered
     feed cards (completed session, new tutor match, payment reminder,
     goal update, review published);
   · center — Chart.js charts on dark theme (line: sessions this week
     SAT→FRI; doughnut: subject hours; bar: monthly tuition fee ৳) plus an
     UPCOMING SESSIONS table (sticky header, time/subject/tutor/mode/fee/
     status badges, rows clickable → modal with a detail grid and
     reschedule/close buttons);
   · right — an SVG half-circle DECEMBER GOAL meter (gradient arc,
     animated needle, score /100, level EXCELLENT/ON TRACK/BEHIND,
     per-subject chips), a SYLLABUS PROGRESS panel with striped animated
   progress bars per subject, a TOP TUTORS ranked list and QUICK
   ACTIONS (Book demo, Progress report, Switch to tutor mode → opens
   tuitions.html).
   Footer statusbar with totals and "● LIVE".

4. tuitions.html — "Find Tuitions" board (teachers find + apply; guardians
   browse and see "✦ TEACHERS APPLY FOR THIS POST" instead of the apply
   button): sticky topbar (nav: FIND TUTORS / FIND TUITIONS [active] /
   POST TUITION / APPROVALS / MESSAGES / MY DASHBOARD / SIGN OUT, logged-in
   name + role + stats: posts live / new 48h / clock), then a 2-column grid.
   Left column = SEARCH FILTERS panel: text search (post/guardian/area),
   selects for Subject, Class/Level (Class 1-5, 6-8, SSC, HSC, Admission,
   IELTS, University), District (+ Online), Medium, Tuition Type
   (Home/Online), a MIN MONTHLY PAY range slider (৳2,000–15,000 with live
   "≥ ৳X/mo" label), a "verified guardians only" checkbox and a sort select
   (Best match / Newest / Pay high→low / Pay low→high); plus a TOP MATCHES
   list (#1–#5 by match score) and a MY APPLICATIONS panel (teacher side:
   each sent application with a PENDING/APPROVED/REJECTED badge and a
   ✉ CHAT button once approved). Right column = results: responsive
   tuition-card grid (initials guardian avatar in green/cyan/amber, post
   title with ✓ VERIFIED-guardian badge, guardian line, big MATCH % badge —
   green ≥90, cyan ≥80, dim below — subject + class + type chips, meta row
   with amber ৳ pay/mo, area, days/week, posted time, guardian gender
   preference) and a LIVE ACTIVITY panel logging [APPLY]/[WAIT] entries.
   Card buttons reflect application state (teacher accounts): APPLY NOW →
   ⏳ PENDING APPROVAL… (disabled) → ✉ OPEN CHAT WITH GUARDIAN (approved)
   or ✗ APPLICATION DECLINED. Applying opens a modal (post summary,
   guardian, location, offered pay; tutor name prefilled from session,
   phone +880, expected pay, days/week, optional note) that validates
   required fields, then shows a toast, logs the application, records it
   in the store, opens a pending chat thread and updates the statusbar
   APPLICATIONS SENT counter. Posts created by guardians on
   post-tuition.html appear on this board automatically. Statusbar:
   TUITIONS / NEW 48H / APPLICATIONS SENT / "● LIVE".

5. post-tuition.html — GUARDIANS ONLY (tutors hitting the URL get a red
   GUARDIANS-ONLY deny gate pointing to the board):
   same topbar (POST TUITION [active]). Left column = POST A TUITION form:
   guardian name (prefilled from session), phone +880, district + area,
   class/level, subject checkboxes (10 subjects, live "N selected"),
   medium, tuition type, days/week, monthly pay ৳ and tutor preference;
   validation (name, phone, ≥1 subject, pay ≥ ৳500) then the post goes
   live on the FIND TUITIONS board with a toast. Right column = MY
   TUITION POSTS panel: every post of this guardian with its meta row and
   the applications received under it (tutor name, expected pay, days,
   applied time, status badge; APPROVE / REJECT buttons on pending ones).
   Approving sets the application APPROVED, unlocks the chat thread with
   that tutor and seeds their reply; rejecting marks it REJECTED. A
   NEED TEACHERS NOW? panel links to tutors.html. Statusbar: MY POSTS /
   APPLICATIONS RECEIVED / "● LIVE".

6. approvals.html — guardian approval console (GUARDIANS ONLY; tutors get
   the deny gate): same topbar (APPROVALS [active] with a pending-count
   pill in the nav). Left column = APPROVAL CONSOLE stats (PENDING /
   APPROVED — CHAT UNLOCKED / REJECTED counts), a HOW IT WORKS 4-step list
   (post → teachers apply → approve unlocks chat → chat & hire) and a
   MY POSTS & NEW POST link. Right column = PENDING REQUESTS panel — one
   row per pending application (initials avatar, tutor name with ⏳ PENDING
   badge, "applied for <post>" with YOUR POST / posted-by marker, expected
   pay, days/week, applied time, buttons ✓ APPROVE · UNLOCK CHAT and
   ✗ REJECT) — plus a DECIDED panel (approved rows with ✓ APPROVED badge
   and ✉ OPEN CHAT button; rejected rows dimmed red). Approving commits
   the chat: thread unlocks and the tutor receives a notification message.
   Statusbar: PENDING / APPROVED / REJECTED / "APPROVAL UNLOCKS CHAT" /
   "● LIVE".

7. chat.html — guardian ↔ tutor messaging (approval-gated):
   same topbar (MESSAGES [active] with unread pill). 2-column grid: left
   = CONVERSATIONS panel (thread cards: initials avatar, other party name,
   OPEN/PENDING badge, post title or "direct contact", last-message
   preview, time, amber unread count); right = CHAT panel with a chat
   head (avatar, name, "re: <post>" · role · status), a message area with
   chat bubbles (mine right green, theirs left cyan, YOU/TUTOR/GUARDIAN +
   time labels), and an input row (text + ⚡ SEND, Enter to send).
   Pending threads are locked for the tutor (🔒 banner: "chat unlocks when
   the guardian approves your application"); the guardian instead sees an
   amber banner with a ✓ APPROVE & UNLOCK button that approves inline.
   Sending a message shows a "TUTOR/GUARDIAN is typing…" indicator then a
   canned demo reply after ~1.5s. Statusbar: CONVERSATIONS / MESSAGES /
   "DEMO · MESSAGES STAY ON THIS DEVICE" / "● LIVE".

### Design system (from the NIDS console files)

- Palette: --bg #030807, --bg2 #061410, panel rgba(8,24,18,.82),
  --line #0e3a2a, --green #3ddc84 (primary), --green-soft #71f2ab,
  --cyan #39c6ff (tutors portal), --amber #ffd21f (warnings/fees),
  --red #ff2e4c (alert accents), --text #cfe8d9, --dim #6f8f7d.
- Background: black with two soft radial glows (green top-right, cyan
  bottom-left) + a fixed 42px grid overlay + subtle CRT scanlines overlay.
- Fonts: Orbitron for display/headers, Rajdhani for UI text, Share Tech Mono
  for labels, values, tables, logs (Google Fonts, monospace fallbacks).
- Panels: translucent cards with 1px green-tinted borders, inner glow, and
  14px green corner brackets (::before/::after); panel headers with glowing
  uppercase title + right-aligned dim note; tabs as small mono buttons with
  filled active state.
- Glow language: text-shadow on headings, pulsing brand mark, blinking dots,
  hover box-shadows, gradient progress fills.
- Components: badges, chips, level badges (confirmed/pending/done), range
  sliders with rotated square thumbs, dark inputs/selects, mini buttons,
  primary glowing buttons, toasts (bottom-right, auto-dismiss), modal with
  overlay + Escape/backdrop close, sticky-header tables, monospaced log.

### Bangladesh-specific content rules

Currency in ৳ (taka) with "Tk" fallback; phone format +880; cities Dhaka,
Chattogram, Sylhet, Khulna, Rajshahi; curriculum levels NCTB Class 1–8, SSC,
HSC, university Admission, IELTS; media Bangla / English Version / English
(Cambridge); universities BUET, Dhaka University, RUET, NSU, SUST, CUET,
Jahangirnagar, BUP, Khulna University; payments bKash, Nagad, Rocket, cash;
week Sat→Fri with Friday in the chart; first demo class always free.

### Data & behavior

All data as JS arrays (12 realistic tutors with name, university, subjects,
classes, city, medium, gender, ৳rate, rating, reviews, verified, experience;
14 open tuition posts with title, guardian, verified flag, area, district,
classes, subjects, medium, home/online type, ৳ pay/month, days/week, gender
preference, posted time, match score; 6 upcoming sessions; 5 feed items;
weekly/subject/monthly chart data). The two-sided workflow (posts created
by guardians, tutor applications with PENDING/APPROVED/REJECTED status,
chat threads and messages) lives in localStorage via assets/store.js —
keys tpb_posts / tpb_apps / tpb_threads / tpb_msgs — with a first-visit
demo seed so every screen has life; clear the keys or use a fresh profile
to reset the demo. Filtering, sorting, search, booking, applying,
approving, chat, tabs, modals, toasts, counters, gauge needle, the splash
timer and the mock auth flow all work with vanilla JS (Chart.js vendored
locally at vendor/chart.umd.min.js — no CDN dependency for JS).

### Quality bar

Fully responsive: fluid clamp() typography, grids collapsing to one column
≤820px (charts column first on tablets), tables inside overflow-x wrappers,
no horizontal overflow at 375px. Semantic HTML, viewport meta, visible focus
states, keyboard-closable modals, user content escaped before rendering,
alt-free decorative glyphs. Files:
index.html, login.html, tutors.html, tuitions.html, post-tuition.html,
chat.html, dashboard.html, assets/style.css, assets/common.js,
assets/auth.js, assets/store.js, assets/tutors.js, assets/tuitions.js,
assets/post-tuition.js, assets/chat.js, assets/dashboard.js,
vendor/chart.umd.min.js.
```

---

## Design provenance (what was borrowed from the uploaded files)

| Element | Source file | How it appears here |
|---|---|---|
| Phosphor-green token palette (`#3ddc84` on `#030807`) | `ids.css` `:root` | reused verbatim in `assets/style.css` |
| Radial glows + 42px grid overlay + scanlines | `ids.css` body/`.scanlines` | reused verbatim |
| Sticky topbar with pulsing brand mark, mono sub-label, right stats | `ids.css`/`attacker.css` | reused; brand mark now "TP" |
| Corner-bracket panels + glowing panel heads | `ids.css` `.panel` | reused for every section incl. the auth panel |
| 3-column grid with breakpoint collapse | `ids.css` `.grid` | dashboard.html |
| Feed cards with colored left edge + slide-in | `ids.css` `.fcard` | activity feed |
| SVG gauge (gradient arc + needle + level text) | `ids.html` | December goal meter |
| Sticky-header mono tables | `ids.css` `.inspector` | upcoming sessions |
| Monospaced log with `[time]`-prefixed lines | `attacker.css` `.console` | live activity (bookings) |
| Two glowing portal cards + outline buttons | `index.html` `.card` | FIND TUTORS / MY DASHBOARD cards |
| Range slider with rotated thumb | `attacker.css` | hourly-rate filter |
| Statusbar footer with `● LIVE` indicator | both dashboards | both sub-pages |

## Entry, roles & workflow

```
open URL ──► splash (responsive TP logo, ~2.2s) ──┬─► new user ──► login.html
                                                 └─► signed in ──► index.html
login.html ─► pick role (◆ GUARDIAN / ✦ TUTOR)
            ─► SIGN IN (email+password) ────────────────► enter
            ─► CREATE ACCOUNT ──────────────────────────► enter
            ─► Google / Facebook buttons ───────────────► enter (UI demo)
protected pages ─► redirect to login if no session
⏻ SIGN OUT ─► clears mock session ─► login.html

GUARDIAN side:  POST TUITION (form) ──► post live on FIND TUITIONS board
                APPROVALS console ◄── teacher applications
                    ✓ APPROVE · UNLOCK CHAT   /   ✗ REJECT
                (also inline on MY TUITION POSTS + pending chat threads)
                FIND TUTORS ──► ⚡ BOOK DEMO  or  ✉ CONTACT (chat opens)
TUTOR side:     FIND TUITIONS ──► ⚡ APPLY ──► ⏳ PENDING
                guardian approves ──► ✉ OPEN CHAT WITH GUARDIAN
                (cannot post tuition — POST TUITION page + nav are
                 guardian-only; wrong-role visits get a deny gate)
CHAT:           pending thread = locked for tutor (banner) · guardian can
                ✓ APPROVE & UNLOCK inline · open thread = free messaging
```
The mock session is `sessionStorage.tpb_auth` + `tpb_role`; workflow data
(posts, applications, threads, messages) is `localStorage.tpb_*` with no
demo content — it fills with real actions only, and every tab re-renders
in realtime on each change (BroadcastChannel + storage events + rev
poll). Replace `assets/auth.js` + the inline login script with your real
OAuth / password backend, and `assets/store.js` with real API calls
(keep the onChange subscription shape) when ready — no other file needs
to change.

## File tree

```
tutor-point/
├── index.html            landing portal (splash + role-aware portals)
├── login.html            role picker + sign in / create account / social (UI)
├── tutors.html           find tutors (GUARDIANS ONLY: filters + booking + contact)
├── tuitions.html         find tuitions (teachers find + apply; guardians browse)
├── post-tuition.html     GUARDIANS ONLY: post tuition + my posts + approve
├── approvals.html        GUARDIANS ONLY: approval console → unlocks chat
├── chat.html             guardian ↔ tutor chat (approval-gated)
├── dashboard.html        my dashboard (charts + goal meter + schedule)
├── assets/
│   ├── style.css         shared design system (+ splash/auth/chat/approval styles)
│   ├── common.js         clock, toasts, counters, modals, ৳, deny-gate helper
│   ├── auth.js           mock session + role, splash timer, guards, badges, role gating
│   ├── store.js          realtime store: posts, applications, threads, approveApp(), cross-tab sync
│   ├── tutors.js         tutor data, filtering, booking, contact, log (guardian)
│   ├── tuitions.js       tuition board, filters, matching, apply flow (teacher)
│   ├── post-tuition.js   post form, my posts, approve / reject (guardian)
│   ├── approvals.js      approval console rows + approve/reject actions (guardian)
│   ├── chat.js           threads, bubbles, approval gate, demo replies
│   └── dashboard.js      charts, goal meter, feed, sessions table
├── vendor/
│   └── chart.umd.min.js  Chart.js (vendored, offline)
└── PROMPT.md             this file
```

> Note: fonts load from Google Fonts like the original design; without
> internet the pages fall back to system monospace/sans fonts.

## Design system v2 — NEON upgrade layer (assets/neon.css)

On top of the phosphor-green base theme, every page loads `assets/neon.css`
(AFTER style.css — pure additive cascade, no markup/logic changes):
deep-space blue-black background with drifting aurora clouds and a
perspective grid floor; glassmorphism surfaces (blur + saturation) on
panels, cards, nav, modals and toasts; gradient shimmer headlines in
Orbitron; angled clip-path buttons with a shine sweep and neon
drop-shadow glow; pill nav links/badges/chips; glowing focus rings,
gradient scrollbars, custom selection color; animated splash ring;
empty states with a glowing ✦ icon and helpful copy; landing hero
floating orbs + a MISSION FLOW strip (01 GUARDIAN POSTS → 02 TEACHER
APPLIES → 03 GUARDIAN APPROVES → 04 CHAT UNLOCKS · REALTIME); mobile
nav becomes a snap-scrolled pill row; `prefers-reduced-motion` support.

## v3 — Profiles & documents · themes · Bangla/English

### Profiles & verification (profile.html + store.js PROFILES key)
Every signed-in user has a profile (`tpb_profiles`, keyed by session name):
avatar photo (canvas-compressed dataURL), display name, phone, one-line bio and
a long description. Verification is document-based: **Guardians upload NID or
birth certificate** → ✓ VERIFIED badge (profile, posts on the board, "verified
guardians only" filter now uses it). **Teachers additionally upload Student ID
+ CV**; APPLY on any tuition is gated until all three documents are on file
(doc-gate modal with a live checklist links to MY PROFILE). Login stores
email/phone into the profile registry. Topbar shows an avatar chip linking to
the profile. All uploads are stored locally as compressed dataURLs (≤2.2 MB).

### Three themes (theme.css, switcher injected into every topbar)
`sci-fi` (default, style.css + neon.css unchanged) · `dark` (classic phosphor
terminal — reverts the neon layer) · `light` (daylight glass). Persisted in
`tpb_theme`, applied pre-paint to avoid flashes; Chart.js colors follow CSS
vars and rebuild on theme change.

### Bangla / English (i18n.js, 400+ keys)
Topbar EN | বাংলা switcher, persisted in `tpb_lang`, re-renders the page.
Static strings via data-i18n / data-i18n-ph / data-i18n-sub / data-i18n-opt;
dynamic templates via T('key', {a}). Stored data values (subjects, classes,
cities, mediums, types, statuses, day/month labels) display in Bangla via
lookup maps; Noto Sans Bengali loads automatically in bn mode.
