'use client'

import { LogOut } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { CopyButton } from './copy-button'
import type { GameState } from '@/types/game'

interface RoomHeaderProps {
  state: GameState
  onLeave: () => void
  leaving: boolean
}

// Sticky top bar: the room code (always tappable to copy), where we are in
// the game, and a way out.
export function RoomHeader({ state, onLeave, leaving }: RoomHeaderProps) {
  const { room } = state
  const progressLabel =
    room.status === 'lobby'
      ? 'Lobby'
      : room.status === 'finished'
        ? 'Final scores'
        : `Round ${room.currentRound} of ${room.settings.rounds}`

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Logo size="sm" className="hidden lg:inline-flex" />
          <div className="flex items-center gap-0.5 rounded-2xl border-2 border-ink bg-butter py-0.5 pl-3 pr-0.5">
            <span className="sr-only">Room code</span>
            <code className="room-code-text font-mono text-base font-bold text-ink">{room.code}</code>
            <CopyButton
              value={room.code}
              label="Copy room code"
              iconOnly
              className="min-h-9 border-0 bg-transparent px-2 py-1 shadow-none hover:border-transparent hover:bg-ink/10 active:translate-y-0"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="inline-flex items-center whitespace-nowrap rounded-full border-2 border-ink/10 bg-card px-3 py-1.5 text-xs font-bold text-ink-soft">
            {progressLabel}
          </span>
          <button
            type="button"
            onClick={onLeave}
            disabled={leaving}
            aria-label="Leave room"
            className="grid size-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-40"
          >
            <LogOut className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
