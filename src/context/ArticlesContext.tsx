import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { articles as seedArticles } from '../data/articles'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  Article,
  ArticleCategory,
  ContentWidthOption,
  CoverMode,
  LineHeightOption,
} from '../types/blog'

const CUSTOM_ARTICLES_KEY = 'wta-custom-articles-v1'
const DELETED_SLUGS_KEY = 'wta-deleted-seed-slugs-v1'

export type CloudSyncStatus = 'connected' | 'not_configured' | 'error'

export interface SaveArticleResult {
  article: Article
  syncedToCloud: boolean
  cloudError?: string
}

interface SupabaseArticleRow {
  slug: string
  index_code: string
  category: string
  date: string
  read_minutes: number
  featured: boolean
  status: string
  title: { vi: string; en: string }
  subtitle: { vi: string; en: string }
  reflection: { vi: string; en: string }
  excerpt: { vi: string; en: string }
  featured_quote?: { vi: string; en: string } | null
  tags: { vi: string[]; en: string[] }
  blocks?: Article['blocks'] | null
  rich_html?: { vi: string; en: string } | null
  cover_image?: string | null
  line_height?: string | null
  content_width?: string | null
}

function parseLayoutMeta(raw?: string | null): {
  contentWidth: ContentWidthOption
  coverMode: CoverMode
  coverPosition: number
  seriesTitle?: string
  episodeNumber?: number
} {
  const [cw, cm, cp, rawSeries, rawEp] = (raw || 'standard').split('|')
  const contentWidth: ContentWidthOption =
    cw === 'narrow' || cw === 'wide' ? cw : 'standard'
  const coverMode: CoverMode =
    cm === 'compact' || cm === 'medium' || cm === 'tall' || cm === 'full'
      ? cm
      : 'full'
  const parsedPos = Number.parseInt(cp ?? '', 10)
  const coverPosition = Number.isNaN(parsedPos)
    ? 50
    : Math.max(0, Math.min(100, parsedPos))

  let seriesTitle: string | undefined
  if (rawSeries) {
    try {
      const decoded = decodeURIComponent(rawSeries).trim()
      if (decoded) seriesTitle = decoded
    } catch {
      if (rawSeries.trim()) seriesTitle = rawSeries.trim()
    }
  }
  const parsedEp = Number.parseInt(rawEp ?? '', 10)
  const episodeNumber =
    !Number.isNaN(parsedEp) && parsedEp > 0 ? parsedEp : undefined

  return { contentWidth, coverMode, coverPosition, seriesTitle, episodeNumber }
}

function rowToArticle(row: SupabaseArticleRow): Article {
  const layout = parseLayoutMeta(row.content_width)
  return {
    index: row.index_code || '01',
    slug: row.slug,
    category: (row.category as ArticleCategory) || 'essays',
    date: row.date,
    readMinutes: row.read_minutes || 1,
    featured: Boolean(row.featured),
    status: row.status === 'draft' ? 'draft' : 'published',
    isCustom: true,
    title: row.title || { vi: '', en: '' },
    subtitle: row.subtitle || { vi: '', en: '' },
    reflection: row.reflection || { vi: '', en: '' },
    excerpt: row.excerpt || { vi: '', en: '' },
    featuredQuote: row.featured_quote ?? undefined,
    tags: row.tags || { vi: [], en: [] },
    blocks: Array.isArray(row.blocks) ? row.blocks : [],
    richHtml: row.rich_html ?? undefined,
    coverImage: row.cover_image ?? undefined,
    coverMode: layout.coverMode,
    coverPosition: layout.coverPosition,
    seriesTitle: layout.seriesTitle,
    episodeNumber: layout.episodeNumber,
    lineHeight: (row.line_height as LineHeightOption) || '1.8',
    contentWidth: layout.contentWidth,
  }
}

function articleToRow(article: Article) {
  const cw = article.contentWidth ?? 'standard'
  const cm = article.coverMode ?? 'full'
  const cp =
    typeof article.coverPosition === 'number'
      ? Math.max(0, Math.min(100, Math.round(article.coverPosition)))
      : 50
  const seriesEncoded = article.seriesTitle?.trim()
    ? encodeURIComponent(article.seriesTitle.trim())
    : ''
  const epStr =
    typeof article.episodeNumber === 'number' && article.episodeNumber > 0
      ? String(Math.round(article.episodeNumber))
      : ''
  return {
    slug: article.slug,
    index_code: article.index,
    category: article.category,
    date: article.date,
    read_minutes: article.readMinutes,
    featured: Boolean(article.featured),
    status: article.status ?? 'published',
    title: article.title,
    subtitle: article.subtitle,
    reflection: article.reflection,
    excerpt: article.excerpt,
    featured_quote: article.featuredQuote ?? null,
    tags: article.tags,
    blocks: article.blocks ?? [],
    rich_html: article.richHtml ?? { vi: '', en: '' },
    cover_image: article.coverImage ?? null,
    line_height: article.lineHeight ?? '1.8',
    content_width: `${cw}|${cm}|${cp}|${seriesEncoded}|${epStr}`,
    updated_at: new Date().toISOString(),
  }
}

interface ArticlesContextValue {
  allArticles: Article[]
  publishedArticles: Article[]
  isCloudSynced: boolean
  cloudStatus: CloudSyncStatus
  cloudError: string | null
  saveArticle: (article: Article, previousSlug?: string) => Promise<SaveArticleResult>
  deleteArticle: (slug: string) => void
  exportBackupJson: () => string
  importBackupJson: (rawJson: string) => boolean
  getNextIndex: () => string
}

const ArticlesContext = createContext<ArticlesContextValue | null>(null)

function readCustomArticles(): Article[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(CUSTOM_ARTICLES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Article[]) : []
  } catch {
    return []
  }
}

function readDeletedSlugs(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(DELETED_SLUGS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

export function slugifyVietnamese(input: string): string {
  const normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

  return normalized || `bai-viet-${Date.now().toString().slice(-5)}`
}

export function blocksToRichHtml(article: Article, lang: 'vi' | 'en'): string {
  if (article.richHtml?.[lang]) {
    return article.richHtml[lang]
  }

  return article.blocks
    .map((block) => {
      if (block.type === 'heading') {
        return `<h2 id="${block.id}">${block.numeral} ${block.text[lang]}</h2>`
      }
      if (block.type === 'paragraph') {
        return `<p>${block.text[lang]}</p>`
      }
      if (block.type === 'pullquote') {
        const attr = block.attribution?.[lang]
          ? `<br/><em>— ${block.attribution[lang]}</em>`
          : ''
        return `<blockquote>${block.text[lang]}${attr}</blockquote>`
      }
      if (block.type === 'callout') {
        return `<div class="editor-callout"><strong>${block.label[lang]}</strong><p>${block.text[lang]}</p></div>`
      }
      if (block.type === 'list') {
        const lis = block.items.map((i) => `<li>${i[lang]}</li>`).join('')
        return `<ul>${lis}</ul>`
      }
      return '<hr/>'
    })
    .join('\n')
}

export function ArticlesProvider({ children }: { children: ReactNode }) {
  const [customArticles, setCustomArticles] = useState<Article[]>(readCustomArticles)
  const [deletedSeedSlugs, setDeletedSeedSlugs] = useState<string[]>(readDeletedSlugs)
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(
    isSupabaseConfigured ? 'connected' : 'not_configured'
  )
  const [cloudError, setCloudError] = useState<string | null>(null)

  // Fetch articles from Supabase on startup & safely merge any unsynced local drafts
  useEffect(() => {
    if (!supabase) {
      setCloudStatus('not_configured')
      return
    }
    const client = supabase
    let active = true

    client
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(async ({ data, error }) => {
        if (!active) return
        if (error) {
          setCloudStatus('error')
          setCloudError(error.message)
          return
        }

        if (Array.isArray(data)) {
          const remote = (data as SupabaseArticleRow[]).map(rowToArticle)
          const remoteSlugs = new Set(remote.map((r) => r.slug))
          const localOnly = readCustomArticles().filter(
            (loc) => !remoteSlugs.has(loc.slug)
          )

          if (localOnly.length > 0) {
            await client
              .from('articles')
              .upsert(localOnly.map(articleToRow), { onConflict: 'slug' })
          }

          if (!active) return
          setCustomArticles([...localOnly, ...remote])
          setCloudStatus('connected')
          setCloudError(null)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_ARTICLES_KEY, JSON.stringify(customArticles))
    } catch {
      // Ignore quota or storage errors
    }
  }, [customArticles])

  useEffect(() => {
    try {
      window.localStorage.setItem(DELETED_SLUGS_KEY, JSON.stringify(deletedSeedSlugs))
    } catch {
      // Ignore storage errors
    }
  }, [deletedSeedSlugs])

  const allArticles = useMemo<Article[]>(() => {
    const customMap = new Map(customArticles.map((a) => [a.slug, a]))
    const mergedSeeds = seedArticles
      .filter((a) => !deletedSeedSlugs.includes(a.slug))
      .map((seed) => customMap.get(seed.slug) ?? seed)

    const seedSlugs = new Set(seedArticles.map((s) => s.slug))
    const brandNew = customArticles.filter((a) => !seedSlugs.has(a.slug))

    return [...brandNew, ...mergedSeeds]
  }, [customArticles, deletedSeedSlugs])

  const publishedArticles = useMemo<Article[]>(
    () => allArticles.filter((a) => (a.status ?? 'published') === 'published'),
    [allArticles]
  )

  const getNextIndex = useCallback(() => {
    const maxNum = allArticles.reduce((max, item) => {
      const parsed = Number.parseInt(item.index, 10)
      return Number.isNaN(parsed) ? max : Math.max(max, parsed)
    }, 0)
    return String(maxNum + 1).padStart(2, '0')
  }, [allArticles])

  const saveArticle = useCallback(
    async (incoming: Article, previousSlug?: string): Promise<SaveArticleResult> => {
      const finalArticle = { ...incoming, isCustom: true }

      setCustomArticles((prev) => {
        let list = prev.filter(
          (a) => a.slug !== incoming.slug && (!previousSlug || a.slug !== previousSlug)
        )

        if (incoming.featured) {
          list = list.map((a) => ({ ...a, featured: false }))
          for (const seed of seedArticles) {
            if (
              seed.featured &&
              seed.slug !== incoming.slug &&
              !list.some((c) => c.slug === seed.slug)
            ) {
              list.push({ ...seed, featured: false })
            }
          }
        }

        return [finalArticle, ...list]
      })

      if (previousSlug && previousSlug !== incoming.slug) {
        const wasSeed = seedArticles.some((s) => s.slug === previousSlug)
        if (wasSeed) {
          setDeletedSeedSlugs((prev) =>
            prev.includes(previousSlug) ? prev : [...prev, previousSlug]
          )
        }
      }

      if (!supabase) {
        setCloudStatus('not_configured')
        return {
          article: finalArticle,
          syncedToCloud: false,
          cloudError: 'Chưa cấu hình biến môi trường Supabase trên Vercel.',
        }
      }

      const client = supabase
      if (incoming.featured) {
        await client
          .from('articles')
          .update({ featured: false })
          .neq('slug', incoming.slug)
      }
      if (previousSlug && previousSlug !== incoming.slug) {
        await client.from('articles').delete().eq('slug', previousSlug)
      }

      const { error } = await client
        .from('articles')
        .upsert(articleToRow(finalArticle), { onConflict: 'slug' })

      if (error) {
        setCloudStatus('error')
        setCloudError(error.message)
        return {
          article: finalArticle,
          syncedToCloud: false,
          cloudError: error.message,
        }
      }

      setCloudStatus('connected')
      setCloudError(null)
      return {
        article: finalArticle,
        syncedToCloud: true,
      }
    },
    []
  )

  const deleteArticle = useCallback((slug: string) => {
    setCustomArticles((prev) => prev.filter((a) => a.slug !== slug))
    if (seedArticles.some((s) => s.slug === slug)) {
      setDeletedSeedSlugs((prev) => (prev.includes(slug) ? prev : [...prev, slug]))
    }
    if (supabase) {
      void supabase.from('articles').delete().eq('slug', slug)
    }
  }, [])

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        customArticles,
        deletedSeedSlugs,
      },
      null,
      2
    )
  }, [customArticles, deletedSeedSlugs])

  const importBackupJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson)
      if (parsed && Array.isArray(parsed.customArticles)) {
        const imported = parsed.customArticles as Article[]
        setCustomArticles(imported)
        if (Array.isArray(parsed.deletedSeedSlugs)) {
          setDeletedSeedSlugs(parsed.deletedSeedSlugs)
        }
        if (supabase && imported.length > 0) {
          void supabase
            .from('articles')
            .upsert(imported.map(articleToRow), { onConflict: 'slug' })
        }
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])

  const value = useMemo<ArticlesContextValue>(
    () => ({
      allArticles,
      publishedArticles,
      isCloudSynced: cloudStatus === 'connected',
      cloudStatus,
      cloudError,
      saveArticle,
      deleteArticle,
      exportBackupJson,
      importBackupJson,
      getNextIndex,
    }),
    [
      allArticles,
      publishedArticles,
      cloudStatus,
      cloudError,
      saveArticle,
      deleteArticle,
      exportBackupJson,
      importBackupJson,
      getNextIndex,
    ]
  )

  return <ArticlesContext.Provider value={value}>{children}</ArticlesContext.Provider>
}

export function useArticles() {
  const ctx = useContext(ArticlesContext)
  if (!ctx) {
    throw new Error('useArticles must be used within an ArticlesProvider')
  }
  return ctx
}
