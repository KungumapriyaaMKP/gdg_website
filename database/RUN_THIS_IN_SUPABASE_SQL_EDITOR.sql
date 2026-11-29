-- =============================================================================
-- GDG on Campus SECE – Master Security-Hardened Database Migration
-- Version: 2026.11.27_02_credentials_isolated
-- Description: Enums, core tables, isolated session credentials table,
--              concurrency-locked registration triggers, and explicit REVOKE on
--              SECURITY DEFINER procedures.
-- =============================================================================

-- Enable required extension
create extension if not exists "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role' and typnamespace = 'public'::regnamespace) then
    create type public.app_role as enum ('super_admin', 'admin', 'editor', 'student');
  end if;
  if not exists (select 1 from pg_type where typname = 'content_status' and typnamespace = 'public'::regnamespace) then
    create type public.content_status as enum ('draft', 'published', 'archived');
  end if;
  if not exists (select 1 from pg_type where typname = 'event_reg_status' and typnamespace = 'public'::regnamespace) then
    create type public.event_reg_status as enum ('open', 'closed', 'coming_soon');
  end if;
  if not exists (select 1 from pg_type where typname = 'join_request_status' and typnamespace = 'public'::regnamespace) then
    create type public.join_request_status as enum ('pending', 'reviewed', 'accepted', 'rejected');
  end if;
  if not exists (select 1 from pg_type where typname = 'session_registration_status' and typnamespace = 'public'::regnamespace) then
    create type public.session_registration_status as enum ('registered', 'cancelled', 'attended');
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 2. HELPER FUNCTIONS: TIMESTAMP MANAGEMENT
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- -----------------------------------------------------------------------------
-- 3. PROFILES TABLE & ROLE CHECKERS
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  avatar_url text,
  role public.app_role not null default 'student',
  department text,
  academic_year integer check (academic_year between 1 and 4),
  areas_of_interest text[] default '{}'::text[],
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_email on public.profiles(email);

drop trigger if exists tr_profiles_updated_at on public.profiles;
create trigger tr_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Prevent privilege escalation on UPDATE:
create or replace function public.prevent_profile_privilege_escalation()
returns trigger as $$
declare
  caller_role public.app_role;
begin
  if current_setting('role', true) = 'service_role' then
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

drop trigger if exists tr_prevent_profile_escalation on public.profiles;
create trigger tr_prevent_profile_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();

-- Fast, non-recursive role checking functions with explicit search_path
create or replace function public.get_my_role()
returns public.app_role as $$
declare
  r public.app_role;
begin
  select role into r
  from public.profiles
  where id = auth.uid() and is_active = true;
  return r;
end;
$$ language plpgsql stable security definer set search_path = public;

create or replace function public.has_role(required_role public.app_role)
returns boolean as $$
declare
  user_role public.app_role;
begin
  user_role := public.get_my_role();
  if user_role is null then
    return false;
  end if;

  if user_role = 'super_admin' then
    return true;
  elsif user_role = 'admin' and required_role in ('admin', 'editor', 'student') then
    return true;
  elsif user_role = 'editor' and required_role in ('editor', 'student') then
    return true;
  elsif user_role = 'student' and required_role = 'student' then
    return true;
  end if;

  return false;
end;
$$ language plpgsql stable security definer set search_path = public;

create or replace function public.is_admin_or_editor()
returns boolean as $$
begin
  return public.has_role('editor');
end;
$$ language plpgsql stable security definer set search_path = public;

create or replace function public.is_super_admin()
returns boolean as $$
begin
  return public.get_my_role() = 'super_admin';
end;
$$ language plpgsql stable security definer set search_path = public;

-- Standard user profile provisioner: ALWAYS defaults to student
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
    'student'::public.app_role,
    true
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    department = coalesce(excluded.department, public.profiles.department),
    academic_year = coalesce(excluded.academic_year, public.profiles.academic_year),
    areas_of_interest = coalesce(excluded.areas_of_interest, public.profiles.areas_of_interest);

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Dedicated Super Admin bootstrap procedure:
create or replace procedure public.bootstrap_super_admin(target_email text)
language plpgsql security definer set search_path = public
as $$
declare
  target_id uuid;
begin
  select id into target_id from public.profiles where lower(email) = lower(trim(target_email));
  if target_id is null then
    select id into target_id from auth.users where lower(email) = lower(trim(target_email));
  end if;

  if target_id is null then
    raise notice 'No user account found matching email: %. Please create the account first via Auth signup.', target_email;
  else
    update public.profiles
    set role = 'super_admin', is_active = true, updated_at = now()
    where id = target_id;
    raise notice 'Successfully granted Super Admin privileges to: % (ID: %)', target_email, target_id;
  end if;
end;
$$;

-- EXPLICIT PRIVILEGE REVOCATIONS:
-- Ensure anonymous and normal authenticated web users cannot execute bootstrap_super_admin
revoke all on procedure public.bootstrap_super_admin(text) from public;
revoke all on procedure public.bootstrap_super_admin(text) from anon;
revoke all on procedure public.bootstrap_super_admin(text) from authenticated;
grant execute on procedure public.bootstrap_super_admin(text) to postgres, service_role;

-- -----------------------------------------------------------------------------
-- 4. DOMAINS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  short_description text not null,
  full_description text,
  icon_name text,
  color_accent text not null default 'blue',
  cover_image text,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_domains_slug on public.domains(slug);
create index if not exists idx_domains_status on public.domains(status, display_order);

drop trigger if exists tr_domains_updated_at on public.domains;
create trigger tr_domains_updated_at
  before update on public.domains
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. EVENTS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  full_description text,
  category text not null,
  domain_id uuid references public.domains(id) on delete set null,
  event_date date not null,
  start_time text not null,
  end_time text not null,
  venue text not null,
  cover_image text not null,
  registration_url text,
  registration_status public.event_reg_status not null default 'coming_soon',
  status public.content_status not null default 'draft',
  is_featured boolean not null default false,
  speakers jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_slug on public.events(slug);
create index if not exists idx_events_status_date on public.events(status, event_date desc);
create index if not exists idx_events_domain on public.events(domain_id);
create index if not exists idx_events_featured on public.events(is_featured) where is_featured = true;

drop trigger if exists tr_events_updated_at on public.events;
create trigger tr_events_updated_at
  before update on public.events
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. SESSIONS TABLE (Public Metadata Only - Meeting URLs Isolated)
-- -----------------------------------------------------------------------------
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text not null,
  full_description text,
  speaker_name text not null,
  speaker_role text,
  speaker_photo text,
  speaker_bio text,
  domain_id uuid references public.domains(id) on delete set null,
  session_date date not null,
  start_time text not null,
  end_time text not null,
  timezone text not null default 'Asia/Kolkata',
  platform text not null default 'Google Meet',
  banner_image text not null,
  learning_resources jsonb default '[]'::jsonb,
  registration_required boolean not null default true,
  max_participants integer,
  registration_deadline timestamptz,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sessions_slug on public.sessions(slug);
create index if not exists idx_sessions_status_date on public.sessions(status, session_date desc);
create index if not exists idx_sessions_domain on public.sessions(domain_id);

drop trigger if exists tr_sessions_updated_at on public.sessions;
create trigger tr_sessions_updated_at
  before update on public.sessions
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 7. SESSION CREDENTIALS TABLE (Private Table - Meeting URLs strictly isolated)
-- -----------------------------------------------------------------------------
create table if not exists public.session_credentials (
  session_id uuid primary key references public.sessions(id) on delete cascade,
  meeting_url text not null,
  meeting_passcode text,
  host_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists tr_session_credentials_updated_at on public.session_credentials;
create trigger tr_session_credentials_updated_at
  before update on public.session_credentials
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 8. SESSION REGISTRATIONS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.session_registrations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status public.session_registration_status not null default 'registered',
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_session_student unique (session_id, student_id)
);

create index if not exists idx_session_regs_student on public.session_registrations(student_id);
create index if not exists idx_session_regs_session on public.session_registrations(session_id);

drop trigger if exists tr_session_registrations_updated_at on public.session_registrations;
create trigger tr_session_registrations_updated_at
  before update on public.session_registrations
  for each row execute function public.handle_updated_at();

-- Concurrency-Safe Capacity & Deadline Validation Trigger:
-- Applies on BOTH INSERT and UPDATE (when activating or re-registering)
create or replace function public.validate_session_registration_capacity()
returns trigger as $$
declare
  target_session record;
  current_active_regs integer;
begin
  -- Only validate if status is 'registered'
  if new.status = 'registered' then
    -- Lock session row using FOR UPDATE to prevent race conditions during concurrent registrations
    select status, registration_deadline, max_participants
    into target_session
    from public.sessions
    where id = new.session_id
    for update;

    if not found then
      raise exception 'Session does not exist.';
    end if;

    if target_session.status != 'published' then
      raise exception 'Cannot register for an unpublished session.';
    end if;

    if target_session.registration_deadline is not null and now() > target_session.registration_deadline then
      raise exception 'Registration deadline for this session has passed.';
    end if;

    if target_session.max_participants is not null then
      select count(*) into current_active_regs
      from public.session_registrations
      where session_id = new.session_id
        and status = 'registered'
        and id != coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

      if current_active_regs >= target_session.max_participants then
        raise exception 'Session has reached maximum participant capacity.';
      end if;
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists tr_validate_session_reg on public.session_registrations;
create trigger tr_validate_session_reg
  before insert or update on public.session_registrations
  for each row execute function public.validate_session_registration_capacity();

-- Validation Trigger: Prevent students from modifying status to 'attended'
create or replace function public.protect_session_registration_updates()
returns trigger as $$
begin
  if not public.is_admin_or_editor() then
    -- Students cannot mark themselves 'attended'
    if new.status = 'attended' and old.status != 'attended' then
      raise exception 'Security violation: Only session organizers can verify session attendance.';
    end if;

    -- Students can only toggle between 'registered' and 'cancelled'
    if new.status not in ('registered', 'cancelled') then
      raise exception 'Invalid status change for student registration.';
    end if;

    -- Students cannot transfer registration to another user or session
    if new.student_id != old.student_id or new.session_id != old.session_id then
      raise exception 'Security violation: Cannot reassign registrations.';
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists tr_protect_session_reg_updates on public.session_registrations;
create trigger tr_protect_session_reg_updates
  before update on public.session_registrations
  for each row execute function public.protect_session_registration_updates();

-- Authenticated Function for Meeting Link Access:
-- Queries the private session_credentials table ONLY after strict authorization checks
create or replace function public.get_session_meeting_link(target_session_id uuid)
returns table(meeting_url text, platform text) as $$
declare
  is_reg boolean;
  s_url text;
  s_platform text;
  s_status public.content_status;
begin
  -- Verify session publication status
  select s.status, s.platform into s_status, s_platform
  from public.sessions s where s.id = target_session_id;

  if not found then
    raise exception 'Session not found.';
  end if;

  -- Authorized staff access
  if public.is_admin_or_editor() then
    select sc.meeting_url into s_url
    from public.session_credentials sc where sc.session_id = target_session_id;
    return query select coalesce(s_url, ''), s_platform;
    return;
  end if;

  -- Registered student access: must be published and actively registered
  if s_status != 'published' then
    raise exception 'Access denied: Session is not currently published.';
  end if;

  select exists (
    select 1 from public.session_registrations
    where session_id = target_session_id
      and student_id = auth.uid()
      and status = 'registered'
  ) into is_reg;

  if coalesce(is_reg, false) then
    select sc.meeting_url into s_url
    from public.session_credentials sc where sc.session_id = target_session_id;
    return query select coalesce(s_url, ''), s_platform;
  else
    raise exception 'Access denied: You must be registered for this session to view meeting credentials.';
  end if;
end;
$$ language plpgsql security definer set search_path = public;

-- Grant execute on get_session_meeting_link to authenticated users only (never anon)
revoke all on function public.get_session_meeting_link(uuid) from public;
revoke all on function public.get_session_meeting_link(uuid) from anon;
grant execute on function public.get_session_meeting_link(uuid) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 9. TEAM MEMBERS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  domain_id uuid references public.domains(id) on delete set null,
  team_tier text not null default 'core_team' check (team_tier in ('lead', 'co_lead', 'domain_lead', 'core_team', 'faculty_advisor')),
  avatar_url text not null,
  bio text,
  linkedin_url text,
  github_url text,
  x_url text,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_team_members_status_order on public.team_members(status, display_order asc);
create index if not exists idx_team_members_domain on public.team_members(domain_id);

drop trigger if exists tr_team_members_updated_at on public.team_members;
create trigger tr_team_members_updated_at
  before update on public.team_members
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 10. ACHIEVEMENTS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  recipient_name text,
  event_or_hackathon text,
  rank_or_award text,
  date_awarded date not null,
  image_url text,
  badge_color text not null default 'yellow',
  is_featured boolean not null default false,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_achievements_status on public.achievements(status, display_order asc, date_awarded desc);

drop trigger if exists tr_achievements_updated_at on public.achievements;
create trigger tr_achievements_updated_at
  before update on public.achievements
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 11. GALLERY TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  image_url text not null,
  event_id uuid references public.events(id) on delete set null,
  domain_id uuid references public.domains(id) on delete set null,
  taken_at date,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gallery_status on public.gallery(status, display_order asc);
create index if not exists idx_gallery_event on public.gallery(event_id);
create index if not exists idx_gallery_domain on public.gallery(domain_id);

drop trigger if exists tr_gallery_updated_at on public.gallery;
create trigger tr_gallery_updated_at
  before update on public.gallery
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 12. ANNOUNCEMENTS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  link_url text,
  link_label text,
  type text not null default 'info' check (type in ('info', 'alert', 'event', 'success')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_dismissible boolean not null default true,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_status on public.announcements(status, starts_at desc);

drop trigger if exists tr_announcements_updated_at on public.announcements;
create trigger tr_announcements_updated_at
  before update on public.announcements
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 13. JOIN REQUESTS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  department text not null,
  year_of_study integer not null check (year_of_study between 1 and 4),
  register_number text not null,
  domains_of_interest text[] not null default '{}',
  skills text,
  portfolio_or_github text,
  motivation text not null,
  status public.join_request_status not null default 'pending',
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_join_requests_status on public.join_requests(status, created_at desc);
create index if not exists idx_join_requests_email on public.join_requests(email);

drop trigger if exists tr_join_requests_updated_at on public.join_requests;
create trigger tr_join_requests_updated_at
  before update on public.join_requests
  for each row execute function public.handle_updated_at();

-- Abuse Protection Trigger on Join Requests
create or replace function public.validate_join_request_submission()
returns trigger as $$
declare
  pending_count integer;
begin
  if new.email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' then
    raise exception 'Invalid email format provided.';
  end if;

  new.status = 'pending';
  new.admin_notes = null;
  new.reviewed_by = null;
  new.reviewed_at = null;

  select count(*) into pending_count
  from public.join_requests
  where lower(email) = lower(trim(new.email)) and status = 'pending';

  if pending_count >= 2 then
    raise exception 'You already have pending community membership applications. Please wait for review.';
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists tr_validate_join_request on public.join_requests;
create trigger tr_validate_join_request
  before insert on public.join_requests
  for each row execute function public.validate_join_request_submission();

-- -----------------------------------------------------------------------------
-- 14. SITE SETTINGS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  description text,
  is_public boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

drop trigger if exists tr_site_settings_updated_at on public.site_settings;
create trigger tr_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

insert into public.site_settings (key, value, description, is_public)
values
  ('general', '{"name": "GDG on Campus SECE", "tagline": "Connect. Learn. Grow.", "contact_email": "gdg@sece.ac.in", "institution": "Sri Eshwar College of Engineering"}'::jsonb, 'General website information', true),
  ('social_links', '{"linkedin": "", "github": "", "instagram": "", "x": "", "community_page": ""}'::jsonb, 'Social community channel links', true),
  ('hero_banner', '{"heading": "Where Developers Come Together", "subheading": "Official Google Developer Groups on Campus chapter at Sri Eshwar College of Engineering", "cta_primary": "Explore Events", "cta_secondary": "Join Community"}'::jsonb, 'Homepage hero banner copy', true)
on conflict (key) do nothing;

-- -----------------------------------------------------------------------------
-- 15. STORAGE BUCKETS
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('event-banners', 'event-banners', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('session-banners', 'session-banners', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('team-profiles', 'team-profiles', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']),
  ('achievement-images', 'achievement-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('gallery-images', 'gallery-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('domain-assets', 'domain-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- -----------------------------------------------------------------------------
-- 16. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.domains enable row level security;
alter table public.events enable row level security;
alter table public.sessions enable row level security;
alter table public.session_credentials enable row level security;
alter table public.session_registrations enable row level security;
alter table public.team_members enable row level security;
alter table public.achievements enable row level security;
alter table public.gallery enable row level security;
alter table public.announcements enable row level security;
alter table public.join_requests enable row level security;
alter table public.site_settings enable row level security;

-- PROFILES Policies
drop policy if exists "Allow users to read their own profile" on public.profiles;
create policy "Allow users to read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Allow admins to read all profiles" on public.profiles;
create policy "Allow admins to read all profiles"
  on public.profiles for select
  using (public.has_role('admin'));

drop policy if exists "Allow super admin to manage profiles" on public.profiles;
create policy "Allow super admin to manage profiles"
  on public.profiles for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "Allow users to update their own non-role fields" on public.profiles;
create policy "Allow users to update their own non-role fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- DOMAINS Policies
drop policy if exists "Public can view published domains" on public.domains;
create policy "Public can view published domains"
  on public.domains for select using (status = 'published');

drop policy if exists "Staff can view all domains" on public.domains;
create policy "Staff can view all domains"
  on public.domains for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert domains" on public.domains;
create policy "Staff can insert domains"
  on public.domains for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update domains" on public.domains;
create policy "Staff can update domains"
  on public.domains for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete domains" on public.domains;
create policy "Admins can delete domains"
  on public.domains for delete using (public.has_role('admin'));

-- EVENTS Policies
drop policy if exists "Public can view published events" on public.events;
create policy "Public can view published events"
  on public.events for select using (status = 'published');

drop policy if exists "Staff can view all events" on public.events;
create policy "Staff can view all events"
  on public.events for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert events" on public.events;
create policy "Staff can insert events"
  on public.events for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update events" on public.events;
create policy "Staff can update events"
  on public.events for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete events" on public.events;
create policy "Admins can delete events"
  on public.events for delete using (public.has_role('admin'));

-- SESSIONS Policies (Public metadata only - contains NO meeting credentials)
drop policy if exists "Public can view published sessions" on public.sessions;
create policy "Public can view published sessions"
  on public.sessions for select using (status = 'published');

drop policy if exists "Staff can view all sessions" on public.sessions;
create policy "Staff can view all sessions"
  on public.sessions for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert sessions" on public.sessions;
create policy "Staff can insert sessions"
  on public.sessions for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update sessions" on public.sessions;
create policy "Staff can update sessions"
  on public.sessions for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete sessions" on public.sessions;
create policy "Admins can delete sessions"
  on public.sessions for delete using (public.has_role('admin'));

-- SESSION CREDENTIALS Policies (Isolated from anonymous and normal student direct access)
drop policy if exists "Staff can view session credentials" on public.session_credentials;
create policy "Staff can view session credentials"
  on public.session_credentials for select
  using (public.is_admin_or_editor());

drop policy if exists "Staff can manage session credentials" on public.session_credentials;
create policy "Staff can manage session credentials"
  on public.session_credentials for all
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

-- SESSION REGISTRATIONS Policies
drop policy if exists "Students can view their own registrations" on public.session_registrations;
create policy "Students can view their own registrations"
  on public.session_registrations for select using (auth.uid() = student_id);

drop policy if exists "Staff can view all session registrations" on public.session_registrations;
create policy "Staff can view all session registrations"
  on public.session_registrations for select using (public.is_admin_or_editor());

drop policy if exists "Students can register for sessions" on public.session_registrations;
create policy "Students can register for sessions"
  on public.session_registrations for insert to authenticated
  with check (auth.uid() = student_id and status = 'registered');

drop policy if exists "Students can cancel their own registration" on public.session_registrations;
create policy "Students can cancel their own registration"
  on public.session_registrations for update to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id and status in ('registered', 'cancelled'));

drop policy if exists "Staff can update registrations" on public.session_registrations;
create policy "Staff can update registrations"
  on public.session_registrations for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete registrations" on public.session_registrations;
create policy "Admins can delete registrations"
  on public.session_registrations for delete using (public.has_role('admin'));

-- TEAM MEMBERS Policies
drop policy if exists "Public can view published team members" on public.team_members;
create policy "Public can view published team members"
  on public.team_members for select using (status = 'published');

drop policy if exists "Staff can view all team members" on public.team_members;
create policy "Staff can view all team members"
  on public.team_members for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert team members" on public.team_members;
create policy "Staff can insert team members"
  on public.team_members for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update team members" on public.team_members;
create policy "Staff can update team members"
  on public.team_members for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete team members" on public.team_members;
create policy "Admins can delete team members"
  on public.team_members for delete using (public.has_role('admin'));

-- ACHIEVEMENTS Policies
drop policy if exists "Public can view published achievements" on public.achievements;
create policy "Public can view published achievements"
  on public.achievements for select using (status = 'published');

drop policy if exists "Staff can view all achievements" on public.achievements;
create policy "Staff can view all achievements"
  on public.achievements for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert achievements" on public.achievements;
create policy "Staff can insert achievements"
  on public.achievements for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update achievements" on public.achievements;
create policy "Staff can update achievements"
  on public.achievements for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete achievements" on public.achievements;
create policy "Admins can delete achievements"
  on public.achievements for delete using (public.has_role('admin'));

-- GALLERY Policies
drop policy if exists "Public can view published gallery images" on public.gallery;
create policy "Public can view published gallery images"
  on public.gallery for select using (status = 'published');

drop policy if exists "Staff can view all gallery items" on public.gallery;
create policy "Staff can view all gallery items"
  on public.gallery for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert gallery items" on public.gallery;
create policy "Staff can insert gallery items"
  on public.gallery for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update gallery items" on public.gallery;
create policy "Staff can update gallery items"
  on public.gallery for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete gallery items" on public.gallery;
create policy "Admins can delete gallery items"
  on public.gallery for delete using (public.has_role('admin'));

-- ANNOUNCEMENTS Policies
drop policy if exists "Public can view active published announcements" on public.announcements;
create policy "Public can view active published announcements"
  on public.announcements for select
  using (status = 'published' and starts_at <= now() and (expires_at is null or expires_at > now()));

drop policy if exists "Staff can view all announcements" on public.announcements;
create policy "Staff can view all announcements"
  on public.announcements for select using (public.is_admin_or_editor());

drop policy if exists "Staff can insert announcements" on public.announcements;
create policy "Staff can insert announcements"
  on public.announcements for insert with check (public.is_admin_or_editor());

drop policy if exists "Staff can update announcements" on public.announcements;
create policy "Staff can update announcements"
  on public.announcements for update using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists "Admins can delete announcements" on public.announcements;
create policy "Admins can delete announcements"
  on public.announcements for delete using (public.has_role('admin'));

-- JOIN REQUESTS Policies
drop policy if exists "Public can insert join request" on public.join_requests;
create policy "Public can insert join request"
  on public.join_requests for insert to anon, authenticated
  with check (status = 'pending' and admin_notes is null and reviewed_by is null);

drop policy if exists "Staff can view join requests" on public.join_requests;
create policy "Staff can view join requests"
  on public.join_requests for select using (public.is_admin_or_editor());

drop policy if exists "Admins can update join requests" on public.join_requests;
create policy "Admins can update join requests"
  on public.join_requests for update using (public.has_role('admin')) with check (public.has_role('admin'));

drop policy if exists "Super Admin can delete join requests" on public.join_requests;
create policy "Super Admin can delete join requests"
  on public.join_requests for delete using (public.is_super_admin());

-- SITE SETTINGS Policies
drop policy if exists "Public can view public site settings" on public.site_settings;
create policy "Public can view public site settings"
  on public.site_settings for select using (is_public = true);

drop policy if exists "Staff can view all site settings" on public.site_settings;
create policy "Staff can view all site settings"
  on public.site_settings for select using (public.is_admin_or_editor());

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for all using (public.has_role('admin')) with check (public.has_role('admin'));

-- STORAGE Policies
drop policy if exists "Public read media buckets" on storage.objects;
create policy "Public read media buckets"
  on storage.objects for select
  using (bucket_id in ('event-banners', 'session-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets'));

drop policy if exists "Staff upload media objects" on storage.objects;
create policy "Staff upload media objects"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('event-banners', 'session-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
    and public.is_admin_or_editor()
  );

drop policy if exists "Staff update media objects" on storage.objects;
create policy "Staff update media objects"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('event-banners', 'session-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
    and public.is_admin_or_editor()
  );

drop policy if exists "Admins delete media objects" on storage.objects;
create policy "Admins delete media objects"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('event-banners', 'session-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
    and public.has_role('admin')
  );
