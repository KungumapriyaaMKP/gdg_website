-- =============================================================================
-- GDG on Campus SECE – Domains Schema Enhancement & Official 8-Domain Upsert
-- Adds `category` ('technical' | 'non_technical') and `tags` (text[]) to
-- `public.domains`, and upserts the 8 official chapter domains without duplicates
-- and without any personal/leadership names.
-- =============================================================================

-- 1. Add category and tags columns to public.domains (idempotent)
alter table public.domains
  add column if not exists category text not null default 'technical'
    check (category in ('technical', 'non_technical')),
  add column if not exists tags text[] not null default '{}';

create index if not exists idx_domains_category
  on public.domains(category, status, display_order);

-- 2. Upsert the 8 official GDG on Campus SECE domains (5 Technical + 3 Non-Technical)
-- Uses ON CONFLICT (slug) DO UPDATE to prevent duplicate records.
insert into public.domains (
  slug,
  name,
  category,
  short_description,
  full_description,
  icon_name,
  color_accent,
  tags,
  display_order,
  status
)
values
  -- Technical Domains (1 - 5)
  (
    'ai-machine-learning',
    'AI & Machine Learning',
    'technical',
    'Artificial Intelligence, Machine Learning, Deep Learning, NLP and Generative AI.',
    'Explore modern intelligent systems, neural networks, natural language processing, computer vision, and generative AI workflows using TensorFlow, Gemini, and Python.',
    'brain',
    'blue',
    array['Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'NLP', 'Generative AI'],
    1,
    'published'
  ),
  (
    'web-app-development',
    'Web & App Development',
    'technical',
    'Frontend development, backend development, full-stack applications, mobile app development and modern web technologies.',
    'Architect and build scalable full-stack web applications and cross-platform mobile experiences using React, Next.js, Android, Flutter, Node.js, and Firebase.',
    'code',
    'green',
    array['Frontend', 'Backend', 'Full-Stack', 'Mobile App Dev', 'Modern Web'],
    2,
    'published'
  ),
  (
    'cloud-devops',
    'Cloud & DevOps',
    'technical',
    'Cloud computing, cloud platforms, CI/CD, containerization, deployment and DevOps practices.',
    'Master cloud-native infrastructure, automated CI/CD pipelines, Docker, Kubernetes, and scalable production deployments on Google Cloud Platform.',
    'cloud',
    'yellow',
    array['Cloud Computing', 'Cloud Platforms', 'CI/CD', 'Containerization', 'DevOps'],
    3,
    'published'
  ),
  (
    'competitive-programming',
    'Competitive Programming',
    'technical',
    'Data Structures, Algorithms, problem-solving, coding contests and interview preparation.',
    'Sharpen algorithmic thinking, data structure mastery, time-space optimization, and technical interview readiness through regular coding contests.',
    'terminal',
    'red',
    array['Data Structures', 'Algorithms', 'Problem Solving', 'Coding Contests', 'Interview Prep'],
    4,
    'published'
  ),
  (
    'cybersecurity',
    'Cybersecurity',
    'technical',
    'Network security, ethical hacking, application security, cryptography and security fundamentals.',
    'Understand defensive and offensive security engineering, vulnerability assessment, CTFs, cryptographic protocols, and secure software design.',
    'shield',
    'blue',
    array['Network Security', 'Ethical Hacking', 'Application Security', 'Cryptography', 'Security Fundamentals'],
    5,
    'published'
  ),

  -- Non-Technical Domains (6 - 8)
  (
    'photography-design',
    'Photography & Design',
    'non_technical',
    'Photography, graphic design, creative visuals, UI/UX and visual storytelling.',
    'Craft compelling visual identities, intuitive UI/UX design systems, event photography, and creative media that bring developer stories to life.',
    'camera',
    'red',
    array['Photography', 'Graphic Design', 'Creative Visuals', 'UI/UX', 'Visual Storytelling'],
    6,
    'published'
  ),
  (
    'outreach-marketing',
    'Outreach & Marketing',
    'non_technical',
    'Community outreach, social media marketing, branding, promotions and partnerships.',
    'Amplify chapter initiatives, build strategic ecosystem partnerships, manage digital campaigns, and grow developer participation across campus.',
    'megaphone',
    'yellow',
    array['Community Outreach', 'Social Media Marketing', 'Branding', 'Promotions', 'Partnerships'],
    7,
    'published'
  ),
  (
    'event-management-content',
    'Event Management & Content',
    'non_technical',
    'Event planning, coordination, content writing, documentation and community engagement.',
    'Orchestrate seamless hackathons, study jams, technical documentation, editorial content, and engaging on-campus developer experiences.',
    'calendar',
    'green',
    array['Event Planning', 'Coordination', 'Content Writing', 'Documentation', 'Community Engagement'],
    8,
    'published'
  )
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  short_description = excluded.short_description,
  full_description = excluded.full_description,
  icon_name = excluded.icon_name,
  color_accent = excluded.color_accent,
  tags = excluded.tags,
  display_order = excluded.display_order,
  status = excluded.status,
  updated_at = now();
