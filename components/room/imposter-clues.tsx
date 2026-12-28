'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { Check, Eye, Send } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import { buttonStyles, inputStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import { MAX_CLUE_LENGTH, type GameState, type ImposterRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface ImposterCluesProps {
  state: GameState
  round: ImposterRoundView
  perform: RoomGame['perform']
  pending: boolean
}

// Clues are given one at a time. The server only accepts a clue from the
// player whose turn it is, so the input simply follows the round's turn.
export function ImposterClues({ state, round, perform, pending }: ImposterCluesProps) {
  const { me, players } = state
  const playerById = useMemo(() => new Map(players.map((player) => [player.id, player])), [players])

  const isMyTurn = round.turnPlayerId === me.id
  const myClue = round.clues.find((item) => item.playerId === me.id)
  const currentPlayer = round.turnPlayerId ? playerById.get(round.turnPlayerId) : undefined
  const isImposter = round.myRole === 'imposter'

  const [clue, setClue] = useState('')
  const [peek, setPeek] = useState(false)
  const peekTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (peekTimer.current) window.clearTimeout(peekTimer.current)
    }
  }, [])

  function showPeek() {
    setPeek(true)
    if (peekTimer.current) window.clearTimeout(peekTimer.current)
    peekTimer.current = window.setTimeout(() => setPeek(false), 2600)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = clue.replace(/\s+/g, ' ').trim()
    if (!trimmed) return
    const result = await perform({ type: 'submit_clue', clue: trimmed })
    if (result) setClue('')
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
          Round {round.number} of {state.room.settings.rounds} · Clues
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Clue time</h1>
        <p className="mx-auto mt-1.5 max-w-sm text-pretty text-sm text-ink-soft">
          One clue each, in order. Keep it short — and never say the secret word.
        </p>
      </header>

      {isMyTurn && !myClue ? (
        <div className="rounded-3xl border-2 border-ink bg-butter p-4 sticker-shadow">
          <p className="font-display text-xl font-extrabold text-ink">You&apos;re up!</p>
          <p className="mt-1 text-sm font-medium text-ink/75">
            {isImposter ? 'Bluff convincingly. You have exactly one clue.' : 'Drop a clue that proves you know the word.'}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-3xl border-2 border-ink/10 bg-card p-4">
          <EggMascot expression="thinking" className="h-16 w-auto shrink-0" />
          <div className="min-w-0">
            <WaitingNote className="!justify-start text-base font-semibold text-ink">
              {myClue ? (currentPlayer ? `${currentPlayer.name} is thinking…` : 'All clues are in') : `${currentPlayer?.name ?? 'Someone'} is thinking…`}
            </WaitingNote>
            <p className="mt-1 text-sm text-ink-soft">
              {round.clues.length} of {round.turnOrder.length} clues are in
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-center">
        {peek ? (
          <p
            className={cn(
              'rounded-full border-2 border-ink px-4 py-1.5 text-center text-sm font-extrabold text-ink',
              isImposter ? 'bg-coral' : 'bg-mint',
            )}
          >
            {isImposter
              ? round.myClueHint
                ? `Imposter · your clue: ${round.myClueHint}`
                : 'You are the imposter'
              : `Your word: ${round.myWord}`}
          </p>
        ) : (
          <button
            type="button"
            onClick={showPeek}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <Eye className="size-4" aria-hidden="true" />
            Peek at my {isImposter ? 'clue' : 'word'}
          </button>
        )}
      </div>

      {isMyTurn && !myClue && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 rounded-3xl border-2 border-ink bg-card p-4 sticker-shadow">
          <label htmlFor="clue-input" className="sr-only">
            Your clue
          </label>
          <div className="flex gap-2.5">
            <input
              id="clue-input"
              name="clue"
              value={clue}
              onChange={(event) => setClue(event.target.value)}
              maxLength={MAX_CLUE_LENGTH}
              placeholder="One or two words…"
              autoComplete="off"
              autoCapitalize="none"
              enterKeyHint="send"
              className={inputStyles}
            />
            <button
              type="submit"
              disabled={pending || !clue.trim()}
              aria-label="Send clue"
              className={buttonStyles({ size: 'md', className: 'shrink-0 px-4' })}
            >
              <Send className="size-5" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-ink-soft">
            Clues containing the secret word are rejected. {clue.length}/{MAX_CLUE_LENGTH}
          </p>
        </form>
      )}

      <ol className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1.5" aria-label="Clue order">
        {round.turnOrder.map((playerId, index) => {
          const player = playerById.get(playerId)
          if (!player) return null
          const done = round.clues.some((item) => item.playerId === playerId)
          const isCurrent = playerId === round.turnPlayerId
          return (
            <li
              key={playerId}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-2xl border-2 px-2 py-1.5 text-xs font-semibold',
                done
                  ? 'border-ink/10 bg-mint/50 text-ink'
                  : isCurrent
                    ? '-translate-y-0.5 border-ink bg-butter text-ink shadow-[0_3px_0_0_var(--ink)]'
                    : 'border-ink/10 bg-card text-ink-soft',
              )}
            >
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-card/80 font-display text-[0.65rem] font-extrabold">
                {done ? <Check className="size-3.5" aria-hidden="true" /> : index + 1}
              </span>
              <span className="max-w-[6.5rem] truncate">
                {player.name}
                {playerId === me.id ? ' (you)' : ''}
              </span>
              <span className="sr-only">{done ? 'gave a clue' : isCurrent ? 'is giving a clue now' : 'waiting'}</span>
            </li>
          )
        })}
      </ol>

      <section className="flex flex-col gap-2.5">
        <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">Clues on the table</h2>
        {round.clues.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-ink/15 px-4 py-5 text-center text-sm text-ink-soft">
            No clues yet. The first one is always the hardest.
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {round.clues.map((item) => {
              const player = playerById.get(item.playerId)
              if (!player) return null
              return (
                <motion.li
                  key={item.playerId}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border-2 bg-card p-3',
                    item.playerId === me.id ? 'border-ink' : 'border-ink/10',
                  )}
                >
                  <PlayerAvatar name={player.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-soft">
                      {player.name}
                      {item.playerId === me.id ? ' (you)' : ''}
                    </p>
                    <p className="break-words font-display text-lg font-extrabold leading-snug text-ink">{item.text}</p>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
