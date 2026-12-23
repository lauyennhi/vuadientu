import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Download,
  Eye,
  FilePlus2,
  Heading2,
  Heading3,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  KeyRound,
  List,
  ListOrdered,
  Lock,
  LogOut,
  Minus,
  Quote,
  Redo2,
  Save,
  Sparkles,
  Strikethrough,
  Trash2,
  Underline,
  Undo2,
  Upload,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { PageTransition } from '../components/PageTransition'
import {
  blocksToRichHtml,
  slugifyVietnamese,
  useArticles,
} from '../context/ArticlesContext'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useMarginalia } from '../context/MarginaliaContext'
import { useRouter } from '../context/RouterContext'
import { categoriesMeta, siteContent } from '../data/siteContent'
import { uploadMediaDataUrl } from '../lib/supabase'
import type {
  Article,
  ArticleCategory,
  ContentWidthOption,
  CoverMode,
  Language,
  LineHeightOption,
} from '../types/blog'

interface StudioPageProps {
  initialEditSlug?: string
}

const FONT_FAMILIES = [
  {
    labelVi: 'Serif Văn chương (Lora)',
    labelEn: 'Literary Serif (Lora)',
    value: 'Lora, Georgia, serif',
  },
  {
    labelVi: 'Sans Hiện đại (Inter)',
    labelEn: 'Clean Sans (Inter)',
    value: 'Inter, -apple-system, sans-serif',
  },
  {
    labelVi: 'Mono Máy chữ (JetBrains)',
    labelEn: 'Typewriter Mono (JetBrains)',
    value: '"JetBrains Mono", monospace',
  },
  {
    labelVi: 'Cổ điển (Georgia)',
    labelEn: 'Classic (Georgia)',
    value: 'Georgia, "Times New Roman", serif',
  },
]

const FONT_SIZES = [
  { label: '14px', px: '14px' },
  { label: '16px', px: '16px' },
  { label: '17px', px: '17px' },
  { label: '19px', px: '19px' },
  { label: '22px', px: '22px' },
  { label: '26px', px: '26px' },
  { label: '32px', px: '32px' },
]

const INK_SHADES = [
  { labelVi: 'Đậm (#111)', labelEn: 'Deep Ink', hex: '#111111' },
  { labelVi: 'Vừa (#2C2C2A)', labelEn: 'Body Ink', hex: '#2C2C2A' },
  { labelVi: 'Nhạt (#737370)', labelEn: 'Muted Ink', hex: '#737370' },
]

function formatTodayDotDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}.${m}.${d}`
}

function stripHtmlText(html: string): string {
  if (typeof document === 'undefined') return html.replace(/<[^>]+>/g, ' ')
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim()
}

function estimateReadMinutes(htmlVi: string, htmlEn: string): number {
  const words = stripHtmlText(htmlVi || htmlEn)
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 190))
}

async function compressImageFile(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      const img = new Image()
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(dataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.84))
      }
      img.onerror = () => resolve(dataUrl)
      img.src = dataUrl
    }
    reader.onerror = () => reject(new Error('Failed to read image'))
    reader.readAsDataURL(file)
  })
}

export function StudioPage({ initialEditSlug }: StudioPageProps) {
  const { isAuthor, openLoginModal, logout, updatePasscode } = useAuth()
  const { lang } = useLanguage()
  const { navigate } = useRouter()
  const {
    allArticles,
    cloudStatus,
    cloudError,
    saveArticle,
    deleteArticle,
    exportBackupJson,
    importBackupJson,
    getNextIndex,
  } = useArticles()
  const {
    notes: marginaliaNotes,
    pendingCount: pendingMarginaliaCount,
    approveNote,
    deleteNote,
  } = useMarginalia()

  const initialArticle = initialEditSlug
    ? allArticles.find((a) => a.slug === initialEditSlug)
    : undefined

  // Currently edited article slug (undefined = brand new post)
  const [editingOriginalSlug, setEditingOriginalSlug] = useState<string | undefined>(
    initialArticle?.slug
  )
  const editorLang: Language = 'vi'

  // Metadata fields
  const [indexCode, setIndexCode] = useState<string>(
    () => initialArticle?.index ?? getNextIndex()
  )
  const [category, setCategory] = useState<ArticleCategory>(
    () => initialArticle?.category ?? 'essays'
  )
  const [dateStr, setDateStr] = useState<string>(
    () => initialArticle?.date ?? formatTodayDotDate()
  )
  const [featured, setFeatured] = useState<boolean>(
    () => Boolean(initialArticle?.featured)
  )
  const [coverImage, setCoverImage] = useState<string>(
    () => initialArticle?.coverImage ?? ''
  )
  const [coverMode, setCoverMode] = useState<CoverMode>(
    () => initialArticle?.coverMode ?? 'full'
  )
  const [coverPosition, setCoverPosition] = useState<number>(
    () => initialArticle?.coverPosition ?? 50
  )
  const [lineHeight, setLineHeight] = useState<LineHeightOption>(
    () => initialArticle?.lineHeight ?? '1.8'
  )
  const [contentWidth, setContentWidth] = useState<ContentWidthOption>(
    () => initialArticle?.contentWidth ?? 'standard'
  )
  const [seriesTitle, setSeriesTitle] = useState<string>(
    () => initialArticle?.seriesTitle ?? ''
  )
  const [episodeNumber, setEpisodeNumber] = useState<string>(() =>
    initialArticle?.episodeNumber ? String(initialArticle.episodeNumber) : ''
  )

  const existingSeriesList = (() => {
    const map = new Map<string, number>()
    for (const art of allArticles) {
      const s = art.seriesTitle?.trim()
      if (!s) continue
      const ep = art.episodeNumber ?? 0
      map.set(s, Math.max(map.get(s) ?? 0, ep))
    }
    return Array.from(map.entries()).map(([name, maxEp]) => ({ name, maxEp }))
  })()

  // Bilingual text metadata
  const [titleVi, setTitleVi] = useState(() => initialArticle?.title.vi ?? '')
  const [titleEn, setTitleEn] = useState(() => initialArticle?.title.en ?? '')
  const [subtitleVi, setSubtitleVi] = useState(() => initialArticle?.subtitle.vi ?? '')
  const [subtitleEn, setSubtitleEn] = useState(() => initialArticle?.subtitle.en ?? '')
  const [reflectionVi, setReflectionVi] = useState(
    () => initialArticle?.reflection.vi ?? ''
  )
  const [reflectionEn, setReflectionEn] = useState(
    () => initialArticle?.reflection.en ?? ''
  )
  const [tagsVi, setTagsVi] = useState(
    () => initialArticle?.tags.vi.join(', ') ?? ''
  )
  const [tagsEn, setTagsEn] = useState(
    () => initialArticle?.tags.en.join(', ') ?? ''
  )

  // Bilingual rich HTML content
  const [htmlVi, setHtmlVi] = useState(() =>
    initialArticle ? blocksToRichHtml(initialArticle, 'vi') : ''
  )
  const [htmlEn, setHtmlEn] = useState(() =>
    initialArticle ? blocksToRichHtml(initialArticle, 'en') : ''
  )

  // UI feedback states
  const [saveBanner, setSaveBanner] = useState<string | null>(null)
  const [showImageDialog, setShowImageDialog] = useState(false)
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [imageCaptionInput, setImageCaptionInput] = useState('')
  const [imageWidthChoice, setImageWidthChoice] = useState<'100%' | '75%' | '50%'>('100%')

  // Passcode change panel
  const [showPasscodePanel, setShowPasscodePanel] = useState(false)
  const [oldPassInput, setOldPassInput] = useState('')
  const [newPassInput, setNewPassInput] = useState('')
  const [passStatus, setPassStatus] = useState<string | null>(null)

  const editorRef = useRef<HTMLDivElement>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const inlineImageInputRef = useRef<HTMLInputElement>(null)
  const coverImageInputRef = useRef<HTMLInputElement>(null)
  const backupImportRef = useRef<HTMLInputElement>(null)

  // Active inline format states for toolbar highlight
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
  })

  // Populate contentEditable DOM on initial mount when editing an existing article
  useEffect(() => {
    if (editorRef.current && htmlVi) {
      editorRef.current.innerHTML = htmlVi
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Continuously track text selection on iOS/iPadOS (where touch handles don't fire mouseup/keyup)
  useEffect(() => {
    const handleSelectionChange = () => {
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0 || !editorRef.current) return
      if (
        editorRef.current.contains(sel.anchorNode) ||
        editorRef.current.contains(sel.focusNode)
      ) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange()
        try {
          setActiveFormats({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            strikeThrough: document.queryCommandState('strikeThrough'),
          })
        } catch {
          // Ignore browsers that throw on queryCommandState
        }
      }
    }

    document.addEventListener('selectionchange', handleSelectionChange)
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange)
    }
  }, [])

  // Load article into form when selecting an existing post
  const loadArticleIntoEditor = (article: Article) => {
    setEditingOriginalSlug(article.slug)
    setIndexCode(article.index)
    setCategory(article.category)
    setDateStr(article.date)
    setFeatured(Boolean(article.featured))
    setCoverImage(article.coverImage ?? '')
    setCoverMode(article.coverMode ?? 'full')
    setCoverPosition(article.coverPosition ?? 50)
    setLineHeight(article.lineHeight ?? '1.8')
    setContentWidth(article.contentWidth ?? 'standard')
    setSeriesTitle(article.seriesTitle ?? '')
    setEpisodeNumber(article.episodeNumber ? String(article.episodeNumber) : '')

    setTitleVi(article.title.vi)
    setTitleEn(article.title.en)
    setSubtitleVi(article.subtitle.vi)
    setSubtitleEn(article.subtitle.en)
    setReflectionVi(article.reflection.vi)
    setReflectionEn(article.reflection.en)
    setTagsVi(article.tags.vi.join(', '))
    setTagsEn(article.tags.en.join(', '))

    const nextVi = blocksToRichHtml(article, 'vi')
    const nextEn = blocksToRichHtml(article, 'en')
    setHtmlVi(nextVi)
    setHtmlEn(nextEn)

    if (editorRef.current) {
      editorRef.current.innerHTML = editorLang === 'vi' ? nextVi : nextEn
    }
  }

  const startNewArticle = () => {
    setEditingOriginalSlug(undefined)
    setIndexCode(getNextIndex())
    setCategory('essays')
    setDateStr(formatTodayDotDate())
    setFeatured(false)
    setCoverImage('')
    setCoverMode('full')
    setCoverPosition(50)
    setLineHeight('1.8')
    setContentWidth('standard')
    setSeriesTitle('')
    setEpisodeNumber('')
    setTitleVi('')
    setTitleEn('')
    setSubtitleVi('')
    setSubtitleEn('')
    setReflectionVi('')
    setReflectionEn('')
    setTagsVi('')
    setTagsEn('')
    setHtmlVi('')
    setHtmlEn('')
    if (editorRef.current) {
      editorRef.current.innerHTML = ''
    }
  }

  const syncCanvasToState = () => {
    const currentHtml = editorRef.current?.innerHTML ?? ''
    if (editorLang === 'vi') {
      setHtmlVi(currentHtml)
    } else {
      setHtmlEn(currentHtml)
    }
  }

  const rememberSelection = () => {
    const sel = window.getSelection()
    if (
      sel &&
      sel.rangeCount > 0 &&
      editorRef.current &&
      (editorRef.current.contains(sel.anchorNode) ||
        editorRef.current.contains(sel.focusNode))
    ) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange()
    }
  }

  const restoreSelection = () => {
    const editor = editorRef.current
    if (!editor) return
    editor.focus({ preventScroll: true })
    const sel = window.getSelection()
    if (sel && savedRangeRef.current) {
      try {
        sel.removeAllRanges()
        sel.addRange(savedRangeRef.current)
      } catch {
        // Ignore detached range errors
      }
    }
  }

  const execFormat = (command: string, value?: string) => {
    restoreSelection()
    const useCss = !['bold', 'italic', 'underline', 'strikeThrough'].includes(command)
    try {
      document.execCommand('styleWithCSS', false, useCss ? 'true' : 'false')
    } catch {
      // Ignore on browsers that don't support styleWithCSS
    }
    document.execCommand(command, false, value)
    syncCanvasToState()
    rememberSelection()
    try {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
      })
    } catch {
      // Ignore
    }
  }

  const applyCustomFontSize = (px: string) => {
    restoreSelection()
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return

    if (sel.isCollapsed) {
      // Insert styled span ready to type
      document.execCommand(
        'insertHTML',
        false,
        `<span style="font-size: ${px};">&#8203;</span>`
      )
    } else {
      document.execCommand('styleWithCSS', false, 'true')
      document.execCommand('fontSize', false, '7')
      if (editorRef.current) {
        const spans = editorRef.current.querySelectorAll(
          'font[size="7"], span[style*="xxx-large"], span[style*="-webkit-xxx-large"]'
        )
        spans.forEach((el) => {
          if (el instanceof HTMLElement) {
            if (el.tagName === 'FONT') {
              const span = document.createElement('span')
              span.style.fontSize = px
              span.innerHTML = el.innerHTML
              el.replaceWith(span)
            } else {
              el.style.fontSize = px
            }
          }
        })
      }
    }
    syncCanvasToState()
    rememberSelection()
  }

  const insertHtmlAtCursor = (htmlSnippet: string) => {
    restoreSelection()
    document.execCommand('insertHTML', false, htmlSnippet)
    syncCanvasToState()
    rememberSelection()
  }

  const insertCalloutBlock = () => {
    const label = editorLang === 'vi' ? 'GHI CHÚ SUY NGẪM' : 'EDITORIAL NOTE'
    const body =
      editorLang === 'vi'
        ? 'Viết ghi chú đóng khung kiểu Notion tại đây...'
        : 'Write your Notion-style callout reflection here...'
    insertHtmlAtCursor(
      `<div class="editor-callout"><strong>${label}</strong><p>${body}</p></div><p><br/></p>`
    )
  }

  const insertPullQuoteBlock = () => {
    const quote =
      editorLang === 'vi'
        ? '“Một câu trích dẫn tâm đắc được đặt riêng trong khoảng lặng...”'
        : '“A quiet pull-quote set apart in italicized serif...”'
    insertHtmlAtCursor(`<blockquote>${quote}</blockquote><p><br/></p>`)
  }

  const insertFigureImage = (src: string, caption: string, widthPct: string) => {
    const cleanCaption = caption.trim()
    const figCapHtml = cleanCaption
      ? `<figcaption>${cleanCaption}</figcaption>`
      : ''
    const figureHtml = `<figure style="text-align:center;"><img src="${src}" alt="${
      cleanCaption || 'Article image'
    }" style="width:${widthPct}; max-width:100%; height:auto; margin:0 auto;" />${figCapHtml}</figure><p><br/></p>`
    insertHtmlAtCursor(figureHtml)
  }

  const handleInlineImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file)
      const uploadedUrl = await uploadMediaDataUrl(dataUrl, 'inline')
      insertFigureImage(uploadedUrl || dataUrl, imageCaptionInput, imageWidthChoice)
      setImageCaptionInput('')
      setImageUrlInput('')
      setShowImageDialog(false)
    } finally {
      e.target.value = ''
    }
  }

  const handleInsertImageUrl = () => {
    if (!imageUrlInput.trim()) return
    insertFigureImage(imageUrlInput.trim(), imageCaptionInput, imageWidthChoice)
    setImageUrlInput('')
    setImageCaptionInput('')
    setShowImageDialog(false)
  }

  const handleCoverFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file, 1400)
      const uploadedUrl = await uploadMediaDataUrl(dataUrl, 'covers')
      setCoverImage(uploadedUrl || dataUrl)
    } finally {
      e.target.value = ''
    }
  }

  const handleSave = async (targetStatus: 'published' | 'draft', openAfterSave = false) => {
    const latestCanvas = editorRef.current?.innerHTML ?? ''
    const rawVi = latestCanvas
    const rawEn = htmlEn || latestCanvas

    // Fallback smoothly between VI and EN so single-language writing works immediately!
    const finalTitleVi = titleVi.trim() || titleEn.trim() || 'Trang viết chưa đặt tên'
    const finalTitleEn = titleEn.trim() || finalTitleVi

    const finalSubVi = subtitleVi.trim() || subtitleEn.trim()
    const finalSubEn = subtitleEn.trim() || finalSubVi

    const finalBodyVi = rawVi.trim() || rawEn.trim() || '<p></p>'
    const finalBodyEn = rawEn.trim() || finalBodyVi

    const plainVi = stripHtmlText(finalBodyVi)
    const plainEn = stripHtmlText(finalBodyEn)

    const autoExcerptVi =
      plainVi.slice(0, 230) + (plainVi.length > 230 ? '...' : '') || finalSubVi
    const autoExcerptEn =
      plainEn.slice(0, 230) + (plainEn.length > 230 ? '...' : '') || finalSubEn

    const finalRefVi =
      reflectionVi.trim() ||
      finalSubVi ||
      plainVi.slice(0, 120) + (plainVi.length > 120 ? '...' : '')
    const finalRefEn =
      reflectionEn.trim() ||
      finalSubEn ||
      plainEn.slice(0, 120) + (plainEn.length > 120 ? '...' : '')

    const slug =
      editingOriginalSlug || slugifyVietnamese(finalTitleVi || finalTitleEn)

    const parsedTagsVi = tagsVi
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const parsedTagsEn = tagsEn
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const articleObj: Article = {
      index: indexCode.trim() || getNextIndex(),
      slug,
      category,
      date: dateStr.trim() || formatTodayDotDate(),
      readMinutes: estimateReadMinutes(finalBodyVi, finalBodyEn),
      featured,
      status: targetStatus,
      isCustom: true,
      title: { vi: finalTitleVi, en: finalTitleEn },
      subtitle: { vi: finalSubVi, en: finalSubEn },
      reflection: { vi: finalRefVi, en: finalRefEn },
      excerpt: { vi: autoExcerptVi, en: autoExcerptEn },
      tags: {
        vi: parsedTagsVi.length > 0 ? parsedTagsVi : ['Tản văn'],
        en: parsedTagsEn.length > 0 ? parsedTagsEn : parsedTagsVi.length > 0 ? parsedTagsVi : ['Essay'],
      },
      blocks: [],
      richHtml: {
        vi: finalBodyVi,
        en: finalBodyEn,
      },
      coverImage: coverImage || undefined,
      coverMode,
      coverPosition,
      seriesTitle: seriesTitle.trim() || undefined,
      episodeNumber:
        Number.parseInt(episodeNumber, 10) > 0
          ? Number.parseInt(episodeNumber, 10)
          : undefined,
      lineHeight,
      contentWidth,
    }

    const result = await saveArticle(articleObj, editingOriginalSlug)
    setEditingOriginalSlug(slug)
    setHtmlVi(finalBodyVi)
    setHtmlEn(finalBodyEn)

    if (result.syncedToCloud) {
      setSaveBanner(
        targetStatus === 'published'
          ? 'Đã xuất bản lên trang đọc và đồng bộ Supabase!'
          : 'Đã lưu bản nháp lên Supabase!'
      )
    } else {
      setSaveBanner(
        `Đã lưu tạm trên trình duyệt này (chưa lên Supabase: ${result.cloudError || 'kiểm tra kết nối Supabase'})`
      )
    }
    window.setTimeout(() => setSaveBanner(null), 5000)

    if (openAfterSave) {
      navigate(`/blog/${slug}`)
    }
  }

  const handleDeleteCurrent = () => {
    if (!editingOriginalSlug) return
    const ok = window.confirm(
      lang === 'vi'
        ? 'Bạn có chắc muốn xóa bài viết này khỏi kho lưu trữ?'
        : 'Delete this writing from the archive?'
    )
    if (!ok) return
    deleteArticle(editingOriginalSlug)
    startNewArticle()
  }

  const handleDownloadBackup = () => {
    const json = exportBackupJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `write-to-awake-backup-${formatTodayDotDate()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importBackupJson(String(reader.result || ''))
      setSaveBanner(
        ok
          ? lang === 'vi'
            ? 'Đã khôi phục dữ liệu bài viết thành công.'
            : 'Backup restored successfully.'
          : lang === 'vi'
            ? 'Tệp sao lưu không hợp lệ.'
            : 'Invalid backup file.'
      )
      window.setTimeout(() => setSaveBanner(null), 3200)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handlePasscodeUpdate = () => {
    const ok = updatePasscode(oldPassInput, newPassInput)
    if (ok) {
      setPassStatus(
        lang === 'vi'
          ? 'Đã cập nhật mã khóa tác giả mới.'
          : 'Author passcode updated.'
      )
      setOldPassInput('')
      setNewPassInput('')
    } else {
      setPassStatus(
        lang === 'vi'
          ? 'Mã khóa hiện tại chưa đúng hoặc mã mới dưới 4 ký tự.'
          : 'Current passcode invalid or new passcode shorter than 4 chars.'
      )
    }
  }

  // Restricted state if an unauthenticated visitor hits /studio directly
  if (!isAuthor) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-xl px-5 py-24 text-center sm:px-8">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink-primary">
            <Lock className="h-4 w-4" strokeWidth={1.6} />
          </div>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            {lang === 'vi' ? 'PHÒNG VIẾT RIÊNG TƯ' : 'PRIVATE WRITING STUDIO'}
          </p>
          <h1 className="mt-2 font-serif text-[30px] font-normal text-ink-primary">
            {lang === 'vi'
              ? 'Khu vực dành riêng cho tác giả'
              : 'Author authentication required'}
          </h1>
          <p className="mt-3 text-[15.5px] leading-[1.75] text-ink-body">
            {lang === 'vi'
              ? 'Độc giả chỉ nhìn thấy các trang đọc công khai. Vui lòng đăng nhập bằng mã khóa tác giả để mở trình soạn thảo bài viết.'
              : 'Readers only see the public literary journal. Sign in with your author passcode to open the writing studio.'}
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              id="studio-unlock-btn"
              type="button"
              onClick={openLoginModal}
              className="cursor-pointer rounded-md border border-ink-primary bg-ink-primary px-5 py-2.5 text-[14px] font-medium text-paper transition-colors hover:bg-ink-body"
            >
              {lang === 'vi' ? 'Đăng nhập tác giả' : 'Author Sign In'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="ink-underline cursor-pointer text-[14px] text-ink-muted hover:text-ink-primary"
            >
              {lang === 'vi' ? 'Về trang chủ' : 'Return Home'}
            </button>
          </div>
        </div>
      </PageTransition>
    )
  }

  const canvasMaxWidthClass =
    contentWidth === 'narrow'
      ? 'max-w-[54ch]'
      : contentWidth === 'wide'
        ? 'max-w-[78ch]'
        : 'max-w-[65ch]'

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-8 sm:pt-12">
        {/* Top Author Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              <span className="inline-block h-2 w-2 rounded-full bg-ink-primary" />
              <span>
                {lang === 'vi'
                  ? 'PHÒNG VIẾT TÁC GIẢ · CHỈ MÌNH BẠN THẤY'
                  : 'AUTHOR WRITING STUDIO · PRIVATE VIEW'}
              </span>
            </div>
            <h1 className="mt-1.5 font-serif text-[28px] font-normal tracking-[-0.02em] text-ink-primary sm:text-[34px]">
              {editingOriginalSlug
                ? 'Chỉnh sửa trang viết'
                : 'Soạn trang viết mới'}
            </h1>
            <div className="mt-1.5 text-[12px] text-ink-muted">
              {cloudStatus === 'connected' ? (
                <span>● Supabase đã kết nối — bài viết lưu chung cho mọi thiết bị</span>
              ) : cloudStatus === 'error' ? (
                <span className="text-ink-primary">
                  ⚠ Lỗi Supabase ({cloudError}) — kiểm tra lại file schema.sql trên Supabase
                </span>
              ) : (
                <span className="text-ink-primary">
                  ○ Chưa cấu hình Supabase trên Vercel — bài viết hiện chỉ lưu trên trình duyệt này
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="studio-new-post-btn"
              type="button"
              onClick={startNewArticle}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-paper px-3 py-2 text-[13px] text-ink-primary transition-colors hover:bg-surface"
            >
              <FilePlus2 className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{lang === 'vi' ? 'Bài mới' : 'New Post'}</span>
            </button>

            <button
              id="studio-save-draft-btn"
              type="button"
              onClick={() => handleSave('draft', false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-surface px-3.5 py-2 text-[13px] font-medium text-ink-primary transition-colors hover:border-ink-primary/40"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{lang === 'vi' ? 'Lưu nháp' : 'Save Draft'}</span>
            </button>

            <button
              id="studio-publish-btn"
              type="button"
              onClick={() => handleSave('published', false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-ink-primary bg-ink-primary px-4 py-2 text-[13px] font-medium text-paper transition-colors hover:bg-ink-body"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{lang === 'vi' ? 'Xuất bản bài viết' : 'Publish'}</span>
            </button>

            {editingOriginalSlug ? (
              <button
                id="studio-view-article-btn"
                type="button"
                onClick={() => handleSave('published', true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-paper px-3 py-2 text-[13px] text-ink-primary transition-colors hover:bg-surface"
                title={lang === 'vi' ? 'Xuất bản & Xem như độc giả' : 'Publish & View'}
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>{lang === 'vi' ? 'Xem bài' : 'View'}</span>
              </button>
            ) : null}

            <button
              id="studio-logout-btn"
              type="button"
              onClick={() => {
                logout()
                navigate('/')
              }}
              title={
                lang === 'vi'
                  ? 'Đăng xuất (chuyển sang chế độ Độc giả)'
                  : 'Sign out to Reader view'
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-paper px-3 py-2 text-[13px] text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="hidden sm:inline">
                {lang === 'vi' ? 'Chế độ Độc giả' : 'Reader View'}
              </span>
            </button>
          </div>
        </div>

        {/* Save confirmation banner */}
        {saveBanner ? (
          <div
            id="studio-save-banner"
            className="mt-4 flex items-center justify-between rounded-md border border-ink-primary bg-surface px-4 py-2.5 font-mono text-[12px] text-ink-primary"
          >
            <span>✓ {saveBanner}</span>
            {editingOriginalSlug ? (
              <button
                type="button"
                onClick={() => navigate(`/blog/${editingOriginalSlug}`)}
                className="ink-underline cursor-pointer font-medium"
              >
                {lang === 'vi' ? 'Mở trang bài viết →' : 'Open published page →'}
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Main 2-Column Studio Workspace: Left Archive Rail + Right Rich Editor */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[250px_1fr] lg:gap-10">
          {/* Left Rail: All Posts & Drafts + Backup/Passcode */}
          <aside className="space-y-6">
            <div>
              <div className="mb-2.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                <span>
                  {lang === 'vi' ? 'DANH SÁCH BÀI VIẾT' : 'WRITINGS'} ({allArticles.length})
                </span>
              </div>

              <div className="editorial-scroll max-h-[420px] divide-y divide-hairline overflow-y-auto rounded-md border border-hairline bg-paper">
                {allArticles.length === 0 ? (
                  <div className="px-4 py-7 text-center text-[13px] leading-[1.65] text-ink-muted">
                    {lang === 'vi'
                      ? 'Chưa có bài viết nào. Hãy đặt bút viết trang đầu tiên ở khung bên phải nhé.'
                      : 'No writings yet. Begin composing your first page on the right.'}
                  </div>
                ) : (
                  allArticles.map((item) => {
                    const active = editingOriginalSlug === item.slug
                    const isDraft = item.status === 'draft'
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => loadArticleIntoEditor(item)}
                        className={`block w-full cursor-pointer px-3.5 py-3 text-left transition-colors ${
                          active ? 'bg-surface' : 'hover:bg-surface/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                          <span>
                            {item.index} · {item.date}
                          </span>
                          {isDraft ? (
                            <span className="rounded border border-ink-primary px-1.5 py-0.2 text-[9.5px] text-ink-primary">
                              {lang === 'vi' ? 'NHÁP' : 'DRAFT'}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 line-clamp-2 font-serif text-[14px] font-medium leading-[1.38] text-ink-primary">
                          {item.title[lang]}
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            {/* Marginalia Moderation Queue */}
            <div>
              <div className="mb-2.5 flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                <span>GHI CHÚ BÊN LỀ ({marginaliaNotes.length})</span>
                {pendingMarginaliaCount > 0 ? (
                  <span className="rounded bg-ink-primary px-1.5 py-0.5 text-[9.5px] text-paper">
                    {pendingMarginaliaCount} CHỜ DUYỆT
                  </span>
                ) : null}
              </div>

              <div className="editorial-scroll max-h-[340px] divide-y divide-hairline overflow-y-auto rounded-md border border-hairline bg-paper">
                {marginaliaNotes.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[12.5px] leading-[1.6] text-ink-muted">
                    Chưa có ghi chú bên lề nào từ người đọc.
                  </div>
                ) : (
                  marginaliaNotes.map((m) => (
                    <div key={m.id} className="space-y-2 p-3.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-2 text-[10.5px] text-ink-muted">
                        <span className="truncate font-medium text-ink-primary">
                          {m.authorName}
                        </span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] uppercase ${
                            m.status === 'approved'
                              ? 'bg-surface text-ink-muted'
                              : 'border border-ink-primary text-ink-primary'
                          }`}
                        >
                          {m.status === 'approved' ? 'Đã hiện' : 'Chờ duyệt'}
                        </span>
                      </div>

                      <div className="line-clamp-2 border-l-2 border-hairline pl-2 text-[11.5px] italic text-ink-muted">
                        “{m.selectedText}”
                      </div>

                      <p className="leading-relaxed text-ink-body">{m.note}</p>

                      <div className="flex items-center gap-2 pt-1">
                        {m.status === 'pending' ? (
                          <button
                            id={`approve-marginalia-${m.id}`}
                            type="button"
                            onClick={() => approveNote(m.id)}
                            className="cursor-pointer rounded bg-ink-primary px-2.5 py-1 text-[11px] font-medium text-paper hover:bg-ink-body"
                          >
                            Duyệt hiện lên lề
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => deleteNote(m.id)}
                          className="cursor-pointer rounded border border-hairline px-2 py-1 text-[11px] text-ink-muted hover:border-ink-primary hover:text-ink-primary"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Backup & Security Tools */}
            <div className="space-y-2.5 rounded-md border border-hairline bg-surface p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                {lang === 'vi' ? 'SAO LƯU & BẢO MẬT' : 'BACKUP & SECURITY'}
              </div>

              <button
                type="button"
                onClick={handleDownloadBackup}
                className="flex w-full cursor-pointer items-center gap-2 rounded border border-hairline bg-paper px-3 py-1.5 text-left text-[12.5px] text-ink-primary transition-colors hover:border-ink-primary/40"
              >
                <Download className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.6} />
                <span>{lang === 'vi' ? 'Tải tệp sao lưu (.json)' : 'Export JSON backup'}</span>
              </button>

              <button
                type="button"
                onClick={() => backupImportRef.current?.click()}
                className="flex w-full cursor-pointer items-center gap-2 rounded border border-hairline bg-paper px-3 py-1.5 text-left text-[12.5px] text-ink-primary transition-colors hover:border-ink-primary/40"
              >
                <Upload className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.6} />
                <span>{lang === 'vi' ? 'Khôi phục từ tệp' : 'Import JSON backup'}</span>
              </button>
              <input
                ref={backupImportRef}
                type="file"
                accept="application/json"
                onChange={handleImportBackup}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => setShowPasscodePanel((p) => !p)}
                className="flex w-full cursor-pointer items-center gap-2 rounded border border-hairline bg-paper px-3 py-1.5 text-left text-[12.5px] text-ink-primary transition-colors hover:border-ink-primary/40"
              >
                <KeyRound className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.6} />
                <span>{lang === 'vi' ? 'Đổi mật khẩu tác giả' : 'Change passcode'}</span>
              </button>

              {showPasscodePanel ? (
                <div className="mt-2 space-y-2 border-t border-hairline pt-2.5">
                  <input
                    type="password"
                    value={oldPassInput}
                    onChange={(e) => setOldPassInput(e.target.value)}
                    placeholder={lang === 'vi' ? 'Mật khẩu hiện tại' : 'Current passcode'}
                    className="w-full rounded border border-hairline bg-paper px-2.5 py-1.5 text-[12.5px] text-ink-primary"
                  />
                  <input
                    type="password"
                    value={newPassInput}
                    onChange={(e) => setNewPassInput(e.target.value)}
                    placeholder={lang === 'vi' ? 'Mật khẩu mới (≥4 ký tự)' : 'New passcode'}
                    className="w-full rounded border border-hairline bg-paper px-2.5 py-1.5 text-[12.5px] text-ink-primary"
                  />
                  <button
                    type="button"
                    onClick={handlePasscodeUpdate}
                    className="w-full cursor-pointer rounded bg-ink-primary px-2.5 py-1.5 font-mono text-[11px] uppercase text-paper"
                  >
                    {lang === 'vi' ? 'Lưu mật khẩu' : 'Update'}
                  </button>
                  {passStatus ? (
                    <p className="font-mono text-[10.5px] text-ink-body">{passStatus}</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </aside>

          {/* Right Main Workspace: Metadata + Rich Formatting Toolbar + Document Canvas */}
          <div className="min-w-0 space-y-6">
            {/* Metadata & Layout Configuration Card */}
            <div className="rounded-md border border-hairline bg-surface/65 p-5">
              {/* Row 1: Category, Index, Date, Featured, Cover Image */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {lang === 'vi' ? 'CHUYÊN MỤC' : 'CATEGORY'}
                  </label>
                  <select
                    id="studio-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                    className="mt-1.5 w-full rounded border border-hairline bg-paper px-2.5 py-2 text-[13.5px] text-ink-primary focus:border-ink-primary focus:outline-none"
                  >
                    {categoriesMeta
                      .filter((c) => c.id !== 'all')
                      .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label[lang]}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {lang === 'vi' ? 'SỐ THỨ TỰ' : 'INDEX'}
                  </label>
                  <input
                    type="text"
                    value={indexCode}
                    onChange={(e) => setIndexCode(e.target.value)}
                    className="mt-1.5 w-full rounded border border-hairline bg-paper px-3 py-2 font-mono text-[13px] text-ink-primary focus:border-ink-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {lang === 'vi' ? 'NGÀY ĐĂNG' : 'DATE'}
                  </label>
                  <input
                    type="text"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    placeholder="2026.12.09"
                    className="mt-1.5 w-full rounded border border-hairline bg-paper px-3 py-2 font-mono text-[13px] text-ink-primary focus:border-ink-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-hairline bg-paper px-3 py-2 text-[13px] text-ink-primary">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="accent-ink-primary"
                    />
                    <span>{lang === 'vi' ? 'Tiêu điểm Trang chủ' : 'Featured Essay'}</span>
                  </label>
                </div>
              </div>

              {/* Row 2: Page Margin / Width & Line-Height & Cover Photo */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {lang === 'vi' ? 'CĂN LỀ KHỔ TRANG ĐỌC' : 'PAGE MARGIN / WIDTH'}
                  </label>
                  <select
                    id="studio-margin-width"
                    value={contentWidth}
                    onChange={(e) => setContentWidth(e.target.value as ContentWidthOption)}
                    className="mt-1.5 w-full rounded border border-hairline bg-paper px-2.5 py-2 text-[13px] text-ink-primary focus:border-ink-primary focus:outline-none"
                  >
                    <option value="narrow">
                      {lang === 'vi' ? 'Lề hẹp · Thơ & Tản văn (54ch)' : 'Narrow Margin (54ch)'}
                    </option>
                    <option value="standard">
                      {lang === 'vi' ? 'Tiêu chuẩn Tạp chí (65ch)' : 'Standard Journal (65ch)'}
                    </option>
                    <option value="wide">
                      {lang === 'vi' ? 'Lề rộng · Tiểu luận & Ảnh (78ch)' : 'Wide Essay & Visual (78ch)'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {lang === 'vi' ? 'GIÃN DÒNG (LINE SPACING)' : 'LINE SPACING'}
                  </label>
                  <select
                    id="studio-line-height"
                    value={lineHeight}
                    onChange={(e) => setLineHeight(e.target.value as LineHeightOption)}
                    className="mt-1.5 w-full rounded border border-hairline bg-paper px-2.5 py-2 text-[13px] text-ink-primary focus:border-ink-primary focus:outline-none"
                  >
                    <option value="1.5">
                      {lang === 'vi' ? 'Gọn gàng (1.5)' : 'Compact (1.5)'}
                    </option>
                    <option value="1.8">
                      {lang === 'vi' ? 'Thư thái tiêu chuẩn (1.8)' : 'Editorial Relaxed (1.8)'}
                    </option>
                    <option value="2.1">
                      {lang === 'vi' ? 'Thoáng rộng (2.1)' : 'Airy Literary (2.1)'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                    {lang === 'vi' ? 'ẢNH BÌA ĐẦU BÀI (TÙY CHỌN)' : 'COVER IMAGE (OPTIONAL)'}
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => coverImageInputRef.current?.click()}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded border border-hairline bg-paper px-3 py-2 text-[12.5px] text-ink-primary transition-colors hover:border-ink-primary/40"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.6} />
                      <span>
                        {coverImage
                          ? lang === 'vi'
                            ? 'Đổi ảnh bìa'
                            : 'Change Cover'
                          : lang === 'vi'
                            ? 'Tải ảnh bìa lên'
                            : 'Upload Cover'}
                      </span>
                    </button>
                    {coverImage ? (
                      <button
                        type="button"
                        onClick={() => setCoverImage('')}
                        className="cursor-pointer rounded border border-hairline bg-paper px-2.5 py-2 text-[12px] text-ink-muted hover:text-ink-primary"
                      >
                        ✕
                      </button>
                    ) : null}
                    <input
                      ref={coverImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverFileChange}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Cover Preview & Size / Vertical Position Controls */}
              {coverImage ? (
                <div className="mt-4 space-y-3 rounded-md border border-hairline bg-paper p-3">
                  <div className="overflow-hidden rounded border border-hairline bg-surface">
                    <img
                      src={coverImage}
                      alt="Cover preview"
                      style={
                        coverMode === 'full'
                          ? undefined
                          : { objectPosition: `50% ${coverPosition}%` }
                      }
                      className={
                        coverMode === 'full'
                          ? 'mx-auto max-h-80 w-full object-contain'
                          : coverMode === 'compact'
                            ? 'h-36 w-full object-cover'
                            : coverMode === 'tall'
                              ? 'h-72 w-full object-cover'
                              : 'h-52 w-full object-cover'
                      }
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                        Khung ảnh:
                      </span>
                      {(
                        [
                          { id: 'full', label: 'Nguyên ảnh' },
                          { id: 'compact', label: 'Gọn' },
                          { id: 'medium', label: 'Vừa' },
                          { id: 'tall', label: 'Cao' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCoverMode(opt.id)}
                          className={`cursor-pointer rounded border px-2.5 py-1 text-[11.5px] transition-colors ${
                            coverMode === opt.id
                              ? 'border-ink-primary bg-ink-primary text-paper'
                              : 'border-hairline bg-surface text-ink-body hover:border-ink-primary/40'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {coverMode !== 'full' ? (
                      <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:min-w-[240px]">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                          Lên / xuống:
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={coverPosition}
                          onChange={(e) =>
                            setCoverPosition(Number.parseInt(e.target.value, 10))
                          }
                          aria-label="Vị trí ảnh bìa lên xuống"
                          className="h-1.5 w-28 cursor-pointer accent-ink-primary sm:w-36"
                        />
                        <div className="flex items-center gap-1">
                          {[
                            { label: 'Trên', val: 0 },
                            { label: 'Giữa', val: 50 },
                            { label: 'Dưới', val: 100 },
                          ].map((preset) => (
                            <button
                              key={preset.val}
                              type="button"
                              onClick={() => setCoverPosition(preset.val)}
                              className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] transition-colors ${
                                coverPosition === preset.val
                                  ? 'border-ink-primary bg-ink-primary text-paper'
                                  : 'border-hairline bg-surface text-ink-muted hover:text-ink-primary'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[11.5px] text-ink-muted">
                        Hiển thị đủ 100% ảnh gốc, không bị cắt.
                      </span>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Story Series & Episode grouping (for Viết để kể) */}
              {category === 'fiction' || seriesTitle.trim() ? (
                <div className="mt-4 rounded-md border border-hairline bg-paper p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted">
                      CHIA MỤC TRUYỆN &amp; TẬP (VIẾT ĐỂ KỂ)
                    </span>
                    {seriesTitle.trim() ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSeriesTitle('')
                          setEpisodeNumber('')
                        }}
                        className="cursor-pointer font-mono text-[10.5px] text-ink-muted underline hover:text-ink-primary"
                      >
                        Bỏ khỏi bộ truyện
                      </button>
                    ) : null}
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_130px]">
                    <div>
                      <input
                        id="studio-series-title"
                        type="text"
                        value={seriesTitle}
                        onChange={(e) => setSeriesTitle(e.target.value)}
                        placeholder="Tên bộ truyện (vd: Truyện A — để trống nếu là truyện lẻ)"
                        className="w-full rounded border border-hairline bg-surface/60 px-3 py-2 text-[13.5px] text-ink-primary placeholder:text-ink-muted focus:border-ink-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <input
                        id="studio-episode-number"
                        type="number"
                        min={1}
                        value={episodeNumber}
                        onChange={(e) => setEpisodeNumber(e.target.value)}
                        placeholder="Tập số (1, 2...)"
                        className="w-full rounded border border-hairline bg-surface/60 px-3 py-2 font-mono text-[13px] text-ink-primary placeholder:text-ink-muted focus:border-ink-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {existingSeriesList.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                        Bộ truyện đã có:
                      </span>
                      {existingSeriesList.map((item) => (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => {
                            setSeriesTitle(item.name)
                            if (!episodeNumber) {
                              setEpisodeNumber(String(item.maxEp + 1))
                            }
                          }}
                          className={`cursor-pointer rounded border px-2 py-0.5 text-[11.5px] transition-colors ${
                            seriesTitle.trim() === item.name
                              ? 'border-ink-primary bg-ink-primary text-paper'
                              : 'border-hairline bg-surface text-ink-body hover:border-ink-primary/40'
                          }`}
                        >
                          {item.name} · {item.maxEp > 0 ? `${item.maxEp} tập` : 'đã có'}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Title, Subtitle, 1-line Reflection, Tags for Active Language */}
              <div className="mt-5 space-y-3.5 border-t border-hairline pt-4">
                <div>
                  <input
                    id="studio-title-input"
                    type="text"
                    value={editorLang === 'vi' ? titleVi : titleEn}
                    onChange={(e) =>
                      editorLang === 'vi'
                        ? setTitleVi(e.target.value)
                        : setTitleEn(e.target.value)
                    }
                    placeholder={
                      editorLang === 'vi'
                        ? 'Nhập tiêu đề bài viết (Tiếng Việt)...'
                        : 'Enter article title (English)...'
                    }
                    className="w-full rounded-md border border-hairline bg-paper px-4 py-3 font-serif text-[22px] font-medium text-ink-primary placeholder:text-ink-muted/60 focus:border-ink-primary focus:outline-none sm:text-[25px]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    id="studio-subtitle-input"
                    type="text"
                    value={editorLang === 'vi' ? subtitleVi : subtitleEn}
                    onChange={(e) =>
                      editorLang === 'vi'
                        ? setSubtitleVi(e.target.value)
                        : setSubtitleEn(e.target.value)
                    }
                    placeholder={
                      editorLang === 'vi'
                        ? 'Lời dẫn / phụ đề in nghiêng dưới tiêu đề...'
                        : 'Italic subtitle beneath headline...'
                    }
                    className="w-full rounded border border-hairline bg-paper px-3.5 py-2 font-serif text-[14.5px] italic text-ink-body placeholder:text-ink-muted/65 focus:border-ink-primary focus:outline-none"
                  />

                  <input
                    id="studio-tags-input"
                    type="text"
                    value={editorLang === 'vi' ? tagsVi : tagsEn}
                    onChange={(e) =>
                      editorLang === 'vi'
                        ? setTagsVi(e.target.value)
                        : setTagsEn(e.target.value)
                    }
                    placeholder={
                      editorLang === 'vi'
                        ? 'Từ khóa (phân cách bằng dấu phẩy: Tản văn, Tĩnh lặng)'
                        : 'Tags (comma separated: Stillness, Essay)'
                    }
                    className="w-full rounded border border-hairline bg-paper px-3.5 py-2 font-mono text-[12px] text-ink-body placeholder:text-ink-muted/65 focus:border-ink-primary focus:outline-none"
                  />
                </div>

                <input
                  id="studio-reflection-input"
                  type="text"
                  value={editorLang === 'vi' ? reflectionVi : reflectionEn}
                  onChange={(e) =>
                    editorLang === 'vi'
                      ? setReflectionVi(e.target.value)
                      : setReflectionEn(e.target.value)
                  }
                  placeholder={
                    editorLang === 'vi'
                      ? 'Một câu suy ngẫm ngắn hiển thị ở danh sách Trang chủ (tùy chọn)...'
                      : 'One-line reflection shown in the Home page index (optional)...'
                  }
                  className="w-full rounded border border-hairline bg-paper px-3.5 py-2 text-[13.5px] text-ink-body placeholder:text-ink-muted/65 focus:border-ink-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Sticky Rich Text Formatting Toolbar */}
            <div className="sticky top-16 z-30 rounded-t-md border border-hairline bg-paper/95 p-2.5 backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Font Family Selector */}
                <select
                  id="toolbar-font-family"
                  aria-label="Font family"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      execFormat('fontName', e.target.value)
                      e.target.value = ''
                    }
                  }}
                  className="h-8 cursor-pointer rounded border border-hairline bg-surface px-2 text-[12px] text-ink-primary focus:border-ink-primary focus:outline-none"
                >
                  <option value="" disabled>
                    {lang === 'vi' ? 'Phông chữ' : 'Font'}
                  </option>
                  {FONT_FAMILIES.map((f) => (
                    <option key={f.value} value={f.value}>
                      {lang === 'vi' ? f.labelVi : f.labelEn}
                    </option>
                  ))}
                </select>

                {/* Font Size Selector */}
                <select
                  id="toolbar-font-size"
                  aria-label="Font size"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      applyCustomFontSize(e.target.value)
                      e.target.value = ''
                    }
                  }}
                  className="h-8 cursor-pointer rounded border border-hairline bg-surface px-2 font-mono text-[11.5px] text-ink-primary focus:border-ink-primary focus:outline-none"
                >
                  <option value="" disabled>
                    {lang === 'vi' ? 'Cỡ chữ' : 'Size'}
                  </option>
                  {FONT_SIZES.map((s) => (
                    <option key={s.px} value={s.px}>
                      {s.label}
                    </option>
                  ))}
                </select>

                {/* Ink Tone (Đậm / Vừa / Nhạt) */}
                <select
                  id="toolbar-ink-tone"
                  aria-label="Ink tone"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      execFormat('foreColor', e.target.value)
                      e.target.value = ''
                    }
                  }}
                  className="h-8 cursor-pointer rounded border border-hairline bg-surface px-2 text-[12px] text-ink-primary focus:border-ink-primary focus:outline-none"
                >
                  <option value="" disabled>
                    {lang === 'vi' ? 'Độ đậm mực' : 'Ink Tone'}
                  </option>
                  {INK_SHADES.map((shade) => (
                    <option key={shade.hex} value={shade.hex}>
                      {lang === 'vi' ? shade.labelVi : shade.labelEn}
                    </option>
                  ))}
                </select>

                <span className="mx-0.5 h-5 w-[1px] bg-hairline" />

                {/* Bold / Italic / Underline / Strike */}
                <button
                  id="toolbar-bold"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={() => rememberSelection()}
                  onClick={() => execFormat('bold')}
                  title={lang === 'vi' ? 'In đậm (Ctrl+B)' : 'Bold'}
                  className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border transition-colors ${
                    activeFormats.bold
                      ? 'border-ink-primary bg-ink-primary text-paper'
                      : 'border-transparent text-ink-primary hover:border-hairline hover:bg-surface'
                  }`}
                >
                  <Bold className="h-3.5 w-3.5" strokeWidth={2} />
                </button>

                <button
                  id="toolbar-italic"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={() => rememberSelection()}
                  onClick={() => execFormat('italic')}
                  title={lang === 'vi' ? 'In nghiêng (Ctrl+I)' : 'Italic'}
                  className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border transition-colors ${
                    activeFormats.italic
                      ? 'border-ink-primary bg-ink-primary text-paper'
                      : 'border-transparent text-ink-primary hover:border-hairline hover:bg-surface'
                  }`}
                >
                  <Italic className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>

                <button
                  id="toolbar-underline"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={() => rememberSelection()}
                  onClick={() => execFormat('underline')}
                  title={lang === 'vi' ? 'Gạch chân (Ctrl+U)' : 'Underline'}
                  className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border transition-colors ${
                    activeFormats.underline
                      ? 'border-ink-primary bg-ink-primary text-paper'
                      : 'border-transparent text-ink-primary hover:border-hairline hover:bg-surface'
                  }`}
                >
                  <Underline className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onTouchStart={() => rememberSelection()}
                  onClick={() => execFormat('strikeThrough')}
                  title={lang === 'vi' ? 'Gạch ngang chữ' : 'Strikethrough'}
                  className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border transition-colors ${
                    activeFormats.strikeThrough
                      ? 'border-ink-primary bg-ink-primary text-paper'
                      : 'border-transparent text-ink-primary hover:border-hairline hover:bg-surface'
                  }`}
                >
                  <Strikethrough className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>

                <span className="mx-0.5 h-5 w-[1px] bg-hairline" />

                {/* Headings */}
                <button
                  id="toolbar-h2"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('formatBlock', 'H2')}
                  title={lang === 'vi' ? 'Đề mục lớn H2 ( tự tạo Mục lục )' : 'Section Heading H2'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <Heading2 className="h-4 w-4" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('formatBlock', 'H3')}
                  title={lang === 'vi' ? 'Đề mục nhỏ H3' : 'Subheading H3'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <Heading3 className="h-4 w-4" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('formatBlock', 'P')}
                  title={lang === 'vi' ? 'Đoạn văn thường' : 'Normal Paragraph'}
                  className="inline-flex h-8 cursor-pointer items-center justify-center rounded border border-transparent px-2 font-mono text-[11px] text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  ¶
                </button>

                <span className="mx-0.5 h-5 w-[1px] bg-hairline" />

                {/* Alignment & Margin Indentation: Trái / Giữa / Phải / Đều 2 bên / Thụt lề */}
                <button
                  id="toolbar-align-left"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('justifyLeft')}
                  title={lang === 'vi' ? 'Căn trái' : 'Align Left'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <AlignLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  id="toolbar-align-center"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('justifyCenter')}
                  title={lang === 'vi' ? 'Căn giữa' : 'Align Center'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <AlignCenter className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  id="toolbar-align-right"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('justifyRight')}
                  title={lang === 'vi' ? 'Căn phải' : 'Align Right'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <AlignRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  id="toolbar-align-justify"
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('justifyFull')}
                  title={lang === 'vi' ? 'Căn đều hai lề' : 'Justify'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <AlignJustify className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('indent')}
                  title={lang === 'vi' ? 'Thụt lề vào' : 'Increase Indent'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <IndentIncrease className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('outdent')}
                  title={lang === 'vi' ? 'Lùi lề ra' : 'Decrease Indent'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <IndentDecrease className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <span className="mx-0.5 h-5 w-[1px] bg-hairline" />

                {/* Lists, Pull-Quote, Notion Callout, Divider, Image Upload */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('insertUnorderedList')}
                  title={lang === 'vi' ? 'Danh sách chấm' : 'Bulleted List'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <List className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('insertOrderedList')}
                  title={lang === 'vi' ? 'Danh sách đánh số' : 'Numbered List'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <ListOrdered className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={insertPullQuoteBlock}
                  title={lang === 'vi' ? 'Chèn trích dẫn chữ nghiêng' : 'Insert Pull-Quote'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <Quote className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={insertCalloutBlock}
                  title={lang === 'vi' ? 'Chèn hộp ghi chú Notion' : 'Insert Notion Callout'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insertHtmlAtCursor('<hr/><p><br/></p>')}
                  title={lang === 'vi' ? 'Đường kẻ ngăn đoạn' : 'Horizontal Divider'}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-primary hover:border-hairline hover:bg-surface"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                {/* Insert Image Button */}
                <button
                  id="toolbar-insert-image"
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    rememberSelection()
                  }}
                  onClick={() => setShowImageDialog((prev) => !prev)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded border border-hairline bg-surface px-2.5 text-[12px] font-medium text-ink-primary transition-colors hover:border-ink-primary/50"
                >
                  <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{lang === 'vi' ? 'Chèn ảnh' : 'Image'}</span>
                </button>

                <span className="mx-0.5 h-5 w-[1px] bg-hairline" />

                {/* Undo / Redo */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('undo')}
                  title="Undo"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-muted hover:border-hairline hover:bg-surface hover:text-ink-primary"
                >
                  <Undo2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execFormat('redo')}
                  title="Redo"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-transparent text-ink-muted hover:border-hairline hover:bg-surface hover:text-ink-primary"
                >
                  <Redo2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>
              </div>

              {/* Expandable Image Upload / URL Popover */}
              {showImageDialog ? (
                <div className="mt-2.5 rounded-md border border-hairline bg-surface p-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                        {lang === 'vi' ? '1. CHỌN KHỔ ẢNH' : '1. IMAGE WIDTH'}
                      </label>
                      <div className="mt-1.5 flex gap-1.5 font-mono text-[11px]">
                        {(['100%', '75%', '50%'] as const).map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setImageWidthChoice(w)}
                            className={`cursor-pointer rounded border px-2.5 py-1 ${
                              imageWidthChoice === w
                                ? 'border-ink-primary bg-ink-primary text-paper'
                                : 'border-hairline bg-paper text-ink-body'
                            }`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                        {lang === 'vi' ? '2. CHÚ THÍCH DƯỚI ẢNH (TÙY CHỌN)' : '2. CAPTION (OPTIONAL)'}
                      </label>
                      <input
                        type="text"
                        value={imageCaptionInput}
                        onChange={(e) => setImageCaptionInput(e.target.value)}
                        placeholder={
                          lang === 'vi'
                            ? 'Ví dụ: Buổi sớm mùa thu bên khung cửa...'
                            : 'e.g. Morning light across the desk...'
                        }
                        className="mt-1.5 w-full rounded border border-hairline bg-paper px-3 py-1.5 text-[13px] text-ink-primary focus:border-ink-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-hairline pt-3">
                    <button
                      type="button"
                      onClick={() => inlineImageInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-ink-primary bg-ink-primary px-3.5 py-1.5 text-[12.5px] font-medium text-paper hover:bg-ink-body"
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>
                        {lang === 'vi' ? 'Tải ảnh từ máy lên' : 'Upload from device'}
                      </span>
                    </button>
                    <input
                      ref={inlineImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleInlineImageFileChange}
                      className="hidden"
                    />

                    <span className="font-mono text-[11px] text-ink-muted">
                      {lang === 'vi' ? 'hoặc dán link ảnh:' : 'or paste URL:'}
                    </span>

                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://..."
                      className="min-w-[180px] flex-1 rounded border border-hairline bg-paper px-3 py-1.5 text-[12.5px] text-ink-primary focus:border-ink-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleInsertImageUrl}
                      className="cursor-pointer rounded border border-hairline bg-paper px-3 py-1.5 text-[12.5px] font-medium text-ink-primary hover:bg-paper/80"
                    >
                      {lang === 'vi' ? 'Chèn link' : 'Insert URL'}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Paper Writing Canvas (WYSIWYG + Drag & Drop / Paste Images) */}
            <div className="-mt-6 rounded-b-md border border-t-0 border-hairline bg-paper px-5 py-10 sm:px-10 sm:py-12">
              <div
                ref={editorRef}
                id="studio-rich-editor"
                contentEditable
                suppressContentEditableWarning
                onInput={syncCanvasToState}
                onKeyUp={rememberSelection}
                onMouseUp={rememberSelection}
                onTouchEnd={rememberSelection}
                onBlur={syncCanvasToState}
                onPaste={async (e) => {
                  const files = Array.from(e.clipboardData?.files || [])
                  const imgFile = files.find((f) => f.type.startsWith('image/'))
                  if (imgFile) {
                    e.preventDefault()
                    const dataUrl = await compressImageFile(imgFile)
                    const uploadedUrl = await uploadMediaDataUrl(dataUrl, 'inline')
                    insertFigureImage(uploadedUrl || dataUrl, '', '100%')
                  }
                }}
                onDrop={async (e) => {
                  const files = Array.from(e.dataTransfer?.files || [])
                  const imgFile = files.find((f) => f.type.startsWith('image/'))
                  if (imgFile) {
                    e.preventDefault()
                    const dataUrl = await compressImageFile(imgFile)
                    const uploadedUrl = await uploadMediaDataUrl(dataUrl, 'inline')
                    insertFigureImage(uploadedUrl || dataUrl, '', '100%')
                  }
                }}
                style={{ lineHeight }}
                data-placeholder={siteContent.studio.canvasPlaceholder[editorLang]}
                className={`editor-canvas rich-editorial-content mx-auto min-h-[460px] w-full text-[17px] focus:outline-none ${canvasMaxWidthClass}`}
              />
            </div>

            {/* Bottom Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="font-mono text-[11px] text-ink-muted">
                {lang === 'vi'
                  ? ` Ước tính thời gian đọc: ~${estimateReadMinutes(htmlVi, htmlEn)} phút`
                  : `Estimated reading time: ~${estimateReadMinutes(htmlVi, htmlEn)} min`}
              </div>

              <div className="flex items-center gap-3">
                {editingOriginalSlug ? (
                  <button
                    id="studio-delete-btn"
                    type="button"
                    onClick={handleDeleteCurrent}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-paper px-3.5 py-2 text-[13px] text-ink-muted transition-colors hover:border-ink-primary hover:text-ink-primary"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{lang === 'vi' ? 'Xóa bài này' : 'Delete Post'}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => handleSave('published', true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-ink-primary bg-ink-primary px-5 py-2 text-[13.5px] font-medium text-paper transition-colors hover:bg-ink-body"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>
                    {lang === 'vi'
                      ? 'Xuất bản & Mở trang đọc'
                      : 'Publish & Open Article'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
