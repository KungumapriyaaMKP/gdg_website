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
