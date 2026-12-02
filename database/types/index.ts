export type GoogleColor = "blue" | "red" | "yellow" | "green";

export interface NavItem {
  label: string;
  href: string;
}

export type SocialPlatform =
  | "instagram"
  | "linkedin"
  | "discord"
  | "whatsapp"
  | "github"
  | "x"
  | "youtube"
  | "gdg-community"
  | "email";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  href: string;
}

export type EventCategory =
  | "Workshops"
  | "Hackathons"
  | "Technical Sessions"
  | "Industry Connect"
  | "Community Meetups"
  | "Competitions";

export type EventRegistrationStatus = "open" | "closed" | "coming_soon";

export interface EventSpeaker {
  name: string;
  role: string;
  avatarUrl?: string;
  bio?: string;
  company?: string;
  linkedinUrl?: string;
}

export interface GDGEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  fullDescription?: string;
  category: EventCategory;
  eventDate: string; // ISO date string e.g. "2026-12-15"
  startTime: string; // e.g. "10:00 AM"
  endTime: string; // e.g. "04:00 PM"
  venue: string;
  coverImage: string;
  registrationUrl?: string;
  registrationStatus: EventRegistrationStatus;
  isPublished: boolean;
  isFeatured: boolean;
  speakers?: EventSpeaker[];
  gallery?: string[];
  tags?: string[];
}

export interface LearningResource {
  title: string;
  url: string;
  type?: "slides" | "code" | "docs" | "notes";
}

export type SessionLiveState = "upcoming" | "live" | "completed";

export interface GDGSession {
  id: string;
  title: string;
  slug: string;
  description: string;
  fullDescription?: string;
  speakerName: string;
  speakerRole?: string;
  speakerPhoto?: string;
  speakerBio?: string;
  domainId?: string;
  domainName?: string;
  sessionDate: string; // "YYYY-MM-DD"
  startTime: string;   // "18:00" or "06:00 PM"
  endTime: string;     // "19:30" or "07:30 PM"
  timezone: string;    // default "Asia/Kolkata"
  platform: string;    // default "Google Meet"
  meetingUrl?: string; // Validated Google Meet link (e.g., https://meet.google.com/xyz-abcd-efg)
  bannerImage: string;
  learningResources?: LearningResource[];
  registrationRequired: boolean;
  maxParticipants?: number;
  registrationDeadline?: string;
  status: "draft" | "published" | "archived";
  participantCount?: number;
  isRegistered?: boolean;
}
