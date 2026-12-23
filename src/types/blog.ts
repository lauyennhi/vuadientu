export type Language = 'vi' | 'en'

export type CategoryId = 'all' | 'philosophy' | 'psychology' | 'essays' | 'fiction'

export type ArticleCategory = Exclude<CategoryId, 'all'>

export interface Localized<T> {
  vi: T
  en: T
}

export type ArticleBlock =
  | {
      type: 'heading'
      id: string
      numeral: string
      text: Localized<string>
    }
  | {
      type: 'paragraph'
      lead?: boolean
      text: Localized<string>
    }
  | {
      type: 'pullquote'
      text: Localized<string>
      attribution?: Localized<string>
    }
  | {
      type: 'callout'
      icon: 'note' | 'quote' | 'spark' | 'archive'
      label: Localized<string>
      text: Localized<string>
    }
  | {
      type: 'list'
      items: Localized<string>[]
    }
  | {
      type: 'divider'
    }

export type LineHeightOption = '1.5' | '1.8' | '2.1'
export type ContentWidthOption = 'narrow' | 'standard' | 'wide'
export type CoverMode = 'full' | 'compact' | 'medium' | 'tall'

export interface Article {
  index: string
  slug: string
  category: ArticleCategory
  date: string
  readMinutes: number
  featured?: boolean
  status?: 'published' | 'draft'
  isCustom?: boolean
  title: Localized<string>
  subtitle: Localized<string>
  reflection: Localized<string>
  excerpt: Localized<string>
  featuredQuote?: Localized<string>
  tags: Localized<string[]>
  blocks: ArticleBlock[]
  richHtml?: Localized<string>
  coverImage?: string
  coverMode?: CoverMode
  coverPosition?: number
  seriesTitle?: string
  episodeNumber?: number
  lineHeight?: LineHeightOption
  contentWidth?: ContentWidthOption
}
