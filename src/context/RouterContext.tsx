import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { siteContent } from '../data/siteContent'
import type { CategoryId } from '../types/blog'
import { useArticles } from './ArticlesContext'
import { useLanguage } from './LanguageContext'

export type RouteMatch =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'blog' }
  | { page: 'article'; slug: string }
  | { page: 'contact' }
  | { page: 'studio'; editSlug?: string }

interface NavigateOptions {
  category?: CategoryId
  replace?: boolean
}

interface RouterContextValue {
  path: string
  route: RouteMatch
  blogCategory: CategoryId
  setBlogCategory: (category: CategoryId) => void
  navigate: (to: string, options?: NavigateOptions) => void
  navigateToCategory: (category: CategoryId) => void
}

const RouterContext = createContext<RouterContextValue | null>(null)

function normalizePath(rawPath: string): string {
  if (!rawPath) return '/'
  const clean = rawPath.split('?')[0].split('#')[0]
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1)
  }
  return clean || '/'
}

function isStandaloneDocument(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.location.protocol === 'file:' ||
    window.location.origin === 'null' ||
    window.location.pathname.endsWith('.html')
  )
}

function readCurrentRoutePath(): string {
  if (typeof window === 'undefined') return '/'
  if (isStandaloneDocument()) {
    const hash = window.location.hash.replace(/^#/, '')
    return hash ? normalizePath(hash) : '/'
  }
  return normalizePath(window.location.pathname)
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage()
  const { allArticles } = useArticles()
  const [path, setPath] = useState<string>(readCurrentRoutePath)
  const [blogCategory, setBlogCategory] = useState<CategoryId>('all')

  const route = useMemo<RouteMatch>(() => {
    const cleanPath = normalizePath(path)
    if (cleanPath === '/') return { page: 'home' }
    if (cleanPath === '/about') return { page: 'about' }
    if (cleanPath === '/blog') return { page: 'blog' }
    if (cleanPath === '/contact') return { page: 'contact' }
    if (cleanPath === '/studio' || cleanPath === '/write') {
      return { page: 'studio' }
    }
    if (cleanPath.startsWith('/studio/')) {
      const editSlug = decodeURIComponent(cleanPath.slice('/studio/'.length))
      return { page: 'studio', editSlug }
    }
    if (cleanPath.startsWith('/blog/')) {
      const slug = decodeURIComponent(cleanPath.slice('/blog/'.length))
      const exists = allArticles.some((a) => a.slug === slug)
      if (exists) {
        return { page: 'article', slug }
      }
      return { page: 'blog' }
    }
    return { page: 'home' }
  }, [path, allArticles])

  useEffect(() => {
    const onRouteChange = () => {
      setPath(readCurrentRoutePath())
    }
    window.addEventListener('popstate', onRouteChange)
    window.addEventListener('hashchange', onRouteChange)
    return () => {
      window.removeEventListener('popstate', onRouteChange)
      window.removeEventListener('hashchange', onRouteChange)
    }
  }, [])

  // Sync document.title for SEO & browser tab clarity across routes and languages
  useEffect(() => {
    const brand = 'Write to Awake'
    let title =
      lang === 'vi'
        ? `${brand} — Viết để tỉnh thức & Suy ngẫm`
        : `${brand} — ${siteContent.meta.tagline[lang]}`

    if (route.page === 'about') {
      title = `${siteContent.nav.about[lang]} — ${brand}`
    } else if (route.page === 'blog') {
      title = `${siteContent.nav.blog[lang]} — ${brand}`
    } else if (route.page === 'contact') {
      title = `${siteContent.nav.contact[lang]} — ${brand}`
    } else if (route.page === 'studio') {
      title = `${lang === 'vi' ? 'Phòng viết' : 'Author Studio'} — ${brand}`
    } else if (route.page === 'article') {
      const article = allArticles.find((a) => a.slug === route.slug)
      if (article) {
        title = `${article.title[lang]} — ${brand}`
      }
    }

    document.title = title
  }, [route, lang, allArticles])

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    const nextPath = normalizePath(to)
    if (options?.category) {
      setBlogCategory(options.category)
    }

    if (typeof window !== 'undefined') {
      try {
        if (isStandaloneDocument()) {
          window.location.hash = nextPath === '/' ? '' : `#${nextPath}`
        } else if (options?.replace) {
          window.history.replaceState({}, '', nextPath)
        } else if (normalizePath(window.location.pathname) !== nextPath) {
          window.history.pushState({}, '', nextPath)
        }
      } catch {
        // Fallback silently to in-memory state in restricted frames
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }

    setPath(nextPath)
  }, [])

  const navigateToCategory = useCallback(
    (category: CategoryId) => {
      setBlogCategory(category)
      navigate('/blog', { category })
    },
    [navigate]
  )

  const value = useMemo<RouterContextValue>(
    () => ({
      path,
      route,
      blogCategory,
      setBlogCategory,
      navigate,
      navigateToCategory,
    }),
    [path, route, blogCategory, navigate, navigateToCategory]
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) {
    throw new Error('useRouter must be used within a RouterProvider')
  }
  return ctx
}
