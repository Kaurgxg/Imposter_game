interface WaitingNoteProps {
  children: React.ReactNode
  className?: string
}

// "Waiting for the host" with three softly bouncing dots.
export function WaitingNote({ children, className }: WaitingNoteProps) {
  return (
    <p className={`flex items-center justify-center gap-1.5 text-sm font-medium text-ink-soft ${className ?? ''}`}>
      <span>{children}</span>
      <span className="thinking-dots inline-flex items-center gap-1" aria-hidden="true">
        <span className="size-1.5 rounded-full bg-ink-soft" />
        <span className="size-1.5 rounded-full bg-ink-soft" />
        <span className="size-1.5 rounded-full bg-ink-soft" />
      </span>
    </p>
  )
}
