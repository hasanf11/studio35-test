import { useNavigate } from 'react-router-dom'
import PageTitle from '../components/PageTitle'
import FlowingMenu from '../components/rb/FlowingMenu'
import { Reveal, Sample } from '../components/ui'
import { CATS, PROJECTS } from '../data/projects'
import { url } from '../data/images'
import { fmtNum, useLang } from '../i18n'
import { useTheme } from '../theme'
import { usePageMeta } from '../lib/meta'

export default function Archive() {
  const { L, lang, t } = useLang()
  const { theme } = useTheme()
  const nav = useNavigate()
  usePageMeta(`${t('archive')} · Studio 35`)
  const dark = theme === 'dark'
  const items = PROJECTS.map((p) => ({
    text: L(p.title),
    link: `/projects/${p.slug}`,
    image: url(p.cover, 640),
    marquee: `${L(p.city)} · ${p.year} · ${p.cats.map((c) => L(CATS.find((x) => x.id === c)!.name)).join(' · ')}`,
    meta: String(p.year),
  }))
  return (
    <>
      <PageTitle
        eyebrow={lang === 'ar' ? 'كل المشاريع' : 'Every project'}
        title={t('archive')}
        lead={lang === 'ar' ? 'قائمة كاملة بأعمال الاستوديو. مرّر فوق أي مشروع لمعاينته.' : 'The complete list of the studio’s work. Hover a project to preview it.'}
      />
      <section className="pb-20">
        <Reveal>
          <div className="font-display" style={{ height: `clamp(${items.length * 84}px, ${items.length * 17}vh, ${items.length * 170}px)` }}>
          <FlowingMenu
            key={lang + theme}
            items={items}
            textColor={dark ? '#efe9df' : '#142022'}
            bgColor="transparent"
            marqueeBgColor={dark ? '#efe9df' : '#142022'}
            marqueeTextColor={dark ? '#0b1415' : '#f3eee6'}
            borderColor={dark ? 'rgba(239,233,223,.12)' : 'rgba(20,32,34,.14)'}
            showIndex
            showArrow
            imageShape="rounded"
            align="left"
            onItemClick={(item, _i, e) => { e.preventDefault(); if (item.link) nav(item.link) }}
            ariaLabel={t('archive')}
            className="!font-display"
          />
          </div>
        </Reveal>
      </section>
      <section className="container-x pb-32">
        <div className="eyebrow mb-6 flex items-center gap-3">{lang === 'ar' ? 'جدول المشاريع' : 'Index'} <Sample /></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-[0.92rem]">
            <thead>
              <tr className="border-b border-line text-ink-3">
                {[t('year'), lang === 'ar' ? 'المشروع' : 'Project', t('location'), t('type'), t('area')].map((h) => <th key={h} className="py-3 pe-6 text-start text-[0.72rem] font-semibold uppercase tracking-[0.18em]">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...PROJECTS].sort((a, b) => b.year - a.year).map((p) => (
                <tr key={p.slug} className="cursor-pointer border-b border-line transition-colors hover:bg-bg-2" onClick={() => nav(`/projects/${p.slug}`)}>
                  <td className="py-5 pe-6 tabular-nums text-ink-3">{p.year}</td>
                  <td className="py-5 pe-6 font-display text-2xl text-ink">{L(p.title)}</td>
                  <td className="py-5 pe-6 text-ink-2">{L(p.city)}, {L(p.country)}</td>
                  <td className="py-5 pe-6 text-ink-2">{p.cats.map((c) => L(CATS.find((x) => x.id === c)!.name)).join(', ')}</td>
                  <td className="py-5 pe-6 tabular-nums text-ink-2">{p.area ? `${fmtNum(p.area, lang)} ${t('sqm')}` : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
