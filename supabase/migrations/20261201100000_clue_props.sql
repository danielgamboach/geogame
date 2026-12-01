-- Propiedades extra por tema (definidas en src/lib/guide.ts → TOPIC_PROPS).
alter table public.guide_clues add column if not exists props jsonb not null default '{}'::jsonb;
update public.guide_clues set props = props || jsonb_build_object('triangle_edge', triangle_edge) where triangle_edge is not null;
alter table public.guide_clues drop column if exists triangle_edge;
