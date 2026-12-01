-- Catálogo de variantes por tema (selección + color fijo). Las pistas eligen de esta lista.
-- Las filas iniciales se cargaron con la misma migración aplicada en Supabase (ver historial).
create table public.guide_variants (
  id bigint generated always as identity primary key,
  topic_slug text not null references public.guide_topics (slug) on delete cascade on update cascade,
  label text not null check (char_length(label) between 1 and 60),
  color text not null,
  sort integer not null default 0,
  unique (topic_slug, label)
);
alter table public.guide_variants enable row level security;
create policy "guide readers" on public.guide_variants for select using (public.has_guide_access());
create policy "guide admin write" on public.guide_variants for all using (public.is_admin()) with check (public.is_admin());
