export type Project = {
  title: string
  category: 'Commercial' | 'Startup' | 'Developer tool'
  period: string
  subtitle: string
  description: string
  stack: string[]
  details: string[]
  link: string
}

// Portfolio content sourced from the supplied CV. Keep project URLs absolute.
export const projects: Project[] = [
  {
    title: 'MediaBox',
    category: 'Commercial',
    period: '2025 – 2026',
    subtitle: 'A React streaming interface for browsing channels and managing subscriptions.',
    description: 'A production streaming platform for Telecomm 1. I built the Laravel backend, real-time Node.js service, and React interface, including payments and subscriptions.',
    stack: ['Laravel', 'Node.js', 'React', 'MySQL', 'Redis', 'AWS EC2'],
    details: [
      'Separate Laravel and WebSocket services connected through Redis Pub/Sub, with IP-based geo-restrictions and traffic limits.',
      'Laravel Sanctum authentication for both SPA and TV APK clients, using token and cookie flows.',
      'Redis caching for MySQL REST APIs, a payments and subscription system, and full-stack deployment on Linux/AWS EC2.',
    ],
    link: 'https://new.mediabox.ge',
  },
  {
    title: 'Flatmate',
    category: 'Startup',
    period: '2026 – Present',
    subtitle: 'Onboarding, match profiles, and messaging for people looking for a roommate.',
    description: 'A roommate-matching startup built around personality, lifestyle, and shared interests. I build the matching engine and the React flows for onboarding, profiles, matches, and messaging.',
    stack: ['NestJS', 'React', 'TypeScript', 'PostgreSQL', 'Prisma', 'JWT'],
    details: [
      'Three independent matching algorithms evaluate personality assessments, lifestyle preferences, and entertainment interests.',
      'NestJS REST API with PostgreSQL and Prisma, JWT authentication, profile management, and role-based access control.',
      'React and TypeScript frontend covering onboarding, profiles, matching, and messaging; deployed across cloud infrastructure.',
    ],
    link: 'https://fltmate.uk',
  },
  {
    title: 'Driftless',
    category: 'Developer tool',
    period: '2025',
    subtitle: 'A documentation viewer that pairs each API route with its TypeScript types and fetch functions.',
    description: 'A tool that scans ASP.NET repositories and turns routes into API documentation, TypeScript types, and fetch functions. Designed, built, and deployed solo, and used in real projects.',
    stack: ['C#', 'ASP.NET Core', 'React', 'TypeScript', 'Static analysis'],
    details: [
      'Scans complete Git repositories and statically analyses ASP.NET routes to generate API documentation.',
      'React frontend renders documentation alongside generated TypeScript types and fetch functions.',
      'Generated request and response contracts mirror the backend to prevent frontend-backend type drift.',
    ],
    link: 'https://driftless.nikatopu.dev/',
  },
]

export const skills = [
  { title: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'JavaScript (ES6+)', 'HTML5', 'Zustand', 'Tailwind CSS', 'shadcn/ui'] },
  { title: 'Backend', items: ['PHP / Laravel', 'Node.js / Express', 'NestJS', 'C# / ASP.NET Core', 'Java / Spring Boot', 'Python'] },
  { title: 'Databases', items: ['MySQL', 'PostgreSQL', 'Redis', 'MongoDB', 'Supabase', 'Prisma'] },
  { title: 'APIs & authentication', items: ['REST', 'WebSocket / Socket.IO', 'JWT / OAuth', 'GraphQL', 'SOAP', 'Laravel Sanctum'] },
  { title: 'Deployment & tools', items: ['Linux', 'AWS EC2', 'Git', 'Docker', 'PM2', 'Render'] },
]

export const profileCommands = [
  { command: 'whoami', output: 'toma_danelia' },
  { command: 'cat role.txt', output: 'Fullstack Developer' },
  { command: 'ls skills/backend/', output: 'PHP Laravel Node.js C# ASP.NET Core Java Python' },
  { command: 'ls skills/frontend/', output: 'React Next.js TypeScript JavaScript HTML5 Zustand Tailwind CSS shadcn/ui' },
] as const

export const experience = [
  {
    title: 'Full-Stack Developer', company: 'Flatmate · Startup project', period: '2026 – Present',
    details: ['Building a compatibility-based roommate platform with three matching algorithms.', 'Developing the NestJS backend and React/TypeScript application, from onboarding to messaging.'],
  },
  {
    title: 'Full-Stack Developer', company: 'Telecomm 1 · Commercial streaming platform', period: '2025 – 2026',
    details: ['Delivered a streaming product across Laravel, Node.js, and React.', 'Implemented authentication, payments, subscriptions, caching, and production deployment.'],
  },
  {
    title: 'Full-Stack Developer', company: 'Driftless · Independent developer tool', period: '2025',
    details: ['Designed, built, and deployed an ASP.NET API documentation generator as a solo developer.', 'Connected static route analysis to generated TypeScript contracts and a React documentation interface.'],
  },
]

export const education = {
  degree: 'BSc in Computer Science', university: 'Kutaisi International University', period: '2021 – 2026',
  languages: [{ name: 'Georgian', level: 'Native' }, { name: 'English', level: 'Professional' }, { name: 'German', level: 'Intermediate' }],
}

export const contact = {
  email: 'tomadanelia16@gmail.com',
  github: 'https://github.com/tomadanelia',
  linkedin: 'https://www.linkedin.com/in/toma-danelia-864895366/',
}
