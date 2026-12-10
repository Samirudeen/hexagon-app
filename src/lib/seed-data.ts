import type {
  AwardsMeta,
  ContactOptions,
  PricingPlan,
  SectionVisibility,
  SiteProfile,
  TestimonialItem,
} from "@/types/portfolio";

export const DEFAULT_PROFILE: SiteProfile = {
  displayName: "SAMIR",
  monogram: "SA",
  fullName: "Samirudeen Abdulateef",
  title: "IT Business Analyst & Product Manager",
  roles: ["IT BUSINESS ANALYST", "PRODUCT MANAGER", "ISO 27001 & QA LEAD"],
  availabilityEnabled: true,
  availabilityText: "AVAILABLE FOR WORK",
  copyrightYear: "2026",
  email: "samirudeen@outlook.com",
  phone: "+234 818 5337 324 / +234 904 0521 021",
  location: "Abuja, Nigeria",
  timezone: "Africa/Lagos",
  heroBio:
    "IT Business Analyst & Product Manager with 4+ years of experience combining Business Analysis, QA, and ISO 27001 security governance with product strategy to build secure, high-value digital products.",
  heroMediaUrl:
    "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/hero-backdrop.jpg",
  aboutBio:
    "I started my journey in tech through project management and software testing, transitioned into IT Business Analysis to shape solutions from the ground up, and spearheaded end-to-end ISO 27001 accreditation—bridging product innovation with rigorous information security.",
  portraitUrl:
    "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/profile/samir-portrait.png",
  cvSummary:
    "I started my journey in tech through project management and software testing, ensuring things work as they should. Over time, I transitioned into IT Business Analysis to shape solutions from the ground up. Most recently, I expanded my focus on operational excellence by spearheading the end-to-end efforts toward achieving ISO 27001 certification, bridging the gap between product innovation and rigorous information security. With over 4 years of experience, I now combine my background in BA, QA, and security governance with product strategy to build secure, high-value products that solve real problems.",
  languages: ["English (Fluent)"],
  themePreset: "lilac",
  surfaceMode: "dark",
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
  testimonials: false,
  pricing: false,
  faq: true,
  contact: true,
};

export const DEFAULT_AWARDS_META: AwardsMeta = {
  statement:
    "Across GovTech, fintech payments, enterprise analytics, and public health, my work focuses on delivering measurable operational improvements, high user adoption, and internationally accredited security governance.",
  summaryLine1: "ISO 27001 & 4+ yrs impact.",
  summaryLine2: "Strategy. Quality. Governance.",
};

export const DEFAULT_CONTACT_OPTIONS: ContactOptions = {
  interests: [
    "Product Management",
    "IT Business Analysis",
    "ISO 27001 (ISMS) Readiness",
    "Quality Assurance & Testing",
    "Project Coordination & Delivery",
  ],
  budgets: [
    "Advisory / Audit",
    "Contract / Retainer",
    "Full-Time Opportunity",
    "Project-Based",
  ],
};

export const SEED_WORKS = [
  {
    title: "PayJigawa",
    year: "2025",
    category: "GovTech & Payments",
    tags: ["PRODUCT MANAGEMENT", "BUSINESS ANALYSIS", "ISO 27001"],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/works/payjigawa-cover.jpg",
    summary:
      "Public sector revenue and digital payment platform delivered at Primeguage Solution with structured product documentation, user requirement discovery, and ISO 27001 security governance.",
    caseStudy:
      "Supported end-to-end product rollout at Primeguage Solution by leading cross-functional discovery sessions, maintaining feature guides and training materials, monitoring adoption analytics, and embedding ISO 27001 security controls.",
    liveUrl: "https://payjigawa.com",
    repoUrl: "",
    featured: true,
  },
  {
    title: "FusionNG",
    year: "2025",
    category: "Digital Platform",
    tags: ["PRODUCT STRATEGY", "DISCOVERY", "DOCUMENTATION"],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/works/fusionng-cover.jpg",
    summary:
      "Digital service platform shaped through stakeholder discovery, actionable user stories, feature adoption tracking, and customer-driven roadmap prioritization.",
    caseStudy:
      "Acted as liaison between business units and product engineering at Primeguage Solution—translating operational insights into clear product specifications, rollout guides, and continuous usability improvements.",
    liveUrl: "https://fusionng.com",
    repoUrl: "",
    featured: true,
  },
  {
    title: "PayKaduna",
    year: "2025",
    category: "GovTech & Revenue",
    tags: ["BUSINESS ANALYSIS", "ANALYTICS", "SECURITY GOVERNANCE"],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/works/paykaduna-cover.jpg",
    summary:
      "State revenue collection platform backed by rigorous business requirements analysis, analytics-led feature refinement, and external audit-ready ISMS governance.",
    caseStudy:
      "Aligned business objectives and user needs across stakeholder workshops while supporting Primeguage Solution's journey to achieving its first ISO 27001 accreditation.",
    liveUrl: "https://paykaduna.com",
    repoUrl: "",
    featured: true,
  },
  {
    title: "BIRS Revenue Portal",
    year: "2024",
    category: "Public Sector Tech",
    tags: ["PRODUCT MANAGEMENT", "QA LEADERSHIP", "SPECIFICATIONS"],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/works/birs-cover.jpg",
    summary:
      "Tax and revenue portal delivered at Softnet Limited with detailed functional specifications, comprehensive QA testing, and cross-functional milestone governance.",
    caseStudy:
      "Conducted customer needs analysis, translated product vision into detailed engineering specifications, and led QA validation with engineering teams to ensure timely, within-budget delivery.",
    liveUrl: "https://birs.be.gov.ng",
    repoUrl: "",
    featured: true,
  },
  {
    title: "ShopLife NG",
    year: "2024",
    category: "E-Commerce",
    tags: ["BUSINESS ANALYSIS", "QA TESTING", "PRODUCT DELIVERY"],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-adoption.jpg",
    summary:
      "Digital commerce platform supported at Softnet Limited from gap analysis and requirements definition through end-to-end QA and customer feedback loops.",
    caseStudy:
      "Identified market gaps, coordinated cross-functional project plans, and supported comprehensive QA processes to keep quality and customer satisfaction high across releases.",
    liveUrl: "https://shoplife.ng",
    repoUrl: "",
    featured: false,
  },
  {
    title: "STA Platform",
    year: "2024",
    category: "Enterprise Solution",
    tags: ["PROJECT PLANNING", "REQUIREMENTS", "STAKEHOLDER ALIGNMENT"],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-ba-pm.jpg",
    summary:
      "Enterprise digital solution coordinated at Softnet Limited with structured project schedules, risk management, and iterative stakeholder alignment.",
    caseStudy:
      "Managed comprehensive project plans, risk registers, and QA verification cycles to keep engineering delivery aligned with business goals.",
    liveUrl: "https://sta.com.ng",
    repoUrl: "",
    featured: false,
  },
];

export const SEED_FEATURED = [
  {
    tag: "Security Governance",
    title: "ISO 27001 Accreditation",
    priceOrBadge: "PRIMEGUAGE",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-iso.jpg",
    linkUrl: "#aboutScroll",
  },
  {
    tag: "Product Delivery",
    title: "GovTech & Payment Platforms",
    priceOrBadge: "6 PRODUCTS",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-govtech.jpg",
    linkUrl: "#workScroll",
  },
  {
    tag: "Change Management",
    title: "80% Month-1 User Adoption",
    priceOrBadge: "LBAN",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-adoption.jpg",
    linkUrl: "#aboutScroll",
  },
];

export const SEED_SERVICES = [
  {
    title: "IT Business Analysis & Product Management",
    description:
      "I bridge business units and engineering teams—running structured discovery sessions, translating operational insights into user stories, and prioritizing high-impact product roadmaps.",
    deliverables: [
      "Cross-Functional Discovery & Stakeholder Alignment",
      "Business Process Analysis & Detailed Specifications",
      "Actionable User Stories & Feature Prioritization",
      "Product Documentation, Feature Guides & Training",
      "Product Analytics & Adoption Monitoring",
    ],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-ba-pm.jpg",
    bgImageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-ba-pm.jpg",
    miniImageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s1-discover.jpg",
  },
  {
    title: "ISO 27001 (ISMS) & Security Governance",
    description:
      "I spearhead end-to-end Information Security Management System (ISMS) implementation—connecting product innovation with rigorous risk assessment, security controls, and audit readiness.",
    deliverables: [
      "ISMS Risk Assessments & Control Definition",
      "Security Governance Policies & Documentation",
      "External Audit Preparation & Management",
      "Change Management & Risk Mitigation Plans",
      "Operational Compliance & Process Alignment",
    ],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-iso27001.jpg",
    bgImageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-iso27001.jpg",
    miniImageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s2-secure.jpg",
  },
  {
    title: "Quality Assurance & Project Delivery",
    description:
      "I lead structured test planning, defect resolution, and cross-functional project execution so teams ship reliable software on schedule, within budget, and with strong user adoption.",
    deliverables: [
      "Test Planning, Execution & Defect Resolution",
      "Functional, Integration & Regression Testing",
      "Project Planning, Scope & Resource Management",
      "Milestone Tracking & Stakeholder Reporting",
      "Training Facilitation & Change Rollouts",
    ],
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-qa-delivery.jpg",
    bgImageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-qa-delivery.jpg",
    miniImageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s3-deliver.jpg",
  },
];

export const SEED_PROCESS = [
  {
    code: "S1",
    title: "Discover & Align Requirements",
    description:
      "I lead cross-functional discovery sessions with stakeholders and business units to uncover customer needs, map operational workflows, and validate clear product requirements.",
    iconUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s1-discover.jpg",
  },
  {
    code: "S2",
    title: "Specify, Validate & Secure",
    description:
      "I translate product vision into detailed specifications, user stories, and test plans while embedding ISO 27001 risk assessments and security controls early in the lifecycle.",
    iconUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s2-secure.jpg",
  },
  {
    code: "S3",
    title: "Test, Roll Out & Drive Adoption",
    description:
      "I coordinate functional, integration, and regression QA alongside documentation, training facilitation, and analytics monitoring to ensure smooth delivery and lasting adoption.",
    iconUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s3-deliver.jpg",
  },
];

export const SEED_EXPERIENCES = [
  {
    role: "IT Business Analyst / Product Manager",
    company: "Primeguage Solution",
    period: "February 2025 – Present",
    location: "FCT, Nigeria",
    description:
      "Products: payjigawa.com | fusionng.com | paykaduna.com",
    highlights: [
      "Created and maintained product documentation, including feature guides, and training materials to support product rollouts and drive adoption.",
      "Led cross-functional discovery sessions with stakeholders to gather, and validate user requirements, ensuring product features aligned with strategic goals and customer needs.",
      "Acted as the liaison between business units and product development, translating operational insights into actionable product requirements and user stories.",
      "Utilized customer feedback and product analytics to monitor feature adoption and performance, identify improvement opportunities, and prioritize enhancements that increased user engagement and satisfaction.",
      "Orchestrated the certification journey by conducting risk assessments, defining security controls, and managing the external audit process, resulting in the firm achieving its first ISO 27001 accreditation.",
    ],
  },
  {
    role: "Business Analyst / Product Manager",
    company: "Softnet Limited",
    period: "June 2024 – 2025",
    location: "FCT, Nigeria",
    description:
      "Products: birs.be.gov.ng | shoplife.ng | sta.com.ng",
    highlights: [
      "Conducted analysis to identify customer needs and product gaps, driving solutions that enhanced market share and satisfaction.",
      "Aligned product vision with stakeholders and translated requirements into detailed specifications for development.",
      "Led and supported QA processes for all solutions, ensuring high-quality standards through comprehensive testing and collaboration with engineering teams.",
      "Monitored project progress, managed risks, and integrated customer feedback for continuous product improvement.",
      "Developed and managed comprehensive project plans, coordinating cross-functional teams and engaging stakeholders to ensure timely, within-budget delivery aligned with business objectives.",
    ],
  },
  {
    role: "Project Coordinator / Business Solution Analyst",
    company: "Lotus Beta Analytics Nigeria (LBAN)",
    period: "2022 – 2024",
    location: "FCT, Nigeria",
    description:
      "Delivered enterprise analytics and business technology initiatives across project coordination, business analysis, software QA, and change management.",
    highlights: [
      "Project Management: Developed and implemented project plans, schedules, and budgets, aligning resource allocation with objectives to achieve project milestones on time. Reduced project delays by 20% through proactive risk assessment and regular stakeholder updates.",
      "Business Analysis: Conducted business process analysis and documented requirements to optimize operational workflows. Collaborated with technical teams, delivering actionable insights that improved process efficiency by 15%.",
      "Software Testing: Designed and executed test cases for functional, integration, and regression testing, ensuring software quality and performance. Documented and resolved defects, improving issue resolution time by 30%.",
      "Change Management: Led change management initiatives, including stakeholder communication plans and training sessions, achieving an 80% end-user adoption rate within the first month of deployment.",
    ],
  },
  {
    role: "Data Assistant",
    company: "Planned Parenthood Federation of Nigeria (PPFN)",
    period: "2019 – 2021",
    location: "FCT, Nigeria",
    description:
      "Coordinated public health field data collection, ODK reporting workflows, and school outreach initiatives.",
    highlights: [
      "Coordinated data collection for COVID-19 vaccine sites and sexual/reproductive health impacts, achieving a 100% data completeness rate within project timelines.",
      "Conducted data entry and analysis using ODK, ensuring high accuracy for reports on health services.",
      "Engaged 35 secondary schools in health education initiatives, increasing program participation by 60% over two years.",
    ],
  },
  {
    role: "Adult Volunteer (Secretary) — Volunteering",
    company: "Planned Parenthood Federation of Nigeria (PPFN)",
    period: "2019 – Present",
    location: "FCT, Nigeria",
    description:
      "Community health advocacy, outreach coordination, and SRHR awareness leadership.",
    highlights: [
      "Advocate for Sexual and Reproductive Health Rights (SRHR) through campaigns and workshops, including leading initiatives to end unsafe abortions and promote comprehensive contraception education.",
      "Organized and participated in advocacy events such as the End GBV Walk and Peace Walk, raising awareness on gender-based violence and fostering community engagement.",
      "Supported the planning and execution of numerous community outreach programs aimed at improving healthcare access for underserved populations.",
    ],
  },
  {
    role: "Project Volunteer — Volunteering",
    company: "Sustyvibes",
    period: "2019 – Present",
    location: "FCT, Nigeria",
    description:
      "Environmental sustainability, sensitization, and community waste-management advocacy.",
    highlights: [
      "Actively participated in sensitization walks and community clean-up exercises to promote environmental sustainability and awareness.",
      "Contributed to initiatives aimed at fostering a cleaner, healthier environment in underserved communities, aligning with the organization's focus on environmental justice.",
      "Collaborated with other volunteers to educate communities on the importance of sustainability and waste management.",
    ],
  },
];

export const SEED_EDUCATION = [
  {
    degree: "Professional Diploma in Software Engineering",
    institution: "Baze University",
    period: "In view",
    location: "Abuja, Nigeria",
    description:
      "Expanding software engineering foundations to deepen technical collaboration with product and QA engineering teams.",
  },
  {
    degree: "B.Sc. Health Education",
    institution: "University of Ilorin",
    period: "2014 – 2018",
    location: "Ilorin, Nigeria",
    description:
      "Undergraduate degree grounding structured research, public health program coordination, and community education.",
  },
];

export const SEED_CERTIFICATIONS = [
  {
    name: "Product Management Certification Training",
    issuer: "Digital Uplift Program (SeedBuilders Foundation)",
    year: "In view",
    credentialUrl: "",
  },
  {
    name: "Scrum Master Certification",
    issuer: "International Scrum Institute",
    year: "2022",
    credentialUrl: "",
  },
  {
    name: "Professional Development in Leadership and Management in Health",
    issuer: "University of Washington",
    year: "2019",
    credentialUrl: "",
  },
  {
    name: "Automation Business Analysis - Concepts and Principles",
    issuer: "Coursera",
    year: "Course",
    credentialUrl: "",
  },
  {
    name: "Business Analysis & Process Management",
    issuer: "Coursera",
    year: "Course",
    credentialUrl: "",
  },
  {
    name: "Agile with Atlassian Jira",
    issuer: "Coursera",
    year: "Course",
    credentialUrl: "",
  },
  {
    name: "Software Testing Bootcamp",
    issuer: "Udemy",
    year: "Course",
    credentialUrl: "",
  },
  {
    name: "Project Management",
    issuer: "Udemy",
    year: "Course",
    credentialUrl: "",
  },
];

export const SEED_TECH = [
  {
    name: "Quality Assurance",
    proficiency: 95,
    category: "QA & Testing",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "Functional, Integration & Regression Testing",
    proficiency: 95,
    category: "QA & Testing",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "Business Process Analysis & Documentation",
    proficiency: 92,
    category: "Business Analysis",
    iconUrl: "/images/service-mini-1.svg",
  },
  {
    name: "Monitoring & Reporting Project Progress",
    proficiency: 92,
    category: "Project Management",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    name: "ISO 27001 (ISMS)",
    proficiency: 88,
    category: "Security Governance",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    name: "Test Planning, Execution & Defect Resolution",
    proficiency: 88,
    category: "QA & Testing",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "Change Management & Risk Assessment",
    proficiency: 85,
    category: "Governance",
    iconUrl: "/images/service-mini-1.svg",
  },
  {
    name: "Project Planning & Management",
    proficiency: 85,
    category: "Project Management",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    name: "Scope, Change & Resource Management",
    proficiency: 85,
    category: "Project Management",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    name: "Training Facilitation",
    proficiency: 85,
    category: "Enablement",
    iconUrl: "/images/service-mini-1.svg",
  },
  {
    name: "Microsoft Project & Atlassian Jira",
    proficiency: 92,
    category: "Project Tools",
    iconUrl: "/images/service-mini-2.svg",
  },
  {
    name: "Visio, Miro, Axure & Draw.io",
    proficiency: 90,
    category: "Business Process Tools",
    iconUrl: "/images/service-mini-1.svg",
  },
  {
    name: "Postman & Excel",
    proficiency: 90,
    category: "Systems QA Tools",
    iconUrl: "/images/service-mini-3.svg",
  },
  {
    name: "MS 365, Google Workspace, Teams & Slack",
    proficiency: 95,
    category: "Collaboration & Docs",
    iconUrl: "/images/service-mini-1.svg",
  },
];

export const SEED_BRANDS = [
  { name: "PRIMEGUAGE SOLUTION", logoUrl: "", linkUrl: "#" },
  {
    name: "SOFTNET LIMITED",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/softnet.png",
    linkUrl: "#",
  },
  { name: "LOTUS BETA ANALYTICS", logoUrl: "", linkUrl: "#" },
  {
    name: "PAYJIGAWA",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/payjigawa.png",
    linkUrl: "https://payjigawa.com",
  },
  {
    name: "PAYKADUNA",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/paykaduna.png",
    linkUrl: "https://paykaduna.com",
  },
  {
    name: "FUSIONNG",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/fusion.png",
    linkUrl: "https://fusionng.com",
  },
  {
    name: "PAYZAMFARA",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/payzamfara.png",
    linkUrl: "#",
  },
  {
    name: "PLATEAUIGR",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/plateauigr.png",
    linkUrl: "#",
  },
  {
    name: "BIRS",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/birs.png",
    linkUrl: "https://birs.be.gov.ng",
  },
  {
    name: "PPFN",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/ppfn.png",
    linkUrl: "#",
  },
  {
    name: "SUSTYVIBES",
    logoUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/logos/sustyvibes.png",
    linkUrl: "#",
  },
];

export const SEED_AWARDS = [
  {
    platform: "ISO 27001 First Accreditation",
    countLabel: "Primeguage",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-iso.jpg",
    year: "2025",
  },
  {
    platform: "100% Data Completeness",
    countLabel: "PPFN",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s1-discover.jpg",
    year: "2021",
  },
  {
    platform: "80% Month-1 User Adoption",
    countLabel: "LBAN",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-adoption.jpg",
    year: "2024",
  },
  {
    platform: "30% Faster Defect Resolution",
    countLabel: "LBAN",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/service-qa-delivery.jpg",
    year: "2024",
  },
  {
    platform: "20% Fewer Project Delays",
    countLabel: "LBAN",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/featured-govtech.jpg",
    year: "2024",
  },
  {
    platform: "60% Program Participation Lift",
    countLabel: "PPFN",
    imageUrl:
      "https://k0iekyjlginf3qgk.public.blob.vercel-storage.com/backgrounds/process-s3-deliver.jpg",
    year: "2021",
  },
];

export const SEED_TESTIMONIALS: Omit<TestimonialItem, "id" | "sortOrder">[] = [];

export const SEED_METRICS = [
  {
    label: "Years of Experience",
    valueNumber: 4,
    suffix: "+",
    subtitle: "Across BA, Product Management, QA & ISO 27001",
  },
  {
    label: "Faster Issue Resolution",
    valueNumber: 30,
    suffix: "%",
    subtitle: "Through structured QA & defect management",
  },
  {
    label: "Month-1 User Adoption",
    valueNumber: 80,
    suffix: "%",
    subtitle: "Driven by change management & training",
  },
];

export const SEED_PRICING: Omit<PricingPlan, "id" | "sortOrder">[] = [];

export const SEED_FAQS = [
  {
    question: "What core roles and domains do you specialize in?",
    answer:
      "I work across IT Business Analysis, Product Management, Software Quality Assurance, and ISO 27001 (ISMS) security governance—supporting GovTech, digital payments, e-commerce, and enterprise analytics products.",
  },
  {
    question: "How did you contribute to ISO 27001 certification?",
    answer:
      "At Primeguage Solution, I orchestrated the certification journey end-to-end by conducting risk assessments, defining security controls, and managing the external audit process, resulting in the firm's first ISO 27001 accreditation.",
  },
  {
    question: "Which tools do you use for project delivery, BA, and QA?",
    answer:
      "I use Microsoft Project and Atlassian Jira for project planning and tracking; Visio, Miro, Axure, and Draw.io for business process modeling; Excel, Postman, and Jira for QA; and MS 365, Google Workspace, Teams, Slack, Zoom, and Meet for documentation and collaboration.",
  },
  {
    question: "Where are you based and how can we request references?",
    answer:
      "I am based in Abuja, Nigeria and available for onsite, hybrid, or remote collaborations. Professional references are available on request via the contact form or at samirudeen@outlook.com.",
  },
];

export const SEED_SOCIALS = [
  { platform: "LinkedIn", url: "https://www.linkedin.com/in/samirudeen" },
  { platform: "GitHub", url: "https://github.com/Samirudeen" },
  { platform: "Email", url: "mailto:samirudeen@outlook.com" },
];

export const SEED_MESSAGES: Array<{
  name: string;
  email: string;
  interest: string;
  budget: string;
  details: string;
  isRead: boolean;
}> = [];
