'use client'

import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import { buttonStyles, cardStyles, inputStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import { MAX_STATEMENT_LENGTH, type GameState, type TruthsRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface TruthsWritingProps {
  state: GameState
  round: TruthsRoundView
  perform: RoomGame['perform']
  pending: boolean
}

const LETTERS = ['A', 'B', 'C']

// The storyteller writes three statements and marks the one that is a lie.
// Everybody else waits on a "thinking" screen.
export function TruthsWriting({ state, round, perform, pending }: TruthsWritingProps) {
  const storyteller = state.players.find((player) => player.id === round.storytellerPlayerId)

  const [statements, setStatements] = useState(['', '', ''])
  const [lieIndex, setLieIndex] = useState<number | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  function updateStatement(index: number, value: string) {
    setStatements((current) => current.map((text, i) => (i === index ? value : text)))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const tidy = statements.map((statement) => statement.replace(/\s+/g, ' ').trim())
    if (tidy.some((statement) => statement.length < 2)) {
      setLocalError('Fill in all three statements first.')
      return
    }
    if (lieIndex === null) {
      setLocalError('Tap the statement that is the lie.')
      return
    }
    setLocalError(null)
    await perform({ type: 'submit_statements', statements: tidy, lieIndex })
  }

  if (!round.isStoryteller) {
    return (
      <div className="flex flex-1 flex-col gap-5">
        <header className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
            Round {round.number} of {state.room.settings.rounds} · Storyteller
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Two truths, one lie
          </h1>
        </header>

        <div className={cn(cardStyles, 'flex flex-col items-center gap-3 text-center')}>
          {storyteller && <PlayerAvatar name={storyteller.name} size="xl" />}
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            {storyteller?.name ?? 'The storyteller'} is writing
          </h2>
          <p className="max-w-xs text-pretty text-sm leading-relaxed text-ink-soft">
            Three statements about themselves — two true, one completely invented. Start your detective engines.
          </p>
          <EggMascot expression="thinking" className="h-28 w-auto" />
          <WaitingNote>Waiting for three statements</WaitingNote>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
          Round {round.number} of {state.room.settings.rounds} · You&apos;re the storyteller
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Three things about you
        </h1>
        <p className="mx-auto mt-1.5 max-w-sm text-pretty text-sm text-ink-soft">
          Two must be true. One is a lie. Then mark the lie so the scoring knows.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {statements.map((statement, index) => {
          const isLie = lieIndex === index
          return (
            <div
              key={index}
              className={cn(
                'rounded-3xl border-2 p-4 transition-colors',
                isLie ? 'border-ink bg-coral/20 shadow-[0_4px_0_0_var(--ink)]' : 'border-ink/10 bg-card',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`statement-${index}`} className="text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
                  Statement {LETTERS[index]}
                </label>
                <span className="text-[0.7rem] font-semibold tabular-nums text-ink-soft">
                  {statement.trim().length}/{MAX_STATEMENT_LENGTH}
                </span>
              </div>
              <textarea
                id={`statement-${index}`}
                name={`statement-${index}`}
                value={statement}
                onChange={(event) => updateStatement(index, event.target.value)}
                maxLength={MAX_STATEMENT_LENGTH}
                rows={2}
                placeholder={
                  index === 0
                    ? 'e.g. I once shook hands with a film star'
                    : index === 1
                      ? 'e.g. I can juggle three oranges'
                      : 'e.g. I have never broken a bone'
                }
                className={`${inputStyles} mt-2 resize-none`}
              />
              <label className="mt-2.5 inline-flex cursor-pointer items-center">
                <input
                  type="radio"
                  name="lie"
                  checked={isLie}
                  onChange={() => setLieIndex(index)}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-9 items-center rounded-full border-2 border-ink/20 bg-cream px-3.5 text-xs font-bold text-ink-soft transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:ring-4 peer-focus-visible:ring-ring/40">
                  {isLie ? 'Marked as the lie' : 'This one is the lie'}
                </span>
              </label>
            </div>
          )
        })}

        {localError && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {localError}
          </p>
        )}

        <button type="submit" disabled={pending} className={buttonStyles({ size: 'lg', className: 'w-full' })}>
          <Send className="size-5" aria-hidden="true" />
          Send to the room
        </button>
      </form>
    </div>
  )
}
