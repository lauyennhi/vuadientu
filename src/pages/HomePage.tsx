import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, PenLine } from 'lucide-react'
import { CalloutBox } from '../components/CalloutBox'
import { PageTransition } from '../components/PageTransition'
import { useArticles } from '../context/ArticlesContext'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { getCategoryMeta, siteContent } from '../data/siteContent'
import { EDITORIAL_EASE, fadeUpItem, staggerContainer } from '../lib/motion'

export function HomePage() {
  const { lang, t } = useLanguage()
  const { navigate } = useRouter()
  const { publishedArticles: articles } = useArticles()
  const { isAuthor } = useAuth()

  const featuredArticle = articles.find((a) => a.featured) ?? articles[0]
  const featuredCat = featuredArticle
    ? getCategoryMeta(featuredArticle.category)
    : null

  const handleScrollToFeatured = () => {
    const el = document.getElementById('featured-essay')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const indexRangeLabel =
    articles.length > 0
      ? `${t(siteContent.home.selectedIndexLabel)} · 01 — ${String(
          articles.length
        ).padStart(2, '0')}`
      : t(siteContent.home.selectedIndexLabel)

  return (
    <PageTransition>
      {/* Hero Section with subtle 1px dot-grid texture */}
      <section className="relative border-b border-hairline">
        <div
          aria-hidden="true"
          className="hero-dot-grid pointer-events-none absolute inset-0"
        />
        <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28 md:pb-32 md:pt-32">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="max-w-3xl"
          >
            <motion.p
              variants={fadeUpItem}
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              {t(siteContent.home.journalLabel)}
            </motion.p>

            <motion.h1
              variants={fadeUpItem}
              className="mt-6 whitespace-pre-line font-serif text-[34px] font-normal leading-[1.24] tracking-[-0.025em] text-ink-primary sm:text-[46px] md:text-[54px]"
            >
              {t(siteContent.home.manifesto)}
            </motion.h1>

            <motion.blockquote
              variants={fadeUpItem}
              className="mt-6 border-l-2 border-ink-primary/75 pl-4 font-serif text-[17.5px] italic leading-[1.65] text-ink-primary/90 sm:text-[19px]"
            >
              {t(siteContent.home.heroQuote)}
            </motion.blockquote>

            <motion.p
              variants={fadeUpItem}
              className="mt-6 max-w-[58ch] text-[16.5px] leading-[1.8] text-ink-body sm:text-[17.5px]"
            >
              {t(siteContent.home.subtitle)}
            </motion.p>

            <motion.div
              variants={fadeUpItem}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
            >
              <button
                id="hero-cta-blog"
                type="button"
                onClick={() => navigate('/blog')}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-md border border-ink-primary bg-ink-primary px-5 py-2.5 text-[14px] font-medium text-paper transition-colors duration-300 hover:bg-ink-body"
              >
                <span>{t(siteContent.home.heroCta)}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.6}
                />
              </button>

              <button
                id="hero-cta-about"
                type="button"
                onClick={() => navigate('/about')}
                className="ink-underline cursor-pointer text-[14px] font-medium text-ink-primary"
              >
                {t(siteContent.home.heroSecondaryCta)}
              </button>
            </motion.div>

            {featuredArticle ? (
              <motion.div variants={fadeUpItem} className="mt-16">
                <button
                  type="button"
                  onClick={handleScrollToFeatured}
                  className="group inline-flex cursor-pointer items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted transition-colors hover:text-ink-primary"
                >
                  <ArrowDown
                    className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-y-0.5"
                    strokeWidth={1.5}
                  />
                  <span>{t(siteContent.home.scrollCue)}</span>
                </button>
              </motion.div>
            ) : null}
          </motion.div>
        </div>
      </section>

      {featuredArticle && featuredCat ? (
        <>
          {/* Featured Essay Spotlight Card */}
          <section
            id="featured-essay"
            className="mx-auto max-w-5xl scroll-mt-20 px-5 pt-20 sm:px-8 sm:pt-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                  {t(siteContent.home.featuredLabel)}
                </span>
                <span className="font-mono text-[11px] text-ink-muted">
                  {featuredArticle.date}
                </span>
              </div>

              <article
                id="featured-essay-card"
                onClick={() => navigate(`/blog/${featuredArticle.slug}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    navigate(`/blog/${featuredArticle.slug}`)
                  }
                }}
                tabIndex={0}
                role="link"
                className="group cursor-pointer rounded-md border border-hairline bg-paper p-7 transition-colors duration-400 hover:border-ink-primary/45 hover:bg-surface/65 sm:p-10 md:p-12"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                  <div className="flex items-center gap-3">
                    <span className="text-ink-primary">{featuredArticle.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredCat.mono[lang]}</span>
                  </div>
                  <span>{t(siteContent.article.minRead(featuredArticle.readMinutes))}</span>
                </div>

                <div className="mt-7 max-w-3xl">
                  <h2 className="font-serif text-[26px] font-medium leading-[1.32] tracking-[-0.015em] text-ink-primary sm:text-[32px]">
                    <span className="group-ink-underline">
                      {featuredArticle.title[lang]}
                    </span>
                  </h2>

                  <p className="mt-4 text-[16px] leading-[1.78] text-ink-body sm:text-[16.5px]">
                    {featuredArticle.excerpt[lang]}
                  </p>

                  {featuredArticle.featuredQuote ? (
                    <p className="mt-6 border-l border-ink-primary/40 pl-4 font-serif text-[16.5px] italic leading-[1.65] text-ink-primary/90">
                      {featuredArticle.featuredQuote[lang]}
                    </p>
                  ) : null}

                  <div className="mt-8 inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-primary">
                    <span>{t(siteContent.home.featuredReadCta)}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5"
                      strokeWidth={1.6}
                    />
                  </div>
                </div>
              </article>
            </motion.div>
          </section>

          {/* Selected Writings: Notion-inspired editorial index */}
          <section className="mx-auto max-w-5xl px-5 pt-20 sm:px-8 sm:pt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                  {indexRangeLabel}
                </p>
                <h2 className="mt-2 font-serif text-[26px] font-normal tracking-[-0.02em] text-ink-primary sm:text-[30px]">
                  {t(siteContent.home.selectedTitle)}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => navigate('/blog')}
                className="group inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-primary"
              >
                <span className="group-ink-underline">{t(siteContent.home.viewAllCta)}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </button>
            </div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="divide-y divide-hairline border-y border-hairline"
            >
              {articles.map((article) => {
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
                    className="group cursor-pointer px-3 py-6 transition-colors duration-300 hover:bg-surface/75 sm:px-4"
                  >
                    <div className="grid grid-cols-1 gap-3 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 md:grid-cols-[56px_1fr_auto] md:items-baseline md:gap-6">
                      {/* Index */}
                      <span className="font-mono text-[12px] tracking-[0.06em] text-ink-muted">
                        {article.index}
                      </span>

                      {/* Title + 1-line reflection */}
                      <div className="min-w-0">
                        <h3 className="font-serif text-[19px] font-medium leading-[1.4] text-ink-primary sm:text-[20px]">
                          <span className="group-ink-underline">
                            {article.title[lang]}
                          </span>
                        </h3>
                        <p className="mt-1.5 text-[14.5px] leading-[1.65] text-ink-muted">
                          {article.reflection[lang]}
                        </p>
                      </div>

                      {/* Category Tag + Date + Hover Arrow */}
                      <div className="flex items-center justify-between gap-4 pt-1 md:justify-end md:pt-0">
                        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                          <span className="rounded border border-hairline bg-paper px-2 py-0.5 text-ink-body">
                            {cat.mono[lang]}
                          </span>
                          <span>{article.date}</span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="inline-block font-mono text-[14px] text-ink-primary opacity-35 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                        >
                          →
                        </span>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </motion.div>
          </section>
        </>
      ) : (
        /* Calm Editorial Empty Archive State when zero posts are published yet */
        <section
          id="featured-essay"
          className="mx-auto max-w-5xl px-5 pt-16 sm:px-8 sm:pt-20"
        >
          <div className="rounded-md border border-hairline bg-surface/55 px-6 py-14 text-center sm:px-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              {t(siteContent.home.selectedIndexLabel)}
            </p>
            <h2 className="mt-3 font-serif text-[24px] font-normal text-ink-primary sm:text-[28px]">
              {t(siteContent.home.emptyArchiveTitle)}
            </h2>
            <p className="mx-auto mt-3 max-w-[52ch] text-[15.5px] leading-[1.78] text-ink-muted">
              {t(siteContent.home.emptyArchiveSubtitle)}
            </p>
            {isAuthor ? (
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => navigate('/studio')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-ink-primary bg-ink-primary px-5 py-2.5 text-[13.5px] font-medium text-paper transition-colors hover:bg-ink-body"
                >
                  <PenLine className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{t(siteContent.home.emptyArchiveAuthorCta)}</span>
                </button>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* Quiet Editorial Callout */}
      <section className="mx-auto max-w-5xl px-5 pt-14 sm:px-8">
        <CalloutBox icon="note" label={t(siteContent.home.closingCallout.label)}>
          <p>{t(siteContent.home.closingCallout.text)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-6 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-primary">
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="ink-underline cursor-pointer"
            >
              {t(siteContent.home.closingCallout.aboutCta)} →
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="ink-underline cursor-pointer"
            >
              {t(siteContent.home.closingCallout.contactCta)} →
            </button>
          </div>
        </CalloutBox>
      </section>
    </PageTransition>
  )
}
