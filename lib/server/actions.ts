import type { SupabaseClient } from '@supabase/supabase-js'
import { GameError } from './errors'
import { assertHost } from './identity'
import { markPlayerReady, submitClue, submitImposterGuess, voteForPlayer } from './imposter'
import { expirePhaseIfDue, hostAdvance } from './phases'
import { getRoundContext } from './rounds'
import { submitStatements, voteForStatement } from './truths'
import { backToLobby, leaveRoom, playAgain, startGame, startNextRound, updateSettings } from './rooms'
import type { PlayerRow, RoomRow } from './rows'

// One API endpoint handles every in-room action. The `type` field in the
// request body decides which rule function runs. Keeping them in one switch
// makes it easy to see every move a player can make.
export async function runRoomAction(
  supabase: SupabaseClient,
  room: RoomRow,
  actor: PlayerRow,
  body: Record<string, unknown>,
): Promise<{ leftRoom: boolean }> {
  const type = typeof body.type === 'string' ? body.type : ''

  switch (type) {
    case 'update_settings':
      await updateSettings(supabase, room, actor, body)
      return { leftRoom: false }

    case 'start_game':
      await startGame(supabase, room, actor)
      return { leftRoom: false }

    case 'ready': {
      const context = await getRoundContext(supabase, room)
      await markPlayerReady(supabase, room, actor, context.round)
      return { leftRoom: false }
    }

    case 'submit_clue': {
      const context = await getRoundContext(supabase, room)
      await submitClue(supabase, room, actor, context.round, context.roundPlayers, body.clue)
      return { leftRoom: false }
    }

    case 'vote_player': {
      const context = await getRoundContext(supabase, room)
      await voteForPlayer(supabase, room, actor, context.round, context.roundPlayers, body.targetPlayerId)
      return { leftRoom: false }
    }

    case 'guess_word': {
      const context = await getRoundContext(supabase, room)
      await submitImposterGuess(supabase, room, actor, context.round, context.roundPlayers, context.votes, body.guess)
      return { leftRoom: false }
    }

    case 'submit_statements': {
      const context = await getRoundContext(supabase, room)
      await submitStatements(supabase, room, actor, context.round, body.statements, body.lieIndex)
      return { leftRoom: false }
    }

    case 'vote_statement': {
      const context = await getRoundContext(supabase, room)
      await voteForStatement(supabase, room, actor, context.round, context.roundPlayers, body.option)
      return { leftRoom: false }
    }

    case 'expire': {
      // Sent by browsers when the on-screen countdown reaches zero.
      const context = await getRoundContext(supabase, room)
      await expirePhaseIfDue(supabase, room, context.round, context.roundPlayers)
      return { leftRoom: false }
    }

    case 'advance': {
      assertHost(room, actor)
      const context = await getRoundContext(supabase, room)
      await hostAdvance(supabase, room, context.round, context.roundPlayers)
      return { leftRoom: false }
    }

    case 'next_round':
      await startNextRound(supabase, room, actor)
      return { leftRoom: false }

    case 'play_again':
      await playAgain(supabase, room, actor)
      return { leftRoom: false }

    case 'back_to_lobby':
      await backToLobby(supabase, room, actor)
      return { leftRoom: false }

    case 'leave_room':
      await leaveRoom(supabase, room, actor)
      return { leftRoom: true }

    default:
      throw new GameError('Unknown action.', 400)
  }
}
