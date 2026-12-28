import { randomBytes } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import { assertHost } from './identity'
import { beginRound, getPlayers, getRoundContext } from './rounds'
import type { PlayerRow, RoomRow } from './rows'
import { cleanPlayerName } from './validation'
import { generateRoomCode, isValidRoomCodeFormat, normalizeRoomCode } from '@/lib/room-code'
import { isCategoryKey, isClueMode } from '@/lib/game-logic'
import {
  DEFAULT_SETTINGS,
  MAX_PLAYERS,
  MAX_ROUNDS,
  MIN_PLAYERS,
  MIN_ROUNDS,
  ONLINE_WINDOW_SECONDS,
  VOTE_TIMER_OPTIONS,
  type GameMode,
  type RoomSettings,
} from '@/types/game'

interface PlayerIdentity {
  code: string
  playerId: string
  token: string
}

function newPlayerToken(): string {
  return randomBytes(24).toString('hex')
}

// Reads settings from a request, keeping the current value for anything the
// request did not mention. Throws a friendly error for invalid values.
function mergeSettings(current: RoomSettings, input: Record<string, unknown>): RoomSettings {
  const next: RoomSettings = { ...current }

  if (input.rounds !== undefined) {
    const rounds = Number(input.rounds)
    if (!Number.isInteger(rounds) || rounds < MIN_ROUNDS || rounds > MAX_ROUNDS) {
      throw new GameError(`Rounds must be a whole number between ${MIN_ROUNDS} and ${MAX_ROUNDS}.`, 400)
    }
    next.rounds = rounds
  }

  if (input.imposterClueMode !== undefined) {
    if (!isClueMode(input.imposterClueMode)) throw new GameError('Pick a valid imposter clue setting.', 400)
    next.imposterClueMode = input.imposterClueMode
  }

  if (input.category !== undefined) {
    if (!isCategoryKey(input.category)) throw new GameError('Pick a valid word category.', 400)
    next.category = input.category
  }

  if (input.voteTimerSeconds !== undefined) {
    const timer = Number(input.voteTimerSeconds)
    if (!VOTE_TIMER_OPTIONS.some((option) => option === timer)) {
      throw new GameError('Pick one of the voting timer options.', 400)
    }
    next.voteTimerSeconds = timer
  }

  return next
}

export async function createRoom(supabase: SupabaseClient, body: Record<string, unknown>): Promise<PlayerIdentity> {
  const name = cleanPlayerName(body.name)
  const mode: GameMode = body.mode === 'truths' ? 'truths' : 'imposter'
  const rawSettings = body.settings && typeof body.settings === 'object' ? (body.settings as Record<string, unknown>) : {}

  // Imposter games default to 3 rounds, storytelling games to 5.
  const defaults: RoomSettings = mode === 'truths' ? { ...DEFAULT_SETTINGS, rounds: 5 } : { ...DEFAULT_SETTINGS }
  const settings = mergeSettings(defaults, rawSettings)

  // Room codes are random. If the code happens to exist already, try again.
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateRoomCode()
    const { data: existing } = await supabase.from('rooms').select('id').eq('code', code).maybeSingle()
    if (existing) continue

    const { data: roomData, error: roomError } = await supabase
      .from('rooms')
      .insert({ code, mode, settings })
      .select('*')
      .single()
    if (roomError) {
      if (roomError.code === '23505') continue
      throw roomError
    }
    const room = roomData as RoomRow

    const token = newPlayerToken()
    const { data: hostData, error: hostError } = await supabase
      .from('players')
      .insert({ room_id: room.id, name, token, is_host: true })
      .select('*')
      .single()
    if (hostError || !hostData) {
      // Do not leave an empty room behind if the host could not be created.
      await supabase.from('rooms').delete().eq('id', room.id)
      throw hostError ?? new Error('Could not create the host player.')
    }
    const host = hostData as PlayerRow

    const { error: linkError } = await supabase
      .from('rooms')
      .update({ host_player_id: host.id })
      .eq('id', room.id)
    if (linkError) throw linkError

    return { code, playerId: host.id, token }
  }

  throw new GameError('We could not create a room code right now. Please try again.', 500)
}

export async function joinRoom(supabase: SupabaseClient, body: Record<string, unknown>): Promise<PlayerIdentity> {
  const code = normalizeRoomCode(typeof body.code === 'string' ? body.code : '')
  const name = cleanPlayerName(body.name)

  if (!isValidRoomCodeFormat(code)) {
    throw new GameError('That room code does not look right. Codes are 6 letters and numbers.', 400)
  }

  const { data: roomData, error: roomError } = await supabase.from('rooms').select('*').eq('code', code).maybeSingle()
  if (roomError) throw roomError
  const room = (roomData as RoomRow | null) ?? null

  if (!room) {
    throw new GameError("We couldn't find a room with that code. Double-check it and try again.", 404)
  }
  if (room.status === 'playing') {
    throw new GameError('This game has already started, so you cannot join right now.', 409)
  }
  if (room.status === 'finished') {
    throw new GameError('This game has already finished. Ask the host to return to the lobby.', 409)
  }

  const { count, error: countError } = await supabase
    .from('players')
    .select('id', { count: 'exact', head: true })
    .eq('room_id', room.id)
  if (countError) throw countError
  if ((count ?? 0) >= MAX_PLAYERS) {
    throw new GameError(`This room is full (${MAX_PLAYERS} players max).`, 409)
  }

  const token = newPlayerToken()
  const { data: playerData, error: playerError } = await supabase
    .from('players')
    .insert({ room_id: room.id, name, token })
    .select('*')
    .single()

  if (playerError) {
    // 23505 = the unique name index said this name is already taken.
    if (playerError.code === '23505') {
      throw new GameError('Someone in this room already took that name. Try another one.', 409)
    }
    throw playerError
  }

  const player = playerData as PlayerRow
  return { code, playerId: player.id, token }
}

export async function updateSettings(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  body: Record<string, unknown>,
): Promise<void> {
  assertHost(room, actor)
  if (room.status !== 'lobby') throw new GameError('Settings can only be changed in the lobby.', 409)

  const input = body.settings && typeof body.settings === 'object' ? (body.settings as Record<string, unknown>) : body
  const settings = mergeSettings(room.settings, input)

  // The host can also switch between the two game modes while still in the lobby.
  let mode: GameMode = room.mode
  if (body.mode !== undefined) {
    if (body.mode !== 'imposter' && body.mode !== 'truths') throw new GameError('Pick a valid game mode.', 400)
    mode = body.mode
  }

  const { error } = await supabase.from('rooms').update({ settings, mode }).eq('id', room.id)
  if (error) throw error
}

// Players who have not been seen for a while are removed from the lobby
// before a game starts, so they cannot hold up a turn.
async function removeOfflinePlayers(supabase: SupabaseClient, room: RoomRow, keepPlayerId: string): Promise<void> {
  const cutoff = new Date(Date.now() - ONLINE_WINDOW_SECONDS * 1000).toISOString()
  const { error } = await supabase
    .from('players')
    .delete()
    .eq('room_id', room.id)
    .lt('last_seen_at', cutoff)
    .neq('id', keepPlayerId)
  if (error) throw error
}

export async function startGame(supabase: SupabaseClient, room: RoomRow, actor: PlayerRow): Promise<void> {
  assertHost(room, actor)
  if (room.status !== 'lobby') throw new GameError('The game has already started.', 409)

  await removeOfflinePlayers(supabase, room, actor.id)
  const players = await getPlayers(supabase, room.id)
  if (players.length < MIN_PLAYERS) {
    throw new GameError(`You need at least ${MIN_PLAYERS} players online in the room to start.`, 409)
  }

  const { error } = await supabase
    .from('rooms')
    .update({ status: 'playing', current_round: 0, current_round_id: null })
    .eq('id', room.id)
  if (error) throw error

  await beginRound(supabase, { ...room, status: 'playing', current_round: 0, current_round_id: null }, 1)
}

// Host button at the end of a round: start the next round, or finish the
// game after the last one.
export async function startNextRound(supabase: SupabaseClient, room: RoomRow, actor: PlayerRow): Promise<void> {
  assertHost(room, actor)
  if (room.status !== 'playing') throw new GameError('There is no round in progress.', 409)

  const { round } = await getRoundContext(supabase, room)
  const roundIsOver = round.mode === 'imposter' ? round.phase === 'results' : round.phase === 'reveal'
  if (!roundIsOver) throw new GameError('Finish this round before moving on.', 409)

  if (room.current_round >= room.settings.rounds) {
    const { error } = await supabase
      .from('rooms')
      .update({ status: 'finished', current_round_id: null })
      .eq('id', room.id)
    if (error) throw error
    return
  }

  await beginRound(supabase, room, room.current_round + 1)
}

// Deletes every round of the room and puts all scores back to zero.
async function resetScoresAndRounds(supabase: SupabaseClient, roomId: string): Promise<void> {
  const { error: roundsError } = await supabase.from('rounds').delete().eq('room_id', roomId)
  if (roundsError) throw roundsError

  const { error: playersError } = await supabase.from('players').update({ score: 0 }).eq('room_id', roomId)
  if (playersError) throw playersError
}

// "Play again" on the final leaderboard: same players, same settings, scores
// reset, and round one begins straight away.
export async function playAgain(supabase: SupabaseClient, room: RoomRow, actor: PlayerRow): Promise<void> {
  assertHost(room, actor)
  if (room.status !== 'finished') throw new GameError('The game is still going.', 409)

  await removeOfflinePlayers(supabase, room, actor.id)
  const players = await getPlayers(supabase, room.id)
  if (players.length < MIN_PLAYERS) {
    throw new GameError(`You need at least ${MIN_PLAYERS} players online to play again.`, 409)
  }

  await resetScoresAndRounds(supabase, room.id)

  const { error } = await supabase
    .from('rooms')
    .update({ status: 'playing', current_round: 0, current_round_id: null, used_words: [] })
    .eq('id', room.id)
  if (error) throw error

  await beginRound(
    supabase,
    { ...room, status: 'playing', current_round: 0, current_round_id: null, used_words: [] },
    1,
  )
}

export async function backToLobby(supabase: SupabaseClient, room: RoomRow, actor: PlayerRow): Promise<void> {
  assertHost(room, actor)
  if (room.status !== 'finished') throw new GameError('You can only go back to the lobby after the game ends.', 409)

  await resetScoresAndRounds(supabase, room.id)

  const { error } = await supabase
    .from('rooms')
    .update({ status: 'lobby', current_round: 0, current_round_id: null, used_words: [] })
    .eq('id', room.id)
  if (error) throw error
}

export async function leaveRoom(supabase: SupabaseClient, room: RoomRow, actor: PlayerRow): Promise<void> {
  if (room.status === 'playing') {
    throw new GameError("You can't leave in the middle of a game. Stay until the round is over!", 409)
  }

  const { error } = await supabase.from('players').delete().eq('id', actor.id)
  if (error) throw error

  const remaining = await getPlayers(supabase, room.id)
  if (remaining.length === 0) {
    // Nobody is left: the room is not needed anymore.
    await supabase.from('rooms').delete().eq('id', room.id)
    return
  }

  if (room.host_player_id === actor.id) {
    // Hand the host role to the player who joined earliest.
    const nextHost = remaining[0]
    await supabase.from('players').update({ is_host: true }).eq('id', nextHost.id)
    await supabase.from('rooms').update({ host_player_id: nextHost.id }).eq('id', room.id)
  }
}
