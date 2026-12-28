'use client'

import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { ChoiceCard, ChoiceChip } from '@/components/ui/choice'
import { CATEGORY_KEYS, getCategoryLabel } from '@/lib/word-bank'
import { buttonStyles, fieldLabelStyles } from '@/lib/ui'
import {
  MAX_ROUNDS,
  MIN_ROUNDS,
  VOTE_TIMER_OPTIONS,
  VOTE_TIMER_LABELS,
  type CategoryKey,
  type GameMode,
  type ImposterClueMode,
  type RoomSettings,
} from '@/types/game'

interface LobbySettingsPanelProps {
  mode: GameMode
  settings: RoomSettings
  pending: boolean
  onSave: (mode: GameMode, settings: RoomSettings) => void
  onCancel: () => void
}

// The host's in-lobby settings editor. It only exists while the room is in
// the lobby; the server rejects settings changes at any other time.
export function LobbySettingsPanel({ mode: initialMode, settings, pending, onSave, onCancel }: LobbySettingsPanelProps) {
  const [mode, setMode] = useState<GameMode>(initialMode)
  const [rounds, setRounds] = useState(settings.rounds)
  const [clueMode, setClueMode] = useState<ImposterClueMode>(settings.imposterClueMode)
  const [category, setCategory] = useState<CategoryKey>(settings.category)
  const [timer, setTimer] = useState(settings.voteTimerSeconds)

  return (
    <form
      className="mt-4 flex flex-col gap-5 border-t-2 border-dashed border-ink/10 pt-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(mode, { rounds, imposterClueMode: clueMode, category, voteTimerSeconds: timer })
      }}
    >
      <fieldset>
        <legend className={fieldLabelStyles}>Game mode</legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
          <ChoiceCard
            name="lobby-mode"
            checked={mode === 'imposter'}
            onChange={() => setMode('imposter')}
            title="The Imposter"
            description="One word, one liar."
          />
          <ChoiceCard
            name="lobby-mode"
            checked={mode === 'truths'}
            onChange={() => setMode('truths')}
            title="Two Truths & One Lie"
            description="Three stories, one fib."
          />
        </div>
      </fieldset>

      {mode === 'imposter' && (
        <>
          <fieldset>
            <legend className={fieldLabelStyles}>Imposter clue</legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              <ChoiceCard
                name="lobby-clue-mode"
                checked={clueMode === 'classic'}
                onChange={() => setClueMode('classic')}
                title="Classic"
                description="No hint for the imposter."
              />
              <ChoiceCard
                name="lobby-clue-mode"
                checked={clueMode === 'clue'}
                onChange={() => setClueMode('clue')}
                title="Give a clue"
                description="A vague hint for the imposter."
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className={fieldLabelStyles}>Word category</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORY_KEYS.map((key) => (
                <ChoiceChip
                  key={key}
                  name="lobby-category"
                  checked={category === key}
                  onChange={() => setCategory(key)}
                >
                  {key === 'mixed' ? 'Mixed bag' : getCategoryLabel(key)}
                </ChoiceChip>
              ))}
            </div>
          </fieldset>
        </>
      )}

      <fieldset className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div>
          <legend className={fieldLabelStyles}>Rounds</legend>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRounds((current) => Math.max(MIN_ROUNDS, current - 1))}
              disabled={rounds <= MIN_ROUNDS}
              aria-label="Fewer rounds"
              className="grid size-10 place-items-center rounded-xl border-2 border-ink bg-card text-ink shadow-[0_3px_0_0_var(--ink)] active:translate-y-0.5 active:shadow-none disabled:opacity-40 disabled:shadow-none"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-8 text-center font-display text-2xl font-extrabold text-ink" aria-live="polite">
              {rounds}
            </span>
            <button
              type="button"
              onClick={() => setRounds((current) => Math.min(MAX_ROUNDS, current + 1))}
              disabled={rounds >= MAX_ROUNDS}
              aria-label="More rounds"
              className="grid size-10 place-items-center rounded-xl border-2 border-ink bg-card text-ink shadow-[0_3px_0_0_var(--ink)] active:translate-y-0.5 active:shadow-none disabled:opacity-40 disabled:shadow-none"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <p className={fieldLabelStyles}>Voting timer</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {VOTE_TIMER_OPTIONS.map((seconds) => (
              <ChoiceChip
                key={seconds}
                name="lobby-timer"
                checked={timer === seconds}
                onChange={() => setTimer(seconds)}
              >
                {VOTE_TIMER_LABELS[seconds] ?? `${seconds}s`}
              </ChoiceChip>
            ))}
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={buttonStyles({ variant: 'ghost', size: 'md' })}>
          Cancel
        </button>
        <button type="submit" disabled={pending} className={buttonStyles({ size: 'md' })}>
          {pending ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  )
}
