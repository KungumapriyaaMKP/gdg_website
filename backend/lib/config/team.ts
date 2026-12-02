import { OFFICIAL_GDG_DOMAINS, type DomainCategory } from "@/lib/utils/domain-helpers";

export interface FacultyMentor {
  name: string;
  role: string;
  eyebrow: string;
  image: string;
  bio: string;
}

export interface OrganizerProfile {
  id: string;
  name: string;
  role: string;
  year?: string;
  chapter: string;
  image: string;
  bio: string;
  barClass: string;
  accentText: string;
}

export interface DomainTeamMember {
  id: string;
  name: string;
  role: string;
  year?: string;
  domainSlug: string;
  domainName: string;
  category: DomainCategory;
  colorAccent: string;
  avatarUrl: string | null;
  bio: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  xUrl: string | null;
  isLead: boolean;
}

export const FACULTY_MENTOR: FacultyMentor = {
  name: "Karthick Raja",
  role: "Faculty Mentor of GDG",
  eyebrow: "Faculty Mentor · GDG on Campus SECE",
  image: "/images/team/karthick-raja.jpg",
  bio: "Guiding student organizers, domain leads, and campus builders at Sri Eshwar College of Engineering, fostering an engineering culture rooted in mentorship, technical rigor, and meaningful community impact.",
};

export const GDG_LEADS: readonly OrganizerProfile[] = [
  {
    id: "thamilarasan-gp",
    name: "Thamilarasan G P",
    role: "GDGoC Organizer",
    year: "4th Year",
    chapter: "GDG on Campus · SECE",
    image: "/images/team/thamilarasan-gp.jpg",
    bio: "Lead organizer for GDG on Campus – Sri Eshwar College of Engineering, driving technical workshops, study jams, cross-domain mentorship, and community engineering initiatives across campus.",
    barClass: "bg-google-blue",
    accentText: "text-google-blue",
  },
  {
    id: "kungumapriyaa-m",
    name: "Kungumapriyaa M",
    role: "GDGoC Organizer",
    year: "3rd Year",
    chapter: "GDG on Campus · SECE",
    image: "/images/team/kungumapriyaa-m.jpg",
    bio: "Organizer at GDG on Campus – SECE focused on student developer programs, hackathons, collaborative learning cohorts, and empowering builders to ship real-world products.",
    barClass: "bg-google-red",
    accentText: "text-google-red",
  },
  {
    id: "sangamitra-p",
    name: "Sangamitra P",
    role: "GDGoC Organizer",
    year: "3rd Year",
    chapter: "GDG on Campus · SECE",
    image: "/images/team/sangamitra-p.jpg",
    bio: "Organizer at GDG on Campus – SECE coordinating community outreach, domain operations, technical speaker sessions, and inclusive developer participation across departments.",
    barClass: "bg-google-green",
    accentText: "text-google-green",
  },
] as const;

type DomainMemberSeed = {
  domainSlug: string;
  name: string;
  role: string;
  year: string;
  isLead: boolean;
};

const DOMAIN_MEMBER_SEEDS: DomainMemberSeed[] = [
  // Technical Domains
  // 1. AI & Machine Learning (3)
  { domainSlug: "ai-machine-learning", name: "Suryaprakash S", role: "Domain Lead", year: "3rd Year", isLead: true },
  { domainSlug: "ai-machine-learning", name: "Harinivas B", role: "Domain Co-Lead", year: "2nd Year", isLead: false },
  { domainSlug: "ai-machine-learning", name: "Shwetha S", role: "Domain Co-Lead", year: "2nd Year", isLead: false },

  // 2. Web & App Development (3)
  { domainSlug: "web-app-development", name: "Srivathsa M", role: "Domain Lead (Web & App)", year: "3rd Year", isLead: true },
  { domainSlug: "web-app-development", name: "Akshaya J", role: "Co-Lead (Web Development)", year: "2nd Year", isLead: false },
  { domainSlug: "web-app-development", name: "Gayathri N", role: "Co-Lead (App Development)", year: "2nd Year", isLead: false },

  // 3. Cloud & DevOps (3)
  { domainSlug: "cloud-devops", name: "Kavinilavu R", role: "Domain Lead (Cloud & DevOps)", year: "3rd Year", isLead: true },
  { domainSlug: "cloud-devops", name: "Giri L", role: "Co-Lead (Cloud)", year: "2nd Year", isLead: false },
  { domainSlug: "cloud-devops", name: "Sanjana R", role: "Co-Lead (DevOps)", year: "2nd Year", isLead: false },

  // 4. Competitive Programming (2)
  { domainSlug: "competitive-programming", name: "Jayanth E", role: "Domain Lead", year: "3rd Year", isLead: true },
  { domainSlug: "competitive-programming", name: "Bharanidharan G", role: "Domain Co-Lead", year: "2nd Year", isLead: false },

  // 5. Cybersecurity (2)
  { domainSlug: "cybersecurity", name: "Gaurav D", role: "Domain Lead", year: "3rd Year", isLead: true },
  { domainSlug: "cybersecurity", name: "Vishal M", role: "Domain Co-Lead", year: "2nd Year", isLead: false },

  // Non-Technical Domains
  // 6. Photography & Design (3)
  { domainSlug: "photography-design", name: "Dharshan M R", role: "Organizer", year: "2nd Year", isLead: false },
  { domainSlug: "photography-design", name: "Uthraraj K M", role: "Organizer", year: "2nd Year", isLead: false },
  { domainSlug: "photography-design", name: "Bharath M", role: "Organizer", year: "2nd Year", isLead: false },

  // 7. Outreach & Marketing (2)
  { domainSlug: "outreach-marketing", name: "Kishore C", role: "Domain Lead", year: "3rd Year", isLead: true },
  { domainSlug: "outreach-marketing", name: "Vishnu Sagar V", role: "Domain Co-Lead", year: "2nd Year", isLead: false },

  // 8. Event Management & Content (4)
  { domainSlug: "event-management-content", name: "Sanjushree J", role: "Domain Lead", year: "3rd Year", isLead: true },
  { domainSlug: "event-management-content", name: "Monikkasri B G", role: "Domain Co-Lead", year: "2nd Year", isLead: false },
  { domainSlug: "event-management-content", name: "Jasuwanthy P", role: "Domain Co-Lead", year: "2nd Year", isLead: false },
  { domainSlug: "event-management-content", name: "Mathanghi RR", role: "Domain Co-Lead", year: "2nd Year", isLead: false },
];

/**
 * Official 22-member domain-wise Core Team roster across the 8 GDG domains
 * (used when Supabase `team_members` has no published records yet).
 */
export const DEFAULT_DOMAIN_CORE_MEMBERS: DomainTeamMember[] = DOMAIN_MEMBER_SEEDS.map(
  (seed, idx) => {
    const domain = OFFICIAL_GDG_DOMAINS.find((d) => d.slug === seed.domainSlug);
    return {
      id: `${seed.domainSlug}-${idx + 1}`,
      name: seed.name,
      role: seed.role,
      year: seed.year,
      domainSlug: seed.domainSlug,
      domainName: domain?.name ?? "Core Team",
      category: domain?.category ?? "technical",
      colorAccent: domain?.color_accent ?? "blue",
      avatarUrl: null,
      bio: null,
      linkedinUrl: null,
      githubUrl: null,
      xUrl: null,
      isLead: seed.isLead,
    };
  }
);
