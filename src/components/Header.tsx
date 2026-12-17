import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { useLang, type UIKey } from '../i18n'
import { useTheme } from '../theme'
import LogoMark from './LogoMark'
import Menu from './Menu'
import { getLenis } from '../lib/smooth'

export const NAV: { to: string; key: UIKey }[] = [
  { to: '/', key: 'home' },
  { to: '/projects', key: 'projects' },
  { to: '/studio', key: 'studio' },
  { to: '/services', key: 'services' },
  { to: '/archive', key: 'archive' },
  { to: '/press', key: 'press' },
  { to: '/contact', key: 'contact' },
]

export function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLang()
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
      className={clsx('group relative grid h-9 min-w-9 place-items-center rounded-full border border-current/20 px-3 text-[0.78rem] font-semibold transition-colors hover:border-current/60', className)}
      aria-label={lang === 'en' ? 'العربية' : 'English'}
    >
      <span className={lang === 'en' ? 'font-arabic' : 'font-sans'}>{lang === 'en' ? 'ع' : 'EN'}</span>
    </button>
  )
}

export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const { t } = useLang()
  return (
    <button
      type="button"
      onClick={toggle}
      className={clsx('grid h-9 w-9 place-items-center rounded-full border border-current/20 transition-colors hover:border-current/60', className)}
      aria-label={theme === 'dark' ? t('light') : t('dark')}
      title={theme === 'dark' ? t('light') : t('dark')}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
        {theme === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="12" y1="2.5" x2="12" y2="4.8" transform={`rotate(${a} 12 12)`} strokeLinecap="round" />
            ))}
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
        )}
      </svg>
    </button>
  )
}

/** Transparent over the hero, glass once the page scrolls; hides while scrolling down. */
export default function Header({ overHero }: { overHero: boolean }) {
  const { t } = useLang()
  const loc = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const last = useRef(0)

  useEffect(() => setOpen(false), [loc.pathname])

  useEffect(() => {
    const onScroll = () => {
      const y = getLenis()?.scroll ?? window.scrollY
      setScrolled(y > 40)
      if (Math.abs(y - last.current) > 6) {
        setHidden(y > last.current && y > 320)
        last.current = y
      }
    }
    onScroll()
    const lenis = getLenis()
    if (lenis) { lenis.on('scroll', onScroll); return () => lenis.off('scroll', onScroll) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const light = overHero && !scrolled && !open
  return (
    <>
      <header
        className={clsx(
          'fixed inset-x-0 top-0 z-[60] transition-[transform,background-color,color,backdrop-filter,border-color] duration-700 ease-out-expo',
          hidden && !open ? '-translate-y-full' : 'translate-y-0',
          scrolled && !open ? 'border-b border-line bg-[var(--glass)] backdrop-blur-xl' : 'border-b border-transparent',
          light ? 'text-[#f6f1e8]' : 'text-ink',
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6 md:h-[84px]">
          <Link to="/" className="flex items-center gap-3" aria-label={`Studio 35 · ${t('home')}`}>
            <LogoMark size={38} />
            <span className="hidden leading-none sm:block">
              <span className="block text-[0.82rem] font-semibold tracking-[0.28em]">STUDIO 35</span>
              <span className="mt-1 block text-[0.68rem] tracking-[0.18em] opacity-60">DAYANA HAMAD</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
            {NAV.filter((n) => n.key !== 'press').map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) => clsx('ulink py-1 text-[0.82rem] font-medium tracking-wide transition-opacity', isActive ? 'opacity-100 [background-size:100%_1px]' : 'opacity-70 hover:opacity-100')}
              >
                {t(n.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangSwitch />
            <ThemeSwitch />
            <Link
              to="/contact"
              className={clsx(
                'ms-2 hidden h-9 items-center rounded-full px-5 text-[0.8rem] font-semibold transition-colors md:inline-flex',
                light ? 'bg-[#f6f1e8] text-[#0b1415] hover:bg-white' : 'bg-ink text-bg hover:bg-teal',
              )}
            >
              {t('startProject')}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="ms-1 flex h-9 items-center gap-2 rounded-full border border-current/20 px-3 text-[0.78rem] font-semibold xl:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
            >
              <span className="relative block h-3 w-4">
                <span className={clsx('absolute inset-x-0 top-0 h-[1.5px] bg-current transition-transform duration-500', open && 'translate-y-[5px] rotate-45')} />
                <span className={clsx('absolute inset-x-0 bottom-0 h-[1.5px] bg-current transition-transform duration-500', open && '-translate-y-[5.5px] -rotate-45')} />
              </span>
              <span className="hidden sm:inline">{open ? t('close') : t('menu')}</span>
            </button>
          </div>
        </div>
      </header>
      <Menu open={open} onClose={() => setOpen(false)} />
    </>
  )
}
