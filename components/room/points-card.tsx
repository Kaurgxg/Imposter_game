'use client'

import { motion } from 'motion/react'
import { PlayerAvatar } from './player-avatar'
import { cardStyles } from '@/lib/ui'
import type { PlayerView } from '@/types/game'
import { cn } from '@/lib/utils'

interface PointsCardProps {
  players: PlayerView[]
  points: Record<string, number>
  meId: string
  /** Optionally tag one player, e.g. the imposter. */
  markPlayerId?: string | null
  markLabel?: string
}

// "Points this round" list, sorted from most to least, with a staggered
// entrance so the numbers land one after another.
export function PointsCard({ players, points, meId, markPlayerId, markLabel }: PointsCardProps) {
  const ranked = [...players].sort((a, b) => (points[b.id] ?? 0) - (points[a.id] ?? 0))

  return (
    <section className={cardStyles}>
      <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">Points this round</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {ranked.map((player, index) => {
          const earned = points[player.id] ?? 0
          return (
            <motion.li
              key={player.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.08, duration: 0.25 }}
              className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream/60 px-3 py-2"
            >
              <PlayerAvatar name={player.name} size="sm" />
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="truncate text-sm font-bold text-ink">
                  {player.name}
                  {player.id === meId ? ' (you)' : ''}
                </span>
                {markPlayerId === player.id && markLabel && (
                  <span className="shrink-0 rounded-full border-2 border-ink bg-coral px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-ink">
                    {markLabel}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  'shrink-0 font-display text-lg font-extrabold',
                  earned > 0 ? 'text-ink' : 'text-ink-soft/50',
                )}
              >
                {earned > 0 ? `+${earned}` : '0'}
              </span>
            </motion.li>
          )
        })}
      </ul>
    </section>
  )
}
