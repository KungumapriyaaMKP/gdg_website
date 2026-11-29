# GDG on Campus SECE — Supabase Backend Architecture & Setup Guide

This document outlines the complete Supabase backend architecture, migration execution, security policies, storage setup, and the secure initial Super Admin provisioning workflow for **GDG on Campus – Sri Eshwar College of Engineering**.

---

## 1. Database Schema Overview

All website content is centrally managed in Supabase PostgreSQL across 9 dedicated tables:

| Table | Description | Status & Workflow | Access Control |
|---|---|---|---|
| `profiles` | User profiles with RBAC (`super_admin`, `admin`, `editor`) | `is_active` toggle | Self-read, Admin view, Super Admin manage |
| `domains` | Technical tracks (AI/ML, Cloud, Web, Android, Cyber, etc.) | `draft`, `published`, `archived` | Public read (published), Staff edit |
| `events` | Workshops, hackathons, sessions, speaker rosters, venue details | `draft`, `published`, `archived` | Public read (published), Staff edit |
| `team_members` | Core team, leads, domain leads, and faculty advisors | `draft`, `published`, `archived` | Public read (published), Staff edit |
| `achievements` | Chapter & student hackathon wins, awards, recognitions | `draft`, `published`, `archived` | Public read (published), Staff edit |
| `gallery` | Event photography and milestone photo archives | `draft`, `published`, `archived` | Public read (published), Staff edit |
| `announcements` | Urgent banners, recruitment notices, event alerts | `starts_at` & `expires_at` | Public read (active published), Staff edit |
| `join_requests` | Student membership applications with skills and domain choices | `pending`, `reviewed`, `accepted`, `rejected` | Public submit only, Admin review |
| `site_settings` | Dynamic key-value pairs (contact email, social links, hero copy) | `is_public` toggle | Public read, Admin write |

---

## 2. Storage Buckets & Policies

Five isolated buckets are configured under `storage.buckets`:

| Bucket Name | Max File Size | Allowed MIME Types | Public CDN Read | Upload/Edit Permission | Delete Permission |
|---|---|---|---|---|---|
| `event-banners` | 5 MB | JPEG, PNG, WebP, AVIF | Yes | Staff (`editor`+) | Admin (`admin`+) |
| `team-profiles` | 3 MB | JPEG, PNG, WebP | Yes | Staff (`editor`+) | Admin (`admin`+) |
| `achievement-images` | 5 MB | JPEG, PNG, WebP, AVIF | Yes | Staff (`editor`+) | Admin (`admin`+) |
| `gallery-images` | 10 MB | JPEG, PNG, WebP, AVIF | Yes | Staff (`editor`+) | Admin (`admin`+) |
| `domain-assets` | 5 MB | JPEG, PNG, WebP, SVG | Yes | Staff (`editor`+) | Admin (`admin`+) |

All buckets enforce strict RLS policies prohibiting unauthenticated uploads or deletions.

---

## 3. SQL Migrations

The migrations reside in [`supabase/migrations/`](supabase/migrations/):
1. [`supabase/migrations/20261126000001_initial_backend_schema.sql`](supabase/migrations/20261126000001_initial_backend_schema.sql):
   - Full enum types (`app_role`, `content_status`, `event_reg_status`, `join_request_status`).
   - Tables with foreign key relations, cascade rules, indices, and `handle_updated_at` triggers.
   - Security functions (`has_role`, `is_admin_or_editor`, `is_super_admin`).
   - Automatic user profile creation trigger (`handle_new_user()`).
   - Complete RLS policies for public anonymous visitors and authenticated staff.
2. [`supabase/migrations/20261126000002_storage_buckets.sql`](supabase/migrations/20261126000002_storage_buckets.sql):
   - Creation of the 5 storage buckets with size limits and MIME type whitelists.
   - Storage RLS read, insert, update, and delete policies.

### Applying Migrations via Supabase CLI
```powershell
# 1. Login to Supabase CLI
npx supabase login

# 2. Link your local project to your remote Supabase project
npx supabase link --project-ref <your-project-ref>

# 3. Push migrations
npx supabase db push
```

Alternatively, open the **SQL Editor** in your Supabase Dashboard and execute the SQL migration files in sequence.

---

## 4. Secure Initial Super Admin Setup (Zero Hardcoded Credentials)

A security-first bootstrap procedure is implemented in PostgreSQL:

1. **Sign up the chapter lead via Supabase Auth:**
   - Go to your Supabase project dashboard -> **Authentication** -> **Users** -> **Add user**.
   - Or perform sign up through the application sign-in/up flow.
2. **Automatic Bootstrap:**
   - The trigger `handle_new_user()` checks `select count(*) = 0 from public.profiles`.
   - **The very first user who creates an account in the project is automatically designated as `super_admin` with `is_active = true`.**
   - Every subsequent signup is automatically created with the `editor` role and requires promotion by an existing Super Admin.
3. **Manual Promotion (Optional Alternative):**
   If you ever need to promote an existing account directly via SQL:
   ```sql
   update public.profiles
   set role = 'super_admin'
   where email = 'lead-email@sece.ac.in';
   ```

---

## 5. Server-Side Security & Service Modules

The architecture strictly separates database queries from UI components:

| Module | File | Responsibilities |
|---|---|---|
| **Auth & Security** | [`src/lib/auth/session.ts`](src/lib/auth/session.ts) | `getCurrentUser()`, `getCurrentProfile()`, `getAuthContext()`, `assertRole()` |
| **Events** | [`src/lib/services/events.ts`](src/lib/services/events.ts) | Public published reads, Staff admin queries, Draft/Publish CRUD, Slug lookups |
| **Domains** | [`src/lib/services/domains.ts`](src/lib/services/domains.ts) | Track ordering, descriptions, icons, Domain CRUD |
| **Team** | [`src/lib/services/team.ts`](src/lib/services/team.ts) | Tiered team display (Leads, Domain Leads, Core Team), Team CRUD |
| **Achievements** | [`src/lib/services/achievements.ts`](src/lib/services/achievements.ts) | Hackathon awards, badge styling, Achievement CRUD |
| **Gallery** | [`src/lib/services/gallery.ts`](src/lib/services/gallery.ts) | Photo feeds linked to specific events/domains, Gallery CRUD |
| **Announcements** | [`src/lib/services/announcements.ts`](src/lib/services/announcements.ts) | Active window validation (`starts_at <= now() < expires_at`), Alerts CRUD |
| **Join Requests** | [`src/lib/services/join-requests.ts`](src/lib/services/join-requests.ts) | Anonymous submission, Admin review, Super Admin deletion |
| **Site Settings** | [`src/lib/services/site-settings.ts`](src/lib/services/site-settings.ts) | Global key-value configs, Dynamic hero/contact data |
| **Storage Asset API** | [`src/lib/services/storage.ts`](src/lib/services/storage.ts) | Client file validation, upload, CDN URL extraction, deletion |

---

## 6. Verification & Quality Checks

All code, migrations, types, and services have been strictly verified:
- **`tsc --noEmit`**: 0 errors.
- **`eslint .`**: 0 warnings, 0 errors.
- **`next build`**: 100% production build success across all static and dynamic routes.
