'use client'

import { Check } from 'lucide-react'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import type { PlayerView } from '@/types/game'

interface VoteStatusProps {
  /** The players who are allowed to vote this round. */
  voters: PlayerView[]
  votedIds: string[]
}

// A compact "who has voted" strip so everyone can read the room at a glance.
export function VoteStatus({ voters, votedIds }: VoteStatusProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <ul className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Who has voted">
        {voters.map((player) => {
          const voted = votedIds.includes(player.id)
          return (
            <li key={player.id}>
              <span className="relative block">
                <PlayerAvatar name={player.name} size="sm" muted={!voted} />
                {voted && (
                  <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border-2 border-ink bg-mint">
                    <Check className="size-2.5 text-ink" aria-hidden="true" />
                  </span>
                )}
                <span className="sr-only">
                  {player.name} {voted ? 'has voted' : 'has not voted yet'}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      <WaitingNote>
        {votedIds.length} of {voters.length} votes in
      </WaitingNote>
    </div>
  )
}
