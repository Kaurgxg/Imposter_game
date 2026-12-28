'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { useRoomGame } from '@/hooks/use-room-game'
import { ApiError } from '@/lib/game-client'
import { clearSession, type PlayerSession } from '@/lib/client-session'
import { ErrorBanner } from '@/components/ui/error-banner'
import { buttonStyles } from '@/lib/ui'
import { RoomHeader } from './room-header'
import { RoomStatusScreen } from './room-status-screen'
import { LobbyView } from './lobby-view'
import { ImposterReveal } from './imposter-reveal'
import { ImposterClues } from './imposter-clues'
import { ImposterVote } from './imposter-vote'
import { ImposterGuess } from './imposter-guess'
import { ImposterResults } from './imposter-results'
import { TruthsWriting } from './truths-writing'
import { TruthsVote } from './truths-vote'
import { TruthsReveal } from './truths-reveal'
import { FinalLeaderboard } from './final-leaderboard'

interface GameRoomProps {
  code: string
  session: PlayerSession
  onSessionLost: (message: string) => void
}

// The "control room" of the room page: it loads the player's state, shows a
// loading / closed screen when needed, and swaps in the right stage for the
// current phase of the game.
export function GameRoom({ code, session, onSessionLost }: GameRoomProps) {
  const router = useRouter()
  const game = useRoomGame(code, session)
  const { state, loadError, perform, pending, actionError } = game
  const lostHandled = useRef(false)

  // If the server no longer recognises our ticket (for example because we
  // were removed from the lobby while away), drop back to the join screen.
  useEffect(() => {
    if (lostHandled.current) return
    if (loadError instanceof ApiError && loadError.status === 401) {
      lostHandled.current = true
      onSessionLost('We could not find your seat in this room anymore. Pick a name to join again.')
    }
  }, [loadError, onSessionLost])

  const handleLeave = useCallback(async () => {
    const question = state?.me.isHost
      ? 'Leave this room? If other players are still here, the next one in line becomes the host.'
      : 'Leave this room?'
    if (!window.confirm(question)) return

    const result = await perform({ type: 'leave_room' })
    if (result?.leftRoom) {
      clearSession(code)
      router.push('/')
    }
  }, [code, perform, router, state?.me.isHost])

  if (!state) {
    if (loadError instanceof ApiError && loadError.status === 404) {
      return (
        <RoomStatusScreen
          expression="thinking"
          title="This room has closed"
          message="We could not find this room anymore. Start a fresh one and invite everyone again."
        />
      )
    }
    if (loadError instanceof ApiError && loadError.status === 401) {
      return (
        <RoomStatusScreen
          expression="thinking"
          title="Rejoining the room…"
          message="One moment while we find your seat."
          busy
        />
      )
    }
    if (loadError) {
      return (
        <RoomStatusScreen
          expression="suspicious"
          title="We could not load this room"
          message={loadError.message}
          action={
            <button type="button" onClick={() => game.refresh()} className={buttonStyles({ size: 'md' })}>
              Try again
            </button>
          }
        />
      )
    }
    return (
      <RoomStatusScreen
        expression="normal"
        title="Loading the room…"
        message="Waking up the egg and shuffling the cards."
        busy
      />
    )
  }

  const round = state.round
  const viewKey =
    state.room.status === 'lobby'
      ? 'lobby'
      : state.room.status === 'finished'
        ? 'finished'
        : `${round?.id ?? 'none'}-${round?.phase ?? 'none'}`

  const connectionNote = loadError && !actionError ? 'Connection hiccup — trying to reconnect…' : null

  function renderStage() {
    if (!state) return null

    if (state.room.status === 'lobby') {
      return <LobbyView state={state} perform={perform} pending={pending} />
    }

    if (state.room.status === 'finished') {
      return <FinalLeaderboard state={state} perform={perform} pending={pending} />
    }

    const activeRound = state.round
    if (!activeRound) {
      return (
        <p className="py-16 text-center text-ink-soft" role="status">
          Setting up the next round…
        </p>
      )
    }

    if (activeRound.mode === 'imposter') {
      switch (activeRound.phase) {
        case 'reveal':
          return <ImposterReveal state={state} round={activeRound} perform={perform} pending={pending} />
        case 'clues':
          return <ImposterClues state={state} round={activeRound} perform={perform} pending={pending} />
        case 'vote':
          return (
            <ImposterVote
              state={state}
              round={activeRound}
              perform={perform}
              pending={pending}
              serverTime={state.serverTime}
            />
          )
        case 'guess':
          return <ImposterGuess state={state} round={activeRound} perform={perform} pending={pending} />
        case 'results':
          return <ImposterResults state={state} round={activeRound} perform={perform} pending={pending} />
      }
      return null
    }

    switch (activeRound.phase) {
      case 'writing':
        return <TruthsWriting state={state} round={activeRound} perform={perform} pending={pending} />
      case 'vote':
        return (
          <TruthsVote
            state={state}
            round={activeRound}
            perform={perform}
            pending={pending}
            serverTime={state.serverTime}
          />
        )
      case 'reveal':
        return <TruthsReveal state={state} round={activeRound} perform={perform} pending={pending} />
    }
    return null
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <RoomHeader state={state} onLeave={handleLeave} leaving={pending} />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6 sm:pt-6">
        <ErrorBanner message={actionError ?? connectionNote} className="mb-4" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex flex-1 flex-col"
          >
            {renderStage()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
