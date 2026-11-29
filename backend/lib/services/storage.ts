import { assertRole } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type StorageBucket =
  | "event-banners"
  | "team-profiles"
  | "achievement-images"
  | "gallery-images"
  | "domain-assets";

export interface UploadOptions {
  bucket: StorageBucket;
  path: string;
  file: File | Blob;
  maxSizeBytes?: number;
  allowedMimeTypes?: string[];
}

const BUCKET_LIMITS: Record<StorageBucket, { maxBytes: number; allowedTypes: string[] }> = {
  "event-banners": {
    maxBytes: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  "team-profiles": {
    maxBytes: 3 * 1024 * 1024, // 3MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  },
  "achievement-images": {
    maxBytes: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  "gallery-images": {
    maxBytes: 10 * 1024 * 1024, // 10MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  "domain-assets": {
    maxBytes: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
  },
};

/**
 * Validates file parameters and uploads securely to Supabase Storage.
 * Generates a public CDN URL for authorized assets.
 */
export async function uploadAsset({
  bucket,
  path,
  file,
}: UploadOptions): Promise<{ url: string; key: string }> {
  // Guard access on server: Must be staff (super_admin, admin, editor)
  await assertRole("editor");

  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  const limits = BUCKET_LIMITS[bucket];

  // Validate size
  if (file.size > limits.maxBytes) {
    throw new Error(
      `File size exceeds maximum allowed limit of ${Math.round(limits.maxBytes / 1024 / 1024)}MB.`
    );
  }

  // Validate MIME type
  if (file.type && !limits.allowedTypes.includes(file.type)) {
    throw new Error(
      `Unsupported file type (${file.type}). Allowed types: ${limits.allowedTypes.join(", ")}`
    );
  }

  const supabase = await createClient();

  // Clean filename/path
  const cleanPath = `${Date.now()}-${path.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(cleanPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error || !data) {
    throw new Error(`Upload failed: ${error?.message}`);
  }

  // Retrieve public URL
  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return {
    url: urlData.publicUrl,
    key: data.path,
  };
}

/**
 * Deletes an asset from storage. Restricted to Admins.
 */
export async function deleteAsset(bucket: StorageBucket, path: string): Promise<boolean> {
  await assertRole("admin");

  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    throw new Error(`Asset deletion failed: ${error.message}`);
  }

  return true;
}
