import { useLayoutEffect, useRef } from 'react'
import PageTitle from '../components/PageTitle'
import Img from '../components/Img'
import { Button, Reveal, SectionHead } from '../components/ui'
import { PROCESS, SERVICES } from '../data/content'
import { useLang } from '../i18n'
import { usePageMeta } from '../lib/meta'
import { gsap, reducedMotion } from '../lib/smooth'

const SERVICE_IMG: Record<string, string> = {
  architecture: 'exterior-day/v13',
  interior: 'living/v3',
  landscape: 'exterior-day/v6',
  management: 'exterior-day/v11',
  visualisation: 'exterior-night/n9',
}

function Process() {
  const { L } = useLang()
  const root = useRef<HTMLDivElement>(null)
  // desktop: the steps slide sideways while the section is pinned; mobile: a plain list
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = root.current!
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const track = el.querySelector<HTMLElement>('.pr-track')!
      const rtl = document.documentElement.dir === 'rtl'
      const dist = () => track.scrollWidth - el.clientWidth + 64
      gsap.to(track, { x: () => (rtl ? dist() : -dist()), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } })
    })
    return () => mm.revert()
  }, [])
  return (
    <div ref={root} className="overflow-hidden lg:flex lg:h-[100svh] lg:items-center">
      <div className="pr-track flex flex-col gap-6 px-[clamp(1.25rem,4vw,4rem)] lg:flex-row lg:gap-8">
        {PROCESS.map((p) => (
          <div key={p.n} className="flex min-h-[300px] shrink-0 flex-col justify-between border border-line bg-bg-2 p-8 lg:h-[58svh] lg:w-[min(30rem,38vw)]">
            <div className="flex items-start justify-between">
              <span className="display text-[5rem] leading-none text-teal/70">{p.n}</span>
            </div>
            <div>
              <h3 className="display text-[clamp(2.2rem,3.4vw,3.4rem)] text-ink">{L(p.title)}</h3>
              <p className="mt-4 text-ink-2">{L(p.body)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Services() {
  const { L, lang, t } = useLang()
  usePageMeta(`${t('services')} · Studio 35`)
  return (
    <>
      <PageTitle
        eyebrow={lang === 'ar' ? 'ما نقدّمه' : 'What we do'}
        title={t('services')}
        lead={lang === 'ar' ? 'استوديو واحد للمشروع كله: العمارة والتصميم الداخلي وتنسيق المواقع والإشراف حتى التسليم.' : 'One studio for the whole project: architecture, interiors, landscape and supervision through to handover.'}
      />
      <section className="container-x pb-28 md:pb-40">
        <div className="divide-y divide-line border-y border-line">
          {SERVICES.map((s) => (
            <Reveal key={s.id} className="group grid gap-8 py-12 md:grid-cols-12 md:py-16">
              <div className="md:col-span-1"><span className="font-display text-3xl text-teal">{s.n}</span></div>
              <div className="md:col-span-5">
                <h2 className="display text-[clamp(2.6rem,5vw,4.6rem)] text-ink">{L(s.title)}</h2>
                <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-ink-2">{L(s.body)}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {s.points.map((pt) => <li key={pt.en} className="rounded-full border border-line px-4 py-2 text-[0.82rem] text-ink-2">{L(pt)}</li>)}
                </ul>
              </div>
              <div className="md:col-span-6">
                <div className="aspect-[16/10] overflow-hidden"><Img k={SERVICE_IMG[s.id]} alt={L(s.title)} sizes="(min-width:768px) 50vw, 100vw" imgClassName="group-hover:scale-105 !duration-[1.8s]" /></div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="bg-bg py-10">
        <div className="container-x"><SectionHead eyebrow={lang === 'ar' ? 'طريقة العمل' : 'How we work'} title={lang === 'ar' ? 'خمس مراحل' : 'Five steps'} className="!mb-6" /></div>
        <Process />
      </section>
      <section className="container-x py-28">
        <Reveal className="flex flex-col items-start justify-between gap-8 border-t border-line pt-12 md:flex-row md:items-end">
          <p className="display max-w-[20ch] text-[clamp(2.2rem,4.4vw,4rem)] text-ink">{lang === 'ar' ? 'أخبرنا عن مشروعك.' : 'Tell us about your project.'}</p>
          <Button to="/contact">{t('startProject')}</Button>
        </Reveal>
      </section>
    </>
  )
}
