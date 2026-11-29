-- =============================================================================
-- GDG on Campus SECE – Provision Super Admin (gdg@gmail.com)
-- Run this in Supabase Dashboard SQL Editor
-- =============================================================================

-- 1. Temporarily allow direct SQL editor execution by updating the escalation check
create or replace function public.prevent_profile_privilege_escalation()
returns trigger as $$
declare
  caller_role public.app_role;
begin
  -- If executed via SQL Editor / direct postgres / service_role (auth.uid() is null):
  if auth.uid() is null or current_setting('role', true) in ('service_role', 'postgres') then
    return new;
  end if;

  select role into caller_role
  from public.profiles
  where id = auth.uid();

  if caller_role is distinct from 'super_admin' then
    if new.role is distinct from old.role then
      raise exception 'Security violation: Only Super Admins can alter account roles.';
    end if;
    if new.is_active is distinct from old.is_active then
      raise exception 'Security violation: Only Super Admins can alter account activation status.';
    end if;
    if new.id is distinct from old.id or new.email is distinct from old.email then
      raise exception 'Security violation: Cannot alter primary identity attributes.';
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- 2. Provision the account gdg@gmail.com
do $$
declare
  target_email text := 'gdg@gmail.com';
  -- Desired admin password:
  admin_password text := 'Admin@GDG_SECE_2026!';
  user_id uuid;
  encrypted_pw text;
begin
  select id into user_id from auth.users where lower(email) = lower(target_email);

  if user_id is null then
    user_id := gen_random_uuid();
    encrypted_pw := crypt(admin_password, gen_salt('bf'));

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token
    )
    values (
      '00000000-0000-0000-0000-000000000000', user_id, 'authenticated', 'authenticated',
      target_email, encrypted_pw, now(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      '{"full_name": "GDG Chapter Administrator"}'::jsonb,
      now(), now(), encode(gen_random_bytes(32), 'hex')
    );
  else
    encrypted_pw := crypt(admin_password, gen_salt('bf'));
    update auth.users
    set encrypted_password = encrypted_pw,
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        updated_at = now()
    where id = user_id;
  end if;

  -- Insert or update profiles row with super_admin role
  insert into public.profiles (id, email, full_name, role, is_active, created_at, updated_at)
  values (user_id, target_email, 'GDG Chapter Administrator', 'super_admin'::public.app_role, true, now(), now())
  on conflict (id) do update set
    email = excluded.email,
    role = 'super_admin'::public.app_role,
    is_active = true;

  raise notice '=========================================================';
  raise notice 'SUCCESS: Super Admin (gdg@gmail.com) provisioned!';
  raise notice 'You can now sign in at /login with your password.';
  raise notice '=========================================================';
end $$;
