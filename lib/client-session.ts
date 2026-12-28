// When a player creates or joins a room, the server gives them a private
// "player ticket": their player id plus a random token. We keep that ticket
// in this browser's localStorage (one per room), so refreshing the page or
// coming back later reconnects them to their seat. All actual game data
// lives in Supabase — this is only the ticket.

export interface PlayerSession {
  code: string
  playerId: string
  token: string
}

const KEY_PREFIX = 'the-imposter:session:'

export function saveSession(session: PlayerSession): void {
  try {
    localStorage.setItem(KEY_PREFIX + session.code, JSON.stringify(session))
  } catch {
    // Storage can be blocked (private mode). The player still plays, but a
    // refresh will ask them to join again.
  }
}

export function loadSession(code: string): PlayerSession | null {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + code)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PlayerSession>
    if (!parsed.playerId || !parsed.token) return null
    return { code, playerId: parsed.playerId, token: parsed.token }
  } catch {
    return null
  }
}

export function clearSession(code: string): void {
  try {
    localStorage.removeItem(KEY_PREFIX + code)
  } catch {
    // ignore
  }
}
