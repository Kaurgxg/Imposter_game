import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { EggMascot, type EggExpression } from '@/components/brand/egg-mascot'

interface RoomFormLayoutProps {
  eyebrow: string
  title: string
  description: string
  mascot?: EggExpression
  children: React.ReactNode
}

// Shared page frame for the Create Room and Join Room screens.
export function RoomFormLayout({ eyebrow, title, description, mascot = 'normal', children }: RoomFormLayoutProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5 pb-12 pt-3 sm:px-6 sm:pt-5">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="-ml-2 inline-flex items-center gap-1 rounded-full px-2 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Home
        </Link>
        <Logo size="sm" />
      </div>

      <header className="mt-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">{eyebrow}</p>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-pretty leading-relaxed text-ink-soft">{description}</p>
        </div>
        <EggMascot expression={mascot} idle="bob" className="hidden h-24 w-auto shrink-0 sm:block" />
      </header>

      <div className="mt-6">{children}</div>
    </div>
  )
}
