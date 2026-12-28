'use client'

import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PhaseTimer } from './phase-timer'
import { VoteStatus } from './vote-status'
import { buttonStyles, cardStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import type { GameState, TruthsRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface TruthsVoteProps {
  state: GameState
  round: TruthsRoundView
  perform: RoomGame['perform']
  pending: boolean
  serverTime: string
}

const LETTERS = ['A', 'B', 'C']

export function TruthsVote({ state, round, perform, pending, serverTime }: TruthsVoteProps) {
  const { players, room } = state
  const storyteller = players.find((player) => player.id === round.storytellerPlayerId)
  const statements = round.statements ?? ['', '', '']
  const voters = players.filter((player) => player.id !== round.storytellerPlayerId)

  const [selected, setSelected] = useState<number | null>(null)
  const myVote = round.myVoteOption
  const canVote = !round.isStoryteller && myVote === null

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
          Round {round.number} of {room.settings.rounds} · Vote
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Spot the lie</h1>
        <p className="mx-auto mt-1.5 max-w-sm text-pretty text-sm text-ink-soft">
          {storyteller?.name ?? 'The storyteller'} shared three things. Which one is made up?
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

      <ul className="flex flex-col gap-3">
        {statements.map((statement, index) => {
          const isSelected = selected === index || myVote === index
          return (
            <li key={index}>
              <button
                type="button"
                aria-pressed={selected === index}
                disabled={!canVote}
                onClick={() => setSelected(index)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-3xl border-2 p-4 text-left transition-all duration-150',
                  isSelected
                    ? '-translate-y-0.5 border-ink bg-lavender/45 shadow-[0_4px_0_0_var(--ink)]'
                    : 'border-ink/10 bg-card',
                  canVote && !isSelected && 'hover:border-ink/40',
                  !canVote && 'cursor-default',
                  myVote === index && 'bg-mint/50',
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream font-display text-sm font-extrabold text-ink">
                  {isSelected ? <Check className="size-4" aria-hidden="true" /> : LETTERS[index]}
                </span>
                <span className="min-w-0 flex-1 break-words text-[0.95rem] font-medium leading-relaxed text-ink">
                  {statement}
                </span>
                {myVote === index && (
                  <span className="shrink-0 self-center rounded-full border-2 border-ink bg-mint px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink">
                    Yours
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {round.isStoryteller ? (
        <div className={cn(cardStyles, 'flex flex-col items-center gap-3 text-center')}>
          <EggMascot expression="thinking" className="h-20 w-auto" />
          <p className="font-semibold text-ink">You sit this vote out</p>
          <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
            Every wrong guess in your favour earns you +1 point. Enjoy the suspense.
          </p>
          <VoteStatus voters={voters} votedIds={round.votedPlayerIds} />
        </div>
      ) : myVote !== null ? (
        <div className={cn(cardStyles, 'flex flex-col items-center gap-3 text-center')}>
          <p className="font-display text-2xl font-extrabold text-ink">Vote locked</p>
          <p className="text-sm text-ink-soft">
            You picked statement <span className="font-bold text-ink">{LETTERS[myVote]}</span>. Fingers crossed.
          </p>
          <VoteStatus voters={voters} votedIds={round.votedPlayerIds} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => selected !== null && perform({ type: 'vote_statement', option: selected })}
            disabled={selected === null || pending}
            className={buttonStyles({ size: 'lg', className: 'w-full' })}
          >
            <Lock className="size-5" aria-hidden="true" />
            Lock in my guess
          </button>
          <p className="text-center text-sm text-ink-soft" aria-live="polite">
            {selected !== null ? (
              <>
                Statement <span className="font-bold text-ink">{LETTERS[selected]}</span> is your lie
              </>
            ) : (
              'Tap the statement you think is the lie.'
            )}
          </p>
          <VoteStatus voters={voters} votedIds={round.votedPlayerIds} />
        </div>
      )}
    </div>
  )
}
