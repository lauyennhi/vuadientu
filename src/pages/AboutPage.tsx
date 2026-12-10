import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CalloutBox } from '../components/CalloutBox'
import { NotionToggle } from '../components/NotionToggle'
import { PageTransition } from '../components/PageTransition'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { categoriesMeta, siteContent } from '../data/siteContent'
import { fadeUpItem, staggerContainer } from '../lib/motion'

export function AboutPage() {
  const { lang, t } = useLanguage()
  const { navigateToCategory } = useRouter()

  const themeCategories = categoriesMeta.filter((cat) => cat.id !== 'all')

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl px-5 pt-14 sm:px-8 sm:pt-20">
        {/* Editorial Page Header */}
        <header className="max-w-[65ch] border-b border-hairline pb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            {t(siteContent.about.kicker)}
          </p>
          <h1 className="mt-3 font-serif text-[34px] font-normal leading-[1.24] tracking-[-0.025em] text-ink-primary sm:text-[44px]">
            {t(siteContent.about.title)}
          </h1>
          <p className="mt-4 font-serif text-[18px] italic leading-[1.65] text-ink-muted">
            {t(siteContent.about.subtitle)}
          </p>
        </header>

        {/* Personal Manifesto */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mt-12 max-w-[65ch]"
        >
          <motion.h2
            variants={fadeUpItem}
            className="font-serif text-[23px] font-medium leading-[1.35] text-ink-primary sm:text-[26px]"
          >
            {t(siteContent.about.manifestoTitle)}
          </motion.h2>

          <div className="editorial-prose mt-6 space-y-6">
            {siteContent.about.manifestoParagraphs.map((para, idx) => (
              <motion.p key={idx} variants={fadeUpItem}>
                {para[lang]}
              </motion.p>
            ))}
          </div>

          <motion.div variants={fadeUpItem}>
            <CalloutBox
              icon="quote"
              label={t(siteContent.about.ethosCallout.label)}
              className="mt-10"
            >
              <p className="font-serif text-[16.5px] italic leading-[1.7] text-ink-primary">
                {t(siteContent.about.ethosCallout.text)}
              </p>
            </CalloutBox>
          </motion.div>
        </motion.section>

        {/* Four Themes Explored */}
        <section className="mt-20 border-t border-hairline pt-14">
          <div className="max-w-[65ch]">
            <h2 className="font-serif text-[25px] font-normal tracking-[-0.02em] text-ink-primary sm:text-[28px]">
              {t(siteContent.about.themesTitle)}
            </h2>
            <p className="mt-2 text-[15px] text-ink-muted">
              {t(siteContent.about.themesSubtitle)}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-md border border-hairline md:grid-cols-2">
            {themeCategories.map((cat, idx) => {
              const borderClasses = [
                idx < 2 ? 'md:border-b md:border-hairline' : '',
                idx % 2 === 0 ? 'md:border-r md:border-hairline' : '',
                idx < themeCategories.length - 1
                  ? 'border-b border-hairline md:border-b-0'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigateToCategory(cat.id)}
                  className={`group flex cursor-pointer flex-col justify-between bg-paper p-7 text-left transition-colors duration-300 hover:bg-surface/75 ${borderClasses}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                        0{idx + 1} · {cat.mono[lang]}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-ink-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-ink-primary"
                        strokeWidth={1.6}
                      />
                    </div>
                    <h3 className="mt-3 font-serif text-[21px] font-medium text-ink-primary">
                      <span className="group-ink-underline">
                        {cat.label[lang]}
                      </span>
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.7] text-ink-body">
                      {cat.description[lang]}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* "Currently thinking about..." Notion-style Toggle List */}
        <section className="mt-20 max-w-[65ch] border-t border-hairline pt-14">
          <h2 className="font-serif text-[25px] font-normal tracking-[-0.02em] text-ink-primary sm:text-[28px]">
            {t(siteContent.about.thinkingTitle)}
          </h2>
          <p className="mt-2 text-[15px] text-ink-muted">
            {t(siteContent.about.thinkingSubtitle)}
          </p>

          <div className="mt-8 border-t border-hairline">
            {siteContent.about.thinkingToggles.map((item, idx) => (
              <NotionToggle
                key={item.id}
                id={`about-toggle-${item.id}`}
                title={item.title[lang]}
                defaultOpen={idx === 0}
              >
                <p>{item.body[lang]}</p>
              </NotionToggle>
            ))}
          </div>
        </section>

        {/* Minimalist Vertical Timeline */}
        <section className="mt-20 max-w-[65ch] border-t border-hairline pt-14">
          <h2 className="font-serif text-[25px] font-normal tracking-[-0.02em] text-ink-primary sm:text-[28px]">
            {t(siteContent.about.timelineTitle)}
          </h2>

          <div className="mt-8 space-y-9 border-l border-hairline pl-7">
            {siteContent.about.timeline.map((entry) => (
              <div key={entry.year} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[32.5px] top-[7px] h-2.5 w-2.5 rounded-full border border-ink-primary bg-paper"
                />
                <span className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-muted">
                  {entry.year}
                </span>
                <h3 className="mt-1.5 font-serif text-[19px] font-medium text-ink-primary">
                  {entry.title[lang]}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.72] text-ink-body">
                  {entry.note[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
