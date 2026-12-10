import { AnimatePresence, motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { EDITORIAL_EASE } from '../lib/motion'

interface NotionToggleProps {
  id?: string
  title: string
  defaultOpen?: boolean
  children: ReactNode
}

export function NotionToggle({
  id,
  title,
  defaultOpen = false,
  children,
}: NotionToggleProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-hairline">
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="group flex w-full cursor-pointer items-start gap-3.5 py-4 text-left transition-colors duration-300 hover:bg-surface/65 px-2 -mx-2 rounded"
      >
        <motion.span
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          aria-hidden="true"
          className="mt-[7px] inline-flex h-4 w-4 shrink-0 items-center justify-center text-ink-muted transition-colors group-hover:text-ink-primary"
        >
          <svg
            viewBox="0 0 12 12"
            className="h-2.5 w-2.5 fill-current"
          >
            <path d="M3.5 2.2L9.2 6L3.5 9.8V2.2Z" />
          </svg>
        </motion.span>
        <span className="font-serif text-[17.5px] font-medium leading-[1.55] text-ink-primary transition-colors">
          {title}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="overflow-hidden"
          >
            <div className="pb-5 pl-7.5 pr-2 pt-0.5 text-[15.5px] leading-[1.78] text-ink-body">
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
