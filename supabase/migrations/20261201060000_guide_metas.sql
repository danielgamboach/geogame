-- Metas por país: alfabeto y países confundibles; pistas con región (estado/provincia) y variante (código de color).
alter table public.guide_countries
  add column alphabet text[] not null default '{}',
  add column confusables text[] not null default '{}';

alter table public.guide_clues
  add column region text,
  add column variant text;

create index guide_clues_country_region on public.guide_clues (country_code, region);

update public.guide_topics set title = 'Señales de alto', description = 'Forma y texto de la señal de alto.', icon = 'octagon' where slug = 'senales';
update public.guide_topics set title = 'Cruces peatonales', description = 'Señal de cruce de peatones: color, franjas y figura.' where slug = 'cruces-peatonales';
update public.guide_topics set title = 'Placas', description = 'Color y formato de las placas de vehículos. Algunas cambian por estado o provincia.' where slug = 'placas';
insert into public.guide_topics (slug, title, description, icon, sort) values
  ('carro-google', 'Carro de Google', 'Color del carro, antena, barras o elementos visibles de la cámara.', 'car', 70),
  ('guardarrailes', 'Guardarraíles', 'Forma y color de las barreras de contención.', 'shield', 80)
on conflict (slug) do nothing;
