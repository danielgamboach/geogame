-- Receta visual (SVG paramétrico) de cada pista: { type: 'pedestrian' | 'bollard' | 'road', ... }
alter table public.guide_clues add column visual jsonb check (visual is null or (jsonb_typeof(visual) = 'object' and visual ? 'type'));
