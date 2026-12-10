import type {
  AwardsMeta,
  ContactOptions,
  SectionVisibility,
  SiteProfile,
} from "@/types/portfolio";

export const DEFAULT_PROFILE: SiteProfile = {
  displayName: "HEXAGON",
  monogram: "HX",
  fullName: "Alex Vance",
  title: "Creative Technologist, Product Designer & Full-Stack Engineer",
  roles: ["PRODUCT DESIGNER", "CREATIVE DEVELOPER", "SYSTEM ARCHITECT"],
  availabilityEnabled: true,
  availabilityText: "AVAILABLE FOR WORK",
  copyrightYear: "2026",
  email: "hello@hexagon.studio",
  phone: "+1 (415) 890-4412",
  location: "San Francisco / Remote Worldwide",
  timezone: "UTC",
  heroBio:
    "I craft bold digital identities, interactive web architectures, and resilient full-stack products. Every pixel balances editorial restraint with engineered performance.",
  heroMediaUrl: "",
  aboutBio:
    "I’m a creative technologist and full-stack product designer building bold, functional, and award-winning digital experiences that help ambitious brands connect with their audience.",
  portraitUrl: "/images/portrait.svg",
  cvSummary:
    "Multidisciplinary Product Designer & Full-Stack Engineer with 9+ years of experience leading end-to-end brand systems, motion-rich web applications, and scalable TypeScript/Next.js platforms for venture-backed startups and global creative studios.",
  languages: ["English (Native)", "French (Fluent)", "Spanish (Conversational)"],
  themePreset: "lilac",
};

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  works: true,
  featured: true,
  services: true,
  process: true,
  aboutCv: true,
  techStack: true,
  brands: true,
  awards: true,
  testimonials: true,
  pricing: true,
  faq: true,
  contact: true,
};

export const DEFAULT_AWARDS_META: AwardsMeta = {
  statement:
    "Since 2018, my work has been honored by leading design and engineering platforms around the world. Each award represents a collaboration where creativity, precision, and impact came together.",
  summaryLine1: "42 industry honors.",
  summaryLine2: "Bold ideas. Flawless execution.",
};

export const DEFAULT_CONTACT_OPTIONS: ContactOptions = {
  interests: [
    "Full-Stack Web Application",
    "Brand & Visual Identity",
    "Interactive Portfolio / Marketing Site",
    "Design System & Product UX",
    "Advisory & Fractional Lead",
  ],
  budgets: [
    "$2,500 – $5,000",
    "$5,000 – $12,000",
    "$12,000 – $25,000",
    "$25,000+",
  ],
};

export const SEED_WORKS = [
  {
    title: "NexoPay",
    year: "2026",
    category: "Fintech Platform",
    tags: ["PRODUCT DESIGN", "BRANDING", "NEXT.JS ARCHITECTURE"],
    imageUrl: "/images/work-1.svg",
    summary:
      "End-to-end treasury dashboard, brand architecture, and kinetic marketing experience for an institutional digital settlement platform.",
    caseStudy:
      "Reimagined NexoPay from an early prototype into a category-defining fintech platform. Designed a modular violet-on-obsidian design system, real-time FX settlement visualizations, and a 99-Lighthouse Next.js marketing front.",
    liveUrl: "https://example.com/nexopay",
    repoUrl: "https://github.com/example/nexopay",
    featured: true,
  },
  {
    title: "Aether OS",
    year: "2026",
    category: "Spatial Workspace",
    tags: ["DESIGN SYSTEM", "WEBGL", "UI/UX DESIGN"],
    imageUrl: "/images/work-2.svg",
    summary:
      "Command-driven creative operating environment with zero-latency keyboard orchestration and atmospheric dark glassmorphism.",
    caseStudy:
      "Architected an ultra-responsive workspace interface combining multiplayer canvas primitives with sub-16ms motion choreography and custom shader backdrops.",
    liveUrl: "https://example.com/aether",
    repoUrl: "https://github.com/example/aether",
    featured: true,
  },
  {
    title: "Obsidian Labs",
    year: "2025",
    category: "AI Research Studio",
    tags: ["VISUAL IDENTITY", "INTERACTIVE WEB", "FULL-STACK"],
    imageUrl: "/images/work-3.svg",
    summary:
      "Editorial research portal, custom publication engine, and interactive model benchmark explorer for an independent AI lab.",
    caseStudy:
      "Crafted a stark obsidian and lilac editorial system featuring interactive benchmark charts, technical paper reader modes, and a bespoke CMS for researchers.",
    liveUrl: "https://example.com/obsidian",
    repoUrl: "https://github.com/example/obsidian",
    featured: true,
  },
  {
    title: "Velvet AI",
    year: "2025",
    category: "Audio Synthesis",
    tags: ["BRANDING", "PRODUCT DESIGN", "MOTION"],
    imageUrl: "/images/work-4.svg",
    summary:
      "Neural sound synthesis studio web app and generative identity system built for music producers and film composers.",
    caseStudy:
      "Designed a tactile hardware-inspired browser synthesizer interface paired with real-time waveform telemetry and dark studio ergonomics.",
    liveUrl: "https://example.com/velvet",
    repoUrl: "https://github.com/example/velvet",
    featured: false,
  },
];

export const SEED_FEATURED = [
  {
    tag: "Design System",
    title: "Obsidian UI Kit",
    priceOrBadge: "OPEN SOURCE",
    imageUrl: "/images/feature-1.svg",
    linkUrl: "#workScroll",
  },
  {
    tag: "Full-Stack Template",
    title: "Hexagon Studio",
    priceOrBadge: "$79",
    imageUrl: "/images/feature-2.svg",
    linkUrl: "#workScroll",
  },
  {
    tag: "Engineering Playbook",
    title: "Kinetic Motion Spec",
    priceOrBadge: "FEATURED",
    imageUrl: "/images/feature-3.svg",
    linkUrl: "#workScroll",
  },
];

export const SEED_SERVICES = [
  {
    title: "Brand & Visual Identity",
    description:
      "I create distinctive brand identities through strategic positioning and sharp visual craft—helping ambitious teams stand out and leave an unmistakable imprint.",
    deliverables: [
      "Brand Strategy & Positioning",
      "Visual Identity & Art Direction",
      "Monogram, Logo & Typography",
      "Color System & Dark-Mode Guidelines",
      "Interactive Brand Books",
    ],
    imageUrl: "/images/service-1.svg",
    bgImageUrl: "/images/service-1.svg",
    miniImageUrl: "/images/service-mini-1.svg",
  },
  {
    title: "Interactive Web Design",
    description:
      "I design modern websites engineered around clarity, kinetic storytelling, and tactile micro-interactions that express your brand and convert discerning visitors.",
    deliverables: [
      "UI/UX Architecture & Wireframing",
      "Responsive Editorial Layouts",
      "Scroll Choreography & Motion",
      "WCAG Accessibility Optimization",
      "Scalable Component Libraries",
    ],
    imageUrl: "/images/service-2.svg",
    bgImageUrl: "/images/service-2.svg",
    miniImageUrl: "/images/service-mini-2.svg",
  },
  {
    title: "Full-Stack Engineering",
    description:
      "I build resilient production applications with Next.js, TypeScript, and modern databases—delivering sub-second performance, clean CMS workflows, and long-term maintainability.",
    deliverables: [
      "Next.js & React Architecture",
      "Custom CMS & Admin Portals",
      "REST / Edge APIs & SQLite / Postgres",
      "Core Web Vitals & SEO Tuning",
      "Deployment & Post-Launch Stewardship",
    ],
    imageUrl: "/images/service-3.svg",
    bgImageUrl: "/images/service-3.svg",
    miniImageUrl: "/images/service-mini-3.svg",
  },
];

export const SEED_PROCESS = [
  {
    code: "S1",
    title: "Discover the Essence that drives your product",
    description:
      "I begin by clarifying your goals, audience, and competitive edge. Research and technical discovery align everyone on a sharp direction and measurable success criteria.",
    iconUrl: "/images/service-mini-1.svg",
  },
  {
    code: "S2",
    title: "Design Bold Ideas with clear intention",
    description:
      "I translate strategy into expressive visual systems, interactive prototypes, and clean information architecture. Every detail balances aesthetic gravity with usability.",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    code: "S3",
    title: "Deliver with Speed and lasting impact",
    description:
      "I engineer and ship the production build with full CMS autonomy, automated QA, and tuned performance so your team stays in control as you scale.",
    iconUrl: "/images/service-mini-3.svg",
  },
];

export const SEED_EXPERIENCES = [
  {
    role: "Principal Creative Technologist",
    company: "Hexagon Studio",
    period: "2024 – Present",
    location: "San Francisco / Remote",
    description:
      "Leading independent design engineering engagements for AI, fintech, and developer-tool companies.",
    highlights: [
      "Shipped 14+ flagship web platforms and design systems with average Lighthouse performance scores of 98+.",
      "Architected custom Next.js + SQLite/Postgres content portals empowering founders to iterate without engineering bottlenecks.",
    ],
  },
  {
    role: "Staff Product Designer & Frontend Lead",
    company: "CloudForge Labs",
    period: "2022 – 2024",
    location: "San Francisco, CA",
    description:
      "Owned end-to-end UX and frontend architecture for CloudForge’s observability and deployment suite.",
    highlights: [
      "Unified 4 fragmented dashboards into a cohesive dark-mode design system used by 80,000+ monthly developers.",
      "Reduced initial bundle size by 42% and cut core task completion time by 31%.",
    ],
  },
  {
    role: "Senior Product Designer",
    company: "Orbit Systems",
    period: "2020 – 2022",
    location: "New York, NY",
    description:
      "Led brand evolution, marketing web architecture, and interactive data visualization workflows.",
    highlights: [
      "Directed visual rebrand and web relaunch contributing to a 2.4x lift in qualified enterprise demos.",
      "Mentored a team of 5 product and motion designers.",
    ],
  },
  {
    role: "UI/UX Engineer",
    company: "PixelHaus Digital",
    period: "2018 – 2020",
    location: "London, UK",
    description:
      "Built bespoke interactive brand experiences and editorial web apps for cultural and tech clients.",
    highlights: [
      "Earned 12 Awwwards and CSS Design Awards honors for interactive motion engineering.",
    ],
  },
  {
    role: "Junior Visual Designer",
    company: "Brightline Studio",
    period: "2017 – 2018",
    location: "London, UK",
    description:
      "Crafted typography systems, digital campaign assets, and responsive web prototypes.",
    highlights: [
      "Supported 20+ client launches across SaaS, consumer hardware, and media.",
    ],
  },
];

export const SEED_EDUCATION = [
  {
    degree: "M.Sc. in Human-Computer Interaction",
    institution: "Imperial College London",
    period: "2015 – 2017",
    location: "London, UK",
    description:
      "Focus on kinetic typography, spatial interfaces, and perceptual ergonomics in dark-mode analytical tools. Graduated with Distinction.",
  },
  {
    degree: "B.Sc. in Computer Science & Digital Media",
    institution: "University of Bristol",
    period: "2012 – 2015",
    location: "Bristol, UK",
    description:
      "First-Class Honours. Capstone thesis on real-time shader synthesis and accessible web graphics.",
  },
];

export const SEED_CERTIFICATIONS = [
  {
    name: "AWS Certified Solutions Architect – Associate",
    issuer: "Amazon Web Services",
    year: "2024",
    credentialUrl: "https://aws.amazon.com/certification/",
  },
  {
    name: "W3C Web Accessibility Specialist (WAS)",
    issuer: "IAAP",
    year: "2023",
    credentialUrl: "https://www.accessibilityassociation.org/",
  },
  {
    name: "Design Systems Leadership",
    issuer: "Figma Academy",
    year: "2022",
    credentialUrl: "https://www.figma.com/",
  },
];

export const SEED_TECH = [
  {
    name: "Next.js",
    proficiency: 98,
    category: "Engineering",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "TypeScript",
    proficiency: 96,
    category: "Engineering",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "Figma",
    proficiency: 97,
    category: "Design",
    iconUrl: "/images/service-mini-1.svg",
  },
  {
    name: "React",
    proficiency: 98,
    category: "Engineering",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    name: "Node.js",
    proficiency: 93,
    category: "Backend",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "Motion & WebGL",
    proficiency: 91,
    category: "Creative",
    iconUrl: "/images/service-mini-2.svg",
  },
];

export const SEED_BRANDS = [
  { name: "NEXOPAY", logoUrl: "", linkUrl: "#" },
  { name: "AETHER", logoUrl: "", linkUrl: "#" },
  { name: "OBSIDIAN", logoUrl: "", linkUrl: "#" },
  { name: "VELVET", logoUrl: "", linkUrl: "#" },
  { name: "CLOUDFORGE", logoUrl: "", linkUrl: "#" },
  { name: "ORBITAL", logoUrl: "", linkUrl: "#" },
  { name: "LUMOS", logoUrl: "", linkUrl: "#" },
  { name: "KINETIC", logoUrl: "", linkUrl: "#" },
];

export const SEED_AWARDS = [
  {
    platform: "Awwwards",
    countLabel: "x14",
    imageUrl: "/images/award-1.svg",
    year: "2026",
  },
  {
    platform: "CSS Design Awards",
    countLabel: "x18",
    imageUrl: "/images/award-2.svg",
    year: "2025",
  },
  {
    platform: "FWA of the Day",
    countLabel: "x06",
    imageUrl: "/images/award-3.svg",
    year: "2025",
  },
  {
    platform: "Behance Featured",
    countLabel: "x04",
    imageUrl: "/images/award-4.svg",
    year: "2024",
  },
  {
    platform: "Red Dot Interface",
    countLabel: "x02",
    imageUrl: "/images/award-5.svg",
    year: "2024",
  },
  {
    platform: "SiteInspire Pick",
    countLabel: "x09",
    imageUrl: "/images/award-6.svg",
    year: "2023",
  },
];

export const SEED_TESTIMONIALS = [
  {
    authorName: "Ethan Morales",
    authorTitle: "VP of Product, NexoPay",
    quote:
      "Alex reimagined our digital presence from the ground up. The platform feels surgical, fast, and unmistakable—visitors immediately grasp the precision of our product.",
    avatarUrl: "/images/avatar-1.svg",
  },
  {
    authorName: "Liam Carter",
    authorTitle: "Founder, Aether OS",
    quote:
      "Working with Alex was effortless. He translated dense technical architecture into an obsidian-and-lilac interface that feels years ahead of our category.",
    avatarUrl: "/images/avatar-2.svg",
  },
  {
    authorName: "Sofia Carson",
    authorTitle: "Head of Design, Lumos Studio",
    quote:
      "From concept through production deployment, every decision was intentional. Our engineering and brand teams finally share one cohesive system.",
    avatarUrl: "/images/avatar-3.svg",
  },
  {
    authorName: "Marcus Chen",
    authorTitle: "CTO, Obsidian Labs",
    quote:
      "Rarely do you find someone who can art-direct a launch identity and then write clean, production-grade TypeScript and SQLite/Postgres infrastructure.",
    avatarUrl: "/images/avatar-4.svg",
  },
];

export const SEED_METRICS = [
  {
    label: "Projects Delivered",
    valueNumber: 48,
    suffix: "+",
    subtitle: "Digital products & brand systems shipped",
  },
  {
    label: "Client Satisfaction",
    valueNumber: 98,
    suffix: "%",
    subtitle: "Long-term partners & repeat engagements",
  },
  {
    label: "Years of Experience",
    valueNumber: 9,
    suffix: "+",
    subtitle: "Bridging visual craft & systems engineering",
  },
];

export const SEED_PRICING = [
  {
    billingCycle: "monthly" as const,
    name: "Advisory",
    price: "$2,400",
    periodLabel: "/month",
    description:
      "Focused design direction, UX audits, and architectural reviews for early-stage product teams.",
    features: [
      "Weekly 1:1 design & tech critiques",
      "Figma & codebase PR reviews",
      "Design token & accessibility audit",
      "Async Slack / Linear guidance",
      "Flexible month-to-month cadence",
    ],
    isFeatured: false,
    ctaLabel: "SELECT ADVISORY",
  },
  {
    billingCycle: "monthly" as const,
    name: "Studio Partner",
    price: "$5,800",
    periodLabel: "/month",
    description:
      "Dedicated end-to-end design and Next.js engineering velocity for growing startups and studios.",
    features: [
      "Custom web & product UI/UX design",
      "Full-stack Next.js & TypeScript build",
      "Kinetic motion & micro-interactions",
      "CMS portal & analytics integration",
      "Priority 48-hour iteration sprints",
    ],
    isFeatured: true,
    ctaLabel: "START PARTNERSHIP",
  },
  {
    billingCycle: "monthly" as const,
    name: "Flagship Launch",
    price: "$9,500",
    periodLabel: "/month",
    description:
      "Complete brand identity, flagship marketing platform, and bespoke product engineering.",
    features: [
      "Full brand identity & art direction",
      "Multi-route web app & custom CMS",
      "WebGL / custom interactive showcases",
      "Performance & SEO hardening",
      "Dedicated launch stewardship",
    ],
    isFeatured: false,
    ctaLabel: "BOOK FLAGSHIP",
  },
  {
    billingCycle: "annual" as const,
    name: "Advisory",
    price: "$23,000",
    periodLabel: "/year",
    description:
      "Focused design direction, UX audits, and architectural reviews with 20% annual savings.",
    features: [
      "Weekly 1:1 design & tech critiques",
      "Figma & codebase PR reviews",
      "Design token & accessibility audit",
      "Async Slack / Linear guidance",
      "Quarterly roadmap workshops",
    ],
    isFeatured: false,
    ctaLabel: "SELECT ADVISORY",
  },
  {
    billingCycle: "annual" as const,
    name: "Studio Partner",
    price: "$55,600",
    periodLabel: "/year",
    description:
      "Continuous design & engineering partnership across product releases with 20% annual savings.",
    features: [
      "Custom web & product UI/UX design",
      "Full-stack Next.js & TypeScript build",
      "Kinetic motion & micro-interactions",
      "CMS portal & analytics integration",
      "Priority 48-hour iteration sprints",
    ],
    isFeatured: true,
    ctaLabel: "START PARTNERSHIP",
  },
  {
    billingCycle: "annual" as const,
    name: "Flagship Launch",
    price: "$91,200",
    periodLabel: "/year",
    description:
      "Embedded creative technology leadership and multi-product systems with 20% annual savings.",
    features: [
      "Full brand identity & art direction",
      "Multi-route web app & custom CMS",
      "WebGL / custom interactive showcases",
      "Performance & SEO hardening",
      "Dedicated launch stewardship",
    ],
    isFeatured: false,
    ctaLabel: "BOOK FLAGSHIP",
  },
];

export const SEED_FAQS = [
  {
    question: "How long does a typical portfolio or product engagement take?",
    answer:
      "Most flagship websites and brand systems ship in 4–8 weeks, while full-stack web applications typically span 6–12 weeks with weekly staging demos.",
  },
  {
    question: "Do you work with international teams and remote startups?",
    answer:
      "Yes. I collaborate with founders and product teams across North America, Europe, and APAC using async video walkthroughs, shared Figma workspaces, and GitHub.",
  },
  {
    question: "Can you handle both visual design and full-stack implementation?",
    answer:
      "Absolutely. Bridging brand direction, UI/UX systems, motion, and production TypeScript/Next.js engineering is my core strength—eliminating handoff friction.",
  },
  {
    question: "Will I be able to edit all content myself after launch?",
    answer:
      "Yes. Every project includes a tailored Content Management Portal—just like this site’s /admin studio—so you can update projects, CV entries, pricing, and media effortlessly.",
  },
  {
    question: "What is your billing and kickoff structure?",
    answer:
      "Fixed-scope projects use a 50% kickoff deposit and 50% upon production sign-off. Retainer partnerships are billed monthly or annually with zero long-term lock-in.",
  },
];

export const SEED_SOCIALS = [
  { platform: "GitHub", url: "https://github.com" },
  { platform: "LinkedIn", url: "https://linkedin.com" },
  { platform: "Twitter (X)", url: "https://x.com" },
  { platform: "Dribbble", url: "https://dribbble.com" },
];

export const SEED_MESSAGES = [
  {
    name: "Elena Rostova",
    email: "elena@kinetix.io",
    interest: "Brand & Visual Identity",
    budget: "$12,000 – $25,000",
    details:
      "We are preparing our Series A launch and love the dark obsidian and lilac aesthetic. Looking to overhaul our brand identity and interactive marketing site.",
    isRead: false,
  },
  {
    name: "Devon Brooks",
    email: "devon@velox.dev",
    interest: "Full-Stack Web Application",
    budget: "$5,000 – $12,000",
    details:
      "Need a custom Next.js developer portal with clean documentation search and interactive playground widgets.",
    isRead: true,
  },
];
