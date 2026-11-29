import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { requireSupabasePublicConfig } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

/**
 * Cookieless Supabase client for public read-only queries (`status = 'published'`).
 * Does NOT call `cookies()`, allowing Next.js pages and `unstable_cache` to
 * statically cache and revalidate public routes with near-zero latency.
 */
export function createPublicClient() {
  const { url, publishableKey } = requireSupabasePublicConfig();

  return createSupabaseJsClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Supabase client for Server Components, Server Actions and Route Handlers
 * that require user authentication cookies.
 * Create a new client per request — never share one across requests.
 */
export async function createClient() {
  const { url, publishableKey } = requireSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: src/proxy.ts refreshes the session cookies.
        }
      },
    },
  });
}
