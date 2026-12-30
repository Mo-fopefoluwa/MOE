-- Lets the website run the admin check. Safe to run more than once.
grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
