'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import type { GameState } from '@/types/game'
import { getBrowserSupabaseClient, roomChannelName } from '@/lib/supabase/client'
import { fetchRoomState, sendRoomAction, type ActionResponse } from '@/lib/game-client'
import type { PlayerSession } from '@/lib/client-session'

// One hook that keeps a player's view of the room in sync:
//
//  1. SWR fetches GET /api/rooms/[code] now, then re-fetches every 8 seconds
//     (this also acts as the player's "I'm still here" heartbeat).
//  2. A Supabase Realtime subscription on the room's channel receives a tiny
//     "changed" ping whenever anything happens, and refreshes immediately.
//  3. perform() posts an action to the server, then stores the fresh state
//     that the server sends back.
export function useRoomGame(code: string, session: PlayerSession | null) {
  const { data, error, isLoading, mutate } = useSWR<GameState>(
    session ? ['room-state', code, session.playerId] : null,
    session ? () => fetchRoomState(code, session) : null,
    {
      refreshInterval: 8000,
      refreshWhenHidden: true,
      revalidateOnFocus: true,
      keepPreviousData: true,
      dedupingInterval: 500,
      shouldRetryOnError: (retryCount) => retryCount < 3,
    },
  )

  const [pending, setPending] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const lastRefreshAt = useRef(0)

  const roomId = data?.room.id

  // Error messages like "it's not your turn" should not stick around forever.
  useEffect(() => {
    if (!actionError) return
    const id = window.setTimeout(() => setActionError(null), 6000)
    return () => window.clearTimeout(id)
  }, [actionError])

  useEffect(() => {
    if (!roomId) return

    let supabase: ReturnType<typeof getBrowserSupabaseClient> | null = null
    let channel: ReturnType<ReturnType<typeof getBrowserSupabaseClient>['channel']> | null = null

    try {
      supabase = getBrowserSupabaseClient()
      channel = supabase
        .channel(roomChannelName(roomId))
        .on('broadcast', { event: 'changed' }, () => {
          // Condense bursts of pings (e.g. three people voting at once).
          const now = Date.now()
          if (now - lastRefreshAt.current < 200) return
          lastRefreshAt.current = now
          void mutate()
        })
        .subscribe((status) => {
          // After a reconnect, grab any changes that happened while we were away.
          if (status === 'SUBSCRIBED') void mutate()
        })
    } catch (subscriptionError) {
      // Polling above still keeps the game in sync if Realtime is unavailable.
      console.warn('[realtime] could not subscribe, falling back to polling', subscriptionError)
    }

    return () => {
      if (channel && supabase) void supabase.removeChannel(channel)
    }
  }, [roomId, mutate])

  const perform = useCallback(
    async (action: Record<string, unknown>): Promise<ActionResponse | null> => {
      if (!session) return null
      setPending(true)
      setActionError(null)
      try {
        const result = await sendRoomAction(code, session, action)
        if (result.state) await mutate(result.state, { revalidate: false })
        return result
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
        void mutate()
        return null
      } finally {
        setPending(false)
      }
    },
    [code, session, mutate],
  )

  return {
    state: data,
    loadError: error as Error | undefined,
    isLoading,
    pending,
    actionError,
    clearActionError: () => setActionError(null),
    perform,
    refresh: () => mutate(),
  }
}

export type RoomGame = ReturnType<typeof useRoomGame>
