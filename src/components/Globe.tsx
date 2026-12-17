import { useEffect, useRef, useState } from 'react'
import createGlobe from 'cobe'
import clsx from 'clsx'
import { COUNTRIES } from '../data/content'
import { fmtNum, useLang } from '../i18n'
import { useTheme } from '../theme'
import { Sample } from './ui'

const toAngles = (lat: number, lng: number): [number, number] => [Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180]
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]

/** A dotted globe with Dayana's countries. Drag to turn it, pick a country to fly there, or unroll it into a map. */
export default function Globe() {
  const { L, lang } = useLang()
  const { theme } = useTheme()
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string>('AE')
  const [flat, setFlat] = useState(false)
  const state = useRef({ phi: toAngles(25, 50)[0], theta: 0.3, targetPhi: null as number | null, targetTheta: null as number | null, drag: null as null | { x: number; y: number; phi: number; theta: number }, flatten: 0, flat: false, active: 'AE' })
  state.current.flat = flat
  state.current.active = active

  useEffect(() => {
    const c = canvas.current!
    const dark = theme === 'dark'
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = wrap.current!.clientWidth
    const base = COUNTRIES.find((x) => x.id === 'AE')!.ll
    const lb = COUNTRIES.find((x) => x.id === 'LB')!.ll
    const opts = () => ({
      markers: COUNTRIES.map((x) => ({
        location: x.ll,
        size: x.base ? 0.085 : 0.03 + Math.min(0.04, x.projects / 400),
        color: (x.id === state.current.active ? hex('#f2c48d') : x.base ? hex('#7db0b3') : hex(dark ? '#cfe3e3' : '#3e7379')) as [number, number, number],
        id: x.id,
      })),
      arcs: COUNTRIES.filter((x) => !x.base).flatMap((x) => [
        { from: base, to: x.ll, id: `ae-${x.id}` },
        ...(x.ll[1] < 40 ? [{ from: lb, to: x.ll, id: `lb-${x.id}` }] : []),
      ]),
    })
    const globe = createGlobe(c, {
      devicePixelRatio: dpr,
      width: width * dpr,
      height: width * dpr,
      phi: state.current.phi,
      theta: state.current.theta,
      dark: dark ? 1 : 0,
      diffuse: dark ? 1.4 : 1.2,
      mapSamples: 22000,
      mapBrightness: dark ? 5.5 : 9,
      mapBaseBrightness: dark ? 0 : 0.02,
      baseColor: hex(dark ? '#1a2d30' : '#f1ebe1'),
      markerColor: hex('#7db0b3'),
      glowColor: hex(dark ? '#1f3a3d' : '#d9cfbf'),
      arcColor: hex(dark ? '#7db0b3' : '#3e7379'),
      arcWidth: 0.6,
      arcHeight: 0.28,
      markerElevation: 0.02,
      opacity: dark ? 0.92 : 1,
      ...opts(),
    })
    let raf = 0, visible = true, last = performance.now()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop) })
    io.observe(c)
    function loop(now: number) {
      raf = 0
      const s = state.current
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (s.targetPhi != null) {
        let d = s.targetPhi - s.phi
        d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI
        s.phi += d * Math.min(1, dt * 3.2)
        s.theta += ((s.targetTheta ?? s.theta) - s.theta) * Math.min(1, dt * 3.2)
        if (Math.abs(d) < 0.002) s.targetPhi = null
      } else if (!s.drag && !s.flat) s.phi += dt * 0.08
      s.flatten += ((s.flat ? 1 : 0) - s.flatten) * Math.min(1, dt * 4)
      globe.update({ phi: s.phi, theta: s.flat ? s.theta * (1 - s.flatten) : s.theta, flatten: s.flatten, ...opts() })
      if (visible) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const ro = new ResizeObserver(() => { width = wrap.current!.clientWidth; globe.update({ width: width * dpr, height: width * dpr }) })
    ro.observe(wrap.current!)
    c.style.opacity = '1'
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); globe.destroy() }
  }, [theme])

  const fly = (id: string) => {
    const x = COUNTRIES.find((c) => c.id === id)!
    setActive(id)
    const [p, t] = toAngles(x.ll[0], x.ll[1])
    state.current.targetPhi = p
    state.current.targetTheta = Math.max(-0.6, Math.min(0.8, t * 0.6))
  }
  const total = COUNTRIES.reduce((s, c) => s + c.projects, 0)
  const cur = COUNTRIES.find((c) => c.id === active)!

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
      <div className="relative mx-auto w-full max-w-[680px]">
        <div ref={wrap} className="relative aspect-square w-full">
          <canvas
            ref={canvas}
            className="h-full w-full cursor-grab opacity-0 transition-opacity duration-1000 active:cursor-grabbing"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={(e) => { state.current.drag = { x: e.clientX, y: e.clientY, phi: state.current.phi, theta: state.current.theta }; state.current.targetPhi = null; (e.target as HTMLElement).setPointerCapture(e.pointerId) }}
            onPointerMove={(e) => {
              const d = state.current.drag; if (!d) return
              state.current.phi = d.phi + (e.clientX - d.x) / 180
              if (e.pointerType === 'mouse') state.current.theta = Math.max(-0.8, Math.min(0.9, d.theta + (e.clientY - d.y) / 300))
            }}
            onPointerUp={() => { state.current.drag = null }}
            onPointerCancel={() => { state.current.drag = null }}
            aria-label={lang === 'ar' ? 'كرة أرضية تُظهر الدول التي عملت فيها دايانا' : 'Globe showing the countries Dayana has worked in'}
            role="img"
          />
        </div>
        <div className="absolute bottom-2 start-2 flex rounded-full border border-line bg-[var(--glass)] p-1 text-[0.72rem] font-semibold backdrop-blur">
          {[false, true].map((f) => (
            <button key={String(f)} onClick={() => setFlat(f)} className={clsx('h-8 rounded-full px-4 transition-colors', flat === f ? 'bg-ink text-bg' : 'text-ink-2 hover:text-ink')}>
              {f ? (lang === 'ar' ? 'خريطة' : 'Map') : (lang === 'ar' ? 'كرة' : 'Globe')}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-8 flex items-end gap-6 border-b border-line pb-8">
          <div>
            <div className="display text-[clamp(3.5rem,7vw,6rem)] text-ink">{fmtNum(COUNTRIES.length, lang)}</div>
            <div className="eyebrow">{lang === 'ar' ? 'دول' : 'Countries'}</div>
          </div>
          <div>
            <div className="display text-[clamp(3.5rem,7vw,6rem)] text-ink">{fmtNum(total, lang)}</div>
            <div className="eyebrow">{lang === 'ar' ? 'مشروعًا' : 'Projects'}</div>
          </div>
          <Sample className="mb-2 ms-auto" />
        </div>
        <ul className="divide-y divide-line">
          {COUNTRIES.map((c) => (
            <li key={c.id}>
              <button onClick={() => fly(c.id)} className={clsx('group flex w-full items-center gap-4 py-3.5 text-start transition-colors', active === c.id ? 'text-ink' : 'text-ink-2 hover:text-ink')}>
                <span className={clsx('h-2 w-2 shrink-0 rounded-full transition-all', active === c.id ? 'scale-150 bg-[#f2c48d]' : c.base ? 'bg-teal' : 'bg-ink-3')} />
                <span className="flex-1 text-[1.02rem]">{L(c.name)}</span>
                {c.base && <span className="eyebrow !text-teal">{lang === 'ar' ? 'مقر' : 'Base'}</span>}
                <span className="w-10 text-end tabular-nums text-ink-3">{fmtNum(c.projects, lang)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ink-3" aria-live="polite">
          {lang === 'ar'
            ? `${L(cur.name)}: ${fmtNum(cur.projects, lang)} مشاريع.`
            : `${L(cur.name)}: ${cur.projects} project${cur.projects === 1 ? '' : 's'}.`}{' '}
          {lang === 'ar' ? 'الأرقام والدول أمثلة إلى أن ترسل دايانا قائمتها.' : 'Figures and countries are samples until Dayana sends her list.'}
        </p>
      </div>
    </div>
  )
}
