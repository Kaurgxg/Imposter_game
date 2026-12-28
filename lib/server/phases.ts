import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import type { RoomRow, RoundPlayerRow, RoundRow } from './rows'
import { getVotes } from './rounds'
import {
  closeImposterVoting,
  finishImposterRound,
  openCluePhase,
} from './imposter'
import { finishTruthsRound } from './truths'

// Moves a round forward when a timer runs out or the host overrides a wait.

// The voting timer ran out. Any browser can ask for this; the server only
// closes the vote if the stored deadline really has passed.
export async function expirePhaseIfDue(
  supabase: SupabaseClient,
  room: RoomRow,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
): Promise<void> {
  if (round.phase !== 'vote' || !round.phase_ends_at) return
  if (Date.now() < Date.parse(round.phase_ends_at)) return

  const votes = await getVotes(supabase, round.id)
  if (round.mode === 'imposter') {
    await closeImposterVoting(supabase, round, roundPlayers, votes)
  } else {
    await finishTruthsRound(supabase, round, roundPlayers, votes)
  }
}

// The host can move a stuck round along: skip the waiting room for "ready",
// close a vote that is taking too long, or move on when an imposter does not
// answer their guess prompt.
export async function hostAdvance(
  supabase: SupabaseClient,
  room: RoomRow,
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
): Promise<void> {
  if (round.mode === 'imposter') {
    if (round.phase === 'reveal') {
      await openCluePhase(supabase, round.id)
      return
    }
    if (round.phase === 'vote') {
      const votes = await getVotes(supabase, round.id)
      await closeImposterVoting(supabase, round, roundPlayers, votes)
      return
    }
    if (round.phase === 'guess') {
      const votes = await getVotes(supabase, round.id)
      await finishImposterRound(supabase, round, roundPlayers, votes, {
        caught: true,
        guessedCorrectly: false,
        guess: null,
        fromPhase: 'guess',
      })
      return
    }
    throw new GameError('There is nothing to skip right now.', 409)
  }

  if (round.phase === 'vote') {
    const votes = await getVotes(supabase, round.id)
    await finishTruthsRound(supabase, round, roundPlayers, votes)
    return
  }

  throw new GameError('There is nothing the host can skip right now.', 409)
}
