import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'

export interface MarginaliaNote {
  id: string
  articleSlug: string
  selectedText: string
  note: string
  authorName: string
  status: 'pending' | 'approved'
  createdAt: string
}

interface SupabaseMarginaliaRow {
  id: string
  article_slug: string
  selected_text: string
  note: string
  author_name: string
  status: string
  created_at: string
}

const MARGINALIA_KEY = 'wta-marginalia-v1'
const BOOKMARKS_KEY = 'wta-dogear-bookmarks-v1'

interface MarginaliaContextValue {
  notes: MarginaliaNote[]
  pendingCount: number
  bookmarkedSlugs: string[]
  addNote: (input: {
    articleSlug: string
    selectedText: string
    note: string
    authorName?: string
    autoApprove?: boolean
  }) => MarginaliaNote
  approveNote: (id: string) => void
  deleteNote: (id: string) => void
  isBookmarked: (slug: string) => boolean
  toggleBookmark: (slug: string) => void
}

const MarginaliaContext = createContext<MarginaliaContextValue | null>(null)

function readLocalNotes(): MarginaliaNote[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(MARGINALIA_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as MarginaliaNote[]) : []
  } catch {
    return []
  }
}

function readLocalBookmarks(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

function formatDotDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date()
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}.${m}.${day}`
}

function rowToNote(row: SupabaseMarginaliaRow): MarginaliaNote {
  return {
    id: row.id,
    articleSlug: row.article_slug,
    selectedText: row.selected_text,
    note: row.note,
    authorName: row.author_name || 'Một người ghé đọc',
    status: row.status === 'approved' ? 'approved' : 'pending',
    createdAt: formatDotDate(row.created_at),
  }
}

export function MarginaliaProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<MarginaliaNote[]>(readLocalNotes)
  const [bookmarkedSlugs, setBookmarkedSlugs] =
    useState<string[]>(readLocalBookmarks)

  // Load from Supabase if configured
  useEffect(() => {
    if (!supabase) return
    let active = true

    supabase
      .from('marginalia')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        if (!error && Array.isArray(data)) {
          setNotes((data as SupabaseMarginaliaRow[]).map(rowToNote))
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(MARGINALIA_KEY, JSON.stringify(notes))
    } catch {
      // Ignore storage errors
    }
  }, [notes])

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarkedSlugs))
    } catch {
      // Ignore storage errors
    }
  }, [bookmarkedSlugs])

  const addNote = useCallback(
    (input: {
      articleSlug: string
      selectedText: string
      note: string
      authorName?: string
      autoApprove?: boolean
    }): MarginaliaNote => {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

      const newNote: MarginaliaNote = {
        id,
        articleSlug: input.articleSlug,
        selectedText: input.selectedText.trim(),
        note: input.note.trim(),
        authorName: input.authorName?.trim() || 'Một người ghé đọc',
        status: input.autoApprove ? 'approved' : 'pending',
        createdAt: formatDotDate(),
      }

      setNotes((prev) => [newNote, ...prev])

      if (supabase) {
        void supabase.from('marginalia').insert({
          id: newNote.id,
          article_slug: newNote.articleSlug,
          selected_text: newNote.selectedText,
          note: newNote.note,
          author_name: newNote.authorName,
          status: newNote.status,
        })
      }

      return newNote
    },
    []
  )

  const approveNote = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status: 'approved' } : n))
    )
    if (supabase) {
      void supabase
        .from('marginalia')
        .update({ status: 'approved' })
        .eq('id', id)
    }
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
    if (supabase) {
      void supabase.from('marginalia').delete().eq('id', id)
    }
  }, [])

  const isBookmarked = useCallback(
    (slug: string) => bookmarkedSlugs.includes(slug),
    [bookmarkedSlugs]
  )

  const toggleBookmark = useCallback((slug: string) => {
    setBookmarkedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev]
    )
  }, [])

  const pendingCount = useMemo(
    () => notes.filter((n) => n.status === 'pending').length,
    [notes]
  )

  const value = useMemo<MarginaliaContextValue>(
    () => ({
      notes,
      pendingCount,
      bookmarkedSlugs,
      addNote,
      approveNote,
      deleteNote,
      isBookmarked,
      toggleBookmark,
    }),
    [
      notes,
      pendingCount,
      bookmarkedSlugs,
      addNote,
      approveNote,
      deleteNote,
      isBookmarked,
      toggleBookmark,
    ]
  )

  return (
    <MarginaliaContext.Provider value={value}>
      {children}
    </MarginaliaContext.Provider>
  )
}

export function useMarginalia() {
  const ctx = useContext(MarginaliaContext)
  if (!ctx) {
    throw new Error('useMarginalia must be used within a MarginaliaProvider')
  }
  return ctx
}
