import { useRef, useState } from 'react'
import Img from './Img'
import { useLang } from '../i18n'

/** Drag (or use the arrow keys) to wipe between two aligned images. */
export default function BeforeAfter({ before, after, beforeLabel, afterLabel, alt }: { before: string; after: string; beforeLabel: string; afterLabel: string; alt: string }) {
  const { dir } = useLang()
  const [x, setX] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const set = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    let p = ((clientX - r.left) / r.width) * 100
    if (dir === 'rtl') p = 100 - p
    setX(Math.max(0, Math.min(100, p)))
  }
  const clip = dir === 'rtl' ? `inset(0 0 0 ${100 - x}%)` : `inset(0 ${100 - x}% 0 0)`
  return (
    <div
      ref={box}
      className="relative aspect-[16/10] w-full touch-pan-y select-none overflow-hidden bg-bg-2"
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); set(e.clientX) }}
      onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') set(e.clientX) }}
    >
      <Img k={after} alt={`${alt}: ${afterLabel}`} sizes="(min-width:1024px) 80vw, 100vw" />
      <div className="absolute inset-0" style={{ clipPath: clip }}>
        <Img k={before} alt={`${alt}: ${beforeLabel}`} sizes="(min-width:1024px) 80vw, 100vw" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-[#f6f1e8]" style={{ insetInlineStart: `${x}%` }}>
        <div className="absolute top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f6f1e8] text-[#0b1415] shadow-xl rtl:translate-x-1/2">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <span className="pointer-events-none absolute start-4 top-4 rounded-full bg-black/45 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">{beforeLabel}</span>
      <span className="pointer-events-none absolute end-4 top-4 rounded-full bg-black/45 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">{afterLabel}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={x}
        onChange={(e) => setX(+e.target.value)}
        aria-label={`${beforeLabel} / ${afterLabel}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        style={{ direction: dir }}
      />
    </div>
  )
}
