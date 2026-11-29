-- =============================================================================
-- GDG on Campus SECE – FIX "Database error querying schema" (500)
-- 
-- Root cause:
-- Manual SQL inserts into auth.users leave columns like recovery_token,
-- email_change, reauthentication_token as NULL. The GoTrue Go server expects
-- empty strings ('') for text columns and crashes with:
-- "sql: Scan error on column index: converting NULL to string is unsupported"
-- which returns HTTP 500 "Database error querying schema".
-- Additionally, auth.identities was missing the provider record.
-- =============================================================================

-- 1. Ensure extensions schema is available
create extension if not exists pgcrypto with schema extensions;

-- 2. Cleanly fix all NULL string columns in auth.users
update auth.users
set 
  confirmation_token = coalesce(confirmation_token, ''),
  recovery_token = coalesce(recovery_token, ''),
  email_change_token_new = coalesce(email_change_token_new, ''),
  email_change = coalesce(email_change, ''),
  phone_change = coalesce(phone_change, ''),
  phone_change_token = coalesce(phone_change_token, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  reauthentication_token = coalesce(reauthentication_token, ''),
  aud = coalesce(aud, 'authenticated'),
  role = coalesce(role, 'authenticated'),
  is_super_admin = coalesce(is_super_admin, false),
  email_confirmed_at = coalesce(email_confirmed_at, now()),
  raw_app_meta_data = coalesce(raw_app_meta_data, '{"provider": "email", "providers": ["email"]}'::jsonb),
  raw_user_meta_data = coalesce(raw_user_meta_data, '{"full_name": "GDG Chapter Administrator"}'::jsonb);

-- 3. Reset password cleanly to ensure encryption matches Supabase GoTrue
update auth.users
set encrypted_password = extensions.crypt('Admin@GDG_SECE_2026!', extensions.gen_salt('bf'))
where lower(email) = 'gdg@gmail.com';

-- 4. Ensure auth.identities has the required email identity record
insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
select 
  id::text,
  id,
  jsonb_build_object('sub', id::text, 'email', lower(email)),
  'email',
  id::text,
  now(),
  now(),
  now()
from auth.users
where lower(email) = 'gdg@gmail.com'
on conflict (provider, provider_id) do nothing;

-- 5. Grant required permissions to supabase_auth_admin
grant usage on schema public to supabase_auth_admin;
grant all on all tables in schema public to supabase_auth_admin;
grant all on all sequences in schema public to supabase_auth_admin;
grant all on all routines in schema public to supabase_auth_admin;

-- 6. Ensure profile is super_admin and active
insert into public.profiles (id, email, full_name, role, is_active, created_at, updated_at)
select 
  id, 
  lower(email), 
  'GDG Chapter Administrator', 
  'super_admin'::public.app_role, 
  true, 
  now(), 
  now()
from auth.users
where lower(email) = 'gdg@gmail.com'
on conflict (id) do update set 
  role = 'super_admin'::public.app_role,
  is_active = true;

-- Verification output
select 
  u.id, 
  u.email, 
  u.email_confirmed_at, 
  p.role, 
  p.is_active,
  (select count(*) from auth.identities i where i.user_id = u.id) as identity_count
from auth.users u
join public.profiles p on p.id = u.id
where lower(u.email) = 'gdg@gmail.com';
