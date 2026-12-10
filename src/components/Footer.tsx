import { Lock, PenLine } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useRouter } from '../context/RouterContext'
import { siteContent } from '../data/siteContent'

export function Footer() {
  const { lang, t } = useLanguage()
  const { navigate } = useRouter()
  const { isAuthor, openLoginModal } = useAuth()

  const links = [
    { path: '/', label: t(siteContent.nav.home) },
    { path: '/about', label: t(siteContent.nav.about) },
    { path: '/blog', label: t(siteContent.nav.blog) },
    { path: '/contact', label: t(siteContent.nav.contact) },
  ]

  return (
    <footer className="mt-24 border-t border-hairline bg-paper">
      <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault()
                navigate('/')
              }}
              className="font-serif text-[19px] font-medium tracking-[-0.02em] text-ink-primary"
            >
              Write to Awake
            </a>
            <p className="mt-2 font-serif text-[15px] italic text-ink-muted">
              {t(siteContent.footer.epigraph)}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
            {links.map((link) => (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault()
                  navigate(link.path)
                }}
                className="ink-underline text-[13.5px] text-ink-muted transition-colors hover:text-ink-primary"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-hairline pt-6 text-[11px] uppercase tracking-[0.08em] text-ink-muted sm:flex-row sm:items-center">
          <span>{t(siteContent.footer.colophon)}</span>
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026</span>
            <span aria-hidden="true">·</span>
            {isAuthor ? (
              <button
                id="footer-studio-link"
                type="button"
                onClick={() => navigate('/studio')}
                className="inline-flex cursor-pointer items-center gap-1 text-ink-primary transition-colors hover:underline"
              >
                <PenLine className="h-3 w-3" strokeWidth={1.6} />
                <span>{lang === 'vi' ? 'PHÒNG VIẾT' : 'STUDIO'}</span>
              </button>
            ) : (
              <button
                id="footer-author-login"
                type="button"
                onClick={openLoginModal}
                title={lang === 'vi' ? 'Đăng nhập dành cho chủ blog' : 'Author sign in'}
                className="inline-flex cursor-pointer items-center gap-1 text-ink-muted/75 transition-colors hover:text-ink-primary"
              >
                <Lock className="h-2.5 w-2.5" strokeWidth={1.6} />
                <span>{lang === 'vi' ? 'TÁC GIẢ' : 'AUTHOR'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
