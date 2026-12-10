interface PullQuoteProps {
  text: string
  attribution?: string
  className?: string
}

export function PullQuote({ text, attribution, className = '' }: PullQuoteProps) {
  return (
    <blockquote
      className={`my-10 border-l-2 border-ink-primary py-1 pl-6 md:pl-7 ${className}`}
    >
      <p className="font-serif text-[20px] italic leading-[1.6] tracking-[-0.01em] text-ink-primary md:text-[23px]">
        {text}
      </p>
      {attribution ? (
        <footer className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
          — {attribution}
        </footer>
      ) : null}
    </blockquote>
  )
}
