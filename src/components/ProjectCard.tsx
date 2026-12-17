import { Link } from 'react-router-dom'
import clsx from 'clsx'
import Img from './Img'
import type { Project } from '../data/projects'
import { CATS } from '../data/projects'
import { fmtNum, useLang } from '../i18n'
import { Arrow } from './ui'

export default function ProjectCard({ p, index, className, aspect = 'aspect-[4/5]', sizes = '(min-width:1024px) 45vw, 100vw' }: { p: Project; index?: number; className?: string; aspect?: string; sizes?: string }) {
  const { L, lang } = useLang()
  return (
    <Link to={`/projects/${p.slug}`} className={clsx('group block', className)}>
      <div className={clsx('relative overflow-hidden bg-bg-2', aspect)}>
        <Img k={p.cover} alt={L(p.title)} sizes={sizes} imgClassName="group-hover:scale-[1.05] !duration-[1.8s]" />
        {p.coverNight && (
          <div className="absolute inset-0 opacity-0 transition-opacity duration-[1.2s] group-hover:opacity-100">
            <Img k={p.coverNight} alt="" sizes={sizes} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <span className="absolute bottom-5 end-5 grid h-12 w-12 translate-y-3 place-items-center rounded-full bg-[#f6f1e8] text-[#0b1415] opacity-0 transition-all duration-700 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100">
          <Arrow />
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h3 className="display text-[clamp(1.8rem,3vw,2.8rem)] text-ink transition-colors duration-500 group-hover:text-teal">{L(p.title)}</h3>
          <p className="mt-2 text-sm text-ink-2">{L(p.kicker)}</p>
        </div>
        <div className="shrink-0 pt-2 text-end text-[0.78rem] text-ink-3">
          {index != null && <div className="tabular-nums">{fmtNum(index + 1, lang).padStart(2, lang === 'ar' ? '٠' : '0')}</div>}
          <div>{L(p.city)} · {fmtNum(p.year, lang).replace('٬', '')}</div>
          <div className="mt-1">{p.cats.map((c) => L(CATS.find((x) => x.id === c)!.name)).join(' · ')}</div>
        </div>
      </div>
    </Link>
  )
}
