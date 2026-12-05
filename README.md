# TutorPoint Bangladesh — v3 (Aurora Glass)

**Vision:** make every division, district, upazila and rural area of Bangladesh
above 90% structure-wise well educated — by connecting guardians, teachers and
students in one transparent network.

A fully working, offline-capable, zero-dependency static web app (open
`index.html` in any browser). Realtime across tabs on the same device via
localStorage + BroadcastChannel.

## Roles (4)

| Role | Can do |
|---|---|
| **Guardian** | Post tuitions (district → upazila → area, with a typed display name), approve teacher applications, book free demos, chat, pay (bKash/Nagad/SSL/Cash), PDF invoices |
| **Teacher** | Publish a public teacher card, browse the admin-approved tuition board, approve student class requests, teach OnlineClass, receive payments |
| **Student** | Request any teacher for online/offline classes, join OnlineClass rooms, track requests, pay teachers |
| **Admin** | Separate panel (`admin/`) — moderate tuition posts, verify accounts, manage users/payments/support/reports. Frontend demonstration only; real authentication arrives with the backend |

Sign in from `login.html` (3 public role tabs — admin access is separate, at
`admin/login.html`). **Sign out is instant** and redirects to login. Every
account is demo-persistent in your browser's localStorage.

## Admin Panel (v2 · frontend demo · guardian/teacher design)

`admin/` — a fully separate control panel with its own login and an isolated
demo data layer (`admin/assets/admin-data.js`). **v2 rebuild:** the panel now
shares the exact guardian/teacher chrome — floating glass topbar, topnav
chips, mobile bottom tab bar, live stats strip, alert strip, glass panels —
so there is one design system and zero overlapping components
(`admin/assets/admin-style.css` only adds `adm-`-prefixed widgets).

- `admin/login.html` — admin-only sign-in UI (no public admin registration)
- `admin/dashboard.html` — 10 overview KPIs + 4 charts + pending-approval queue
- `admin/users.html` — all users / guardians / teachers / students / admins,
  search + filters, suspend/reactivate, reported users, CSV export
- `admin/tuitions.html` — **live moderation**: approve / reject / request-info;
  approval controls visibility on the teacher board via `TPB_STORE.visiblePosts()`
- `admin/applications.html` — advisory admin review over live applications
  (guardian selection stays authoritative)
- `admin/verification.html` — teacher/guardian/student queues, redacted mock
  document previews with authorized reveal
- `admin/payments.html` — demo transactions, bKash/Nagad/Rocket/SSLCommerz/Cash
  filters, invoice preview, CSV/PDF export UI
- `admin/support.html` — ticket queue for the teacher↔guardian coordination
  workflow (reply, internal notes, agent assignment, status management) —
  now also shows **LIVE USER TICKETS** filed from the site's `support.html`
  (read from `TPB_STORE` like posts; replies land back on the user's Support
  page with a notification)
- `admin/messages.html` — read-only thread monitor + flagging
- `admin/notifications.html` — broadcast composer (writes real demo-store
  notifications)
- `admin/reviews.html` — live + demo review oversight, flagging
- `admin/reports.html` — six report tables + monthly chart + date filter
- `admin/logs.html` — every admin action recorded + CSV export
- `admin/settings.html` — profile, prefs, theme/language, security disclosure

**One nav, no duplicate options:** one topnav chip per page (live pending-work
badges on Tuitions / Applications / Verification / Payments / Support), and
each page's own `.tabs` row selects the view (Pending / Approved / role tabs /
…). The bell shows the total pending-work count; the avatar menu holds Admin
Profile, Activity Logs, Support Center, Back to Website, Logout and the
theme/language switchers — the same pattern as the public profile cluster.

**Security boundaries:** no real authentication, no admin passwords in JS, no
public admin registration, document previews are mock cards, payment rows are
generated demo data. All admin routes are gated by a sessionStorage flag —
they are NOT protected against a technical user until the backend lands.

## Pages (14)

- `index.html` — splash + landing (role-aware cards)
- `login.html` — 3-role sign in / sign up
- `dashboard.html` — role-aware ops center (charts + live classes + quick actions)
- `tutors.html` — **Find Tutors: real published teachers only, no demo cards**
- `tuitions.html` — **Find Tuitions: only posts by VERIFIED guardians**
- `post-tuition.html` — post with division/district/upazila cascade + map pin
- `approvals.html` — role-aware console (guardian ↔ teacher ↔ student)
- `chat.html` — approval-gated realtime chat + **START CLASS** button
- `onlineclass.html` — **OnlineClass room**: shared whiteboard (syncs across
  tabs), class chat, session timer, participants; offline classes get map
  directions
- `map.html` — **2D map of Bangladesh** (8 divisions, 64 districts, upazila
  pins) with animated route + turn-by-turn directions (distance + compass
  bearing) to any tuition/teacher/class
- `payments.html` — hires desk (guardians AND students pay) + slips + PDF
- `profile.html` — photo, bio, doc uploads (browse → upload → thumbnail →
  verification), **public teacher card publisher**, student info, map origin
- `settings.html` — **account settings**: change name / email / phone /
  district / upazila and set or change the account password — every change
  confirmed with a 6-digit code sent to the ACTIVE email (in-app DEMO MAIL
  inbox) **plus** the account password; theme & language in one place
- `support.html` — **help & support**: open tickets straight to the
  development team (bug / feature / account / payment / classroom), attach
  technical details, track replies, close tickets, quick-answer FAQ

## Account-change confirmation (settings.html)

Every sensitive change (details or password) runs the same gate: a 6-digit
code "emailed" to the address currently on file (shown in the DEMO MAIL card
— the real backend sends it by mail) **and** the account password. First-time
users create their password inside the same confirmation. Renaming the
account moves every tuition, chat, payment, ticket and notification to the
new name (`TPB_STORE.renameUser`). The password is stored only on this
device, as a salted SHA-256 hash — honest demo, real credential later.

## Verification model

- Guardian/teacher verified = NID (front/back) or birth certificate uploaded
- Teacher board shows **only verified guardians' posts**
- Find Tutors shows **only logged-in teachers who published their card**
- Student verified = student ID (front/back)

## Location data

`assets/locations.js` — 8 divisions → all 64 districts → key upazilas +
approximate centroids powering the 2D map, cascading selectors and directions.

## One logo everywhere

The same TutorPoint mark (`assets/logo.png`) now brands every surface: the
site header + splash on all 15 public/app pages, every admin panel topbar,
the **admin login card** (previously a generic icon), and the PDF payment
slip (previously a text "TP" square). Guardians, teachers and students see
the identical mark in the users section, the public site and the admin
console.

## Tech

Pure HTML/CSS/JS. Glassmorphism UI (3 themes: sci-fi/dark/light), inline SVG
icon engine (36 icons, no CDN), i18n (English/বাংলা), Chart.js vendored
offline, jsPDF invoice. Uploads are compressed client-side (FileReader →
dataURL). Demo gateway: payments are simulated locally — no real money moves.
