import { motion, useScroll, useSpring } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Link2, PenLine } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CalloutBox } from '../components/CalloutBox'
import {
  MarginaliaComposer,
  MarginaliaMarginRail,
} from '../components/MarginaliaLayer'
import { NotionToggle } from '../components/NotionToggle'
import { PageTransition } from '../components/PageTransition'
import { PullQuote } from '../components/PullQuote'
import { SlowReadNote } from '../components/SlowReadNote'
import { useArticles } from '../context/ArticlesContext'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { getCategoryMeta, siteContent } from '../data/siteContent'
import { EDITORIAL_EASE } from '../lib/motion'

interface ArticleDetailPageProps {
  slug: string
}

interface TocEntry {
  id: string
  numeral: string
  label: string
}

function toRoman(num: number): string {
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
  return romans[num - 1] ? `${romans[num - 1]}.` : `${num}.`
}

function injectHeadingIdsAndExtractToc(
  rawHtml: string,
  slug: string
): { htmlWithIds: string; toc: TocEntry[] } {
  if (typeof document === 'undefined' || !rawHtml) {
    return { htmlWithIds: rawHtml, toc: [] }
  }

  const container = document.createElement('div')
  container.innerHTML = rawHtml
  const headings = Array.from(container.querySelectorAll('h2, h3'))
  const toc: TocEntry[] = []

  headings.forEach((el, idx) => {
    const id = el.id || `toc-rich-${slug}-${idx + 1}`
    el.id = id
    const text = (el.textContent || '').trim()
    if (text) {
      toc.push({
        id,
        numeral: el.tagName === 'H2' ? toRoman(idx + 1) : '·',
        label: text,
      })
    }
  })

  return { htmlWithIds: container.innerHTML, toc }
}

export function ArticleDetailPage({ slug }: ArticleDetailPageProps) {
  const { lang, t } = useLanguage()
  const { navigate, navigateToCategory } = useRouter()
  const { allArticles, publishedArticles } = useArticles()
  const { isAuthor } = useAuth()
  const articleRef = useRef<HTMLElement>(null)
  const proseRef = useRef<HTMLDivElement>(null)
  const [externalQuoteToNote, setExternalQuoteToNote] = useState<string | null>(
    null
  )

  const visibleList = isAuthor ? allArticles : publishedArticles
  const currentIndex = visibleList.findIndex((a) => a.slug === slug)
  const article =
    currentIndex >= 0
      ? visibleList[currentIndex]
      : allArticles.find((a) => a.slug === slug) ?? visibleList[0] ?? null

  const prevArticle = currentIndex > 0 ? visibleList[currentIndex - 1] : null
  const nextArticle =
    currentIndex >= 0 && currentIndex < visibleList.length - 1
      ? visibleList[currentIndex + 1]
      : null

  const catMeta = getCategoryMeta(article?.category ?? 'essays')
  const hasRichHtml = Boolean(article?.richHtml?.[lang]?.trim())

  const { processedRichHtml, tocItems } = useMemo(() => {
    if (!article) return { processedRichHtml: '', tocItems: [] as TocEntry[] }
    if (hasRichHtml && article.richHtml) {
      const { htmlWithIds, toc } = injectHeadingIdsAndExtractToc(
        article.richHtml[lang],
        article.slug
      )
      return { processedRichHtml: htmlWithIds, tocItems: toc }
    }

    const blockToc: TocEntry[] = article.blocks
      .filter(
        (b): b is Extract<(typeof article.blocks)[number], { type: 'heading' }> =>
          b.type === 'heading'
      )
      .map((h) => ({
        id: h.id,
        numeral: h.numeral,
        label: h.text[lang],
      }))

    return { processedRichHtml: '', tocItems: blockToc }
  }, [hasRichHtml, article, lang])

  const [activeHeadingId, setActiveHeadingId] = useState<string>(
    tocItems[0]?.id ?? ''
  )
  const [progressPercent, setProgressPercent] = useState(0)
  const [copied, setCopied] = useState(false)

  // Top 2px black reading progress bar
  const { scrollYProgress } = useScroll({
    target: articleRef,
    offset: ['start start', 'end end'],
  })
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      const pct = Math.min(100, Math.max(0, Math.round(latest * 100)))
      setProgressPercent(pct)
    })
    return () => unsubscribe()
  }, [scrollYProgress])

  // Track active section heading in TOC via IntersectionObserver
  useEffect(() => {
    if (tocItems.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visible.length > 0) {
          setActiveHeadingId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-96px 0px -60% 0px',
        threshold: 0.1,
      }
    )

    for (const item of tocItems) {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    }

    return () => observer.disconnect()
  }, [tocItems, slug])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveHeadingId(id)
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    }
  }

  if (!article) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center sm:px-8">
          <p className="font-serif text-[22px] text-ink-primary">
            {t(siteContent.blog.emptyArchiveTitle)}
          </p>
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="ink-underline mt-6 cursor-pointer font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-primary"
          >
            ← {t(siteContent.article.backToBlog)}
          </button>
        </div>
      </PageTransition>
    )
  }

  const widthOption = article.contentWidth ?? 'standard'
  const headerMaxWidth =
    widthOption === 'narrow'
      ? 'max-w-[54ch]'
      : widthOption === 'wide'
        ? 'max-w-[78ch]'
        : 'max-w-[65ch]'

  const gridTrackClass =
    widthOption === 'narrow'
      ? 'xl:grid-cols-[200px_minmax(0,54ch)_200px]'
      : widthOption === 'wide'
        ? 'xl:grid-cols-[190px_minmax(0,78ch)_190px]'
        : 'xl:grid-cols-[210px_minmax(0,65ch)_210px]'

  const customLineHeight = article.lineHeight ?? '1.82'

  return (
    <PageTransition>
      {/* Top 2px Black Reading Progress Bar */}
      <motion.div
        id="reading-progress-bar"
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-ink-primary"
      />

      <article ref={articleRef} className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-14">
        {/* Top Bar: Back Link + Private Author Edit Button */}
        <div
          className={`mx-auto flex flex-wrap items-center justify-between gap-3 ${headerMaxWidth} xl:max-w-none`}
        >
          <button
            id="article-back-to-blog"
            type="button"
            onClick={() => navigate('/blog')}
            className="group inline-flex cursor-pointer items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-muted transition-colors hover:text-ink-primary"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1"
              strokeWidth={1.6}
            />
            <span>{t(siteContent.article.backToBlog)}</span>
          </button>

          {isAuthor ? (
            <button
              id="article-edit-in-studio"
              type="button"
              onClick={() => navigate(`/studio/${article.slug}`)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-primary transition-colors hover:border-ink-primary"
            >
              <PenLine className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{lang === 'vi' ? 'Chỉnh sửa bài này' : 'Edit in Studio'}</span>
            </button>
          ) : null}
        </div>

        {/* Article Header */}
        <header className={`mx-auto mt-10 border-b border-hairline pb-10 ${headerMaxWidth}`}>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
            <span className="text-ink-primary">{article.index}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigateToCategory(article.category)}
              className="ink-underline cursor-pointer text-ink-primary"
            >
              {catMeta.mono[lang]}
            </button>
            {article.seriesTitle ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="rounded border border-hairline bg-surface px-2 py-0.5 text-[10.5px] text-ink-primary">
                  {article.seriesTitle}
                  {article.episodeNumber
                    ? ` · Tập ${String(article.episodeNumber).padStart(2, '0')}`
                    : ''}
                </span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>{article.date}</span>
            <span aria-hidden="true">·</span>
            <span>{t(siteContent.article.minRead(article.readMinutes))}</span>
            {article.status === 'draft' ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="rounded border border-ink-primary px-1.5 py-0.5 text-[10px] text-ink-primary">
                  {lang === 'vi' ? 'BẢN NHÁP RIÊNG TƯ' : 'PRIVATE DRAFT'}
                </span>
              </>
            ) : null}
          </div>

          <h1 className="mt-5 font-serif text-[32px] font-medium leading-[1.24] tracking-[-0.02em] text-ink-primary sm:text-[40px]">
            {article.title[lang]}
          </h1>

          {article.subtitle[lang] ? (
            <p className="mt-4 font-serif text-[18px] italic leading-[1.6] text-ink-muted sm:text-[19px]">
              {article.subtitle[lang]}
            </p>
          ) : null}

          {article.coverImage ? (() => {
            const coverMode = article.coverMode ?? 'full'
            const coverPos = article.coverPosition ?? 50
            const coverClass =
              coverMode === 'full'
                ? 'h-auto w-full object-contain'
                : coverMode === 'compact'
                  ? 'h-[260px] w-full object-cover sm:h-[280px]'
                  : coverMode === 'tall'
                    ? 'h-[440px] w-full object-cover sm:h-[580px]'
                    : 'h-[340px] w-full object-cover sm:h-[420px]'
            return (
              <figure className="mt-8 overflow-hidden rounded-md border border-hairline bg-surface">
                <img
                  src={article.coverImage}
                  alt={article.title[lang]}
                  style={
                    coverMode === 'full'
                      ? undefined
                      : { objectPosition: `50% ${coverPos}%` }
                  }
                  className={coverClass}
                />
              </figure>
            )
          })() : null}
        </header>

        {/* Modest 10-second summary trigger & folded-corner slow-read note */}
        <div className={`mx-auto ${headerMaxWidth}`}>
          <SlowReadNote slug={article.slug} />
        </div>

        {/* Mobile / Tablet Collapsible TOC */}
        {tocItems.length > 0 ? (
          <div className={`mx-auto mt-6 ${headerMaxWidth} xl:hidden`}>
            <NotionToggle title={t(siteContent.article.tocTitle)}>
              <ul className="space-y-2">
                {tocItems.map((heading) => (
                  <li key={heading.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(heading.id)}
                      className={`cursor-pointer text-left text-[14px] transition-colors ${
                        activeHeadingId === heading.id
                          ? 'font-medium text-ink-primary'
                          : 'text-ink-muted hover:text-ink-primary'
                      }`}
                    >
                      <span className="mr-2 font-mono text-[11px] text-ink-muted">
                        {heading.numeral}
                      </span>
                      {heading.label}
                    </button>
                  </li>
                ))}
              </ul>
            </NotionToggle>
          </div>
        ) : null}

        {/* Main 3-track Editorial Layout: Sticky Left TOC + Centered Prose + Balance Column */}
        <div className={`mt-10 xl:grid ${gridTrackClass} xl:justify-center xl:gap-10`}>
          {/* Desktop Sticky Minimal Table of Contents */}
          <aside className="hidden xl:block xl:sticky xl:top-28 xl:self-start">
            {tocItems.length > 0 ? (
              <>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                  {t(siteContent.article.tocTitle)}
                </div>

                <nav
                  aria-label="Table of contents"
                  className="mt-4 space-y-2.5 border-l border-hairline"
                >
                  {tocItems.map((heading) => {
                    const isActive = activeHeadingId === heading.id
                    return (
                      <button
                        key={heading.id}
                        type="button"
                        onClick={() => scrollToSection(heading.id)}
                        className={`relative block w-full cursor-pointer py-1 pl-3.5 text-left text-[13px] leading-[1.5] transition-colors duration-300 ${
                          isActive
                            ? 'font-medium text-ink-primary'
                            : 'text-ink-muted hover:text-ink-primary'
                        }`}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="toc-active-indicator"
                            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                            className="absolute bottom-1 top-1 -left-[1.5px] w-[2px] bg-ink-primary"
                          />
                        ) : null}
                        <span className="mr-1.5 font-mono text-[10.5px] text-ink-muted">
                          {heading.numeral}
                        </span>
                        <span>{heading.label}</span>
                      </button>
                    )
                  })}
                </nav>
              </>
            ) : null}

            <div
              className={`${
                tocItems.length > 0 ? 'mt-8 border-t border-hairline pt-4' : ''
              } font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted`}
            >
              {t(siteContent.article.progressLabel)} ·{' '}
              <span className="text-ink-primary">{progressPercent}%</span>
            </div>
          </aside>

          {/* Centered Editorial Prose */}
          <div
            ref={proseRef}
            style={{ lineHeight: customLineHeight }}
            className={`mx-auto w-full text-[17px] text-ink-body ${headerMaxWidth}`}
          >
            {hasRichHtml ? (
              <div
                className="rich-editorial-content"
                dangerouslySetInnerHTML={{ __html: processedRichHtml }}
              />
            ) : (
              article.blocks.map((block, idx) => {
                if (block.type === 'heading') {
                  return (
                    <h2
                      key={block.id}
                      id={block.id}
                      className="mb-4 mt-14 scroll-mt-24 font-serif text-[23px] font-medium leading-[1.35] tracking-[-0.015em] text-ink-primary sm:text-[26px]"
                    >
                      <span className="mr-2.5 font-mono text-[13px] font-normal text-ink-muted">
                        {block.numeral}
                      </span>
                      {block.text[lang]}
                    </h2>
                  )
                }

                if (block.type === 'paragraph') {
                  return (
                    <p
                      key={idx}
                      className={`mb-6 ${
                        block.lead
                          ? 'text-[17.5px] leading-[1.85] text-ink-primary sm:text-[18px]'
                          : ''
                      }`}
                    >
                      {block.text[lang]}
                    </p>
                  )
                }

                if (block.type === 'pullquote') {
                  return (
                    <PullQuote
                      key={idx}
                      text={block.text[lang]}
                      attribution={block.attribution?.[lang]}
                    />
                  )
                }

                if (block.type === 'callout') {
                  return (
                    <CalloutBox
                      key={idx}
                      icon={block.icon}
                      label={block.label[lang]}
                    >
                      <p>{block.text[lang]}</p>
                    </CalloutBox>
                  )
                }

                if (block.type === 'list') {
                  return (
                    <ul
                      key={idx}
                      className="my-7 space-y-3.5 border-l border-hairline pl-5"
                    >
                      {block.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="leading-[1.78] text-ink-body">
                          <span className="mr-2.5 font-mono text-[11px] text-ink-muted">
                            0{itemIdx + 1}
                          </span>
                          {item[lang]}
                        </li>
                      ))}
                    </ul>
                  )
                }

                return <hr key={idx} className="my-10 border-hairline" />
              })
            )}

            {/* Article End Note & Metadata Footer */}
            <div className="mt-14 border-t border-hairline pt-8">
              <p className="font-serif text-[16px] italic text-ink-muted">
                {t(siteContent.article.endNote)}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {t(siteContent.article.tagsLabel)}:
                  </span>
                  {article.tags[lang].map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-hairline bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink-body"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-hairline bg-paper px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-primary transition-colors hover:border-ink-primary/50 hover:bg-surface"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{t(siteContent.article.copiedLink)}</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{t(siteContent.article.copyLink)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Series Episodes Navigation (for multi-part stories) */}
            {article.seriesTitle ? (() => {
              const siblings = allArticles
                .filter(
                  (a) =>
                    (a.status ?? 'published') === 'published' &&
                    a.seriesTitle?.trim() === article.seriesTitle?.trim()
                )
                .sort((a, b) => (a.episodeNumber ?? 999) - (b.episodeNumber ?? 999))
              if (siblings.length <= 1) return null
              return (
                <div className="mt-12 rounded-md border border-hairline bg-surface/60 p-5">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                    CÁC TẬP TRONG BỘ: {article.seriesTitle}
                  </p>
                  <div className="mt-3 divide-y divide-hairline border-y border-hairline bg-paper">
                    {siblings.map((ep, idx) => {
                      const isCurrent = ep.slug === article.slug
                      const epLabel = ep.episodeNumber
                        ? `Tập ${String(ep.episodeNumber).padStart(2, '0')}`
                        : `Tập ${String(idx + 1).padStart(2, '0')}`
                      return (
                        <button
                          key={ep.slug}
                          type="button"
                          onClick={() => !isCurrent && navigate(`/blog/${ep.slug}`)}
                          className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                            isCurrent
                              ? 'bg-surface font-medium text-ink-primary'
                              : 'cursor-pointer hover:bg-surface/60 text-ink-body'
                          }`}
                        >
                          <span className="truncate text-[14.5px]">
                            <span className="mr-2.5 font-mono text-[11px] uppercase text-ink-muted">
                              {epLabel}
                            </span>
                            {ep.title[lang]}
                          </span>
                          {isCurrent ? (
                            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                              Đang đọc
                            </span>
                          ) : (
                            <span className="shrink-0 font-mono text-[12px] text-ink-muted">
                              →
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })() : null}

            {/* Previous / Next Article Navigation */}
            <nav
              aria-label="Article pagination"
              className="mt-12 grid grid-cols-1 gap-4 border-t border-hairline pt-8 sm:grid-cols-2"
            >
              {prevArticle ? (
                <button
                  type="button"
                  onClick={() => navigate(`/blog/${prevArticle.slug}`)}
                  className="group flex cursor-pointer flex-col items-start rounded-md border border-hairline bg-paper p-5 text-left transition-colors duration-300 hover:border-ink-primary/45 hover:bg-surface/70"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                    <ArrowLeft
                      className="h-3 w-3 transition-transform duration-300 group-hover:-translate-x-1"
                      strokeWidth={1.6}
                    />
                    {t(siteContent.article.prevArticle)} · {prevArticle.index}
                  </span>
                  <span className="mt-2 font-serif text-[16.5px] font-medium leading-[1.4] text-ink-primary">
                    <span className="group-ink-underline">
                      {prevArticle.title[lang]}
                    </span>
                  </span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextArticle ? (
                <button
                  type="button"
                  onClick={() => navigate(`/blog/${nextArticle.slug}`)}
                  className="group flex cursor-pointer flex-col items-end rounded-md border border-hairline bg-paper p-5 text-right transition-colors duration-300 hover:border-ink-primary/45 hover:bg-surface/70"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                    {nextArticle.index} · {t(siteContent.article.nextArticle)}
                    <ArrowRight
                      className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.6}
                    />
                  </span>
                  <span className="mt-2 font-serif text-[16.5px] font-medium leading-[1.4] text-ink-primary">
                    <span className="group-ink-underline">
                      {nextArticle.title[lang]}
                    </span>
                  </span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}
            </nav>
            {/* Mobile / Tablet Marginalia Section */}
            <div className="mt-12 border-t border-hairline pt-8 xl:hidden">
              <MarginaliaMarginRail
                articleSlug={article.slug}
                onRequestAddToQuote={(q) => setExternalQuoteToNote(q)}
              />
            </div>
          </div>

          {/* Right Sticky Marginalia Margin Column (Desktop) */}
          <aside className="hidden xl:block xl:sticky xl:top-28 xl:self-start">
            <MarginaliaMarginRail
              articleSlug={article.slug}
              onRequestAddToQuote={(q) => setExternalQuoteToNote(q)}
            />
          </aside>
        </div>
      </article>

      <MarginaliaComposer
        articleSlug={article.slug}
        proseContainerRef={proseRef}
        externalQuoteToNote={externalQuoteToNote}
        onClearExternalQuote={() => setExternalQuoteToNote(null)}
      />
    </PageTransition>
  )
}
