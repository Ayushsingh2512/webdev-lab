/**
 * Centralized content & configuration for Ayush Singh's portfolio (/exp1).
 * Edit this file to update any copy, links, projects, skills, or timeline items
 * without touching component markup.
 */

export interface NavLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  id: string;
  emoji: string;
  title: string;
  year: string;
  description: string;
  tags: string[];
  linkLabel: string;
  href: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
}

export interface ContactLink {
  id: string;
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const SITE_METADATA = {
  title: "Ayush Singh — GenAI & LLM Application Developer",
  description:
    "Portfolio of Ayush Singh, a final-year B.Tech CSE student at JECRC University building Generative AI, RAG, and LLM backend systems.",
} as const;

export const NAV_DATA = {
  brand: "ayush.dev",
  brandHref: "#hero",
  links: [
    { label: "Projects", href: "#projects" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ] satisfies NavLink[],
  ctaLabel: "Get in touch",
  ctaHref: "#contact",
} as const;

export const HERO_DATA = {
  availability: "Open to internships and full-time roles",
  eyebrow: "JECRC University · B.Tech CSE '27",
  name: "Ayush Singh",
  role: "GenAI & LLM Application Developer",
  tagline:
    "Building reliable LLM gateways, retrieval-augmented pipelines, and production-ready backend APIs with Python and cloud-native tooling.",
  primaryCta: {
    label: "View projects",
    href: "#projects",
  },
  secondaryCta: {
    label: "Contact me",
    href: "#contact",
  },
} as const;

export const PROJECTS_DATA = {
  eyebrow: "01 / Selected Work",
  heading: "Projects",
  subheading:
    "Systems focused on LLM reliability, retrieval quality, and practical full-stack execution.",
  items: [
    {
      id: "reliai",
      emoji: "🛡️",
      title: "ReliAI",
      year: "2026",
      description:
        "AI-assisted incident detection and root-cause analysis platform that correlates telemetry logs and surfaces actionable remediation steps.",
      tags: ["Python", "Generative AI", "LLM", "Observability"],
      linkLabel: "View on GitHub",
      href: "https://github.com/Ayushsingh2512",
    },
    {
      id: "ai-guardrail-gateway",
      emoji: "⚡",
      title: "AI Guardrail Gateway",
      year: "2026",
      description:
        "FastAPI + Gemini gateway enforcing prompt-injection checks, PII redaction, schema validation, and rate limits before model inference.",
      tags: ["FastAPI", "Gemini", "Python", "Guardrails"],
      linkLabel: "View on GitHub",
      href: "https://github.com/Ayushsingh2512",
    },
    {
      id: "engineering-rag-assistant",
      emoji: "📚",
      title: "Engineering RAG Assistant",
      year: "2025",
      description:
        "Retrieval-augmented generation assistant indexing technical docs and codebases for grounded, citation-backed engineering Q&A.",
      tags: ["RAG", "Embeddings", "Python", "SQL"],
      linkLabel: "View on GitHub",
      href: "https://github.com/Ayushsingh2512",
    },
    {
      id: "freelancehub",
      emoji: "💼",
      title: "FreelanceHub",
      year: "2025",
      description:
        "Full-stack Flask + SQLite freelance marketplace supporting project listings, client-freelancer matching, and proposal tracking.",
      tags: ["Flask", "SQLite", "JavaScript", "SQL"],
      linkLabel: "View on GitHub",
      href: "https://github.com/Ayushsingh2512",
    },
  ] satisfies ProjectItem[],
} as const;

export const ABOUT_DATA = {
  eyebrow: "02 / Background",
  heading: "About",
  bio: [
    "I am a final-year B.Tech Computer Science & Engineering student at JECRC University, focused on designing and shipping Generative AI and LLM-powered applications.",
    "My work bridges backend engineering and applied AI—building structured model gateways, retrieval pipelines, and clean web interfaces backed by solid fundamentals in algorithms and cloud infrastructure.",
  ],
  skillsHeading: "Core Skills",
  skills: [
    "Python",
    "C++",
    "JavaScript",
    "Flask",
    "SQL",
    "Generative AI",
  ],
  timelineHeading: "Education & Certifications",
  timeline: [
    {
      id: "jecrc-btech",
      title: "B.Tech CSE at JECRC University",
      subtitle: "Computer Science & Engineering · Final Year",
      period: "Graduating 2027",
    },
    {
      id: "gcp-engineering",
      title: "Google Cloud Engineering Certificate",
      subtitle: "Cloud architecture, deployment, and operations",
      period: "Nov 2025",
    },
    {
      id: "gcp-foundations",
      title: "Google Cloud Computing Foundations Certificate",
      subtitle: "Core cloud infrastructure, networking, and data services",
      period: "Mar 2025",
    },
  ] satisfies TimelineItem[],
} as const;

export const CONTACT_DATA = {
  eyebrow: "03 / Connect",
  heading: "Contact",
  intro:
    "Looking for GenAI / LLM application developer internships or full-time roles. Reach out directly or send a note using the form.",
  links: [
    {
      id: "email",
      label: "Email",
      value: "ayushs6875@gmail.com",
      href: "mailto:ayushs6875@gmail.com",
      external: false,
    },
    {
      id: "github",
      label: "GitHub",
      value: "github.com/Ayushsingh2512",
      href: "https://github.com/Ayushsingh2512",
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      value: "linkedin.com/in/ayushsingh2512",
      href: "https://linkedin.com/in/ayushsingh2512",
      external: true,
    },
  ] satisfies ContactLink[],
  form: {
    heading: "Send a message",
    nameLabel: "Name",
    namePlaceholder: "Your name",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    messageLabel: "Message",
    messagePlaceholder: "Tell me about the role, project, or opportunity...",
    submitLabel: "Send message",
    successTitle: "Message ready!",
    successBody:
      "Thanks for reaching out. Your message has been validated locally—feel free to also email ayushs6875@gmail.com directly for an immediate reply.",
    resetLabel: "Send another message",
  },
} as const;

export const FOOTER_DATA = {
  year: "2026",
  name: "Ayush Singh",
  note: "Built with Next.js, TypeScript & Tailwind CSS.",
} as const;
