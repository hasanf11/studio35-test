import type { Txt } from '../i18n'

export const HERO = {
  title: { en: 'Spaces shaped by light, climate and the people who live in them.', ar: 'مساحات يصوغها الضوء والمناخ والناس الذين يعيشون فيها.' },
  lead: {
    en: 'Studio 35 is the practice of architect Dayana Hamad. Architecture, interiors, landscape and project management, from the UAE and Lebanon to clients around the world.',
    ar: 'استوديو 35 هو مكتب المعمارية دايانا حمد. عمارة وتصميم داخلي وتنسيق مواقع وإدارة مشاريع، من الإمارات ولبنان إلى عملاء حول العالم.',
  },
}

export const STATEMENT: Txt = {
  en: 'We design from the inside out. A plan begins with how morning light reaches a kitchen, where shade falls at four in the afternoon, and how a family gathers at night. Then we follow it all the way to site.',
  ar: 'نصمّم من الداخل إلى الخارج. يبدأ المخطط من طريقة دخول ضوء الصباح إلى المطبخ، ومن مكان الظل في الرابعة عصرًا، ومن كيفية اجتماع العائلة في المساء. ثم نتابعه حتى الموقع.',
}

export const NUMBERS: { value: number; suffix?: string; label: Txt }[] = [
  { value: 12, suffix: '+', label: { en: 'Years of practice', ar: 'سنوات من الخبرة' } },
  { value: 60, suffix: '+', label: { en: 'Projects designed', ar: 'مشروعًا مصمَّمًا' } },
  { value: 8, label: { en: 'Countries', ar: 'دول' } },
  { value: 85000, label: { en: 'Square metres designed', ar: 'مترًا مربعًا مصمَّمًا' } },
]

export const SERVICES: { id: string; n: string; title: Txt; body: Txt; points: Txt[] }[] = [
  {
    id: 'architecture', n: '01',
    title: { en: 'Architecture', ar: 'العمارة' },
    body: { en: 'Villas, homes and commercial buildings planned around climate, privacy and arrival.', ar: 'فلل ومنازل ومبانٍ تجارية تُخطَّط حول المناخ والخصوصية وتجربة الوصول.' },
    points: [
      { en: 'Concept and massing', ar: 'الفكرة والكتلة' },
      { en: 'Plans, sections and elevations', ar: 'المخططات والمقاطع والواجهات' },
      { en: 'Authority drawings', ar: 'مخططات الجهات الرسمية' },
    ],
  },
  {
    id: 'interior', n: '02',
    title: { en: 'Interior design', ar: 'التصميم الداخلي' },
    body: { en: 'Calm, material-led rooms with light, joinery and furniture designed together.', ar: 'غرف هادئة تقودها المواد، يُصمَّم فيها الضوء والنجارة والأثاث معًا.' },
    points: [
      { en: 'Space planning', ar: 'توزيع المساحات' },
      { en: 'Materials and lighting', ar: 'المواد والإضاءة' },
      { en: 'Furniture and joinery', ar: 'الأثاث والنجارة' },
    ],
  },
  {
    id: 'landscape', n: '03',
    title: { en: 'Landscape', ar: 'تنسيق المواقع' },
    body: { en: 'Courtyards, pools and gardens that keep outdoor life comfortable in a hot climate.', ar: 'أفنية ومسابح وحدائق تجعل الحياة في الخارج مريحة في المناخ الحار.' },
    points: [
      { en: 'Courts and planting', ar: 'الأفنية والزراعة' },
      { en: 'Pools and water', ar: 'المسابح والماء' },
      { en: 'Outdoor lighting', ar: 'الإضاءة الخارجية' },
    ],
  },
  {
    id: 'management', n: '04',
    title: { en: 'Project management', ar: 'إدارة المشاريع' },
    body: { en: 'From first meeting to handover: contractors, budgets and site visits, kept on schedule.', ar: 'من الاجتماع الأول حتى التسليم: المقاولون والميزانيات وزيارات الموقع، ضمن الجدول الزمني.' },
    points: [
      { en: 'Tender and contractors', ar: 'المناقصات والمقاولون' },
      { en: 'Budget and schedule', ar: 'الميزانية والجدول' },
      { en: 'Site supervision', ar: 'الإشراف على الموقع' },
    ],
  },
  {
    id: 'visualisation', n: '05',
    title: { en: '3D and visualisation', ar: 'التصور ثلاثي الأبعاد' },
    body: { en: 'Photoreal renders, day and night, so every decision is made before anything is built.', ar: 'صور واقعية نهارًا وليلًا، لاتخاذ كل قرار قبل أن يُبنى أي شيء.' },
    points: [
      { en: 'Day and night renders', ar: 'صور نهارية وليلية' },
      { en: 'Walkthroughs', ar: 'جولات افتراضية' },
      { en: '360 tours', ar: 'جولات 360 درجة' },
    ],
  },
]

export const PROCESS: { n: string; title: Txt; body: Txt }[] = [
  { n: '01', title: { en: 'Listen', ar: 'الإصغاء' }, body: { en: 'A first meeting on site or online: how you live, what you need, the budget and the timing.', ar: 'لقاء أول في الموقع أو عبر الإنترنت: طريقة عيشك، احتياجاتك، الميزانية والتوقيت.' } },
  { n: '02', title: { en: 'Concept', ar: 'الفكرة' }, body: { en: 'Plans, sketches and a mood of materials, so the direction is clear before any detail.', ar: 'مخططات ورسوم أولية ولوحة مواد، لتتضح الرؤية قبل أي تفصيل.' } },
  { n: '03', title: { en: 'Design', ar: 'التصميم' }, body: { en: 'The 3D model and renders, day and night. Every room is reviewed with you until it feels right.', ar: 'النموذج ثلاثي الأبعاد والصور نهارًا وليلًا. نراجع كل غرفة معك حتى تصبح كما تريد.' } },
  { n: '04', title: { en: 'Drawings', ar: 'المخططات' }, body: { en: 'Technical drawings, specifications and the lighting plan, ready for tender and approvals.', ar: 'مخططات تنفيذية ومواصفات ومخطط الإضاءة، جاهزة للمناقصة والموافقات.' } },
  { n: '05', title: { en: 'Build', ar: 'التنفيذ' }, body: { en: 'Site visits, contractor follow-up and the final styling, through to handover.', ar: 'زيارات الموقع ومتابعة المقاولين واللمسات الأخيرة حتى التسليم.' } },
]

export const BIO: Txt[] = [
  {
    en: 'Dayana Hamad is an architect and the founder of Studio 35. She works between the United Arab Emirates and Lebanon, and has designed for clients in many countries.',
    ar: 'دايانا حمد معمارية ومؤسِّسة استوديو 35. تعمل بين الإمارات العربية المتحدة ولبنان، وصمّمت لعملاء في دول كثيرة.',
  },
  {
    en: 'The studio takes a project from the first conversation to the last cushion: architecture, interiors, landscape and the management of the build. Each design is modelled and rendered in full, by day and by night, so clients see their home before it exists.',
    ar: 'يرافق الاستوديو المشروع من الحديث الأول حتى آخر قطعة أثاث: العمارة والتصميم الداخلي وتنسيق المواقع وإدارة التنفيذ. كل تصميم يُبنى نموذجه ويُصوَّر كاملًا نهارًا وليلًا، ليرى العميل بيته قبل أن يوجد.',
  },
]

export const TIMELINE: { year: string; title: Txt; body: Txt }[] = [
  { year: '2012', title: { en: 'Architecture degree', ar: 'شهادة العمارة' }, body: { en: 'Graduated in architecture in Lebanon.', ar: 'تخرّجت في العمارة في لبنان.' } },
  { year: '2014', title: { en: 'Practice in Beirut', ar: 'العمل في بيروت' }, body: { en: 'Residential and hospitality projects across Lebanon.', ar: 'مشاريع سكنية وضيافة في أنحاء لبنان.' } },
  { year: '2017', title: { en: 'Move to Dubai', ar: 'الانتقال إلى دبي' }, body: { en: 'Villas and interiors across the Gulf.', ar: 'فلل وتصميم داخلي في أنحاء الخليج.' } },
  { year: '2020', title: { en: 'Studio 35 founded', ar: 'تأسيس استوديو 35' }, body: { en: 'One studio for architecture, interiors, landscape and management.', ar: 'استوديو واحد للعمارة والتصميم الداخلي والتنسيق والإدارة.' } },
  { year: '2026', title: { en: 'Rashidiya Villa', ar: 'فيلا الراشدية' }, body: { en: 'A courtyard villa, designed inside and out.', ar: 'فيلا بفناء، مصمَّمة من الداخل والخارج.' } },
]

export const PRESS: { year: string; title: Txt; org: Txt; kind: 'award' | 'press' | 'talk' }[] = [
  { year: '2025', title: { en: 'Residential interior of the year, shortlist', ar: 'القائمة القصيرة لأفضل تصميم داخلي سكني' }, org: { en: 'Regional design awards', ar: 'جوائز التصميم الإقليمية' }, kind: 'award' },
  { year: '2024', title: { en: 'Feature: courtyard living in the Gulf', ar: 'مقال: العيش حول الفناء في الخليج' }, org: { en: 'Architecture magazine', ar: 'مجلة عمارة' }, kind: 'press' },
  { year: '2024', title: { en: 'Talk: designing for shade', ar: 'محاضرة: التصميم من أجل الظل' }, org: { en: 'Design week', ar: 'أسبوع التصميم' }, kind: 'talk' },
  { year: '2023', title: { en: 'Best villa landscape, commended', ar: 'تنويه لأفضل تنسيق فيلا' }, org: { en: 'Landscape awards', ar: 'جوائز تنسيق المواقع' }, kind: 'award' },
]

/** Globe markers. Dayana will send the real list; UAE and Lebanon are her bases. */
export const COUNTRIES: { id: string; name: Txt; ll: [number, number]; projects: number; base?: boolean; sample?: boolean }[] = [
  { id: 'AE', name: { en: 'United Arab Emirates', ar: 'الإمارات' }, ll: [25.2048, 55.2708], projects: 24, base: true },
  { id: 'LB', name: { en: 'Lebanon', ar: 'لبنان' }, ll: [33.8938, 35.5018], projects: 18, base: true },
  { id: 'SA', name: { en: 'Saudi Arabia', ar: 'السعودية' }, ll: [24.7136, 46.6753], projects: 6, sample: true },
  { id: 'QA', name: { en: 'Qatar', ar: 'قطر' }, ll: [25.2854, 51.531], projects: 3, sample: true },
  { id: 'OM', name: { en: 'Oman', ar: 'عُمان' }, ll: [23.588, 58.3829], projects: 3, sample: true },
  { id: 'CY', name: { en: 'Cyprus', ar: 'قبرص' }, ll: [34.7071, 33.0226], projects: 2, sample: true },
  { id: 'FR', name: { en: 'France', ar: 'فرنسا' }, ll: [48.8566, 2.3522], projects: 2, sample: true },
  { id: 'GB', name: { en: 'United Kingdom', ar: 'المملكة المتحدة' }, ll: [51.5072, -0.1276], projects: 2, sample: true },
]
