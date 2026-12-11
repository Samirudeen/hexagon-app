import path from "node:path";
import crypto from "node:crypto";
import { attachDatabasePool } from "@vercel/functions";
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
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

export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

export interface QueryExecutor {
  query<R extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: unknown[]
  ): Promise<QueryResult<R>>;
}

const globalForDb = globalThis as unknown as {
  __hexagonPgPool?: Pool;
  __hexagonDbInitPromise?: Promise<void>;
};

export const SCRYPT_PARAMS = {
  N: 32768,
  r: 8,
  p: 1,
  keylen: 64,
  maxmem: 64 * 1024 * 1024,
} as const;

export function scryptAsync(
  password: string,
  salt: string,
  keylen: number,
  options?: crypto.ScryptOptions
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, keylen, options ?? {}, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const { N, r, p, keylen, maxmem } = SCRYPT_PARAMS;
  const derived = (
    await scryptAsync(password, salt, keylen, { N, r, p, maxmem })
  ).toString("hex");
  return `scrypt$${N}$${r}$${p}$${salt}$${derived}`;
}

function resolveConnectionString(): string {
  const rawUrl =
    process.env.DATABASE_URL_POOLED ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL;

  if (!rawUrl?.trim()) {
    throw new Error(
      "PostgreSQL connection string is not configured. Set DATABASE_URL_POOLED, POSTGRES_PRISMA_URL, POSTGRES_URL, or DATABASE_URL."
    );
  }
  return rawUrl.trim();
}

function getPool(): Pool {
  if (!globalForDb.__hexagonPgPool) {
    const rawUrl = resolveConnectionString();
    const isLocal = rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1");

    let connectionString = rawUrl;
    if (!isLocal) {
      const parsed = new URL(rawUrl);
      parsed.searchParams.delete("sslmode");
      connectionString = parsed.toString();
    }

    const pool = new Pool({
      connectionString,
      max: 10,
      ...(isLocal ? {} : { ssl: { rejectUnauthorized: true } }),
    });
    attachDatabasePool(pool);
    globalForDb.__hexagonPgPool = pool;
  }

  return globalForDb.__hexagonPgPool;
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = await getDb();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

async function createSchema(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      token_version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1;

    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      reset_at BIGINT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS visitor_events (
      id SERIAL PRIMARY KEY,
      session_hash TEXT NOT NULL,
      event_type TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      persona TEXT NOT NULL DEFAULT 'general',
      city TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS works (
      id SERIAL PRIMARY KEY,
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
      id SERIAL PRIMARY KEY,
      tag TEXT NOT NULL,
      title TEXT NOT NULL,
      price_or_badge TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      deliverables TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL DEFAULT '',
      bg_image_url TEXT NOT NULL DEFAULT '',
      mini_image_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS process_steps (
      id SERIAL PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id SERIAL PRIMARY KEY,
      role TEXT NOT NULL,
      company TEXT NOT NULL,
      period TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      highlights TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS education (
      id SERIAL PRIMARY KEY,
      degree TEXT NOT NULL,
      institution TEXT NOT NULL,
      period TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS certifications (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      issuer TEXT NOT NULL,
      year TEXT NOT NULL,
      credential_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tech_stack (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      proficiency INTEGER NOT NULL DEFAULT 90,
      category TEXT NOT NULL DEFAULT '',
      icon_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS brands (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS awards (
      id SERIAL PRIMARY KEY,
      platform TEXT NOT NULL,
      count_label TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id SERIAL PRIMARY KEY,
      author_name TEXT NOT NULL,
      author_title TEXT NOT NULL,
      quote TEXT NOT NULL,
      avatar_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS metrics (
      id SERIAL PRIMARY KEY,
      label TEXT NOT NULL,
      value_number INTEGER NOT NULL DEFAULT 0,
      suffix TEXT NOT NULL DEFAULT '',
      subtitle TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pricing_plans (
      id SERIAL PRIMARY KEY,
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
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS socials (
      id SERIAL PRIMARY KEY,
      platform TEXT NOT NULL,
      url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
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

export async function seedPortfolioContent(
  executor: QueryExecutor,
  options?: { resetSettings?: boolean }
): Promise<void> {
  const upsertSql = `
    INSERT INTO site_settings (key, value) VALUES ($1, $2)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;

  await executor.query(upsertSql, ["profile", JSON.stringify(DEFAULT_PROFILE)]);
  await executor.query(upsertSql, [
    "sectionVisibility",
    JSON.stringify(DEFAULT_SECTION_VISIBILITY),
  ]);
  await executor.query(upsertSql, ["awardsMeta", JSON.stringify(DEFAULT_AWARDS_META)]);
  await executor.query(upsertSql, [
    "contactOptions",
    JSON.stringify(DEFAULT_CONTACT_OPTIONS),
  ]);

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
    for (const table of tablesToClear) {
      await executor.query(`DELETE FROM ${table}`);
    }
  }

  for (let idx = 0; idx < SEED_WORKS.length; idx++) {
    const w = SEED_WORKS[idx];
    await executor.query(
      `INSERT INTO works (title, year, category, tags, image_url, summary, case_study, live_url, repo_url, featured, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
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
        idx,
      ]
    );
  }

  for (let idx = 0; idx < SEED_FEATURED.length; idx++) {
    const f = SEED_FEATURED[idx];
    await executor.query(
      `INSERT INTO featured_items (tag, title, price_or_badge, image_url, link_url, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [f.tag, f.title, f.priceOrBadge, f.imageUrl, f.linkUrl, idx]
    );
  }

  for (let idx = 0; idx < SEED_SERVICES.length; idx++) {
    const s = SEED_SERVICES[idx];
    await executor.query(
      `INSERT INTO services (title, description, deliverables, image_url, bg_image_url, mini_image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        s.title,
        s.description,
        JSON.stringify(s.deliverables),
        s.imageUrl,
        s.bgImageUrl,
        s.miniImageUrl,
        idx,
      ]
    );
  }

  for (let idx = 0; idx < SEED_PROCESS.length; idx++) {
    const p = SEED_PROCESS[idx];
    await executor.query(
      `INSERT INTO process_steps (code, title, description, icon_url, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [p.code, p.title, p.description, p.iconUrl, idx]
    );
  }

  for (let idx = 0; idx < SEED_EXPERIENCES.length; idx++) {
    const e = SEED_EXPERIENCES[idx];
    await executor.query(
      `INSERT INTO experiences (role, company, period, location, description, highlights, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        e.role,
        e.company,
        e.period,
        e.location,
        e.description,
        JSON.stringify(e.highlights),
        idx,
      ]
    );
  }

  for (let idx = 0; idx < SEED_EDUCATION.length; idx++) {
    const ed = SEED_EDUCATION[idx];
    await executor.query(
      `INSERT INTO education (degree, institution, period, location, description, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [ed.degree, ed.institution, ed.period, ed.location, ed.description, idx]
    );
  }

  for (let idx = 0; idx < SEED_CERTIFICATIONS.length; idx++) {
    const c = SEED_CERTIFICATIONS[idx];
    await executor.query(
      `INSERT INTO certifications (name, issuer, year, credential_url, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [c.name, c.issuer, c.year, c.credentialUrl, idx]
    );
  }

  for (let idx = 0; idx < SEED_TECH.length; idx++) {
    const t = SEED_TECH[idx];
    await executor.query(
      `INSERT INTO tech_stack (name, proficiency, category, icon_url, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [t.name, t.proficiency, t.category, t.iconUrl, idx]
    );
  }

  for (let idx = 0; idx < SEED_BRANDS.length; idx++) {
    const b = SEED_BRANDS[idx];
    await executor.query(
      `INSERT INTO brands (name, logo_url, link_url, sort_order)
       VALUES ($1, $2, $3, $4)`,
      [b.name, b.logoUrl, b.linkUrl, idx]
    );
  }

  for (let idx = 0; idx < SEED_AWARDS.length; idx++) {
    const a = SEED_AWARDS[idx];
    await executor.query(
      `INSERT INTO awards (platform, count_label, image_url, year, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [a.platform, a.countLabel, a.imageUrl, a.year, idx]
    );
  }

  for (let idx = 0; idx < SEED_TESTIMONIALS.length; idx++) {
    const t = SEED_TESTIMONIALS[idx];
    await executor.query(
      `INSERT INTO testimonials (author_name, author_title, quote, avatar_url, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [t.authorName, t.authorTitle, t.quote, t.avatarUrl, idx]
    );
  }

  for (let idx = 0; idx < SEED_METRICS.length; idx++) {
    const m = SEED_METRICS[idx];
    await executor.query(
      `INSERT INTO metrics (label, value_number, suffix, subtitle, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [m.label, m.valueNumber, m.suffix, m.subtitle, idx]
    );
  }

  for (let idx = 0; idx < SEED_PRICING.length; idx++) {
    const p = SEED_PRICING[idx];
    await executor.query(
      `INSERT INTO pricing_plans (billing_cycle, name, price, period_label, description, features, is_featured, cta_label, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        p.billingCycle,
        p.name,
        p.price,
        p.periodLabel,
        p.description,
        JSON.stringify(p.features),
        p.isFeatured ? 1 : 0,
        p.ctaLabel,
        idx,
      ]
    );
  }

  for (let idx = 0; idx < SEED_FAQS.length; idx++) {
    const f = SEED_FAQS[idx];
    await executor.query(
      `INSERT INTO faqs (question, answer, sort_order)
       VALUES ($1, $2, $3)`,
      [f.question, f.answer, idx]
    );
  }

  for (let idx = 0; idx < SEED_SOCIALS.length; idx++) {
    const s = SEED_SOCIALS[idx];
    await executor.query(
      `INSERT INTO socials (platform, url, sort_order)
       VALUES ($1, $2, $3)`,
      [s.platform, s.url, idx]
    );
  }
}

async function initializeDatabase(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(724910384)");
    await createSchema(client);

    const secret = crypto.randomBytes(32).toString("hex");
    await client.query(
      `INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      ["auth_secret", secret]
    );

    const userCountRes = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM users"
    );
    const userCount = Number(userCountRes.rows[0]?.count ?? 0);
    if (userCount === 0) {
      const initEmail = process.env.ADMIN_INITIAL_EMAIL?.trim();
      const initPassword = process.env.ADMIN_INITIAL_PASSWORD;
      if (initEmail && initPassword && initPassword.length >= 12) {
        const hashed = await hashPassword(initPassword);
        await client.query(
          "INSERT INTO users (email, password_hash, token_version, created_at) VALUES ($1, $2, 1, $3)",
          [initEmail, hashed, new Date().toISOString()]
        );
      } else {
        console.warn(
          "[SECURITY] No admin user exists. Set ADMIN_INITIAL_EMAIL and ADMIN_INITIAL_PASSWORD (>= 12 chars) in environment variables to bootstrap the initial admin account."
        );
      }
    }

    const profileRes = await client.query<{ value: string }>(
      "SELECT value FROM site_settings WHERE key = $1",
      ["profile"]
    );
    if (profileRes.rowCount === 0) {
      await seedPortfolioContent(client);
      for (const m of SEED_MESSAGES) {
        await client.query(
          `INSERT INTO messages (name, email, interest, budget, details, is_read, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            m.name,
            m.email,
            m.interest,
            m.budget,
            m.details,
            m.isRead ? 1 : 0,
            new Date().toISOString(),
          ]
        );
      }
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

async function ensureDbInitialized(pool: Pool): Promise<void> {
  if (!globalForDb.__hexagonDbInitPromise) {
    globalForDb.__hexagonDbInitPromise = initializeDatabase(pool).catch((err) => {
      globalForDb.__hexagonDbInitPromise = undefined;
      throw err;
    });
  }
  await globalForDb.__hexagonDbInitPromise;
}

export async function getDb(): Promise<Pool> {
  const pool = getPool();
  await ensureDbInitialized(pool);
  return pool;
}
