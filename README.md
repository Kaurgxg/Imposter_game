# The Imposter

Read the room. Spot the imposter. Keep your poker face.

The Imposter is a multiplayer party game for friends, colleagues, and teams. It runs in your browser, so everyone can join from their own phone or computer—no app or account needed.

## Live Demo

**[Play The Imposter](https://the-imposter-game-build.vercel.app/)**

Create a room, share its six-character code, and let the suspicious clues begin.

## Pick a game mode

### The Imposter

Everyone receives the same secret word—except the imposter. In Classic mode, the imposter gets no word; in Clue mode, they get a vague hint. Players take turns giving clues, then vote for who they think is bluffing. If the imposter is caught, they get one chance to guess the secret word.

### Two Truths & One Lie

Each storyteller shares three statements and secretly marks the lie. The rest of the room votes on which statement is made up. Storytellers rotate from round to round.

## Made for playing together

- **Multiplayer rooms:** Everyone plays on their own device in the same room.
- **Live game updates and voting:** Lobby changes, turns, clues, votes, and scores stay in sync across players.
- **A little game-day drama:** Animated reveals, score updates, a celebrating egg mascot, and more.
- **Ready for small screens:** A responsive interface designed for phones, tablets, and desktops.
- **Easy to join:** Open the demo, enter a name, and create or join a room.

## How to play

1. Open the [Live Demo](https://the-imposter-game-build.vercel.app/) and create a room, or join one with its code.
2. Share the six-character room code so everyone can join on their own device.
3. Play the selected mode: give clues and find the imposter, or listen to three statements and spot the lie.
4. Vote when prompted, then see the reveal and updated scores before the next round.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Motion for React and CSS animations |
| Icons | Lucide React |
| Backend | Next.js Route Handlers |
| Database | Supabase (PostgreSQL) with Row Level Security |
| Realtime | Supabase Realtime Broadcast |
| Data fetching | SWR |
| Linting | ESLint with `eslint-config-next` |

## For developers

The deployed demo is the easiest way to play. To explore or contribute to the source, clone the repository and run the app locally:

```bash
git clone https://github.com/Kaurgxg/Imposter_game.git
cd Imposter_game
pnpm install
```

Create a `.env.local` file in the project root with the required Supabase settings:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public key used by the client for Realtime subscriptions |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used by API routes to access the database |

Keep `SUPABASE_SERVICE_ROLE_KEY` private; do not expose it in client-side code or commit it to the repository. Configure these variables in Vercel's project environment settings for a deployment. Before playing against your own Supabase project, run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL editor to create and secure the required tables.

Start the development server:

```bash
pnpm dev
```

Open http://localhost:3000. Other useful project commands:

| Command | Purpose |
| --- | --- |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm exec tsc --noEmit` | Check TypeScript types |
