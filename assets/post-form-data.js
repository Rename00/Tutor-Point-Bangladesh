/* ============================================================
   TUTORPOINT BANGLADESH · post-tuition form dataset (post-form-data.js v1.0)
   Curriculum → Level → Class/Year → Subjects → Topics dependency
   tree for the guardian tuition posting form. MOCK/reference data
   only — editable here when a real backend arrives.
   ============================================================ */

const TPB_FORM = {
  /* ---------- SECTION 03A · curriculum / education system ---------- */
  CURRICULA: [
    { id: 'nctb',      name: 'National Curriculum (NCTB)',        fam: 'nctb' },
    { id: 'bangla',    name: 'Bangla Version',                    fam: 'nctb' },
    { id: 'english',   name: 'English Version',                   fam: 'nctb' },
    { id: 'cambridge', name: 'Cambridge International',           fam: 'cambridge' },
    { id: 'edexcel',   name: 'Pearson Edexcel',                   fam: 'edexcel' },
    { id: 'alia',      name: 'Madrasah · Alia',                   fam: 'alia' },
    { id: 'qawmi',     name: 'Madrasah · Qawmi',                  fam: 'qawmi' },
    { id: 'bteb',      name: 'Technical / Vocational (BTEB)',     fam: 'bteb' },
    { id: 'ib',        name: 'International Baccalaureate (IB)',  fam: 'ib' },
    { id: 'other',     name: 'Other',                             fam: 'other' },
  ],

  /* ---------- SECTION 03B · student level (per curriculum family) ---------- */
  LEVELS: {
    nctb:      ['Pre-Primary', 'Primary', 'Junior Secondary', 'Secondary', 'Higher Secondary', 'Undergraduate', 'Postgraduate'],
    cambridge: ['Primary', 'Lower Secondary', 'O Level', 'AS Level', 'A Level'],
    edexcel:   ['International GCSE', 'International A Level'],
    alia:      ['Ebtedayee', 'Dakhil', 'Alim', 'Fazil', 'Kamil'],
    qawmi:     ['Ibtidaiyyah', 'Mutawassitah', 'Dakhil (Qawmi)', 'Alim (Qawmi)', 'Fazil (Qawmi)', 'Takmil (Qawmi)'],
    bteb:      ['SSC Vocational', 'HSC Vocational', 'Diploma in Engineering', 'Professional / Technical'],
    ib:        ['PYP', 'MYP', 'IB Diploma'],
    other:     ['Pre-Primary', 'Primary', 'Junior Secondary', 'Secondary', 'Higher Secondary', 'Undergraduate', 'Postgraduate', 'Professional / Technical'],
  },

  /* ---------- SECTION 03C · class / year (per family + level) ---------- */
  CLASSES: {
    'nctb|Pre-Primary':        ['Play', 'Nursery', 'KG 1', 'KG 2'],
    'nctb|Primary':            ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
    'nctb|Junior Secondary':   ['Class 6', 'Class 7', 'Class 8'],
    'nctb|Secondary':          ['Class 9 (SSC)', 'Class 10 (SSC)'],
    'nctb|Higher Secondary':   ['Class 11 (HSC)', 'Class 12 (HSC)'],
    'nctb|Undergraduate':      ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Other Year…'],
    'nctb|Postgraduate':       ['1st Year (Master\u2019s)', '2nd Year (Master\u2019s)', 'MPhil / PhD', 'Other…'],
    'cambridge|Primary':       ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5', 'Stage 6'],
    'cambridge|Lower Secondary': ['Stage 7', 'Stage 8', 'Stage 9'],
    'cambridge|O Level':       ['O Level · Year 10', 'O Level · Year 11'],
    'cambridge|AS Level':      ['AS Level · Year 12'],
    'cambridge|A Level':       ['A Level · Year 13'],
    'edexcel|International GCSE':   ['IGCSE · Year 10', 'IGCSE · Year 11'],
    'edexcel|International A Level': ['IAS (Year 12)', 'IA2 (Year 13)'],
    'alia|Ebtedayee':          ['Ebtedayee 1st Year', 'Ebtedayee 2nd Year', 'Ebtedayee 3rd Year', 'Ebtedayee 4th Year', 'Ebtedayee 5th Year'],
    'alia|Dakhil':             ['Dakhil · Class 6', 'Dakhil · Class 7', 'Dakhil · Class 8', 'Dakhil · Class 9', 'Dakhil · Class 10'],
    'alia|Alim':               ['Alim · Class 11', 'Alim · Class 12'],
    'alia|Fazil':              ['Fazil 1st Year', 'Fazil 2nd Year', 'Fazil 3rd Year'],
    'alia|Kamil':              ['Kamil 1st Year', 'Kamil 2nd Year'],
    'qawmi|Ibtidaiyyah':       ['Ibtidaiyyah 1st', 'Ibtidaiyyah 2nd', 'Ibtidaiyyah 3rd', 'Ibtidaiyyah 4th', 'Ibtidaiyyah 5th', 'Ibtidaiyyah 6th'],
    'qawmi|Mutawassitah':      ['Mutawassitah 1st', 'Mutawassitah 2nd', 'Mutawassitah 3rd'],
    'qawmi|Dakhil (Qawmi)':    ['Dakhil 1st', 'Dakhil 2nd'],
    'qawmi|Alim (Qawmi)':      ['Alim (Qawmi) 1st', 'Alim (Qawmi) 2nd'],
    'qawmi|Fazil (Qawmi)':     ['Fazil (Qawmi) 1st', 'Fazil (Qawmi) 2nd'],
    'qawmi|Takmil (Qawmi)':    ['Takmil 1st', 'Takmil 2nd'],
    'bteb|SSC Vocational':     ['Class 9 (Vocational)', 'Class 10 (Vocational)'],
    'bteb|HSC Vocational':     ['Class 11 (Vocational)', 'Class 12 (Vocational)'],
    'bteb|Diploma in Engineering': ['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester'],
    'bteb|Professional / Technical': ['Year 1', 'Year 2', 'Year 3', 'Year 4'],
    'ib|PYP':                  ['PYP 1', 'PYP 2', 'PYP 3', 'PYP 4', 'PYP 5'],
    'ib|MYP':                  ['MYP 1', 'MYP 2', 'MYP 3', 'MYP 4', 'MYP 5'],
    'ib|IB Diploma':           ['DP Year 1', 'DP Year 2'],
    'other|Pre-Primary':       ['Play', 'Nursery', 'KG'],
    'other|Primary':           ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
    'other|Junior Secondary':  ['Class 6', 'Class 7', 'Class 8'],
    'other|Secondary':         ['Class 9', 'Class 10'],
    'other|Higher Secondary':  ['Class 11', 'Class 12'],
    'other|Undergraduate':     ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Other Year…'],
    'other|Postgraduate':      ['1st Year', '2nd Year', 'Other…'],
    'other|Professional / Technical': ['Trade Course', 'Diploma', 'Custom…'],
  },

  /* university degree / program + department (SECTION 03C) */
  PROGRAMS: {
    undergraduate: ['BSc (Honours)', 'BA (Honours)', 'BBA', 'BEng / BSc Engineering', 'MBBS', 'BDS', 'Other Program…'],
    postgraduate:  ['Masters', 'MBA', 'MEng', 'MPhil', 'PhD', 'Other Program…'],
  },
  DEPARTMENTS: ['CSE / IT', 'EEE', 'Civil Engineering', 'Mechanical Engineering', 'Physics', 'Chemistry', 'Mathematics', 'Business Studies', 'Economics', 'English', 'Law', 'Medicine', 'Other Department…'],

  /* ---------- SECTION 03D · subjects (per family + level bucket) ---------- */
  SUBJECTS: {
    primary:      ['Bangla', 'English', 'Mathematics', 'Elementary Science', 'Religion & Moral Education', 'ICT', 'Social Studies'],
    junior:       ['Bangla', 'English', 'Mathematics', 'General Science', 'ICT', 'Religion', 'Social Science', 'Agriculture Studies'],
    secondary:    ['Bangla', 'English', 'Mathematics', 'Higher Math', 'Physics', 'Chemistry', 'Biology', 'ICT', 'General Science', 'Religion', 'Agriculture Studies'],
    higher:       ['English', 'Higher Math', 'Physics', 'Chemistry', 'Biology', 'ICT', 'Economics', 'Accounting', 'Business Organization & Management', 'Statistics', 'Civics', 'History', 'Geography', 'Agriculture'],
    university:   ['Engineering Math', 'Programming / CSE', 'Data Structures & Algorithms', 'Database Systems', 'Electrical Circuits', 'Thermodynamics', 'Signals & Systems', 'Structural Analysis', 'Microeconomics', 'Accounting', 'Financial Management', 'Academic English', 'Other Subject…'],
    international:['English', 'Mathematics', 'Additional Mathematics', 'Physics', 'Chemistry', 'Biology', 'ICT / Computer Science', 'Economics', 'Business Studies', 'Accounting', 'Geography', 'History', 'Global Perspectives', 'Art & Design'],
    alia:         ['Arabic', 'Bangla', 'English', 'Mathematics', 'General Science', 'Physics', 'Chemistry', 'Biology', 'Hadith', 'Fiqh & Islamic Jurisprudence', 'Tafsir', 'Aqeedah & Islamic History', 'ICT'],
    qawmi:        ['Arabic (Sarf & Nahw)', 'Arabic Literature', 'Urdu', 'Persian', 'Fiqh', 'Hadith', 'Tafsir', 'Usul-ul-Fiqh', 'Mantiq (Logic)', 'Balaagha (Rhetoric)', 'Aqeedah', 'Mathematics', 'Bangla', 'English'],
    bteb:         ['Bangla', 'English', 'Mathematics', 'Physics', 'Chemistry', 'Electrical Technology', 'Mechanical Technology', 'Civil Technology', 'Computer Technology', 'Electronics Technology', 'Auto CAD', 'Other Subject…'],
  },

  /* ---------- SECTION 04C · topics per subject (Other is always appended) ---------- */
  TOPICS: {
    'Mathematics': ['Number System', 'Algebra', 'Geometry', 'Trigonometry', 'Statistics', 'Mensuration', 'Ratio & Proportion'],
    'Higher Math': ['Sets & Functions', 'Matrices & Determinants', 'Straight Lines & Circles', 'Trigonometric Functions', 'Differentiation', 'Integration', 'Vectors', 'Conic Sections', 'Complex Numbers'],
    'Physics': ['Measurement & Units', 'Motion & Force', 'Newtonian Mechanics', 'Work, Energy & Power', 'Waves & Sound', 'Light & Optics', 'Heat & Thermodynamics', 'Electricity & Magnetism', 'Modern Physics'],
    'Chemistry': ['Atomic Structure', 'Periodic Table & Properties', 'Chemical Bonding', 'Mole & Stoichiometry', 'Acids, Bases & Salts', 'Electrochemistry', 'Chemical Reactions', 'Organic Chemistry'],
    'Biology': ['Cell Biology', 'Genetics & Heredity', 'Human Physiology', 'Plant Physiology', 'Ecology & Environment', 'Evolution', 'Microbiology'],
    'General Science': ['Physics Basics', 'Chemistry Basics', 'Biology Basics', 'Earth & Space', 'Environment & Pollution'],
    'Elementary Science': ['Living Things', 'Materials & Matter', 'Energy & Forces', 'Earth & Space'],
    'ICT': ['Computer Fundamentals', 'Digital Logic', 'Programming', 'Database Management', 'Networking & Internet', 'Web Design & Development', 'Security & Ethics'],
    'ICT / Computer Science': ['Programming Fundamentals', 'Data Representation', 'Databases', 'Networking', 'Software Development'],
    'English': ['Grammar', 'Vocabulary', 'Reading Comprehension', 'Writing Skills', 'Literature', 'Speaking & Listening'],
    'Bangla': ['Bangla Grammar (Byakaran)', 'Composition', 'Prose & Poetry', 'Comprehension'],
    'Economics': ['Microeconomics', 'Macroeconomics', 'Bangladesh Economy', 'Statistics for Economists'],
    'Accounting': ['Principles of Accounting', 'Journal & Ledger', 'Financial Statements', 'Cost Accounting'],
    'Business Organization & Management': ['Management Principles', 'Marketing', 'HR Management', 'Business Communication'],
    'Arabic': ['Sarf (Morphology)', 'Nahw (Syntax)', 'Translation', 'Conversation'],
    'Arabic (Sarf & Nahw)': ['Sarf (Morphology)', 'Nahw (Syntax)', 'Translation Practice'],
    'Hadith': ['Hadith Text Study', 'Isnad & Terminology', 'Commentary'],
    'Fiqh': ['Worship (Ibadat)', 'Family Law', 'Transactions (Muamalat)', 'Inheritance'],
    'Fiqh & Islamic Jurisprudence': ['Worship (Ibadat)', 'Family Law', 'Transactions (Muamalat)', 'Inheritance'],
    'Tafsir': ['Selected Surah Study', 'Tafsir Methodology'],
    'Aqeedah': ['Tawhid & Aqeedah', 'Islamic History & Heritage'],
    'Aqeedah & Islamic History': ['Tawhid & Aqeedah', 'Islamic History & Heritage'],
    'Engineering Math': ['Calculus', 'Linear Algebra', 'Differential Equations', 'Probability & Statistics'],
    'Programming / CSE': ['C Programming', 'Python', 'OOP Concepts', 'Data Structures', 'Web Development'],
    'Data Structures & Algorithms': ['Arrays & Linked Lists', 'Stacks & Queues', 'Trees & Graphs', 'Sorting & Searching', 'Dynamic Programming'],
    'Database Systems': ['ER Modeling', 'SQL', 'Normalization', 'Transactions & Indexing'],
    'Electrical Circuits': ['Ohm\u2019s Law & Kirchhoff', 'AC Circuits', 'Network Theorems', 'Diodes & Transistors'],
    'Thermodynamics': ['Laws of Thermodynamics', 'Entropy', 'Power Cycles', 'Heat Transfer'],
    'Signals & Systems': ['Signal Classification', 'Fourier Analysis', 'Laplace Transform', 'Filtering'],
    'Structural Analysis': ['Stress & Strain', 'Beams & Frames', 'Trusses', 'Column Stability'],
    'Microeconomics': ['Demand & Supply', 'Consumer Theory', 'Producer Theory', 'Market Structures'],
    'Financial Management': ['Time Value of Money', 'Capital Budgeting', 'Cost of Capital', 'Working Capital'],
    'Academic English': ['Academic Writing', 'Presentation Skills', 'Research Reading', 'IELTS / TOEFL Prep'],
  },
  DEFAULT_TOPICS: ['Fundamentals Review', 'Chapter-wise Coaching', 'Exam Preparation', 'Previous Papers Practice'],

  /* ---------- SECTION 05 · learning goals ---------- */
  GOALS: ['Regular Academic Support', 'Exam Preparation', 'Weak Subject Improvement', 'Assignment & Homework Support', 'Concept Building', 'Admission Preparation', 'Other…'],

  /* ---------- SECTION 06 · teacher requirements ---------- */
  T_QUALS: ['University Student', 'Graduate', 'Postgraduate', 'Experienced Teacher', 'Subject Specialist'],
  T_EXP: ['Fresher', '1\u20132 Years', '3\u20135 Years', '5+ Years'],

  /* ---------- SECTION 09 · online preferences ---------- */
  PLATFORMS: ['Google Meet', 'Zoom', 'Microsoft Teams', 'Other…'],

  /* ================= helpers ================= */
  curricula() { return this.CURRICULA; },
  famOf(curId) { const c = this.CURRICULA.find(x => x.id === curId); return c ? c.fam : 'nctb'; },
  levelsOf(curId) { return this.LEVELS[this.famOf(curId)] || []; },
  isUniversity(level) { return level === 'Undergraduate' || level === 'Postgraduate'; },
  classesOf(curId, level) {
    const fam = this.famOf(curId);
    return this.CLASSES[fam + '|' + level] || [];
  },
  /* subject pool per curriculum family + level bucket */
  subjectsOf(curId, level) {
    const fam = this.famOf(curId);
    if (this.isUniversity(level)) return this.SUBJECTS.university;
    if (fam === 'cambridge' || fam === 'edexcel' || fam === 'ib') {
      if (fam === 'ib') return this.SUBJECTS.international;
      if (fam === 'cambridge' && (level === 'Primary' || level === 'Lower Secondary')) return this.SUBJECTS.primary;
      return this.SUBJECTS.international;
    }
    if (fam === 'alia') return level === 'Ebtedayee' ? this.SUBJECTS.primary.concat(['Arabic']) : this.SUBJECTS.alia;
    if (fam === 'qawmi') return this.SUBJECTS.qawmi;
    if (fam === 'bteb') return level === 'SSC Vocational' || level === 'HSC Vocational' ? this.SUBJECTS.bteb : this.SUBJECTS.bteb;
    if (level === 'Pre-Primary' || level === 'Primary') return this.SUBJECTS.primary;
    if (level === 'Junior Secondary') return this.SUBJECTS.junior;
    if (level === 'Secondary') return this.SUBJECTS.secondary;
    if (level === 'Higher Secondary') return this.SUBJECTS.higher;
    return this.SUBJECTS.secondary;
  },
  topicsOf(subject) {
    return this.TOPICS[subject] || this.DEFAULT_TOPICS;
  },
};

if (typeof window !== 'undefined') window.TPB_FORM = TPB_FORM;
