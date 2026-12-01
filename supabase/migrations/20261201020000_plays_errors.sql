-- Errores por partida (restan puntos en el juego).
alter table public.plays add column errors integer not null default 0 check (errors >= 0);
