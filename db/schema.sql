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

-- Participants: every person scans a QR and registers with name + email. The captain creates the team
-- (and plays on their phone); teammates join it with the team code. Memories and LinkedIn posts are per person.
alter table teams add column if not exists join_code text unique;
update teams set join_code = upper(substr(md5(random()::text || id::text), 1, 6)) where join_code is null;

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  name text not null,
  email text not null,
  captain boolean not null default false,
  memory_key text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists players_team on players (team_id);
create unique index if not exists players_email_ci on players (lower(email));
