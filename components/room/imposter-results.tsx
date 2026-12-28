'use client'

import { motion } from 'motion/react'
import { ArrowRight, Check, X } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { PlayerAvatar } from './player-avatar'
import { PointsCard } from './points-card'
import { WaitingNote } from './waiting-note'
import { buttonStyles, cardStyles } from '@/lib/ui'
import type { RoomGame } from '@/hooks/use-room-game'
import type { GameState, ImposterRoundView } from '@/types/game'
import { cn } from '@/lib/utils'

interface ImposterResultsProps {
  state: GameState
  round: ImposterRoundView
  perform: RoomGame['perform']
  pending: boolean
}

export function ImposterResults({ state, round, perform, pending }: ImposterResultsProps) {
  const { players, room, me } = state
  const imposter = players.find((player) => player.id === round.imposterPlayerId)
  const hostName = players.find((player) => player.isHost)?.name ?? 'the host'
  const caught = Boolean(round.imposterCaught)
  const guessedRight = round.imposterGuessedCorrectly === true
  const isLastRound = round.number >= room.settings.rounds
  const points = round.points ?? {}
  const votes = round.votes ?? []

  return (
    <div className="flex flex-1 flex-col gap-5">
      {/* Big verdict banner */}
      <motion.section
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 18 }}
        className={cn(
          'rounded-[1.75rem] border-2 border-ink p-5 sticker-shadow-lg sm:p-6',
          caught ? 'bg-mint' : 'bg-coral',
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/70">Round {round.number} result</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {caught ? 'Caught!' : 'Escaped!'}
            </h1>
          </div>
          <EggMascot
            expression={caught ? 'excited' : 'suspicious'}
            idle="bob"
            className="h-20 w-auto shrink-0 sm:h-24"
          />
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-cream/55 p-3">
          {imposter && <PlayerAvatar name={imposter.name} size="lg" />}
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-extrabold leading-tight text-ink">
              {imposter?.name ?? 'The imposter'}
            </p>
            <p className="text-sm font-semibold leading-snug text-ink/75">
              {caught ? 'was the imposter — voted out by the room' : 'was the imposter — and got away with it'}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Secret word */}
      <section className={cn(cardStyles, 'text-center')}>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">The secret word was</p>
        <p className="mt-1 break-words font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          {round.secretWord}
        </p>
        {round.imposterClue && (
          <p className="mt-3 inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border-2 border-ink/10 bg-cream px-3 py-1.5 text-xs font-semibold text-ink-soft">
            The imposter&apos;s clue: <span className="text-ink">{round.imposterClue}</span>
          </p>
        )}
        {caught && (
          <p className="mx-auto mt-4 flex max-w-sm items-start justify-center gap-2 text-sm font-medium text-ink">
            {round.imposterGuess ? (
              <>
                {guessedRight ? (
                  <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <X className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {imposter?.name} guessed &ldquo;{round.imposterGuess}&rdquo; —{' '}
                  {guessedRight ? 'correct! +2 bonus points' : 'not quite.'}
                </span>
              </>
            ) : (
              <span>{imposter?.name} didn&apos;t make a guess.</span>
            )}
          </p>
        )}
      </section>

      {/* Round points */}
      <PointsCard
        players={players}
        points={points}
        meId={me.id}
        markPlayerId={round.imposterPlayerId}
        markLabel="Imposter"
      />

      {/* Who voted for whom */}
      <section className="flex flex-col gap-2.5">
        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">How the room voted</h2>
        {votes.length === 0 && (
          <p className="rounded-2xl border-2 border-dashed border-ink/15 px-4 py-4 text-center text-sm text-ink-soft">
            Nobody locked in a vote before time ran out.
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {votes.map((vote, index) => {
            const voter = players.find((player) => player.id === vote.voterId)
            const target = players.find((player) => player.id === vote.targetPlayerId)
            if (!voter || !target) return null
            const scoredIt = caught && vote.targetPlayerId === round.imposterPlayerId
            return (
              <motion.li
                key={vote.voterId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.06, duration: 0.22 }}
                className="flex items-center gap-2.5 rounded-2xl border-2 border-ink/10 bg-card px-3 py-2 text-sm"
              >
                <PlayerAvatar name={voter.name} size="xs" />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-bold text-ink">{voter.name}</span>{' '}
                  <span className="text-ink-soft">voted for</span>{' '}
                  <span className="font-bold text-ink">{target.name}</span>
                </span>
                {scoredIt && (
                  <span className="shrink-0 rounded-full border-2 border-ink/10 bg-mint px-2 py-0.5 text-xs font-bold text-ink">
                    +2
                  </span>
                )}
              </motion.li>
            )
          })}
        </ul>
      </section>

      {/* Host continues */}
      {me.isHost ? (
        <button
          type="button"
          onClick={() => perform({ type: 'next_round' })}
          disabled={pending}
          className={buttonStyles({ size: 'lg', className: 'w-full' })}
        >
          {isLastRound ? 'See the final leaderboard' : 'Next round'}
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      ) : (
        <div className="flex flex-col items-center gap-1 rounded-3xl border-2 border-dashed border-ink/20 px-4 py-4 text-center">
          <WaitingNote>
            Waiting for {hostName} to {isLastRound ? 'show the final leaderboard' : 'start the next round'}
          </WaitingNote>
        </div>
      )}
    </div>
  )
}
