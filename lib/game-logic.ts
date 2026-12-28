import { CATEGORY_KEYS, getWordsForCategory, type WordEntry } from '@/lib/word-bank'
import type { CategoryKey, ImposterClueMode } from '@/types/game'

// ---------------------------------------------------------------------------
// Small pure helpers. "Pure" means they only use their inputs: no database,
// no network. That makes the game rules easy to read and easy to test.
// ---------------------------------------------------------------------------

export function shuffle<T>(items: T[]): T[] {
  // Fisher-Yates shuffle on a copy of the array.
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

// Used to compare answers fairly: "  PIZZA! " and "pizza" are the same answer.
export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// A clue must not contain the secret word itself (otherwise the imposter
// learns the word for free). We check for the word as a whole phrase.
export function clueRevealsWord(clue: string, secretWord: string): boolean {
  const cleanClue = normalizeAnswer(clue)
  const cleanWord = normalizeAnswer(secretWord)
  if (!cleanWord) return false
  return ` ${cleanClue} `.includes(` ${cleanWord} `)
}

// Picks a word the room has not used yet. If every word has been used,
// the used list starts over so the game can keep going.
export function pickWord(
  category: CategoryKey,
  usedWords: string[],
): { entry: WordEntry; usedWords: string[] } {
  const allWords = getWordsForCategory(category)
  const unused = allWords.filter((entry) => !usedWords.includes(entry.word))
  const pool = unused.length > 0 ? unused : allWords
  const entry = pickRandom(pool)
  const nextUsedWords = unused.length > 0 ? [...usedWords, entry.word] : [entry.word]
  return { entry, usedWords: nextUsedWords }
}

interface PlayerVote {
  voterId: string
  targetPlayerId: string | null
}

// Counts how many votes each player received.
function tallyVotes(votes: PlayerVote[]): { counts: Record<string, number>; leaders: string[] } {
  const counts: Record<string, number> = {}
  for (const vote of votes) {
    if (!vote.targetPlayerId) continue
    counts[vote.targetPlayerId] = (counts[vote.targetPlayerId] ?? 0) + 1
  }
  const highest = Math.max(0, ...Object.values(counts))
  const leaders = Object.keys(counts).filter((playerId) => counts[playerId] === highest)
  return { counts, leaders }
}

// Our tie rule: the imposter escapes unless one player has strictly the most votes.
export function isImposterCaught(votes: PlayerVote[], imposterPlayerId: string): boolean {
  const { leaders } = tallyVotes(votes)
  return leaders.length === 1 && leaders[0] === imposterPlayerId
}

export interface ImposterScoreInput {
  participantIds: string[]
  votes: PlayerVote[]
  imposterPlayerId: string
  caught: boolean
  guessedCorrectly: boolean
}

// Imposter scoring rules:
//   - Every player who voted for the imposter gets +2 (only when caught).
//   - A caught imposter gets +2 bonus if they guess the secret word.
//   - An imposter who escapes detection gets +3.
export function scoreImposterRound(input: ImposterScoreInput): Record<string, number> {
  const points: Record<string, number> = {}
  for (const playerId of input.participantIds) points[playerId] = 0

  if (input.caught) {
    for (const vote of input.votes) {
      if (vote.targetPlayerId === input.imposterPlayerId) {
        points[vote.voterId] = (points[vote.voterId] ?? 0) + 2
      }
    }
    if (input.guessedCorrectly) points[input.imposterPlayerId] = 2
  } else {
    points[input.imposterPlayerId] = 3
  }

  return points
}

export interface TruthsScoreInput {
  voterIds: string[]
  votes: { voterId: string; option: number | null }[]
  lieIndex: number
  storytellerId: string
}

// Two Truths & One Lie scoring rules:
//   - Correct voters get +2 each.
//   - The storyteller gets +1 for every incorrect vote.
export function scoreTruthsRound(input: TruthsScoreInput): Record<string, number> {
  const points: Record<string, number> = {}
  for (const voterId of input.voterIds) points[voterId] = 0
  points[input.storytellerId] = 0

  for (const vote of input.votes) {
    if (vote.option === input.lieIndex) {
      points[vote.voterId] = 2
    } else {
      points[input.storytellerId] += 1
    }
  }

  return points
}

export function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && CATEGORY_KEYS.some((key) => key === value)
}

export function isClueMode(value: unknown): value is ImposterClueMode {
  return value === 'classic' || value === 'clue'
}
