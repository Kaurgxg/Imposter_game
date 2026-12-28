'use client'

import { useState, type FormEvent } from 'react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import { buttonStyles, cardStyles, inputStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import type { GameState, ImposterRoundView } from '@/types/game'

interface ImposterGuessProps {
  state: GameState
  round: ImposterRoundView
  perform: RoomGame['perform']
  pending: boolean
}

// Only reached when the room voted out the imposter: they get one chance to
// guess the secret word for bonus points.
export function ImposterGuess({ state, round, perform, pending }: ImposterGuessProps) {
  const [guess, setGuess] = useState('')
  const imposter = state.players.find((player) => player.id === round.imposterPlayerId)
  const iAmImposter = round.imposterPlayerId === state.me.id
  const canForceSkip = state.me.isHost && !iAmImposter

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = guess.replace(/\s+/g, ' ').trim()
    if (!trimmed) return
    await perform({ type: 'guess_word', guess: trimmed })
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
          Round {round.number} of {state.room.settings.rounds} · Caught
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          The room caught the imposter
        </h1>
      </header>

      {iAmImposter ? (
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-[1.75rem] border-2 border-ink bg-coral p-6 text-center sticker-shadow-lg"
        >
          <EggMascot expression="suspicious" idle="wiggle" className="h-24 w-auto" />
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Busted!</h2>
            <p className="mx-auto mt-1.5 max-w-xs text-pretty text-sm font-medium text-ink/80">
              One guess at the secret word. Get it right and you still earn +2 bonus points.
            </p>
          </div>
          <label htmlFor="guess-input" className="sr-only">
            Your guess for the secret word
          </label>
          <input
            id="guess-input"
            name="guess"
            value={guess}
            onChange={(event) => setGuess(event.target.value)}
            maxLength={40}
            placeholder="Type the secret word…"
            autoComplete="off"
            autoCapitalize="none"
            enterKeyHint="send"
            className={`${inputStyles} bg-cream`}
          />
          <button
            type="submit"
            disabled={pending || !guess.trim()}
            className={buttonStyles({ size: 'lg', className: 'w-full bg-ink text-cream' })}
          >
            Lock in my guess
          </button>
        </form>
      ) : (
        <div className={`${cardStyles} mx-auto flex w-full max-w-md flex-col items-center gap-3 text-center`}>
          {imposter && <PlayerAvatar name={imposter.name} size="xl" />}
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            {imposter?.name ?? 'The imposter'} was voted out
          </h2>
          <p className="max-w-xs text-pretty text-sm leading-relaxed text-ink-soft">
            They get one shot at guessing the secret word. Watch their face closely.
          </p>
          <WaitingNote>Waiting for the guess</WaitingNote>
          {canForceSkip && (
            <button
              type="button"
              onClick={() => perform({ type: 'advance' })}
              disabled={pending}
              className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'underline underline-offset-4' })}
            >
              Skip the guess
            </button>
          )}
        </div>
      )}
    </div>
  )
}
