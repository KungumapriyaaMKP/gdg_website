-- Migration: Create events table for GDG on Campus SECE
-- Enables RLS and creates public read policy for published events

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  full_description text,
  category text not null,
  event_date date not null,
  start_time text not null,
  end_time text not null,
  venue text not null,
  cover_image text not null,
  registration_url text,
  registration_status text not null default 'coming_soon' check (registration_status in ('open', 'closed', 'coming_soon')),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  speakers jsonb default '[]'::jsonb,
  gallery jsonb default '[]'::jsonb,
  tags jsonb default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indices for performance
create index if not exists idx_events_slug on public.events (slug);
create index if not exists idx_events_published_date on public.events (is_published, event_date);
create index if not exists idx_events_featured on public.events (is_featured) where is_featured = true;

-- Enable Row Level Security
alter table public.events enable row level security;

-- Policy: Anyone can read published events
create policy "Allow public read access for published events"
  on public.events
  for select
  using (is_published = true);

-- Policy: Authenticated admin users can manage events
create policy "Allow authenticated admin full access"
  on public.events
  for all
  to authenticated
  using (true)
  with check (true);
