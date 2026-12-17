import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'motion/react'
import PageTitle from '../components/PageTitle'
import ProjectCard from '../components/ProjectCard'
import { CATS, PROJECTS, type Cat } from '../data/projects'
import { fmtNum, useLang } from '../i18n'
import { usePageMeta } from '../lib/meta'
import { ScrollTrigger } from '../lib/smooth'

export default function Projects() {
  const { t, L, lang } = useLang()
  usePageMeta(`${t('projects')} · Studio 35`)
  const [cat, setCat] = useState<Cat | 'all'>('all')
  const list = useMemo(() => (cat === 'all' ? PROJECTS : PROJECTS.filter((p) => p.cats.includes(cat))), [cat])
  const count = (c: Cat | 'all') => (c === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.cats.includes(c)).length)
  return (
    <>
      <PageTitle
        eyebrow={lang === 'ar' ? 'أعمال الاستوديو' : 'Work of the studio'}
        title={t('projects')}
        lead={lang === 'ar' ? 'مختارات من أعمال دايانا في العمارة والتصميم الداخلي وتنسيق المواقع. ستُضاف مشاريع أخرى قريبًا.' : 'A selection of Dayana’s work in architecture, interiors and landscape. More projects are being added.'}
      />
      <section className="container-x pb-32">
        <div className="sticky top-[72px] z-20 -mx-[clamp(1.25rem,4vw,4rem)] mb-14 overflow-x-auto bg-bg/80 px-[clamp(1.25rem,4vw,4rem)] py-4 backdrop-blur-md [scrollbar-width:none] md:top-[84px]">
          <div className="flex min-w-max gap-2" role="tablist" aria-label="Categories">
            {(['all', ...CATS.map((c) => c.id)] as const).map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={cat === c}
                onClick={() => { setCat(c); requestAnimationFrame(() => ScrollTrigger.refresh()) }}
                className={clsx('flex h-10 items-center gap-2 rounded-full border px-4 text-[0.84rem] font-medium transition-colors', cat === c ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:border-ink hover:text-ink')}
              >
                {c === 'all' ? t('all') : L(CATS.find((x) => x.id === c)!.name)}
                <span className="text-[0.7rem] tabular-nums opacity-60">{fmtNum(count(c), lang)}</span>
              </button>
            ))}
          </div>
        </div>
        <motion.div layout className="grid gap-x-8 gap-y-20 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.div
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.06 }}
                className={clsx(i === 0 && cat === 'all' && 'md:col-span-2', i % 2 === 0 && i !== 0 && 'md:mt-24')}
              >
                <ProjectCard p={p} index={PROJECTS.indexOf(p)} aspect={i === 0 && cat === 'all' ? 'aspect-[4/5] md:aspect-[16/8]' : 'aspect-[4/5]'} sizes={i === 0 && cat === 'all' ? '100vw' : '(min-width:768px) 50vw, 100vw'} />
              </motion.div>
            ))}
          </AnimatePresence>
          {cat === 'management' && list.length === 0 && (
            <p className="text-ink-2">{lang === 'ar' ? 'تُضاف مشاريع إدارة المشاريع عند استلامها من دايانا.' : 'Project management work appears here once Dayana sends it.'}</p>
          )}
        </motion.div>
      </section>
    </>
  )
}
