import Link from 'next/link'
import type { CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { buttonStyles } from '@/lib/ui'

export function Hero() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-heading">
      <div className="mx-auto flex w-full max-w-6xl flex-col px-5 pb-8 pt-4 sm:px-8 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:pb-16 lg:pt-10">
        <div className="flex flex-col items-start gap-5 lg:gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-butter px-3.5 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink sticker-shadow">
            Office party favourite
          </span>

          <h1
            id="hero-heading"
            className="font-display text-[2.7rem] font-extrabold leading-[0.95] tracking-tight text-balance text-ink sm:text-6xl lg:text-[4.6rem]"
          >
            Think you can spot the{' '}
            <span className="relative inline-block whitespace-nowrap text-coral-deep">
              imposter
              <svg
                aria-hidden="true"
                viewBox="0 0 200 14"
                preserveAspectRatio="none"
                className="absolute -bottom-[0.12em] left-0 h-[0.3em] w-full text-butter"
              >
                <path d="M4 8Q50 2 100 7T196 6" stroke="currentColor" strokeWidth="7" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            ?
          </h1>

          <p className="max-w-md text-pretty text-lg leading-relaxed text-ink-soft sm:text-xl">
            Gather your people, share your clues, and find out who&apos;s bluffing.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link href="/create" className={buttonStyles({ size: 'lg', className: 'w-full sm:w-auto' })}>
              Create a room
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link
              href="/join"
              className={buttonStyles({ variant: 'secondary', size: 'lg', className: 'w-full sm:w-auto' })}
            >
              Join a room
            </Link>
          </div>

          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-medium text-ink-soft">
            <li>3–12 players</li>
            <li aria-hidden="true" className="text-butter">
              ●
            </li>
            <li>One phone each</li>
            <li aria-hidden="true" className="text-coral">
              ●
            </li>
            <li>Free · no app needed</li>
          </ul>
        </div>

        {/* Mascot scene: the egg squeezed between a secret word card and a very suspicious card */}
        <div className="relative mt-8 flex justify-center lg:mt-0">
          <div className="relative flex h-[266px] w-full max-w-[300px] items-center justify-center sm:h-[360px] sm:max-w-[440px] lg:h-[440px]">
            <div
              className="animate-soft-float absolute left-0 top-1 w-[7.5rem] rounded-3xl border-2 border-ink bg-card p-3 sticker-shadow-lg sm:left-2 sm:top-8 sm:w-40 sm:p-4"
              style={{ '--tilt': '-7deg' } as CSSProperties}
            >
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink-soft sm:text-[0.6rem] sm:tracking-[0.18em]">
                Secret word
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-ink sm:text-3xl">Pizza</p>
              <p className="mt-1 text-[0.68rem] text-ink-soft sm:text-xs">don&apos;t say it</p>
            </div>

            <div
              className="animate-soft-float absolute right-0 top-9 w-[7.5rem] rounded-3xl border-2 border-ink bg-coral p-3 sticker-shadow-lg sm:right-2 sm:top-20 sm:w-40 sm:p-4"
              style={{ '--tilt': '6deg', animationDelay: '1.2s' } as CSSProperties}
            >
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink/70 sm:text-[0.6rem] sm:tracking-[0.18em]">
                One of you
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-ink sm:text-3xl">Imposter?</p>
              <p className="mt-1 text-[0.68rem] text-ink/70 sm:text-xs">has no idea</p>
            </div>

            <div className="relative z-10 translate-y-11 sm:translate-y-10">
              <EggMascot
                expression="suspicious"
                idle="bob"
                label="A suspicious looking egg mascot side-eyeing you"
                className="h-44 w-auto sm:h-64 lg:h-72"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
