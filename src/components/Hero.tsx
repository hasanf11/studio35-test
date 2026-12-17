import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import SplitText from './rb/SplitText'
import { gsap, reducedMotion } from '../lib/smooth'
import { srcSet, url, meta } from '../data/images'
import { useLang, type Txt } from '../i18n'
import { HERO } from '../data/content'
import { Arrow } from './ui'

export const HERO_FRAMES: { k: string; night?: string; cap: Txt; to: string }[] = [
  { k: 'exterior-day/v3', night: 'exterior-night/n6', cap: { en: 'Rashidiya Villa · The pool court', ar: 'فيلا الراشدية · فناء المسبح' }, to: '/projects/rashidiya-villa' },
  { k: 'living/v8', cap: { en: 'Rashidiya Villa · Gallery to the court', ar: 'فيلا الراشدية · الممر المطل على الفناء' }, to: '/projects/rashidiya-villa' },
  { k: 'exterior-day/v12', night: 'exterior-night/n2', cap: { en: 'Rashidiya Villa · The entrance', ar: 'فيلا الراشدية · المدخل' }, to: '/projects/rashidiya-villa' },
  { k: 'kitchen/v1', cap: { en: 'Rashidiya Villa · Dining under the arch', ar: 'فيلا الراشدية · الطعام تحت القوس' }, to: '/projects/rashidiya-villa' },
  { k: 'exterior-day/v11', night: 'exterior-night/n1', cap: { en: 'Rashidiya Villa · From above', ar: 'فيلا الراشدية · من الأعلى' }, to: '/projects/rashidiya-villa' },
]
const HOLD = 6.5

function Frame({ k, active, prev, night }: { k: string; active: boolean; prev: boolean; night?: string }) {
  const m = meta(k)
  return (
    <div
      className={clsx('absolute inset-0 transition-opacity duration-[1600ms] ease-in-out', active ? 'z-[2] opacity-100' : prev ? 'z-[1] opacity-100' : 'z-0 opacity-0')}
      aria-hidden={!active}
    >
      <div className={clsx('absolute inset-0 will-change-transform', active && 'hero-kb')}>
        <img src={url(k, m.sizes[Math.min(1, m.sizes.length - 1)])} srcSet={srcSet(k)} sizes="100vw" alt="" className="absolute inset-0 h-full w-full object-cover" decoding="async" />
        {night && (
          <img src={url(night, meta(night).sizes[1] ?? meta(night).sizes[0])} srcSet={srcSet(night)} sizes="100vw" alt="" decoding="async"
            className={clsx('absolute inset-0 h-full w-full object-cover', active && 'hero-dusk')} style={{ opacity: 0 }} />
        )}
      </div>
    </div>
  )
}

export default function Hero({ ready }: { ready: boolean }) {
  const { L, lang, t } = useLang()
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!ready) return
    const id = window.setInterval(() => {
      setI((c) => { setPrev(c); return (c + 1) % HERO_FRAMES.length })
    }, HOLD * 1000)
    return () => window.clearInterval(id)
  }, [ready])

  // the hero sinks and darkens as the page scrolls past it
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = root.current!
    const ctx = gsap.context(() => {
      gsap.to('.hero-media', { yPercent: 18, scale: 1.06, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.hero-copy', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: '70% top', scrub: true } })
      gsap.to('.hero-shade', { opacity: 0.75, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    if (!ready) return
    const el = root.current!
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-fade', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, delay: 0.7 })
      gsap.fromTo('.hero-media', { scale: 1.18 }, { scale: 1, duration: 2.6, ease: 'expo.out' })
    }, el)
    return () => ctx.revert()
  }, [ready])

  const title = lang === 'ar' ? 'عمارة الضوء والظل' : 'Architecture of light and shade'
  return (
    <section ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#0b1415] text-[#f6f1e8]">
      <style>{`
        @keyframes heroKb { from { transform: scale(1.12) translate3d(0,0,0) } to { transform: scale(1) translate3d(-1.5%, -1%, 0) } }
        @keyframes heroDusk { 0%, 45% { opacity: 0 } 85%, 100% { opacity: 1 } }
        .hero-kb { animation: heroKb ${HOLD + 2}s cubic-bezier(.25,.1,.25,1) both }
        .hero-dusk { animation: heroDusk ${HOLD}s ease-in-out both }
      `}</style>
      <div className="hero-media absolute inset-0 origin-center">
        {HERO_FRAMES.map((f, n) => (
          <Frame key={f.k} k={f.k} night={f.night} active={n === i} prev={n === prev} />
        ))}
      </div>
      <div className="hero-shade pointer-events-none absolute inset-0 bg-[#0b1415] opacity-0" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,20,21,.55)_0%,rgba(11,20,21,0)_22%,rgba(11,20,21,0)_45%,rgba(11,20,21,.85)_100%)]" />

      <div className="hero-copy container-x relative z-10 flex h-full flex-col justify-end pb-10 md:pb-14">
        <div className="hero-fade eyebrow mb-6 !text-[#f6f1e8]/70 opacity-0">Studio 35 · Dayana Hamad</div>
        <div className="max-w-[15ch] min-h-[2.1em] text-[clamp(3.1rem,min(9.2vw,14vh),10.5rem)]">
          {ready ? (
            <SplitText
              key={lang}
              text={title}
              tag="h1"
              className="display !text-[1em]"
              splitType={lang === 'ar' ? 'words' : 'chars'}
              effect="rise"
              duration={1.3}
              delay={lang === 'ar' ? 90 : 28}
              ease="expo.out"
              mask
              trigger="load"
              textAlign="start"
            />
          ) : (
            <h1 className="display invisible">{title}</h1>
          )}
        </div>
        <div className="mt-10 grid gap-8 border-t border-white/15 pt-6 md:grid-cols-[1fr_auto] md:items-end">
          <p className="hero-fade max-w-xl text-[0.98rem] leading-relaxed text-[#f6f1e8]/80 opacity-0">{L(HERO.lead)}</p>
          <div className="hero-fade flex flex-wrap items-center gap-3 opacity-0">
            <Link to="/projects" className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#f6f1e8] px-6 text-[0.86rem] font-semibold text-[#0b1415] transition-colors hover:bg-white">
              {t('projects')} <Arrow className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
            <Link to="/contact" className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 text-[0.86rem] font-semibold transition-colors hover:border-white">
              {t('startProject')}
            </Link>
          </div>
        </div>
        <div className="hero-fade mt-8 flex items-center gap-5 pe-20 opacity-0 lg:pe-0">
          <div className="flex gap-1.5" role="tablist" aria-label="Hero images">
            {HERO_FRAMES.map((f, n) => (
              <button
                key={f.k}
                role="tab"
                aria-selected={n === i}
                aria-label={L(f.cap)}
                onClick={() => { setPrev(i); setI(n) }}
                className="relative h-[3px] w-10 overflow-hidden rounded-full bg-white/20 md:w-16"
              >
                <span
                  key={`${n}-${i}`}
                  className="absolute inset-y-0 start-0 bg-[#f6f1e8]"
                  style={{ width: n < i ? '100%' : n === i ? undefined : '0%', animation: n === i && ready ? `heroBar ${HOLD}s linear both` : undefined }}
                />
              </button>
            ))}
          </div>
          <Link to={HERO_FRAMES[i].to} className="truncate text-xs text-[#f6f1e8]/70 transition-colors hover:text-white">{L(HERO_FRAMES[i].cap)}</Link>
          <style>{`@keyframes heroBar { from { width: 0% } to { width: 100% } }`}</style>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-10 end-[clamp(1.25rem,4vw,4rem)] z-10 hidden flex-col items-center gap-3 text-[0.62rem] uppercase tracking-[0.3em] text-white/60 lg:flex">
        <span className="[writing-mode:vertical-rl]">{t('scroll')}</span>
        <span className="relative h-14 w-px overflow-hidden bg-white/20"><span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollCue_2s_ease-in-out_infinite] bg-white" /></span>
        <style>{`@keyframes scrollCue { 0% { transform: translateY(-100%) } 100% { transform: translateY(200%) } }`}</style>
      </div>
    </section>
  )
}
