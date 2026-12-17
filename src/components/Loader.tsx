import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/smooth'
import LogoMark from './LogoMark'
import { fmtNum, useLang } from '../i18n'

type Props = { tasks: (() => Promise<unknown>)[]; onDone: () => void }

/**
 * Opening screen. The logo draws itself while the first images, the plan and the fonts load;
 * it only leaves once both the animation and the loading are finished.
 */
export default function Loader({ tasks, onDone }: Props) {
  const { t, lang } = useLang()
  const root = useRef<HTMLDivElement>(null)
  const [pct, setPct] = useState(0)
  const shown = useRef({ v: 0 })
  const [label, setLabel] = useState(0)

  useEffect(() => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    let loaded = false
    let introDone = false
    let finished = false
    const total = tasks.length + 1
    let doneCount = 0
    const bump = () => {
      doneCount++
      setPct(Math.round((doneCount / total) * 100))
    }
    Promise.all([...tasks.map((f) => f().catch(() => undefined).then(bump)), document.fonts.ready.then(bump)]).then(() => {
      loaded = true
      maybeExit()
    })

    const intro = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { introDone = true; maybeExit() } })
    intro
      .fromTo(q('.ld-mark'), { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'expo.out' })
      .to(q('.lm-3'), { strokeDashoffset: 0, duration: 1.5 }, 0.25)
      .to(q('.lm-5'), { strokeDashoffset: 0, duration: 1.4 }, 0.85)
      .fromTo(q('.lm-word'), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.9, ease: 'expo.out' }, 1.1)
      .fromTo(q('.ld-sign'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power2.inOut' }, 1.5)
      .fromTo(q('.ld-meta'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' }, 0.4)

    function maybeExit() {
      if (!loaded || !introDone || finished) return
      finished = true
      gsap.to(shown.current, { v: 100, duration: 0.5, onUpdate: () => setLabel(Math.round(shown.current.v)) })
      gsap
        .timeline({ delay: 0.55, onComplete: onDone })
        .to(q('.ld-meta, .ld-sign'), { opacity: 0, y: -10, duration: 0.5, stagger: 0.04, ease: 'power2.in' })
        .to(q('.ld-mark'), { scale: 0.9, opacity: 0, duration: 0.6, ease: 'power3.in' }, '<0.1')
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.0, ease: 'expo.inOut' }, '-=0.15')
    }
    return () => { intro.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // count the visible number smoothly toward the real progress
  useEffect(() => {
    const tw = gsap.to(shown.current, { v: pct, duration: 0.8, ease: 'power2.out', onUpdate: () => setLabel(Math.round(shown.current.v)) })
    return () => { tw.kill() }
  }, [pct])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#0b1415] text-[#efe9df]"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      role="status"
      aria-live="polite"
    >
      <div className="ld-mark flex flex-col items-center opacity-0">
        <LogoMark animated size="min(46vw, 220px)" />
        <img src="/brand/signature.png" alt="Dayana Hamad" className="ld-sign mt-5 w-[min(42vw,200px)] opacity-90" draggable={false} />
      </div>
      <div className="absolute inset-x-0 bottom-0 container-x flex items-end justify-between pb-8 text-[0.7rem] uppercase tracking-[0.24em] text-[#7f8a88]">
        <span className="ld-meta opacity-0">{t('loading')}</span>
        <span className="ld-meta font-display text-5xl normal-case tracking-normal text-[#efe9df] tabular-nums opacity-0 sm:text-7xl">
          {fmtNum(label, lang)}
          <span className="text-[#7db0b3]">%</span>
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-[#efe9df]/10">
        <div className="h-full bg-[#7db0b3] transition-[width] duration-700 ease-out" style={{ width: `${label}%` }} />
      </div>
    </div>
  )
}
