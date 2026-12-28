import { timingSafeEqual } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import type { PlayerRow, RoomRow } from './rows'
import { isValidRoomCodeFormat } from '@/lib/room-code'

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw new GameError('The request body must be valid JSON.', 400)
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new GameError('The request body must be a JSON object.', 400)
  }
  return body as Record<string, unknown>
}

export async function findRoomByCode(supabase: SupabaseClient, code: string): Promise<RoomRow | null> {
  const { data, error } = await supabase.from('rooms').select('*').eq('code', code).maybeSingle()
  if (error) throw error
  return (data as RoomRow | null) ?? null
}

// Each player is given a random secret token when they join. The browser
// sends it back in a header with every request, so the server can be sure
// that "I am player X" is really player X and not somebody else.
function tokensMatch(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

// Reads the room code from the URL and the player identity from the headers.
export async function requireRoomAndPlayer(
  supabase: SupabaseClient,
  request: Request,
  rawCode: string,
): Promise<{ room: RoomRow; player: PlayerRow }> {
  const code = rawCode.trim().toUpperCase()
  if (!isValidRoomCodeFormat(code)) {
    throw new GameError('That room code does not look right. Codes are 6 letters and numbers.', 400)
  }

  const playerId = request.headers.get('x-player-id')
  const token = request.headers.get('x-player-token')
  if (!playerId || !token) throw new GameError('Join the room first to continue.', 401)

  const room = await findRoomByCode(supabase, code)
  if (!room) throw new GameError('That room no longer exists.', 404)

  const { data, error } = await supabase
    .from('players')
    .select('*')
    .eq('id', playerId)
    .eq('room_id', room.id)
    .maybeSingle()
  if (error) throw error

  const player = data as PlayerRow | null
  if (!player || !tokensMatch(player.token, token)) {
    throw new GameError('You are no longer part of this room. Join again to keep playing.', 401)
  }

  return { room, player }
}

// "Last seen" is how the game knows who is still online. Every state request
// and every action refreshes it.
export async function touchPlayer(supabase: SupabaseClient, playerId: string): Promise<void> {
  const { error } = await supabase
    .from('players')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', playerId)
  if (error) throw error
}

export function assertHost(room: RoomRow, player: PlayerRow): void {
  if (room.host_player_id !== player.id) {
    throw new GameError('Only the host can do that.', 403)
  }
}
