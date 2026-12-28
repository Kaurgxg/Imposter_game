'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, Minus, Plus, ScrollText, VenetianMask } from 'lucide-react'
import { RoomFormLayout } from './room-form-layout'
import { ChoiceCard, ChoiceChip } from '@/components/ui/choice'
import { ErrorBanner } from '@/components/ui/error-banner'
import { createRoomRequest } from '@/lib/game-client'
import { saveSession } from '@/lib/client-session'
import { CATEGORY_KEYS, getCategoryLabel } from '@/lib/word-bank'
import { buttonStyles, cardStyles, fieldLabelStyles, inputStyles } from '@/lib/ui'
import {
  MAX_NAME_LENGTH,
  MAX_ROUNDS,
  MIN_ROUNDS,
  VOTE_TIMER_OPTIONS,
  VOTE_TIMER_LABELS,
  type CategoryKey,
  type GameMode,
  type ImposterClueMode,
} from '@/types/game'

export function CreateRoomForm() {
  const router = useRouter()
  const nameInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [mode, setMode] = useState<GameMode>('imposter')
  const [rounds, setRounds] = useState(3)
  const [clueMode, setClueMode] = useState<ImposterClueMode>('classic')
  const [category, setCategory] = useState<CategoryKey>('mixed')
  const [voteTimerSeconds, setVoteTimerSeconds] = useState(60)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Switching game mode nudges the round count to a sensible default.
  function chooseMode(next: GameMode) {
    setMode(next)
    if (next === 'truths' && rounds === 3) setRounds(5)
    if (next === 'imposter' && rounds === 5) setRounds(3)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const tidyName = name.replace(/\s+/g, ' ').trim()
    if (!tidyName) {
      setError('Please enter your name first.')
      nameInputRef.current?.focus()
      return
    }

    setPending(true)
    setError(null)
    try {
      const identity = await createRoomRequest({
        name: tidyName,
        mode,
        settings: { rounds, imposterClueMode: clueMode, category, voteTimerSeconds },
      })
      saveSession(identity)
      router.push(`/room/${identity.code}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not create the room. Please try again.')
      setPending(false)
    }
  }

  return (
    <RoomFormLayout
      eyebrow="Host a game"
      title="Set up your room"
      description="Pick a name, choose the game and tune the rules. You can change everything again in the lobby."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <ErrorBanner message={error} />

        <section className={cardStyles}>
          <label htmlFor="host-name" className={fieldLabelStyles}>
            Your name
          </label>
          <input
            ref={nameInputRef}
            id="host-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={MAX_NAME_LENGTH}
            placeholder="e.g. Aarav"
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            className={`${inputStyles} mt-2`}
            required
          />
          <p className="mt-2 text-xs text-ink-soft">This is how the room will see you. Up to {MAX_NAME_LENGTH} characters.</p>
        </section>

        <section>
          <h2 className={fieldLabelStyles}>Game mode</h2>
          <div className="mt-2 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Game mode">
            <ChoiceCard
              name="mode"
              checked={mode === 'imposter'}
              onChange={() => chooseMode('imposter')}
              title="The Imposter"
              icon={<VenetianMask className="size-5" aria-hidden="true" />}
              description="One secret word, one sneaky player without it."
            />
            <ChoiceCard
              name="mode"
              checked={mode === 'truths'}
              onChange={() => chooseMode('truths')}
              title="Two Truths & One Lie"
              icon={<ScrollText className="size-5" aria-hidden="true" />}
              description="Three stories about you. One is invented."
            />
          </div>
        </section>

        {mode === 'imposter' && (
          <>
            <section>
              <h2 className={fieldLabelStyles}>Imposter clue</h2>
              <div className="mt-2 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Imposter clue setting">
                <ChoiceCard
                  name="clue-mode"
                  checked={clueMode === 'classic'}
                  onChange={() => setClueMode('classic')}
                  title="Classic"
                  description="The imposter gets nothing. They have to sniff out the word from everyone’s clues."
                />
                <ChoiceCard
                  name="clue-mode"
                  checked={clueMode === 'clue'}
                  onChange={() => setClueMode('clue')}
                  title="Give a clue"
                  description="The imposter gets a vague hint. For “Pizza” they might see “Italian favourite”."
                />
              </div>
            </section>

            <section className={cardStyles}>
              <h2 className={fieldLabelStyles}>Word category</h2>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Word category">
                {CATEGORY_KEYS.map((key) => (
                  <ChoiceChip
                    key={key}
                    name="category"
                    checked={category === key}
                    onChange={() => setCategory(key)}
                  >
                    {key === 'mixed' ? 'Mixed bag' : getCategoryLabel(key)}
                  </ChoiceChip>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                Words are picked from the chosen list without repeating in the same game. “Mixed bag” draws from every
                category.
              </p>
            </section>
          </>
        )}

        <section className={cardStyles}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className={fieldLabelStyles}>Rounds</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                {mode === 'truths'
                  ? 'Each round has one storyteller, rotating through the room.'
                  : 'One secret word, one vote and one imposter per round.'}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl border-2 border-ink/10 bg-cream/60 px-3 py-2.5">
            <button
              type="button"
              onClick={() => setRounds((current) => Math.max(MIN_ROUNDS, current - 1))}
              disabled={rounds <= MIN_ROUNDS}
              aria-label="Fewer rounds"
              className="grid size-11 place-items-center rounded-xl border-2 border-ink bg-card text-ink shadow-[0_3px_0_0_var(--ink)] transition-all active:translate-y-0.5 active:shadow-none disabled:opacity-40 disabled:shadow-none"
            >
              <Minus className="size-5" aria-hidden="true" />
            </button>

            <div className="text-center">
              <p className="font-display text-3xl font-extrabold leading-none text-ink" aria-live="polite">
                {rounds}
              </p>
              <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-soft">
                {rounds === 1 ? 'round' : 'rounds'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRounds((current) => Math.min(MAX_ROUNDS, current + 1))}
              disabled={rounds >= MAX_ROUNDS}
              aria-label="More rounds"
              className="grid size-11 place-items-center rounded-xl border-2 border-ink bg-card text-ink shadow-[0_3px_0_0_var(--ink)] transition-all active:translate-y-0.5 active:shadow-none disabled:opacity-40 disabled:shadow-none"
            >
              <Plus className="size-5" aria-hidden="true" />
            </button>
          </div>
        </section>

        <section className={cardStyles}>
          <h2 className={fieldLabelStyles}>Voting timer</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Voting timer">
            {VOTE_TIMER_OPTIONS.map((seconds) => (
              <ChoiceChip
                key={seconds}
                name="vote-timer"
                checked={voteTimerSeconds === seconds}
                onChange={() => setVoteTimerSeconds(seconds)}
              >
                {VOTE_TIMER_LABELS[seconds] ?? `${seconds}s`}
              </ChoiceChip>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            When the timer runs out, voting closes automatically. Choose “No timer” to let the host close the vote.
          </p>
        </section>

        <button type="submit" disabled={pending} className={buttonStyles({ size: 'lg', className: 'w-full' })}>
          {pending ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              Creating your room…
            </>
          ) : (
            'Create room'
          )}
        </button>
        <p className="text-center text-xs leading-relaxed text-ink-soft">
          You will be the host. Share the room code with everyone who is playing.
        </p>
      </form>
    </RoomFormLayout>
  )
}
