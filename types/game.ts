// Shared game types. Both the server (API routes) and the browser use these,
// so everybody agrees on the shape of the data that travels between them.

export type GameMode = 'imposter' | 'truths'
export type RoomStatus = 'lobby' | 'playing' | 'finished'
export type ImposterClueMode = 'classic' | 'clue'

export type CategoryKey =
  | 'mixed'
  | 'bollywood'
  | 'food'
  | 'technology'
  | 'animals'
  | 'places'
  | 'workplace'
  | 'sports'
  | 'objects'
  | 'people'
  | 'popculture'

export type ImposterPhase = 'reveal' | 'clues' | 'vote' | 'guess' | 'results'
export type TruthsPhase = 'writing' | 'vote' | 'reveal'

export interface RoomSettings {
  rounds: number
  imposterClueMode: ImposterClueMode
  category: CategoryKey
  // 0 means "no timer" for the voting phase.
  voteTimerSeconds: number
}

export interface PlayerView {
  id: string
  name: string
  isHost: boolean
  isOnline: boolean
  score: number
}

export interface ClueView {
  playerId: string
  text: string
}

export interface PlayerVoteView {
  voterId: string
  targetPlayerId: string | null
}

export interface StatementVoteView {
  voterId: string
  option: number | null
}

interface RoundBase {
  id: string
  number: number
  phaseEndsAt: string | null
}

export interface ImposterRoundView extends RoundBase {
  mode: 'imposter'
  phase: ImposterPhase
  // Whose turn it is to give a clue (null when nobody is waiting to give one).
  turnPlayerId: string | null
  // Player ids in the order clues are given this round.
  turnOrder: string[]
  clues: ClueView[]
  readyPlayerIds: string[]
  votedPlayerIds: string[]
  myVotePlayerId: string | null
  // Private info: only ever filled in for the player who asked for the state.
  myRole: 'imposter' | 'crew'
  myWord: string | null
  myClueHint: string | null
  // Revealed once the vote is over (or when the caught imposter is guessing).
  imposterPlayerId?: string
  // Revealed only on the results screen.
  secretWord?: string
  imposterClue?: string | null
  imposterGuess?: string | null
  imposterGuessedCorrectly?: boolean | null
  imposterCaught?: boolean
  votes?: PlayerVoteView[]
  points?: Record<string, number>
}

export interface TruthsRoundView extends RoundBase {
  mode: 'truths'
  phase: TruthsPhase
  storytellerPlayerId: string
  isStoryteller: boolean
  statements: string[] | null
  votedPlayerIds: string[]
  myVoteOption: number | null
  lieIndex?: number
  votes?: StatementVoteView[]
  points?: Record<string, number>
}

export type RoundView = ImposterRoundView | TruthsRoundView

export interface GameState {
  room: {
    // Used by the browser to subscribe to this room's Realtime channel.
    id: string
    code: string
    mode: GameMode
    status: RoomStatus
    settings: RoomSettings
    currentRound: number
  }
  players: PlayerView[]
  me: PlayerView
  round: RoundView | null
  serverTime: string
}

export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 12
// A player counts as "online" if their browser checked in within this window.
export const ONLINE_WINDOW_SECONDS = 90
export const MIN_ROUNDS = 1
export const MAX_ROUNDS = 10
export const VOTE_TIMER_OPTIONS = [0, 30, 45, 60, 90, 120] as const
export const VOTE_TIMER_LABELS: Record<number, string> = {
  0: 'No timer',
  30: '30s',
  45: '45s',
  60: '60s',
  90: '90s',
  120: '2 min',
}
export const MAX_NAME_LENGTH = 20
export const MAX_CLUE_LENGTH = 40
export const MAX_STATEMENT_LENGTH = 140
export const ROOM_CODE_LENGTH = 6

export const MODE_LABELS: Record<GameMode, string> = {
  imposter: 'The Imposter',
  truths: 'Two Truths & One Lie',
}

export const DEFAULT_SETTINGS: RoomSettings = {
  rounds: 3,
  imposterClueMode: 'classic',
  category: 'mixed',
  voteTimerSeconds: 60,
}
