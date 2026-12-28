import { GameError } from './errors'
import { MAX_CLUE_LENGTH, MAX_NAME_LENGTH, MAX_STATEMENT_LENGTH } from '@/types/game'

// Removes control characters and squashes extra spaces / newlines.
function tidy(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function cleanPlayerName(raw: unknown): string {
  if (typeof raw !== 'string') throw new GameError('Please enter your name.', 400)
  const name = tidy(raw)
  if (!name) throw new GameError('Please enter your name.', 400)
  if (name.length > MAX_NAME_LENGTH) {
    throw new GameError(`Names can be at most ${MAX_NAME_LENGTH} characters.`, 400)
  }
  return name
}

// A clue (or the imposter's guess): one short line of text.
export function cleanShortText(raw: unknown, maxLength: number, label: string): string {
  if (typeof raw !== 'string') throw new GameError(`Please type a ${label}.`, 400)
  const text = tidy(raw)
  if (!text) throw new GameError(`Please type a ${label}.`, 400)
  if (text.length > maxLength) {
    throw new GameError(`Keep your ${label} under ${maxLength} characters.`, 400)
  }
  return text
}

export function cleanClue(raw: unknown): string {
  return cleanShortText(raw, MAX_CLUE_LENGTH, 'clue')
}

export function cleanStatement(raw: unknown, position: number): string {
  if (typeof raw !== 'string') throw new GameError(`Statement ${position} is missing.`, 400)
  const text = tidy(raw)
  if (text.length < 2) throw new GameError(`Statement ${position} is too short.`, 400)
  if (text.length > MAX_STATEMENT_LENGTH) {
    throw new GameError(`Statement ${position} can be at most ${MAX_STATEMENT_LENGTH} characters.`, 400)
  }
  return text
}
