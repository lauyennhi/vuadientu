import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import type { Language, Localized } from '../types/blog'

interface LanguageContextValue {
  lang: Language
  setLang: (lang: Language) => void
  toggleLang: () => void
  t: <T>(localized: Localized<T>) => T
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang: Language = 'vi'

  useEffect(() => {
    document.documentElement.lang = 'vi'
  }, [])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang: () => {},
      toggleLang: () => {},
      t: <T,>(localized: Localized<T>): T => localized.vi,
    }),
    []
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}
