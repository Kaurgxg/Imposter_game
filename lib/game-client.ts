import type { GameMode, GameState, RoomSettings } from '@/types/game'
import type { PlayerSession } from './client-session'

// Small wrapper around fetch for the browser. Every call returns either the
// data we asked for or throws an ApiError with a friendly message that came
// straight from the server.

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export interface PlayerIdentity {
  code: string
  playerId: string
  token: string
}

export interface ActionResponse {
  state?: GameState
  leftRoom?: boolean
}

async function readJson(response: Response): Promise<Record<string, unknown> | null> {
  try {
    return (await response.json()) as Record<string, unknown>
  } catch {
    return null
  }
}

function messageFrom(json: Record<string, unknown> | null, fallback: string): string {
  return json && typeof json.error === 'string' ? json.error : fallback
}

function identityHeaders(session: PlayerSession): Record<string, string> {
  return {
    'x-player-id': session.playerId,
    'x-player-token': session.token,
  }
}

function identityFrom(json: Record<string, unknown>): PlayerIdentity {
  return { code: String(json.code), playerId: String(json.playerId), token: String(json.token) }
}

export async function createRoomRequest(payload: {
  name: string
  mode: GameMode
  settings: Partial<RoomSettings>
}): Promise<PlayerIdentity> {
  const response = await fetch('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await readJson(response)
  if (!response.ok || !json?.ok) {
    throw new ApiError(messageFrom(json, 'We could not create the room. Please try again.'), response.status)
  }
  return identityFrom(json)
}

export async function joinRoomRequest(payload: { name: string; code: string }): Promise<PlayerIdentity> {
  const response = await fetch('/api/rooms/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await readJson(response)
  if (!response.ok || !json?.ok) {
    throw new ApiError(messageFrom(json, 'We could not join that room. Please try again.'), response.status)
  }
  return identityFrom(json)
}

export async function fetchRoomState(code: string, session: PlayerSession): Promise<GameState> {
  let response: Response
  try {
    response = await fetch(`/api/rooms/${encodeURIComponent(code)}`, {
      headers: identityHeaders(session),
      cache: 'no-store',
    })
  } catch {
    throw new ApiError('We could not reach the game server. Check your connection.', 0)
  }
  const json = await readJson(response)
  if (!response.ok || !json?.ok || !json.state) {
    throw new ApiError(messageFrom(json, 'We could not load this room.'), response.status)
  }
  return json.state as GameState
}

export async function sendRoomAction(
  code: string,
  session: PlayerSession,
  action: Record<string, unknown>,
): Promise<ActionResponse> {
  let response: Response
  try {
    response = await fetch(`/api/rooms/${encodeURIComponent(code)}/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...identityHeaders(session) },
      body: JSON.stringify(action),
    })
  } catch {
    throw new ApiError('Connection hiccup — that action did not send. Please try again.', 0)
  }
  const json = await readJson(response)
  if (!response.ok || !json?.ok) {
    throw new ApiError(messageFrom(json, 'Something went wrong. Please try again.'), response.status)
  }
  return {
    state: (json.state as GameState | undefined) ?? undefined,
    leftRoom: Boolean(json.leftRoom),
  }
}
