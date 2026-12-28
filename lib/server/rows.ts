import type { GameMode, RoomSettings, RoomStatus } from '@/types/game'

// These interfaces mirror the columns of our Supabase tables (snake_case),
// so the database rows are easy to reason about inside the server code.

export interface RoomRow {
  id: string
  code: string
  mode: GameMode
  status: RoomStatus
  host_player_id: string | null
  settings: RoomSettings
  current_round: number
  current_round_id: string | null
  used_words: string[]
  created_at: string
}

export interface PlayerRow {
  id: string
  room_id: string
  name: string
  token: string
  is_host: boolean
  score: number
  last_seen_at: string
  joined_at: string
}

export interface RoundRow {
  id: string
  room_id: string
  round_number: number
  mode: GameMode
  phase: string
  phase_ends_at: string | null
  secret_word: string | null
  imposter_clue: string | null
  imposter_player_id: string | null
  imposter_guess: string | null
  imposter_guessed_correctly: boolean | null
  imposter_caught: boolean | null
  storyteller_player_id: string | null
  statements: string[] | null
  lie_index: number | null
  created_at: string
}

export interface RoundPlayerRow {
  round_id: string
  player_id: string
  turn_order: number
  role: 'player' | 'imposter' | 'storyteller'
  clue: string | null
  is_ready: boolean
  points: number
}

export interface VoteRow {
  round_id: string
  voter_id: string
  target_player_id: string | null
  target_statement: number | null
  created_at: string
}
