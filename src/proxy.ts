import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js Proxy (formerly Middleware). Scoped to the admin area so public
 * pages stay fully static and never pay for an auth round-trip.
 */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/join/:path*"],
};
