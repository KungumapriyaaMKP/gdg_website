import type { GDGSession } from "@/types";

/**
 * Curated mock live technical sessions with realistic Google Developer topics
 * (Gemini 1.5 Pro API, Modern Android Jetpack Compose, Kubernetes on GCP).
 * Used when Supabase is not configured or in development mode.
 */
export const MOCK_SESSIONS: GDGSession[] = [
  {
    id: "sess-01",
    slug: "building-ai-agents-with-gemini-and-function-calling",
    title: "Building Production AI Agents with Gemini & Function Calling",
    description: "Hands-on virtual session exploring how to build goal-driven AI agents with Google Gemini API, structured outputs, and custom tool integrations.",
    fullDescription: "In this live technical workshop, we dive deep into agentic architectures. Learn how to connect Gemini 1.5 Pro with external APIs using automated function calling, manage agent memory across conversational turns, and deploy scalable inference pipelines.",
    speakerName: "Rohit Varma",
    speakerRole: "AI Engineer & GDG Mentor",
    speakerPhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    speakerBio: "Specialist in multimodal LLMs and agentic workflows, active contributor to open-source developer toolkits.",
    domainName: "Artificial Intelligence",
    sessionDate: "2026-11-28",
    startTime: "06:30 PM",
    endTime: "08:00 PM",
    timezone: "Asia/Kolkata",
    platform: "Google Meet",
    meetingUrl: "https://meet.google.com/gdg-sece-live",
    bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    learningResources: [
      { title: "Gemini API Official Documentation", url: "https://ai.google.dev", type: "docs" },
      { title: "Starter Code Repository", url: "https://github.com/google-gemini", type: "code" }
    ],
    registrationRequired: true,
    maxParticipants: 100,
    status: "published",
    participantCount: 42,
  },
  {
    id: "sess-02",
    slug: "zero-to-k8s-cloud-native-microservices",
    title: "Zero to K8s: Architecting Microservices on Google Cloud",
    description: "Learn how to containerize web backends and deploy scalable Kubernetes clusters on Google Cloud Engine with zero downtime.",
    fullDescription: "A practical live walkthrough on Dockerizing Next.js and Go microservices, managing deployments, secrets, ingress routing, and setting up automated CI/CD pipelines directly to GKE.",
    speakerName: "Swetha Krishnan",
    speakerRole: "Cloud Platform Architect",
    speakerPhoto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    speakerBio: "Google Cloud Certified Professional Cloud Architect passionate about scalable distributed systems.",
    domainName: "Cloud Computing",
    sessionDate: "2026-12-05",
    startTime: "05:00 PM",
    endTime: "06:30 PM",
    timezone: "Asia/Kolkata",
    platform: "Google Meet",
    meetingUrl: "https://meet.google.com/gdg-cloud-demo",
    bannerImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    learningResources: [
      { title: "Kubernetes Cheatsheet", url: "https://kubernetes.io/docs/reference/kubectl/cheatsheet/", type: "docs" }
    ],
    registrationRequired: true,
    maxParticipants: 75,
    status: "published",
    participantCount: 28,
  },
  {
    id: "sess-03",
    slug: "modern-declarative-ui-jetpack-compose",
    title: "Modern Android: State Management in Jetpack Compose",
    description: "Deep dive into unidirectional data flow (UDF), side effects, and clean architecture in modern Android applications.",
    fullDescription: "Explore how to manage UI state cleanly without boilerplate using StateFlow, ViewModel, and LaunchedEffects in Kotlin. Understand best practices for recomposition performance.",
    speakerName: "Aditya Nair",
    speakerRole: "Android Tech Lead",
    speakerPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    speakerBio: "Mobile engineer with 5+ years building native applications for millions of active users.",
    domainName: "Mobile Development",
    sessionDate: "2026-11-20", // Past completed session
    startTime: "07:00 PM",
    endTime: "08:30 PM",
    timezone: "Asia/Kolkata",
    platform: "Google Meet",
    bannerImage: "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?auto=format&fit=crop&w=1200&q=80",
    learningResources: [
      { title: "Session Slides", url: "https://developer.android.com/compose", type: "slides" }
    ],
    registrationRequired: false,
    status: "published",
    participantCount: 85,
  }
];
