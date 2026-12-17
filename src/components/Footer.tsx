import { Link } from 'react-router-dom'
import { useLang } from '../i18n'
import { NAV } from './Header'
import LogoMark from './LogoMark'
import { SITE, waLink } from '../site'
import { getLenis, scrollToTop } from '../lib/smooth'
import { Arrow } from './ui'

export default function Footer() {
  const { t, L, lang } = useLang()
  const year = new Date().getFullYear()
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg-2">
      <div className="container-x pt-24 md:pt-36">
        <div className="grid gap-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <div className="eyebrow mb-6">{t('startProject')}</div>
            <Link to="/contact" className="group block">
              <span className="display block text-[clamp(3.2rem,9.5vw,9.5rem)] text-ink transition-colors duration-500 group-hover:text-teal">
                {lang === 'ar' ? 'لنصمّم مساحتك' : <>Let&rsquo;s design<br />your space</>}
              </span>
              <span className="mt-6 inline-flex items-center gap-3 text-sm font-semibold text-ink-2 transition-colors group-hover:text-ink">
                {t('contact')} <Arrow />
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-10 self-end text-[0.92rem]">
            <div>
              <div className="eyebrow mb-5">Studio 35</div>
              <ul className="space-y-2.5">
                {NAV.map((n) => (
                  <li key={n.to}><Link to={n.to} className="ulink text-ink-2 hover:text-ink">{t(n.key)}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <div className="eyebrow mb-5">{t('basedIn')}</div>
              <ul className="space-y-2.5 text-ink-2">
                {SITE.offices.map((o) => (
                  <li key={o.city.en}>{L(o.city)}<span className="block text-xs text-ink-3">{L(o.country)}</span></li>
                ))}
              </ul>
              <ul className="mt-6 space-y-2.5">
                <li><a className="ulink text-ink-2 hover:text-ink" href={waLink('Hello Studio 35')} target="_blank" rel="noreferrer">WhatsApp</a></li>
                {SITE.instagram && <li><a className="ulink text-ink-2 hover:text-ink" href={SITE.instagram} target="_blank" rel="noreferrer">Instagram</a></li>}
                {SITE.email && <li><a className="ulink text-ink-2 hover:text-ink" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-24 flex flex-col gap-6 border-t border-line py-8 text-xs text-ink-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <LogoMark size={30} />
            <span>© {year} Studio 35 · Dayana Hamad. {t('rights')}</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/" className="ulink hover:text-ink">{t('home')}</Link>
            <button type="button" className="ulink hover:text-ink" onClick={() => (getLenis() ? getLenis()!.scrollTo(0, { duration: 1.6 }) : scrollToTop(false))}>
              {t('backTop')} ↑
            </button>
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <div className="display -mb-[0.18em] whitespace-nowrap text-center text-[23vw] leading-none text-ink/[0.04]" dir="ltr">STUDIO 35</div>
      </div>
    </footer>
  )
}
