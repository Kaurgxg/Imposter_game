'use client'

import { useCallback, useEffect, useState } from 'react'
import { clearSession, loadSession, type PlayerSession } from '@/lib/client-session'
import { JoinGate } from './join-gate'
import { GameRoom } from './game-room'
import { RoomStatusScreen } from './room-status-screen'

// Entry point for /room/[code]. Decides between three situations:
//   1. We are still checking this browser for a saved seat.
//   2. There is no seat yet: show the quick "pick a name" join form.
//   3. We have a seat: join the live game.
export function RoomClient({ code }: { code: string }) {
  const [session, setSession] = useState<PlayerSession | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    // localStorage only exists in the browser, so the saved seat is read after
    // mounting. Until then the same loading screen renders on server and client.
    /* eslint-disable react-hooks/set-state-in-effect */
    setSession(loadSession(code))
    setHydrated(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [code])

  const handleJoined = useCallback((next: PlayerSession) => {
    setNotice(null)
    setSession(next)
  }, [])

  const handleSessionLost = useCallback(
    (message: string) => {
      clearSession(code)
      setNotice(message)
      setSession(null)
    },
    [code],
  )

  if (!hydrated) {
    return <RoomStatusScreen title="Finding your room…" message="One second while we check your seat." busy />
  }

  if (!session) {
    return <JoinGate code={code} notice={notice} onJoined={handleJoined} />
  }

  return <GameRoom code={code} session={session} onSessionLost={handleSessionLost} />
}
