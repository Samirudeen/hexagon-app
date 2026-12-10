import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_AWARDS_META,
  DEFAULT_CONTACT_OPTIONS,
  DEFAULT_PROFILE,
  DEFAULT_SECTION_VISIBILITY,
  SEED_AWARDS,
  SEED_BRANDS,
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_FAQS,
  SEED_FEATURED,
  SEED_MESSAGES,
  SEED_METRICS,
  SEED_PRICING,
  SEED_PROCESS,
  SEED_SERVICES,
  SEED_SOCIALS,
  SEED_TECH,
  SEED_TESTIMONIALS,
  SEED_WORKS,
} from "./seed-data";

const globalForDb = globalThis as unknown as {
  __hexagonDb?: DatabaseSync;
  __hexagonDbInitialized?: boolean;
};

export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
export const DB_PATH = path.join(DATA_DIR, "portfolio.db");

export function toPlain<T extends Record<string, unknown>>(row: unknown): T {
  return { ...(row as T) };
}

export function toPlainAll<T extends Record<string, unknown>>(rows: unknown[]): T[] {
  return rows.map((row) => ({ ...(row as T) }));
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS works (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      year TEXT NOT NULL,
      category TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      case_study TEXT NOT NULL DEFAULT '',
      live_url TEXT NOT NULL DEFAULT '',
      repo_url TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS featured_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tag TEXT NOT NULL,
      title TEXT NOT NULL,
      price_or_badge TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      deliverables TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL DEFAULT '',
      bg_image_url TEXT NOT NULL DEFAULT '',
      mini_image_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS process_steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      company TEXT NOT NULL,
      period TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      highlights TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS education (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      degree TEXT NOT NULL,
      institution TEXT NOT NULL,
      period TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS certifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      issuer TEXT NOT NULL,
      year TEXT NOT NULL,
      credential_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tech_stack (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      proficiency INTEGER NOT NULL DEFAULT 90,
      category TEXT NOT NULL DEFAULT '',
      icon_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS awards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      count_label TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      author_title TEXT NOT NULL,
      quote TEXT NOT NULL,
      avatar_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL,
      value_number INTEGER NOT NULL DEFAULT 0,
      suffix TEXT NOT NULL DEFAULT '',
      subtitle TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pricing_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      billing_cycle TEXT NOT NULL DEFAULT 'monthly',
      name TEXT NOT NULL,
      price TEXT NOT NULL,
      period_label TEXT NOT NULL DEFAULT '/month',
      description TEXT NOT NULL DEFAULT '',
      features TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      cta_label TEXT NOT NULL DEFAULT 'CHOOSE PLAN',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS socials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      interest TEXT NOT NULL DEFAULT '',
      budget TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);
}

export function seedPortfolioContent(db: DatabaseSync, options?: { resetSettings?: boolean }) {
  const upsertSetting = db.prepare(`
    INSERT INTO site_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  upsertSetting.run("profile", JSON.stringify(DEFAULT_PROFILE));
  upsertSetting.run("sectionVisibility", JSON.stringify(DEFAULT_SECTION_VISIBILITY));
  upsertSetting.run("awardsMeta", JSON.stringify(DEFAULT_AWARDS_META));
  upsertSetting.run("contactOptions", JSON.stringify(DEFAULT_CONTACT_OPTIONS));

  if (options?.resetSettings) {
    const tablesToClear = [
      "works",
      "featured_items",
      "services",
      "process_steps",
      "experiences",
      "education",
      "certifications",
      "tech_stack",
      "brands",
      "awards",
      "testimonials",
      "metrics",
      "pricing_plans",
      "faqs",
      "socials",
    ];
    for (const t of tablesToClear) {
      db.exec(`DELETE FROM ${t};`);
    }
  }

  const insertWork = db.prepare(`
    INSERT INTO works (title, year, category, tags, image_url, summary, case_study, live_url, repo_url, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_WORKS.forEach((w, idx) => {
    insertWork.run(
      w.title,
      w.year,
      w.category,
      JSON.stringify(w.tags),
      w.imageUrl,
      w.summary,
      w.caseStudy,
      w.liveUrl,
      w.repoUrl,
      w.featured ? 1 : 0,
      idx
    );
  });

  const insertFeatured = db.prepare(`
    INSERT INTO featured_items (tag, title, price_or_badge, image_url, link_url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  SEED_FEATURED.forEach((f, idx) => {
    insertFeatured.run(f.tag, f.title, f.priceOrBadge, f.imageUrl, f.linkUrl, idx);
  });

  const insertService = db.prepare(`
    INSERT INTO services (title, description, deliverables, image_url, bg_image_url, mini_image_url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_SERVICES.forEach((s, idx) => {
    insertService.run(
      s.title,
      s.description,
      JSON.stringify(s.deliverables),
      s.imageUrl,
      s.bgImageUrl,
      s.miniImageUrl,
      idx
    );
  });

  const insertProcess = db.prepare(`
    INSERT INTO process_steps (code, title, description, icon_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  SEED_PROCESS.forEach((p, idx) => {
    insertProcess.run(p.code, p.title, p.description, p.iconUrl, idx);
  });

  const insertExp = db.prepare(`
    INSERT INTO experiences (role, company, period, location, description, highlights, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_EXPERIENCES.forEach((e, idx) => {
    insertExp.run(
      e.role,
      e.company,
      e.period,
      e.location,
      e.description,
      JSON.stringify(e.highlights),
      idx
    );
  });

  const insertEdu = db.prepare(`
    INSERT INTO education (degree, institution, period, location, description, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  SEED_EDUCATION.forEach((ed, idx) => {
    insertEdu.run(ed.degree, ed.institution, ed.period, ed.location, ed.description, idx);
  });

  const insertCert = db.prepare(`
    INSERT INTO certifications (name, issuer, year, credential_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  SEED_CERTIFICATIONS.forEach((c, idx) => {
    insertCert.run(c.name, c.issuer, c.year, c.credentialUrl, idx);
  });

  const insertTech = db.prepare(`
    INSERT INTO tech_stack (name, proficiency, category, icon_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  SEED_TECH.forEach((t, idx) => {
    insertTech.run(t.name, t.proficiency, t.category, t.iconUrl, idx);
  });

  const insertBrand = db.prepare(`
    INSERT INTO brands (name, logo_url, link_url, sort_order)
    VALUES (?, ?, ?, ?)
  `);
  SEED_BRANDS.forEach((b, idx) => {
    insertBrand.run(b.name, b.logoUrl, b.linkUrl, idx);
  });

  const insertAward = db.prepare(`
    INSERT INTO awards (platform, count_label, image_url, year, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  SEED_AWARDS.forEach((a, idx) => {
    insertAward.run(a.platform, a.countLabel, a.imageUrl, a.year, idx);
  });

  const insertTes = db.prepare(`
    INSERT INTO testimonials (author_name, author_title, quote, avatar_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  SEED_TESTIMONIALS.forEach((t, idx) => {
    insertTes.run(t.authorName, t.authorTitle, t.quote, t.avatarUrl, idx);
  });

  const insertMetric = db.prepare(`
    INSERT INTO metrics (label, value_number, suffix, subtitle, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  SEED_METRICS.forEach((m, idx) => {
    insertMetric.run(m.label, m.valueNumber, m.suffix, m.subtitle, idx);
  });

  const insertPlan = db.prepare(`
    INSERT INTO pricing_plans (billing_cycle, name, price, period_label, description, features, is_featured, cta_label, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  SEED_PRICING.forEach((p, idx) => {
    insertPlan.run(
      p.billingCycle,
      p.name,
      p.price,
      p.periodLabel,
      p.description,
      JSON.stringify(p.features),
      p.isFeatured ? 1 : 0,
      p.ctaLabel,
      idx
    );
  });

  const insertFaq = db.prepare(`
    INSERT INTO faqs (question, answer, sort_order)
    VALUES (?, ?, ?)
  `);
  SEED_FAQS.forEach((f, idx) => {
    insertFaq.run(f.question, f.answer, idx);
  });

  const insertSocial = db.prepare(`
    INSERT INTO socials (platform, url, sort_order)
    VALUES (?, ?, ?)
  `);
  SEED_SOCIALS.forEach((s, idx) => {
    insertSocial.run(s.platform, s.url, idx);
  });
}

function initializeDatabase(db: DatabaseSync) {
  createSchema(db);

  // Ensure auth secret exists
  const secretRow = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get("auth_secret");
  if (!secretRow) {
    const secret = crypto.randomBytes(32).toString("hex");
    db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?)").run(
      "auth_secret",
      secret
    );
  }

  // Ensure default admin user exists
  const userCountRow = db.prepare("SELECT COUNT(*) as count FROM users").get();
  const userCount = Number(userCountRow?.count ?? 0);
  if (userCount === 0) {
    db.prepare(
      "INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)"
    ).run("admin@hexagon.studio", hashPassword("admin1234"), new Date().toISOString());
  }

  // Seed portfolio content once
  const profileRow = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get("profile");
  if (!profileRow) {
    db.exec("BEGIN;");
    try {
      seedPortfolioContent(db);
      const insertMsg = db.prepare(`
        INSERT INTO messages (name, email, interest, budget, details, is_read, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      SEED_MESSAGES.forEach((m) => {
        insertMsg.run(
          m.name,
          m.email,
          m.interest,
          m.budget,
          m.details,
          m.isRead ? 1 : 0,
          new Date().toISOString()
        );
      });
      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__hexagonDb) {
    ensureDirectories();
    const db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA busy_timeout = 5000;");
    globalForDb.__hexagonDb = db;
  }

  if (!globalForDb.__hexagonDbInitialized) {
    initializeDatabase(globalForDb.__hexagonDb);
    globalForDb.__hexagonDbInitialized = true;
  }

  return globalForDb.__hexagonDb;
}
