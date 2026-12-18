import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/smooth'
import { pick } from '../data/images'
import { useLang, type Txt } from '../i18n'

/*
  Rashidiya Villa, scroll-scrubbed.
  The frames are rendered in Blender from Dayana's own SketchUp model (geometry, materials and her
  saved Enscape scene cameras), colour-matched to her renders. Act A rises out of the plan as a white
  model and lands on the exact camera of her aerial render V11; act B walks in from the street,
  through the gate and the court, and lands on the exact camera of her pool court render V5. At both
  landings her real render is cross-faded in on the same canvas with the same crop.

  Playback: every frame is fetched once as a compressed blob, and only the frames around the playhead
  are decoded (off the main thread, with createImageBitmap). The playhead glides after the scroll at
  no more than film speed, only ever blends two neighbouring frames, and waits rather than skips
  if a frame is not decoded yet; when the reader stops it settles on one whole frame.
*/

const FRAMES = 899 // 450 rendered frames plus an in-between frame for every pair
const ACT_A = 299
const V11 = 'exterior-day/v11'
const V5 = 'exterior-day/v5'

// scroll progress -> what is on screen (act A ends on frame 299, act B runs 300..899)
const T = {
  aEnd: 0.3, // act A
  in11: [0.315, 0.355], // her V11 fades in
  out11: [0.395, 0.43], // and back out to the same Blender view
  bStart: 0.43, // act B
  bEnd: 0.93,
  in5: [0.935, 0.97], // her V5 fades in and stays
}

const STEPS: { at: number; n: string; title: Txt; body: Txt }[] = [
  { at: 0, n: '01', title: { en: 'The site plan', ar: 'مخطط الموقع' }, body: { en: 'Rashidiya Villa seen from above: the pool court, the drive and the palm grove, from Dayana’s own model.', ar: 'فيلا الراشدية من الأعلى: فناء المسبح والممر وبستان النخيل، من نموذج دايانا نفسه.' } },
  { at: 0.05, n: '02', title: { en: 'Walls rise', ar: 'ترتفع الجدران' }, body: { en: 'The villa lifts out of the plan as a white model, from the gate inwards, wing by wing around the long pool.', ar: 'ترتفع الفيلا من المخطط كنموذج أبيض، بدءًا من البوابة، جناحًا بعد جناح حول المسبح الطويل.' } },
  { at: 0.17, n: '03', title: { en: 'Materials and palms', ar: 'المواد والنخيل' }, body: { en: 'Her materials, the date palms and the planting arrive as the camera sweeps down.', ar: 'تظهر موادها والنخيل والمزروعات مع هبوط الكاميرا.' } },
  { at: 0.32, n: '04', title: { en: 'Her render', ar: 'تصميمها النهائي' }, body: { en: 'Same camera, same frame: this is Dayana’s final render of the villa.', ar: 'الكاميرا نفسها والإطار نفسه: هذا هو تصميم دايانا النهائي للفيلا.' } },
  { at: 0.45, n: '05', title: { en: 'Through the gate', ar: 'عبر البوابة' }, body: { en: 'Down to the street and in through the sliding gate, at eye height.', ar: 'نزولًا إلى الشارع والدخول من البوابة المنزلقة، على مستوى النظر.' } },
  { at: 0.74, n: '06', title: { en: 'The pool court', ar: 'فناء المسبح' }, body: { en: 'Up the drive, between the palm and the hedge, into the court with its arches and tiled carpets.', ar: 'على طول الممر، بين النخلة والسياج، إلى الفناء بأقواسه وسجاده من البلاط.' } },
  { at: 0.935, n: '07', title: { en: 'And as she drew it', ar: 'وكما صمّمته' }, body: { en: 'The walk ends exactly where Dayana stood for this view of the court.', ar: 'تنتهي الجولة حيث وقفت دايانا تمامًا لتصوّر هذا المشهد للفناء.' } },
]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const lin = (a: number, b: number, x: number) => clamp((x - a) / (b - a))

/** Blender frame (1-based, fractional) and how much of each real render covers it. */
function timeline(p: number) {
  let f: number
  if (p <= T.aEnd) f = 1 + lin(0, T.aEnd, p) * (ACT_A - 1)
  else if (p < T.bStart) f = ACT_A
  else f = ACT_A + lin(T.bStart, T.bEnd, p) * (FRAMES - ACT_A)
  const v11 = smooth(T.in11[0], T.in11[1], p) * (1 - smooth(T.out11[0], T.out11[1], p))
  const v5 = smooth(T.in5[0], T.in5[1], p)
  return { f, v11, v5 }
}

/** Which rendition suits this screen. 'p' is a centred 720x1080 crop for portrait phones, with
    every other frame (the player blends between the frames it has). */
function pickSet() {
  const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2)
  const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (w / h < 0.66) return { dir: '/seq/villa/p', cache: 40, stride: 2 }
  if (save || w * dpr < 1300) return { dir: '/seq/villa/1024', cache: 64, stride: save ? 2 : 1 }
  return { dir: '/seq/villa/1440', cache: 64, stride: 1 }
}

type Pic = ImageBitmap | HTMLImageElement

export default function VillaFilm() {
  const { L, lang } = useLang()
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [hers, setHers] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d', { alpha: false })!
    const set = pickSet()
    const has = (i: number) => i >= 1 && i <= FRAMES && ((i - 1) % set.stride === 0 || i === ACT_A || i === FRAMES)
    const blobs: (Blob | null)[] = new Array(FRAMES + 1).fill(null)
    const bitmaps = new Map<number, ImageBitmap>()
    const decoding = new Set<number>()
    const renders: Record<string, Pic | null> = { [V11]: null, [V5]: null }
    const ac = new AbortController()
    let disposed = false, started = false, visible = false
    let progress = 0, shown = 0, raf = 0, last = 0, drawn = '', dir = 1, stepNow = -1, hersNow = false
    let lastScroll = 0

    const fit = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr)
      ctx.imageSmoothingQuality = 'high'
      drawn = ''; kick()
    }
    // same maths as CSS object-fit: cover, centred, for every layer
    const cover = (img: Pic, alpha: number) => {
      const W = cv.width, H = cv.height
      const iw = 'naturalWidth' in img ? img.naturalWidth : img.width
      const ih = 'naturalHeight' in img ? img.naturalHeight : img.height
      const s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s
      ctx.globalAlpha = alpha
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
      ctx.globalAlpha = 1
    }

    // ---- decode window: keep the frames around the playhead as ImageBitmaps ----
    const centre = () => pos
    const decode = (i: number) => {
      const b = blobs[i]
      if (!b || bitmaps.has(i) || decoding.has(i) || disposed) return
      decoding.add(i)
      createImageBitmap(b).then((bm) => {
        decoding.delete(i)
        if (disposed) { bm.close(); return }
        bitmaps.set(i, bm); evict(); drawn = ''; kick(); pump()
      }, () => decoding.delete(i))
    }
    const evict = () => {
      if (bitmaps.size <= set.cache) return
      const c = centre()
      // drop what is furthest away, counting frames behind the direction of travel as further
      const cost = (k: number) => (k - c) * dir >= 0 ? Math.abs(k - c) : Math.abs(k - c) * 3
      const far = [...bitmaps.keys()].sort((a, b) => cost(b) - cost(a))
      for (const k of far.slice(0, bitmaps.size - set.cache)) { bitmaps.get(k)!.close(); bitmaps.delete(k) }
    }
    const pump = () => {
      if (disposed || decoding.size >= 4) return
      const c = Math.round(centre())
      // the frames just ahead first, then a few behind; most of the window lies ahead
      const ahead = Math.round(set.cache * 0.75) * set.stride, behind = Math.round(set.cache * 0.25) * set.stride
      for (let d = 0; d <= ahead && decoding.size < 4; d++) {
        const k = c + dir * d
        if (has(k) && blobs[k] && !bitmaps.has(k)) decode(k)
        if (d <= behind) { const m = c - dir * d; if (has(m) && blobs[m] && !bitmaps.has(m)) decode(m) }
      }
    }
    const nearestDecoded = (f: number) => {
      let best = 0, bd = 1e9
      for (const k of bitmaps.keys()) { const d = Math.abs(k - f); if (d < bd) { bd = d; best = k } }
      return best
    }

    // ---- playhead: a frame position that glides after the scroll, never faster than the frames
    //      can be decoded, and never shows two frames that are not neighbours ----
    const lo = (f: number) => { let i = Math.floor(f + 1e-6); while (i > 1 && !has(i)) i--; return Math.max(1, i) }
    const hi = (f: number) => { let i = Math.ceil(f - 1e-6); while (i < FRAMES && !has(i)) i++; return Math.min(FRAMES, i) }
    const nearest = (f: number) => { const a = lo(f), b = hi(f); return f - a <= b - f ? a : b }
    let pos = 1
    const VMAX = 1.6 * set.stride // frames per 60 Hz tick: a fast scroll plays at up to ~100 fps of film

    const draw = (now: number) => {
      raf = 0
      const dt = last ? Math.min(now - last, 50) : 16.7
      last = now
      const rm = reducedMotion()
      shown += (progress - shown) * (rm ? 1 : 1 - Math.exp(-dt / 90))
      if (Math.abs(progress - shown) < 0.00005) shown = progress
      const { f: fT, v11, v5 } = timeline(shown)
      const settling = shown === progress && now - lastScroll > 160
      // once the reader stops, aim at a whole frame so the still picture is a single clean frame
      const target = settling ? nearest(fT) : fT
      // a jump from far away (a link, a reload part-way down): cut straight there
      if (Math.abs(target - pos) > 400) pos = target
      let step = target - pos
      // far behind a fast scroll: catch up faster (whole frames, like fast-forward), never a cut
      const vmax = rm ? 1e9 : Math.min(8, Math.max(VMAX, Math.abs(target - pos) * 0.05)) * dt / 16.7
      if (Math.abs(step) > vmax) step = Math.sign(step) * vmax
      else if (!rm) step *= 1 - Math.exp(-dt / 60) // ease into the target
      let next = pos + step
      if (Math.abs(target - next) < 0.02) next = target
      // never step onto a frame that is not decoded yet: wait at the last good one instead
      const edge = step >= 0 ? hi(next) : lo(next)
      if (!bitmaps.has(edge) && Math.abs(next - pos) > 0) {
        const safe = step >= 0 ? lo(next) : hi(next)
        next = bitmaps.has(safe) ? safe : pos
      }
      pos = next
      const f0 = lo(pos), f1 = hi(pos)
      const a = f1 > f0 ? (pos - f0) / (f1 - f0) : 0
      const b0 = bitmaps.get(f0), b1 = bitmaps.get(f1)
      let key: string
      if (b0 && b1 && a > 0.01 && a < 0.99) key = `${f0}+${f1}:${a.toFixed(2)}`
      else if (b0 && (a <= 0.5 || !b1)) key = `${f0}`
      else if (b1) key = `${f1}`
      else { const n = nearestDecoded(pos); key = n ? `n${n}` : '' }
      if (key) {
        key += `|${v11.toFixed(3)}|${v5.toFixed(3)}|${cv.width}x${cv.height}`
        if (key !== drawn) {
          if (key.includes('+')) { cover(b0!, 1); cover(b1!, a) }
          else if (key.startsWith('n')) cover(bitmaps.get(nearestDecoded(pos))!, 1)
          else cover(bitmaps.get(+key.split('|')[0])!, 1)
          if (v11 > 0.002 && renders[V11]) cover(renders[V11]!, v11)
          if (v5 > 0.002 && renders[V5]) cover(renders[V5]!, v5)
          drawn = key
        }
      }
      if (import.meta.env.DEV) (window as unknown as { __vf: unknown }).__vf = { pos, fT, key, decoded: bitmaps.size, t: now }
      const h = v11 > 0.5 || v5 > 0.5
      if (h !== hersNow) { hersNow = h; setHers(h) }
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`
      pump()
      const done = shown === progress && pos === nearest(fT) && now - lastScroll > 160
      if (!done) raf = requestAnimationFrame(draw)
      else last = 0
    }
    function kick() { if (!raf && visible) raf = requestAnimationFrame(draw) }

    // ---- fetching: the start, both landings and the end first, then evenly finer ----
    const fetchFrame = async (i: number) => {
      if (blobs[i] || disposed) return
      try {
        const r = await fetch(`${set.dir}/f${String(i).padStart(3, '0')}.webp`, { signal: ac.signal })
        if (!r.ok) return
        blobs[i] = await r.blob()
        if (Math.abs(i - centre()) < set.cache * set.stride) pump()
        if (i === 1) setReady(true)
      } catch { /* aborted or offline */ }
    }
    const loadRender = (key: string) => {
      const im = new Image(); im.decoding = 'async'
      im.onload = async () => {
        let p: Pic = im
        try { p = await createImageBitmap(im) } catch { /* draw the element itself */ }
        renders[key] = p; drawn = ''; kick()
      }
      im.src = pick(key, Math.max(window.innerWidth, 640))
    }
    const order: number[] = []
    const seen = new Set<number>()
    const add = (j: number) => { if (has(j) && !seen.has(j)) { seen.add(j); order.push(j) } }
    for (let j = 1; j <= 24; j += 2) add(j)
    for (const j of [ACT_A - 2, ACT_A - 1, ACT_A, ACT_A + 1, FRAMES - 1, FRAMES]) add(j)
    for (const s of [32, 16, 8, 4, 2, 1]) for (let i = 1; i <= FRAMES; i += s) add(i)
    const start = async () => {
      if (started) return
      started = true
      loadRender(V11); loadRender(V5)
      let n = 0
      const worker = async () => {
        while (n < order.length && !disposed) {
          // frames near the playhead jump the queue once the reader is inside the section
          const c = Math.round(centre())
          let pickI = -1
          if (visible) for (let d = 0; d < 48 * set.stride && pickI < 0; d++) for (const j of [c + dir * d]) if (has(j) && !blobs[j] && order.indexOf(j) >= n) { pickI = j; break }
          if (pickI > 0) { order.splice(order.indexOf(pickI), 1); order.splice(n, 0, pickI) }
          await fetchFrame(order[n++])
        }
      }
      await Promise.all([worker(), worker(), worker(), worker(), worker()])
    }

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) start()
    }, { rootMargin: '250% 0px' })
    io.observe(section.current!)
    const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { drawn = ''; kick() } })
    vis.observe(section.current!)
    const st = ScrollTrigger.create({
      trigger: section.current!, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        dir = self.progress >= progress ? 1 : -1
        lastScroll = performance.now()
        progress = self.progress
        const s = STEPS.reduce((acc, x, i) => (progress >= x.at ? i : acc), 0)
        if (s !== stepNow) { stepNow = s; setStep(s) }
        kick()
      },
    })
    const ro = new ResizeObserver(fit); ro.observe(cv)
    fit()
    return () => {
      disposed = true; ac.abort(); io.disconnect(); vis.disconnect(); st.kill(); ro.disconnect(); cancelAnimationFrame(raf)
      for (const b of bitmaps.values()) b.close()
      bitmaps.clear()
    }
  }, [])

  useLayoutEffect(() => {
    const el = section.current!
    const ctx = gsap.context(() => {
      gsap.fromTo('.vf-intro', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={section} className="relative h-[1300svh] bg-[#d8d2c8]" aria-label={lang === 'ar' ? 'من المخطط إلى المكان' : 'From plan to place'}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
        <div className={clsx('pointer-events-none absolute inset-0 grid place-items-center bg-[#d8d2c8] text-sm text-[#3b3a36]/70 transition-opacity duration-700', ready ? 'opacity-0' : 'opacity-100')}>
          {lang === 'ar' ? 'جارٍ التحميل…' : 'Loading the villa…'}
        </div>
        {/* soft vignette and legibility scrims */}
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_180px_rgba(10,14,16,.28)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,22,24,.55)_0%,rgba(14,22,24,.14)_36%,transparent_58%)] max-md:hidden rtl:bg-[linear-gradient(270deg,rgba(14,22,24,.55)_0%,rgba(14,22,24,.14)_36%,transparent_58%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(14,22,24,.5)_0%,transparent_24%,transparent_55%,rgba(14,22,24,.72)_100%)] md:hidden" />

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
