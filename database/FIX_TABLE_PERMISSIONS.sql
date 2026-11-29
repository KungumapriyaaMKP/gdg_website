-- =============================================================================
-- GDG on Campus SECE – PostgREST Standard Role Grants
-- Run this in Supabase Dashboard SQL Editor
-- This grants standard table usage to anon and authenticated roles.
-- Row Level Security (RLS) remains 100% active and governs all actual rows!
-- =============================================================================

grant usage on schema public to anon, authenticated;

-- Grant standard DML to anon & authenticated (RLS policies strictly limit what rows are visible/writable)
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Ensure future tables and sequences also have usage
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

-- Keep session_credentials strictly guarded (RLS only allows staff)
-- Revoke bootstrap_super_admin from anon and authenticated
revoke all on procedure public.bootstrap_super_admin(text) from public, anon, authenticated;
grant execute on procedure public.bootstrap_super_admin(text) to postgres, service_role;

-- Grant execute on get_session_meeting_link to authenticated only
revoke all on function public.get_session_meeting_link(uuid) from public, anon;
grant execute on function public.get_session_meeting_link(uuid) to authenticated, service_role;
