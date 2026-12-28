-- The Imposter — database schema
-- This is the SQL that creates the Supabase tables used by the app.
-- Every table has Row Level Security enabled with no policies for the public
-- roles, and all permissions are revoked from `anon` and `authenticated`.
-- Only the server-side service role (used inside our API routes) can read
-- and write, so no private game data is reachable straight from a browser.

begin;

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  mode text not null default 'imposter' check (mode in ('imposter', 'truths')),
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  host_player_id uuid,
  settings jsonb not null default '{"rounds":3,"imposterClueMode":"classic","category":"mixed","voteTimerSeconds":60}'::jsonb,
  current_round integer not null default 0,
  current_round_id uuid,
  used_words text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  token text not null,
  is_host boolean not null default false,
  score integer not null default 0,
  last_seen_at timestamptz not null default now(),
  joined_at timestamptz not null default now()
);
create unique index players_room_name_unique on public.players (room_id, lower(name));

create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  round_number integer not null,
  mode text not null check (mode in ('imposter', 'truths')),
  phase text not null,
  phase_ends_at timestamptz,
  -- Imposter mode
  secret_word text,
  imposter_clue text,
  imposter_player_id uuid references public.players(id) on delete set null,
  imposter_guess text,
  imposter_guessed_correctly boolean,
  imposter_caught boolean,
  -- Two Truths & One Lie mode
  storyteller_player_id uuid references public.players(id) on delete set null,
  statements text[],
  lie_index integer check (lie_index between 0 and 2),
  created_at timestamptz not null default now(),
  unique (room_id, round_number)
);

create table public.round_players (
  round_id uuid not null references public.rounds(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  turn_order integer not null,
  role text not null default 'player' check (role in ('player', 'imposter', 'storyteller')),
  clue text,
  is_ready boolean not null default false,
  points integer not null default 0,
  primary key (round_id, player_id)
);

create table public.votes (
  round_id uuid not null references public.rounds(id) on delete cascade,
  voter_id uuid not null references public.players(id) on delete cascade,
  target_player_id uuid references public.players(id) on delete cascade,
  target_statement integer,
  created_at timestamptz not null default now(),
  primary key (round_id, voter_id),
  check (
    (target_player_id is not null and target_statement is null)
    or (target_player_id is null and target_statement between 0 and 2)
  )
);

alter table public.rooms
  add constraint rooms_current_round_fkey
  foreign key (current_round_id) references public.rounds(id) on delete set null;

alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.rounds enable row level security;
alter table public.round_players enable row level security;
alter table public.votes enable row level security;

revoke all on public.rooms, public.players, public.rounds, public.round_players, public.votes
  from anon, authenticated, public;
grant all on public.rooms, public.players, public.rounds, public.round_players, public.votes
  to service_role;

commit;
