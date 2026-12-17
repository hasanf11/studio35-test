import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { gsap, lockScroll } from '../lib/smooth'
import { useLang } from '../i18n'
import { NAV } from './Header'
import { SITE, waLink } from '../site'

/** Full-screen menu: staggered colour layers sweep in, then the links rise one by one
 *  (the movement follows React Bits' StaggeredMenu, rebuilt for router links and RTL). */
export default function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, dir } = useLang()
  const loc = useLocation()
  const root = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    const from = dir === 'rtl' ? -100 : 100
    gsap.set(q('.mn-layer, .mn-panel'), { xPercent: from })
    gsap.set(q('.mn-item'), { yPercent: 120, rotate: dir === 'rtl' ? -6 : 6 })
    gsap.set(q('.mn-foot'), { opacity: 0, y: 12 })
    tl.current = gsap
      .timeline({ paused: true })
      .set(el, { visibility: 'visible' })
      .to(q('.mn-layer'), { xPercent: 0, duration: 0.6, ease: 'power4.out', stagger: 0.08 })
      .to(q('.mn-panel'), { xPercent: 0, duration: 0.7, ease: 'power4.out' }, '-=0.45')
      .to(q('.mn-item'), { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: 0.06 }, '-=0.4')
      .to(q('.mn-foot'), { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.05 }, '-=0.7')
    return () => { tl.current?.kill() }
  }, [dir])

  useEffect(() => {
    const t1 = tl.current
    if (!t1) return
    if (open) { t1.timeScale(1).play(); lockScroll(true) } else { t1.timeScale(1.8).reverse(); lockScroll(false) }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div ref={root} id="site-menu" className="invisible fixed inset-0 z-[55]" aria-hidden={!open}>
      <div className="absolute inset-0" onClick={onClose} />
      <div className="mn-layer absolute inset-y-0 end-0 w-full bg-[#3e7379] md:w-[min(640px,60vw)]" />
      <div className="mn-layer absolute inset-y-0 end-0 w-full bg-[#1f3a3d] md:w-[min(640px,60vw)]" />
      <div className="mn-panel absolute inset-y-0 end-0 flex w-full flex-col bg-bg px-[clamp(1.5rem,6vw,4rem)] pb-10 pt-28 md:w-[min(640px,60vw)]">
        <nav className="flex flex-col gap-1" aria-label="Menu">
          {NAV.map((n, i) => {
            const active = n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)
            return (
              <div key={n.to} className="overflow-hidden">
                <Link
                  to={n.to}
                  onClick={onClose}
                  tabIndex={open ? 0 : -1}
                  className="mn-item group flex items-baseline gap-4 py-1 will-change-transform"
                >
                  <span className="w-7 text-xs tabular-nums text-teal">{String(i + 1).padStart(2, '0')}</span>
                  <span className={`display text-[clamp(3rem,min(12vw,8.5vh),5rem)] transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-teal rtl:group-hover:-translate-x-2 ${active ? 'text-teal' : 'text-ink'}`}>
                    {t(n.key)}
                  </span>
                </Link>
              </div>
            )
          })}
        </nav>
        <div className="mt-auto grid gap-6 pt-10 text-sm text-ink-2 sm:grid-cols-2">
          <div className="mn-foot">
            <div className="eyebrow mb-2">{t('basedIn')}</div>
            <div>{SITE.offices.map((o) => o.city.en).join(' · ')}</div>
          </div>
          <div className="mn-foot flex flex-wrap gap-x-5 gap-y-2">
            <a className="ulink" href={waLink('Hello Studio 35')} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>WhatsApp</a>
            {SITE.instagram && <a className="ulink" href={SITE.instagram} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>Instagram</a>}
            {SITE.email && <a className="ulink" href={`mailto:${SITE.email}`} tabIndex={open ? 0 : -1}>{SITE.email}</a>}
          </div>
        </div>
      </div>
    </div>
  )
}
