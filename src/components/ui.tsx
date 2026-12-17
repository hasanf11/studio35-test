import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { gsap, reducedMotion } from '../lib/smooth'
import { useLang } from '../i18n'
import { SITE } from '../site'

/** Small chip on figures that are placeholders until Dayana sends the real ones. */
export function Sample({ className }: { className?: string }) {
  const { t } = useLang()
  if (!SITE.showSampleTags) return null
  return (
    <span
      className={clsx('inline-flex h-[1.35rem] items-center rounded-full border border-sand/50 px-2 align-middle text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-sand', className)}
      title="Placeholder until Dayana sends the real value"
    >
      {t('sample')}
    </span>
  )
}

/** Fades and lifts its children in once they enter the viewport. */
export function Reveal({ children, className, delay = 0, y = 40, stagger = 0, selector, as: Tag = 'div' }: {
  children: ReactNode; className?: string; delay?: number; y?: number; stagger?: number; selector?: string; as?: 'div' | 'section' | 'li' | 'ul' | 'p'
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = ref.current!
    const targets = selector ? el.querySelectorAll(selector) : [el]
    const ctx = gsap.context(() => {
      gsap.fromTo(targets, { y, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay, stagger,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [delay, y, stagger, selector])
  const T = Tag as 'div'
  return <T ref={ref} className={className}>{children}</T>
}

/** An image that slowly moves against the scroll inside its frame. */
export function Parallax({ children, className, amount = 12 }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = ref.current!
    const inner = el.firstElementChild as HTMLElement
    const ctx = gsap.context(() => {
      gsap.fromTo(inner, { yPercent: -amount / 2, scale: 1 + amount / 100 }, {
        yPercent: amount / 2, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [amount])
  return <div ref={ref} className={clsx('overflow-hidden', className)}><div className="h-full w-full will-change-transform">{children}</div></div>
}

/** A frame that opens like a curtain when it scrolls into view. */
export function ClipReveal({ children, className, from = 'bottom' }: { children: ReactNode; className?: string; from?: 'bottom' | 'side' }) {
  const ref = useRef<HTMLDivElement>(null)
  const { dir } = useLang()
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = ref.current!
    const start = from === 'bottom' ? 'inset(100% 0 0 0)' : dir === 'rtl' ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { clipPath: start }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [from, dir])
  return <div ref={ref} className={className}>{children}</div>
}

export function SectionHead({ eyebrow, title, children, className, align = 'start' }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode; className?: string; align?: 'start' | 'center' }) {
  return (
    <Reveal className={clsx('mb-12 md:mb-20', align === 'center' && 'text-center', className)} selector=".sh-i" stagger={0.08}>
      {eyebrow && <div className="sh-i eyebrow mb-5 flex items-center gap-3"><span className="h-px w-8 bg-current opacity-50" />{eyebrow}</div>}
      <h2 className="sh-i display text-[clamp(2.6rem,6.4vw,6.2rem)] text-ink">{title}</h2>
      {children && <div className={clsx('sh-i mt-6 max-w-xl text-[1.02rem] leading-relaxed text-ink-2', align === 'center' && 'mx-auto')}>{children}</div>}
    </Reveal>
  )
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={clsx('h-4 w-4 rtl:-scale-x-100', className)} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Button({ to, href, children, variant = 'solid', className, onClick }: {
  to?: string; href?: string; children: ReactNode; variant?: 'solid' | 'ghost' | 'light'; className?: string; onClick?: () => void
}) {
  const cls = clsx(
    'group inline-flex h-12 items-center gap-3 rounded-full px-6 text-[0.86rem] font-semibold transition-[background-color,color,border-color] duration-500',
    variant === 'solid' && 'bg-ink text-bg hover:bg-teal hover:text-white',
    variant === 'ghost' && 'border border-line text-ink hover:border-ink',
    variant === 'light' && 'bg-[#f6f1e8] text-[#0b1415] hover:bg-white',
    className,
  )
  const inner = (
    <>
      <span>{children}</span>
      <span className="relative grid h-6 w-6 place-items-center overflow-hidden">
        <Arrow className="transition-transform duration-500 group-hover:translate-x-6 rtl:group-hover:-translate-x-6" />
        <Arrow className="absolute -translate-x-6 transition-transform duration-500 group-hover:translate-x-0 rtl:translate-x-6" />
      </span>
    </>
  )
  if (to) return <Link to={to} className={cls} onClick={onClick}>{inner}</Link>
  if (href) return <a href={href} className={cls} target="_blank" rel="noreferrer" onClick={onClick}>{inner}</a>
  return <button type="button" className={cls} onClick={onClick}>{inner}</button>
}

export function Marquee({ children, speed = 40, className }: { children: ReactNode; speed?: number; className?: string }) {
  return (
    <div className={clsx('flex overflow-hidden', className)} dir="ltr">
      <div className="marquee-track flex shrink-0 items-center" style={{ animation: `marquee ${speed}s linear infinite` }}>
        {children}
        {children}
      </div>
    </div>
  )
}
