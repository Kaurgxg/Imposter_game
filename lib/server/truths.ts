import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import type { PlayerRow, RoomRow, RoundPlayerRow, RoundRow, VoteRow } from './rows'
import { getVotes, saveRoundPoints, voteDeadline } from './rounds'
import { cleanStatement } from './validation'
import { normalizeAnswer, scoreTruthsRound } from '@/lib/game-logic'

// Rules for Two Truths & One Lie: writing -> vote -> reveal.

export async function submitStatements(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  round: RoundRow,
  rawStatements: unknown,
  rawLieIndex: unknown,
): Promise<void> {
  if (round.mode !== 'truths') throw new GameError('That step is not part of this game mode.', 409)
  if (round.phase !== 'writing') throw new GameError('The statements for this round are already in.', 409)
  if (round.storyteller_player_id !== actor.id) {
    throw new GameError('Only the storyteller writes the statements.', 403)
  }
  if (!Array.isArray(rawStatements) || rawStatements.length !== 3) {
    throw new GameError('You need exactly three statements.', 400)
  }

  const statements = rawStatements.map((statement, index) => cleanStatement(statement, index + 1))
  if (new Set(statements.map(normalizeAnswer)).size !== 3) {
    throw new GameError('Each of the three statements needs to be different.', 400)
  }

  const lieIndex = Number(rawLieIndex)
  if (!Number.isInteger(lieIndex) || lieIndex < 0 || lieIndex > 2) {
    throw new GameError('Tap the statement that is the lie.', 400)
  }

  const { error } = await supabase
    .from('rounds')
    .update({
      statements,
      lie_index: lieIndex,
      phase: 'vote',
      phase_ends_at: voteDeadline(room.settings.voteTimerSeconds),
    })
    .eq('id', round.id)
    .eq('phase', 'writing')
  if (error) throw error
}

export async function voteForStatement(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  rawOption: unknown,
): Promise<void> {
  if (round.mode !== 'truths') throw new GameError('That step is not part of this game mode.', 409)
  if (round.phase !== 'vote') throw new GameError('Voting is closed for this round.', 409)
  if (round.storyteller_player_id === actor.id) {
    throw new GameError('The storyteller sits this vote out.', 403)
  }

  const option = Number(rawOption)
  if (!Number.isInteger(option) || option < 0 || option > 2) {
    throw new GameError('Pick one of the three statements.', 400)
  }

  const { error } = await supabase
    .from('votes')
    .insert({ round_id: round.id, voter_id: actor.id, target_statement: option })
  if (error) {
    if (error.code === '23505') throw new GameError('You already locked in your vote.', 409)
    throw error
  }

  const votes = await getVotes(supabase, round.id)
  const votersNeeded = roundPlayers.filter((rp) => rp.player_id !== round.storyteller_player_id).length
  if (votes.length >= votersNeeded) await finishTruthsRound(supabase, round, roundPlayers, votes)
}

// Scores the round once and moves it to the reveal screen.
export async function finishTruthsRound(
  supabase: SupabaseClient,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
): Promise<void> {
  const { data: claimed, error } = await supabase
    .from('rounds')
    .update({ phase: 'reveal', phase_ends_at: null })
    .eq('id', round.id)
    .eq('phase', 'vote')
    .select('id')
  if (error) throw error
  if (!claimed || claimed.length === 0) return

  const voterIds = roundPlayers
    .filter((rp) => rp.player_id !== round.storyteller_player_id)
    .map((rp) => rp.player_id)

  const points = scoreTruthsRound({
    voterIds,
    votes: votes.map((vote) => ({ voterId: vote.voter_id, option: vote.target_statement })),
    lieIndex: round.lie_index ?? 0,
    storytellerId: round.storyteller_player_id ?? '',
  })

  await saveRoundPoints(supabase, round.id, roundPlayers, points)
}
