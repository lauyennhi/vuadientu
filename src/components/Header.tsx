import { AnimatePresence, motion } from 'framer-motion'
import { LogOut, Menu, PenLine, Search, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { siteContent } from '../data/siteContent'
import { EDITORIAL_EASE } from '../lib/motion'
import type { Language } from '../types/blog'

interface HeaderProps {
  onOpenSearch: () => void
}

export function Header({ onOpenSearch }: HeaderProps) {
  const { lang, setLang, t } = useLanguage()
  const { route, navigate } = useRouter()
  const { isAuthor, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { id: 'home', path: '/', label: t(siteContent.nav.home), active: route.page === 'home' },
    { id: 'about', path: '/about', label: t(siteContent.nav.about), active: route.page === 'about' },
    {
      id: 'blog',
      path: '/blog',
      label: t(siteContent.nav.blog),
      active: route.page === 'blog' || route.page === 'article',
    },
    {
      id: 'contact',
      path: '/contact',
      label: t(siteContent.nav.contact),
      active: route.page === 'contact',
    },
  ]

  const handleNavClick = (path: string) => {
    setMobileOpen(false)
    navigate(path)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
        {/* Left: Editorial Wordmark */}
        <a
          id="brand-wordmark"
          href="/"
          onClick={(e) => {
            e.preventDefault()
            handleNavClick('/')
          }}
          className="group inline-flex items-center gap-1.5 text-ink-primary no-underline"
        >
          <span className="font-serif text-[19px] font-medium tracking-[-0.02em]">
            Write to Awake
          </span>
          <span
            aria-hidden="true"
            className="animate-ink-blink inline-block h-[17px] w-[1.5px] translate-y-[0.5px] bg-ink-primary"
          />
        </a>

        {/* Center: Desktop Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <a
              key={item.id}
              id={`nav-${item.id}`}
              href={item.path}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick(item.path)
              }}
              aria-current={item.active ? 'page' : undefined}
              className={`relative py-1 text-[13.5px] tracking-[-0.005em] transition-colors duration-300 ${
                item.active
                  ? 'font-medium text-ink-primary'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              {item.label}
              {item.active ? (
                <motion.span
                  layoutId="header-nav-underline"
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-ink-primary"
                />
              ) : null}
            </a>
          ))}
        </nav>

        {/* Right: Author Write Button (only when signed in) + VI / EN Pill + Cmd+K Trigger + Mobile Menu */}
        <div className="flex items-center gap-2">
          {isAuthor ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                id="header-write-btn"
                type="button"
                onClick={() => handleNavClick('/studio')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  route.page === 'studio'
                    ? 'border-ink-primary bg-ink-primary text-paper'
                    : 'border-ink-primary/60 bg-paper text-ink-primary hover:bg-surface'
                }`}
              >
                <PenLine className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>{lang === 'vi' ? 'Viết bài' : 'Write'}</span>
              </button>
              <button
                id="header-logout-btn"
                type="button"
                onClick={() => {
                  logout()
                  if (route.page === 'studio') navigate('/')
                }}
                title={lang === 'vi' ? 'Đăng xuất tác giả' : 'Sign out'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-hairline bg-paper text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          ) : null}

          {/* VI / EN Segmented Pill Toggle */}
          <div
            role="group"
            aria-label="Language switcher"
            className="relative inline-flex items-center rounded-full border border-hairline bg-surface p-[3px] font-mono text-[11px]"
          >
            {(['vi', 'en'] as Language[]).map((code) => {
              const isSelected = lang === code
              return (
                <button
                  key={code}
                  id={`lang-toggle-${code}`}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={isSelected}
                  className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1 font-medium uppercase tracking-[0.06em] transition-colors duration-300 ${
                    isSelected
                      ? 'text-paper'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="lang-pill-active"
                      transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 -z-10 rounded-full bg-ink-primary"
                    />
                  ) : null}
                  {code.toUpperCase()}
                </button>
              )
            })}
          </div>

          {/* Quick Search Trigger */}
          <button
            id="cmdk-trigger"
            type="button"
            onClick={onOpenSearch}
            aria-label={t(siteContent.header.searchLabel)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-hairline bg-paper px-2.5 py-1.5 text-ink-muted transition-colors duration-300 hover:border-ink-primary/40 hover:bg-surface hover:text-ink-primary"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span className="hidden font-mono text-[11px] tracking-[0.04em] sm:inline">
              ⌘K
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen
                ? t(siteContent.header.menuClose)
                : t(siteContent.header.menuOpen)
            }
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-hairline bg-paper text-ink-primary transition-colors hover:bg-surface md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-hairline bg-paper md:hidden"
          >
            <div className="mx-auto flex max-w-5xl flex-col divide-y divide-hairline px-5 py-2">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  id={`mobile-nav-${item.id}`}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault()
                    handleNavClick(item.path)
                  }}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex items-center justify-between py-3.5 text-[15px] transition-colors ${
                    item.active
                      ? 'font-medium text-ink-primary'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.active ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-ink-primary" />
                  ) : null}
                </a>
              ))}

              {isAuthor ? (
                <button
                  type="button"
                  onClick={() => handleNavClick('/studio')}
                  className="flex items-center justify-between py-3.5 text-left text-[15px] font-medium text-ink-primary"
                >
                  <span className="inline-flex items-center gap-2">
                    <PenLine className="h-4 w-4" strokeWidth={1.6} />
                    {lang === 'vi' ? 'Phòng viết bài' : 'Writing Studio'}
                  </span>
                </button>
              ) : null}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
