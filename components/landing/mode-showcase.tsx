import { MessageCircle, ScanEye, ScrollText, VenetianMask } from 'lucide-react'

const MODES = [
  {
    icon: VenetianMask,
    accent: 'bg-coral',
    title: 'The Imposter',
    tagline: 'One of you is faking it.',
    points: [
      'Everyone gets the same secret word — except one player.',
      'Take turns dropping a one-word clue without saying the word.',
      'Vote out your suspect. If you catch the imposter, they get one chance to guess the word and steal bonus points.',
    ],
    footer: 'Classic mode gives the imposter nothing. Clue mode gives them a vague hint.',
  },
  {
    icon: ScrollText,
    accent: 'bg-mint',
    title: 'Two Truths & One Lie',
    tagline: 'Story time, with a twist.',
    points: [
      'Take turns as the storyteller and share three things about yourself.',
      'Two must be true. One is completely made up.',
      'The room votes for the lie. Right guessers score, and the storyteller scores for every wrong guess.',
    ],
    footer: 'No two truths are too embarrassing. Office-appropriate, please.',
  },
] as const

export function ModeShowcase() {
  return (
    <section id="modes" className="mx-auto w-full max-w-6xl scroll-mt-6 px-5 py-10 sm:px-8 sm:py-14" aria-labelledby="modes-heading">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">Two games, one room</p>
        <h2 id="modes-heading" className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Pick your flavour of suspicion
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          The host chooses the mode before the game starts. Everyone plays from their own phone in the same room.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:mt-10 lg:grid-cols-2 lg:gap-6">
        {MODES.map((mode, index) => {
          const Icon = mode.icon
          return (
            <article
              key={mode.title}
              className={`flex flex-col gap-4 rounded-[1.75rem] border-2 border-ink bg-card p-6 sticker-shadow-lg sm:p-7 ${
                index === 0 ? 'lg:-rotate-1' : 'lg:rotate-1'
              }`}
            >
              <span className={`grid size-12 place-items-center rounded-2xl border-2 border-ink ${mode.accent}`}>
                <Icon className="size-6 text-ink" aria-hidden="true" />
              </span>

              <div>
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.7rem]">
                  {mode.title}
                </h3>
                <p className="mt-1 text-base font-semibold text-ink-soft">{mode.tagline}</p>
              </div>

              <ul className="flex flex-col gap-2.5 text-[0.95rem] leading-relaxed text-ink">
                {mode.points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <span className={`mt-[0.45rem] size-2 shrink-0 rounded-full ${index === 0 ? 'bg-coral' : 'bg-mint'}`} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-start gap-2 rounded-2xl bg-secondary/70 px-4 py-3 text-sm leading-relaxed text-ink">
                {index === 0 ? (
                  <MessageCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ScanEye className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                )}
                <span>{mode.footer}</span>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
