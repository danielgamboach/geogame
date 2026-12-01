-- Rol de administrador. Solo se asigna desde la base (service role / SQL), nunca desde el cliente.
alter table public.profiles
  add column role text not null default 'user' check (role in ('user', 'admin'));

-- Correos que reciben rol admin al registrarse (o ya registrados).
create table public.admin_emails (
  email text primary key
);
alter table public.admin_emails enable row level security;
-- Sin políticas: nadie la lee desde el cliente.

insert into public.admin_emails (email) values ('hi@dani.cr');

update public.profiles p set role = 'admin'
from auth.users u
where u.id = p.id and lower(u.email) in (select lower(email) from public.admin_emails);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role)
  values (
    new.id,
    case when exists (select 1 from public.admin_emails a where lower(a.email) = lower(new.email))
      then 'admin' else 'user' end
  );
  return new;
end;
$$;
