-- ============================================================
-- DhandaBuzz admin setup
-- Source of truth: public.users.role
-- Run after supabase/schema.sql
--
-- This file does NOT create public.user_roles or profiles.role.
-- The app reads admin access from public.users.role via public.is_admin().
--
-- If you use the custom auth-handler, make sure it creates or reuses
-- the same public.users row for the logged-in account so auth.uid()
-- matches the admin user id.
-- ============================================================

insert into public.users (name, email, role, plan, maals_balance)
values (
  'DhandaBuzz Admin',
  'bhaifreakinstudio@gmail.com',
  'admin',
  'starter',
  0
)
on conflict (email) do update
set
  name = excluded.name,
  role = 'admin',
  plan = excluded.plan;

-- Optional compatibility note:
-- If an admin row already exists with a different role, this statement
-- upgrades it to admin without touching payment numbers or other data.
