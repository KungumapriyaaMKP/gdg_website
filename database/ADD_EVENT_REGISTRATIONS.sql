-- =============================================================================
-- GDG on Campus SECE – Event Registrations Table & RLS Policies
-- Links internal event registrations to auth.uid() / profiles(id)
-- =============================================================================

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered', 'cancelled', 'attended')),
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_event_student unique (event_id, student_id)
);

create index if not exists idx_event_regs_student on public.event_registrations(student_id);
create index if not exists idx_event_regs_event on public.event_registrations(event_id);

drop trigger if exists tr_event_registrations_updated_at on public.event_registrations;
create trigger tr_event_registrations_updated_at
  before update on public.event_registrations
  for each row execute function public.handle_updated_at();

alter table public.event_registrations enable row level security;

drop policy if exists "Students can view their own event registrations" on public.event_registrations;
create policy "Students can view their own event registrations"
  on public.event_registrations for select
  using (auth.uid() = student_id);

drop policy if exists "Staff can view all event registrations" on public.event_registrations;
create policy "Staff can view all event registrations"
  on public.event_registrations for select
  using (public.is_admin_or_editor());

drop policy if exists "Students can register for events" on public.event_registrations;
create policy "Students can register for events"
  on public.event_registrations for insert to authenticated
  with check (auth.uid() = student_id and status = 'registered');

drop policy if exists "Students can update their own event registration" on public.event_registrations;
create policy "Students can update their own event registration"
  on public.event_registrations for update to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id and status in ('registered', 'cancelled'));

grant select, insert, update on public.event_registrations to authenticated;
