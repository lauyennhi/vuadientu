import { AnimatePresence, motion } from 'framer-motion'
import { Bookmark, Check, Clock3 } from 'lucide-react'
import { useState } from 'react'
import { useMarginalia } from '../context/MarginaliaContext'
import { EDITORIAL_EASE } from '../lib/motion'

interface SlowReadNoteProps {
  slug: string
}

export function SlowReadNote({ slug }: SlowReadNoteProps) {
  const [open, setOpen] = useState(false)
  const { isBookmarked, toggleBookmark } = useMarginalia()
  const dogEared = isBookmarked(slug)

  return (
    <div className="my-7">
      <div className="flex flex-wrap items-center gap-3">
        <button
          id="quick-summary-trigger"
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="group inline-flex cursor-pointer items-center gap-2 rounded-md border border-hairline bg-paper px-3 py-1.5 text-[12.5px] text-ink-muted transition-colors duration-300 hover:border-ink-primary/40 hover:bg-surface hover:text-ink-primary"
        >
          <Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Tóm tắt nhanh trong 10 giây?</span>
        </button>

        {dogEared && !open ? (
          <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
            <Bookmark className="h-3 w-3 fill-ink-primary text-ink-primary" />
            <span>Đã gấp góc trang này</span>
          </span>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id="quick-summary-card"
            key="slow-read-card"
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
            className="overflow-hidden"
          >
            <div className="relative mt-3.5 rounded-md border border-hairline bg-surface px-6 py-6 pr-12">
              {/* Tactile folded page corner accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 28 28"
                className="pointer-events-none absolute right-0 top-0 h-7 w-7"
              >
                <path d="M0 0 H28 V28 Z" fill="#FCFCFB" />
                <path
                  d="M0 0 L28 28 H0 Z"
                  fill="#EBEBE5"
                  stroke="#E5E5E0"
                  strokeWidth="1"
                />
              </svg>

              <p className="text-[15.5px] italic leading-[1.78] text-ink-primary">
                “Có những tách trà không thể uống trong một ngụm. Nếu hôm nay
                bạn đang vội, cứ gấp góc trang này lại, hôm nào thong thả hãy
                quay về đọc nhé.”
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-hairline pt-4">
                <button
                  id="dog-ear-page-btn"
                  type="button"
                  onClick={() => toggleBookmark(slug)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-300 ${
                    dogEared
                      ? 'border-ink-primary bg-ink-primary text-paper'
                      : 'border-hairline bg-paper text-ink-primary hover:border-ink-primary/50'
                  }`}
                >
                  {dogEared ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>Đã gấp góc trang — hẹn hôm thong thả</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Gấp góc trang này lại</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="ink-underline cursor-pointer text-[12.5px] text-ink-muted hover:text-ink-primary"
                >
                  Thôi, đọc chậm từ đầu
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
