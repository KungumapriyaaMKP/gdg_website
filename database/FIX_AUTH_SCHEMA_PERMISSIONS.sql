-- =============================================================================
-- FIX: Supabase Auth GoTrue Schema Permissions
-- In Supabase, the Auth service (GoTrue) runs as 'supabase_auth_admin'.
-- When GoTrue signs in or validates users, it queries public.profiles and runs triggers.
-- Granting usage and permissions to supabase_auth_admin and pgsodium resolves 
-- "Database error querying schema".
-- =============================================================================

grant usage on schema public to supabase_auth_admin;
grant all on all tables in schema public to supabase_auth_admin;
grant all on all sequences in schema public to supabase_auth_admin;
grant all on all routines in schema public to supabase_auth_admin;

-- Ensure auth trigger function has security definer and handles errors gracefully
create or replace function public.handle_new_user()
returns trigger as $$
declare
  user_department text;
  user_year integer;
begin
  user_department := new.raw_user_meta_data->>'department';
  user_year := nullif((new.raw_user_meta_data->>'academic_year'), '')::integer;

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
    user_department,
    user_year,
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'areas_of_interest')), '{}'::text[]),
    case when lower(new.email) = 'gdg@gmail.com' then 'super_admin'::public.app_role else 'student'::public.app_role end,
    true
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    department = coalesce(excluded.department, public.profiles.department),
    academic_year = coalesce(excluded.academic_year, public.profiles.academic_year),
    areas_of_interest = coalesce(excluded.areas_of_interest, public.profiles.areas_of_interest);

  return new;
exception
  when others then
    -- Never crash auth user creation
    return new;
end;
$$ language plpgsql security definer set search_path = public;

-- Re-grant schema usage to postgres and authenticators
grant usage on schema public to postgres, anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to postgres, anon, authenticated, service_role;
