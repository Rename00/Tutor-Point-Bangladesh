/* ============================================================
   TUTORPOINT BANGLADESH · Bangladesh location dataset (v3)
   8 divisions → 64 districts → upazilas (key ones) + approximate
   district centroids for the 2D directions map.
   Districts follow the standard administrative list; centroids
   are approximate (±0.2°) — good for a stylized map, not survey
   grade. Upazila sample covers major/urban upazilas; any upazila
   can still be typed into the area field.
   ============================================================ */

const TPB_LOC = {
  DIVISIONS: [
    { name: 'Barishal',   bn: 'বরিশাল',   c: [22.70, 90.37] },
    { name: 'Chattogram', bn: 'চট্টগ্রাম', c: [22.35, 91.83] },
    { name: 'Dhaka',      bn: 'ঢাকা',      c: [23.78, 90.41] },
    { name: 'Khulna',     bn: 'খুলনা',     c: [22.81, 89.56] },
    { name: 'Mymensingh', bn: 'ময়মনসিংহ', c: [24.75, 90.40] },
    { name: 'Rajshahi',   bn: 'রাজশাহী',   c: [24.37, 88.60] },
    { name: 'Rangpur',    bn: 'রংপুর',     c: [25.75, 89.25] },
    { name: 'Sylhet',     bn: 'সিলেট',     c: [24.90, 91.87] },
  ],

  /* district: division + approx centroid [lat, lng] */
  DISTRICTS: {
    'Barishal':        { div: 'Barishal',   c: [22.70, 90.37] },
    'Barguna':         { div: 'Barishal',   c: [22.16, 90.13] },
    'Bhola':           { div: 'Barishal',   c: [22.69, 90.64] },
    'Jhalokathi':      { div: 'Barishal',   c: [22.64, 90.20] },
    'Patuakhali':      { div: 'Barishal',   c: [22.36, 90.33] },
    'Pirojpur':        { div: 'Barishal',   c: [22.58, 89.97] },
    'Bandarban':       { div: 'Chattogram', c: [22.20, 92.22] },
    'Brahmanbaria':    { div: 'Chattogram', c: [23.97, 91.11] },
    'Chandpur':        { div: 'Chattogram', c: [23.23, 90.65] },
    'Chattogram':      { div: 'Chattogram', c: [22.35, 91.83] },
    'Cumilla':         { div: 'Chattogram', c: [23.46, 91.18] },
    "Cox's Bazar":     { div: 'Chattogram', c: [21.44, 92.00] },
    'Feni':            { div: 'Chattogram', c: [23.02, 91.40] },
    'Khagrachhari':    { div: 'Chattogram', c: [23.12, 91.98] },
    'Lakshmipur':      { div: 'Chattogram', c: [22.94, 90.83] },
    'Noakhali':        { div: 'Chattogram', c: [22.87, 91.10] },
    'Rangamati':       { div: 'Chattogram', c: [22.66, 92.18] },
    'Dhaka':           { div: 'Dhaka',      c: [23.78, 90.40] },
    'Faridpur':        { div: 'Dhaka',      c: [23.60, 89.83] },
    'Gazipur':         { div: 'Dhaka',      c: [23.92, 90.42] },
    'Gopalganj':       { div: 'Dhaka',      c: [23.01, 89.83] },
    'Kishoreganj':     { div: 'Dhaka',      c: [24.43, 90.78] },
    'Madaripur':       { div: 'Dhaka',      c: [23.16, 90.19] },
    'Manikganj':       { div: 'Dhaka',      c: [23.86, 90.00] },
    'Munshiganj':      { div: 'Dhaka',      c: [23.54, 90.53] },
    'Narayanganj':     { div: 'Dhaka',      c: [23.62, 90.50] },
    'Narsingdi':       { div: 'Dhaka',      c: [23.92, 90.72] },
    'Rajbari':         { div: 'Dhaka',      c: [23.76, 89.64] },
    'Shariatpur':      { div: 'Dhaka',      c: [23.21, 90.35] },
    'Tangail':         { div: 'Dhaka',      c: [24.25, 89.92] },
    'Bagerhat':        { div: 'Khulna',     c: [22.65, 89.79] },
    'Chuadanga':       { div: 'Khulna',     c: [23.64, 88.85] },
    'Jashore':         { div: 'Khulna',     c: [23.17, 89.21] },
    'Jhenaidah':       { div: 'Khulna',     c: [23.55, 89.17] },
    'Khulna':          { div: 'Khulna',     c: [22.81, 89.56] },
    'Kushtia':         { div: 'Khulna',     c: [23.90, 89.12] },
    'Magura':          { div: 'Khulna',     c: [23.49, 89.42] },
    'Meherpur':        { div: 'Khulna',     c: [23.77, 88.63] },
    'Narail':          { div: 'Khulna',     c: [23.17, 89.50] },
    'Satkhira':        { div: 'Khulna',     c: [22.32, 89.07] },
    'Jamalpur':        { div: 'Mymensingh', c: [24.92, 89.84] },
    'Mymensingh':      { div: 'Mymensingh', c: [24.75, 90.40] },
    'Netrokona':       { div: 'Mymensingh', c: [24.88, 90.73] },
    'Sherpur':         { div: 'Mymensingh', c: [25.02, 90.02] },
    'Bogura':          { div: 'Rajshahi',   c: [24.85, 89.37] },
    'Chapainawabganj': { div: 'Rajshahi',   c: [24.60, 88.28] },
    'Joypurhat':       { div: 'Rajshahi',   c: [25.10, 89.02] },
    'Naogaon':         { div: 'Rajshahi',   c: [24.80, 88.93] },
    'Natore':          { div: 'Rajshahi',   c: [24.42, 89.00] },
    'Pabna':           { div: 'Rajshahi',   c: [24.00, 89.24] },
    'Rajshahi':        { div: 'Rajshahi',   c: [24.37, 88.60] },
    'Sirajganj':       { div: 'Rajshahi',   c: [24.45, 89.70] },
    'Dinajpur':        { div: 'Rangpur',    c: [25.63, 88.64] },
    'Gaibandha':       { div: 'Rangpur',    c: [25.33, 89.55] },
    'Kurigram':        { div: 'Rangpur',    c: [25.81, 89.65] },
    'Lalmonirhat':     { div: 'Rangpur',    c: [25.92, 89.45] },
    'Nilphamari':      { div: 'Rangpur',    c: [25.93, 88.86] },
    'Panchagarh':      { div: 'Rangpur',    c: [26.35, 88.56] },
    'Rangpur':         { div: 'Rangpur',    c: [25.75, 89.25] },
    'Thakurgaon':      { div: 'Rangpur',    c: [26.03, 88.47] },
    'Habiganj':        { div: 'Sylhet',     c: [24.38, 91.42] },
    'Moulvibazar':     { div: 'Sylhet',     c: [24.48, 91.78] },
    'Sunamganj':       { div: 'Sylhet',     c: [25.07, 91.40] },
    'Sylhet':          { div: 'Sylhet',     c: [24.90, 91.87] },
  },

  /* key upazilas (the selector offers these; any place can be typed) */
  UPAZILAS: {
    'Dhaka': ['Dhanmondi', 'Gulshan', 'Mirpur', 'Mohammadpur', 'Uttara', 'Badda', 'Motijheel', 'Tejgaon', 'Savar', 'Keraniganj', 'Dohar', 'Nawabganj'],
    'Chattogram': ['Agrabad', 'Pahartali', 'Kotwali', 'Raozan', 'Patiya', 'Sitakunda', 'Anwara', 'Banshkhali', 'Sandwip'],
    'Gazipur': ['Tongi', 'Sreepur', 'Kaliakair', 'Gazipur Sadar', 'Kapasia'],
    'Narayanganj': ['Siddhirganj', 'Fatullah', 'Bandar', 'Araihazar', 'Sonargaon'],
    'Cumilla': ['Cumilla Sadar', 'Chandina', 'Debidwar', 'Homna', 'Muradnagar', 'Brahmanpara'],
    'Brahmanbaria': ['Brahmanbaria Sadar', 'Ashuganj', 'Nasirnagar', 'Sarail', 'Akaura'],
    'Khulna': ['Sonadanga', 'Khalishpur', 'Daulatpur', 'Rupsha', 'Batiaghata', 'Dumuria', 'Terokhada'],
    'Jashore': ['Jashore Sadar', 'Chowgacha', 'Jhikargacha', 'Keshabpur', 'Abhaynagar'],
    'Rajshahi': ['Boalia', 'Motihar', 'Shah Makhdum', 'Puthia', 'Bagha', 'Godagari'],
    'Bogura': ['Bogura Sadar', 'Sherpur', 'Gabtali', 'Shibganj', 'Dhunat'],
    'Pabna': ['Pabna Sadar', 'Ishwardi', 'Bera', 'Santhia', 'Atghoria'],
    'Sylhet': ['Sylhet Sadar', 'Beanibazar', 'Golapganj', 'Fenchuganj', 'Zakiganj', 'Osmani Nagar'],
    'Moulvibazar': ['Moulvibazar Sadar', 'Sreemangal', 'Kamalganj', 'Rajnagar'],
    'Rangpur': ['Rangpur Sadar', 'Badarganj', 'Gangachara', 'Mithapukur', 'Pirgacha'],
    'Dinajpur': ['Dinajpur Sadar', 'Biratnagar', 'Birganj', 'Bochaganj', 'Kaharole'],
    'Barishal': ['Barishal Sadar', 'Babuganj', 'Bakerganj', 'Muladi', 'Mehendiganj'],
    'Bhola': ['Bhola Sadar', 'Borhanuddin', 'Char Fasson', 'Monpura', 'Daulatkhan'],
    'Mymensingh': ['Mymensingh Sadar', 'Tarakanda', 'Phulpur', 'Haluaghat', 'Gauripur'],
    'Tangail': ['Tangail Sadar', 'Kalihati', 'Ghatail', 'Sakhipur', 'Basail'],
    'Faridpur': ['Faridpur Sadar', 'Bhanga', 'Nagarkanda', 'Sadarpur', 'Alfadanga'],
    'Kushtia': ['Kushtia Sadar', 'KumarKhali', 'Bheramara', 'Mirpur', 'Daulatpur'],
    "Cox's Bazar": ["Cox's Bazar Sadar", 'Chakaria', 'Kutubdia', 'Teknaf', 'Ukhia', 'Pekua'],
    'Noakhali': ['Noakhali Sadar', 'Companiganj', 'Begumganj', 'Chatkhil', 'Senbagh'],
    'Chandpur': ['Chandpur Sadar', 'Hajiganj', 'Matlab', 'Shahrasti', 'Kachua'],
  },

  /* ---------- helpers ---------- */
  list() { return Object.keys(this.DISTRICTS); },
  divisionOf(district) { return (this.DISTRICTS[district] || {}).div || ''; },
  centroidOf(district) { return (this.DISTRICTS[district] || { c: [23.7, 90.4] }).c; },
  upazilasOf(district) { return this.UPAZILAS[district] || []; },
  districtsOf(division) { return this.list().filter(d => this.DISTRICTS[d].div === division); },

  /* great-circle distance in km */
  distKm(a, b) {
    const R = 6371, rad = x => x * Math.PI / 180;
    const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(s)));
  },
  /* initial bearing in degrees 0-360 */
  bearing(a, b) {
    const rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI;
    const lat1 = rad(a[0]), lat2 = rad(b[0]), dLng = rad(b[1] - a[1]);
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (deg(Math.atan2(y, x)) + 360) % 360;
  },
  compass(deg) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(deg / 22.5) % 16];
  },
};
