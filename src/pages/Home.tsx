import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import ScrollReveal from '../components/rb/ScrollReveal'
import CountUp from '../components/rb/CountUp'
import SpotlightCard from '../components/rb/SpotlightCard'
import DayNight from '../components/DayNight'
import ProjectCard from '../components/ProjectCard'
import Img from '../components/Img'
import { Button, ClipReveal, Marquee, Parallax, Reveal, Sample, SectionHead } from '../components/ui'
import { NUMBERS, SERVICES, STATEMENT } from '../data/content'
import { PROJECTS } from '../data/projects'
import { useLang } from '../i18n'
import { useTheme } from '../theme'
import { SITE } from '../site'
import { usePageMeta } from '../lib/meta'

const VillaFilm = lazy(() => import('../components/VillaFilm'))
const Globe = lazy(() => import('../components/Globe'))

const STRIP = ['exterior-day/v6', 'living/v3', 'kitchen/v2', 'exterior-night/n8', 'master/v2', 'gym/enscape-2026-07-16-21-12-08', 'exterior-day/v1', 'bedroom-2/bed02', 'exterior-night/n3', 'living/v7']

export default function Home({ ready }: { ready: boolean }) {
  const { L, lang, t } = useLang()
  const { theme } = useTheme()
  usePageMeta(lang === 'ar' ? 'استوديو 35 · دايانا حمد' : 'Studio 35 · Dayana Hamad · Architecture and Interiors')
  const sig = PROJECTS[0]
  return (
    <>
      <Hero ready={ready} />

      {/* statement + figures */}
      <section className="container-x py-28 md:py-44">
        <div className="eyebrow mb-10 flex items-center gap-3"><span className="h-px w-8 bg-current opacity-50" />{lang === 'ar' ? 'الاستوديو' : 'The studio'}</div>
        <ScrollReveal
          key={lang}
          baseOpacity={0.12}
          enableBlur
          blurStrength={6}
          baseRotation={0}
          splitBy="words"
          textClassName="display !text-[clamp(2rem,4.6vw,4.6rem)] !leading-[1.08] rtl:!leading-[1.55] text-ink"
          wordAnimationEnd="bottom 55%"
        >
          {L(STATEMENT)}
        </ScrollReveal>
        <div className="mt-24 grid grid-cols-2 gap-y-12 border-t border-line pt-12 lg:grid-cols-4">
          {NUMBERS.map((n, i) => (
            <Reveal key={i} delay={i * 0.08} className="pe-6">
              <div className="display text-[clamp(3rem,6vw,5.6rem)] text-ink tabular-nums" dir="ltr" style={{ textAlign: lang === 'ar' ? 'right' : 'left' }}>
                <CountUp to={n.value} duration={2.4} separator="," />{n.suffix}
                {n.value === 85000 && <span className="ms-2 text-[0.4em] text-teal">{t('sqm')}</span>}
              </div>
              <div className="mt-3 text-sm text-ink-2">{L(n.label)}</div>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex items-center gap-3 text-xs text-ink-3"><Sample /> {lang === 'ar' ? 'أرقام تقريبية إلى أن تؤكدها دايانا.' : 'Figures shown until Dayana confirms hers.'}</div>
      </section>

      {/* signature: plan to place, rendered in Blender from her SketchUp model */}
      <Suspense fallback={<div className="h-[100svh]" />}>
        <VillaFilm />
      </Suspense>

      {/* selected projects */}
      <section className="container-x py-28 md:py-40">
        <SectionHead eyebrow={lang === 'ar' ? 'أعمال مختارة' : 'Selected work'} title={lang === 'ar' ? 'المشاريع' : 'Projects'}>
          {lang === 'ar' ? 'عمارة وتصميم داخلي وتنسيق مواقع. مرّر فوق الصورة لترى المشروع في المساء.' : 'Architecture, interiors and landscape. Hover an image to see the project in the evening.'}
        </SectionHead>
        <div className="grid gap-x-8 gap-y-20 md:grid-cols-12">
          <Reveal className="md:col-span-12">
            <ProjectCard p={sig} index={0} aspect="aspect-[4/5] md:aspect-[16/8]" sizes="100vw" />
          </Reveal>
          {PROJECTS.slice(1).map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.1} className={i % 2 ? 'md:col-span-5 md:mt-40' : 'md:col-span-7'}>
              <ProjectCard p={p} index={i + 1} aspect={i % 2 ? 'aspect-[4/5]' : 'aspect-[4/3]'} />
            </Reveal>
          ))}
        </div>
        <div className="mt-20 flex justify-center"><Button to="/projects" variant="ghost">{t('allProjects')}</Button></div>
      </section>

      {/* day and night */}
      <section className="bg-bg-2 py-28 md:py-40">
        <div className="container-x">
          <SectionHead eyebrow={lang === 'ar' ? 'نهار وليل' : 'Day and night'} title={lang === 'ar' ? 'المكان نفسه، ضوء آخر' : 'Same place, another light'}>
            {lang === 'ar' ? 'كل مشهد صُوِّر مرتين: في شمس الظهيرة وعند الغروب، حين تشتعل الإضاءة.' : 'Every view rendered twice: in the midday sun, and at dusk when the lighting comes on.'}
          </SectionHead>
          <ClipReveal>
            <DayNight pairs={sig.dayNight!} title={L(sig.title)} />
          </ClipReveal>
        </div>
      </section>

      {/* globe */}
      <section className="container-x py-28 md:py-40">
        <SectionHead eyebrow={lang === 'ar' ? 'حول العالم' : 'Around the world'} title={lang === 'ar' ? 'من الإمارات ولبنان إلى العالم' : <>From the UAE and Lebanon<br className="hidden md:block" /> to the world</>} />
        <Suspense fallback={<div className="aspect-square" />}>
          <Globe />
        </Suspense>
      </section>

      {/* services */}
      <section className="border-t border-line py-28 md:py-40">
        <div className="container-x">
          <SectionHead eyebrow={t('services')} title={lang === 'ar' ? 'من الفكرة إلى التسليم' : 'From first sketch to handover'} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {SERVICES.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.06}>
                <SpotlightCard
                  className="h-full !rounded-[2px] !p-7"
                  theme={theme}
                  spotlightColor={theme === 'dark' ? 'rgba(125,176,179,0.22)' : 'rgba(62,115,121,0.16)'}
                >
                  <div className="flex h-full min-h-[280px] flex-col">
                    <span className="font-display text-2xl text-teal">{s.n}</span>
                    <h3 className="display mt-10 text-[2rem] text-ink">{L(s.title)}</h3>
                    <p className="mt-4 text-sm leading-relaxed text-ink-2">{L(s.body)}</p>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
          <div className="mt-14"><Button to="/services" variant="ghost">{lang === 'ar' ? 'الخدمات ومراحل العمل' : 'Services and process'}</Button></div>
        </div>
      </section>

      {/* image strip / instagram */}
      <section className="overflow-hidden py-20">
        <div className="container-x mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="eyebrow mb-3">{t('instagram')}</div>
            <div className="display text-[clamp(2rem,4vw,3.6rem)] text-ink">{lang === 'ar' ? 'من الاستوديو' : 'From the studio'}</div>
          </div>
          {SITE.instagram ? (
            <Button href={SITE.instagram} variant="ghost">{lang === 'ar' ? 'تابعنا على إنستغرام' : 'Follow on Instagram'}</Button>
          ) : (
            <span className="flex items-center gap-2 text-xs text-ink-3"><Sample />{lang === 'ar' ? 'يُضاف رابط إنستغرام عند استلامه' : 'Instagram link added once Dayana shares it'}</span>
          )}
        </div>
        <Marquee speed={60}>
          {STRIP.map((k) => (
            <Link key={k} to="/projects/rashidiya-villa" className="relative me-3 block h-[44vw] w-[34vw] shrink-0 overflow-hidden sm:h-[26vw] sm:w-[20vw] md:me-4">
              <Img k={k} alt="" sizes="(min-width:640px) 20vw, 34vw" imgClassName="hover:scale-105 !duration-[1.6s]" />
            </Link>
          ))}
        </Marquee>
      </section>

      {/* closing image */}
      <section className="relative h-[90svh] min-h-[560px] overflow-hidden text-[#f6f1e8]">
        <Parallax className="absolute inset-0" amount={18}>
          <Img k="exterior-night/n10" alt={lang === 'ar' ? 'فيلا الراشدية في المساء' : 'Rashidiya Villa in the evening'} sizes="100vw" />
        </Parallax>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
        <div className="container-x relative flex h-full flex-col items-start justify-end pb-16">
          <Reveal>
            <p className="display max-w-[18ch] text-[clamp(2.4rem,5.4vw,5.2rem)]">{lang === 'ar' ? 'لكل مشروع قصة. لنبدأ قصتك.' : 'Every project has a story. Let’s start yours.'}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button to="/contact" variant="light">{t('startProject')}</Button>
              <Link to="/studio" className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 text-[0.86rem] font-semibold transition-colors hover:border-white">{lang === 'ar' ? 'عن دايانا' : 'About Dayana'}</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
