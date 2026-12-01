alter table public.plays add column if not exists found_ids text[], add column if not exists reason text check (reason in ('perfect','time','gaveup'));
