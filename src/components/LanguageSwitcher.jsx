import { useState, useRef, useEffect } from 'react'
import { useLang } from '../i18n/index.jsx'

const LANGS = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
]

export default function LanguageSwitcher() {
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('touchstart', onClick, { passive: true })
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('touchstart', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div className="relative w-full lg:w-auto" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
        aria-controls="language-options"
        className="flex min-h-12 w-full items-center justify-between rounded-lg border border-ink/15 px-3.5 py-2 text-[13px] uppercase tracking-[0.12em] transition-colors hover:border-gold lg:w-auto lg:min-h-11 lg:rounded-full lg:px-4"
      >
        {lang}
        <span className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>⌄</span>
      </button>
      {open && (
        <div
          id="language-options"
          role="listbox"
          className="relative mt-2 w-full overflow-hidden rounded-xl border border-ink/10 bg-ivory shadow-lg animate-fadeUp lg:absolute lg:right-0 lg:min-w-[160px]"
          style={{ animationDuration: '0.25s' }}
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              role="option"
              aria-selected={lang === l.code}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
              className={`min-h-12 w-full px-4 py-3 text-left text-[15px] transition-colors hover:bg-gold/10 lg:min-h-11 lg:py-2.5 lg:text-sm ${
                lang === l.code ? 'text-gold-dark font-medium' : 'text-ink/80'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
