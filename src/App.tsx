import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { AuthorLoginModal } from './components/AuthorLoginModal'
import { CommandPalette } from './components/CommandPalette'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ArticlesProvider } from './context/ArticlesContext'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { MarginaliaProvider } from './context/MarginaliaContext'
import { RouterProvider, useRouter } from './context/RouterContext'
import { AboutPage } from './pages/AboutPage'
import { ArticleDetailPage } from './pages/ArticleDetailPage'
import { BlogPage } from './pages/BlogPage'
import { ContactPage } from './pages/ContactPage'
import { HomePage } from './pages/HomePage'
import { StudioPage } from './pages/StudioPage'

function AppShell() {
  const { route } = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)

  const routeKey =
    route.page === 'article'
      ? `article-${route.slug}`
      : route.page === 'studio'
        ? `studio-${route.editSlug ?? 'new'}`
        : route.page

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink-body">
      <Header onOpenSearch={() => setSearchOpen(true)} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {route.page === 'home' ? (
            <HomePage key={routeKey} />
          ) : route.page === 'about' ? (
            <AboutPage key={routeKey} />
          ) : route.page === 'blog' ? (
            <BlogPage key={routeKey} />
          ) : route.page === 'article' ? (
            <ArticleDetailPage key={routeKey} slug={route.slug} />
          ) : route.page === 'studio' ? (
            <StudioPage key={routeKey} initialEditSlug={route.editSlug} />
          ) : (
            <ContactPage key={routeKey} />
          )}
        </AnimatePresence>
      </main>

      <Footer />

      <CommandPalette
        isOpen={searchOpen}
        onOpen={() => setSearchOpen(true)}
        onClose={() => setSearchOpen(false)}
      />

      <AuthorLoginModal />
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <AuthProvider>
          <ArticlesProvider>
            <MarginaliaProvider>
              <RouterProvider>
                <AppShell />
              </RouterProvider>
            </MarginaliaProvider>
          </ArticlesProvider>
        </AuthProvider>
      </LanguageProvider>
    </MotionConfig>
  )
}
