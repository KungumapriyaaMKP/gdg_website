import { createBrowserClient } from "@supabase/ssr";

import { requireSupabasePublicConfig } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for Client Components.
 * `createBrowserClient` reuses a singleton in the browser, so calling this
 * repeatedly is cheap. Throws `SupabaseNotConfiguredError` if env is missing —
 * guard with `isSupabaseConfigured()` where a graceful fallback is needed.
 */
export function createClient() {
  const { url, publishableKey } = requireSupabasePublicConfig();
  return createBrowserClient<Database>(url, publishableKey);
}
