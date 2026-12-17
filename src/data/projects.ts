import type { Txt } from '../i18n'
import { has } from './images'

export type Cat = 'architecture' | 'interior' | 'landscape' | 'management'
export const CATS: { id: Cat; name: Txt }[] = [
  { id: 'architecture', name: { en: 'Architecture', ar: 'العمارة' } },
  { id: 'interior', name: { en: 'Interiors', ar: 'التصميم الداخلي' } },
  { id: 'landscape', name: { en: 'Landscape', ar: 'تنسيق المواقع' } },
  { id: 'management', name: { en: 'Project management', ar: 'إدارة المشاريع' } },
]

export type Space = { id: string; name: Txt; images: string[] }
export type Room = { id: string; name: Txt; rect: [number, number, number, number]; image: string }

export type Project = {
  slug: string
  title: Txt
  kicker: Txt
  cats: Cat[]
  city: Txt
  country: Txt
  iso: string
  ll: [number, number]
  year: number
  area?: number
  plot?: number
  status: Txt
  cover: string
  coverNight?: string
  summary: Txt
  story?: Txt[]
  spaces: Space[]
  /** day render key -> night render key */
  dayNight?: [string, string][]
  /** rooms on the plan, in plan metres [x, y, w, h] */
  rooms?: Room[]
  /** fields still waiting for Dayana's real values */
  sample: string[]
  signature?: boolean
}

const range = (prefix: string, keys: (string | number)[]) => keys.map((k) => `${prefix}/${typeof k === 'number' ? `v${k}` : k}`)

export const PROJECTS: Project[] = [
  {
    slug: 'rashidiya-villa',
    title: { en: 'Rashidiya Villa', ar: 'فيلا الراشدية' },
    kicker: { en: 'A courtyard home around a long pool', ar: 'بيت بفناء يلتفّ حول مسبح طويل' },
    cats: ['architecture', 'interior', 'landscape'],
    city: { en: 'Dubai', ar: 'دبي' },
    country: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    iso: 'AE',
    ll: [25.2285, 55.3943],
    year: 2026,
    area: 600,
    plot: 1690,
    status: { en: 'Design complete', ar: 'اكتمل التصميم' },
    cover: 'exterior-day/v3',
    coverNight: 'exterior-night/n6',
    summary: {
      en: 'An L-shaped family villa that wraps a long pool court. Arched openings, screened parapets and a grid of date palms keep the garden shaded through the day and glowing at night.',
      ar: 'فيلا عائلية على شكل حرف L تحيط بفناء ومسبح طويل. الأقواس والأسوار المخرّمة وصفوف النخيل تمنح الحديقة ظلًا طوال النهار ودفئًا في المساء.',
    },
    story: [
      {
        en: 'The plan is a simple L: bedrooms and the family living room along one wing, kitchen, dining and the gym along the other, all facing the water. Every main room opens to the court through tall pointed arches.',
        ar: 'المخطط بسيط على شكل حرف L: غرف النوم والمعيشة في جناح، والمطبخ والطعام والنادي الرياضي في الجناح الآخر، وكلها تطل على الماء. كل غرفة رئيسية تنفتح على الفناء عبر أقواس مدببة عالية.',
      },
      {
        en: 'Materials stay close to the land: sand-coloured render, timber doors, stone paving and planted beds. Inside, the palette turns warm and quiet, with walnut, marble and soft daylight.',
        ar: 'المواد قريبة من طبيعة المكان: لياسة بلون الرمل، أبواب خشبية، أرضيات حجرية وأحواض مزروعة. وفي الداخل تصبح الألوان دافئة وهادئة مع خشب الجوز والرخام والضوء الناعم.',
      },
    ],
    spaces: [
      { id: 'exterior', name: { en: 'The court', ar: 'الفناء' }, images: range('exterior-day', [3, 1, 13, 6, 8, 2, 4, 9, 10, 12, 11, 5, 7]) },
      { id: 'living', name: { en: 'Living and gallery', ar: 'المعيشة والممر' }, images: range('living', [2, 3, 8, 1, 6, 7, 5, 4]) },
      { id: 'kitchen', name: { en: 'Kitchen and dining', ar: 'المطبخ والطعام' }, images: range('kitchen', [1, 2, 4, 3, 5, 6, 7]) },
      { id: 'master', name: { en: 'Master suite', ar: 'الجناح الرئيسي' }, images: range('master', [2, 1, 4, 3, 5, 6]) },
      { id: 'bedroom-1', name: { en: 'Bedroom one', ar: 'غرفة النوم الأولى' }, images: range('bedroom-1', ['bed01b', 'bed01a', 'bath02', 'bath01']) },
      { id: 'bedroom-2', name: { en: 'Bedroom two', ar: 'غرفة النوم الثانية' }, images: range('bedroom-2', ['bed02', 'bed02a', 'bath01', 'bath03', 'bath02', 'bath04']) },
      {
        id: 'gym',
        name: { en: 'Gym', ar: 'النادي الرياضي' },
        images: range('gym', ['enscape-2026-07-16-21-12-08', 'enscape-2026-07-16-21-13-44', 'enscape-2026-07-16-21-10-41', 'enscape-2026-07-16-21-08-42', 'enscape-2026-07-16-21-09-41']),
      },
    ],
    dayNight: [
      ['exterior-day/v3', 'exterior-night/n6'],
      ['exterior-day/v11', 'exterior-night/n1'],
      ['exterior-day/v12', 'exterior-night/n2'],
      ['exterior-day/v13', 'exterior-night/n3'],
      ['exterior-day/v1', 'exterior-night/n4'],
      ['exterior-day/v2', 'exterior-night/n5'],
      ['exterior-day/v4', 'exterior-night/n7'],
      ['exterior-day/v5', 'exterior-night/n8'],
      ['exterior-day/v6', 'exterior-night/n9'],
      ['exterior-day/v8', 'exterior-night/n10'],
      ['exterior-day/v9', 'exterior-night/n11'],
    ],
    rooms: [
      { id: 'bedroom-2', name: { en: 'Bedroom two', ar: 'غرفة النوم الثانية' }, rect: [7.3, 3.9, 4.9, 4.6], image: 'bedroom-2/bed02' },
      { id: 'bedroom-1', name: { en: 'Bedroom one', ar: 'غرفة النوم الأولى' }, rect: [3.4, 5.9, 3.9, 5.0], image: 'bedroom-1/bed01b' },
      { id: 'living', name: { en: 'Living', ar: 'المعيشة' }, rect: [3.4, 12.2, 7.1, 6.8], image: 'living/v2' },
      { id: 'master', name: { en: 'Master suite', ar: 'الجناح الرئيسي' }, rect: [3.4, 21.6, 4.6, 6.2], image: 'master/v2' },
      { id: 'kitchen', name: { en: 'Kitchen and dining', ar: 'المطبخ والطعام' }, rect: [16.1, 3.8, 6.2, 8.6], image: 'kitchen/v1' },
      { id: 'gym', name: { en: 'Gym', ar: 'النادي الرياضي' }, rect: [22.4, 3.8, 10.4, 8.6], image: 'gym/enscape-2026-07-16-21-12-08' },
      { id: 'court', name: { en: 'Pool court', ar: 'فناء المسبح' }, rect: [12.6, 14.2, 21.4, 7.6], image: 'exterior-day/v3' },
    ],
    sample: ['city', 'year', 'area', 'plot', 'status'],
    signature: true,
  },
  {
    slug: 'drive-through-retail',
    title: { en: 'Drive-through Retail', ar: 'مجمّع تجاري للسيارات' },
    kicker: { en: 'Shopping without leaving the car', ar: 'تسوّق دون مغادرة السيارة' },
    cats: ['architecture', 'landscape'],
    city: { en: 'Dubai', ar: 'دبي' },
    country: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    iso: 'AE',
    ll: [25.118, 55.205],
    year: 2025,
    area: 2400,
    status: { en: 'Concept', ar: 'تصميم مبدئي' },
    cover: 'earlier/r02',
    summary: {
      en: 'A drive lane lined with green walls and timber screens, with a sail canopy that marks the arrival. Built for evenings, when the lighting takes over.',
      ar: 'مسار للسيارات تحيط به جدران خضراء وحواجز خشبية، ومظلة شراعية تعلن الوصول. صُمّم للمساء حين تتولّى الإضاءة المشهد.',
    },
    spaces: [{ id: 'all', name: { en: 'The drive', ar: 'المسار' }, images: ['earlier/r02', 'earlier/r01', 'earlier/r03'] }],
    sample: ['city', 'year', 'area', 'status', 'title'],
  },
  {
    slug: 'villa-interior',
    title: { en: 'Villa Interior', ar: 'تصميم داخلي لفيلا' },
    kicker: { en: 'Walnut, stone and daylight', ar: 'خشب الجوز والحجر وضوء النهار' },
    cats: ['interior'],
    city: { en: 'Dubai', ar: 'دبي' },
    country: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    iso: 'AE',
    ll: [25.205, 55.245],
    year: 2025,
    area: 420,
    status: { en: 'Completed design', ar: 'اكتمل التصميم' },
    cover: 'earlier/r07',
    summary: {
      en: 'Ground floor living, dining and family rooms for a private villa. Warm walnut joinery, a black marble centrepiece and a soft, curved furniture plan.',
      ar: 'المعيشة والطعام وغرفة العائلة في الطابق الأرضي لفيلا خاصة. نجارة دافئة من خشب الجوز، وقطعة مركزية من الرخام الأسود، وتوزيع أثاث بخطوط منحنية ناعمة.',
    },
    spaces: [{ id: 'all', name: { en: 'Ground floor', ar: 'الطابق الأرضي' }, images: ['earlier/r07', 'earlier/r04', 'earlier/r05', 'earlier/r06', 'earlier/r08'] }],
    sample: ['city', 'year', 'area', 'status', 'title'],
  },
]

export const bySlug = (slug?: string) => PROJECTS.find((p) => p.slug === slug)
export const allImages = (p: Project) => p.spaces.flatMap((s) => s.images)

// Leave out any picture that has not been converted yet, so a missing file never shows as a broken image.
for (const p of PROJECTS) {
  p.spaces = p.spaces.map((s) => ({ ...s, images: s.images.filter(has) })).filter((s) => s.images.length)
  if (p.dayNight) p.dayNight = p.dayNight.filter(([d, n]) => has(d) && has(n))
}
