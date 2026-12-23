import { motion } from 'framer-motion'
import { Bookmark, BookOpen, ChevronDown, ChevronRight, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageTransition } from '../components/PageTransition'
import { useArticles } from '../context/ArticlesContext'
import { useLanguage } from '../context/LanguageContext'
import { useMarginalia } from '../context/MarginaliaContext'
import { useRouter } from '../context/RouterContext'
import { categoriesMeta, getCategoryMeta, siteContent } from '../data/siteContent'
import { EDITORIAL_EASE, fadeUpItem, staggerContainer } from '../lib/motion'
import type { Article, CategoryId } from '../types/blog'

export function BlogPage() {
  const { lang, t } = useLanguage()
  const { blogCategory, setBlogCategory, navigate } = useRouter()
  const { publishedArticles: articles } = useArticles()
  const { isBookmarked } = useMarginalia()
  const [searchQuery, setSearchQuery] = useState('')
  const [collapsedSeries, setCollapsedSeries] = useState<Record<string, boolean>>({})

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryId, number> = {
      all: articles.length,
      philosophy: 0,
      psychology: 0,
      essays: 0,
      fiction: 0,
    }
    for (const article of articles) {
      counts[article.category] += 1
    }
    return counts
  }, [articles])

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return articles.filter((article) => {
      const matchesCat = blogCategory === 'all' || article.category === blogCategory
      if (!matchesCat) return false
      if (!q) return true

      const catMeta = getCategoryMeta(article.category)
      const haystack = [
        article.index,
        article.seriesTitle ?? '',
        article.episodeNumber ? `tập ${article.episodeNumber}` : '',
        article.title.vi,
        article.title.en,
        article.subtitle.vi,
        article.subtitle.en,
        article.reflection.vi,
        article.reflection.en,
        article.excerpt.vi,
        article.excerpt.en,
        catMeta.label.vi,
        catMeta.label.en,
        ...article.tags.vi,
        ...article.tags.en,
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(q)
    })
  }, [articles, blogCategory, searchQuery])

  const fictionGrouped = useMemo(() => {
    if (blogCategory !== 'fiction') return null
    const seriesMap = new Map<string, Article[]>()
    const standalone: Article[] = []

    for (const art of filteredArticles) {
      const series = art.seriesTitle?.trim()
      if (series) {
        const list = seriesMap.get(series) ?? []
        list.push(art)
        seriesMap.set(series, list)
      } else {
        standalone.push(art)
      }
    }

    if (seriesMap.size === 0) return null

    const seriesList = Array.from(seriesMap.entries()).map(([name, eps]) => ({
      name,
      episodes: [...eps].sort(
        (a, b) => (a.episodeNumber ?? 999) - (b.episodeNumber ?? 999)
      ),
    }))

    return { seriesList, standalone }
  }, [blogCategory, filteredArticles])

  const toggleSeries = (name: string) => {
    setCollapsedSeries((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const activeCategoryMeta = getCategoryMeta(blogCategory)

  const handleReset = () => {
    setBlogCategory('all')
    setSearchQuery('')
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl px-5 pt-14 sm:px-8 sm:pt-20">
        {/* Blog Page Header */}
        <header className="border-b border-hairline pb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            {t(siteContent.blog.kicker)}
          </p>
          <h1 className="mt-3 font-serif text-[34px] font-normal leading-[1.22] tracking-[-0.025em] text-ink-primary sm:text-[42px]">
            {t(siteContent.blog.title)}
          </h1>
          <p className="mt-3 max-w-[58ch] text-[16px] leading-[1.75] text-ink-body">
            {t(siteContent.blog.subtitle)}
          </p>
        </header>

        {/* Mobile Category Filter Bar (separate layoutId from desktop rail) */}
        <div className="mt-6 flex gap-1.5 overflow-x-auto border-b border-hairline pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden">
          {categoriesMeta.map((cat) => {
            const isActive = blogCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setBlogCategory(cat.id)}
                className={`relative shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-[13.5px] transition-colors ${
                  isActive
                    ? 'font-medium text-ink-primary'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="blog-category-indicator-mobile"
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    className="absolute inset-x-2 -bottom-[13px] h-[2px] bg-ink-primary"
                  />
                ) : null}
                <span>{cat.label[lang]}</span>
                <span className="ml-1.5 font-mono text-[10.5px] text-ink-muted">
                  {categoryCounts[cat.id]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Asymmetric 2-Column Layout: 220px Sticky Left Rail + Main Feed */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
          {/* Left Sticky Rail (220px) */}
          <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <div className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
              {t(siteContent.blog.categoriesHeading)}
            </div>

            <nav aria-label="Blog categories" className="space-y-1 border-l border-hairline">
              {categoriesMeta.map((cat) => {
                const isActive = blogCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    id={`category-filter-${cat.id}`}
                    type="button"
                    onClick={() => setBlogCategory(cat.id)}
                    className={`relative flex w-full cursor-pointer items-center justify-between py-2 pl-4 pr-2 text-left text-[14px] transition-colors duration-300 ${
                      isActive
                        ? 'font-medium text-ink-primary'
                        : 'text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="blog-category-indicator-desktop"
                        transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                        className="absolute bottom-1 top-1 -left-[1.5px] w-[2px] bg-ink-primary"
                      />
                    ) : null}
                    <span>{cat.label[lang]}</span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {categoryCounts[cat.id].toString().padStart(2, '0')}
                    </span>
                  </button>
                )
              })}
            </nav>

            <div className="mt-8 rounded-md border border-hairline bg-surface p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                {t(siteContent.blog.readingCadenceLabel)}
              </div>
              <p className="mt-2 text-[13px] leading-[1.65] text-ink-body">
                {t(siteContent.blog.readingCadenceBody)}
              </p>
            </div>
          </aside>

          {/* Right Main Feed */}
          <div className="min-w-0">
            {/* Search & Active Filter Summary */}
            <div className="mb-6 space-y-3">
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
                  strokeWidth={1.5}
                />
                <input
                  id="blog-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(siteContent.blog.searchPlaceholder)}
                  aria-label={t(siteContent.blog.searchPlaceholder)}
                  className="w-full rounded-md border border-hairline bg-paper py-2.5 pl-10 pr-16 text-[14.5px] text-ink-primary placeholder:text-ink-muted transition-colors focus:border-ink-primary focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-muted hover:bg-surface hover:text-ink-primary"
                  >
                    <X className="h-3 w-3" />
                    <span>{t(siteContent.blog.clearSearch)}</span>
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                <span>
                  {t(siteContent.blog.showingCount(filteredArticles.length, articles.length))}
                </span>
                <span className="truncate">{activeCategoryMeta.description[lang]}</span>
              </div>
            </div>

            {/* Article List */}
            {articles.length === 0 ? (
              <div className="rounded-md border border-hairline bg-surface/55 px-6 py-16 text-center">
                <p className="font-serif text-[21px] text-ink-primary">
                  {t(siteContent.blog.emptyArchiveTitle)}
                </p>
                <p className="mx-auto mt-2.5 max-w-[50ch] text-[15px] leading-[1.75] text-ink-muted">
                  {t(siteContent.blog.emptyArchiveSubtitle)}
                </p>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="rounded-md border border-hairline bg-surface/60 px-6 py-14 text-center">
                <p className="font-serif text-[20px] text-ink-primary">
                  {t(siteContent.blog.emptyTitle)}
                </p>
                <p className="mt-2 text-[14.5px] text-ink-muted">
                  {t(siteContent.blog.emptySubtitle)}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 cursor-pointer rounded-md border border-ink-primary bg-paper px-4 py-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-primary transition-colors hover:bg-ink-primary hover:text-paper"
                >
                  {t(siteContent.blog.resetFilters)}
                </button>
              </div>
            ) : fictionGrouped ? (
              <div className="space-y-8">
                {/* Story Series Folders */}
                <div className="space-y-5">
                  {fictionGrouped.seriesList.map((series) => {
                    const isCollapsed = Boolean(collapsedSeries[series.name])
                    return (
                      <section
                        key={series.name}
                        className="overflow-hidden rounded-md border border-hairline bg-paper"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSeries(series.name)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 bg-surface/65 px-5 py-4 text-left transition-colors hover:bg-surface"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <BookOpen
                              className="h-4 w-4 shrink-0 text-ink-primary"
                              strokeWidth={1.6}
                            />
                            <div className="min-w-0">
                              <h2 className="truncate font-serif text-[19px] font-medium text-ink-primary">
                                {series.name}
                              </h2>
                              <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-muted">
                                {series.episodes.length} tập
                              </p>
                            </div>
                          </div>
                          {isCollapsed ? (
                            <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
                          )}
                        </button>

                        {!isCollapsed ? (
                          <div className="divide-y divide-hairline border-t border-hairline">
                            {series.episodes.map((ep, idx) => {
                              const epLabel = ep.episodeNumber
                                ? `Tập ${String(ep.episodeNumber).padStart(2, '0')}`
                                : `Tập ${String(idx + 1).padStart(2, '0')}`
                              return (
                                <article
                                  key={ep.slug}
                                  onClick={() => navigate(`/blog/${ep.slug}`)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault()
                                      navigate(`/blog/${ep.slug}`)
                                    }
                                  }}
                                  tabIndex={0}
                                  role="link"
                                  className="group cursor-pointer px-5 py-5 transition-colors hover:bg-surface/45"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                                    <div className="flex items-center gap-2.5">
                                      <span className="rounded border border-hairline bg-surface px-2 py-0.5 text-[10.5px] font-medium text-ink-primary">
                                        {epLabel}
                                      </span>
                                      <span>{ep.date}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      {isBookmarked(ep.slug) ? (
                                        <span className="inline-flex items-center gap-1 text-ink-primary">
                                          <Bookmark className="h-3 w-3 fill-ink-primary" />
                                          <span>Đã gấp góc</span>
                                        </span>
                                      ) : null}
                                      <span>
                                        {t(siteContent.article.minRead(ep.readMinutes))}
                                      </span>
                                    </div>
                                  </div>
                                  <h3 className="mt-2.5 font-serif text-[19px] font-medium leading-[1.35] text-ink-primary">
                                    <span className="group-ink-underline">
                                      {ep.title[lang]}
                                    </span>
                                  </h3>
                                  {ep.excerpt[lang] ? (
                                    <p className="mt-1.5 text-[14.5px] leading-[1.7] text-ink-body">
                                      {ep.excerpt[lang]}
                                    </p>
                                  ) : null}
                                </article>
                              )
                            })}
                          </div>
                        ) : null}
                      </section>
                    )
                  })}
                </div>

                {/* Standalone Short Stories */}
                {fictionGrouped.standalone.length > 0 ? (
                  <div>
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      Truyện ngắn lẻ
                    </p>
                    <div className="divide-y divide-hairline border-y border-hairline">
                      {fictionGrouped.standalone.map((article) => {
                        const cat = getCategoryMeta(article.category)
                        return (
                          <article
                            key={article.slug}
                            onClick={() => navigate(`/blog/${article.slug}`)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                navigate(`/blog/${article.slug}`)
                              }
                            }}
                            tabIndex={0}
                            role="link"
                            className="group cursor-pointer py-7 transition-colors duration-300 hover:bg-surface/65 sm:px-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                              <div className="flex items-center gap-3">
                                <span className="text-ink-primary">{article.index}</span>
                                <span aria-hidden="true">·</span>
                                <span>{cat.mono[lang]}</span>
                                <span aria-hidden="true">·</span>
                                <span>{article.date}</span>
                              </div>
                              <span>
                                {t(siteContent.article.minRead(article.readMinutes))}
                              </span>
                            </div>
                            <h2 className="mt-3 font-serif text-[22px] font-medium leading-[1.35] text-ink-primary">
                              <span className="group-ink-underline">
                                {article.title[lang]}
                              </span>
                            </h2>
                            <p className="mt-2.5 text-[15.5px] leading-[1.75] text-ink-body">
                              {article.excerpt[lang]}
                            </p>
                          </article>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <motion.div
                key={`${blogCategory}-${searchQuery}`}
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="divide-y divide-hairline border-y border-hairline"
              >
                {filteredArticles.map((article) => {
                  const cat = getCategoryMeta(article.category)
                  return (
                    <motion.article
                      key={article.slug}
                      variants={fadeUpItem}
                      onClick={() => navigate(`/blog/${article.slug}`)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          navigate(`/blog/${article.slug}`)
                        }
                      }}
                      tabIndex={0}
                      role="link"
                      className="group cursor-pointer py-7 transition-colors duration-300 hover:bg-surface/65 sm:px-4"
                    >
                      <div className="transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-ink-primary">{article.index}</span>
                            <span aria-hidden="true">·</span>
                            <span>{cat.mono[lang]}</span>
                            {article.seriesTitle ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="rounded border border-hairline bg-surface px-1.5 py-0.5 text-[10px] text-ink-primary">
                                  {article.seriesTitle}
                                  {article.episodeNumber
                                    ? ` · Tập ${String(article.episodeNumber).padStart(2, '0')}`
                                    : ''}
                                </span>
                              </>
                            ) : null}
                            <span aria-hidden="true">·</span>
                            <span>{article.date}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {isBookmarked(article.slug) ? (
                              <span className="inline-flex items-center gap-1 text-ink-primary">
                                <Bookmark className="h-3 w-3 fill-ink-primary" />
                                <span>Đã gấp góc</span>
                              </span>
                            ) : null}
                            <span>{t(siteContent.article.minRead(article.readMinutes))}</span>
                          </div>
                        </div>

                        <h2 className="mt-3 font-serif text-[22px] font-medium leading-[1.35] tracking-[-0.015em] text-ink-primary sm:text-[24px]">
                          <span className="group-ink-underline">
                            {article.title[lang]}
                          </span>
                        </h2>

                        <p className="mt-2.5 text-[15.5px] leading-[1.75] text-ink-body">
                          {article.excerpt[lang]}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-2">
                            {article.tags[lang].map((tag) => (
                              <span
                                key={tag}
                                className="rounded border border-hairline bg-paper px-2 py-0.5 font-mono text-[10.5px] text-ink-muted"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-primary opacity-75 transition-all group-hover:opacity-100">
                            <span>{t(siteContent.home.featuredReadCta)}</span>
                            <span
                              aria-hidden="true"
                              className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                            >
                              →
                            </span>
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  )
                })}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
