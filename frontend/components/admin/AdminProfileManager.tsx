"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SafeImage } from "@/components/shared/SafeImage";
import {
  Check,
  KeyRound,
  Loader2,
  Shield,
  User,
} from "lucide-react";
import type { Database } from "@/types/database";
import {
  updateAdminProfileAction,
  updateAdminPasswordAction,
} from "@/lib/actions/admin-profile-actions";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

interface AdminProfileManagerProps {
  profile: ProfileRow;
}

export function AdminProfileManager({ profile }: AdminProfileManagerProps) {
  const router = useRouter();

  // Profile Form
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [department, setDepartment] = useState(profile.department ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password Form
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(false);
    setProfileError(null);

    try {
      await updateAdminProfileAction({
        full_name: fullName,
        avatar_url: avatarUrl,
        department,
      });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
      router.refresh();
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(false);
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      await updateAdminPasswordAction(newPassword);
      setPasswordSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : "Failed to reset password.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Admin Profile & Security
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Manage your chapter administrator identity, credentials, and notification settings.
        </p>
      </div>

      {/* Role Badge Card */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <div className="flex items-center gap-4">
          <div className="relative size-12 overflow-hidden rounded-full border border-border bg-surface-elevated">
            {profile.avatar_url ? (
              <SafeImage src={profile.avatar_url} alt={profile.full_name} fill className="object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center">
                <User className="size-6 text-foreground-muted" />
              </div>
            )}
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-foreground">
              {profile.full_name}
            </h3>
            <p className="font-mono text-xs text-foreground-muted">{profile.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Shield className="size-4 text-google-blue" />
          <span className="rounded-full bg-google-blue/10 border border-google-blue/30 px-3 py-1 font-mono text-xs uppercase font-semibold text-google-blue">
            {profile.role.replace("_", " ")}
          </span>
        </div>
      </div>

      {/* Profile Details Form */}
      <form
        onSubmit={handleProfileSubmit}
        className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <User className="size-4 text-google-blue" />
            <h3 className="font-display text-sm font-bold text-foreground">
              Administrator Information
            </h3>
          </div>
          {profileSuccess && (
            <span className="flex items-center gap-1 font-mono text-xs text-google-green">
              <Check className="size-3.5" />
              <span>Saved successfully</span>
            </span>
          )}
        </div>

        {profileError && (
          <div className="rounded-xl border border-google-red/30 bg-google-red/10 p-3 text-xs text-google-red">
            {profileError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Email Address</label>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full rounded-xl border border-border bg-surface-elevated/50 px-3 py-2 text-xs text-foreground-muted cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Display Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Avatar / Photo URL</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Department / Division</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Computer Science and Engineering"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-border">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-google-blue px-5 py-2 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 disabled:opacity-50"
          >
            {savingProfile && <Loader2 className="size-3.5 animate-spin" />}
            <span>Update Profile</span>
          </button>
        </div>
      </form>

      {/* Password Reset Form */}
      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-google-yellow" />
            <h3 className="font-display text-sm font-bold text-foreground">
              Change Password
            </h3>
          </div>
          {passwordSuccess && (
            <span className="flex items-center gap-1 font-mono text-xs text-google-green">
              <Check className="size-3.5" />
              <span>Password updated successfully</span>
            </span>
          )}
        </div>

        {passwordError && (
          <div className="rounded-xl border border-google-red/30 bg-google-red/10 p-3 text-xs text-google-red">
            {passwordError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">New Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Confirm New Password *</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-border">
          <button
            type="submit"
            disabled={savingPassword || !newPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-google-blue px-5 py-2 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 disabled:opacity-50"
          >
            {savingPassword && <Loader2 className="size-3.5 animate-spin" />}
            <span>Set New Password</span>
          </button>
        </div>
      </form>
    </div>
  );
}
