import PageTitle from '../components/PageTitle'
import Img from '../components/Img'
import { Reveal, Sample } from '../components/ui'
import { PRESS } from '../data/content'
import { useLang } from '../i18n'
import { usePageMeta } from '../lib/meta'

const KIND = {
  award: { en: 'Award', ar: 'جائزة' },
  press: { en: 'Press', ar: 'صحافة' },
  talk: { en: 'Talk', ar: 'محاضرة' },
}

export default function Press() {
  const { L, lang, t } = useLang()
  usePageMeta(`${t('press')} · Studio 35`)
  return (
    <>
      <PageTitle
        eyebrow={lang === 'ar' ? 'التقدير' : 'Recognition'}
        title={lang === 'ar' ? 'الصحافة والجوائز' : 'Press & awards'}
        lead={lang === 'ar' ? 'الجوائز والمقالات والمحاضرات. المحتوى أدناه مثال لطريقة العرض إلى أن ترسل دايانا قائمتها.' : 'Awards, articles and talks. The entries below show the layout until Dayana sends her list.'}
        aside={<Sample />}
      />
      <section className="container-x pb-32">
        <ul className="border-t border-line">
          {PRESS.map((x, i) => (
            <Reveal as="li" key={i} className="group grid items-center gap-4 border-b border-line py-8 md:grid-cols-[8rem_1fr_14rem_8rem] md:py-10">
              <span className="tabular-nums text-ink-3">{x.year}</span>
              <span className="display text-[clamp(1.8rem,3vw,2.8rem)] text-ink transition-transform duration-700 ease-out-expo group-hover:translate-x-3 rtl:group-hover:-translate-x-3">{L(x.title)}</span>
              <span className="text-ink-2">{L(x.org)}</span>
              <span className="eyebrow md:text-end">{L(KIND[x.kind])}</span>
            </Reveal>
          ))}
        </ul>
      </section>
      <section className="relative h-[60svh] overflow-hidden">
        <Img k="exterior-night/n7" alt="" sizes="100vw" />
        <div className="absolute inset-0 bg-black/30" />
      </section>
    </>
  )
}
