-- ============================================================================
-- SABIS® Event Management System — v4 Migration (Optional Security Helper)
-- Allows the login screen to verify whether an email is in public.authorized_users
-- BEFORE creating a Supabase Auth account or sending a password reset email,
-- without exposing the authorized_users table to anonymous visitors.
-- Safe to run on your existing Supabase database (preserves all existing data!)
-- ============================================================================

create or replace function public.is_email_authorized(p_email text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.authorized_users
    where lower(email) = lower(trim(coalesce(p_email, '')))
      and active = true
  );
$$;

grant execute on function public.is_email_authorized(text) to anon, authenticated;
