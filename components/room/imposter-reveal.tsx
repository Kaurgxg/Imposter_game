'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Check, CircleCheck, Eye } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import { buttonStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import type { GameState, ImposterRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface ImposterRevealProps {
  state: GameState
  round: ImposterRoundView
  perform: RoomGame['perform']
  pending: boolean
}

// Each player sees a face-down card and taps to flip it over. The secret word
// (or the imposter role) is only in this player's own state, so nobody else's
// screen can leak it.
export function ImposterReveal({ state, round, perform, pending }: ImposterRevealProps) {
  const [flipped, setFlipped] = useState(false)

  const isImposter = round.myRole === 'imposter'
  const clueMode = state.room.settings.imposterClueMode === 'clue'
  const iAmReady = round.readyPlayerIds.includes(state.me.id)
  const readyCount = round.readyPlayerIds.length
  const total = state.players.length
  const waitingFor = Math.max(0, total - readyCount)

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">
          Round {round.number} of {state.room.settings.rounds}
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Your secret role
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">Shield your screen — nobody else should see this card.</p>
      </header>

      <div className="mx-auto w-full max-w-sm [perspective:1400px]">
        <motion.div
          className="relative min-h-[348px] w-full [transform-style:preserve-3d]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.55, ease: [0.34, 1.2, 0.64, 1] }}
        >
          {/* Face down */}
          <div
            aria-hidden={flipped}
            className={cn(
              'absolute inset-0 flex flex-col items-center justify-center gap-3.5 rounded-[1.75rem] border-2 border-ink bg-primary p-6 text-center text-primary-foreground sticker-shadow-lg [backface-visibility:hidden]',
              flipped && 'pointer-events-none',
            )}
          >
            <EggMascot expression="suspicious" idle="none" blink={false} className="h-24 w-auto" />
            <p className="font-display text-2xl font-extrabold tracking-tight">Your secret card</p>
            <p className="max-w-[17rem] text-sm leading-relaxed text-primary-foreground/75">
              Everyone has one. Yours might say something very different from theirs.
            </p>
            <button
              type="button"
              onClick={() => setFlipped(true)}
              disabled={flipped}
              className={buttonStyles({ variant: 'accent', size: 'md', className: 'mt-1' })}
            >
              <Eye className="size-5" aria-hidden="true" />
              Tap to reveal
            </button>
          </div>

          {/* Face up */}
          <div
            aria-hidden={!flipped}
            className={cn(
              'absolute inset-0 flex flex-col items-center justify-center gap-2.5 rounded-[1.75rem] border-2 border-ink p-6 text-center sticker-shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]',
              isImposter ? 'bg-coral' : 'bg-card',
              !flipped && 'pointer-events-none',
            )}
          >
            {isImposter ? (
              <>
                <span className="rounded-full border-2 border-ink bg-ink px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-cream">
                  The imposter
                </span>
                <p className="font-display text-5xl font-extrabold tracking-tight text-ink">It&apos;s you.</p>
                {clueMode && round.myClueHint ? (
                  <div className="w-full rounded-2xl border-2 border-ink/15 bg-cream/70 px-4 py-3">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-soft">Your vague clue</p>
                    <p className="mt-0.5 font-display text-xl font-extrabold text-ink">{round.myClueHint}</p>
                  </div>
                ) : (
                  <p className="max-w-[16rem] text-sm font-medium text-ink/80">
                    You get no word and no clue. Listen to the others and bluff your way through.
                  </p>
                )}
                <p className="max-w-[17rem] text-xs leading-relaxed text-ink/70">
                  {clueMode
                    ? 'It points towards the word without naming it. Blend in.'
                    : 'After the clues, everyone votes. Survive the vote and you win big.'}
                </p>
              </>
            ) : (
              <>
                <span className="rounded-full border-2 border-ink bg-mint px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink">
                  You&apos;re crew
                </span>
                <p className="text-sm font-semibold text-ink-soft">Your secret word is</p>
                <p className="break-words font-display text-[2.6rem] font-extrabold leading-none tracking-tight text-ink sm:text-5xl">
                  {round.myWord}
                </p>
                <p className="max-w-[17rem] text-sm leading-relaxed text-ink-soft">
                  Give a clue that proves you know it — without using the word itself.
                </p>
              </>
            )}
            <button
              type="button"
              onClick={() => setFlipped(false)}
              disabled={!flipped}
              className="mt-2 rounded-lg px-2 py-1 text-xs font-semibold text-ink/80 underline underline-offset-4"
            >
              Hide my card
            </button>
          </div>
        </motion.div>
      </div>

      <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Who is ready">
        {state.players.map((player) => {
          const ready = round.readyPlayerIds.includes(player.id)
          return (
            <li
              key={player.id}
              className={cn(
                'flex items-center gap-1.5 rounded-full border-2 py-1 pl-1 pr-3 text-xs font-semibold',
                ready ? 'border-ink/10 bg-mint/60 text-ink' : 'border-ink/10 bg-card text-ink-soft',
              )}
            >
              <span className="relative">
                <PlayerAvatar name={player.name} size="xs" muted={!ready} />
                {ready && (
                  <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border-2 border-ink bg-mint">
                    <Check className="size-2.5 text-ink" aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="max-w-[7rem] truncate">
                {player.name}
                {player.id === state.me.id ? ' (you)' : ''}
              </span>
              <span className="sr-only">{ready ? 'is ready' : 'is not ready yet'}</span>
            </li>
          )
        })}
      </ul>

      {iAmReady ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-ink/10 bg-card px-5 py-4 text-center">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <CircleCheck className="size-5" aria-hidden="true" />
            You&apos;re ready
          </p>
          {waitingFor > 0 ? (
            <WaitingNote>
              {waitingFor} more {waitingFor === 1 ? 'player is' : 'players are'} still peeking at their card
            </WaitingNote>
          ) : (
            <WaitingNote>Starting clue time</WaitingNote>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => perform({ type: 'ready' })}
          disabled={pending}
          className={buttonStyles({ size: 'lg', className: 'w-full' })}
        >
          Got it — I&apos;m ready
        </button>
      )}

      {state.me.isHost && (
        <button
          type="button"
          onClick={() => perform({ type: 'advance' })}
          disabled={pending}
          className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'mx-auto underline underline-offset-4' })}
        >
          {waitingFor > 0 ? 'Skip ahead to clues' : 'Start clue time'}
        </button>
      )}
    </div>
  )
}
