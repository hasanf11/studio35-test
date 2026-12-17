import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import PageTitle from '../components/PageTitle'
import Img from '../components/Img'
import CountUp from '../components/rb/CountUp'
import LogoMark from '../components/LogoMark'
import { Button, Parallax, Reveal, Sample, SectionHead } from '../components/ui'
import { BIO, NUMBERS, TIMELINE } from '../data/content'
import { useLang } from '../i18n'
import { usePageMeta } from '../lib/meta'
import { gsap, reducedMotion } from '../lib/smooth'

const Globe = lazy(() => import('../components/Globe'))

function Timeline() {
  const { L, lang } = useLang()
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = root.current!
    const ctx = gsap.context(() => {
      gsap.fromTo('.tl-line', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 70%', scrub: true } })
      gsap.utils.toArray<HTMLElement>('.tl-item').forEach((it) => {
        gsap.fromTo(it, { opacity: 0.15 }, { opacity: 1, scrollTrigger: { trigger: it, start: 'top 72%', end: 'top 50%', scrub: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])
  return (
    <div ref={root} className="relative">
      <div className="absolute inset-y-0 start-[5.5rem] w-px bg-line md:start-[11rem]">
        <div className="tl-line h-full w-full origin-top bg-teal" />
      </div>
      <ol className="space-y-16 md:space-y-24">
        {TIMELINE.map((x) => (
          <li key={x.year} className="tl-item grid grid-cols-[5.5rem_1fr] gap-8 md:grid-cols-[11rem_1fr] md:gap-16">
            <div className="display text-[clamp(1.8rem,3.4vw,3.2rem)] text-teal" dir="ltr">{x.year}</div>
            <div className="relative ps-2">
              <span className="absolute -start-[2.33rem] top-3 h-3 w-3 rounded-full border-2 border-teal bg-bg md:-start-[4.33rem]" />
              <h3 className="display text-[clamp(1.8rem,3vw,2.8rem)] text-ink">{L(x.title)}</h3>
              <p className="mt-3 max-w-lg text-ink-2">{L(x.body)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-12 flex items-center gap-3 text-xs text-ink-3"><Sample />{lang === 'ar' ? 'التواريخ أمثلة إلى أن ترسل دايانا سيرتها.' : 'Dates are placeholders until Dayana sends her CV.'}</div>
    </div>
  )
}

export default function Studio() {
  const { L, lang, t } = useLang()
  usePageMeta(`${t('studio')} · Studio 35`)
  return (
    <>
      <PageTitle
        eyebrow={lang === 'ar' ? 'دايانا حمد' : 'Dayana Hamad'}
        title={lang === 'ar' ? 'الاستوديو' : 'The studio'}
        lead={L(BIO[0])}
        aside={<img src="/brand/signature.png" alt="Dayana Hamad" className="w-48 opacity-80 [filter:var(--sig-filter)]" />}
      />
      <style>{`[data-theme='light'] { --sig-filter: brightness(0.15) }`}</style>

      <section className="container-x grid gap-10 pb-28 md:grid-cols-12 md:pb-40">
        <Reveal className="md:col-span-7">
          <Parallax className="aspect-[4/5] md:aspect-[4/4.6]"><Img k="living/v8" alt="Rashidiya Villa, gallery to the court" sizes="(min-width:768px) 58vw, 100vw" /></Parallax>
        </Reveal>
        <div className="flex flex-col justify-between gap-12 md:col-span-5">
          <Reveal className="flex items-center gap-5">
            <LogoMark size={88} />
            <div>
              <div className="text-sm font-semibold tracking-[0.24em]">STUDIO 35</div>
              <div className="mt-1 text-xs tracking-[0.2em] text-ink-3">{t('basedIn').toUpperCase()}</div>
            </div>
          </Reveal>
          <Reveal><p className="text-[1.08rem] leading-relaxed text-ink-2">{L(BIO[1])}</p></Reveal>
          <Reveal><Parallax className="aspect-[4/3]" amount={10}><Img k="kitchen/v7" alt="Rashidiya Villa, dining" sizes="(min-width:768px) 40vw, 100vw" /></Parallax></Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-bg-2 py-20">
        <div className="container-x grid grid-cols-2 gap-y-12 lg:grid-cols-4">
          {NUMBERS.map((n, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div className="display text-[clamp(2.8rem,5vw,4.8rem)] text-ink" dir="ltr" style={{ textAlign: lang === 'ar' ? 'right' : 'left' }}><CountUp to={n.value} duration={2.2} separator="," />{n.suffix}</div>
              <div className="mt-2 text-sm text-ink-2">{L(n.label)}</div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-28 md:py-40">
        <SectionHead eyebrow={lang === 'ar' ? 'المسيرة' : 'Career'} title={lang === 'ar' ? 'محطات' : 'Milestones'} />
        <Timeline />
      </section>

      <section className="container-x border-t border-line py-28 md:py-40">
        <SectionHead eyebrow={lang === 'ar' ? 'أين عملنا' : 'Where we work'} title={lang === 'ar' ? 'مشاريع في دول كثيرة' : 'Projects in many countries'} />
        <Suspense fallback={<div className="aspect-square" />}><Globe /></Suspense>
      </section>

      <section className="container-x pb-32">
        <Reveal className="flex flex-col items-start justify-between gap-8 border-t border-line pt-12 md:flex-row md:items-end">
          <p className="display max-w-[20ch] text-[clamp(2.2rem,4.4vw,4rem)] text-ink">{lang === 'ar' ? 'هل لديك أرض أو بيت أو مساحة؟ لنتحدث.' : 'A plot, a home, a space? Let’s talk.'}</p>
          <Button to="/contact">{t('startProject')}</Button>
        </Reveal>
      </section>
    </>
  )
}
