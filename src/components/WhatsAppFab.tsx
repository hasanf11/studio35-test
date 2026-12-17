import { useLang } from '../i18n'
import { waLink } from '../site'

export default function WhatsAppFab() {
  const { t, lang } = useLang()
  return (
    <a
      href={waLink(lang === 'ar' ? 'مرحبًا استوديو 35، أود الاستفسار عن مشروع.' : 'Hello Studio 35, I would like to ask about a project.')}
      target="_blank"
      rel="noreferrer"
      aria-label={t('whatsapp')}
      className="group fixed bottom-5 end-5 z-50 flex h-14 items-center gap-0 overflow-hidden rounded-full bg-[#1f3a3d] ps-4 pe-4 text-[#f6f1e8] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition-[gap,padding] duration-500 hover:gap-3 hover:pe-5 md:bottom-8 md:end-8"
    >
      <svg viewBox="0 0 32 32" width="24" height="24" fill="currentColor" aria-hidden>
        <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.6 6.6 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3Zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4a10.4 10.4 0 0 1-1.7-5.8C5.2 10 10 5.3 16 5.3s10.8 4.7 10.8 10.5S22 26.4 16 26.4Zm6-7.8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5v-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z" />
      </svg>
      <span className="max-w-0 whitespace-nowrap text-sm font-semibold opacity-0 transition-[max-width,opacity] duration-500 group-hover:max-w-[12rem] group-hover:opacity-100">
        {t('whatsapp')}
      </span>
    </a>
  )
}
