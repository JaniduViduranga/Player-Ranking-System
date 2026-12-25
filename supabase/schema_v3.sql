-- =====================================================================
-- SABRA CARROM PORTAL - DATABASE SCHEMA v3 (Supabase / PostgreSQL)
-- Run in: Supabase Dashboard > SQL Editor (use a NEW, EMPTY project)
-- Replaces schema.sql (v2). Do not run both.
--
-- Design rules:
--   * Store raw facts (match scores), derive the rest (rank, points, totals)
--   * Ranking: points DESC, then score difference DESC (same points = same
--     score difference = same rank). Missed matches are NOT considered.
--   * Rankings show the current season only.
--   * Points: Win 3, Draw 2, Loss 1
--   * Security is enforced here with Row Level Security (RLS)
-- =====================================================================

-- ---------- 1. PROFILES (one per signed-up user) ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  student_id  text not null unique,
  full_name   text not null,
  gender      text not null check (gender in ('boy', 'girl')),
  batch       text not null,
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Helper: is the current user an Admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Protect Student ID and role from normal users
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  -- Role can only be changed by the System Owner (SQL editor, no logged-in user)
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'Role cannot be changed from the app';
  end if;
  -- Student ID can only be changed by an Admin or the System Owner
  if new.student_id is distinct from old.student_id
     and auth.uid() is not null and not public.is_admin() then
    raise exception 'Student ID cannot be changed';
  end if;
  return new;
end;
$$;

create trigger trg_protect_profile_fields
before update on public.profiles
for each row execute function public.protect_profile_fields();

-- ---------- 2. PLAYERS (team members, chosen by Admin via Student ID) ----------
create table public.players (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null unique references public.profiles(id) on delete restrict,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- 3. SEASONS ----------
create table public.seasons (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  started_at  timestamptz not null default now(),
  ended_at    timestamptz,
  is_current  boolean not null default false
);

-- Enforce at most one current season at any time
create unique index idx_seasons_one_current
  on public.seasons (is_current)
  where is_current = true;

-- Seed initial current season
insert into public.seasons (name, is_current)
values ('Season 1', true);

-- Helper: return the active season's id
create or replace function public.current_season_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.seasons
  where is_current = true
  limit 1;
$$;

-- Admin-only: close the current season and open a new one (nothing is deleted)
create or replace function public.start_new_season(name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  trimmed_name text := trim(name);
  new_season_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can start a new season';
  end if;
  if trimmed_name is null or trimmed_name = '' then
    raise exception 'Season name is required';
  end if;

  update public.seasons
  set is_current = false,
      ended_at = now()
  where is_current = true;

  insert into public.seasons (name, is_current)
  values (trimmed_name, true)
  returning id into new_season_id;

  return new_season_id;
end;
$$;

-- ---------- 4. RANKING MATCHES (Admin only) ----------
create sequence public.ranking_match_seq;

create table public.ranking_matches (
  id             uuid primary key default gen_random_uuid(),
  match_code     text not null unique
                 default ('RM-' || lpad(nextval('public.ranking_match_seq')::text, 4, '0')),
  season_id      uuid not null default public.current_season_id() references public.seasons(id),
  gender         text not null check (gender in ('boy', 'girl')),
  match_date     date not null default current_date,
  player1_id     uuid not null references public.players(id),
  player2_id     uuid not null references public.players(id),
  player1_score  integer not null check (player1_score >= 0),
  player2_score  integer not null check (player2_score >= 0),
  created_by     uuid not null default auth.uid() references public.profiles(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz,                      -- soft delete
  check (player1_id <> player2_id)
);

create index idx_ranking_matches_season on public.ranking_matches(season_id);
create index idx_ranking_matches_p1 on public.ranking_matches(player1_id);
create index idx_ranking_matches_p2 on public.ranking_matches(player2_id);

-- Validate: both players must match the category gender (and be active on insert)
create or replace function public.validate_ranking_match()
returns trigger
language plpgsql
as $$
declare
  g1 text; g2 text; a1 boolean; a2 boolean;
begin
  new.updated_at = now();
  select pr.gender, p.is_active into g1, a1
    from public.players p join public.profiles pr on pr.id = p.profile_id
    where p.id = new.player1_id;
  select pr.gender, p.is_active into g2, a2
    from public.players p join public.profiles pr on pr.id = p.profile_id
    where p.id = new.player2_id;

  if g1 is distinct from new.gender or g2 is distinct from new.gender then
    raise exception 'Both players must match the match category (%).', new.gender;
  end if;
  if tg_op = 'INSERT' and (a1 is not true or a2 is not true) then
    raise exception 'Both players must be active.';
  end if;
  return new;
end;
$$;

create trigger trg_validate_ranking_match
before insert or update on public.ranking_matches
for each row execute function public.validate_ranking_match();

-- ---------- 5. DETAILED SCOREBOARD (owner only) ----------
create sequence public.scoreboard_match_seq;

create table public.scoreboard_matches (
  id                  uuid primary key default gen_random_uuid(),
  match_code          text not null unique
                      default ('SB-' || lpad(nextval('public.scoreboard_match_seq')::text, 4, '0')),
  judge_id            uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  player1_name        text not null,
  player2_name        text not null,
  round_name          text,
  toss_winner         text check (toss_winner in ('A', 'B')),
  max_boards          integer not null default 8 check (max_boards > 0),
  time_limit_minutes  integer not null default 60 check (time_limit_minutes > 0),
  timer_state         jsonb not null default '{}'::jsonb,
  setup               jsonb not null default '{}'::jsonb,   -- pre-match setup
  status              text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  created_at          timestamptz not null default now(),
  completed_at        timestamptz,
  deleted_at          timestamptz,
  check (lower(trim(player1_name)) <> lower(trim(player2_name)))
);

create index idx_scoreboard_matches_judge on public.scoreboard_matches(judge_id);

create table public.scoreboard_frames (
  id                    uuid primary key default gen_random_uuid(),
  scoreboard_match_id   uuid not null references public.scoreboard_matches(id) on delete cascade,
  frame_no              integer not null check (frame_no > 0),
  break_player          text check (break_player in ('A', 'B')),
  winner                text check (winner in ('A', 'B')),
  coins_left            integer check (coins_left between 0 and 9),
  queen_covered         text check (queen_covered in ('A', 'B', 'none')),
  queen_bonus           integer not null default 0 check (queen_bonus in (0, 3)),
  player1_score         integer not null check (player1_score >= 0),
  player2_score         integer not null check (player2_score >= 0),
  unique (scoreboard_match_id, frame_no)
);

-- Totals and winner are DERIVED from frames (never typed in).
-- security_invoker = the viewer's own RLS applies, so users see only their rows.
create or replace view public.scoreboard_match_totals
with (security_invoker = true) as
select
  m.id, m.match_code, m.judge_id, m.player1_name, m.player2_name,
  m.round_name, m.toss_winner, m.max_boards, m.time_limit_minutes,
  m.status, m.created_at, m.completed_at,
  coalesce(sum(f.player1_score), 0) as player1_total,
  coalesce(sum(f.player2_score), 0) as player2_total,
  case
    when m.status <> 'completed' then null
    when coalesce(sum(f.player1_score), 0) > coalesce(sum(f.player2_score), 0) then m.player1_name
    when coalesce(sum(f.player1_score), 0) < coalesce(sum(f.player2_score), 0) then m.player2_name
    else 'Draw'
  end as winner
from public.scoreboard_matches m
left join public.scoreboard_frames f on f.scoreboard_match_id = m.id
where m.deleted_at is null
group by m.id;

-- ---------- 6. MATCH-DAY NOTICE (single row: public reads, Admin writes) ----------
create table public.match_day_notice (
  id               boolean primary key default true check (id = true),
  session_at       text not null default '',
  venue            text not null default '',
  tournament_date  date,
  updated_at       timestamptz not null default now()
);

insert into public.match_day_notice (id, session_at, venue)
values (true, 'Saturday, 9:00 AM', 'Carrom Room')
on conflict (id) do nothing;

-- ---------- 7. ABOUT CONTENT (Admin edits, public reads) ----------
create table public.about_content (
  section     text primary key,       -- e.g. 'history', 'achievements', 'contact'
  content     text not null default '',
  updated_at  timestamptz not null default now()
);

-- ---------- 8. PLAYER STATS VIEW (the ranking engine, current season only) ----------
-- Runs with the view owner's rights so the public can read ranking numbers
-- WITHOUT being able to read profiles or ranking_matches directly.
-- Only name, gender and statistics are exposed (no Student ID).
--
-- rank = position inside the player's gender group:
--   1) points DESC   2) score_diff DESC
-- Players equal on both share the same rank (RANK(), so 1,2,2,4).
create or replace view public.player_stats as
with current_season as (
  select id from public.seasons where is_current = true limit 1
),
sides as (
  select rm.player1_id as player_id, rm.player1_score as own, rm.player2_score as opp
  from public.ranking_matches rm
  join current_season cs on cs.id = rm.season_id
  where rm.deleted_at is null
  union all
  select rm.player2_id, rm.player2_score, rm.player1_score
  from public.ranking_matches rm
  join current_season cs on cs.id = rm.season_id
  where rm.deleted_at is null
),
agg as (
  select
    player_id,
    count(*)                            as matches,
    count(*) filter (where own > opp)   as wins,
    count(*) filter (where own = opp)   as draws,
    count(*) filter (where own < opp)   as losses,
    sum(own - opp)                      as score_diff
  from sides
  group by player_id
),
stats as (
  select
    p.id                                   as player_id,
    pr.full_name                           as name,
    pr.gender                              as gender,
    coalesce(a.matches, 0)                 as matches,
    coalesce(a.wins, 0)                    as wins,
    coalesce(a.draws, 0)                   as draws,
    coalesce(a.losses, 0)                  as losses,
    case when coalesce(a.matches, 0) = 0 then 0
         else round(a.wins * 100.0 / a.matches, 1) end  as win_pct,
    coalesce(a.score_diff, 0)              as score_diff,
    coalesce(a.wins, 0) * 3
      + coalesce(a.draws, 0) * 2
      + coalesce(a.losses, 0) * 1          as points
  from public.players p
  join public.profiles pr on pr.id = p.profile_id
  left join agg a on a.player_id = p.id
  where p.is_active = true
)
select
  s.*,
  rank() over (partition by s.gender order by s.points desc, s.score_diff desc) as rank
from stats s;

grant select on public.player_stats to anon, authenticated;

-- ---------- 9. ROW LEVEL SECURITY ----------
alter table public.profiles            enable row level security;
alter table public.players             enable row level security;
alter table public.seasons             enable row level security;
alter table public.ranking_matches     enable row level security;
alter table public.scoreboard_matches  enable row level security;
alter table public.scoreboard_frames   enable row level security;
alter table public.match_day_notice    enable row level security;
alter table public.about_content       enable row level security;

-- profiles: own row, or Admin can read all
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid() and role = 'user');
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- players: Admin only (public sees ranking through player_stats)
create policy "players_admin_all" on public.players
  for all using (public.is_admin()) with check (public.is_admin());

-- seasons: everyone reads, Admin writes
create policy "seasons_public_read" on public.seasons
  for select using (true);
create policy "seasons_admin_write" on public.seasons
  for all using (public.is_admin()) with check (public.is_admin());

-- ranking_matches: Admin only (any Admin can edit any result)
create policy "ranking_matches_admin_all" on public.ranking_matches
  for all using (public.is_admin()) with check (public.is_admin());

-- scoreboard_matches: owner only
create policy "sb_matches_owner_all" on public.scoreboard_matches
  for all using (judge_id = auth.uid())
  with check (judge_id = auth.uid());

-- scoreboard_frames: owner of the parent match only
create policy "sb_frames_owner_all" on public.scoreboard_frames
  for all
  using (exists (select 1 from public.scoreboard_matches m
                 where m.id = scoreboard_match_id and m.judge_id = auth.uid()))
  with check (exists (select 1 from public.scoreboard_matches m
                      where m.id = scoreboard_match_id and m.judge_id = auth.uid()));

-- match_day_notice: everyone reads, Admin writes
create policy "match_day_notice_public_read" on public.match_day_notice
  for select using (true);
create policy "match_day_notice_admin_write" on public.match_day_notice
  for all using (public.is_admin()) with check (public.is_admin());

-- about_content: everyone reads, Admin writes
create policy "about_public_read" on public.about_content
  for select using (true);
create policy "about_admin_write" on public.about_content
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- 10. MAKING THE FIRST ADMIN (run manually, once) ----------
-- 1) Sign in to the portal with Google and complete your profile.
-- 2) In the SQL Editor run (replace the Student ID):
--    update public.profiles set role = 'admin' where student_id = 'YOUR_STUDENT_ID';
