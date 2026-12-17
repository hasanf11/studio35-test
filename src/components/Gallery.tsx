import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'motion/react'
import Img from './Img'
import { srcSet, url, meta } from '../data/images'
import type { Space } from '../data/projects'
import { fmtNum, useLang } from '../i18n'
import { lockScroll } from '../lib/smooth'
import { Reveal } from './ui'

// Editorial rhythm: wide, pair, wide, three... repeated.
const PATTERN = ['col-span-12', 'col-span-12 md:col-span-7', 'col-span-12 md:col-span-5', 'col-span-12 md:col-span-6', 'col-span-12 md:col-span-6', 'col-span-12 md:col-span-4', 'col-span-12 md:col-span-4', 'col-span-12 md:col-span-4']
const ASPECT = ['aspect-[16/8]', 'aspect-[4/3]', 'aspect-[4/5] md:aspect-auto md:h-full', 'aspect-[4/3]', 'aspect-[4/3]', 'aspect-[4/5]', 'aspect-[4/5]', 'aspect-[4/5]']

export default function Gallery({ spaces, title }: { spaces: Space[]; title: string }) {
  const { L, lang } = useLang()
  const [tab, setTab] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const images = spaces[tab].images
  return (
    <div>
      {spaces.length > 1 && (
        <div className="-mx-[clamp(1.25rem,4vw,4rem)] mb-10 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] [scrollbar-width:none]">
          <div className="flex min-w-max gap-2 border-b border-line">
            {spaces.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setTab(i)}
                className={clsx('relative -mb-px flex items-center gap-2 border-b px-1 pb-4 pe-5 text-[0.95rem] transition-colors', i === tab ? 'border-ink text-ink' : 'border-transparent text-ink-3 hover:text-ink')}
              >
                {L(s.name)}
                <span className="text-[0.7rem] tabular-nums text-ink-3">{fmtNum(s.images.length, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <Reveal key={tab} className="grid grid-cols-12 gap-3 md:gap-5" selector=".g-item" stagger={0.06} y={60}>
        {images.map((k, i) => (
          <button
            key={k}
            onClick={() => setOpen(i)}
            className={clsx('g-item group relative block overflow-hidden bg-bg-2', PATTERN[i % PATTERN.length], ASPECT[i % ASPECT.length])}
            aria-label={`${title} · ${L(spaces[tab].name)} ${i + 1}`}
          >
            <Img k={k} alt={`${title}, ${L(spaces[tab].name)}`} sizes="(min-width:768px) 60vw, 100vw" imgClassName="group-hover:scale-[1.04] !duration-[1.6s]" />
            <span className="absolute bottom-3 end-3 grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white opacity-0 backdrop-blur transition-opacity duration-500 group-hover:opacity-100">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" /></svg>
            </span>
          </button>
        ))}
      </Reveal>
      <Lightbox images={images} index={open} onClose={() => setOpen(null)} onIndex={setOpen} caption={`${title} · ${L(spaces[tab].name)}`} />
    </div>
  )
}

export function Lightbox({ images, index, onClose, onIndex, caption }: { images: string[]; index: number | null; onClose: () => void; onIndex: (i: number) => void; caption: string }) {
  const { dir, lang } = useLang()
  const start = useRef<number | null>(null)
  const go = useCallback((d: number) => { if (index != null) onIndex((index + d + images.length) % images.length) }, [index, images.length, onIndex])
  useEffect(() => {
    if (index == null) return
    lockScroll(true)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(dir === 'rtl' ? -1 : 1)
      if (e.key === 'ArrowLeft') go(dir === 'rtl' ? 1 : -1)
    }
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); lockScroll(false) }
  }, [index, go, onClose, dir])
  return createPortal(
    <AnimatePresence>
      {index != null && (
        <motion.div
          className="fixed inset-0 z-[120] flex flex-col bg-[#070d0e]/97 text-[#f6f1e8]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          role="dialog" aria-modal="true" aria-label={caption}
        >
          <div className="flex h-16 items-center justify-between px-5 text-sm">
            <span className="truncate text-white/70">{caption}</span>
            <div className="flex items-center gap-5">
              <span className="tabular-nums text-white/60">{fmtNum(index + 1, lang)} / {fmtNum(images.length, lang)}</span>
              <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-white/20 hover:bg-white/10" aria-label="Close">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          </div>
          <div
            className="relative flex-1 touch-pan-y"
            onPointerDown={(e) => { start.current = e.clientX }}
            onPointerUp={(e) => { if (start.current == null) return; const d = e.clientX - start.current; start.current = null; if (Math.abs(d) > 50) go((d < 0 ? 1 : -1) * (dir === 'rtl' ? -1 : 1)) }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={images[index]}
                src={url(images[index], meta(images[index]).sizes[1] ?? meta(images[index]).sizes[0])}
                srcSet={srcSet(images[index])}
                sizes="100vw"
                alt=""
                className="absolute inset-0 m-auto max-h-full max-w-full object-contain px-2 md:px-20"
                initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                draggable={false}
              />
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute start-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full ring-1 ring-white/20 hover:bg-white/10 md:grid" aria-label="Previous">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" className="rtl:-scale-x-100"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
                <button onClick={() => go(1)} className="absolute end-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full ring-1 ring-white/20 hover:bg-white/10 md:grid" aria-label="Next">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" className="rtl:-scale-x-100"><path d="M9 6l6 6-6 6" /></svg>
                </button>
              </>
            )}
          </div>
          <div className="flex justify-center gap-1.5 overflow-x-auto p-4 [scrollbar-width:none]">
            {images.map((k, i) => (
              <button key={k} onClick={() => onIndex(i)} className={clsx('h-12 w-16 shrink-0 overflow-hidden rounded-[2px] transition-opacity', i === index ? 'opacity-100 ring-1 ring-white' : 'opacity-40 hover:opacity-80')}>
                <img src={url(k, 640)} alt="" className="h-full w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
