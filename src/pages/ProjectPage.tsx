import { useLayoutEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import Img from '../components/Img'
import DayNight from '../components/DayNight'
import Gallery from '../components/Gallery'
import BeforeAfter from '../components/BeforeAfter'
import PlanToRender from '../components/PlanToRender'
import Tour360 from '../components/Tour360'
import CountUp from '../components/rb/CountUp'
import SplitText from '../components/rb/SplitText'
import { ClipReveal, Reveal, Sample, SectionHead } from '../components/ui'
import { CATS, PROJECTS, bySlug, type Project } from '../data/projects'
import { has, url } from '../data/images'
import { fmtNum, useLang } from '../i18n'
import { usePageMeta } from '../lib/meta'
import { gsap, reducedMotion } from '../lib/smooth'
import NotFound from './NotFound'

function Fact({ label, children, sample }: { label: string; children: React.ReactNode; sample?: boolean }) {
  return (
    <div className="border-t border-line pt-4">
      <div className="eyebrow mb-2 flex items-center gap-2">{label}{sample && <Sample className="!h-[1.1rem] !px-1.5 !text-[0.55rem]" />}</div>
      <div className="text-[1.05rem] text-ink">{children}</div>
    </div>
  )
}

export default function ProjectPage() {
  const { slug } = useParams()
  const p = bySlug(slug)
  if (!p) return <NotFound />
  return <ProjectView key={p.slug} p={p} />
}

function ProjectView({ p }: { p: Project }) {
  const { L, lang, t } = useLang()
  usePageMeta(`${L(p.title)} · Studio 35`, L(p.summary))
  const hero = useRef<HTMLElement>(null)
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]
  const s = (f: string) => p.sample.includes(f)

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const el = hero.current!
    const ctx = gsap.context(() => {
      gsap.fromTo('.ph-media', { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'expo.out' })
      gsap.to('.ph-media', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.fromTo('.ph-fade', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.5 })
    }, el)
    return () => ctx.revert()
  }, [])

  const sketch = p.slug === 'rashidiya-villa' && has('sketch/v12')
  const pano = p.slug === 'rashidiya-villa' && has('pano/court')

  return (
    <article>
      <section ref={hero} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#0b1415] text-[#f6f1e8]">
        <div className="ph-media absolute inset-0"><Img k={p.cover} alt={L(p.title)} sizes="100vw" priority /></div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,20,21,.5)_0%,rgba(11,20,21,0)_25%,rgba(11,20,21,.15)_55%,rgba(11,20,21,.85)_100%)]" />
        <div className="container-x relative flex h-full flex-col justify-end pb-12">
          <div className="ph-fade mb-6 flex flex-wrap items-center gap-3 text-[0.78rem] text-white/75">
            <Link to="/projects" className="ulink">{t('projects')}</Link><span>/</span>
            <span>{p.cats.map((c) => L(CATS.find((x) => x.id === c)!.name)).join(' · ')}</span>
          </div>
          <div className="text-[clamp(3.2rem,10vw,10rem)]">
            <SplitText key={lang} text={L(p.title)} tag="h1" className="display !text-[1em]" splitType={lang === 'ar' ? 'words' : 'chars'} effect="rise" duration={1.3} delay={lang === 'ar' ? 90 : 30} ease="expo.out" mask trigger="load" textAlign="start" />
          </div>
          <p className="ph-fade mt-6 max-w-xl text-[1.02rem] text-white/80">{L(p.kicker)}</p>
        </div>
      </section>

      <section className="container-x py-24 md:py-36">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.25fr]">
          <Reveal className="grid h-max grid-cols-2 gap-x-8 gap-y-7" selector=".fact" stagger={0.06}>
            <div className="fact"><Fact label={t('location')} sample={s('city')}>{L(p.city)}, {L(p.country)}</Fact></div>
            <div className="fact"><Fact label={t('year')} sample={s('year')}>{lang === 'ar' ? fmtNum(p.year, lang).replace('٬', '') : p.year}</Fact></div>
            {p.area && <div className="fact"><Fact label={t('area')} sample={s('area')}><span dir="ltr"><CountUp to={p.area} duration={2} separator="," /></span> {t('sqm')}</Fact></div>}
            {p.plot && <div className="fact"><Fact label={t('plot')} sample={s('plot')}><span dir="ltr"><CountUp to={p.plot} duration={2} separator="," /></span> {t('sqm')}</Fact></div>}
            <div className="fact"><Fact label={t('scope')}>{p.cats.map((c) => L(CATS.find((x) => x.id === c)!.name)).join(', ')}</Fact></div>
            <div className="fact"><Fact label={t('status')} sample={s('status')}>{L(p.status)}</Fact></div>
          </Reveal>
          <div>
            <Reveal><p className="display text-[clamp(1.9rem,3.2vw,3rem)] !leading-[1.15] rtl:!leading-[1.6] text-ink">{L(p.summary)}</p></Reveal>
            {p.story?.map((para, i) => (
              <Reveal key={i} delay={0.1 * i}><p className="mt-8 max-w-2xl text-[1.02rem] leading-relaxed text-ink-2">{L(para)}</p></Reveal>
            ))}
          </div>
        </div>
      </section>

      {p.dayNight && (
        <section className="container-x pb-24 md:pb-36">
          <SectionHead eyebrow={lang === 'ar' ? 'نهار وليل' : 'Day and night'} title={lang === 'ar' ? 'من الظهيرة إلى المساء' : 'From noon to evening'}>
            {lang === 'ar' ? 'اختر مشهدًا ثم بدّل بين النهار والليل.' : 'Pick a view, then switch between day and night.'}
          </SectionHead>
          <ClipReveal><DayNight pairs={p.dayNight} title={L(p.title)} /></ClipReveal>
        </section>
      )}

      {p.rooms && (
        <section className="bg-bg-2 py-24 md:py-36">
          <div className="container-x grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
            <SectionHead className="lg:sticky lg:top-32" eyebrow={lang === 'ar' ? 'من المخطط إلى الصورة' : 'Plan to render'} title={lang === 'ar' ? 'تجوّل في المخطط' : 'Walk the plan'}>
              {lang === 'ar' ? 'هذا مخطط دايانا الأصلي. اختر غرفة لينفتح المخطط على صورتها.' : 'This is Dayana’s own plan. Choose a room and the drawing opens into its render.'}
            </SectionHead>
            <Reveal><PlanToRender rooms={p.rooms} /></Reveal>
          </div>
        </section>
      )}

      {sketch && (
        <section className="container-x py-24 md:py-36">
          <SectionHead eyebrow={lang === 'ar' ? 'قبل وبعد' : 'Before and after'} title={lang === 'ar' ? 'من الخط إلى الضوء' : 'From line to light'}>
            {lang === 'ar' ? 'اسحب لتقارن الرسم الخطي بالصورة النهائية.' : 'Drag to compare the line drawing with the finished render.'}
          </SectionHead>
          <ClipReveal>
            <BeforeAfter before="sketch/v12" after="exterior-day/v12" beforeLabel={lang === 'ar' ? 'رسم' : 'Drawing'} afterLabel={lang === 'ar' ? 'الصورة' : 'Render'} alt={L(p.title)} />
          </ClipReveal>
          <p className="mt-3 text-xs text-ink-3">{lang === 'ar' ? 'الرسم الخطي مُستخرج من الصورة إلى أن ترسل دايانا رسمها الأصلي.' : 'The line drawing is traced from the render until Dayana sends her own sketch.'}</p>
        </section>
      )}

      <section className="container-x py-24 md:py-36">
        <SectionHead eyebrow={lang === 'ar' ? 'المعرض' : 'Gallery'} title={lang === 'ar' ? 'المساحات' : 'The spaces'} />
        <Gallery spaces={p.spaces} title={L(p.title)} />
      </section>

      {p.signature && (
        <section className="container-x pb-24 md:pb-36">
          <SectionHead eyebrow={lang === 'ar' ? 'جولة 360 درجة' : '360 tour'} title={lang === 'ar' ? 'قف في الفناء' : 'Stand in the court'}>
            {lang === 'ar' ? 'اسحب للنظر حولك. على الهاتف يمكنك تحريك الجهاز.' : 'Drag to look around. On a phone you can move the device.'}
          </SectionHead>
          {pano ? (
            <Tour360 src={url('pano/court', 4096)} poster={url('exterior-day/v3', 1920)} />
          ) : (
            <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/9]">
              <Img k="exterior-day/v4" alt="" sizes="100vw" />
              <div className="absolute inset-0 bg-black/45" />
              <div className="absolute inset-0 grid place-items-center p-6 text-center text-[#f6f1e8]">
                <div className="flex flex-col items-center gap-5">
                  <span className="grid h-24 w-24 place-items-center rounded-full border border-white/50 bg-black/25 backdrop-blur-md"><span className="font-display text-3xl">360°</span></span>
                  <p className="max-w-md text-sm text-white/80">{lang === 'ar' ? 'تُفتح الجولة هنا حين تصدّر دايانا صورة بانوراما 360 من Enscape.' : 'The tour opens here once Dayana exports the 360 panorama from Enscape.'}</p>
                  <Sample />
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      <Link to={`/projects/${next.slug}`} className="group relative block h-[70svh] min-h-[460px] overflow-hidden text-[#f6f1e8]">
        <Img k={next.cover} alt={L(next.title)} sizes="100vw" imgClassName="group-hover:scale-105 !duration-[2s]" />
        <div className="absolute inset-0 bg-black/45 transition-colors duration-700 group-hover:bg-black/30" />
        <div className="container-x relative flex h-full flex-col justify-end pb-14">
          <div className="eyebrow mb-4 !text-white/70">{t('next')}</div>
          <div className="display text-[clamp(3rem,9vw,8.5rem)] transition-transform duration-700 ease-out-expo group-hover:translate-x-4 rtl:group-hover:-translate-x-4">{L(next.title)}</div>
        </div>
      </Link>
    </article>
  )
}
