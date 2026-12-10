import { Archive, FileText, Quote, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

export type CalloutIconType = 'note' | 'quote' | 'spark' | 'archive'

interface CalloutBoxProps {
  icon?: CalloutIconType
  label?: string
  children: ReactNode
  className?: string
}

export function CalloutBox({
  icon = 'note',
  label,
  children,
  className = '',
}: CalloutBoxProps) {
  const IconComponent =
    icon === 'quote'
      ? Quote
      : icon === 'spark'
        ? Sparkles
        : icon === 'archive'
          ? Archive
          : FileText

  return (
    <aside
      className={`my-8 rounded-md border border-hairline bg-surface px-5 py-5 md:px-6 md:py-5 flex items-start gap-4 ${className}`}
    >
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border border-hairline bg-paper text-ink-primary">
        <IconComponent className="h-3.5 w-3.5" strokeWidth={1.5} />
      </div>
      <div className="min-w-0 flex-1">
        {label ? (
          <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            {label}
          </div>
        ) : null}
        <div className="text-[15.5px] leading-[1.75] text-ink-body">{children}</div>
      </div>
    </aside>
  )
}
