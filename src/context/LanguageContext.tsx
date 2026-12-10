import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Language, Localized } from '../types/blog'

interface LanguageContextValue {
  lang: Language
  setLang: (lang: Language) => void
  toggleLang: () => void
  t: <T>(localized: Localized<T>) => T
}

const STORAGE_KEY = 'wta-lang'

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'vi'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'vi') return saved
  } catch {
    // Ignore storage access errors
  }
  return 'vi'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Ignore storage access errors
    }
  }, [lang])

  const value = useMemo<LanguageContextValue>(() => {
    const setLang = (next: Language) => {
      setLangState(next)
    }

    const toggleLang = () => {
      setLangState((prev) => (prev === 'vi' ? 'en' : 'vi'))
    }

    const t = <T,>(localized: Localized<T>): T => localized[lang]

    return { lang, setLang, toggleLang, t }
  }, [lang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}
