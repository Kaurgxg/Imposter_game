'use client'

import { useEffect, useRef, useState } from 'react'
import { Timer } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PhaseTimerProps {
  /** ISO timestamp from the server when this phase closes. */
  endsAt: string | null
  /** The server's current time, used to correct for a wrong phone clock. */
  serverTime: string
  /** Full length of the phase, used for the progress bar. */
  totalMs?: number
  /** Called once when the countdown reaches zero. */
  onExpired?: () => void
  className?: string
}

export function PhaseTimer({ endsAt, serverTime, totalMs, onExpired, className }: PhaseTimerProps) {
  const [remainingMs, setRemainingMs] = useState(0)
  const onExpiredRef = useRef(onExpired)
  const expiredRef = useRef(false)

  useEffect(() => {
    onExpiredRef.current = onExpired
  }, [onExpired])

  useEffect(() => {
    if (!endsAt) return
    const endTime = Date.parse(endsAt)
    if (Number.isNaN(endTime)) return

    // serverTime - browserTime: how far the phone's clock is from the server's.
    const clockOffsetMs = Date.parse(serverTime) - Date.now()
    expiredRef.current = false

    const tick = () => {
      const left = Math.max(0, endTime - (Date.now() + clockOffsetMs))
      setRemainingMs(left)
      if (left <= 0 && !expiredRef.current) {
        expiredRef.current = true
        onExpiredRef.current?.()
      }
    }

    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [endsAt, serverTime])

  if (!endsAt) return null

  const totalSeconds = Math.ceil(remainingMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const clock = `${minutes}:${String(seconds).padStart(2, '0')}`
  const urgent = remainingMs <= 10_000
  const progress = totalMs && totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : null

  return (
    <div className={cn('flex w-full flex-col items-center gap-1.5', className)}>
      <span
        role="timer"
        aria-label={remainingMs <= 0 ? 'Voting time is up' : `Voting closes in ${totalSeconds} seconds`}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 font-display text-sm font-extrabold tabular-nums text-ink',
          urgent ? 'bg-coral' : 'bg-card',
        )}
      >
        <Timer className="size-4" aria-hidden="true" />
        {remainingMs <= 0 ? "Time's up" : clock}
      </span>
      {progress !== null && (
        <span className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
          <span
            className={cn('block h-full rounded-full transition-[width] duration-200 ease-linear', urgent ? 'bg-coral' : 'bg-primary')}
            style={{ width: `${progress}%` }}
          />
        </span>
      )}
    </div>
  )
}
