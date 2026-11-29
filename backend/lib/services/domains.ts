import { unstable_cache } from "next/cache";
import { assertRole, getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type DomainRow = Database["public"]["Tables"]["domains"]["Row"];
export type DomainInsert = Database["public"]["Tables"]["domains"]["Insert"];
export type DomainUpdate = Database["public"]["Tables"]["domains"]["Update"];
export type DomainCategory = "technical" | "non_technical";

/**
 * Canonical 8 GDG on Campus SECE domains (5 Technical + 3 Non-Technical).
 * Contains ONLY domain names, descriptions, icons, color accents, and topic tags.
 * Never contains personal names, leads, or coordinators.
 */
export const OFFICIAL_GDG_DOMAINS: Array<
  Omit<DomainRow, "id" | "created_by" | "created_at" | "updated_at"> & {
    category: DomainCategory;
    tags: string[];
  }
> = [
  {
    slug: "ai-machine-learning",
    name: "AI & Machine Learning",
    category: "technical",
    short_description:
      "Artificial Intelligence, Machine Learning, Deep Learning, NLP and Generative AI.",
    full_description:
      "Explore modern intelligent systems, neural networks, natural language processing, computer vision, and generative AI workflows.",
    icon_name: "brain",
    color_accent: "blue",
    cover_image: null,
    tags: [
      "Artificial Intelligence",
      "Machine Learning",
      "Deep Learning",
      "NLP",
      "Generative AI",
    ],
    display_order: 1,
    status: "published",
  },
  {
    slug: "web-app-development",
    name: "Web & App Development",
    category: "technical",
    short_description:
      "Frontend development, backend development, full-stack applications, mobile app development and modern web technologies.",
    full_description:
      "Architect and build scalable full-stack web applications and cross-platform mobile experiences using modern frameworks.",
    icon_name: "code",
    color_accent: "green",
    cover_image: null,
    tags: [
      "Frontend Development",
      "Backend Development",
      "Full-Stack Apps",
      "Mobile App Dev",
      "Modern Web Tech",
    ],
    display_order: 2,
    status: "published",
  },
  {
    slug: "cloud-devops",
    name: "Cloud & DevOps",
    category: "technical",
    short_description:
      "Cloud computing, cloud platforms, CI/CD, containerization, deployment and DevOps practices.",
    full_description:
      "Master cloud-native infrastructure, automated CI/CD pipelines, container orchestration, and scalable production deployments.",
    icon_name: "cloud",
    color_accent: "yellow",
    cover_image: null,
    tags: [
      "Cloud Computing",
      "Cloud Platforms",
      "CI/CD",
      "Containerization",
      "Deployment & DevOps",
    ],
    display_order: 3,
    status: "published",
  },
  {
    slug: "competitive-programming",
    name: "Competitive Programming",
    category: "technical",
    short_description:
      "Data Structures, Algorithms, problem-solving, coding contests and interview preparation.",
    full_description:
      "Sharpen algorithmic thinking, data structure mastery, time-space optimization, and technical interview readiness.",
    icon_name: "terminal",
    color_accent: "red",
    cover_image: null,
    tags: [
      "Data Structures",
      "Algorithms",
      "Problem-Solving",
      "Coding Contests",
      "Interview Prep",
    ],
    display_order: 4,
    status: "published",
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    category: "technical",
    short_description:
      "Network security, ethical hacking, application security, cryptography and security fundamentals.",
    full_description:
      "Understand defensive and offensive security engineering, vulnerability assessment, cryptographic protocols, and secure software design.",
    icon_name: "shield",
    color_accent: "blue",
    cover_image: null,
    tags: [
      "Network Security",
      "Ethical Hacking",
      "Application Security",
      "Cryptography",
      "Security Fundamentals",
    ],
    display_order: 5,
    status: "published",
  },
  {
    slug: "photography-design",
    name: "Photography & Design",
    category: "non_technical",
    short_description:
      "Photography, graphic design, creative visuals, UI/UX and visual storytelling.",
    full_description:
      "Craft compelling visual identities, intuitive UI/UX design systems, event photography, and creative visual storytelling.",
    icon_name: "camera",
    color_accent: "red",
    cover_image: null,
    tags: [
      "Photography",
      "Graphic Design",
      "Creative Visuals",
      "UI/UX",
      "Visual Storytelling",
    ],
    display_order: 6,
    status: "published",
  },
  {
    slug: "outreach-marketing",
    name: "Outreach & Marketing",
    category: "non_technical",
    short_description:
      "Community outreach, social media marketing, branding, promotions and partnerships.",
    full_description:
      "Amplify chapter initiatives, build strategic ecosystem partnerships, manage digital campaigns, and grow community engagement.",
    icon_name: "megaphone",
    color_accent: "yellow",
    cover_image: null,
    tags: [
      "Community Outreach",
      "Social Media Marketing",
      "Branding",
      "Promotions",
      "Partnerships",
    ],
    display_order: 7,
    status: "published",
  },
  {
    slug: "event-management-content",
    name: "Event Management & Content",
    category: "non_technical",
    short_description:
      "Event planning, coordination, content writing, documentation and community engagement.",
    full_description:
      "Orchestrate seamless hackathons, study jams, technical documentation, editorial content, and vibrant campus developer events.",
    icon_name: "calendar",
    color_accent: "green",
    cover_image: null,
    tags: [
      "Event Planning",
      "Coordination",
      "Content Writing",
      "Documentation",
      "Community Engagement",
    ],
    display_order: 8,
    status: "published",
  },
];

const NON_TECH_KEYWORDS = [
  "non_technical",
  "non-technical",
  "photography",
  "design",
  "outreach",
  "marketing",
  "event",
  "content",
  "media",
  "branding",
];

/**
 * Resolves whether a domain record belongs to Technical or Non-Technical tracks.
 * Uses the database `category` column when present, or infers from slug/name/metadata.
 */
export function resolveDomainCategory(domain: DomainRow): DomainCategory {
  if (domain.category === "non_technical" || domain.category === "technical") {
    return domain.category;
  }

  const officialMatch = OFFICIAL_GDG_DOMAINS.find((d) => d.slug === domain.slug);
  if (officialMatch) return officialMatch.category;

  const haystack = `${domain.slug} ${domain.name} ${domain.icon_name ?? ""}`.toLowerCase();
  if (NON_TECH_KEYWORDS.some((kw) => haystack.includes(kw))) {
    return "non_technical";
  }

  return "technical";
}

/**
 * Resolves topic tags for a domain card from the database `tags` column,
 * matching official metadata, or by parsing comma-separated topics from `short_description`.
 */
export function resolveDomainTags(domain: DomainRow): string[] {
  if (Array.isArray(domain.tags) && domain.tags.length > 0) {
    return domain.tags;
  }

  const officialMatch = OFFICIAL_GDG_DOMAINS.find((d) => d.slug === domain.slug);
  if (officialMatch) return officialMatch.tags;

  return domain.short_description
    .replace(/\.$/, "")
    .split(/,|\band\b/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && t.length <= 36)
    .slice(0, 5);
}

export const getPublicDomains = unstable_cache(
  async (): Promise<DomainRow[]> => {
    if (!isSupabaseConfigured()) {
      return OFFICIAL_GDG_DOMAINS.map((d, idx) => ({
        ...d,
        id: `official-domain-${idx + 1}`,
        created_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));
    }

    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("domains")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Error fetching public domains:", error);
    }

    if (data && data.length > 0) {
      return data;
    }

    // If the database table has no published rows yet, display the 8 official chapter domains
    return OFFICIAL_GDG_DOMAINS.map((d, idx) => ({
      ...d,
      id: `official-domain-${idx + 1}`,
      created_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
  },
  ["public-domains"],
  { revalidate: 60, tags: ["domains"] }
);

export async function getPublicDomainBySlug(slug: string) {
  if (!isSupabaseConfigured()) return null;
  return unstable_cache(
    async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("domains")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .single();

      if (error || !data) return null;
      return data;
    },
    [`public-domain-${slug}`],
    { revalidate: 60, tags: ["domains"] }
  )();
}

export async function getAdminDomains() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("domains")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createDomain(input: Omit<DomainInsert, "created_by">) {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("domains")
    .insert({
      ...input,
      created_by: user?.id,
    })
    .select()
    .single();

  // Fallback if `category` or `tags` columns have not been added via migration yet
  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const { category: _cat, tags: _tags, ...baseInput } = input;
    void _cat;
    void _tags;
    const retry = await supabase
      .from("domains")
      .insert({
        ...baseInput,
        created_by: user?.id,
      })
      .select()
      .single();
    if (retry.error) throw retry.error;
    return retry.data;
  }

  if (error) throw error;
  return data;
}

export async function updateDomain(id: string, updates: DomainUpdate) {
  await assertRole("editor");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("domains")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const { category: _cat, tags: _tags, ...baseUpdates } = updates;
    void _cat;
    void _tags;
    const retry = await supabase
      .from("domains")
      .update(baseUpdates)
      .eq("id", id)
      .select()
      .single();
    if (retry.error) throw retry.error;
    return retry.data;
  }

  if (error) throw error;
  return data;
}

export async function deleteDomain(id: string) {
  await assertRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("domains").delete().eq("id", id);
  if (error) throw error;
  return true;
}

/**
 * Upserts the 8 official GDG on Campus SECE domains (5 Technical + 3 Non-Technical)
 * into `public.domains` using `onConflict: "slug"` so no duplicates are ever created.
 */
export async function syncOfficialDomains() {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const rowsWithCategory = OFFICIAL_GDG_DOMAINS.map((d) => ({
    ...d,
    created_by: user?.id ?? null,
  }));

  const { error } = await supabase
    .from("domains")
    .upsert(rowsWithCategory, { onConflict: "slug" });

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const baseRows = OFFICIAL_GDG_DOMAINS.map(({ category: _c, tags: _t, ...rest }) => {
      void _c;
      void _t;
      return {
        ...rest,
        created_by: user?.id ?? null,
      };
    });
    const retry = await supabase
      .from("domains")
      .upsert(baseRows, { onConflict: "slug" });
    if (retry.error) throw retry.error;
    return { count: baseRows.length };
  }

  if (error) throw error;
  return { count: rowsWithCategory.length };
}
