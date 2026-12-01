-- El trigger no debe poder llamarse por API; los helpers de rol solo para usuarios con sesión.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.has_guide_access() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_guide_access() to authenticated;
