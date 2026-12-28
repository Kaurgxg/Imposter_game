'use client'

import { motion } from 'motion/react'
import { ArrowRight, Check, X } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PlayerAvatar } from './player-avatar'
import { PointsCard } from './points-card'
import { WaitingNote } from './waiting-note'
import { buttonStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import type { GameState, TruthsRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface TruthsRevealProps {
  state: GameState
  round: TruthsRoundView
  perform: RoomGame['perform']
  pending: boolean
}

const LETTERS = ['A', 'B', 'C']

export function TruthsReveal({ state, round, perform, pending }: TruthsRevealProps) {
  const { players, room, me } = state
  const storyteller = players.find((player) => player.id === round.storytellerPlayerId)
  const hostName = players.find((player) => player.isHost)?.name ?? 'the host'
  const statements = round.statements ?? []
  const votes = round.votes ?? []
  const points = round.points ?? {}
  const lieIndex = round.lieIndex ?? -1
  const isLastRound = round.number >= room.settings.rounds
  const wrongGuesses = votes.filter((vote) => vote.option !== lieIndex).length

  return (
    <div className="flex flex-1 flex-col gap-5">
      <section className="rounded-[1.75rem] border-2 border-ink bg-lavender p-5 sticker-shadow-lg sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/70">Round {round.number} result</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">The lie was…</h1>
          </div>
          <EggMascot expression="excited" idle="bob" className="h-20 w-auto shrink-0 sm:h-24" />
        </div>
        {storyteller && (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-cream/55 px-3 py-2 text-sm font-semibold text-ink">
            <PlayerAvatar name={storyteller.name} size="xs" />
            Storyteller: {storyteller.name}
          </p>
        )}
      </section>

      <ul className="flex flex-col gap-3">
        {statements.map((statement, index) => {
          const isLie = index === lieIndex
          return (
            <motion.li
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.18, duration: 0.28, ease: 'easeOut' }}
              className={cn(
                'flex items-start gap-3 rounded-3xl border-2 p-4',
                isLie ? 'border-ink bg-coral shadow-[0_4px_0_0_var(--ink)]' : 'border-ink/10 bg-card',
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream font-display text-sm font-extrabold text-ink">
                {LETTERS[index]}
              </span>
              <span className="min-w-0 flex-1 break-words text-[0.95rem] font-medium leading-relaxed text-ink">
                {statement}
              </span>
              <span
                className={cn(
                  'shrink-0 self-center rounded-full border-2 border-ink px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink',
                  isLie ? 'bg-cream' : 'bg-mint/70',
                )}
              >
                {isLie ? 'The lie' : 'True'}
              </span>
            </motion.li>
          )
        })}
      </ul>

      <PointsCard
        players={players}
        points={points}
        meId={me.id}
        markPlayerId={round.storytellerPlayerId}
        markLabel="Storyteller"
      />

      <section className="flex flex-col gap-2.5">
        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">Who guessed right?</h2>
        {storyteller && wrongGuesses > 0 && (
          <p className="rounded-2xl border-2 border-ink/10 bg-butter/60 px-3.5 py-2 text-sm font-semibold text-ink">
            {storyteller.name} earned +{wrongGuesses} for {wrongGuesses === 1 ? 'one wrong guess' : `${wrongGuesses} wrong guesses`}.
          </p>
        )}
        {votes.length === 0 && (
          <p className="rounded-2xl border-2 border-dashed border-ink/15 px-4 py-4 text-center text-sm text-ink-soft">
            Nobody guessed before time ran out, so no points were scored this round.
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {votes.map((vote, index) => {
            const voter = players.find((player) => player.id === vote.voterId)
            if (!voter) return null
            const correct = vote.option === lieIndex
            return (
              <motion.li
                key={vote.voterId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.07, duration: 0.22 }}
                className="flex items-center gap-2.5 rounded-2xl border-2 border-ink/10 bg-card px-3 py-2 text-sm"
              >
                <PlayerAvatar name={voter.name} size="xs" />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-bold text-ink">{voter.name}</span>{' '}
                  <span className="text-ink-soft">picked statement</span>{' '}
                  <span className="font-bold text-ink">{LETTERS[vote.option ?? 0] ?? '?'}</span>
                </span>
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink/10 px-2 py-0.5 text-xs font-bold text-ink',
                    correct ? 'bg-mint' : 'bg-cream',
                  )}
                >
                  {correct ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <X className="size-3.5" aria-hidden="true" />
                  )}
                  {correct ? '+2' : '0'}
                </span>
              </motion.li>
            )
          })}
        </ul>
      </section>

      {me.isHost ? (
        <button
          type="button"
          onClick={() => perform({ type: 'next_round' })}
          disabled={pending}
          className={buttonStyles({ size: 'lg', className: 'w-full' })}
        >
          {isLastRound ? 'See the final leaderboard' : 'Next storyteller'}
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      ) : (
        <div className="flex flex-col items-center gap-1 rounded-3xl border-2 border-dashed border-ink/20 px-4 py-4 text-center">
          <WaitingNote>
            Waiting for {hostName} to {isLastRound ? 'show the final leaderboard' : 'pass the mic'}
          </WaitingNote>
        </div>
      )}
    </div>
  )
}
