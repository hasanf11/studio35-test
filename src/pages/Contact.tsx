import { useState, type FormEvent } from 'react'
import clsx from 'clsx'
import PageTitle from '../components/PageTitle'
import Img from '../components/Img'
import { Reveal } from '../components/ui'
import { CATS } from '../data/projects'
import { useLang } from '../i18n'
import { SITE, waLink } from '../site'
import { usePageMeta } from '../lib/meta'

const BUDGETS = ['< $50k', '$50k – $150k', '$150k – $500k', '> $500k']

export default function Contact() {
  const { L, lang, t } = useLang()
  usePageMeta(`${t('contact')} · Studio 35`)
  const [types, setTypes] = useState<string[]>([])
  const [budget, setBudget] = useState('')
  const [sent, setSent] = useState(false)
  const ar = lang === 'ar'

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const lines = [
      ar ? 'مرحبًا استوديو 35،' : 'Hello Studio 35,',
      '',
      `${ar ? 'الاسم' : 'Name'}: ${f.get('name')}`,
      f.get('phone') ? `${ar ? 'الهاتف' : 'Phone'}: ${f.get('phone')}` : '',
      f.get('location') ? `${ar ? 'موقع المشروع' : 'Project location'}: ${f.get('location')}` : '',
      types.length ? `${ar ? 'النوع' : 'Type'}: ${types.join(', ')}` : '',
      budget ? `${ar ? 'الميزانية' : 'Budget'}: ${budget}` : '',
      '',
      String(f.get('message') ?? ''),
    ].filter((l, i, a) => l !== '' || a[i - 1] !== '')
    window.open(waLink(lines.join('\n')), '_blank', 'noopener')
    setSent(true)
  }

  const field = 'peer w-full border-0 border-b border-line bg-transparent pb-3 pt-6 text-[1.05rem] text-ink outline-none transition-colors placeholder:text-transparent focus:border-ink'
  const label = 'pointer-events-none absolute start-0 top-6 text-ink-3 transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs'

  return (
    <>
      <PageTitle
        eyebrow={t('basedIn')}
        title={t('contact')}
        lead={ar ? 'أخبرنا عن أرضك أو بيتك أو مساحتك. نرد عادة خلال يوم عمل.' : 'Tell us about your plot, your home or your space. We usually reply within one working day.'}
      />
      <section className="container-x grid gap-20 pb-32 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <form onSubmit={submit} className="space-y-8">
            <div className="grid gap-8 md:grid-cols-2">
              <label className="relative block"><input name="name" required placeholder=" " className={field} autoComplete="name" /><span className={label}>{ar ? 'الاسم' : 'Your name'} *</span></label>
              <label className="relative block"><input name="phone" placeholder=" " className={field} autoComplete="tel" inputMode="tel" /><span className={label}>{ar ? 'الهاتف' : 'Phone'}</span></label>
            </div>
            <label className="relative block"><input name="location" placeholder=" " className={field} /><span className={label}>{ar ? 'موقع المشروع' : 'Project location'}</span></label>
            <fieldset>
              <legend className="eyebrow mb-4">{ar ? 'نوع المشروع' : 'Project type'}</legend>
              <div className="flex flex-wrap gap-2">
                {CATS.map((c) => {
                  const on = types.includes(L(c.name))
                  return (
                    <button type="button" key={c.id} aria-pressed={on} onClick={() => setTypes((x) => (on ? x.filter((y) => y !== L(c.name)) : [...x, L(c.name)]))}
                      className={clsx('h-11 rounded-full border px-5 text-[0.86rem] transition-colors', on ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:border-ink')}>
                      {L(c.name)}
                    </button>
                  )
                })}
              </div>
            </fieldset>
            <fieldset>
              <legend className="eyebrow mb-4">{ar ? 'الميزانية التقريبية' : 'Approximate budget'}</legend>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {BUDGETS.map((b) => (
                  <button type="button" key={b} aria-pressed={budget === b} onClick={() => setBudget(budget === b ? '' : b)}
                    className={clsx('h-11 rounded-full border px-5 text-[0.86rem] tabular-nums transition-colors', budget === b ? 'border-ink bg-ink text-bg' : 'border-line text-ink-2 hover:border-ink')}>
                    {b}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="relative block"><textarea name="message" rows={4} placeholder=" " className={clsx(field, 'resize-none')} /><span className={label}>{ar ? 'أخبرنا عن المشروع' : 'Tell us about the project'}</span></label>
            <div className="flex flex-wrap items-center gap-5">
              <button type="submit" className="group inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-[0.9rem] font-semibold text-bg transition-colors hover:bg-teal hover:text-white">
                {ar ? 'أرسل عبر واتساب' : 'Send on WhatsApp'}
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" className="rtl:-scale-x-100"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
              {SITE.email && <a href={`mailto:${SITE.email}`} className="ulink text-sm text-ink-2">{ar ? 'أو راسلنا بالبريد' : 'or write an email'}</a>}
            </div>
            <p className={clsx('text-sm text-teal transition-opacity', sent ? 'opacity-100' : 'opacity-0')} aria-live="polite">
              {ar ? 'فتحنا واتساب مع رسالتك. اضغط إرسال هناك.' : 'WhatsApp is open with your message. Press send there.'}
            </p>
          </form>
        </Reveal>
        <div className="space-y-12">
          {SITE.offices.map((o, i) => (
            <Reveal key={o.city.en} delay={i * 0.1}>
              <div className="aspect-[16/10] overflow-hidden"><Img k={i ? 'exterior-night/n4' : 'exterior-day/v9'} alt="" sizes="(min-width:1024px) 40vw, 100vw" /></div>
              <div className="mt-5 flex items-baseline justify-between border-b border-line pb-5">
                <div className="display text-[2.4rem] text-ink">{L(o.city)}</div>
                <div className="text-sm text-ink-3">{L(o.country)}</div>
              </div>
            </Reveal>
          ))}
          <Reveal className="space-y-3 text-[0.95rem]">
            <a className="ulink block w-max text-ink" href={waLink(ar ? 'مرحبًا استوديو 35' : 'Hello Studio 35')} target="_blank" rel="noreferrer">WhatsApp</a>
            {SITE.instagram && <a className="ulink block w-max text-ink" href={SITE.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {SITE.email && <a className="ulink block w-max text-ink" href={`mailto:${SITE.email}`}>{SITE.email}</a>}
          </Reveal>
        </div>
      </section>
    </>
  )
}
