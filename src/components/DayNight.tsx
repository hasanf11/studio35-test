import { useState } from 'react'
import clsx from 'clsx'
import Img from './Img'
import { useLang } from '../i18n'
import { url } from '../data/images'

/** One of Dayana's views by day and the same view at dusk, switched with a sun/moon toggle. */
export default function DayNight({ pairs, title, compact }: { pairs: [string, string][]; title?: string; compact?: boolean }) {
  const { t, lang } = useLang()
  const [night, setNight] = useState(false)
  const [i, setI] = useState(0)
  const [day, eve] = pairs[i]
  return (
    <div className="relative">
      <div className={clsx('relative overflow-hidden rounded-[2px] bg-bg-2', compact ? 'aspect-[16/10]' : 'aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/8.4]')}>
        <Img k={day} alt={`${title ?? ''} ${t('day')}`} sizes="100vw" className="absolute inset-0" />
        <div className={clsx('absolute inset-0 transition-[opacity,filter] duration-[1400ms] ease-in-out', night ? 'opacity-100' : 'opacity-0')} style={{ filter: night ? 'none' : 'brightness(1.4)' }}>
          <Img k={eve} alt={`${title ?? ''} ${t('night')}`} sizes="100vw" />
        </div>
        <div className={clsx('pointer-events-none absolute inset-0 transition-opacity duration-[1400ms]', night ? 'opacity-100' : 'opacity-0')} style={{ background: 'radial-gradient(120% 80% at 50% 110%, rgba(255,170,80,.16), transparent 60%)' }} />

        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-gradient-to-t from-black/55 to-transparent p-4 text-[#f6f1e8] sm:p-6">
          <div role="radiogroup" aria-label={lang === 'ar' ? 'نهار أو ليل' : 'Day or night'} className="relative flex rounded-full bg-black/35 p-1 backdrop-blur-md ring-1 ring-white/15">
            <span className={clsx('absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-[#f6f1e8] transition-transform duration-500 ease-out-expo', night ? 'translate-x-[calc(100%+0px)] rtl:-translate-x-[calc(100%+0px)]' : 'translate-x-0')} />
            {[false, true].map((n) => (
              <button
                key={String(n)}
                role="radio"
                aria-checked={night === n}
                onClick={() => setNight(n)}
                className={clsx('relative z-10 flex h-10 min-w-24 items-center justify-center gap-2 rounded-full px-4 text-[0.8rem] font-semibold transition-colors duration-500', night === n ? 'text-[#0b1415]' : 'text-[#f6f1e8]/80')}
              >
                {n ? (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="4" />{[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1="12" y1="2.5" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />)}</svg>
                )}
                {n ? t('night') : t('day')}
              </button>
            ))}
          </div>
          {pairs.length > 1 && (
            <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
              {pairs.map(([d, e], n) => (
                <button
                  key={d}
                  onClick={() => setI(n)}
                  aria-label={`View ${n + 1}`}
                  className={clsx('relative h-10 w-16 shrink-0 overflow-hidden rounded-[2px] ring-1 transition-all duration-300 sm:h-12 sm:w-20', n === i ? 'ring-2 ring-[#f6f1e8]' : 'opacity-60 ring-white/20 hover:opacity-100')}
                >
                  <img src={url(night ? e : d, 640)} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
