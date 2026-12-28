import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LogoLink } from '@/components/brand/logo'
import { EggMascot } from '@/components/brand/egg-mascot'
import { buttonStyles } from '@/lib/ui'

export function SiteFooter() {
  return (
    <footer className="mt-10 bg-ink text-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-lg">
            <LogoLink size="md" tone="light" className="-ml-1" />
            <p className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl">
              Assemble your suspects. Bring snacks.
            </p>
            <p className="mt-2 text-base leading-relaxed text-cream/70">
              Ten minutes per game, unlimited accusations. Works on any phone, tablet or laptop in the room.
            </p>
          </div>

          <Link
            href="/create"
            className={buttonStyles({ variant: 'accent', size: 'lg', className: 'w-full shrink-0 sm:w-auto' })}
          >
            Start a game
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-4 border-t border-cream/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-cream/80">
            <Link href="/create" className="hover:text-cream">
              Create a room
            </Link>
            <Link href="/join" className="hover:text-cream">
              Join a room
            </Link>
            <Link href="/#how-to-play" className="hover:text-cream">
              How to play
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <EggMascot expression="excited" idle="none" blink={false} className="h-10 w-auto" />
            <p className="text-xs leading-relaxed text-cream/60">
              Built for good-natured office chaos.
              <br />
              Be kind. Blame the imposter.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
