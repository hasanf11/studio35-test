import type { ReactNode } from 'react'
import SplitText from './rb/SplitText'
import { useLang } from '../i18n'
import { Reveal } from './ui'

/** The opening of every inner page: a large title that rises in, with an optional lead and aside. */
export default function PageTitle({ eyebrow, title, lead, aside }: { eyebrow: string; title: string; lead?: ReactNode; aside?: ReactNode }) {
  const { lang } = useLang()
  return (
    <section className="container-x pb-16 pt-40 md:pb-24 md:pt-52">
      <Reveal className="eyebrow mb-8 flex items-center gap-3"><span className="h-px w-8 bg-current opacity-50" />{eyebrow}</Reveal>
      <div className="text-[clamp(3.4rem,11vw,11.5rem)] text-ink">
        <SplitText
          key={lang + title}
          text={title}
          tag="h1"
          className="display !text-[1em]"
          splitType={lang === 'ar' ? 'words' : 'chars'}
          effect="rise"
          duration={1.2}
          delay={lang === 'ar' ? 80 : 24}
          ease="expo.out"
          mask
          trigger="load"
          textAlign="start"
        />
      </div>
      {(lead || aside) && (
        <div className="mt-12 grid gap-10 border-t border-line pt-8 md:grid-cols-[1fr_auto] md:items-end">
          {lead && <Reveal className="max-w-2xl text-[1.05rem] leading-relaxed text-ink-2" delay={0.3}>{lead}</Reveal>}
          {aside && <Reveal delay={0.4}>{aside}</Reveal>}
        </div>
      )}
    </section>
  )
}
