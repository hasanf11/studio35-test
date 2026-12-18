import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/smooth'
import { pick } from '../data/images'
import { useLang, type Txt } from '../i18n'

/*
  Rashidiya Villa, scroll-scrubbed.
  The frames are rendered in Blender from Dayana's own SketchUp model (geometry, materials and her
  saved Enscape scene cameras). Act A rises out of the plan and lands on the exact camera of her
  aerial render V11; act B walks in from the street through the gate and lands on the exact camera
  of her pool court render V5. At both landings her real render is cross-faded in on the same
  canvas with the same crop, so the switch happens in place.
*/

const FRAMES = 390
const ACT_A = 150
const V11 = 'exterior-day/v11'
const V5 = 'exterior-day/v5'

// scroll progress -> what is on screen
const T = {
  aEnd: 0.34, // act A frames 1..150
  in11: [0.355, 0.4], // her V11 fades in
  out11: [0.445, 0.485], // and back out to the same Blender view
  bStart: 0.485, // act B frames 151..390
  bEnd: 0.925,
  in5: [0.93, 0.965], // her V5 fades in and stays
}

const STEPS: { at: number; n: string; title: Txt; body: Txt }[] = [
  { at: 0, n: '01', title: { en: 'The site plan', ar: 'مخطط الموقع' }, body: { en: 'Rashidiya Villa seen from above: the pool court, the drive and the palm grove, from Dayana’s own model.', ar: 'فيلا الراشدية من الأعلى: فناء المسبح والممر وبستان النخيل، من نموذج دايانا نفسه.' } },
  { at: 0.06, n: '02', title: { en: 'Walls rise', ar: 'ترتفع الجدران' }, body: { en: 'The villa lifts out of the plan from the gate inwards, wing by wing around the long pool.', ar: 'ترتفع الفيلا من المخطط بدءًا من البوابة، جناحًا بعد جناح حول المسبح الطويل.' } },
  { at: 0.17, n: '03', title: { en: 'Palms and water', ar: 'النخيل والماء' }, body: { en: 'Rows of date palms, agave and grasses take their places as the camera sweeps down.', ar: 'صفوف النخيل والصبّار والأعشاب تأخذ أماكنها مع هبوط الكاميرا.' } },
  { at: 0.36, n: '04', title: { en: 'Her render', ar: 'تصميمها النهائي' }, body: { en: 'Same camera, same frame: this is Dayana’s final render of the villa.', ar: 'الكاميرا نفسها والإطار نفسه: هذا هو تصميم دايانا النهائي للفيلا.' } },
  { at: 0.49, n: '05', title: { en: 'Through the gate', ar: 'عبر البوابة' }, body: { en: 'Down to the street and in through the sliding gate, at eye height.', ar: 'نزولًا إلى الشارع والدخول من البوابة المنزلقة، على مستوى النظر.' } },
  { at: 0.7, n: '06', title: { en: 'The pool court', ar: 'فناء المسبح' }, body: { en: 'Along the drive, between the palms and into the court with its arches and tiled carpets.', ar: 'على طول الممر، بين النخيل، وإلى الفناء بأقواسه وسجاده من البلاط.' } },
  { at: 0.93, n: '07', title: { en: 'And as she drew it', ar: 'وكما صمّمته' }, body: { en: 'The walk ends exactly where Dayana stood for this view of the court.', ar: 'تنتهي الجولة حيث وقفت دايانا تمامًا لتصوّر هذا المشهد للفناء.' } },
]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const lin = (a: number, b: number, x: number) => clamp((x - a) / (b - a))

/** Blender frame (1-based, fractional) and how much of each real render covers it. */
function timeline(p: number) {
  let f: number
  if (p <= T.aEnd) f = 1 + lin(0, T.aEnd, p) * (ACT_A - 1)
  else if (p < T.bStart) f = ACT_A
  else f = ACT_A + 1 + lin(T.bStart, T.bEnd, p) * (FRAMES - ACT_A - 1)
  const v11 = smooth(T.in11[0], T.in11[1], p) * (1 - smooth(T.out11[0], T.out11[1], p))
  const v5 = smooth(T.in5[0], T.in5[1], p)
  return { f, v11, v5 }
}

export default function VillaFilm() {
  const { L, lang } = useLang()
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [hers, setHers] = useState(false)
  const [loaded, setLoaded] = useState(0)

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d', { alpha: false })!
    const small = window.innerWidth < 900 || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    const dir = small ? '/seq/villa/768' : '/seq/villa/1280'
    const stepFrames = small ? 2 : 1 // phones get every other frame
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES + 1).fill(null)
    const ready: boolean[] = new Array(FRAMES + 1).fill(false)
    const renders: Record<string, HTMLImageElement | null> = { [V11]: null, [V5]: null }
    let disposed = false, started = false, count = 0
    let progress = 0, shown = 0, raf = 0, drawn = ''

    const fit = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr)
      drawn = ''; kick()
    }
    // same maths as CSS object-fit: cover, centred, for every layer
    const cover = (img: HTMLImageElement, alpha: number) => {
      const W = cv.width, H = cv.height, iw = img.naturalWidth, ih = img.naturalHeight
      const s = Math.max(W / iw, H / ih)
      const w = iw * s, h = ih * s
      ctx.globalAlpha = alpha
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
      ctx.globalAlpha = 1
    }
    const nearest = (f: number) => {
      const want = Math.round(f)
      for (let d = 0; d < FRAMES; d++) {
        if (want - d >= 1 && ready[want - d]) return want - d
        if (want + d <= FRAMES && ready[want + d]) return want + d
      }
      return 0
    }
    const draw = () => {
      raf = 0
      shown += (progress - shown) * (reducedMotion() ? 1 : 0.2)
      if (Math.abs(progress - shown) < 0.0002) shown = progress
      const { f, v11, v5 } = timeline(shown)
      const n = nearest(f)
      const key = `${n}|${v11.toFixed(3)}|${v5.toFixed(3)}|${cv.width}`
      if (key !== drawn && n) {
        drawn = key
        cover(imgs[n]!, 1)
        if (v11 > 0.001 && renders[V11]) cover(renders[V11]!, v11)
        if (v5 > 0.001 && renders[V5]) cover(renders[V5]!, v5)
      }
      setHers(v11 > 0.5 || v5 > 0.5)
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`
      if (shown !== progress) raf = requestAnimationFrame(draw)
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw) }

    const load = (i: number) => new Promise<void>((res) => {
      if (imgs[i] || disposed) return res()
      const im = new Image()
      im.decoding = 'async'
      imgs[i] = im
      im.onload = () => { ready[i] = true; count++; if (count % 10 === 0 || i === 1) setLoaded(count); drawn = ''; kick(); res() }
      im.onerror = () => res()
      im.src = `${dir}/f${String(i).padStart(3, '0')}.webp`
    })
    const loadRender = (key: string) => {
      const im = new Image(); im.decoding = 'async'
      im.onload = () => { renders[key] = im; drawn = ''; kick() }
      im.src = pick(key, Math.max(window.innerWidth, 640))
    }
    // coarse to fine, a few at a time, so any scroll position has a close frame early
    const order: number[] = []
    const seen = new Set<number>()
    for (const s of [32, 16, 8, 4, 2, 1]) for (let i = 1; i <= FRAMES; i += s) {
      const j = Math.min(FRAMES, i)
      if (j % stepFrames && j !== 1 && j !== FRAMES && j !== ACT_A && j !== ACT_A + 1) continue
      if (!seen.has(j)) { seen.add(j); order.push(j) }
    }
    for (const j of [ACT_A, ACT_A + 1, FRAMES]) if (!seen.has(j)) order.splice(1, 0, j)
    const start = async () => {
      if (started) return
      started = true
      await load(1)
      loadRender(V11); loadRender(V5)
      let k = 0
      const worker = async () => { while (k < order.length && !disposed) await load(order[k++]) }
      await Promise.all([worker(), worker(), worker(), worker()])
    }

    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start() }, { rootMargin: '200% 0px' })
    io.observe(section.current!)
    const st = ScrollTrigger.create({
      trigger: section.current!, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        progress = self.progress
        setStep(STEPS.reduce((acc, x, i) => (progress >= x.at ? i : acc), 0))
        kick()
      },
    })
    const ro = new ResizeObserver(fit); ro.observe(cv)
    fit()
    return () => { disposed = true; io.disconnect(); st.kill(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  useLayoutEffect(() => {
    const el = section.current!
    const ctx = gsap.context(() => {
      gsap.fromTo('.vf-intro', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={section} className="relative h-[1000svh] bg-[#d9cfc2]" aria-label={lang === 'ar' ? 'من المخطط إلى المكان' : 'From plan to place'}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
        {loaded === 0 && <div className="absolute inset-0 grid place-items-center text-sm text-[#3b3a36]/70">{lang === 'ar' ? 'جارٍ التحميل…' : 'Loading the villa…'}</div>}
        {/* legibility scrims */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,22,24,.62)_0%,rgba(14,22,24,.18)_38%,transparent_60%)] max-md:hidden rtl:bg-[linear-gradient(270deg,rgba(14,22,24,.62)_0%,rgba(14,22,24,.18)_38%,transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,22,24,.55)_0%,transparent_24%,transparent_55%,rgba(14,22,24,.75)_100%)] md:hidden" />

        <div className="vf-intro container-x pointer-events-none relative z-10 flex h-full flex-col justify-between py-24 text-[#f6f1e8] md:py-28">
          <div>
            <div className="eyebrow mb-4 flex items-center gap-3 text-[#f6f1e8]/85"><span className="h-px w-8 bg-current opacity-60" />{lang === 'ar' ? 'مشروع مميز · فيلا الراشدية' : 'Signature project · Rashidiya Villa'}</div>
            <h2 className="display max-w-[12ch] text-[clamp(2.4rem,5.6vw,5.4rem)]" style={{ textShadow: '0 2px 30px rgba(0,0,0,.35)' }}>{lang === 'ar' ? 'من المخطط إلى المكان' : 'From plan to place'}</h2>
          </div>
          <div className="max-w-md">
            <div className="relative h-[11rem] md:h-[10rem]">
              {STEPS.map((s, i) => (
                <div key={s.n} className={clsx('absolute inset-x-0 bottom-0 transition-[opacity,transform] duration-700 ease-out-expo', i === step ? 'translate-y-0 opacity-100' : i < step ? '-translate-y-6 opacity-0' : 'translate-y-6 opacity-0')}>
                  <div className="mb-3 flex items-baseline gap-3">
                    <span className="font-display text-3xl text-[#9fd0d2]">{s.n}</span>
                    <span className="display text-[2rem]">{L(s.title)}</span>
                  </div>
                  <p className="text-[0.98rem] leading-relaxed text-[#f6f1e8]/90" style={{ textShadow: '0 1px 18px rgba(0,0,0,.55)' }}>{L(s.body)}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 h-px w-full bg-white/25"><div ref={bar} className="h-full origin-left bg-[#9fd0d2] rtl:origin-right" style={{ transform: 'scaleX(0)' }} /></div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-7 start-5 z-10 rounded-full md:bottom-auto md:start-auto md:end-8 md:top-28 bg-black/35 px-3 py-1.5 text-[0.7rem] tracking-wide text-white/85 backdrop-blur-sm">
          {hers
            ? (lang === 'ar' ? 'تصميم: دايانا حمد' : 'Render · Dayana Hamad')
            : (lang === 'ar' ? 'Blender · من نموذج SketchUp الخاص بها' : 'Blender · from her SketchUp model')}
        </div>
      </div>
    </section>
  )
}
