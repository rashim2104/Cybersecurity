create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  level int not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id bigserial primary key,
  team_id uuid not null references teams on delete cascade,
  level int not null,
  kind text not null check (kind in ('solve', 'wrong', 'hint')),
  detail text,
  at timestamptz not null default now()
);

create index if not exists events_team on events (team_id);
create unique index if not exists events_one_hint on events (team_id, level) where kind = 'hint';
create unique index if not exists teams_name_ci on teams (lower(name));

alter table events drop constraint if exists events_kind_check;
alter table events add constraint events_kind_check check (kind in ('solve', 'wrong', 'hint', 'chat'));

create unique index if not exists events_one_solve on events (team_id, level) where kind = 'solve';
alter table teams drop column if exists level;

alter table teams add column if not exists password_hash text;
alter table teams add column if not exists session_id uuid unique;

create table if not exists contest (
  id int primary key default 1 check (id = 1),
  started_at timestamptz
);
insert into contest (id) values (1) on conflict do nothing;

alter table teams add column if not exists blocked boolean not null default false;

alter table contest add column if not exists ended_at timestamptz;

alter table events drop constraint if exists events_kind_check;
alter table events add constraint events_kind_check check (kind in ('solve', 'wrong', 'hint', 'chat', 'exit'));
alter table teams add column if not exists unblocked_at timestamptz;

-- Players: ONE person registers the team (name + email) and types the names of their teammates (names only).
-- After the contest the team's memories QR opens /m/<teams.memory_key>: each person picks their name and downloads
-- their own certificate card and LinkedIn post.
alter table teams add column if not exists memory_key text unique;
update teams set memory_key = replace(gen_random_uuid()::text, '-', '') where memory_key is null;

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  name text not null,
  email text,
  captain boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists players_team on players (team_id);
create unique index if not exists players_email_ci on players (lower(email));
