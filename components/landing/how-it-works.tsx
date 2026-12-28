import { Crown, Link2, ShieldQuestion, Trophy, Vote } from 'lucide-react'

const STEPS = [
  {
    icon: Link2,
    title: 'Open a room',
    text: 'Create a room, set the rounds and the game mode, then share the 6-letter code with your people.',
  },
  {
    icon: ShieldQuestion,
    title: 'Get your secret role',
    text: 'Tap the card to peek at your word or role. Keep it to yourself — phones stay face down.',
  },
  {
    icon: Vote,
    title: 'Clue, vote, accuse',
    text: 'Give your clue, read everyone else\u2019s, then vote for the player (or statement) you suspect.',
  },
  {
    icon: Trophy,
    title: 'Climb the board',
    text: 'Points land after every round. After the last round, the leaderboard crowns the smoothest talker.',
  },
] as const

const SCORING = [
  {
    label: 'The Imposter',
    rows: [
      ['Vote for the imposter correctly', '+2'],
      ['Imposter escapes detection', '+3'],
      ['Caught imposter guesses the word', '+2 bonus'],
    ],
  },
  {
    label: 'Two Truths & One Lie',
    rows: [
      ['Pick the lie correctly', '+2'],
      ['Storyteller, for every wrong guess', '+1'],
      ['Storyteller\u2019s own vote', 'sits out'],
    ],
  },
] as const

export function HowItWorks() {
  return (
    <section
      id="how-to-play"
      className="mx-auto w-full max-w-6xl scroll-mt-4 px-5 py-12 sm:px-8 sm:py-16"
      aria-labelledby="how-heading"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">How to play</p>
        <h2 id="how-heading" className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          From &ldquo;who&apos;s in?&rdquo; to champion in four steps
        </h2>
      </div>

      <ol className="mt-8 grid gap-4 sm:grid-cols-2 sm:mt-10 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon
          return (
            <li
              key={step.title}
              className="relative flex flex-col gap-3 rounded-3xl border-2 border-ink/10 bg-card p-5"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-butter font-display text-lg font-extrabold text-ink">
                  {index + 1}
                </span>
                <Icon className="size-5 text-ink-soft" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{step.title}</h3>
              <p className="text-[0.95rem] leading-relaxed text-ink-soft">{step.text}</p>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 grid gap-4 rounded-[1.75rem] border-2 border-ink bg-card p-6 sticker-shadow-lg sm:mt-8 sm:p-8 lg:grid-cols-[auto_1fr_1fr] lg:gap-8">
        <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:justify-center lg:gap-2 lg:pr-8">
          <span className="grid size-11 place-items-center rounded-2xl border-2 border-ink bg-lavender">
            <Crown className="size-5 text-ink" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">Scoring</h3>
            <p className="text-sm text-ink-soft lg:max-w-[10rem]">Simple points, no calculators needed.</p>
          </div>
        </div>

        {SCORING.map((group) => (
          <div key={group.label} className="rounded-2xl bg-cream/80 p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-coral-deep">{group.label}</p>
            <dl className="mt-3 flex flex-col gap-2">
              {group.rows.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 text-sm">
                  <dt className="text-ink">{label}</dt>
                  <dd className="shrink-0 font-display text-base font-extrabold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}

        <p className="text-sm leading-relaxed text-ink-soft lg:col-span-3">
          <span className="font-semibold text-ink">House rule for ties:</span> if the vote for the imposter ends in a tie,
          nobody is caught — the imposter slips away with the escape points. In Two Truths & One Lie, a story with no
          votes simply moves on after the timer.
        </p>
      </div>
    </section>
  )
}
