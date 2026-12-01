# TutorPoint Bangladesh — v3 (Aurora Glass)

**Vision:** make every division, district, upazila and rural area of Bangladesh
above 90% structure-wise well educated — by connecting guardians, teachers and
students in one transparent network.

A fully working, offline-capable, zero-dependency static web app (open
`index.html` in any browser). Realtime across tabs on the same device via
localStorage + BroadcastChannel.

## Roles (3)

| Role | Can do |
|---|---|
| **Guardian** | Post tuitions (district → upazila → area), approve teacher applications, book free demos, chat, pay (bKash/Nagad/SSL/Cash), PDF invoices |
| **Teacher** | Publish a public teacher card, browse verified-guardians-only tuition board, approve student class requests, teach OnlineClass, receive payments |
| **Student** | Request any teacher for online/offline classes, join OnlineClass rooms, track requests, pay teachers |

Sign in from `login.html` (pick a role tab). **Sign out is instant** and
redirects to login. Every account is demo-persistent in your browser's
localStorage.

## Pages (12)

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

## Verification model

- Guardian/teacher verified = NID (front/back) or birth certificate uploaded
- Teacher board shows **only verified guardians' posts**
- Find Tutors shows **only logged-in teachers who published their card**
- Student verified = student ID (front/back)

## Location data

`assets/locations.js` — 8 divisions → all 64 districts → key upazilas +
approximate centroids powering the 2D map, cascading selectors and directions.

## Tech

Pure HTML/CSS/JS. Glassmorphism UI (3 themes: sci-fi/dark/light), inline SVG
icon engine (36 icons, no CDN), i18n (English/বাংলা), Chart.js vendored
offline, jsPDF invoice. Uploads are compressed client-side (FileReader →
dataURL). Demo gateway: payments are simulated locally — no real money moves.
