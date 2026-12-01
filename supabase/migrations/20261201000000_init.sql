-- GeoGame: esquema inicial
-- El catálogo de tops vive en el código (src/data/tops). La base guarda
-- la programación de retos, perfiles, partidas y acceso (para un futuro muro de pago).

-- Perfiles ----------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  plan text not null default 'free' check (plan in ('free', 'plus')),
  plan_expires_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles are public" on public.profiles
  for select using (true);

-- El usuario solo puede cambiar su username; plan lo maneja el backend (service role).
create policy "users update own profile" on public.profiles
  for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

revoke update on public.profiles from anon, authenticated;
grant update (username) on public.profiles to authenticated;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Retos programados ----------------------------------------------------------
create table public.challenges (
  id bigint generated always as identity primary key,
  mode text not null check (mode in ('daily', 'weekly')),
  starts_on date not null,
  top_slug text not null,
  created_at timestamptz not null default now(),
  unique (mode, starts_on)
);

alter table public.challenges enable row level security;

create policy "challenges are public" on public.challenges
  for select using (true);

-- Asegura que exista el reto del periodo. El cliente pasa la lista de slugs
-- elegibles (catálogo del código); se elige el menos usado recientemente.
create function public.ensure_challenge(p_mode text, p_starts_on date, p_candidates text[])
returns public.challenges
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.challenges;
  chosen text;
begin
  if p_mode not in ('daily', 'weekly') then
    raise exception 'invalid mode';
  end if;
  if p_starts_on > (now() at time zone 'utc')::date + 1 then
    raise exception 'cannot schedule the future';
  end if;

  select * into result from public.challenges where mode = p_mode and starts_on = p_starts_on;
  if found then
    return result;
  end if;

  select c.slug into chosen
  from unnest(p_candidates) as c(slug)
  left join lateral (
    select max(ch.starts_on) as last_used
    from public.challenges ch
    where ch.mode = p_mode and ch.top_slug = c.slug
  ) u on true
  order by u.last_used asc nulls first, md5(c.slug || p_starts_on::text)
  limit 1;

  if chosen is null then
    raise exception 'no candidates';
  end if;

  insert into public.challenges (mode, starts_on, top_slug)
  values (p_mode, p_starts_on, chosen)
  on conflict (mode, starts_on) do nothing;

  select * into result from public.challenges where mode = p_mode and starts_on = p_starts_on;
  return result;
end;
$$;

grant execute on function public.ensure_challenge(text, date, text[]) to anon, authenticated;

-- Partidas -------------------------------------------------------------------
create table public.plays (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id bigint references public.challenges (id) on delete cascade,
  mode text not null check (mode in ('daily', 'weekly', 'practice', 'archive')),
  top_slug text not null,
  score integer not null check (score >= 0),
  found integer not null check (found >= 0),
  total integer not null check (total > 0),
  duration_ms integer not null check (duration_ms >= 0),
  perfect boolean generated always as (found = total) stored,
  created_at timestamptz not null default now()
);

-- Solo cuenta el primer intento de cada reto para el ranking.
create unique index plays_one_ranked_attempt
  on public.plays (user_id, challenge_id)
  where mode in ('daily', 'weekly');

create index plays_challenge_score on public.plays (challenge_id, score desc, duration_ms asc);
create index plays_user_created on public.plays (user_id, created_at desc);

alter table public.plays enable row level security;

create policy "plays are public" on public.plays
  for select using (true);

create policy "users insert own plays" on public.plays
  for insert with check ((select auth.uid()) = user_id);

-- Ranking por reto
create view public.leaderboard
with (security_invoker = true) as
select
  p.challenge_id,
  p.user_id,
  coalesce(pr.username, 'anon-' || left(p.user_id::text, 4)) as username,
  p.score,
  p.found,
  p.total,
  p.duration_ms,
  rank() over (partition by p.challenge_id order by p.score desc, p.duration_ms asc) as position
from public.plays p
join public.profiles pr on pr.id = p.user_id
where p.challenge_id is not null and p.mode in ('daily', 'weekly');
