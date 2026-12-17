import Img from '../components/Img'
import { Button } from '../components/ui'
import { useLang } from '../i18n'
import { usePageMeta } from '../lib/meta'

export default function NotFound() {
  const { lang, t } = useLang()
  usePageMeta('404 · Studio 35')
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden text-[#f6f1e8]">
      <Img k="exterior-night/n11" alt="" sizes="100vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
      <div className="container-x relative pb-20">
        <div className="display text-[clamp(6rem,22vw,20rem)] leading-none" dir="ltr">404</div>
        <p className="mt-4 max-w-md text-lg text-white/80">{lang === 'ar' ? 'هذه الصفحة غير موجودة. ربما نُقلت، أو لم تُبنَ بعد.' : 'This page does not exist. It may have moved, or it has not been built yet.'}</p>
        <div className="mt-10"><Button to="/" variant="light">{t('home')}</Button></div>
      </div>
    </section>
  )
}
