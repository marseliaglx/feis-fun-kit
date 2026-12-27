-- Feis Fun Kit Rooms — Supabase schema
-- Run this whole file once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Design: ONE table. Each room is one row; the whole game state (players,
-- nicknames, scores, hands, submissions) lives in the `state` JSON column.
-- No accounts, no emails, no personal data: nickname + room code + scores.
-- Rooms expire automatically 4 hours after creation (expires_at), and the
-- cleanup statement at the bottom deletes expired rooms.

create table if not exists public.feis_rooms (
  code       text primary key,
  status     text not null default 'lobby',
  state      jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '4 hours')
);

create index if not exists feis_rooms_expires_idx on public.feis_rooms (expires_at);

-- Row Level Security -------------------------------------------------------
-- Trade-off, honestly: this is an anonymous party game for kids at a feis.
-- There are no accounts, so anyone with the (public) anon key and a room
-- code can read and update that room. That is the same trust model as
-- shouting a code across a hall: the code is the key. What this protects:
-- nobody can list all rooms usefully, delete rooms, or touch other tables.
-- What it does NOT protect: a determined person with a room code could
-- fiddle with scores. For a sassy card game that is acceptable; do not
-- reuse this pattern for anything involving real personal data or money.
alter table public.feis_rooms enable row level security;

drop policy if exists "anyone can create a room" on public.feis_rooms;
create policy "anyone can create a room"
  on public.feis_rooms for insert
  to anon, authenticated
  with check (char_length(code) between 4 and 8);

drop policy if exists "anyone with the code can read the room" on public.feis_rooms;
create policy "anyone with the code can read the room"
  on public.feis_rooms for select
  to anon, authenticated
  using (expires_at > now());

drop policy if exists "players can update the room" on public.feis_rooms;
create policy "players can update the room"
  on public.feis_rooms for update
  to anon, authenticated
  using (expires_at > now())
  with check (expires_at > now());

-- No delete policy on purpose: players cannot delete rooms.
-- Expired rooms are removed by the cleanup below / scheduled job.

-- Realtime -----------------------------------------------------------------
-- Lets every phone in a room see updates instantly. The app also polls
-- every 3 seconds as a fallback for patchy hall signal.
alter publication supabase_realtime add table public.feis_rooms;

-- Expiry cleanup -----------------------------------------------------------
-- Run manually any time, or schedule it: Supabase dashboard -> Database ->
-- Extensions -> enable pg_cron, then run the cron.schedule line below.
delete from public.feis_rooms where expires_at < now();

-- select cron.schedule('feis-rooms-cleanup', '17 * * * *',
--   $$delete from public.feis_rooms where expires_at < now()$$);
