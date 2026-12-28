# The Imposter

A multiplayer party game for colleagues, friends and office teams. Everyone plays on their own phone or laptop, joins one room with a 6-character code, and the game runs in real time across every screen.

Two game modes:

- **The Imposter** — everyone gets the same secret word except one sneaky player. Give one-word clues, then vote out the suspect.
- **Two Truths & One Lie** — take turns as the storyteller, share three statements about yourself, and let the room guess which one is made up.

## Highlights

- **No app, no account.** Open a link, type a name, play.
- **Mobile-first interface.** Designed for a 320px phone first and then scaled up to tablets and desktops.
- **Real-time everywhere.** Lobby arrivals, turns, clues, votes, reveals and scores update on every device instantly.
- **Private by design.** Roles and the secret word are filtered on the server, so another player's browser never receives them.
- **Server-validated rules.** Turns, votes, phases and scoring are all checked on the server.
- **An original egg mascot** with four moods (calm, suspicious, thinking, excited) and a short intro animation that respects reduced-motion settings.
- **Free to run.** Next.js + Supabase on their free tiers, with open-source libraries.

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS v4 with a small design-token theme |
| Animation | Motion for React (`motion/react`) + CSS animations |
| Icons | Lucide React |
| Backend | Next.js Route Handlers (the `app/api` folder) |
| Database | Supabase (PostgreSQL) + Row Level Security |
| Realtime | Supabase Realtime Broadcast |
| Data fetching | SWR (polling fallback + cache) |
| Linting | ESLint with `eslint-config-next` |

## Rules and scoring

### The Imposter

1. The host starts a round. One player is chosen at random as the imposter, and a secret word is picked from the chosen category.
2. **Classic mode:** the imposter receives nothing. **Clue mode:** the imposter receives a vague related hint (e.g. "Italian favourite" for "Pizza").
3. Players give clues one at a time, in a random order. A clue may not contain the secret word.
4. Everyone votes for a suspect. Ties mean nobody is caught — the imposter escapes.
5. If the imposter is caught, they get one guess at the secret word.
6. Scoring: **+2** for each player who voted for the imposter, **+3** for an imposter who escapes, **+2 bonus** for a caught imposter who guesses the word.

### Two Truths & One Lie

1. The storyteller rotates through the room in join order.
2. The storyteller writes three statements and secretly marks the lie.
3. Everyone except the storyteller votes for the statement they think is the lie.
4. Scoring: **+2** per correct guess, and the storyteller earns **+1** for every wrong guess.

After the last round the final leaderboard shows animated scores, the winner (or joint winners) and a celebrating mascot.

## Running locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. To play a full game on one laptop, open the room link in several browser windows (each window/tab joins with its own name).

| Script | What it does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint (Next.js core-web-vitals + TypeScript rules) |

Type checking: `pnpm exec tsc --noEmit`.

### Environment variables

Three Supabase variables are required (the v0 / Vercel Supabase integration adds them automatically):

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser | Public key used only to subscribe to Realtime channels |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Server key used by API routes to read/write the locked tables |

The service role key never leaves the server: the browser only ever talks to our own `/api` routes.

### Database

The tables are created with SQL (see `supabase/schema.sql` for the full script):

| Table | What it stores |
| --- | --- |
| `rooms` | One row per room: code, mode, status, settings (rounds, clue mode, category, timer), current round, recently used words |
| `players` | One row per player: name, secret ticket token, score, host flag, last seen time |
| `rounds` | One row per round: phase, secret word, imposter/storyteller, statements, lie index, guess, outcome |
| `round_players` | Who played a round: turn order, role, clue, ready flag, points earned that round |
| `votes` | One vote per player per round (primary key `round_id + voter_id` blocks double voting) |

Every table has Row Level Security enabled with **no policies**, and all permissions are revoked from the public `anon` / `authenticated` roles. Only the server-side service role (our API routes) can read or write — so private data can never be queried directly from a browser.

## How the multiplayer works

```
Phone A ─┐                                  ┌─► Postgres (Supabase)
Phone B ─┼─► Next.js API routes (server) ───┤
Phone C ─┘        ▲                         └─► Realtime Broadcast ("changed")
                  │  every few seconds + immediately after a ping
```

1. **Every browser is a thin client.** It calls `GET /api/rooms/[code]` to get its own up-to-date view. The response is built per player: only that player's role and secret word are included.
2. **Actions go through one endpoint.** `POST /api/rooms/[code]/actions` takes a `type` such as `submit_clue` or `vote_player`. The server checks who is asking (player id + secret token in headers), checks the phase and rules, writes to Postgres, then broadcasts.
3. **Realtime pings.** After any change, the server sends a tiny "changed" broadcast on the room's Supabase Realtime channel. Every phone listening refreshes immediately. The message carries no game data.
4. **Fallback polling.** Each phone also refreshes every 8 seconds; that same request doubles as an online heartbeat. So even if a broadcast is missed (flaky Wi-Fi, a sleeping tab), everyone catches up within seconds and the game stays in sync after reconnecting.
5. **Timers are server-authoritative.** When voting starts, the server stores a deadline. Phones show a countdown and ask the server to close the vote when it reaches zero; the server only obeys if the deadline has really passed.

### Where the important code lives

```
app/
  page.tsx                  Landing page
  create/, join/            Room set-up forms
  room/[code]/page.tsx      The live room (lobby + all game phases)
  api/rooms/…               Route handlers (create, join, state, actions)
components/
  brand/                    Logo, EggMascot, IntroSplash
  landing/                  Landing page sections
  forms/                    Create / join room forms
  room/                     Lobby and every game stage (plus shared pieces like
                            PhaseTimer, VoteStatus, PlayerAvatar, PointsCard)
  ui/                       Small shared controls (choice cards, error banner)
hooks/use-room-game.ts      Fetching, polling, Realtime subscription, actions
lib/
  game-logic.ts             Pure rules: shuffling, scoring, vote tallying
  word-bank.ts              Words + vague clues, grouped by category
  room-code.ts              Room code generation, normalising and validation
  server/actions.ts         Maps each action type to the matching rule function
  server/imposter.ts        Rules for The Imposter: ready, clues, vote, guess, results
  server/truths.ts          Rules for Two Truths & One Lie: statements, vote, reveal
  server/phases.ts          Timer expiry and host overrides ("skip ahead")
  server/rounds.ts          Shared round helpers: load/create a round, save points
  server/rooms.ts           Create, join, settings, start, next round, play again, leave
  server/state.ts           Builds the per-player state payload (privacy filter)
  server/identity.ts        Who is asking? (player ticket, host check, heartbeats)
  server/validation.ts      Trims and validates names, clues, statements, guesses
```

## Deployment

No cron jobs, storage buckets or paid add-ons are required. You only need the code, a Supabase project and a Vercel account.

### Option A — your own Vercel project from your computer

1. Download the code from v0 (three dots on the version → **Download ZIP**) and unzip it.
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Create a `.env.local` file in the project root with these three variables:

   | Variable | Where to find it |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project → Project Settings → API (Project URL) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same page (the public `anon` / publishable key) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Same page (the secret `service_role` key — server only, never in the browser) |

   If the app was already connected to Supabase through v0, the same values are in v0 under **Settings → Vars**. You can reuse that Supabase project and the existing data, or create your own free Supabase project and run `supabase/schema.sql` in its SQL editor first (it creates all five tables with security locked down).
4. Test locally with `pnpm dev`, then deploy:

   ```bash
   pnpm dlx vercel@latest login   # first time only
   pnpm dlx vercel@latest --prod  # follow the prompts: create a new project
   ```

5. In the Vercel dashboard for the new project, open **Settings → Environment Variables** and add the same three variables (or run `pnpm dlx vercel@latest env add NEXT_PUBLIC_SUPABASE_URL` etc. for each one), then redeploy if they were added after the first deploy.

### Option B — GitHub + Vercel

Push the project to a GitHub repository you own, then in Vercel choose **Add New → Project**, import the repository, add the three environment variables, and click **Deploy**. Every later push to the main branch deploys automatically.

### Notes

- `NEXT_PUBLIC_…` variables are inlined at build time, so set them **before** the first build.
- Only those three variables are required. The other Supabase/Postgres variables that v0 provides are optional extras.
- New Supabase projects start with the email rate limit and table structure as described above — remember to run `supabase/schema.sql` there before playing.

## Interview notes

`INTERVIEW-NOTES.md` has a plain-language walkthrough of the backend, the reasoning behind each design choice, and a list of likely interview questions with short answers.

## Credits

Built with Next.js, Supabase, Tailwind CSS, Motion and Lucide. The egg mascot is an original character drawn in SVG for this project.
