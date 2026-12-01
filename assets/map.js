/* ============================================================
   TUTORPOINT BANGLADESH · 2D directions map (map.js)
   Self-contained SVG map of Bangladesh (no tiles, works offline)
   - 8 division markers + 64 district dots (approximate centroids)
   - pins for "my location" and any tuition / teacher / class
   - animated route + turn-by-turn text directions (haversine km
     + compass bearing) + optional Google Maps deep link
   URL params: ?post=<postId> · ?dir=<teacher> · ?cls=<classId>
               ?to=<District>&up=<Upazila>&area=<text>
   ============================================================ */

const MB = { minLng: 87.95, maxLng: 92.75, minLat: 20.55, maxLat: 26.70 };
const S = 100, KX = Math.cos(23.6 * Math.PI / 180);
const PAD = 16;
const MW = (MB.maxLng - MB.minLng) * S * KX + PAD * 2;
const MH = (MB.maxLat - MB.minLat) * S + PAD * 2;

/* simplified national outline (lng, lat), clockwise — stylized, not survey grade */
const OUTLINE = [
  [88.45, 26.58], [88.80, 26.52], [89.10, 26.38], [89.50, 26.30], [89.85, 26.20],
  [90.10, 25.85], [90.25, 25.45], [90.55, 25.30], [90.90, 25.28], [91.30, 25.20],
  [91.70, 25.20], [92.10, 24.92], [92.25, 24.55], [92.10, 24.10], [92.35, 23.70],
  [92.60, 22.90], [92.65, 21.85], [92.35, 20.80], [92.10, 21.30], [91.85, 21.55],
  [91.45, 22.15], [91.10, 22.65], [90.75, 22.60], [90.55, 22.30], [90.20, 22.10],
  [89.85, 21.90], [89.55, 22.05], [89.20, 22.25], [89.00, 22.60], [88.90, 23.15],
  [88.75, 23.55], [88.20, 24.20], [88.05, 24.60], [88.25, 25.20], [88.45, 25.60],
];

function px(ll) {
  const lng = ll.lng !== undefined ? ll.lng : ll[1];
  const lat = ll.lat !== undefined ? ll.lat : ll[0];
  return [PAD + (lng - MB.minLng) * S * KX, PAD + (MB.maxLat - lat) * S];
}
function unpx(x, y) {
  return [MB.maxLat - (y - PAD) / S, MB.minLng + (x - PAD) / (S * KX)]; // [lat, lng]
}

/* my location: profile district/upazila (or URL override) */
function myOrigin() {
  const pr = (typeof TPB_STORE !== 'undefined') ? TPB_STORE.profile(TPB_AUTH.name()) : {};
  const d = pr.district || 'Dhaka';
  const ups = TPB_LOC.upazilasOf(d);
  let up = pr.upazila || '';
  if (!up || !ups.includes(up)) up = ups[0] || '';
  let c = TPB_LOC.centroidOf(d).slice();
  if (up) {
    const i = ups.indexOf(up);
    c[0] += ((i % 3) - 1) * 0.12; c[1] += (i - 1) * 0.1; /* small offset per upazila */
  }
  return { d, up, area: pr.area || '', c };
}

/* destination from URL params */
function destination() {
  const q = new URLSearchParams(location.search);
  const out = { post: null, cls: null, dir: null, d: 'Dhaka', up: '', area: '', title: '' };
  const pid = q.get('post');
  if (pid && typeof TPB_STORE !== 'undefined') {
    const p = TPB_STORE.posts().find(x => String(x.id) === pid || x.id === +pid);
    if (p) {
      out.post = p; out.d = p.city || 'Dhaka'; out.up = p.up || '';
      out.area = p.area || ''; out.title = p.title;
      if (p.loc) { out.c = p.loc.slice(); }
    }
  }
  const cid = q.get('cls');
  if (cid && typeof TPB_STORE !== 'undefined') {
    const c = TPB_STORE.cls(cid);
    if (c) { out.cls = c; out.d = c.district || 'Dhaka'; out.up = c.upazila || ''; out.title = c.title; }
  }
  const dir = q.get('dir');
  if (dir && typeof TPB_STORE !== 'undefined') {
    const card = TPB_STORE.dirFor(dir);
    if (card) {
      out.dir = card; out.d = card.district || 'Dhaka'; out.up = card.upazila || '';
      out.title = 'Teacher · ' + card.user;
    }
  }
  if (q.get('to')) out.d = q.get('to');
  if (q.get('up')) out.up = q.get('up');
  if (q.get('area')) out.area = q.get('area');
  if (!out.c) {
    out.c = TPB_LOC.centroidOf(out.d).slice();
    const ups = TPB_LOC.upazilasOf(out.d);
    if (out.up && ups.includes(out.up)) {
      const i = ups.indexOf(out.up);
      out.c[0] += ((i % 3) - 1) * 0.12; out.c[1] += (i - 1) * 0.1;
    }
  }
  return out;
}

/* nearest districts to an interpolated point (for "pass near" steps) */
function vias(a, b, n) {
  const ds = TPB_LOC.list().map(d => ({ d, c: TPB_LOC.centroidOf(d) }));
  const out = [];
  [0.3, 0.55, 0.8].slice(0, n).forEach(t => {
    const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    let best = null, bd = 1e9;
    ds.forEach(({ d, c }) => {
      const dist = Math.hypot(c[0] - p[0], c[1] - p[1]) * 111;
      if (dist < bd) { bd = dist; best = d; }
    });
    if (best && !out.includes(best)) out.push(best);
  });
  return out;
}

/* ---------------- state + render ---------------- */
const MAP = {
  view: { x: 0, y: 0, w: MW, h: MH },
  A: null, B: null,
  svg: null, vb: null,

  init() {
    this.A = myOrigin();
    this.B = destination();
    document.getElementById('mFrom').value = this.A.d;
    this.svg = document.getElementById('mapSvg');
    this.draw();
    this.fillControls();
    this.renderDirections();
    this.bindPan();
    document.getElementById('mFrom').addEventListener('change', (e) => {
      const d = e.target.value;
      const ups = TPB_LOC.upazilasOf(d);
      document.getElementById('mFromUp').innerHTML =
        '<option value="">— ' + (ups.length ? 'upazila' : 'no listed upazila') + ' —</option>' +
        ups.map(u => `<option value="${u}">${u}</option>`).join('');
      this.A = { d, up: document.getElementById('mFromUp').value, area: '', c: TPB_LOC.centroidOf(d).slice() };
      this.draw(); this.renderDirections();
    });
    document.getElementById('mFromUp').addEventListener('change', (e) => {
      const d = this.A.d, up = e.target.value;
      const ups = TPB_LOC.upazilasOf(d);
      const c = TPB_LOC.centroidOf(d).slice();
      if (up && ups.includes(up)) { const i = ups.indexOf(up); c[0] += ((i % 3) - 1) * 0.12; c[1] += (i - 1) * 0.1; }
      this.A = { d, up, area: '', c };
      this.draw(); this.renderDirections();
    });
    document.getElementById('zIn').onclick = () => this.zoom(0.8);
    document.getElementById('zOut').onclick = () => this.zoom(1.25);
    document.getElementById('zFit').onclick = () => { this.view = { x: 0, y: 0, w: MW, h: MH }; this.apply(); };
  },

  fillControls() {
    document.getElementById('mFrom').innerHTML =
      TPB_LOC.list().sort().map(d => `<option value="${d}">${d}</option>`).join('');
    document.getElementById('mFrom').value = this.A.d;
    const ups = TPB_LOC.upazilasOf(this.A.d);
    document.getElementById('mFromUp').innerHTML =
      '<option value="">— upazila —</option>' +
      ups.map(u => `<option ${u === this.A.up ? 'selected' : ''} value="${u}">${u}</option>`).join('');
  },

  draw() {
    const svg = this.svg;
    const pt = a => px(a).join(',');
    const outline = OUTLINE.map(pt).join(' ');
    /* division markers */
    const divs = TPB_LOC.DIVISIONS.map(d => {
      const [x, y] = px(d.c);
      return `<g class="divm"><circle cx="${x}" cy="${y}" r="4.5"/><text x="${x + 8}" y="${y + 3.5}">${d.name}</text></g>`;
    }).join('');
    /* district dots */
    const dots = TPB_LOC.list().map(d => {
      const [x, y] = px(TPB_LOC.centroidOf(d));
      return `<circle class="ddot" cx="${x}" cy="${y}" r="1.7"><title>${d}</title></circle>`;
    }).join('');
    /* pins */
    const a = px(this.A.c), b = px(this.B.c);
    const pins = `
      <g class="pin pinA" transform="translate(${a[0]},${a[1]})">
        <circle r="7"/><circle r="3"/><text y="-12">ME · ${this.A.d}</text></g>
      <g class="pin pinB" transform="translate(${b[0]},${b[1]})">
        <circle r="7"/><circle r="3"/><text y="-12">${escAttr(this.B.title || this.B.d)}</text></g>`;
    /* route: quadratic curve with a slight bow */
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const bow = Math.min(30, len * 0.12);
    const cx = mx - dy / len * bow, cy = my + dx / len * bow;
    const route = `<path class="route" d="M${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}"/>
      <circle class="midc" cx="${cx}" cy="${cy}" r="3"/>`;
    svg.setAttribute('viewBox', `0 0 ${MW} ${MH}`);
    svg.innerHTML = `
      <polygon class="land" points="${outline}"/>
      ${dots}${divs}${route}${pins}`;
    this.apply();
  },

  apply() {
    const v = this.view;
    this.svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  },

  zoom(f) {
    const v = this.view;
    const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    v.w = Math.min(MW, Math.max(MW / 8, v.w * f));
    v.h = Math.min(MH, Math.max(MH / 8, v.h * f));
    v.x = Math.max(0, Math.min(MW - v.w, cx - v.w / 2));
    v.y = Math.max(0, Math.min(MH - v.h, cy - v.h / 2));
    this.apply();
  },

  bindPan() {
    let drag = null;
    const box = this.svg.closest('.map-view');
    box.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY, v: { ...this.view } };
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = box.getBoundingClientRect();
      const sc = drag.v.w / r.width;
      this.view.x = Math.max(0, Math.min(MW - drag.v.w, drag.v.x - (e.clientX - drag.x) * sc));
      this.view.y = Math.max(0, Math.min(MH - drag.v.h, drag.v.y - (e.clientY - drag.y) * sc));
      this.apply();
    });
    box.addEventListener('pointerup', () => { drag = null; });
    box.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.15 : 0.87); }, { passive: false });
  },

  renderDirections() {
    const a = this.A.c, b = this.B.c;
    const km = TPB_LOC.distKm(a, b);
    const br = TPB_LOC.bearing(a, b);
    const comp = TPB_LOC.compass(br);
    const via = vias(a, b, 3).filter(v => v !== this.A.d && v !== this.B.d).slice(0, 2);
    const el = document.getElementById('dirList');
    document.getElementById('dirTotal').innerHTML = `<b>${km} km</b> · ${comp} · bearing ${Math.round(br)}°`;
    document.getElementById('dirTo').textContent =
      (this.B.title ? this.B.title + ' — ' : '') +
      (this.B.area ? this.B.area + ', ' : '') + (this.B.up ? this.B.up + ', ' : '') + this.B.d +
      ' (' + TPB_LOC.divisionOf(this.B.d) + ')';
    const step = (i, txt) => `<li><span class="dn">${i}</span><span>${txt}</span></li>`;
    let steps = step(1, T('map.start', { a: this.A.up ? `${this.A.up}, ${this.A.d}` : this.A.d, b: TPB_LOC.divisionOf(this.A.d) }));
    let n = 2;
    if (via[0]) steps += step(n++, T('map.via', { a: comp, b: km, c: via[0], d: TPB_LOC.distKm(a, TPB_LOC.centroidOf(via[0])) }));
    else steps += step(n++, T('map.head', { a: comp, b: km }));
    if (via[1]) steps += step(n++, T('map.passNear', { a: via[1] }));
    steps += step(n++, T('map.arrive', { a: this.B.area || this.B.up || this.B.d, b: km }));
    steps += step(n++, T('map.reach', { a: this.B.up ? `${this.B.up}, ${this.B.d}` : this.B.d }));
    el.innerHTML = `<ol>${steps}</ol>
      <a class="btn wide" id="gmaps" target="_blank" rel="noopener">
        <i data-icon="arrow"></i><span>OPEN IN GOOGLE MAPS</span></a>`;
    const g = document.getElementById('gmaps');
    g.href = `https://www.google.com/maps/dir/?api=1&origin=${a[0]},${a[1]}&destination=${b[0]},${b[1]}`;
    if (typeof TPB_UI !== 'undefined') TPB_UI.refreshIcons(el);
  },
};

function escAttr(s) {
  return String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

/* ---------------- boot ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!TPB_AUTH.isAuthed()) { location.href = 'login.html?next=map.html'; return; }
  TPB_AUTH.decorate();
  if (typeof TPB_LOC === 'undefined') { console.error('locations.js missing'); return; }
  MAP.init();
});
