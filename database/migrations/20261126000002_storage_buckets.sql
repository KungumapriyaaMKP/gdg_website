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
