-- Guía de GeoGuessr: privada, solo con acceso aprobado por un admin.

-- Helpers de rol ---------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

-- Solicitudes de acceso --------------------------------------------------------
create table public.guide_members (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text check (char_length(note) <= 500),
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references public.profiles (id)
);
alter table public.guide_members enable row level security;

create or replace function public.has_guide_access()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (
    select 1 from public.guide_members where user_id = (select auth.uid()) and status = 'approved'
  );
$$;

create policy "members read own or admin" on public.guide_members
  for select using (user_id = (select auth.uid()) or public.is_admin());
-- El usuario solo puede crear su solicitud en estado pendiente.
create policy "members request access" on public.guide_members
  for insert with check (user_id = (select auth.uid()) and status = 'pending' and decided_at is null);
create policy "admin decides" on public.guide_members
  for update using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes" on public.guide_members
  for delete using (public.is_admin());

-- Países / territorios ---------------------------------------------------------
create table public.guide_countries (
  code text primary key,                -- ISO 3166-1 alfa-2, o X-… para territorios sin código
  name_es text not null,
  name_en text not null,
  kind text not null default 'sovereign' check (kind in ('sovereign', 'country', 'dependency', 'disputed', 'lease')),
  continent text,
  subregion text,
  driving_side text check (driving_side in ('left', 'right')),
  coverage text check (coverage in ('official', 'trekker', 'soon', 'none')),
  camera_gens text[] not null default '{}',
  tld text,
  languages text[] not null default '{}',
  lat double precision,
  lng double precision,
  notes text,
  updated_at timestamptz not null default now()
);
alter table public.guide_countries enable row level security;
create policy "guide readers" on public.guide_countries for select using (public.has_guide_access());
create policy "guide admin write" on public.guide_countries for all using (public.is_admin()) with check (public.is_admin());

-- Temas de estudio (cruces peatonales, bolardos, postes…) y pistas por país ----
create table public.guide_topics (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,60}$'),
  title text not null,
  description text,
  icon text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.guide_topics enable row level security;
create policy "guide readers" on public.guide_topics for select using (public.has_guide_access());
create policy "guide admin write" on public.guide_topics for all using (public.is_admin()) with check (public.is_admin());

create table public.guide_clues (
  id bigint generated always as identity primary key,
  topic_slug text not null references public.guide_topics (slug) on delete cascade on update cascade,
  country_code text not null references public.guide_countries (code) on delete cascade,
  title text,
  body text,
  image_url text,
  source_url text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index guide_clues_topic on public.guide_clues (topic_slug);
create index guide_clues_country on public.guide_clues (country_code);
alter table public.guide_clues enable row level security;
create policy "guide readers" on public.guide_clues for select using (public.has_guide_access());
create policy "guide admin write" on public.guide_clues for all using (public.is_admin()) with check (public.is_admin());

-- Imágenes de la guía: bucket privado, lectura solo con acceso.
insert into storage.buckets (id, name, public) values ('guide', 'guide', false) on conflict (id) do nothing;
create policy "guide images read" on storage.objects for select using (bucket_id = 'guide' and public.has_guide_access());
create policy "guide images admin write" on storage.objects for all using (bucket_id = 'guide' and public.is_admin()) with check (bucket_id = 'guide' and public.is_admin());

-- Temas iniciales (vacíos, se llenan desde la app).
insert into public.guide_topics (slug, title, description, icon, sort) values
  ('cruces-peatonales', 'Cruces peatonales', 'Diseño de las franjas y señales de cruce de peatones.', 'footprints', 10),
  ('bolardos', 'Bolardos', 'Postes delineadores al borde de la carretera.', 'milestone', 20),
  ('postes', 'Postes eléctricos', 'Forma y material de los postes de electricidad y teléfono.', 'zap', 30),
  ('senales', 'Señales de tránsito', 'Señales de alto, ceda el paso y advertencia.', 'triangle-alert', 40),
  ('placas', 'Placas de vehículos', 'Color y formato de las placas.', 'rectangle-horizontal', 50),
  ('lineas', 'Líneas de carretera', 'Color y patrón de las líneas centrales y laterales.', 'route', 60);
