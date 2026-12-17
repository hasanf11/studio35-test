import { useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import { gsap } from '../lib/smooth'
import { loadPlan, toPath, type Plan } from '../data/plan'
import type { Room } from '../data/projects'
import Img from './Img'
import { useLang } from '../i18n'

/** Dayana's plan with its rooms marked. Pick a room: the drawing zooms into it and opens into her render. */
export default function PlanToRender({ rooms }: { rooms: Room[] }) {
  const { L, lang } = useLang()
  const [plan, setPlan] = useState<Plan | null>(null)
  const [sel, setSel] = useState<number | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const render = useRef<HTMLDivElement>(null)
  const vb = useRef({ x: 0, y: 0, w: 1, h: 1 })

  useEffect(() => { loadPlan().then(setPlan) }, [])
  const paths = useMemo(() => plan && { w: toPath(plan.w), f: toPath([...plan.f, ...plan.c]), t: toPath(plan.t) }, [plan])

  useEffect(() => {
    if (!plan || !svg.current) return
    const full = { x: -1, y: -1, w: plan.meta.w + 2, h: plan.meta.h + 2 }
    if (vb.current.w === 1) vb.current = { ...full }
    const r = sel == null ? null : rooms[sel].rect
    const target = r ? (() => {
      const pad = 2.2, ar = full.w / full.h
      let w = r[2] + pad * 2, h = r[3] + pad * 2
      if (w / h < ar) w = h * ar; else h = w / ar
      return { x: r[0] + r[2] / 2 - w / 2, y: r[1] + r[3] / 2 - h / 2, w, h }
    })() : full
    const tl = gsap.timeline()
    tl.to(vb.current, {
      ...target, duration: 1.1, ease: 'expo.inOut',
      onUpdate: () => svg.current?.setAttribute('viewBox', `${vb.current.x} ${vb.current.y} ${vb.current.w} ${vb.current.h}`),
    })
    if (render.current) {
      if (r) {
        const cx = ((r[0] + r[2] / 2 + 1) / full.w) * 100, cy = ((r[1] + r[3] / 2 + 1) / full.h) * 100
        tl.fromTo(render.current, { clipPath: `circle(0% at ${cx}% ${cy}%)`, visibility: 'visible' }, { clipPath: `circle(150% at ${cx}% ${cy}%)`, duration: 1.2, ease: 'expo.inOut' }, 0.65)
      } else {
        tl.to(render.current, { clipPath: 'circle(0% at 50% 50%)', duration: 0.7, ease: 'expo.in' }, 0)
      }
    }
    return () => { tl.kill() }
  }, [sel, plan, rooms])

  const room = sel == null ? null : rooms[sel]
  return (
    <div>
      <div className="relative aspect-[48/36] w-full overflow-hidden rounded-[2px] border border-line bg-bg-2">
        {paths && plan && (
          <svg ref={svg} viewBox={`-1 -1 ${plan.meta.w + 2} ${plan.meta.h + 2}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
            <path d={paths.t} fill="none" stroke="var(--teal)" strokeWidth={0.035} opacity={0.55} />
            <path d={paths.f} fill="none" stroke="var(--ink-3)" strokeWidth={0.03} />
            <path d={paths.w} fill="none" stroke="var(--ink)" strokeWidth={0.06} />
            {rooms.map((rm, i) => (
              <g key={rm.id} className="cursor-pointer" onClick={() => setSel(i)}>
                <rect
                  x={rm.rect[0]} y={rm.rect[1]} width={rm.rect[2]} height={rm.rect[3]}
                  className={clsx('transition-[fill,stroke] duration-300', sel === i ? 'fill-teal/25 stroke-teal' : 'fill-teal/[0.07] stroke-teal/40 hover:fill-teal/20')}
                  strokeWidth={0.08} strokeDasharray="0.4 0.25"
                />
                <circle cx={rm.rect[0] + rm.rect[2] / 2} cy={rm.rect[1] + rm.rect[3] / 2} r={0.55} className="fill-teal" />
                <circle cx={rm.rect[0] + rm.rect[2] / 2} cy={rm.rect[1] + rm.rect[3] / 2} r={0.55} className="fill-none stroke-teal" strokeWidth={0.08}>
                  <animate attributeName="r" values="0.55;1.6" dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="1;0" dur="2.2s" repeatCount="indefinite" />
                </circle>
              </g>
            ))}
          </svg>
        )}
        <div ref={render} className="invisible absolute inset-0" style={{ clipPath: 'circle(0% at 50% 50%)' }}>
          {room && <Img key={room.image} k={room.image} alt={`${L(room.name)}, render by Dayana Hamad`} sizes="(min-width:1024px) 70vw, 100vw" priority />}
          {room && (
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/60 to-transparent p-4 text-[#f6f1e8] sm:p-6">
              <div className="display text-[clamp(1.6rem,3vw,2.6rem)]">{L(room.name)}</div>
              <button onClick={() => setSel(null)} className="rounded-full bg-[#f6f1e8] px-4 py-2 text-[0.78rem] font-semibold text-[#0b1415]">
                {lang === 'ar' ? 'العودة إلى المخطط' : 'Back to the plan'}
              </button>
            </div>
          )}
        </div>
        <div className={clsx('pointer-events-none absolute start-4 top-4 eyebrow transition-opacity duration-500', sel != null && 'opacity-0')}>{lang === 'ar' ? 'مخطط الطابق الأرضي · من ملف دايانا' : 'Ground floor plan · from Dayana’s drawing'}</div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {rooms.map((rm, i) => (
          <button
            key={rm.id}
            onClick={() => setSel(sel === i ? null : i)}
            className={clsx('h-10 rounded-full border px-4 text-[0.82rem] font-medium transition-colors', sel === i ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:border-ink hover:text-ink')}
          >
            {L(rm.name)}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-3">{lang === 'ar' ? 'مواقع الغرف على المخطط تقريبية.' : 'Room positions on the plan are approximate.'}</p>
    </div>
  )
}
