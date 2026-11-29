# GDG on Campus – Sri Eshwar College of Engineering

Official website of **Google Developer Groups on Campus – Sri Eshwar College of Engineering (SECE)**.

> **Status:** Phase 1 – project foundation. Architecture, design system, shared layout, routing and Supabase wiring are in place. Page content is built in later phases.

---

## Tech stack

| Concern        | Choice                                                      |
| -------------- | ----------------------------------------------------------- |
| Framework      | Next.js 16 (App Router, Turbopack) · React 19               |
| Language       | TypeScript 5 (strict, `noUncheckedIndexedAccess`)           |
| Styling        | Tailwind CSS 4 (CSS-first `@theme` design tokens)           |
| Motion         | Framer Motion (UI/micro-interactions) · GSAP + `@gsap/react` (scroll/timeline) |
| Icons          | Lucide React                                                |
| Backend        | Supabase (`@supabase/supabase-js`, `@supabase/ssr`)         |
| Fonts          | Inter (body), Space Grotesk (display), JetBrains Mono (code) via `next/font` |
| Linting        | ESLint 9 flat config + `eslint-config-next`                 |

Requires **Node.js ≥ 20.9**.

## Getting started

```bash
npm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev                   # http://localhost:3000
```

The site runs without Supabase credentials — Supabase-backed areas show a "not configured" notice instead of failing.

## Scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the development server             |
| `npm run build`     | Production build                         |
| `npm run start`     | Serve the production build               |
| `npm run lint`      | ESLint                                   |
| `npm run lint:fix`  | ESLint with auto-fix                     |
| `npm run typecheck` | TypeScript (`tsc --noEmit`)              |
| `npm run check`     | Typecheck + lint                         |

## Folder structure

```
src/
  app/
    (site)/                 # Public site — shares Navbar + Footer via (site)/layout.tsx
      page.tsx              # /
      about/ events/ events/[slug]/ team/ domains/ achievements/ gallery/ join/
    admin/                  # Admin area — separate chrome, noindex
      page.tsx              # /admin → redirects to /admin/login
      login/ dashboard/
    layout.tsx              # Root: <html>, fonts, metadata
    globals.css             # Design system tokens + base styles
    not-found.tsx
  components/
    layout/                 # Navbar, Footer, Logo
    shared/                 # Button, Container, SectionHeading, RoutePlaceholder
    home/ events/ team/ domains/ admin/   # Feature components (per domain)
  hooks/                    # useScrolled, useMediaQuery
  lib/
    auth/                   # Session helpers (getCurrentUser)
    config/                 # siteConfig, navigation
    design/                 # JS mirrors of motion/color tokens
    supabase/               # env, browser client, server client, proxy session refresh
    utils/                  # cn(), GSAP registration
  types/                    # Shared types, Supabase Database types
  proxy.ts                  # Next.js Proxy (ex-middleware), scoped to /admin
public/
  images/  icons/
supabase/
  migrations/               # SQL migrations (Supabase CLI)
```

`(site)` is a [route group](https://nextjs.org/docs/app/building-your-application/routing/route-groups): it does not affect URLs, it only lets the public pages and the admin area use different layouts.

## Design system

All tokens live in [`src/app/globals.css`](src/app/globals.css) and are exposed as Tailwind utilities:

- **Brand colors:** `google-blue | red | yellow | green` (+ `-light`, `-dark`) → `bg-google-blue`, `text-google-green-light`…
- **Surfaces (themeable via CSS vars):** `background`, `surface`, `surface-elevated`, `surface-hover`, `border`, `border-strong`, `foreground`, `foreground-muted`, `foreground-subtle`.
- **Typography:** `font-sans`, `font-display`, `font-mono`; fluid `text-display-2xl … text-display-md`, `text-body-lg`, `text-eyebrow`.
- **Spacing / layout:** `py-section`, `py-section-sm`, `px-gutter`, `h-nav`, `max-w-narrow | content | wide`.
- **Radius:** `rounded-xs … rounded-2xl`. **Shadows:** `shadow-soft`, `shadow-elevated`, `shadow-glow-{color}`.
- **Motion:** `ease-standard | emphasized | exit`, `--duration-*`, `animate-fade-up | fade-in | pulse-dot`. JS values for Framer Motion/GSAP in [`src/lib/design/tokens.ts`](src/lib/design/tokens.ts).
- **Utilities:** `bg-grid`, `mask-radial-fade`, `text-gradient-google`, `surface-glass`.

`prefers-reduced-motion` is respected globally.

## Environment variables

| Variable                               | Scope   | Purpose                                          |
| -------------------------------------- | ------- | ------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                 | public  | Canonical site URL for metadata                  |
| `NEXT_PUBLIC_SUPABASE_URL`             | public  | Supabase project URL                             |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public  | Publishable key (or set `NEXT_PUBLIC_SUPABASE_ANON_KEY` with a legacy anon key) |
| `SUPABASE_SECRET_KEY`                  | server  | Reserved — not used yet. Never expose to the client. |

Never commit `.env.local`. Public keys are safe in the browser **only** when Row Level Security is enabled on every table.

## Supabase setup (future phases)

1. Create a project at [supabase.com](https://supabase.com) and copy the Project URL and publishable key into `.env.local`.
2. Install the CLI when needed: `npx supabase init` (keeps config in `supabase/`), then `npx supabase link --project-ref <ref>`.
3. Add schema changes as SQL files under `supabase/migrations/` (`npx supabase migration new <name>`), and apply with `npx supabase db push`.
4. Enable **Row Level Security** on all tables and write explicit policies (public read for published content, admin-only writes).
5. Regenerate types after each schema change:
   ```bash
   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
   ```
6. Configure Supabase Auth (admin sign-in) and add role checks in `src/lib/auth/`.

### How the Supabase utilities fit together

- `lib/supabase/env.ts` — reads and validates env; `isSupabaseConfigured()` enables graceful fallbacks.
- `lib/supabase/client.ts` — browser client for Client Components.
- `lib/supabase/server.ts` — per-request server client (Server Components, Server Actions, Route Handlers).
- `lib/supabase/proxy.ts` + `src/proxy.ts` — refreshes auth cookies on `/admin/*` requests only, keeping public pages static.
- `lib/auth/session.ts` — `getCurrentUser()` using verified `auth.getUser()`.
