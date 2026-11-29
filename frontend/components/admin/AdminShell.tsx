"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  Shield,
  Trophy,
  UserCheck,
  Users,
  Video,
  X,
} from "lucide-react";
import { useState } from "react";
import { signOutAction } from "@/lib/actions/auth-actions";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Logo } from "@/components/layout/Logo";

export interface AdminNavProps {
  userEmail: string;
  userRole: string;
}

export const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Events", href: "/admin/events", icon: Calendar },
  { label: "Sessions", href: "/admin/sessions", icon: Video },
  { label: "Students", href: "/admin/students", icon: GraduationCap },
  { label: "Domains", href: "/admin/domains", icon: FolderKanban },
  { label: "Team", href: "/admin/team", icon: Users },
  { label: "Achievements", href: "/admin/achievements", icon: Trophy },
  { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { label: "Join Requests", href: "/admin/join-requests", icon: UserCheck },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
  { label: "Admin Profile", href: "/admin/profile", icon: Shield },
];

export function AdminShell({
  children,
  userEmail,
  userRole,
}: {
  children: React.ReactNode;
  userEmail: string;
  userRole: string;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Derive active title for breadcrumb
  const currentItem = ADMIN_NAV_ITEMS.find(
    (item) => item.href === pathname || (item.href !== "/admin/dashboard" && pathname.startsWith(item.href))
  ) ?? { label: "Admin" };

  return (
    <div className="flex min-h-screen bg-surface-elevated/40 text-foreground">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar (Desktop & Mobile Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-surface transition-all duration-300 md:static ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${collapsed ? "md:w-20" : "md:w-64"} w-64`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <Logo />
            {!collapsed && (
              <span className="font-mono text-xs font-bold tracking-wider text-google-blue uppercase">
                Console
              </span>
            )}
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-foreground-muted hover:bg-surface-elevated md:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin/dashboard"
                ? pathname === "/admin/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-google-blue text-white shadow-soft"
                    : "text-foreground-muted hover:bg-surface-hover hover:text-foreground"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <Icon className="size-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Footer */}
        <div className="border-t border-border p-3">
          <div
            className={`flex items-center gap-3 rounded-xl bg-surface-elevated p-2.5 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-google-blue/10 font-bold text-google-blue font-mono text-xs">
              {userEmail.slice(0, 2).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0 flex-1">
                <span className="truncate text-xs font-semibold text-foreground">
                  {userEmail}
                </span>
                <span className="font-mono text-[0.65rem] uppercase text-google-green">
                  {userRole}
                </span>
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between">
            <button
              onClick={() => signOutAction()}
              title="Sign Out"
              className={`flex items-center gap-2 rounded-lg p-2 text-xs font-mono text-foreground-muted hover:bg-surface-elevated hover:text-google-red transition-colors ${
                collapsed ? "w-full justify-center" : ""
              }`}
            >
              <LogOut className="size-4" />
              {!collapsed && <span>Sign Out</span>}
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden rounded-lg p-2 text-foreground-muted hover:bg-surface-elevated md:flex"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronLeft className="size-4" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header Navigation */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-foreground-muted hover:bg-surface-elevated md:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="size-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs font-mono text-foreground-muted">
              <Link href="/admin/dashboard" className="hover:text-foreground">
                Admin
              </Link>
              <span>/</span>
              <span className="text-foreground font-semibold">
                {currentItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex rounded-full border border-border px-3 py-1 font-mono text-xs text-foreground-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
            >
              View Live Website &rarr;
            </Link>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
