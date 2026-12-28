'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CopyButtonProps {
  /** Text that gets copied. The button is disabled while this is empty. */
  value: string
  /** Accessible label such as "Copy room code". */
  label: string
  children?: ReactNode
  tone?: 'solid' | 'outline'
  /** Show just the copy/check icon (the label stays as the accessible name). */
  iconOnly?: boolean
  className?: string
}

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Some in-app browsers block the clipboard API; try the old trick below.
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

export function CopyButton({ value, label, children, tone = 'outline', iconOnly = false, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  async function handleCopy() {
    if (!value) return
    const ok = await writeToClipboard(value)
    if (!ok) return
    setCopied(true)
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      aria-label={label}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition-all duration-150',
        'disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40',
        tone === 'solid'
          ? 'border-2 border-ink bg-primary text-primary-foreground shadow-[0_3px_0_0_var(--ink)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none'
          : 'border-2 border-ink/20 bg-card/80 text-ink hover:border-ink',
        copied && 'border-ink bg-mint text-ink',
        className,
      )}
    >
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      {!iconOnly && (children ?? (copied ? 'Copied!' : 'Copy'))}
      <span role="status" className="sr-only">
        {copied ? `${label}: copied to clipboard` : ''}
      </span>
    </button>
  )
}
