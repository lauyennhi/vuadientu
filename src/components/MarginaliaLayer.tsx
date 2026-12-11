import { AnimatePresence, motion } from 'framer-motion'
import { Check, Pencil, X } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent, type RefObject } from 'react'
import { useAuth } from '../context/AuthContext'
import { useMarginalia, type MarginaliaNote } from '../context/MarginaliaContext'
import { EDITORIAL_EASE } from '../lib/motion'

interface SelectionBubble {
  text: string
  top: number
  left: number
  isMobileLayout: boolean
}

interface MarginaliaGroup {
  selectedText: string
  notes: MarginaliaNote[]
}

interface MarginaliaComposerProps {
  articleSlug: string
  proseContainerRef: RefObject<HTMLDivElement | null>
  externalQuoteToNote: string | null
  onClearExternalQuote: () => void
}

export function MarginaliaComposer({
  articleSlug,
  proseContainerRef,
  externalQuoteToNote,
  onClearExternalQuote,
}: MarginaliaComposerProps) {
  const { isAuthor } = useAuth()
  const { addNote } = useMarginalia()

  const [bubble, setBubble] = useState<SelectionBubble | null>(null)
  const [composerQuote, setComposerQuote] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [submittedState, setSubmittedState] = useState<'approved' | 'pending' | null>(
    null
  )

  const activeQuote = externalQuoteToNote ?? composerQuote

  // Listen for text selection on both Desktop (mouseup/keyup) and Mobile (selectionchange/touchend)
  useEffect(() => {
    let debounceTimer: number | undefined

    const handleSelectionCheck = () => {
      const container = proseContainerRef.current
      if (!container) return

      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setBubble(null)
        return
      }

      const range = sel.getRangeAt(0)
      if (!container.contains(range.commonAncestorContainer)) {
        setBubble(null)
        return
      }

      const text = sel.toString().replace(/\s+/g, ' ').trim()
      if (text.length < 4 || text.length > 320) {
        setBubble(null)
        return
      }

      const isCoarsePointer =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches
      const isMobileLayout = window.innerWidth < 768 || isCoarsePointer

      const rect = range.getBoundingClientRect()
      if (!isMobileLayout && rect.width === 0 && rect.height === 0) {
        setBubble(null)
        return
      }

      const clampedLeft = Math.min(
        window.innerWidth - 110,
        Math.max(110, rect.left + rect.width / 2)
      )

      setBubble({
        text,
        top: Math.max(76, rect.top - 46),
        left: clampedLeft,
        isMobileLayout,
      })
    }

    const scheduleCheck = (delay = 90) => {
      if (debounceTimer) window.clearTimeout(debounceTimer)
      debounceTimer = window.setTimeout(handleSelectionCheck, delay)
    }

    const onSelectionChange = () => scheduleCheck(90)
    const onTouchEnd = () => scheduleCheck(140)

    document.addEventListener('mouseup', handleSelectionCheck)
    document.addEventListener('keyup', handleSelectionCheck)
    document.addEventListener('touchend', onTouchEnd, { passive: true })
    document.addEventListener('selectionchange', onSelectionChange)

    return () => {
      if (debounceTimer) window.clearTimeout(debounceTimer)
      document.removeEventListener('mouseup', handleSelectionCheck)
      document.removeEventListener('keyup', handleSelectionCheck)
      document.removeEventListener('touchend', onTouchEnd)
      document.removeEventListener('selectionchange', onSelectionChange)
    }
  }, [proseContainerRef])

  const openComposerWithText = (text: string) => {
    setBubble(null)
    setComposerQuote(text)
    setSubmittedState(null)
    setNoteText('')
    window.getSelection()?.removeAllRanges()
  }

  const closeComposer = () => {
    setComposerQuote(null)
    onClearExternalQuote()
    setSubmittedState(null)
    setNoteText('')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!activeQuote || noteText.trim().length < 3) return

    addNote({
      articleSlug,
      selectedText: activeQuote,
      note: noteText.trim().slice(0, 220),
      authorName: authorName.trim() || undefined,
      autoApprove: isAuthor,
    })

    setSubmittedState(isAuthor ? 'approved' : 'pending')
    setNoteText('')
  }

  return (
    <>
      {/* Floating pencil button: above selection on desktop, docked at bottom on mobile/touch */}
      <AnimatePresence>
        {bubble && !activeQuote ? (
          <motion.button
            id="marginalia-selection-pill"
            key="selection-pill"
            type="button"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            onPointerDown={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => openComposerWithText(bubble.text)}
            style={
              bubble.isMobileLayout
                ? {
                    bottom: '22px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }
                : {
                    top: `${bubble.top}px`,
                    left: `${bubble.left}px`,
                    transform: 'translateX(-50%)',
                  }
            }
            className="fixed z-50 inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink-primary bg-ink-primary px-4 py-2 text-[12.5px] font-medium text-paper shadow-md transition-colors hover:bg-ink-body"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Ghi chú bên lề</span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Marginalia Composer Dialog */}
      <AnimatePresence>
        {activeQuote ? (
          <motion.div
            key="marginalia-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            onClick={closeComposer}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/25 px-4 backdrop-blur-[2px]"
          >
            <motion.div
              key="marginalia-modal-card"
              role="dialog"
              aria-modal="true"
              aria-label="Ghi chú bên lề"
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-lg border border-hairline bg-paper p-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-hairline pb-3.5">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                    <Pencil className="h-3 w-3" strokeWidth={1.6} />
                    <span>Ghi chú bên lề</span>
                  </div>
                  <h3 className="mt-1 text-[18px] font-semibold text-ink-primary">
                    Để lại một dòng bút chì nhỏ
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeComposer}
                  aria-label="Đóng"
                  className="cursor-pointer rounded p-1 text-ink-muted hover:bg-surface hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <blockquote className="mt-4 border-l-2 border-ink-primary/40 bg-surface/65 py-2.5 pl-3.5 pr-3 text-[13.5px] italic leading-relaxed text-ink-body">
                “{activeQuote}”
              </blockquote>

              {submittedState ? (
                <div
                  id="marginalia-submitted-notice"
                  className="mt-5 rounded-md border border-hairline bg-surface p-4"
                >
                  <div className="flex items-center gap-2 text-[14px] font-medium text-ink-primary">
                    <Check className="h-4 w-4" strokeWidth={1.8} />
                    <span>
                      {submittedState === 'approved'
                        ? 'Đã ghim ghi chú lên bên lề trang.'
                        : 'Cảm ơn bạn đã dừng lại ở câu này.'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
                    {submittedState === 'approved'
                      ? 'Ghi chú của bạn đã xuất hiện ngay ở cột lề phải.'
                      : 'Ghi chú nhỏ của bạn đã được gửi đi và sẽ hiện bên lề trang sau khi tác giả duyệt.'}
                  </p>
                  <button
                    type="button"
                    onClick={closeComposer}
                    className="ink-underline mt-4 cursor-pointer text-[12.5px] font-medium text-ink-primary"
                  >
                    Đọc tiếp →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-ink-muted">
                      <label htmlFor="marginalia-note-input">
                        Suy nghĩ ngắn (1–2 câu)
                      </label>
                      <span>{noteText.length}/220</span>
                    </div>
                    <textarea
                      id="marginalia-note-input"
                      rows={3}
                      maxLength={220}
                      required
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Một dòng nghĩ thoáng qua khi đọc câu này..."
                      className="mt-1.5 w-full resize-none rounded-md border border-hairline bg-paper px-3 py-2 text-[14.5px] leading-relaxed text-ink-primary placeholder:text-ink-muted/70 focus:border-ink-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="marginalia-author-input"
                      className="block text-[11px] uppercase tracking-wider text-ink-muted"
                    >
                      Ký tên (tùy chọn)
                    </label>
                    <input
                      id="marginalia-author-input"
                      type="text"
                      maxLength={40}
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="Để trống nếu muốn ẩn danh"
                      className="mt-1.5 w-full rounded-md border border-hairline bg-paper px-3 py-2 text-[14px] text-ink-primary placeholder:text-ink-muted/70 focus:border-ink-primary focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={closeComposer}
                      className="cursor-pointer rounded-md border border-hairline px-3.5 py-1.5 text-[13px] text-ink-muted hover:bg-surface hover:text-ink-primary"
                    >
                      Hủy
                    </button>
                    <button
                      id="marginalia-submit-btn"
                      type="submit"
                      className="cursor-pointer rounded-md border border-ink-primary bg-ink-primary px-4 py-1.5 text-[13px] font-medium text-paper hover:bg-ink-body"
                    >
                      Gửi ghi chú
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

interface MarginaliaMarginRailProps {
  articleSlug: string
  onRequestAddToQuote: (quote: string) => void
}

export function MarginaliaMarginRail({
  articleSlug,
  onRequestAddToQuote,
}: MarginaliaMarginRailProps) {
  const { notes } = useMarginalia()
  const [expandedQuote, setExpandedQuote] = useState<string | null>(null)

  const groups = useMemo<MarginaliaGroup[]>(() => {
    const approved = notes.filter(
      (n) => n.articleSlug === articleSlug && n.status === 'approved'
    )
    const map = new Map<string, MarginaliaNote[]>()
    for (const item of approved) {
      const key = item.selectedText.trim()
      const existing = map.get(key)
      if (existing) {
        existing.push(item)
      } else {
        map.set(key, [item])
      }
    }
    return Array.from(map.entries()).map(([selectedText, list]) => ({
      selectedText,
      notes: list,
    }))
  }, [notes, articleSlug])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink-muted">
        <Pencil className="h-3 w-3" strokeWidth={1.6} />
        <span>Ghi chú bên lề</span>
      </div>

      {groups.length === 0 ? (
        <p className="text-[12.5px] leading-[1.65] text-ink-muted/85">
          Bôi đen một câu tâm đắc trong bài để để lại dòng bút chì nhỏ bên lề
          trang.
        </p>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => {
            const isOpen = expandedQuote === group.selectedText
            const count = group.notes.length
            return (
              <div
                key={group.selectedText}
                className="rounded-md border border-hairline bg-paper transition-colors hover:border-ink-primary/35"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedQuote(isOpen ? null : group.selectedText)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-start gap-2.5 p-3 text-left"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-ink-primary/80"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-medium leading-[1.45] text-ink-primary">
                      Có {count} người từng dừng lại ở câu này
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11.5px] italic leading-[1.5] text-ink-muted">
                      “{group.selectedText}”
                    </div>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="overflow-hidden border-t border-hairline bg-surface/65"
                    >
                      <div className="divide-y divide-hairline px-3 py-1">
                        {group.notes.map((n) => (
                          <div key={n.id} className="py-2.5">
                            <p className="text-[12.5px] leading-[1.6] text-ink-body">
                              {n.note}
                            </p>
                            <div className="mt-1 text-[10.5px] text-ink-muted">
                              — {n.authorName} · {n.createdAt}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-hairline px-3 py-2">
                        <button
                          type="button"
                          onClick={() =>
                            onRequestAddToQuote(group.selectedText)
                          }
                          className="ink-underline cursor-pointer text-[11px] font-medium text-ink-primary"
                        >
                          + Để lại thêm một dòng
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
