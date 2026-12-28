import type { SupabaseClient } from '@supabase/supabase-js'
import type {
  GameState,
  ImposterPhase,
  ImposterRoundView,
  PlayerView,
  RoundView,
  TruthsPhase,
  TruthsRoundView,
} from '@/types/game'
import { ONLINE_WINDOW_SECONDS } from '@/types/game'
import type { PlayerRow, RoomRow, RoundPlayerRow, RoundRow, VoteRow } from './rows'

// Reads everything needed to describe the room and the current round.
export async function loadGameState(
  supabase: SupabaseClient,
  room: RoomRow,
  me: PlayerRow,
): Promise<GameState> {
  const { data: playerRows, error: playersError } = await supabase
    .from('players')
    .select('*')
    .eq('room_id', room.id)
    .order('joined_at', { ascending: true })
  if (playersError) throw playersError
  const players = (playerRows ?? []) as PlayerRow[]

  let round: RoundRow | null = null
  let roundPlayers: RoundPlayerRow[] = []
  let votes: VoteRow[] = []

  if (room.status === 'playing' && room.current_round_id) {
    const { data: roundData, error: roundError } = await supabase
      .from('rounds')
      .select('*')
      .eq('id', room.current_round_id)
      .maybeSingle()
    if (roundError) throw roundError
    round = (roundData as RoundRow | null) ?? null

    if (round) {
      const { data: rp, error: rpError } = await supabase
        .from('round_players')
        .select('*')
        .eq('round_id', round.id)
      if (rpError) throw rpError
      roundPlayers = (rp ?? []) as RoundPlayerRow[]

      const { data: voteRows, error: voteError } = await supabase
        .from('votes')
        .select('*')
        .eq('round_id', round.id)
      if (voteError) throw voteError
      votes = (voteRows ?? []) as VoteRow[]
    }
  }

  return buildGameState(room, players, me, round, roundPlayers, votes)
}

// Turns database rows into the exact payload ONE player is allowed to see.
// This is the only place where private information (roles, the secret word)
// is filtered, so it is the most important privacy check in the app.
function buildGameState(
  room: RoomRow,
  players: PlayerRow[],
  me: PlayerRow,
  round: RoundRow | null,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
): GameState {
  const now = Date.now()
  const onlineSince = now - ONLINE_WINDOW_SECONDS * 1000

  const playerViews: PlayerView[] = players.map((player) => ({
    id: player.id,
    name: player.name,
    isHost: player.id === room.host_player_id,
    isOnline: Date.parse(player.last_seen_at) >= onlineSince,
    score: player.score,
  }))

  const meView: PlayerView =
    playerViews.find((player) => player.id === me.id) ?? {
      id: me.id,
      name: me.name,
      isHost: me.id === room.host_player_id,
      isOnline: true,
      score: me.score,
    }

  const activeRound = room.status === 'playing' && round ? buildRoundView(round, roundPlayers, votes, me.id) : null

  return {
    room: {
      id: room.id,
      code: room.code,
      mode: room.mode,
      status: room.status,
      settings: room.settings,
      currentRound: room.current_round,
    },
    players: playerViews,
    me: meView,
    round: activeRound,
    serverTime: new Date(now).toISOString(),
  }
}

function buildRoundView(
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
  viewerId: string,
): RoundView {
  return round.mode === 'imposter'
    ? buildImposterRoundView(round, roundPlayers, votes, viewerId)
    : buildTruthsRoundView(round, roundPlayers, votes, viewerId)
}

function buildImposterRoundView(
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
  viewerId: string,
): ImposterRoundView {
  const phase = round.phase as ImposterPhase
  const mine = roundPlayers.find((rp) => rp.player_id === viewerId)
  const myRole: 'imposter' | 'crew' = mine?.role === 'imposter' ? 'imposter' : 'crew'

  const inTurnOrder = [...roundPlayers].sort((a, b) => a.turn_order - b.turn_order)
  const waitingForClue = phase === 'clues' ? inTurnOrder.find((rp) => rp.clue === null) : undefined

  const view: ImposterRoundView = {
    mode: 'imposter',
    id: round.id,
    number: round.round_number,
    phase,
    phaseEndsAt: phase === 'vote' ? round.phase_ends_at : null,
    turnPlayerId: waitingForClue?.player_id ?? null,
    turnOrder: inTurnOrder.map((rp) => rp.player_id),
    clues: inTurnOrder
      .filter((rp) => rp.clue !== null)
      .map((rp) => ({ playerId: rp.player_id, text: rp.clue as string })),
    readyPlayerIds: roundPlayers.filter((rp) => rp.is_ready).map((rp) => rp.player_id),
    votedPlayerIds: votes.map((vote) => vote.voter_id),
    myVotePlayerId: votes.find((vote) => vote.voter_id === viewerId)?.target_player_id ?? null,
    myRole,
    // Only the crew receives the secret word. The imposter receives nothing in
    // Classic Mode, or a vague hint in Clue Mode.
    myWord: myRole === 'crew' ? round.secret_word : null,
    myClueHint: myRole === 'imposter' ? round.imposter_clue : null,
  }

  // Once somebody has been voted out, everyone may know who it is.
  if (phase === 'guess' || phase === 'results') {
    view.imposterPlayerId = round.imposter_player_id ?? undefined
  }

  if (phase === 'results') {
    view.secretWord = round.secret_word ?? undefined
    view.imposterClue = round.imposter_clue
    view.imposterGuess = round.imposter_guess
    view.imposterGuessedCorrectly = round.imposter_guessed_correctly
    view.imposterCaught = round.imposter_caught ?? undefined
    view.votes = votes.map((vote) => ({ voterId: vote.voter_id, targetPlayerId: vote.target_player_id }))
    view.points = Object.fromEntries(roundPlayers.map((rp) => [rp.player_id, rp.points]))
  }

  return view
}

function buildTruthsRoundView(
  round: RoundRow,
  roundPlayers: RoundPlayerRow[],
  votes: VoteRow[],
  viewerId: string,
): TruthsRoundView {
  const phase = round.phase as TruthsPhase

  const view: TruthsRoundView = {
    mode: 'truths',
    id: round.id,
    number: round.round_number,
    phase,
    phaseEndsAt: phase === 'vote' ? round.phase_ends_at : null,
    storytellerPlayerId: round.storyteller_player_id ?? '',
    isStoryteller: round.storyteller_player_id === viewerId,
    // Statements stay hidden while the storyteller is still writing them.
    statements: phase === 'writing' ? null : round.statements,
    votedPlayerIds: votes.map((vote) => vote.voter_id),
    myVoteOption: votes.find((vote) => vote.voter_id === viewerId)?.target_statement ?? null,
  }

  if (phase === 'reveal') {
    view.lieIndex = round.lie_index ?? undefined
    view.votes = votes.map((vote) => ({ voterId: vote.voter_id, option: vote.target_statement }))
    view.points = Object.fromEntries(roundPlayers.map((rp) => [rp.player_id, rp.points]))
  }

  return view
}
