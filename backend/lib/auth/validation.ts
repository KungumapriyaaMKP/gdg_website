export const SECE_EMAIL_DOMAIN = "@sece.ac.in";
export const ADMIN_PRIMARY_EMAIL = "gdg@gmail.com";

/**
 * Normalizes an email address by trimming surrounding whitespace and converting to lowercase.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Validates that an email is a well-formed official Sri Eshwar College of Engineering
 * student address ending with `@sece.ac.in`.
 * Rejects Gmail, Yahoo, Outlook, and all other external or subdomain-spoofed addresses.
 */
export function isValidSeceStudentEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized || normalized.length > 254) return false;
  return /^[a-z0-9._%+-]+@sece\.ac\.in$/.test(normalized);
}

/**
 * Checks whether an email is permitted to sign in via the unified login portal
 * (either an `@sece.ac.in` college account or the authorized `gdg@gmail.com` admin account).
 */
export function isAllowedLoginEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return isValidSeceStudentEmail(normalized) || normalized === ADMIN_PRIMARY_EMAIL;
}

/**
 * Sanitizes a `next` redirect target so only safe internal relative paths are allowed.
 * Prevents open-redirect attacks.
 */
export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!nextPath || typeof nextPath !== "string") return fallback;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  if (/^https?:/i.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}
