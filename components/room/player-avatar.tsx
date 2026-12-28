import { initialsOf, tintForName } from '@/lib/player-display'
import { cn } from '@/lib/utils'

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const SIZE_STYLES: Record<AvatarSize, string> = {
  xs: 'size-7 text-[0.65rem]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-14 text-base',
  xl: 'size-20 text-xl',
}

interface PlayerAvatarProps {
  name: string
  size?: AvatarSize
  muted?: boolean
  className?: string
}

// A round badge with the player's initials and a colour that is always the
// same for the same name. Decorative: the name is always printed next to it.
export function PlayerAvatar({ name, size = 'md', muted = false, className }: PlayerAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full border-2 border-ink font-display font-extrabold text-ink',
        SIZE_STYLES[size],
        tintForName(name),
        muted && 'opacity-45',
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
