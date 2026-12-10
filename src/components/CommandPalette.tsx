import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, FileText, Globe, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useArticles } from '../context/ArticlesContext'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { getCategoryMeta, siteContent } from '../data/siteContent'
import { EDITORIAL_EASE } from '../lib/motion'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onOpen: () => void
}

interface PaletteItem {
  id: string
  group: 'articles' | 'pages' | 'actions'
  title: string
  subtitle?: string
  meta?: string
  onSelect: () => void
}

export function CommandPalette({ isOpen, onClose, onOpen }: CommandPaletteProps) {
  const { lang, toggleLang, t } = useLanguage()
  const { navigate } = useRouter()
  const { publishedArticles, allArticles } = useArticles()
  const { isAuthor, openLoginModal } = useAuth()
  const articles = isAuthor ? allArticles : publishedArticles
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isOpen) {
          onClose()
        } else {
          onOpen()
        }
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, onOpen])

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus()
      }, 40)
      return () => window.clearTimeout(timer)
    }
  }, [isOpen])

  const items = useMemo<PaletteItem[]>(() => {
    const normalized = query.trim().toLowerCase()

    const matchedArticles: PaletteItem[] = articles
      .filter((article) => {
        if (!normalized) return true
        const cat = getCategoryMeta(article.category)
        const searchable = [
          article.index,
          article.title.vi,
          article.title.en,
          article.reflection.vi,
          article.reflection.en,
          article.excerpt.vi,
          article.excerpt.en,
          cat.label.vi,
          cat.label.en,
          ...article.tags.vi,
          ...article.tags.en,
        ]
          .join(' ')
          .toLowerCase()
        return searchable.includes(normalized)
      })
      .map((article) => {
        const cat = getCategoryMeta(article.category)
        return {
          id: `article-${article.slug}`,
          group: 'articles',
          title: article.title[lang],
          subtitle: article.reflection[lang],
          meta: `${article.index} · ${cat.mono[lang]}`,
          onSelect: () => {
            navigate(`/blog/${article.slug}`)
            onClose()
          },
        }
      })

    const allPages: PaletteItem[] = [
      {
        id: 'page-home',
        group: 'pages',
        title: t(siteContent.nav.home),
        subtitle: 'Write to Awake',
        meta: '/',
        onSelect: () => {
          navigate('/')
          onClose()
        },
      },
      {
        id: 'page-about',
        group: 'pages',
        title: t(siteContent.nav.about),
        subtitle: t(siteContent.about.kicker),
        meta: '/about',
        onSelect: () => {
          navigate('/about')
          onClose()
        },
      },
      {
        id: 'page-blog',
        group: 'pages',
        title: t(siteContent.nav.blog),
        subtitle: t(siteContent.blog.kicker),
        meta: '/blog',
        onSelect: () => {
          navigate('/blog')
          onClose()
        },
      },
      {
        id: 'page-contact',
        group: 'pages',
        title: t(siteContent.nav.contact),
        subtitle: t(siteContent.contact.kicker),
        meta: '/contact',
        onSelect: () => {
          navigate('/contact')
          onClose()
        },
      },
    ]

    const pages = allPages.filter((item) => {
      if (!normalized) return true
      return (
        item.title.toLowerCase().includes(normalized) ||
        (item.subtitle?.toLowerCase().includes(normalized) ?? false) ||
        (item.meta?.toLowerCase().includes(normalized) ?? false)
      )
    })

    const allActions: PaletteItem[] = [
      {
        id: 'action-lang',
        group: 'actions',
        title: t(siteContent.commandPalette.toggleLangAction),
        meta: lang === 'vi' ? 'VI → EN' : 'EN → VI',
        onSelect: () => {
          toggleLang()
          onClose()
        },
      },
    ]

    const actions = allActions.filter((item) => {
      if (!normalized) return true
      return (
        item.title.toLowerCase().includes(normalized) ||
        'language english vietnamese'.includes(normalized)
      )
    })

    const authorMatch =
      isAuthor ||
      ['author', 'studio', 'write', 'admin', 'login', 'tac gia', 'tác giả', 'viết bài', 'viet bai'].some(
        (kw) => normalized.length >= 3 && kw.includes(normalized)
      )

    if (authorMatch) {
      actions.push({
        id: 'action-author-studio',
        group: 'actions',
        title: isAuthor
          ? lang === 'vi'
            ? 'Mở Phòng viết bài (Author Studio)'
            : 'Open Author Writing Studio'
          : lang === 'vi'
            ? 'Đăng nhập Tác giả để viết bài'
            : 'Author Sign In to Write',
        meta: isAuthor ? '/studio' : 'LOCK',
        onSelect: () => {
          onClose()
          if (isAuthor) {
            navigate('/studio')
          } else {
            openLoginModal()
          }
        },
      })
    }

    return [...matchedArticles, ...pages, ...actions]
  }, [query, lang, navigate, onClose, toggleLang, t, articles, isAuthor, openLoginModal])

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const selected = items[activeIndex]
      if (selected) selected.onSelect()
    }
  }

  const articleItems = items.filter((i) => i.group === 'articles')
  const pageItems = items.filter((i) => i.group === 'pages')
  const actionItems = items.filter((i) => i.group === 'actions')

  const getGlobalIndex = (id: string) => items.findIndex((i) => i.id === id)

  return (
    <AnimatePresence
      onExitComplete={() => {
        setQuery('')
        setActiveIndex(0)
      }}
    >
      {isOpen ? (
        <motion.div
          key="cmdk-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink-primary/25 px-4 pt-[12vh] backdrop-blur-[2px]"
        >
          <motion.div
            key="cmdk-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t(siteContent.header.searchLabel)}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-lg border border-hairline bg-paper"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.6} />
              <input
                ref={inputRef}
                id="cmdk-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleInputKeyDown}
                placeholder={t(siteContent.commandPalette.placeholder)}
                className="w-full bg-transparent text-[15px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setActiveIndex(0)
                  }}
                  aria-label={t(siteContent.blog.clearSearch)}
                  className="cursor-pointer rounded p-1 text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted hover:text-ink-primary"
              >
                ESC
              </button>
            </div>

            {/* Results List */}
            <div className="editorial-scroll max-h-[58vh] overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="px-4 py-12 text-center text-[14.5px] text-ink-muted">
                  {t(siteContent.commandPalette.noResults)}
                </div>
              ) : (
                <div className="space-y-3">
                  {articleItems.length > 0 ? (
                    <div>
                      <div className="px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                        {t(siteContent.commandPalette.articlesGroup)}
                      </div>
                      <div className="space-y-0.5">
                        {articleItems.map((item) => {
                          const idx = getGlobalIndex(item.id)
                          const isSelected = idx === activeIndex
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={item.onSelect}
                              className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                                isSelected
                                  ? 'bg-surface text-ink-primary'
                                  : 'text-ink-body hover:bg-surface/60'
                              }`}
                            >
                              <div className="flex min-w-0 items-start gap-3">
                                <FileText
                                  className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted"
                                  strokeWidth={1.5}
                                />
                                <div className="min-w-0">
                                  <div className="truncate font-serif text-[15px] font-medium text-ink-primary">
                                    {item.title}
                                  </div>
                                  {item.subtitle ? (
                                    <div className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                                      {item.subtitle}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                              <span className="mt-0.5 shrink-0 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-muted">
                                {item.meta}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}

                  {pageItems.length > 0 ? (
                    <div>
                      <div className="px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                        {t(siteContent.commandPalette.pagesGroup)}
                      </div>
                      <div className="space-y-0.5">
                        {pageItems.map((item) => {
                          const idx = getGlobalIndex(item.id)
                          const isSelected = idx === activeIndex
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={item.onSelect}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                                isSelected
                                  ? 'bg-surface text-ink-primary'
                                  : 'text-ink-body hover:bg-surface/60'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <ArrowRight
                                  className="h-3.5 w-3.5 text-ink-muted"
                                  strokeWidth={1.5}
                                />
                                <span className="text-[14px] font-medium text-ink-primary">
                                  {item.title}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] text-ink-muted">
                                {item.meta}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}

                  {actionItems.length > 0 ? (
                    <div>
                      <div className="px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                        {t(siteContent.commandPalette.actionsGroup)}
                      </div>
                      <div className="space-y-0.5">
                        {actionItems.map((item) => {
                          const idx = getGlobalIndex(item.id)
                          const isSelected = idx === activeIndex
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={item.onSelect}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                                isSelected
                                  ? 'bg-surface text-ink-primary'
                                  : 'text-ink-body hover:bg-surface/60'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Globe
                                  className="h-3.5 w-3.5 text-ink-muted"
                                  strokeWidth={1.5}
                                />
                                <span className="text-[14px] text-ink-primary">
                                  {item.title}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] text-ink-muted">
                                {item.meta}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Footer Key Hints */}
            <div className="flex items-center justify-between border-t border-hairline bg-surface/70 px-4 py-2 font-mono text-[10.5px] text-ink-muted">
              <div className="flex items-center gap-4">
                <span>↑↓ {t(siteContent.commandPalette.hintNavigate)}</span>
                <span>↵ {t(siteContent.commandPalette.hintOpen)}</span>
              </div>
              <span>ESC {t(siteContent.commandPalette.hintClose)}</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
