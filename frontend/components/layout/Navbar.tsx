"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  User,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/shared/Container";
import { SafeImage } from "@/components/shared/SafeImage";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useScrolled } from "@/hooks/use-scrolled";
import { joinNavItem, mainNav } from "@/lib/config/site";
import { breakpoints, duration, easing } from "@/lib/design/tokens";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils/cn";
import type { AppRole } from "@/types/database";

export interface NavbarAuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: AppRole;
}

interface NavbarProps {
  initialAuth: NavbarAuthUser | null;
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string, email: string): string {
  const cleaned = name.trim();
  if (cleaned) {
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export function Navbar({ initialAuth }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [clientAuthOverride, setClientAuthOverride] = useState<NavbarAuthUser | null | undefined>(
    undefined,
  );
  const authUser = clientAuthOverride !== undefined ? clientAuthOverride : initialAuth;
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Listen to Supabase Auth state changes (SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED)
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let subscription: { unsubscribe: () => void } | undefined;

    try {
      const supabase = createClient();

      const syncProfile = async (userId: string, fallbackEmail: string) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url, role, is_active")
          .eq("id", userId)
          .maybeSingle();

        if (profile && profile.is_active) {
          setClientAuthOverride({
            id: userId,
            email: fallbackEmail,
            fullName: profile.full_name || fallbackEmail.split("@")[0] || "Member",
            avatarUrl: profile.avatar_url ?? null,
            role: profile.role,
          });
        }
      };

      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || !session?.user) {
          setClientAuthOverride(null);
          setMenuOpen(false);
          return;
        }

        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
          void syncProfile(session.user.id, session.user.email ?? "");
        }
      });
      subscription = data.subscription;
    } catch {
      return;
    }

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // While the mobile menu is open: lock scroll, close on Escape or when resizing to desktop.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia(`(min-width: ${breakpoints.lg}px)`);
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  const close = () => setOpen(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
      setClientAuthOverride(null);
      setMenuOpen(false);
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const isStaff =
    authUser?.role === "super_admin" ||
    authUser?.role === "admin" ||
    authUser?.role === "editor";

  const initials = authUser ? getInitials(authUser.fullName, authUser.email) : "";
  const desktopNavItems = mainNav.filter((item) => item.href !== "/");

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <nav
          aria-label="Main"
          className={cn(
            "pointer-events-auto flex h-14 items-center justify-between gap-2 rounded-full border border-border/90 bg-surface/95 px-2.5 backdrop-blur-md transition-shadow duration-(--duration-slow) ease-standard sm:h-[4.5rem] sm:gap-3 sm:px-4",
            scrolled || open ? "shadow-elevated" : "shadow-soft",
          )}
        >
          <Logo variant="pill" className="min-w-0 shrink" />

          <ul className="hidden items-center gap-1 lg:flex">
            {desktopNavItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-(--duration-base) ease-standard",
                      active ? "text-foreground" : "text-foreground-muted hover:text-foreground",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-full bg-surface-elevated"
                        transition={{ duration: duration.slow, ease: easing.emphasized }}
                      />
                    ) : null}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <ThemeToggle className="size-9 rounded-2xl border-border/80 bg-surface-elevated/60 sm:size-10" />

            {/* Authenticated Profile Menu OR Guest Sign In + Join Chapter */}
            {authUser ? (
              <div ref={dropdownRef} className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-border bg-surface-elevated/90 py-1 pl-1.5 pr-3 text-xs font-medium text-foreground shadow-soft transition-all hover:border-google-blue/40 hover:bg-surface-hover"
                >
                  <span className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-google-blue/15 font-mono text-[0.7rem] font-bold text-google-blue">
                    {authUser.avatarUrl ? (
                      <SafeImage
                        src={authUser.avatarUrl}
                        alt={authUser.fullName}
                        fill
                        sizes="28px"
                        className="object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="max-w-[120px] truncate font-medium">
                    {authUser.fullName.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-3.5 text-foreground-muted transition-transform duration-200",
                      menuOpen && "rotate-180",
                    )}
                  />
                </button>

                {menuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-border bg-surface p-2 shadow-elevated backdrop-blur-md"
                  >
                    {/* User Identity Header */}
                    <div className="border-b border-border px-3 py-2.5">
                      <p className="truncate font-display text-sm font-semibold text-foreground">
                        {authUser.fullName}
                      </p>
                      <p className="truncate font-mono text-[0.68rem] text-foreground-muted">
                        {authUser.email}
                      </p>
                    </div>

                    <div className="flex flex-col gap-0.5 py-1.5 text-xs">
                      {isStaff ? (
                        <Link
                          href="/admin/dashboard"
                          onClick={() => setMenuOpen(false)}
                          role="menuitem"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-semibold text-google-blue transition-colors hover:bg-google-blue/10"
                        >
                          <Shield className="size-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      ) : null}

                      <Link
                        href="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-foreground-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
                      >
                        <LayoutDashboard className="size-4 text-google-blue" />
                        <span>My Dashboard</span>
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-foreground-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
                      >
                        <User className="size-4 text-google-green" />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        href="/dashboard/my-events"
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-foreground-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
                      >
                        <Calendar className="size-4 text-google-yellow" />
                        <span>My Events</span>
                      </Link>

                      <Link
                        href="/dashboard/my-sessions"
                        onClick={() => setMenuOpen(false)}
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-foreground-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
                      >
                        <Video className="size-4 text-google-red" />
                        <span>My Sessions</span>
                      </Link>
                    </div>

                    <div className="border-t border-border pt-1.5">
                      <button
                        type="button"
                        disabled={signingOut}
                        onClick={handleLogout}
                        role="menuitem"
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-google-red transition-colors hover:bg-google-red/10 disabled:opacity-50"
                      >
                        <LogOut className="size-4" />
                        <span>{signingOut ? "Signing out..." : "Logout"}</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  href="/login"
                  className="rounded-full px-3 py-2 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground"
                >
                  Sign In
                </Link>
                <a
                  href={joinNavItem.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-google-blue px-6 text-sm font-semibold text-white shadow-glow-blue transition-colors hover:bg-google-blue-dark"
                >
                  Join Chapter
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-hover lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open ? (
            <motion.div
              id="mobile-menu"
              key="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: duration.base, ease: easing.emphasized }}
              className="pointer-events-auto mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-surface shadow-elevated lg:hidden"
            >
              <Container className="flex flex-col gap-6 py-6">
                <ul className="flex flex-col">
                  {mainNav.map((item, index) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.04 * index, duration: duration.slow, ease: easing.emphasized }}
                      >
                        <Link
                          href={item.href}
                          onClick={close}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between border-b border-border py-3.5 font-display text-xl font-medium",
                            active ? "text-foreground" : "text-foreground-muted",
                          )}
                        >
                          {item.label}
                          {active ? <span aria-hidden className="size-2 rounded-full bg-google-blue" /> : null}
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>

                {authUser ? (
                  <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-elevated p-4">
                    <div className="flex items-center gap-3 border-b border-border pb-3">
                      <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-google-blue/15 font-mono text-xs font-bold text-google-blue">
                        {authUser.avatarUrl ? (
                          <SafeImage
                            src={authUser.avatarUrl}
                            alt={authUser.fullName}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-foreground">
                          {authUser.fullName}
                        </p>
                        <p className="truncate font-mono text-[0.7rem] text-foreground-muted">
                          {authUser.email}
                        </p>
                      </div>
                    </div>

                    {isStaff ? (
                      <Link
                        href="/admin/dashboard"
                        onClick={close}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-google-blue hover:bg-google-blue/10"
                      >
                        <Shield className="size-4" />
                        <span>Admin Dashboard</span>
                      </Link>
                    ) : null}
                    <Link
                      href="/dashboard"
                      onClick={close}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-surface"
                    >
                      <LayoutDashboard className="size-4 text-google-blue" />
                      <span>My Dashboard</span>
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={close}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-surface"
                    >
                      <User className="size-4 text-google-green" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      href="/dashboard/my-events"
                      onClick={close}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-surface"
                    >
                      <Calendar className="size-4 text-google-yellow" />
                      <span>My Events</span>
                    </Link>
                    <Link
                      href="/dashboard/my-sessions"
                      onClick={close}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-foreground hover:bg-surface"
                    >
                      <Video className="size-4 text-google-red" />
                      <span>My Sessions</span>
                    </Link>

                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleLogout}
                      className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-google-red/30 bg-google-red/10 py-2.5 font-mono text-xs font-semibold text-google-red"
                    >
                      <LogOut className="size-4" />
                      <span>{signingOut ? "Signing out..." : "Logout"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <a
                      href={joinNavItem.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={close}
                      className="flex items-center justify-center gap-2 rounded-full bg-google-blue py-3 text-sm font-semibold text-white shadow-glow-blue transition-colors hover:bg-google-blue-dark"
                    >
                      <span>Join Chapter</span>
                      <ArrowRight className="size-4" />
                    </a>
                    <Link
                      href="/login"
                      onClick={close}
                      className="flex items-center justify-center gap-2 rounded-full border border-border bg-surface-elevated py-2.5 font-mono text-xs font-semibold text-foreground transition-colors hover:border-google-blue hover:text-google-blue"
                    >
                      <LogIn className="size-4 text-google-blue" />
                      <span>Sign In</span>
                    </Link>
                  </div>
                )}
              </Container>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
