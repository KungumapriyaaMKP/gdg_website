-- =============================================================================
-- GDG on Campus SECE – Complete Core Database Schema & RLS Policies
-- Migration: 20261126000001_initial_backend_schema.sql
-- =============================================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
create type public.app_role as enum ('super_admin', 'admin', 'editor');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.event_reg_status as enum ('open', 'closed', 'coming_soon');
create type public.join_request_status as enum ('pending', 'reviewed', 'accepted', 'rejected');

-- -----------------------------------------------------------------------------
-- 2. PROFILES (Users & Role-Based Access Control)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  avatar_url text,
  role public.app_role not null default 'editor',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_email on public.profiles(email);

-- Trigger to auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tr_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper function: Check if current authenticated user has a specific role or above
create or replace function public.has_role(required_role public.app_role)
returns boolean as $$
declare
  user_role public.app_role;
  user_active boolean;
begin
  select role, is_active into user_role, user_active
  from public.profiles
  where id = auth.uid();

  if not coalesce(user_active, false) then
    return false;
  end if;

  if user_role = 'super_admin' then
    return true;
  elsif user_role = 'admin' and required_role in ('admin', 'editor') then
    return true;
  elsif user_role = 'editor' and required_role = 'editor' then
    return true;
  end if;

  return false;
end;
$$ language plpgsql security definer set search_path = public;

-- Helper function: Check if user is any active admin or editor
create or replace function public.is_admin_or_editor()
returns boolean as $$
begin
  return public.has_role('editor');
end;
$$ language plpgsql security definer set search_path = public;

-- Helper function: Check if user is super admin
create or replace function public.is_super_admin()
returns boolean as $$
begin
  return public.has_role('super_admin');
end;
$$ language plpgsql security definer set search_path = public;

-- -----------------------------------------------------------------------------
-- 3. DOMAINS (Technical Tracks, e.g., AI/ML, Cloud, Web, Android, Cyber)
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

create trigger tr_domains_updated_at
  before update on public.domains
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. EVENTS
-- -----------------------------------------------------------------------------
-- Replaces or enhances earlier temporary events table
drop table if exists public.events cascade;

create table public.events (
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

create trigger tr_events_updated_at
  before update on public.events
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. TEAM MEMBERS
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

create trigger tr_team_members_updated_at
  before update on public.team_members
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 6. ACHIEVEMENTS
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

create trigger tr_achievements_updated_at
  before update on public.achievements
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 7. GALLERY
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

create trigger tr_gallery_updated_at
  before update on public.gallery
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 8. ANNOUNCEMENTS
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

create trigger tr_announcements_updated_at
  before update on public.announcements
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 9. JOIN REQUESTS (Public submissions, Admin only reading)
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

create trigger tr_join_requests_updated_at
  before update on public.join_requests
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 10. SITE SETTINGS (Key-Value configuration for editable content)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  description text,
  is_public boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger tr_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- Insert default site settings
insert into public.site_settings (key, value, description, is_public)
values
  ('general', '{"name": "GDG on Campus SECE", "tagline": "Connect. Learn. Grow.", "contact_email": "gdg@sece.ac.in", "institution": "Sri Eshwar College of Engineering"}'::jsonb, 'General website information', true),
  ('social_links', '{"linkedin": "", "github": "", "instagram": "", "x": "", "community_page": ""}'::jsonb, 'Social community channel links', true),
  ('hero_banner', '{"heading": "Where Developers Come Together", "subheading": "Official Google Developer Groups on Campus chapter at Sri Eshwar College of Engineering", "cta_primary": "Explore Events", "cta_secondary": "Join Community"}'::jsonb, 'Homepage hero banner copy', true)
on conflict (key) do nothing;

-- -----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.domains enable row level security;
alter table public.events enable row level security;
alter table public.team_members enable row level security;
alter table public.achievements enable row level security;
alter table public.gallery enable row level security;
alter table public.announcements enable row level security;
alter table public.join_requests enable row level security;
alter table public.site_settings enable row level security;

-- PROFILES Policies
create policy "Allow users to read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Allow admins to read all profiles"
  on public.profiles for select
  using (public.has_role('admin'));

create policy "Allow super admin to insert/update/delete profiles"
  on public.profiles for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "Allow users to update their own non-role fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- DOMAINS Policies
create policy "Public can view published domains"
  on public.domains for select
  using (status = 'published');

create policy "Staff can view all domains"
  on public.domains for select
  using (public.is_admin_or_editor());

create policy "Staff can insert domains"
  on public.domains for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update domains"
  on public.domains for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete domains"
  on public.domains for delete
  using (public.has_role('admin'));

-- EVENTS Policies
create policy "Public can view published events"
  on public.events for select
  using (status = 'published');

create policy "Staff can view all events"
  on public.events for select
  using (public.is_admin_or_editor());

create policy "Staff can insert events"
  on public.events for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update events"
  on public.events for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete events"
  on public.events for delete
  using (public.has_role('admin'));

-- TEAM MEMBERS Policies
create policy "Public can view published team members"
  on public.team_members for select
  using (status = 'published');

create policy "Staff can view all team members"
  on public.team_members for select
  using (public.is_admin_or_editor());

create policy "Staff can insert team members"
  on public.team_members for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update team members"
  on public.team_members for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete team members"
  on public.team_members for delete
  using (public.has_role('admin'));

-- ACHIEVEMENTS Policies
create policy "Public can view published achievements"
  on public.achievements for select
  using (status = 'published');

create policy "Staff can view all achievements"
  on public.achievements for select
  using (public.is_admin_or_editor());

create policy "Staff can insert achievements"
  on public.achievements for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update achievements"
  on public.achievements for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete achievements"
  on public.achievements for delete
  using (public.has_role('admin'));

-- GALLERY Policies
create policy "Public can view published gallery images"
  on public.gallery for select
  using (status = 'published');

create policy "Staff can view all gallery items"
  on public.gallery for select
  using (public.is_admin_or_editor());

create policy "Staff can insert gallery items"
  on public.gallery for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update gallery items"
  on public.gallery for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete gallery items"
  on public.gallery for delete
  using (public.has_role('admin'));

-- ANNOUNCEMENTS Policies
create policy "Public can view active published announcements"
  on public.announcements for select
  using (status = 'published' and starts_at <= now() and (expires_at is null or expires_at > now()));

create policy "Staff can view all announcements"
  on public.announcements for select
  using (public.is_admin_or_editor());

create policy "Staff can insert announcements"
  on public.announcements for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update announcements"
  on public.announcements for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete announcements"
  on public.announcements for delete
  using (public.has_role('admin'));

-- JOIN REQUESTS Policies
create policy "Public can insert join request"
  on public.join_requests for insert
  to anon, authenticated
  with check (true);

create policy "Only admins and editors can view join requests"
  on public.join_requests for select
  using (public.is_admin_or_editor());

create policy "Only admins can update or review join requests"
  on public.join_requests for update
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy "Only super admin can delete join requests"
  on public.join_requests for delete
  using (public.is_super_admin());

-- SITE SETTINGS Policies
create policy "Public can view public site settings"
  on public.site_settings for select
  using (is_public = true);

create policy "Staff can view all site settings"
  on public.site_settings for select
  using (public.is_admin_or_editor());

create policy "Admins can update site settings"
  on public.site_settings for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- -----------------------------------------------------------------------------
-- 12. AUTOMATIC PROFILE CREATION TRIGGER
-- -----------------------------------------------------------------------------
-- When a user signs up via Supabase Auth, automatically create a profile record.
create or replace function public.handle_new_user()
returns trigger as $$
declare
  is_first_user boolean;
begin
  -- Check if this is the first registered user
  select count(*) = 0 into is_first_user from public.profiles;

  insert into public.profiles (id, email, full_name, avatar_url, role, is_active)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    -- First ever user is automatically super_admin; subsequent are editors
    case when is_first_user then 'super_admin'::public.app_role else 'editor'::public.app_role end,
    true
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name);

  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- Drop trigger if existing, then recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- =============================================================================
-- GDG on Campus SECE – Supabase Storage Buckets & Policies
-- Migration: 20261126000002_storage_buckets.sql
-- =============================================================================

-- 1. Create Storage Buckets (if not already existing)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'event-banners',
    'event-banners',
    true,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'team-profiles',
    'team-profiles',
    true,
    3145728, -- 3 MB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'achievement-images',
    'achievement-images',
    true,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'gallery-images',
    'gallery-images',
    true,
    10485760, -- 10 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'domain-assets',
    'domain-assets',
    true,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Storage RLS Policies

-- Allow public read access to all 5 public media buckets
create policy "Public Access to Website Storage"
  on storage.objects for select
  using (
    bucket_id in ('event-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
  );

-- Allow authenticated Admins and Editors to upload objects to all media buckets
create policy "Staff can upload to media buckets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('event-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
    and public.is_admin_or_editor()
  );

-- Allow authenticated Admins and Editors to update objects in media buckets
create policy "Staff can update media objects"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('event-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
    and public.is_admin_or_editor()
  );

-- Allow authenticated Admins to delete objects from media buckets
create policy "Admins can delete media objects"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('event-banners', 'team-profiles', 'achievement-images', 'gallery-images', 'domain-assets')
    and public.has_role('admin')
  );


-- =============================================================================
-- GDG on Campus SECE – Sessions, Registrations and Student Role Migration
-- Migration: 20261126000003_sessions_and_students.sql
-- =============================================================================

-- 1. Add student to app_role enum if not already present
alter type public.app_role add value if not exists 'student';

-- 2. Extend profiles with student fields
alter table public.profiles
  add column if not exists department text,
  add column if not exists academic_year integer check (academic_year between 1 and 4),
  add column if not exists areas_of_interest text[] default '{}'::text[];

-- Update handle_new_user() trigger:
-- The first registered user remains super_admin.
-- Any subsequent public signup defaults to 'student' (NOT editor or admin).
create or replace function public.handle_new_user()
returns trigger as $$
declare
  is_first_user boolean;
  user_department text;
  user_year integer;
  user_interests text[];
begin
  select count(*) = 0 into is_first_user from public.profiles;

  user_department := new.raw_user_meta_data->>'department';
  user_year := (new.raw_user_meta_data->>'academic_year')::integer;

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
    case when is_first_user then 'super_admin'::public.app_role else 'student'::public.app_role end,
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

-- 3. SESSIONS TABLE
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
  start_time text not null, -- e.g. "18:00" or "06:00 PM"
  end_time text not null,   -- e.g. "19:30" or "07:30 PM"
  timezone text not null default 'Asia/Kolkata',
  platform text not null default 'Google Meet',
  meeting_url text, -- Google Meet URL (validated)
  banner_image text not null,
  learning_resources jsonb default '[]'::jsonb, -- e.g. [{ "title": "Slides", "url": "..." }]
  registration_required boolean not null default true,
  max_participants integer, -- null means unlimited capacity
  registration_deadline timestamptz,
  status public.content_status not null default 'draft',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sessions_slug on public.sessions(slug);
create index if not exists idx_sessions_status_date on public.sessions(status, session_date desc);
create index if not exists idx_sessions_domain on public.sessions(domain_id);

create trigger tr_sessions_updated_at
  before update on public.sessions
  for each row execute function public.handle_updated_at();

-- 4. SESSION REGISTRATIONS TABLE
create table if not exists public.session_registrations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered', 'cancelled', 'attended')),
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_session_student unique (session_id, student_id)
);

create index if not exists idx_session_regs_student on public.session_registrations(student_id);
create index if not exists idx_session_regs_session on public.session_registrations(session_id);

create trigger tr_session_registrations_updated_at
  before update on public.session_registrations
  for each row execute function public.handle_updated_at();

-- Add session-banners to storage buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'session-banners',
    'session-banners',
    true,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
on conflict (id) do nothing;

-- 5. ROW LEVEL SECURITY (RLS) FOR SESSIONS & REGISTRATIONS
alter table public.sessions enable row level security;
alter table public.session_registrations enable row level security;

-- Public can view published sessions (meeting_url is viewable if registration is not required or controlled via view/function)
create policy "Public can view published sessions"
  on public.sessions for select
  using (status = 'published');

create policy "Staff can view all sessions"
  on public.sessions for select
  using (public.is_admin_or_editor());

create policy "Staff can insert sessions"
  on public.sessions for insert
  with check (public.is_admin_or_editor());

create policy "Staff can update sessions"
  on public.sessions for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

create policy "Admins can delete sessions"
  on public.sessions for delete
  using (public.has_role('admin'));

-- Session registrations policies:
-- Students can view their own registrations
create policy "Students can view their own registrations"
  on public.session_registrations for select
  using (auth.uid() = student_id);

-- Staff can view all registrations
create policy "Staff can view all session registrations"
  on public.session_registrations for select
  using (public.is_admin_or_editor());

-- Students can insert their own registration
create policy "Students can register for sessions"
  on public.session_registrations for insert
  to authenticated
  with check (auth.uid() = student_id);

-- Students can cancel/update their own registration
create policy "Students can update their own registration"
  on public.session_registrations for update
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- Staff can update/manage registrations
create policy "Staff can update registrations"
  on public.session_registrations for update
  using (public.is_admin_or_editor())
  with check (public.is_admin_or_editor());

-- Staff can delete registrations
create policy "Staff can delete registrations"
  on public.session_registrations for delete
  using (public.has_role('admin'));

-- Storage policy for session-banners
create policy "Public access to session banners"
  on storage.objects for select
  using (bucket_id = 'session-banners');

create policy "Staff can upload session banners"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'session-banners' and public.is_admin_or_editor());

create policy "Staff can update session banners"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'session-banners' and public.is_admin_or_editor());

create policy "Admins can delete session banners"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'session-banners' and public.has_role('admin'));
