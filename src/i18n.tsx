import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'ar'
export type Txt = { en: string; ar: string }

const UI = {
  home: { en: 'Home', ar: 'الرئيسية' },
  projects: { en: 'Projects', ar: 'المشاريع' },
  studio: { en: 'Studio', ar: 'الاستوديو' },
  services: { en: 'Services', ar: 'الخدمات' },
  archive: { en: 'Archive', ar: 'الأرشيف' },
  press: { en: 'Press and awards', ar: 'الصحافة والجوائز' },
  contact: { en: 'Contact', ar: 'تواصل' },
  menu: { en: 'Menu', ar: 'القائمة' },
  close: { en: 'Close', ar: 'إغلاق' },
  sample: { en: 'Sample', ar: 'مثال' },
  viewProject: { en: 'View project', ar: 'عرض المشروع' },
  allProjects: { en: 'All projects', ar: 'كل المشاريع' },
  startProject: { en: 'Start a project', ar: 'ابدأ مشروعك' },
  scroll: { en: 'Scroll', ar: 'مرّر' },
  day: { en: 'Day', ar: 'نهار' },
  night: { en: 'Night', ar: 'ليل' },
  dark: { en: 'Dark', ar: 'داكن' },
  light: { en: 'Light', ar: 'فاتح' },
  loading: { en: 'Loading the studio', ar: 'جارٍ تحميل الاستوديو' },
  next: { en: 'Next project', ar: 'المشروع التالي' },
  whatsapp: { en: 'Chat on WhatsApp', ar: 'تحدث عبر واتساب' },
  instagram: { en: 'Instagram', ar: 'إنستغرام' },
  rights: { en: 'All rights reserved.', ar: 'جميع الحقوق محفوظة.' },
  backTop: { en: 'Back to top', ar: 'العودة للأعلى' },
  location: { en: 'Location', ar: 'الموقع' },
  year: { en: 'Year', ar: 'السنة' },
  area: { en: 'Built area', ar: 'المساحة المبنية' },
  plot: { en: 'Plot', ar: 'مساحة الأرض' },
  scope: { en: 'Scope', ar: 'نطاق العمل' },
  status: { en: 'Status', ar: 'الحالة' },
  type: { en: 'Type', ar: 'النوع' },
  all: { en: 'All', ar: 'الكل' },
  sqm: { en: 'm²', ar: 'م²' },
  basedIn: { en: 'Based in the UAE and Lebanon', ar: 'مقرّنا الإمارات ولبنان' },
}
export type UIKey = keyof typeof UI

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: UIKey) => string; L: (x: Txt | string | undefined) => string; dir: 'ltr' | 'rtl' }
const LangCtx = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (document.documentElement.lang === 'ar' ? 'ar' : 'en'))
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try { localStorage.setItem('s35-lang', l) } catch { /* private mode */ }
  }, [])
  useEffect(() => {
    const el = document.documentElement
    el.lang = lang
    el.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  const value = useMemo<Ctx>(() => ({
    lang,
    setLang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    t: (k) => UI[k][lang],
    L: (x) => (x == null ? '' : typeof x === 'string' ? x : x[lang]),
  }), [lang, setLang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang() {
  const c = useContext(LangCtx)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export function fmtNum(n: number, lang: Lang) {
  const s = n.toLocaleString('en-US')
  return lang === 'ar' ? s.replace(/\d/g, (d) => AR_DIGITS[+d]).replace(/,/g, '٬') : s
}
