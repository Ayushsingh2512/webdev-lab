export const NAV_LINKS = [
  { label: "Home", href: "/exp4" },
  { label: "About", href: "/exp4/about" },
  { label: "Courses", href: "/exp4/courses" },
  { label: "Contact", href: "/exp4/contact" },
] as const;

export const HOME_COURSES_PREVIEW = [
  {
    id: "stem-foundations",
    category: "Mathematics & Physics",
    title: "Quantitative Problem Solving",
    fromPrice: "$149",
    summary:
      "Build deep conceptual fluency in calculus, mechanics, and structured exam problem-solving.",
  },
  {
    id: "cs-algorithms",
    category: "Computer Science",
    title: "Data Structures & Algorithms",
    fromPrice: "$179",
    summary:
      "Master recursion, graphs, dynamic programming, and timed coding interviews with live code reviews.",
  },
  {
    id: "applied-genai",
    category: "Applied AI",
    title: "LLM & RAG Engineering",
    fromPrice: "$219",
    summary:
      "Design retrieval pipelines, prompt evaluations, and production Python backends with mentor feedback.",
  },
] as const;

export const LEARNING_PROCESS = [
  {
    step: "01",
    title: "Diagnostic Assessment",
    description:
      "Start with a 30-minute baseline review so we can map your strengths and target gaps.",
  },
  {
    step: "02",
    title: "Small-Cohort Live Sessions",
    description:
      "Learn in capped 12-student workshops led by practitioners who explain the why behind every concept.",
  },
  {
    step: "03",
    title: "Weekly Deliberate Practice",
    description:
      "Complete graded problem sets and real-world projects with line-by-line written mentor feedback.",
  },
  {
    step: "04",
    title: "Mock Reviews & Readiness",
    description:
      "Simulate timed exams or technical interviews until your speed and confidence are consistent.",
  },
] as const;

export const ACADEMY_VALUES = [
  {
    title: "Clarity Over Memorization",
    description:
      "We teach first principles so students can adapt to unfamiliar exam questions and real engineering problems.",
  },
  {
    title: "Small Cohorts, Real Attention",
    description:
      "Every batch is capped at 12 learners so no question goes unanswered during live workshops.",
  },
  {
    title: "Measurable Weekly Progress",
    description:
      "Structured checkpoints and transparent scorecards keep both students and parents informed.",
  },
  {
    title: "Practitioner Mentorship",
    description:
      "Our instructors are engineers, researchers, and educators who actively build in their fields.",
  },
] as const;

export const ACADEMY_MENTORS = [
  {
    name: "Dr. Meera Kulkarni",
    role: "Lead Mathematics Mentor",
    bio: "Former university lecturer with 11 years coaching Olympiad and honors calculus cohorts.",
  },
  {
    name: "Rohan Deshmukh",
    role: "Principal CS & Algorithms Coach",
    bio: "Ex-senior systems engineer specializing in competitive programming and interview readiness.",
  },
  {
    name: "Ananya Verma",
    role: "Applied AI & Python Instructor",
    bio: "ML engineer guiding students through end-to-end RAG applications and evaluation harnesses.",
  },
  {
    name: "Kabir Malhotra",
    role: "Physics & Analytical Reasoning Mentor",
    bio: "Curriculum designer focused on visual intuition and multi-step mechanics problem solving.",
  },
] as const;

export const ALL_COURSES = [
  {
    id: "quant-math",
    badge: "Mathematics",
    title: "Quantitative Problem Solving",
    fromPrice: "$149",
    duration: "8 weeks · Live + Practice",
    description:
      "Calculus, linear algebra, and probability taught through guided derivations and weekly drills.",
  },
  {
    id: "dsa-bootcamp",
    badge: "Computer Science",
    title: "Data Structures & Algorithms",
    fromPrice: "$179",
    duration: "10 weeks · Live + Code Review",
    description:
      "Arrays, trees, graphs, and dynamic programming with timed mock technical interviews.",
  },
  {
    id: "llm-engineering",
    badge: "Applied AI",
    title: "LLM & RAG Engineering",
    fromPrice: "$219",
    duration: "8 weeks · Capstone Project",
    description:
      "Build production-grade FastAPI services, vector retrieval pipelines, and automated evals.",
  },
  {
    id: "physics-mechanics",
    badge: "Physics",
    title: "Classical Mechanics & Electromagnetism",
    fromPrice: "$139",
    duration: "8 weeks · Lab & Problem Sets",
    description:
      "Strengthen conceptual modeling for competitive entrance exams and university honors tracks.",
  },
  {
    id: "fullstack-ts",
    badge: "Web Engineering",
    title: "Full-Stack TypeScript & Next.js",
    fromPrice: "$189",
    duration: "10 weeks · Portfolio Track",
    description:
      "Ship accessible, database-backed web applications with modern App Router architecture.",
  },
  {
    id: "sql-analytics",
    badge: "Data",
    title: "SQL & Analytical Thinking",
    fromPrice: "$119",
    duration: "6 weeks · Case Studies",
    description:
      "Master window functions, query optimization, and translating business questions into metrics.",
  },
] as const;

export const PACKAGE_TIERS = [
  {
    name: "Self-Paced Plus",
    price: "$119",
    period: "/ course",
    description: "Recorded lectures, weekly problem sets, and community Q&A.",
    features: [
      "Full HD video library & notes",
      "Auto-graded weekly checkpoints",
      "Peer & TA forum access",
    ],
    featured: false,
  },
  {
    name: "Cohort Mentorship",
    price: "$189",
    period: "/ course",
    description: "Our most popular live small-group track with direct feedback.",
    features: [
      "Twice-weekly live 12-student workshops",
      "Detailed line-by-line assignment reviews",
      "Two 1-on-1 mentor check-ins",
    ],
    featured: true,
  },
  {
    name: "1-on-1 Intensive",
    price: "$349",
    period: "/ month",
    description: "Custom study roadmap and private coaching tailored to your goals.",
    features: [
      "Weekly private 60-minute coaching",
      "Custom mock exams & score diagnostics",
      "Priority Slack/email mentor support",
    ],
    featured: false,
  },
] as const;

export const CONTACT_SUBJECTS = [
  "Course Enrollment & Batch Dates",
  "1-on-1 Mentorship Inquiry",
  "Scholarship & Fee Support",
  "Corporate or School Partnership",
  "General Question",
] as const;

export const CONTACT_FAQS = [
  {
    question: "How large are the live cohort classes?",
    answer:
      "Every live cohort is capped at 12 students so mentors can review work individually and answer questions in real time.",
  },
  {
    question: "Can I switch tracks after my diagnostic assessment?",
    answer:
      "Yes. If the diagnostic shows you are ready for a faster pace or need foundational review, we move you at no extra charge within the first two weeks.",
  },
  {
    question: "Do you offer recordings if I miss a live session?",
    answer:
      "All live workshops are recorded and uploaded with annotated notes within two hours of class.",
  },
] as const;
