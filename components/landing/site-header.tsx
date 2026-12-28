import Link from 'next/link'
import { LogoLink } from '@/components/brand/logo'
import { buttonStyles } from '@/lib/ui'

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8 sm:py-6">
      <LogoLink size="sm" className="-ml-1 sm:hidden" />
      <LogoLink size="md" className="-ml-1 hidden sm:inline-flex" />

      <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        <Link
          href="/#how-to-play"
          className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink sm:inline-flex"
        >
          How to play
        </Link>
        <Link href="/join" className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
          Join room
        </Link>
      </nav>
    </header>
  )
}
