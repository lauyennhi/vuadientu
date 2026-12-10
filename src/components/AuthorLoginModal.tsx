import { AnimatePresence, motion } from 'framer-motion'
import { KeyRound, Lock, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { siteContent } from '../data/siteContent'
import { EDITORIAL_EASE } from '../lib/motion'

export function AuthorLoginModal() {
  const { loginModalOpen, closeLoginModal, login } = useAuth()
  const { lang } = useLanguage()
  const { navigate } = useRouter()
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (loginModalOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus()
      }, 40)
      return () => window.clearTimeout(timer)
    }
  }, [loginModalOpen])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && loginModalOpen) {
        closeLoginModal()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [loginModalOpen, closeLoginModal])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const ok = login(passcode)
    if (ok) {
      setPasscode('')
      setError(false)
      closeLoginModal()
      navigate('/studio')
    } else {
      setError(true)
    }
  }

  return (
    <AnimatePresence
      onExitComplete={() => {
        setPasscode('')
        setError(false)
      }}
    >
      {loginModalOpen ? (
        <motion.div
          key="author-login-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          onClick={closeLoginModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/25 px-4 backdrop-blur-[2px]"
        >
          <motion.div
            key="author-login-card"
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'vi' ? 'Đăng nhập tác giả' : 'Author Sign In'}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-hairline bg-paper p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                  <Lock className="h-3 w-3" strokeWidth={1.6} />
                  <span>{lang === 'vi' ? 'KHU VỰC RIÊNG TÁC GIẢ' : 'PRIVATE AUTHOR DESK'}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-[23px] font-medium text-ink-primary">
                  {lang === 'vi' ? 'Mở Phòng Viết' : 'Enter Writing Studio'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeLoginModal}
                aria-label="Close"
                className="cursor-pointer rounded p-1.5 text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-[14.5px] leading-[1.7] text-ink-body">
              {siteContent.studio.loginDescription[lang]}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="author-passcode-input"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted"
                >
                  {lang === 'vi' ? 'MÃ KHÓA TÁC GIẢ' : 'AUTHOR PASSCODE'}
                </label>
                <div className="relative mt-2">
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    strokeWidth={1.5}
                  />
                  <input
                    ref={inputRef}
                    id="author-passcode-input"
                    type="password"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value)
                      if (error) setError(false)
                    }}
                    placeholder={lang === 'vi' ? 'Nhập mật khẩu...' : 'Enter passcode...'}
                    className="w-full rounded-md border border-hairline bg-paper py-2.5 pl-10 pr-3.5 text-[15px] text-ink-primary placeholder:text-ink-muted/70 focus:border-ink-primary focus:outline-none"
                  />
                </div>
                {error ? (
                  <p className="mt-1.5 font-mono text-[11px] text-ink-primary">
                    —{' '}
                    {lang === 'vi'
                      ? 'Mật khẩu chưa đúng. Vui lòng thử lại.'
                      : 'Incorrect passcode. Please try again.'}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeLoginModal}
                  className="cursor-pointer rounded-md border border-hairline bg-paper px-4 py-2 text-[13.5px] text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
                >
                  {lang === 'vi' ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  id="author-login-submit"
                  type="submit"
                  className="cursor-pointer rounded-md border border-ink-primary bg-ink-primary px-5 py-2 text-[13.5px] font-medium text-paper transition-colors hover:bg-ink-body"
                >
                  {lang === 'vi' ? 'Đăng nhập & Viết bài' : 'Sign in & Write'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
