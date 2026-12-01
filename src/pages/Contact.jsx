import { motion } from 'framer-motion'
import { useLang } from '../i18n/index.jsx'
import { BRAND } from '../lib/config'
import { usePageMeta } from '../lib/seo'

export default function Contact() {
  const { t } = useLang()
  usePageMeta({ title: t('contact.title'), description: t('seo.contact') })

  const items = [
    { key: 'telegram_bot', value: BRAND.telegramBotHandle, href: BRAND.telegramBot, icon: '✈', primary: true },
    { key: 'phone', value: BRAND.phoneDisplay, href: `tel:${BRAND.phone}`, icon: '☎' },
    { key: 'telegram_channel', value: BRAND.telegramChannelHandle, href: BRAND.telegramChannel, icon: '✉' },
    { key: 'instagram', value: BRAND.instagramHandle, href: BRAND.instagram, icon: '◎' },
    { key: 'youtube', value: BRAND.youtubeHandle, href: BRAND.youtube, icon: '▶' },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-[calc(7rem+env(safe-area-inset-top))] text-center sm:px-6 sm:pt-40 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <h1 className="mb-3 font-display text-4xl sm:text-6xl">{t('contact.title')}</h1>
        <p className="mb-16 text-mute">{t('contact.subtitle')}</p>
      </motion.div>

      <div className="flex flex-col gap-4">
        {items.map((c, i) => (
          <motion.a
            key={c.key}
            href={c.href}
            target={c.key === 'phone' ? undefined : '_blank'}
            rel="noreferrer"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            whileHover={{ x: 6 }}
            className={`ww-contact-card group flex min-h-[88px] items-center justify-between rounded-[1.25rem] px-5 py-5 text-left sm:px-7 ${
              c.primary ? 'border-gold bg-gold/5' : 'border-ink/10 hover:border-gold'
            }`}
          >
            <span className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-lg text-gold-light">{c.icon}</span>
              <span className="text-left">
                <span className="block text-xs uppercase tracking-widest2 text-mute">{t(`contact.${c.key}`)}</span>
                <span className="block font-display text-lg sm:text-xl">{c.value}</span>
              </span>
            </span>
            <span className="ww-contact-arrow text-gold-dark">→</span>
          </motion.a>
        ))}
      </div>

      <p className="mt-16 text-sm text-mute">{t('contact.form_note')}</p>
    </div>
  )
}
