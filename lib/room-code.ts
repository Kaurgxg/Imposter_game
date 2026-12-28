import { ROOM_CODE_LENGTH } from '@/types/game'

// Letters and numbers that are hard to mix up when read out loud.
// No 0/O, no 1/I/L, no 5/S, no 2/Z.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRTUVWXY346789'

export function generateRoomCode(): string {
  let code = ''
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return code
}

// People type codes with spaces and lowercase letters, so tidy it up first.
export function normalizeRoomCode(input: string): string {
  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH)
}

export function isValidRoomCodeFormat(code: string): boolean {
  return new RegExp(`^[A-Z0-9]{${ROOM_CODE_LENGTH}}$`).test(code)
}
