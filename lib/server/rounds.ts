import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import type { PlayerRow, RoomRow, RoundPlayerRow, RoundRow, VoteRow } from './rows'
import { pickRandom, pickWord, shuffle } from '@/lib/game-logic'

// Shared round helpers: loading the current round, creating a new one and
// saving its scores. The rules for each game mode live in `imposter.ts` and
// `truths.ts`.

export async function getPlayers(supabase: SupabaseClient, roomId: string): Promise<PlayerRow[]> {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .eq('room_id', roomId)
    .order('joined_at', { ascending: true })
  if (error) throw error
  return (data ?? []) as PlayerRow[]
}

export async function getVotes(supabase: SupabaseClient, roundId: string): Promise<VoteRow[]> {
  const { data, error } = await supabase.from('votes').select('*').eq('round_id', roundId)
  if (error) throw error
  return (data ?? []) as VoteRow[]
}

// Loads the round the room is currently playing, plus its players and votes.
export async function getRoundContext(
  supabase: SupabaseClient,
  room: RoomRow,
): Promise<{ round: RoundRow; roundPlayers: RoundPlayerRow[]; votes: VoteRow[] }> {
  if (room.status !== 'playing' || !room.current_round_id) {
    throw new GameError('There is no round in progress right now.', 409)
  }

  const { data: roundData, error: roundError } = await supabase
    .from('rounds')
    .select('*')
    .eq('id', room.current_round_id)
    .maybeSingle()
  if (roundError) throw roundError
  if (!roundData) throw new GameError('There is no round in progress right now.', 409)

  const { data: rp, error: rpError } = await supabase
    .from('round_players')
    .select('*')
    .eq('round_id', roundData.id)
  if (rpError) throw rpError

  const votes = await getVotes(supabase, roundData.id)

  return {
    round: roundData as RoundRow,
    roundPlayers: (rp ?? []) as RoundPlayerRow[],
    votes,
  }
}

// When the voting timer is switched on, the server stores the moment voting
// should close. 0 seconds means "no timer".
export function voteDeadline(timerSeconds: number): string | null {
  if (!timerSeconds || timerSeconds <= 0) return null
  return new Date(Date.now() + timerSeconds * 1000).toISOString()
}

// Creates the next round for whichever mode the room is playing.
export async function beginRound(supabase: SupabaseClient, room: RoomRow, roundNumber: number): Promise<string> {
  const players = await getPlayers(supabase, room.id)
  if (players.length < 2) throw new GameError('Not enough players are in the room to start a round.', 409)

  if (room.mode === 'imposter') {
    // 1. Pick a word that has not been used yet in this room.
    const { entry, usedWords } = pickWord(room.settings.category, room.used_words)
    // 2. Pick one player at random to be the imposter.
    const imposter = pickRandom(players)
    // 3. A random order decides who gives a clue first.
    const turnOrder = shuffle(players)

    const { data: roundData, error: roundError } = await supabase
      .from('rounds')
      .insert({
        room_id: room.id,
        round_number: roundNumber,
        mode: 'imposter',
        phase: 'reveal',
        secret_word: entry.word,
        imposter_clue: room.settings.imposterClueMode === 'clue' ? entry.clue : null,
        imposter_player_id: imposter.id,
      })
      .select('*')
      .single()
    if (roundError) throw roundError
    const round = roundData as RoundRow

    const { error: rpError } = await supabase.from('round_players').insert(
      turnOrder.map((player, index) => ({
        round_id: round.id,
        player_id: player.id,
        turn_order: index + 1,
        role: player.id === imposter.id ? 'imposter' : 'player',
      })),
    )
    if (rpError) throw rpError

    const { error: roomError } = await supabase
      .from('rooms')
      .update({ current_round: roundNumber, current_round_id: round.id, used_words: usedWords })
      .eq('id', room.id)
    if (roomError) throw roomError

    return round.id
  }

  // Two Truths & One Lie: the storyteller rotates through the players in the
  // order they joined, so everybody gets a turn.
  const storyteller = players[(roundNumber - 1) % players.length]

  const { data: roundData, error: roundError } = await supabase
    .from('rounds')
    .insert({
      room_id: room.id,
      round_number: roundNumber,
      mode: 'truths',
      phase: 'writing',
      storyteller_player_id: storyteller.id,
    })
    .select('*')
    .single()
  if (roundError) throw roundError
  const round = roundData as RoundRow

  const { error: rpError } = await supabase.from('round_players').insert(
    players.map((player, index) => ({
      round_id: round.id,
      player_id: player.id,
      turn_order: index + 1,
      role: player.id === storyteller.id ? 'storyteller' : 'player',
    })),
  )
  if (rpError) throw rpError

  const { error: roomError } = await supabase
    .from('rooms')
    .update({ current_round: roundNumber, current_round_id: round.id })
    .eq('id', room.id)
  if (roomError) throw roomError

  return round.id
}

// Writes the points each player earned this round and adds them to their
// total score. Only called after the round's phase guard succeeded.
export async function saveRoundPoints(
  supabase: SupabaseClient,
  roundId: string,
  roundPlayers: RoundPlayerRow[],
  points: Record<string, number>,
): Promise<void> {
  const roundUpdates = roundPlayers.map((rp) =>
    supabase
      .from('round_players')
      .update({ points: points[rp.player_id] ?? 0 })
      .eq('round_id', roundId)
      .eq('player_id', rp.player_id),
  )
  for (const result of await Promise.all(roundUpdates)) {
    if (result.error) throw result.error
  }

  const scorers = roundPlayers
    .map((rp) => rp.player_id)
    .filter((playerId) => (points[playerId] ?? 0) > 0)
  if (scorers.length === 0) return

  const { data: players, error } = await supabase.from('players').select('id, score').in('id', scorers)
  if (error) throw error

  const scoreUpdates = (players ?? []).map((player) =>
    supabase
      .from('players')
      .update({ score: (player.score ?? 0) + (points[player.id] ?? 0) })
      .eq('id', player.id),
  )
  for (const result of await Promise.all(scoreUpdates)) {
    if (result.error) throw result.error
  }
}
