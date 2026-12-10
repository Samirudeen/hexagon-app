import {
  getDb,
  seedPortfolioContent,
  withTransaction,
  type QueryExecutor,
} from "./db";
import {
  DEFAULT_AWARDS_META,
  DEFAULT_CONTACT_OPTIONS,
  DEFAULT_PROFILE,
  DEFAULT_SECTION_VISIBILITY,
} from "./seed-data";
import type {
  AwardItem,
  AwardsMeta,
  BrandItem,
  CertificationItem,
  CollectionName,
  ContactMessage,
  ContactOptions,
  EducationItem,
  ExperienceItem,
  FaqItem,
  FeaturedItem,
  MetricItem,
  PortfolioData,
  PricingPlan,
  ProcessStep,
  SectionVisibility,
  ServiceItem,
  SiteProfile,
  SocialLink,
  TechItem,
  TestimonialItem,
  WorkItem,
} from "@/types/portfolio";

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function getSetting<T>(
  key: string,
  fallback: T,
  executor?: QueryExecutor
): Promise<T> {
  const db = executor ?? (await getDb());
  const res = await db.query<{ value: string }>(
    "SELECT value FROM site_settings WHERE key = $1",
    [key]
  );
  const row = res.rows[0];
  if (!row) return fallback;
  return safeJsonParse<T>(row.value, fallback);
}

export async function setSetting(
  key: string,
  value: unknown,
  executor?: QueryExecutor
): Promise<void> {
  const db = executor ?? (await getDb());
  await db.query(
    `INSERT INTO site_settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)]
  );
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const db = await getDb();

  const [
    profileSetting,
    visibilitySetting,
    awardsMetaSetting,
    contactOptionsSetting,
    worksRes,
    featuredRes,
    servicesRes,
    processRes,
    experiencesRes,
    educationRes,
    certificationsRes,
    techRes,
    brandsRes,
    awardsRes,
    testimonialsRes,
    metricsRes,
    pricingRes,
    faqsRes,
    socialsRes,
  ] = await Promise.all([
    getSetting<Partial<SiteProfile>>("profile", DEFAULT_PROFILE, db),
    getSetting<Partial<SectionVisibility>>(
      "sectionVisibility",
      DEFAULT_SECTION_VISIBILITY,
      db
    ),
    getSetting<Partial<AwardsMeta>>("awardsMeta", DEFAULT_AWARDS_META, db),
    getSetting<Partial<ContactOptions>>("contactOptions", DEFAULT_CONTACT_OPTIONS, db),
    db.query<Record<string, unknown>>("SELECT * FROM works ORDER BY sort_order ASC, id ASC"),
    db.query<Record<string, unknown>>(
      "SELECT * FROM featured_items ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM services ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM process_steps ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM experiences ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM education ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM certifications ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM tech_stack ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>("SELECT * FROM brands ORDER BY sort_order ASC, id ASC"),
    db.query<Record<string, unknown>>("SELECT * FROM awards ORDER BY sort_order ASC, id ASC"),
    db.query<Record<string, unknown>>(
      "SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM metrics ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>(
      "SELECT * FROM pricing_plans ORDER BY sort_order ASC, id ASC"
    ),
    db.query<Record<string, unknown>>("SELECT * FROM faqs ORDER BY sort_order ASC, id ASC"),
    db.query<Record<string, unknown>>("SELECT * FROM socials ORDER BY sort_order ASC, id ASC"),
  ]);

  const profile: SiteProfile = {
    ...DEFAULT_PROFILE,
    ...profileSetting,
  };
  const sectionVisibility: SectionVisibility = {
    ...DEFAULT_SECTION_VISIBILITY,
    ...visibilitySetting,
  };
  const awardsMeta: AwardsMeta = {
    ...DEFAULT_AWARDS_META,
    ...awardsMetaSetting,
  };
  const contactOptions: ContactOptions = {
    ...DEFAULT_CONTACT_OPTIONS,
    ...contactOptionsSetting,
  };

  const works: WorkItem[] = worksRes.rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    year: String(r.year),
    category: String(r.category),
    tags: safeJsonParse<string[]>(r.tags, []),
    imageUrl: String(r.image_url ?? ""),
    summary: String(r.summary ?? ""),
    caseStudy: String(r.case_study ?? ""),
    liveUrl: String(r.live_url ?? ""),
    repoUrl: String(r.repo_url ?? ""),
    featured: Boolean(r.featured),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const featured: FeaturedItem[] = featuredRes.rows.map((r) => ({
    id: Number(r.id),
    tag: String(r.tag),
    title: String(r.title),
    priceOrBadge: String(r.price_or_badge ?? ""),
    imageUrl: String(r.image_url ?? ""),
    linkUrl: String(r.link_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const services: ServiceItem[] = servicesRes.rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    deliverables: safeJsonParse<string[]>(r.deliverables, []),
    imageUrl: String(r.image_url ?? ""),
    bgImageUrl: String(r.bg_image_url ?? ""),
    miniImageUrl: String(r.mini_image_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const process: ProcessStep[] = processRes.rows.map((r) => ({
    id: Number(r.id),
    code: String(r.code),
    title: String(r.title),
    description: String(r.description),
    iconUrl: String(r.icon_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const experiences: ExperienceItem[] = experiencesRes.rows.map((r) => ({
    id: Number(r.id),
    role: String(r.role),
    company: String(r.company),
    period: String(r.period),
    location: String(r.location ?? ""),
    description: String(r.description ?? ""),
    highlights: safeJsonParse<string[]>(r.highlights, []),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const education: EducationItem[] = educationRes.rows.map((r) => ({
    id: Number(r.id),
    degree: String(r.degree),
    institution: String(r.institution),
    period: String(r.period),
    location: String(r.location ?? ""),
    description: String(r.description ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const certifications: CertificationItem[] = certificationsRes.rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    issuer: String(r.issuer),
    year: String(r.year),
    credentialUrl: String(r.credential_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const tech: TechItem[] = techRes.rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    proficiency: Number(r.proficiency ?? 90),
    category: String(r.category ?? ""),
    iconUrl: String(r.icon_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const brands: BrandItem[] = brandsRes.rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    logoUrl: String(r.logo_url ?? ""),
    linkUrl: String(r.link_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const awards: AwardItem[] = awardsRes.rows.map((r) => ({
    id: Number(r.id),
    platform: String(r.platform),
    countLabel: String(r.count_label ?? ""),
    imageUrl: String(r.image_url ?? ""),
    year: String(r.year ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const testimonials: TestimonialItem[] = testimonialsRes.rows.map((r) => ({
    id: Number(r.id),
    authorName: String(r.author_name),
    authorTitle: String(r.author_title),
    quote: String(r.quote),
    avatarUrl: String(r.avatar_url ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const metrics: MetricItem[] = metricsRes.rows.map((r) => ({
    id: Number(r.id),
    label: String(r.label),
    valueNumber: Number(r.value_number ?? 0),
    suffix: String(r.suffix ?? ""),
    subtitle: String(r.subtitle ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const pricing: PricingPlan[] = pricingRes.rows.map((r) => ({
    id: Number(r.id),
    billingCycle: r.billing_cycle === "annual" ? "annual" : "monthly",
    name: String(r.name),
    price: String(r.price),
    periodLabel: String(r.period_label ?? "/month"),
    description: String(r.description ?? ""),
    features: safeJsonParse<string[]>(r.features, []),
    isFeatured: Boolean(r.is_featured),
    ctaLabel: String(r.cta_label ?? "CHOOSE PLAN"),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const faqs: FaqItem[] = faqsRes.rows.map((r) => ({
    id: Number(r.id),
    question: String(r.question),
    answer: String(r.answer),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  const socials: SocialLink[] = socialsRes.rows.map((r) => ({
    id: Number(r.id),
    platform: String(r.platform),
    url: String(r.url),
    sortOrder: Number(r.sort_order ?? 0),
  }));

  return {
    profile,
    sectionVisibility,
    awardsMeta,
    contactOptions,
    works,
    featured,
    services,
    process,
    experiences,
    education,
    certifications,
    tech,
    brands,
    awards,
    testimonials,
    metrics,
    pricing,
    faqs,
    socials,
  };
}

const COLLECTION_TABLE_MAP: Record<CollectionName, string> = {
  works: "works",
  featured: "featured_items",
  services: "services",
  process: "process_steps",
  experiences: "experiences",
  education: "education",
  certifications: "certifications",
  tech: "tech_stack",
  brands: "brands",
  awards: "awards",
  testimonials: "testimonials",
  metrics: "metrics",
  pricing: "pricing_plans",
  faqs: "faqs",
  socials: "socials",
};

export function isValidCollection(name: string): name is CollectionName {
  return name in COLLECTION_TABLE_MAP;
}

export async function getCollectionItems(collection: CollectionName) {
  const data = await getPortfolioData();
  return data[collection];
}

async function nextSortOrder(table: string, executor: QueryExecutor): Promise<number> {
  const res = await executor.query<{ next_order: number }>(
    `SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM ${table}`
  );
  return Number(res.rows[0]?.next_order ?? 0);
}

export async function createCollectionItem(
  collection: CollectionName,
  payload: Record<string, unknown>,
  executor?: QueryExecutor
): Promise<number> {
  const db = executor ?? (await getDb());
  const table = COLLECTION_TABLE_MAP[collection];
  const sortOrder =
    typeof payload.sortOrder === "number"
      ? payload.sortOrder
      : await nextSortOrder(table, db);

  switch (collection) {
    case "works": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO works (title, year, category, tags, image_url, summary, case_study, live_url, repo_url, featured, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
        [
          String(payload.title ?? "Untitled Project"),
          String(payload.year ?? "2026"),
          String(payload.category ?? "Design"),
          JSON.stringify(Array.isArray(payload.tags) ? payload.tags : []),
          String(payload.imageUrl ?? ""),
          String(payload.summary ?? ""),
          String(payload.caseStudy ?? ""),
          String(payload.liveUrl ?? ""),
          String(payload.repoUrl ?? ""),
          payload.featured ? 1 : 0,
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "featured": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO featured_items (tag, title, price_or_badge, image_url, link_url, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [
          String(payload.tag ?? "Highlight"),
          String(payload.title ?? "New Item"),
          String(payload.priceOrBadge ?? ""),
          String(payload.imageUrl ?? ""),
          String(payload.linkUrl ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "services": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO services (title, description, deliverables, image_url, bg_image_url, mini_image_url, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          String(payload.title ?? "New Service"),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.deliverables) ? payload.deliverables : []),
          String(payload.imageUrl ?? ""),
          String(payload.bgImageUrl ?? ""),
          String(payload.miniImageUrl ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "process": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO process_steps (code, title, description, icon_url, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [
          String(payload.code ?? "S1"),
          String(payload.title ?? "New Step"),
          String(payload.description ?? ""),
          String(payload.iconUrl ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "experiences": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO experiences (role, company, period, location, description, highlights, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          String(payload.role ?? "Role"),
          String(payload.company ?? "Company"),
          String(payload.period ?? "2026"),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : []),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "education": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO education (degree, institution, period, location, description, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [
          String(payload.degree ?? "Degree"),
          String(payload.institution ?? "Institution"),
          String(payload.period ?? ""),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "certifications": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO certifications (name, issuer, year, credential_url, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [
          String(payload.name ?? "Certification"),
          String(payload.issuer ?? "Issuer"),
          String(payload.year ?? "2026"),
          String(payload.credentialUrl ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "tech": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO tech_stack (name, proficiency, category, icon_url, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [
          String(payload.name ?? "Technology"),
          Math.max(0, Math.min(100, Number(payload.proficiency ?? 90))),
          String(payload.category ?? "General"),
          String(payload.iconUrl ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "brands": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO brands (name, logo_url, link_url, sort_order)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [
          String(payload.name ?? "Brand"),
          String(payload.logoUrl ?? ""),
          String(payload.linkUrl ?? "#"),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "awards": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO awards (platform, count_label, image_url, year, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [
          String(payload.platform ?? "Award"),
          String(payload.countLabel ?? "x1"),
          String(payload.imageUrl ?? ""),
          String(payload.year ?? "2026"),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "testimonials": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO testimonials (author_name, author_title, quote, avatar_url, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [
          String(payload.authorName ?? "Client Name"),
          String(payload.authorTitle ?? "Title"),
          String(payload.quote ?? ""),
          String(payload.avatarUrl ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "metrics": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO metrics (label, value_number, suffix, subtitle, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [
          String(payload.label ?? "Metric"),
          Number(payload.valueNumber ?? 0),
          String(payload.suffix ?? "+"),
          String(payload.subtitle ?? ""),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "pricing": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO pricing_plans (billing_cycle, name, price, period_label, description, features, is_featured, cta_label, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [
          payload.billingCycle === "annual" ? "annual" : "monthly",
          String(payload.name ?? "Plan"),
          String(payload.price ?? "$0"),
          String(payload.periodLabel ?? "/month"),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.features) ? payload.features : []),
          payload.isFeatured ? 1 : 0,
          String(payload.ctaLabel ?? "CHOOSE PLAN"),
          sortOrder,
        ]
      );
      return Number(res.rows[0].id);
    }
    case "faqs": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO faqs (question, answer, sort_order)
         VALUES ($1, $2, $3) RETURNING id`,
        [String(payload.question ?? "Question"), String(payload.answer ?? ""), sortOrder]
      );
      return Number(res.rows[0].id);
    }
    case "socials": {
      const res = await db.query<{ id: number }>(
        `INSERT INTO socials (platform, url, sort_order)
         VALUES ($1, $2, $3) RETURNING id`,
        [String(payload.platform ?? "Social"), String(payload.url ?? "#"), sortOrder]
      );
      return Number(res.rows[0].id);
    }
  }
}

export async function updateCollectionItem(
  collection: CollectionName,
  id: number,
  payload: Record<string, unknown>
): Promise<boolean> {
  const db = await getDb();

  switch (collection) {
    case "works": {
      const res = await db.query(
        `UPDATE works SET title=$1, year=$2, category=$3, tags=$4, image_url=$5, summary=$6, case_study=$7, live_url=$8, repo_url=$9, featured=$10 WHERE id=$11`,
        [
          String(payload.title ?? ""),
          String(payload.year ?? ""),
          String(payload.category ?? ""),
          JSON.stringify(Array.isArray(payload.tags) ? payload.tags : []),
          String(payload.imageUrl ?? ""),
          String(payload.summary ?? ""),
          String(payload.caseStudy ?? ""),
          String(payload.liveUrl ?? ""),
          String(payload.repoUrl ?? ""),
          payload.featured ? 1 : 0,
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "featured": {
      const res = await db.query(
        `UPDATE featured_items SET tag=$1, title=$2, price_or_badge=$3, image_url=$4, link_url=$5 WHERE id=$6`,
        [
          String(payload.tag ?? ""),
          String(payload.title ?? ""),
          String(payload.priceOrBadge ?? ""),
          String(payload.imageUrl ?? ""),
          String(payload.linkUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "services": {
      const res = await db.query(
        `UPDATE services SET title=$1, description=$2, deliverables=$3, image_url=$4, bg_image_url=$5, mini_image_url=$6 WHERE id=$7`,
        [
          String(payload.title ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.deliverables) ? payload.deliverables : []),
          String(payload.imageUrl ?? ""),
          String(payload.bgImageUrl ?? ""),
          String(payload.miniImageUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "process": {
      const res = await db.query(
        `UPDATE process_steps SET code=$1, title=$2, description=$3, icon_url=$4 WHERE id=$5`,
        [
          String(payload.code ?? ""),
          String(payload.title ?? ""),
          String(payload.description ?? ""),
          String(payload.iconUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "experiences": {
      const res = await db.query(
        `UPDATE experiences SET role=$1, company=$2, period=$3, location=$4, description=$5, highlights=$6 WHERE id=$7`,
        [
          String(payload.role ?? ""),
          String(payload.company ?? ""),
          String(payload.period ?? ""),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : []),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "education": {
      const res = await db.query(
        `UPDATE education SET degree=$1, institution=$2, period=$3, location=$4, description=$5 WHERE id=$6`,
        [
          String(payload.degree ?? ""),
          String(payload.institution ?? ""),
          String(payload.period ?? ""),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "certifications": {
      const res = await db.query(
        `UPDATE certifications SET name=$1, issuer=$2, year=$3, credential_url=$4 WHERE id=$5`,
        [
          String(payload.name ?? ""),
          String(payload.issuer ?? ""),
          String(payload.year ?? ""),
          String(payload.credentialUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "tech": {
      const res = await db.query(
        `UPDATE tech_stack SET name=$1, proficiency=$2, category=$3, icon_url=$4 WHERE id=$5`,
        [
          String(payload.name ?? ""),
          Math.max(0, Math.min(100, Number(payload.proficiency ?? 90))),
          String(payload.category ?? ""),
          String(payload.iconUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "brands": {
      const res = await db.query(
        `UPDATE brands SET name=$1, logo_url=$2, link_url=$3 WHERE id=$4`,
        [
          String(payload.name ?? ""),
          String(payload.logoUrl ?? ""),
          String(payload.linkUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "awards": {
      const res = await db.query(
        `UPDATE awards SET platform=$1, count_label=$2, image_url=$3, year=$4 WHERE id=$5`,
        [
          String(payload.platform ?? ""),
          String(payload.countLabel ?? ""),
          String(payload.imageUrl ?? ""),
          String(payload.year ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "testimonials": {
      const res = await db.query(
        `UPDATE testimonials SET author_name=$1, author_title=$2, quote=$3, avatar_url=$4 WHERE id=$5`,
        [
          String(payload.authorName ?? ""),
          String(payload.authorTitle ?? ""),
          String(payload.quote ?? ""),
          String(payload.avatarUrl ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "metrics": {
      const res = await db.query(
        `UPDATE metrics SET label=$1, value_number=$2, suffix=$3, subtitle=$4 WHERE id=$5`,
        [
          String(payload.label ?? ""),
          Number(payload.valueNumber ?? 0),
          String(payload.suffix ?? ""),
          String(payload.subtitle ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "pricing": {
      const res = await db.query(
        `UPDATE pricing_plans SET billing_cycle=$1, name=$2, price=$3, period_label=$4, description=$5, features=$6, is_featured=$7, cta_label=$8 WHERE id=$9`,
        [
          payload.billingCycle === "annual" ? "annual" : "monthly",
          String(payload.name ?? ""),
          String(payload.price ?? ""),
          String(payload.periodLabel ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.features) ? payload.features : []),
          payload.isFeatured ? 1 : 0,
          String(payload.ctaLabel ?? ""),
          id,
        ]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "faqs": {
      const res = await db.query(
        `UPDATE faqs SET question=$1, answer=$2 WHERE id=$3`,
        [String(payload.question ?? ""), String(payload.answer ?? ""), id]
      );
      return (res.rowCount ?? 0) > 0;
    }
    case "socials": {
      const res = await db.query(
        `UPDATE socials SET platform=$1, url=$2 WHERE id=$3`,
        [String(payload.platform ?? ""), String(payload.url ?? ""), id]
      );
      return (res.rowCount ?? 0) > 0;
    }
  }
}

export async function deleteCollectionItem(
  collection: CollectionName,
  id: number
): Promise<boolean> {
  const db = await getDb();
  const table = COLLECTION_TABLE_MAP[collection];
  const res = await db.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function reorderCollection(
  collection: CollectionName,
  orderedIds: number[]
): Promise<void> {
  const table = COLLECTION_TABLE_MAP[collection];
  await withTransaction(async (client) => {
    for (let index = 0; index < orderedIds.length; index++) {
      await client.query(`UPDATE ${table} SET sort_order = $1 WHERE id = $2`, [
        index,
        orderedIds[index],
      ]);
    }
  });
}

export async function createMessage(input: {
  name: string;
  email: string;
  interest: string;
  budget: string;
  details: string;
}): Promise<ContactMessage> {
  const db = await getDb();
  const createdAt = new Date().toISOString();
  const res = await db.query<Record<string, unknown>>(
    `INSERT INTO messages (name, email, interest, budget, details, is_read, created_at)
     VALUES ($1, $2, $3, $4, $5, 0, $6) RETURNING *`,
    [input.name, input.email, input.interest, input.budget, input.details, createdAt]
  );
  const row = res.rows[0];
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    interest: String(row.interest),
    budget: String(row.budget),
    details: String(row.details),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at),
  };
}

export async function getMessages(): Promise<ContactMessage[]> {
  const db = await getDb();
  const res = await db.query<Record<string, unknown>>(
    "SELECT * FROM messages ORDER BY id DESC"
  );
  return res.rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    interest: String(row.interest ?? ""),
    budget: String(row.budget ?? ""),
    details: String(row.details ?? ""),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at),
  }));
}

export async function setMessageReadStatus(
  id: number,
  isRead: boolean
): Promise<boolean> {
  const db = await getDb();
  const res = await db.query("UPDATE messages SET is_read = $1 WHERE id = $2", [
    isRead ? 1 : 0,
    id,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export async function deleteMessage(id: number): Promise<boolean> {
  const db = await getDb();
  const res = await db.query("DELETE FROM messages WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function resetToDemoSeed(): Promise<PortfolioData> {
  await withTransaction(async (client) => {
    await seedPortfolioContent(client, { resetSettings: true });
  });
  return getPortfolioData();
}

export async function importPortfolioSnapshot(
  snapshot: Partial<PortfolioData>
): Promise<PortfolioData> {
  await withTransaction(async (client) => {
    if (snapshot.profile) {
      await setSetting("profile", { ...DEFAULT_PROFILE, ...snapshot.profile }, client);
    }
    if (snapshot.sectionVisibility) {
      await setSetting(
        "sectionVisibility",
        {
          ...DEFAULT_SECTION_VISIBILITY,
          ...snapshot.sectionVisibility,
        },
        client
      );
    }
    if (snapshot.awardsMeta) {
      await setSetting(
        "awardsMeta",
        { ...DEFAULT_AWARDS_META, ...snapshot.awardsMeta },
        client
      );
    }
    if (snapshot.contactOptions) {
      await setSetting(
        "contactOptions",
        {
          ...DEFAULT_CONTACT_OPTIONS,
          ...snapshot.contactOptions,
        },
        client
      );
    }

    const collectionKeys: CollectionName[] = [
      "works",
      "featured",
      "services",
      "process",
      "experiences",
      "education",
      "certifications",
      "tech",
      "brands",
      "awards",
      "testimonials",
      "metrics",
      "pricing",
      "faqs",
      "socials",
    ];

    for (const key of collectionKeys) {
      const items = snapshot[key];
      if (Array.isArray(items)) {
        const table = COLLECTION_TABLE_MAP[key];
        await client.query(`DELETE FROM ${table}`);
        for (let idx = 0; idx < items.length; idx++) {
          await createCollectionItem(
            key,
            {
              ...(items[idx] as unknown as Record<string, unknown>),
              sortOrder: idx,
            },
            client
          );
        }
      }
    }
  });
  return getPortfolioData();
}
