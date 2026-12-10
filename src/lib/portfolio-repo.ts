import { getDb, seedPortfolioContent, toPlain, toPlainAll } from "./db";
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

function getSetting<T>(key: string, fallback: T): T {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get(key);
  if (!row) return fallback;
  return safeJsonParse<T>(row.value, fallback);
}

export function setSetting(key: string, value: unknown): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO site_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, JSON.stringify(value));
}

export function getPortfolioData(): PortfolioData {
  const db = getDb();

  const profile = {
    ...DEFAULT_PROFILE,
    ...getSetting<Partial<SiteProfile>>("profile", DEFAULT_PROFILE),
  };
  const sectionVisibility = {
    ...DEFAULT_SECTION_VISIBILITY,
    ...getSetting<Partial<SectionVisibility>>(
      "sectionVisibility",
      DEFAULT_SECTION_VISIBILITY
    ),
  };
  const awardsMeta = {
    ...DEFAULT_AWARDS_META,
    ...getSetting<Partial<AwardsMeta>>("awardsMeta", DEFAULT_AWARDS_META),
  };
  const contactOptions = {
    ...DEFAULT_CONTACT_OPTIONS,
    ...getSetting<Partial<ContactOptions>>("contactOptions", DEFAULT_CONTACT_OPTIONS),
  };

  const works = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM works ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): WorkItem => ({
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
    })
  );

  const featured = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM featured_items ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): FeaturedItem => ({
      id: Number(r.id),
      tag: String(r.tag),
      title: String(r.title),
      priceOrBadge: String(r.price_or_badge ?? ""),
      imageUrl: String(r.image_url ?? ""),
      linkUrl: String(r.link_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const services = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM services ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): ServiceItem => ({
      id: Number(r.id),
      title: String(r.title),
      description: String(r.description),
      deliverables: safeJsonParse<string[]>(r.deliverables, []),
      imageUrl: String(r.image_url ?? ""),
      bgImageUrl: String(r.bg_image_url ?? ""),
      miniImageUrl: String(r.mini_image_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const process = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM process_steps ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): ProcessStep => ({
      id: Number(r.id),
      code: String(r.code),
      title: String(r.title),
      description: String(r.description),
      iconUrl: String(r.icon_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const experiences = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM experiences ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): ExperienceItem => ({
      id: Number(r.id),
      role: String(r.role),
      company: String(r.company),
      period: String(r.period),
      location: String(r.location ?? ""),
      description: String(r.description ?? ""),
      highlights: safeJsonParse<string[]>(r.highlights, []),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const education = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM education ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): EducationItem => ({
      id: Number(r.id),
      degree: String(r.degree),
      institution: String(r.institution),
      period: String(r.period),
      location: String(r.location ?? ""),
      description: String(r.description ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const certifications = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM certifications ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): CertificationItem => ({
      id: Number(r.id),
      name: String(r.name),
      issuer: String(r.issuer),
      year: String(r.year),
      credentialUrl: String(r.credential_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const tech = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM tech_stack ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): TechItem => ({
      id: Number(r.id),
      name: String(r.name),
      proficiency: Number(r.proficiency ?? 90),
      category: String(r.category ?? ""),
      iconUrl: String(r.icon_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const brands = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM brands ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): BrandItem => ({
      id: Number(r.id),
      name: String(r.name),
      logoUrl: String(r.logo_url ?? ""),
      linkUrl: String(r.link_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const awards = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM awards ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): AwardItem => ({
      id: Number(r.id),
      platform: String(r.platform),
      countLabel: String(r.count_label ?? ""),
      imageUrl: String(r.image_url ?? ""),
      year: String(r.year ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const testimonials = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): TestimonialItem => ({
      id: Number(r.id),
      authorName: String(r.author_name),
      authorTitle: String(r.author_title),
      quote: String(r.quote),
      avatarUrl: String(r.avatar_url ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const metrics = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM metrics ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): MetricItem => ({
      id: Number(r.id),
      label: String(r.label),
      valueNumber: Number(r.value_number ?? 0),
      suffix: String(r.suffix ?? ""),
      subtitle: String(r.subtitle ?? ""),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const pricing = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM pricing_plans ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): PricingPlan => ({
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
    })
  );

  const faqs = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM faqs ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): FaqItem => ({
      id: Number(r.id),
      question: String(r.question),
      answer: String(r.answer),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

  const socials = toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM socials ORDER BY sort_order ASC, id ASC").all()
  ).map(
    (r): SocialLink => ({
      id: Number(r.id),
      platform: String(r.platform),
      url: String(r.url),
      sortOrder: Number(r.sort_order ?? 0),
    })
  );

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

export function getCollectionItems(collection: CollectionName) {
  const data = getPortfolioData();
  return data[collection];
}

function nextSortOrder(table: string): number {
  const db = getDb();
  const row = db
    .prepare(`SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM ${table}`)
    .get();
  return Number(row?.next_order ?? 0);
}

export function createCollectionItem(
  collection: CollectionName,
  payload: Record<string, unknown>
) {
  const db = getDb();
  const table = COLLECTION_TABLE_MAP[collection];
  const sortOrder =
    typeof payload.sortOrder === "number" ? payload.sortOrder : nextSortOrder(table);

  switch (collection) {
    case "works": {
      const res = db
        .prepare(
          `INSERT INTO works (title, year, category, tags, image_url, summary, case_study, live_url, repo_url, featured, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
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
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "featured": {
      const res = db
        .prepare(
          `INSERT INTO featured_items (tag, title, price_or_badge, image_url, link_url, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.tag ?? "Highlight"),
          String(payload.title ?? "New Item"),
          String(payload.priceOrBadge ?? ""),
          String(payload.imageUrl ?? ""),
          String(payload.linkUrl ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "services": {
      const res = db
        .prepare(
          `INSERT INTO services (title, description, deliverables, image_url, bg_image_url, mini_image_url, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.title ?? "New Service"),
          String(payload.description ?? ""),
          JSON.stringify(
            Array.isArray(payload.deliverables) ? payload.deliverables : []
          ),
          String(payload.imageUrl ?? ""),
          String(payload.bgImageUrl ?? ""),
          String(payload.miniImageUrl ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "process": {
      const res = db
        .prepare(
          `INSERT INTO process_steps (code, title, description, icon_url, sort_order)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.code ?? "S1"),
          String(payload.title ?? "New Step"),
          String(payload.description ?? ""),
          String(payload.iconUrl ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "experiences": {
      const res = db
        .prepare(
          `INSERT INTO experiences (role, company, period, location, description, highlights, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.role ?? "Role"),
          String(payload.company ?? "Company"),
          String(payload.period ?? "2026"),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : []),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "education": {
      const res = db
        .prepare(
          `INSERT INTO education (degree, institution, period, location, description, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.degree ?? "Degree"),
          String(payload.institution ?? "Institution"),
          String(payload.period ?? ""),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "certifications": {
      const res = db
        .prepare(
          `INSERT INTO certifications (name, issuer, year, credential_url, sort_order)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.name ?? "Certification"),
          String(payload.issuer ?? "Issuer"),
          String(payload.year ?? "2026"),
          String(payload.credentialUrl ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "tech": {
      const res = db
        .prepare(
          `INSERT INTO tech_stack (name, proficiency, category, icon_url, sort_order)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.name ?? "Technology"),
          Math.max(0, Math.min(100, Number(payload.proficiency ?? 90))),
          String(payload.category ?? "General"),
          String(payload.iconUrl ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "brands": {
      const res = db
        .prepare(
          `INSERT INTO brands (name, logo_url, link_url, sort_order)
           VALUES (?, ?, ?, ?)`
        )
        .run(
          String(payload.name ?? "Brand"),
          String(payload.logoUrl ?? ""),
          String(payload.linkUrl ?? "#"),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "awards": {
      const res = db
        .prepare(
          `INSERT INTO awards (platform, count_label, image_url, year, sort_order)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.platform ?? "Award"),
          String(payload.countLabel ?? "x1"),
          String(payload.imageUrl ?? ""),
          String(payload.year ?? "2026"),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "testimonials": {
      const res = db
        .prepare(
          `INSERT INTO testimonials (author_name, author_title, quote, avatar_url, sort_order)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.authorName ?? "Client Name"),
          String(payload.authorTitle ?? "Title"),
          String(payload.quote ?? ""),
          String(payload.avatarUrl ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "metrics": {
      const res = db
        .prepare(
          `INSERT INTO metrics (label, value_number, suffix, subtitle, sort_order)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(
          String(payload.label ?? "Metric"),
          Number(payload.valueNumber ?? 0),
          String(payload.suffix ?? "+"),
          String(payload.subtitle ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "pricing": {
      const res = db
        .prepare(
          `INSERT INTO pricing_plans (billing_cycle, name, price, period_label, description, features, is_featured, cta_label, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          payload.billingCycle === "annual" ? "annual" : "monthly",
          String(payload.name ?? "Plan"),
          String(payload.price ?? "$0"),
          String(payload.periodLabel ?? "/month"),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.features) ? payload.features : []),
          payload.isFeatured ? 1 : 0,
          String(payload.ctaLabel ?? "CHOOSE PLAN"),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "faqs": {
      const res = db
        .prepare(
          `INSERT INTO faqs (question, answer, sort_order)
           VALUES (?, ?, ?)`
        )
        .run(
          String(payload.question ?? "Question"),
          String(payload.answer ?? ""),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
    case "socials": {
      const res = db
        .prepare(
          `INSERT INTO socials (platform, url, sort_order)
           VALUES (?, ?, ?)`
        )
        .run(
          String(payload.platform ?? "Social"),
          String(payload.url ?? "#"),
          sortOrder
        );
      return Number(res.lastInsertRowid);
    }
  }
}

export function updateCollectionItem(
  collection: CollectionName,
  id: number,
  payload: Record<string, unknown>
): boolean {
  const db = getDb();

  switch (collection) {
    case "works": {
      const res = db
        .prepare(
          `UPDATE works SET title=?, year=?, category=?, tags=?, image_url=?, summary=?, case_study=?, live_url=?, repo_url=?, featured=? WHERE id=?`
        )
        .run(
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
          id
        );
      return Number(res.changes) > 0;
    }
    case "featured": {
      const res = db
        .prepare(
          `UPDATE featured_items SET tag=?, title=?, price_or_badge=?, image_url=?, link_url=? WHERE id=?`
        )
        .run(
          String(payload.tag ?? ""),
          String(payload.title ?? ""),
          String(payload.priceOrBadge ?? ""),
          String(payload.imageUrl ?? ""),
          String(payload.linkUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "services": {
      const res = db
        .prepare(
          `UPDATE services SET title=?, description=?, deliverables=?, image_url=?, bg_image_url=?, mini_image_url=? WHERE id=?`
        )
        .run(
          String(payload.title ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(
            Array.isArray(payload.deliverables) ? payload.deliverables : []
          ),
          String(payload.imageUrl ?? ""),
          String(payload.bgImageUrl ?? ""),
          String(payload.miniImageUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "process": {
      const res = db
        .prepare(
          `UPDATE process_steps SET code=?, title=?, description=?, icon_url=? WHERE id=?`
        )
        .run(
          String(payload.code ?? ""),
          String(payload.title ?? ""),
          String(payload.description ?? ""),
          String(payload.iconUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "experiences": {
      const res = db
        .prepare(
          `UPDATE experiences SET role=?, company=?, period=?, location=?, description=?, highlights=? WHERE id=?`
        )
        .run(
          String(payload.role ?? ""),
          String(payload.company ?? ""),
          String(payload.period ?? ""),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : []),
          id
        );
      return Number(res.changes) > 0;
    }
    case "education": {
      const res = db
        .prepare(
          `UPDATE education SET degree=?, institution=?, period=?, location=?, description=? WHERE id=?`
        )
        .run(
          String(payload.degree ?? ""),
          String(payload.institution ?? ""),
          String(payload.period ?? ""),
          String(payload.location ?? ""),
          String(payload.description ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "certifications": {
      const res = db
        .prepare(
          `UPDATE certifications SET name=?, issuer=?, year=?, credential_url=? WHERE id=?`
        )
        .run(
          String(payload.name ?? ""),
          String(payload.issuer ?? ""),
          String(payload.year ?? ""),
          String(payload.credentialUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "tech": {
      const res = db
        .prepare(
          `UPDATE tech_stack SET name=?, proficiency=?, category=?, icon_url=? WHERE id=?`
        )
        .run(
          String(payload.name ?? ""),
          Math.max(0, Math.min(100, Number(payload.proficiency ?? 90))),
          String(payload.category ?? ""),
          String(payload.iconUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "brands": {
      const res = db
        .prepare(`UPDATE brands SET name=?, logo_url=?, link_url=? WHERE id=?`)
        .run(
          String(payload.name ?? ""),
          String(payload.logoUrl ?? ""),
          String(payload.linkUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "awards": {
      const res = db
        .prepare(
          `UPDATE awards SET platform=?, count_label=?, image_url=?, year=? WHERE id=?`
        )
        .run(
          String(payload.platform ?? ""),
          String(payload.countLabel ?? ""),
          String(payload.imageUrl ?? ""),
          String(payload.year ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "testimonials": {
      const res = db
        .prepare(
          `UPDATE testimonials SET author_name=?, author_title=?, quote=?, avatar_url=? WHERE id=?`
        )
        .run(
          String(payload.authorName ?? ""),
          String(payload.authorTitle ?? ""),
          String(payload.quote ?? ""),
          String(payload.avatarUrl ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "metrics": {
      const res = db
        .prepare(
          `UPDATE metrics SET label=?, value_number=?, suffix=?, subtitle=? WHERE id=?`
        )
        .run(
          String(payload.label ?? ""),
          Number(payload.valueNumber ?? 0),
          String(payload.suffix ?? ""),
          String(payload.subtitle ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "pricing": {
      const res = db
        .prepare(
          `UPDATE pricing_plans SET billing_cycle=?, name=?, price=?, period_label=?, description=?, features=?, is_featured=?, cta_label=? WHERE id=?`
        )
        .run(
          payload.billingCycle === "annual" ? "annual" : "monthly",
          String(payload.name ?? ""),
          String(payload.price ?? ""),
          String(payload.periodLabel ?? ""),
          String(payload.description ?? ""),
          JSON.stringify(Array.isArray(payload.features) ? payload.features : []),
          payload.isFeatured ? 1 : 0,
          String(payload.ctaLabel ?? ""),
          id
        );
      return Number(res.changes) > 0;
    }
    case "faqs": {
      const res = db
        .prepare(`UPDATE faqs SET question=?, answer=? WHERE id=?`)
        .run(String(payload.question ?? ""), String(payload.answer ?? ""), id);
      return Number(res.changes) > 0;
    }
    case "socials": {
      const res = db
        .prepare(`UPDATE socials SET platform=?, url=? WHERE id=?`)
        .run(String(payload.platform ?? ""), String(payload.url ?? ""), id);
      return Number(res.changes) > 0;
    }
  }
}

export function deleteCollectionItem(collection: CollectionName, id: number): boolean {
  const db = getDb();
  const table = COLLECTION_TABLE_MAP[collection];
  const res = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  return Number(res.changes) > 0;
}

export function reorderCollection(collection: CollectionName, orderedIds: number[]): void {
  const db = getDb();
  const table = COLLECTION_TABLE_MAP[collection];
  const stmt = db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`);
  db.exec("BEGIN;");
  try {
    orderedIds.forEach((id, index) => {
      stmt.run(index, id);
    });
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

export function createMessage(input: {
  name: string;
  email: string;
  interest: string;
  budget: string;
  details: string;
}): ContactMessage {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO messages (name, email, interest, budget, details, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`
    )
    .run(input.name, input.email, input.interest, input.budget, input.details, createdAt);
  const raw = db
    .prepare("SELECT * FROM messages WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  const row = toPlain<Record<string, unknown>>(raw);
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

export function getMessages(): ContactMessage[] {
  const db = getDb();
  return toPlainAll<Record<string, unknown>>(
    db.prepare("SELECT * FROM messages ORDER BY id DESC").all()
  ).map((row) => ({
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

export function setMessageReadStatus(id: number, isRead: boolean): boolean {
  const db = getDb();
  const res = db
    .prepare("UPDATE messages SET is_read = ? WHERE id = ?")
    .run(isRead ? 1 : 0, id);
  return Number(res.changes) > 0;
}

export function deleteMessage(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM messages WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function resetToDemoSeed(): PortfolioData {
  const db = getDb();
  db.exec("BEGIN;");
  try {
    seedPortfolioContent(db, { resetSettings: true });
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
  return getPortfolioData();
}

export function importPortfolioSnapshot(snapshot: Partial<PortfolioData>): PortfolioData {
  const db = getDb();
  db.exec("BEGIN;");
  try {
    if (snapshot.profile) {
      setSetting("profile", { ...DEFAULT_PROFILE, ...snapshot.profile });
    }
    if (snapshot.sectionVisibility) {
      setSetting("sectionVisibility", {
        ...DEFAULT_SECTION_VISIBILITY,
        ...snapshot.sectionVisibility,
      });
    }
    if (snapshot.awardsMeta) {
      setSetting("awardsMeta", { ...DEFAULT_AWARDS_META, ...snapshot.awardsMeta });
    }
    if (snapshot.contactOptions) {
      setSetting("contactOptions", {
        ...DEFAULT_CONTACT_OPTIONS,
        ...snapshot.contactOptions,
      });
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
        db.exec(`DELETE FROM ${table};`);
        items.forEach((item, idx) => {
          createCollectionItem(key, {
            ...(item as unknown as Record<string, unknown>),
            sortOrder: idx,
          });
        });
      }
    }

    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
  return getPortfolioData();
}
