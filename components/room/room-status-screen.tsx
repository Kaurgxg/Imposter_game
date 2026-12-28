import Link from 'next/link'
import { EggMascot, type EggExpression } from '@/components/brand/egg-mascot'
import { Logo } from '@/components/brand/logo'
import { buttonStyles } from '@/lib/ui'

interface RoomStatusScreenProps {
  title: string
  message?: string
  expression?: EggExpression
  action?: React.ReactNode
  busy?: boolean
}

// Full-screen message used while loading, when a room has closed, or when
// the connection needs a moment to come back.
export function RoomStatusScreen({ title, message, expression = 'normal', action, busy = false }: RoomStatusScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 py-10 text-center">
      <Logo size="md" />
      <EggMascot expression={expression} idle={busy ? 'wiggle' : 'bob'} className="h-32 w-auto sm:h-40" />
      <div className="max-w-sm">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance text-ink sm:text-3xl">{title}</h1>
        {message && <p className="mt-2 text-pretty leading-relaxed text-ink-soft">{message}</p>}
      </div>
      {action ?? (
        <Link href="/" className={buttonStyles({ variant: 'secondary', size: 'md' })}>
          Back to the home page
        </Link>
      )}
    </div>
  )
}
