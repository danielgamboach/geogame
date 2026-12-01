alter table public.guide_clues add column if not exists triangle_edge text check (triangle_edge in ('touches','no_touch','na'));
