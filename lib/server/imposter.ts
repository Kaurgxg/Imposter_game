import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import type { PlayerRow, RoomRow, RoundPlayerRow, RoundRow, VoteRow } from './rows'
import { getVotes, saveRoundPoints, voteDeadline } from './rounds'
import { cleanClue, cleanShortText } from './validation'
import { clueRevealsWord, isImposterCaught, normalizeAnswer, scoreImposterRound } from '@/lib/game-logic'

// Rules for The Imposter: reveal -> clues -> vote -> guess -> results.
// Nothing here trusts the browser: every function re-checks the phase, the
// player's role and the inputs before changing anything.

// Each player presses "I'm ready" after looking at their private role card.
// When everybody is ready, the clue phase starts straight away.
export async function markPlayerReady(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  round: RoundRow,
): Promise<void> {
  if (round.mode !== 'imposter') throw new GameError('That step is not part of this game mode.', 409)
  if (round.phase !== 'reveal') throw new GameError('The role reveal is already over.', 409)

  const { error } = await supabase
    .from('round_players')
    .update({ is_ready: true })
    .eq('round_id', round.id)
    .eq('player_id', actor.id)
  if (error) throw error

  // Re-read the ready flags from the database. Two players can tap "ready" at
  // the same moment, so the list loaded at the start of this request might be
  // out of date — the last one to finish has to notice that everybody is in.
  const { data: freshRows, error: freshError } = await supabase
    .from('round_players')
    .select('is_ready')
    .eq('round_id', round.id)
  if (freshError) throw freshError

  const rows = (freshRows ?? []) as { is_ready: boolean }[]
  if (rows.length > 0 && rows.every((rp) => rp.is_ready)) {
    await openCluePhase(supabase, round.id)
  }
}

// Moves the round from the role reveal to clue giving. The phase guard means
// only the first request can make the change.
export async function openCluePhase(supabase: SupabaseClient, roundId: string): Promise<void> {
  const { error } = await supabase
    .from('rounds')
    .update({ phase: 'clues' })
    .eq('id', roundId)
    .eq('phase', 'reveal')
  if (error) throw error
}

export async function submitClue(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  rawClue: unknown,
): Promise<void> {
  if (round.mode !== 'imposter') throw new GameError('That step is not part of this game mode.', 409)
  if (round.phase !== 'clues') throw new GameError('Clue time is over for this round.', 409)

  const clue = cleanClue(rawClue)

  // Clues are given one at a time, in turn_order. Only the first player who
  // has not submitted a clue yet is allowed to submit.
  const inTurnOrder = [...roundPlayers].sort((a, b) => a.turn_order - b.turn_order)
  const nextInLine = inTurnOrder.find((rp) => rp.clue === null)
  if (!nextInLine || nextInLine.player_id !== actor.id) {
    throw new GameError("Hold on — it's not your turn to give a clue yet.", 403)
  }

  // A clue that contains the secret word would hand the answer to the imposter.
  if (round.secret_word && clueRevealsWord(clue, round.secret_word)) {
    throw new GameError('That clue gives the secret word away! Try something sneakier.', 422)
  }

  const { error } = await supabase
    .from('round_players')
    .update({ clue })
    .eq('round_id', round.id)
    .eq('player_id', actor.id)
    .is('clue', null)
  if (error) throw error

  const lastClueIn = roundPlayers.every((rp) => rp.player_id === actor.id || rp.clue !== null)
  if (lastClueIn) {
    const { error: phaseError } = await supabase
      .from('rounds')
      .update({ phase: 'vote', phase_ends_at: voteDeadline(room.settings.voteTimerSeconds) })
      .eq('id', round.id)
      .eq('phase', 'clues')
    if (phaseError) throw phaseError
  }
}

export async function voteForPlayer(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  rawTargetId: unknown,
): Promise<void> {
  if (round.mode !== 'imposter') throw new GameError('That step is not part of this game mode.', 409)
  if (round.phase !== 'vote') throw new GameError('Voting is closed for this round.', 409)

  const targetId = typeof rawTargetId === 'string' ? rawTargetId : ''
  if (!roundPlayers.some((rp) => rp.player_id === targetId)) {
    throw new GameError('Pick one of the players in this round.', 400)
  }
  if (targetId === actor.id) throw new GameError("You can't vote for yourself.", 400)

  // The primary key (round_id, voter_id) makes a second vote impossible.
  const { error } = await supabase
    .from('votes')
    .insert({ round_id: round.id, voter_id: actor.id, target_player_id: targetId })
  if (error) {
    if (error.code === '23505') throw new GameError('You already locked in your vote.', 409)
    throw error
  }

  const votes = await getVotes(supabase, round.id)
  // Everybody has voted (or the timer ran out): close the vote.
  if (votes.length >= roundPlayers.length) {
    await closeImposterVoting(supabase, round, roundPlayers, votes)
  }
}

// Counts the votes and decides what happens next.
export async function closeImposterVoting(
  supabase: SupabaseClient,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
): Promise<void> {
  const caught = isImposterCaught(
    votes.map((vote) => ({ voterId: vote.voter_id, targetPlayerId: vote.target_player_id })),
    round.imposter_player_id ?? '',
  )

  if (caught) {
    // A caught imposter gets one chance to guess the secret word.
    // .eq('phase', 'vote') means only the first request can make this change.
    const { data, error } = await supabase
      .from('rounds')
      .update({ phase: 'guess', phase_ends_at: null })
      .eq('id', round.id)
      .eq('phase', 'vote')
      .select('id')
    if (error) throw error
    if (data && data.length > 0) return
    // If nothing was updated, another request already moved the round on.
    return
  }

  await finishImposterRound(supabase, round, roundPlayers, votes, {
    caught: false,
    guessedCorrectly: false,
    guess: null,
    fromPhase: 'vote',
  })
}

export async function submitImposterGuess(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
  rawGuess: unknown,
): Promise<void> {
  if (round.mode !== 'imposter') throw new GameError('That step is not part of this game mode.', 409)
  if (round.phase !== 'guess') throw new GameError('The imposter is not guessing right now.', 409)
  if (round.imposter_player_id !== actor.id) {
    throw new GameError('Only the caught imposter can make a guess.', 403)
  }

  const guess = cleanShortText(rawGuess, 40, 'guess')
  const correct = normalizeAnswer(guess) === normalizeAnswer(round.secret_word ?? '')

  await finishImposterRound(supabase, round, roundPlayers, votes, {
    caught: true,
    guessedCorrectly: correct,
    guess,
    fromPhase: 'guess',
  })
}

// Scores the round once and moves it to the results screen.
export async function finishImposterRound(
  supabase: SupabaseClient,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
  outcome: { caught: boolean; guessedCorrectly: boolean; guess: string | null; fromPhase: 'vote' | 'guess' },
): Promise<void> {
  // The .eq('phase', fromPhase) guard makes this update succeed exactly once,
  // even if two browsers send the final action at the same moment.
  const { data: claimed, error } = await supabase
    .from('rounds')
    .update({
      phase: 'results',
      phase_ends_at: null,
      imposter_caught: outcome.caught,
      imposter_guessed_correctly: outcome.guessedCorrectly,
      imposter_guess: outcome.guess,
    })
    .eq('id', round.id)
    .eq('phase', outcome.fromPhase)
    .select('id')
  if (error) throw error
  if (!claimed || claimed.length === 0) return

  const points = scoreImposterRound({
    participantIds: roundPlayers.map((rp) => rp.player_id),
    votes: votes.map((vote) => ({ voterId: vote.voter_id, targetPlayerId: vote.target_player_id })),
    imposterPlayerId: round.imposter_player_id ?? '',
    caught: outcome.caught,
    guessedCorrectly: outcome.guessedCorrectly,
  })

  await saveRoundPoints(supabase, round.id, roundPlayers, points)
}
