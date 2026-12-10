import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Copy, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CalloutBox } from '../components/CalloutBox'
import { PageTransition } from '../components/PageTransition'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { siteContent } from '../data/siteContent'
import { EDITORIAL_EASE } from '../lib/motion'
import { supabase } from '../lib/supabase'

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

export function ContactPage() {
  const { lang, t } = useLanguage()
  const { navigate } = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [selectedTopicIndex, setSelectedTopicIndex] = useState<number | null>(0)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submittedName, setSubmittedName] = useState<string | null>(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {}
    if (!name.trim()) {
      nextErrors.name = t(siteContent.contact.form.errors.nameRequired)
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = t(siteContent.contact.form.errors.emailInvalid)
    }
    if (message.trim().length < 12) {
      nextErrors.message = t(siteContent.contact.form.errors.messageShort)
    }
    return nextErrors
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const topicText =
      selectedTopicIndex !== null
        ? siteContent.contact.form.topics[selectedTopicIndex]?.[lang] ?? null
        : null

    if (supabase) {
      void supabase.from('contact_messages').insert({
        name: name.trim(),
        email: email.trim(),
        topic: topicText,
        message: message.trim(),
      })
    }

    setSubmittedName(name.trim())
  }

  const handleReset = () => {
    setSubmittedName(null)
    setName('')
    setEmail('')
    setMessage('')
    setErrors({})
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.contact.sidebar.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl px-5 pt-14 sm:px-8 sm:pt-20">
        {/* Letter Header */}
        <header className="max-w-[65ch] border-b border-hairline pb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            {t(siteContent.contact.kicker)}
          </p>
          <h1 className="mt-3 font-serif text-[34px] font-normal leading-[1.24] tracking-[-0.025em] text-ink-primary sm:text-[44px]">
            {t(siteContent.contact.title)}
          </h1>

          <div className="mt-6 space-y-4 text-[16px] leading-[1.8] text-ink-body">
            <p className="font-serif text-[18px] italic text-ink-primary">
              {t(siteContent.contact.letterGreeting)}
            </p>
            {siteContent.contact.letterParagraphs.map((para, idx) => (
              <p key={idx}>{para[lang]}</p>
            ))}
          </div>
        </header>

        {/* Two-Column Letter Form + Sidebar Links */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          {/* Left: Monochrome Letter Form */}
          <div>
            <AnimatePresence mode="wait">
              {submittedName ? (
                <motion.div
                  key="contact-sent"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  id="contact-confirmation"
                  className="rounded-md border border-hairline bg-surface p-8 sm:p-10"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                    {t(siteContent.contact.form.sent.kicker)}
                  </p>
                  <h2 className="mt-3 font-serif text-[26px] font-medium text-ink-primary">
                    {t(siteContent.contact.form.sent.title)}
                  </h2>
                  <p className="mt-4 text-[16px] leading-[1.8] text-ink-body">
                    {t(siteContent.contact.form.sent.body(submittedName))}
                  </p>

                  <div className="mt-8 border-t border-hairline pt-6">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="ink-underline cursor-pointer font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-primary"
                    >
                      {t(siteContent.contact.form.sent.resetButton)} →
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  {/* Topic Selector Pills */}
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      {t(siteContent.contact.form.topicLabel)}
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {siteContent.contact.form.topics.map((topic, idx) => {
                        const active = selectedTopicIndex === idx
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setSelectedTopicIndex(active ? null : idx)
                            }
                            aria-pressed={active}
                            className={`cursor-pointer rounded-md border px-3 py-1.5 text-[13px] transition-colors duration-250 ${
                              active
                                ? 'border-ink-primary bg-ink-primary text-paper'
                                : 'border-hairline bg-paper text-ink-body hover:border-ink-primary/40 hover:bg-surface'
                            }`}
                          >
                            {topic[lang]}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted"
                      >
                        {t(siteContent.contact.form.nameLabel)}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value)
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }))
                          }
                        }}
                        placeholder={t(siteContent.contact.form.namePlaceholder)}
                        aria-invalid={Boolean(errors.name)}
                        className="mt-2 w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-[15px] text-ink-primary placeholder:text-ink-muted/70 transition-colors focus:border-ink-primary focus:outline-none"
                      />
                      {errors.name ? (
                        <p className="mt-1.5 font-mono text-[11px] text-ink-primary">
                          — {errors.name}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted"
                      >
                        {t(siteContent.contact.form.emailLabel)}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }))
                          }
                        }}
                        placeholder={t(siteContent.contact.form.emailPlaceholder)}
                        aria-invalid={Boolean(errors.email)}
                        className="mt-2 w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-[15px] text-ink-primary placeholder:text-ink-muted/70 transition-colors focus:border-ink-primary focus:outline-none"
                      />
                      {errors.email ? (
                        <p className="mt-1.5 font-mono text-[11px] text-ink-primary">
                          — {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted"
                    >
                      {t(siteContent.contact.form.messageLabel)}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={7}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value)
                        if (errors.message) {
                          setErrors((prev) => ({ ...prev, message: undefined }))
                        }
                      }}
                      placeholder={t(siteContent.contact.form.messagePlaceholder)}
                      aria-invalid={Boolean(errors.message)}
                      className="mt-2 w-full resize-y rounded-md border border-hairline bg-paper px-3.5 py-3 text-[15.5px] leading-[1.75] text-ink-primary placeholder:text-ink-muted/70 transition-colors focus:border-ink-primary focus:outline-none"
                    />
                    {errors.message ? (
                      <p className="mt-1.5 font-mono text-[11px] text-ink-primary">
                        — {errors.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-1">
                    <button
                      id="contact-submit"
                      type="submit"
                      className="group inline-flex cursor-pointer items-center gap-2.5 rounded-md border border-ink-primary bg-ink-primary px-6 py-2.5 text-[14px] font-medium text-paper transition-colors duration-300 hover:bg-ink-body"
                    >
                      <span>{t(siteContent.contact.form.submitButton)}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        strokeWidth={1.6}
                      />
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Direct Email, Subtle Links & Cadence Note */}
          <aside className="space-y-8">
            <div className="rounded-md border border-hairline bg-paper p-6">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                {t(siteContent.contact.sidebar.directLabel)}
              </div>

              <div className="mt-3 flex items-center gap-2.5 text-ink-primary">
                <Mail className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
                <a
                  href={`mailto:${siteContent.contact.sidebar.email}`}
                  className="ink-underline font-mono text-[13.5px]"
                >
                  {siteContent.contact.sidebar.email}
                </a>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded border border-hairline bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-primary transition-colors hover:border-ink-primary/40"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t(siteContent.contact.sidebar.copiedEmail)}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t(siteContent.contact.sidebar.copyEmail)}</span>
                  </>
                )}
              </button>
            </div>

            <div className="border-t border-hairline pt-6">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                {t(siteContent.contact.sidebar.linksLabel)}
              </div>

              <div className="mt-4 divide-y divide-hairline border-y border-hairline">
                {siteContent.contact.sidebar.links.map((item) => (
                  <button
                    key={item.action}
                    type="button"
                    onClick={() => navigate(`/${item.action}`)}
                    className="group flex w-full cursor-pointer items-center justify-between py-3.5 text-left transition-colors hover:bg-surface/65 px-2 -mx-2 rounded"
                  >
                    <div>
                      <div className="font-serif text-[16px] font-medium text-ink-primary">
                        <span className="group-ink-underline">
                          {item.label[lang]}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[13px] text-ink-muted">
                        {item.sub[lang]}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-mono text-[13px] text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink-primary"
                    >
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <CalloutBox
              icon="note"
              label={t(siteContent.contact.sidebar.cadenceCallout.label)}
              className="my-0"
            >
              <p className="text-[14px] leading-[1.7]">
                {t(siteContent.contact.sidebar.cadenceCallout.text)}
              </p>
            </CalloutBox>
          </aside>
        </div>
      </div>
    </PageTransition>
  )
}
