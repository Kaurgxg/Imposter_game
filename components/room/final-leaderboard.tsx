'use client'

import { Crown, RotateCcw } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { AnimatedNumber } from './animated-number'
import { Confetti } from './confetti'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import { buttonStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import { MODE_LABELS, type GameState } from '@/types/game'
import { cn } from '@/lib/utils'

interface FinalLeaderboardProps {
  state: GameState
  perform: RoomGame['perform']
  pending: boolean
}

export function FinalLeaderboard({ state, perform, pending }: FinalLeaderboardProps) {
  const { players, room, me } = state
  const hostName = players.find((player) => player.isHost)?.name ?? 'the host'

  // Highest score first. Equal scores keep the order players joined in.
  const ranked = [...players].sort((a, b) => b.score - a.score)
  const topScore = ranked[0]?.score ?? 0
  const winners = ranked.filter((player) => player.score === topScore)
  const soloWinner = winners.length === 1 ? winners[0] : null

  return (
    <div className="flex flex-1 flex-col gap-5">
      <Confetti />

      <section className="relative rounded-[1.75rem] border-2 border-ink bg-butter p-6 text-center sticker-shadow-lg">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/70">
          {MODE_LABELS[room.mode]} · {room.settings.rounds} {room.settings.rounds === 1 ? 'round' : 'rounds'}
        </p>
        <EggMascot expression="excited" idle="bob" className="mx-auto mt-1 h-24 w-auto sm:h-28" />
        {soloWinner ? (
          <>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-balance text-ink sm:text-5xl">
              {soloWinner.name} wins!
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-ink/75">
              {soloWinner.score} points and the title of sharpest eye in the room.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-balance text-ink sm:text-5xl">
              It&apos;s a tie!
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-ink/75">
              {winners.map((winner) => winner.name).join(' & ')} share the crown with {topScore} points.
            </p>
          </>
        )}
      </section>

      <ol className="flex flex-col gap-2.5" aria-label="Final rankings">
        {ranked.map((player, index) => {
          const isWinner = topScore > 0 && player.score === topScore
          return (
            <li
              key={player.id}
              className={cn(
                'flex items-center gap-3 rounded-3xl border-2 p-3 sm:p-4',
                isWinner ? 'border-ink bg-card shadow-[0_4px_0_0_var(--ink)]' : 'border-ink/10 bg-card',
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-base font-extrabold text-ink',
                  index === 0 ? 'bg-butter' : index === 1 ? 'bg-lavender' : index === 2 ? 'bg-mint' : 'bg-cream text-ink-soft',
                )}
              >
                {index + 1}
              </span>
              <PlayerAvatar name={player.name} size="md" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate font-bold text-ink">
                    {player.name}
                    {player.id === me.id ? ' (you)' : ''}
                  </span>
                  {isWinner && <Crown className="size-4 shrink-0 text-coral" aria-hidden="true" />}
                </span>
                <span className="block text-xs font-semibold text-ink-soft">
                  {isWinner ? (winners.length > 1 ? 'Joint winner' : 'Winner') : `Rank ${index + 1}`}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <AnimatedNumber value={player.score} className="font-display text-2xl font-extrabold text-ink" />
                <span className="block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-soft">points</span>
              </span>
            </li>
          )
        })}
      </ol>

      {me.isHost ? (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => perform({ type: 'play_again' })}
            disabled={pending}
            className={buttonStyles({ size: 'lg', className: 'w-full' })}
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            Play again
          </button>
          <button
            type="button"
            onClick={() => perform({ type: 'back_to_lobby' })}
            disabled={pending}
            className={buttonStyles({ variant: 'secondary', size: 'lg', className: 'w-full' })}
          >
            Back to the lobby
          </button>
          <p className="text-center text-xs leading-relaxed text-ink-soft">
            “Play again” reshuffles the same room straight into round one. The lobby lets you change the settings first.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1 rounded-3xl border-2 border-dashed border-ink/20 px-4 py-4 text-center">
          <WaitingNote>Waiting for {hostName} to start a new game</WaitingNote>
          <p className="text-xs text-ink-soft">You can leave whenever you like using the button in the top bar.</p>
        </div>
      )}
    </div>
  )
}
