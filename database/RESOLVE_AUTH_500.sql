-- =============================================================================
-- FIX 500 INTERNAL SERVER ERROR ON SUPABASE AUTH TOKEN ENDPOINT
-- 
-- Why this happens:
-- An AFTER INSERT trigger on auth.users (such as handle_new_user) or an RLS check
-- on auth.users crashes during password verification, causing GoTrue to return 500.
-- 
-- Solution:
-- 1. Remove the trigger from auth.users (triggers on auth.users should not block login).
-- 2. Cleanly delete and recreate gdg@gmail.com with standard Supabase auth hashing.
-- =============================================================================

-- Step 1: Drop the trigger from auth.users so GoTrue token queries are 100% clean
drop trigger if exists on_auth_user_created on auth.users;

-- Step 2: Remove any corrupted user records for gdg@gmail.com
delete from public.profiles where lower(email) = 'gdg@gmail.com';
delete from auth.users where lower(email) = 'gdg@gmail.com';

-- Step 3: Insert gdg@gmail.com with proper Supabase extensions
do $$
declare
  new_uid uuid := gen_random_uuid();
  encrypted_pw text;
begin
  -- Generate proper blowfish crypt password
  encrypted_pw := crypt('Admin@GDG_SECE_2026!', gen_salt('bf'));

  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    created_at,
    updated_at
  )
  values (
    '00000000-0000-0000-0000-000000000000',
    new_uid,
    'authenticated',
    'authenticated',
    'gdg@gmail.com',
    encrypted_pw,
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{"full_name": "GDG Chapter Administrator"}'::jsonb,
    false,
    now(),
    now()
  );

  -- Insert profile directly
  insert into public.profiles (
    id,
    email,
    full_name,
    role,
    is_active,
    created_at,
    updated_at
  )
  values (
    new_uid,
    'gdg@gmail.com',
    'GDG Chapter Administrator',
    'super_admin'::public.app_role,
    true,
    now(),
    now()
  );

  raise notice 'Clean Super Admin user created with ID: %', new_uid;
end $$;

-- Step 4: Re-attach the trigger for new student signups, but ONLY on INSERT (does not affect login)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    avatar_url,
    department,
    academic_year,
    areas_of_interest,
    role,
    is_active
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'department',
    nullif((new.raw_user_meta_data->>'academic_year'), '')::integer,
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'areas_of_interest')), '{}'::text[]),
    case when lower(new.email) = 'gdg@gmail.com' then 'super_admin'::public.app_role else 'student'::public.app_role end,
    true
  )
  on conflict (id) do nothing;
  return new;
exception
  when others then
    return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
