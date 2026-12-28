'use client'

import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PhaseTimer } from './phase-timer'
import { PlayerAvatar } from './player-avatar'
import { VoteStatus } from './vote-status'
import { buttonStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import type { GameState, ImposterRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface ImposterVoteProps {
  state: GameState
  round: ImposterRoundView
  perform: RoomGame['perform']
  pending: boolean
  serverTime: string
}

export function ImposterVote({ state, round, perform, pending, serverTime }: ImposterVoteProps) {
  const { me, players, room } = state
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const myVote = round.myVotePlayerId
  const candidates = players.filter((player) => player.id !== me.id)
  const selected = players.find((player) => player.id === selectedId)
  const votedFor = myVote ? players.find((player) => player.id === myVote) : undefined

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
          Round {round.number} of {room.settings.rounds} · Vote
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Who&apos;s the imposter?
        </h1>
        <p className="mx-auto mt-1.5 max-w-sm text-pretty text-sm text-ink-soft">
          Pick the player you suspect most. Votes are locked in as soon as you confirm.
        </p>
      </header>

      {round.phaseEndsAt && (
        <PhaseTimer
          endsAt={round.phaseEndsAt}
          serverTime={serverTime}
          totalMs={room.settings.voteTimerSeconds * 1000}
          onExpired={() => perform({ type: 'expire' })}
          className="mx-auto w-full max-w-xs"
        />
      )}

      {myVote ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-ink bg-card p-6 text-center sticker-shadow">
          <EggMascot expression="thinking" className="h-24 w-auto" />
          <div>
            <p className="font-display text-2xl font-extrabold text-ink">Vote locked</p>
            <p className="mt-1 text-sm text-ink-soft">
              You voted for <span className="font-bold text-ink">{votedFor?.name ?? 'another player'}</span>.
            </p>
          </div>
          {votedFor && (
            <div className="flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-lavender/45 px-4 py-2">
              <PlayerAvatar name={votedFor.name} size="sm" />
              <span className="text-sm font-bold text-ink">{votedFor.name}</span>
            </div>
          )}
          <VoteStatus voters={players} votedIds={round.votedPlayerIds} />
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {candidates.map((player) => {
              const isSelected = selectedId === player.id
              return (
                <li key={player.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(player.id)}
                    className={cn(
                      'relative flex min-h-[7.5rem] w-full flex-col items-center gap-2 rounded-3xl border-2 p-4 text-center transition-all duration-150',
                      isSelected
                        ? '-translate-y-0.5 border-ink bg-lavender/50 shadow-[0_4px_0_0_var(--ink)]'
                        : 'border-ink/10 bg-card hover:border-ink/40',
                    )}
                  >
                    <PlayerAvatar name={player.name} size="lg" />
                    <span className="w-full truncate text-sm font-bold text-ink">{player.name}</span>
                    {isSelected && (
                      <span className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full border-2 border-ink bg-mint">
                        <Check className="size-3.5 text-ink" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => selectedId && perform({ type: 'vote_player', targetPlayerId: selectedId })}
              disabled={!selectedId || pending}
              className={buttonStyles({ size: 'lg', className: 'w-full' })}
            >
              <Lock className="size-5" aria-hidden="true" />
              Lock in my vote
            </button>
            <p className="text-center text-sm text-ink-soft" aria-live="polite">
              {selected ? (
                <>
                  You&apos;re voting for <span className="font-bold text-ink">{selected.name}</span>
                </>
              ) : (
                'Tap a player card to select your suspect.'
              )}
            </p>
            <VoteStatus voters={players} votedIds={round.votedPlayerIds} />
          </div>
        </>
      )}
    </div>
  )
}
