// Tiny helpers that make player cards feel personal: initials and a colour
// that always stays the same for the same name.

const AVATAR_TINTS = [
  'bg-lavender',
  'bg-butter',
  'bg-mint',
  'bg-coral',
  'bg-secondary',
]

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

export function tintForName(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return AVATAR_TINTS[hash % AVATAR_TINTS.length]
}
