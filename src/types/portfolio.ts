export type ThemePreset = "lilac" | "amethyst" | "orchid" | "ultraviolet" | "olive";
export type SurfaceMode = "light" | "gray" | "dark" | "system";
export type ResolvedSurface = "light" | "gray" | "dark";

export interface SiteProfile {
  displayName: string;
  monogram: string;
  fullName: string;
  title: string;
  roles: string[];
  availabilityEnabled: boolean;
  availabilityText: string;
  copyrightYear: string;
  email: string;
  phone: string;
  location: string;
  timezone: string;
  heroBio: string;
  heroMediaUrl: string;
  aboutBio: string;
  portraitUrl: string;
  cvSummary: string;
  languages: string[];
  themePreset: ThemePreset;
  surfaceMode?: SurfaceMode;
}

export interface SectionVisibility {
  works: boolean;
  featured: boolean;
  services: boolean;
  process: boolean;
  aboutCv: boolean;
  techStack: boolean;
  brands: boolean;
  awards: boolean;
  testimonials: boolean;
  pricing: boolean;
  faq: boolean;
  contact: boolean;
}

export interface AwardsMeta {
  statement: string;
  summaryLine1: string;
  summaryLine2: string;
}

export interface ContactOptions {
  interests: string[];
  budgets: string[];
}

export interface WorkItem {
  id: number;
  title: string;
  year: string;
  category: string;
  tags: string[];
  imageUrl: string;
  summary: string;
  caseStudy: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  sortOrder: number;
}

export interface FeaturedItem {
  id: number;
  tag: string;
  title: string;
  priceOrBadge: string;
  imageUrl: string;
  linkUrl: string;
  sortOrder: number;
}

export interface ServiceItem {
  id: number;
  title: string;
  description: string;
  deliverables: string[];
  imageUrl: string;
  bgImageUrl: string;
  miniImageUrl: string;
  sortOrder: number;
}

export interface ProcessStep {
  id: number;
  code: string;
  title: string;
  description: string;
  iconUrl: string;
  sortOrder: number;
}

export interface ExperienceItem {
  id: number;
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  sortOrder: number;
}

export interface EducationItem {
  id: number;
  degree: string;
  institution: string;
  period: string;
  location: string;
  description: string;
  sortOrder: number;
}

export interface CertificationItem {
  id: number;
  name: string;
  issuer: string;
  year: string;
  credentialUrl: string;
  sortOrder: number;
}

export interface TechItem {
  id: number;
  name: string;
  proficiency: number;
  category: string;
  iconUrl: string;
  sortOrder: number;
}

export interface BrandItem {
  id: number;
  name: string;
  logoUrl: string;
  linkUrl: string;
  sortOrder: number;
}

export interface AwardItem {
  id: number;
  platform: string;
  countLabel: string;
  imageUrl: string;
  year: string;
  sortOrder: number;
}

export interface TestimonialItem {
  id: number;
  authorName: string;
  authorTitle: string;
  quote: string;
  avatarUrl: string;
  sortOrder: number;
}

export interface MetricItem {
  id: number;
  label: string;
  valueNumber: number;
  suffix: string;
  subtitle: string;
  sortOrder: number;
}

export interface PricingPlan {
  id: number;
  billingCycle: "monthly" | "annual";
  name: string;
  price: string;
  periodLabel: string;
  description: string;
  features: string[];
  isFeatured: boolean;
  ctaLabel: string;
  sortOrder: number;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface SocialLink {
  id: number;
  platform: string;
  url: string;
  sortOrder: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  interest: string;
  budget: string;
  details: string;
  isRead: boolean;
  createdAt: string;
}

export interface PortfolioData {
  profile: SiteProfile;
  sectionVisibility: SectionVisibility;
  awardsMeta: AwardsMeta;
  contactOptions: ContactOptions;
  works: WorkItem[];
  featured: FeaturedItem[];
  services: ServiceItem[];
  process: ProcessStep[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  tech: TechItem[];
  brands: BrandItem[];
  awards: AwardItem[];
  testimonials: TestimonialItem[];
  metrics: MetricItem[];
  pricing: PricingPlan[];
  faqs: FaqItem[];
  socials: SocialLink[];
}

export type CollectionName =
  | "works"
  | "featured"
  | "services"
  | "process"
  | "experiences"
  | "education"
  | "certifications"
  | "tech"
  | "brands"
  | "awards"
  | "testimonials"
  | "metrics"
  | "pricing"
  | "faqs"
  | "socials";

export type VisitorPersona = "general" | "recruiter" | "govtech" | "founder" | "security";

export interface VisitorEdgeContext {
  city: string;
  country: string;
  timezone: string;
}

export interface VisitorProfile {
  name: string;
  persona: VisitorPersona;
  visitCount: number;
  lastWorkId: number | null;
  lastCategory: string | null;
  dismissedWelcome: boolean;
}

export interface VisitorInsightSummary {
  totalEvents: number;
  uniqueSessions: number;
  topPersonas: Array<{ label: string; count: number }>;
  topWorks: Array<{ label: string; count: number }>;
  topEvents: Array<{ eventType: string; count: number }>;
  recentEvents: Array<{
    id: number;
    eventType: string;
    label: string;
    persona: string;
    city: string;
    createdAt: string;
  }>;
}
