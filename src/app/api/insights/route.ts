import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { checkRateLimit, getClientIp, verifyOrigin } from "@/lib/security";
import type { VisitorInsightSummary, VisitorPersona } from "@/types/portfolio";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "persona_select",
  "work_open",
  "stack_filter",
  "ai_query",
  "jd_match",
  "cv_export",
]);

const ALLOWED_PERSONAS = new Set<VisitorPersona>([
  "general",
  "recruiter",
  "govtech",
  "founder",
  "security",
]);

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  try {
    const raw = (await req.json()) as {
      sessionId?: unknown;
      eventType?: unknown;
      label?: unknown;
      persona?: unknown;
    };

    const eventType = cleanText(raw.eventType, 32);
    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ error: "Invalid event type." }, { status: 400 });
    }

    const db = await getDb();
    const ip = getClientIp(req);
    const rate = await checkRateLimit(db, `insights:${ip}`, 60, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const rawSession = cleanText(raw.sessionId, 80) || `${ip}:anon`;
    const sessionHash = crypto
      .createHash("sha256")
      .update(rawSession)
      .digest("hex")
      .slice(0, 24);

    const personaRaw = cleanText(raw.persona, 24) as VisitorPersona;
    const persona = ALLOWED_PERSONAS.has(personaRaw) ? personaRaw : "general";
    const label = cleanText(raw.label, 80);

    let city = "";
    const cityHeader = req.headers.get("x-vercel-ip-city");
    if (cityHeader) {
      try {
        city = cleanText(decodeURIComponent(cityHeader), 48);
      } catch {
        city = cleanText(cityHeader, 48);
      }
    }

    await db.query(
      `INSERT INTO visitor_events (session_hash, event_type, label, persona, city, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [sessionHash, eventType, label, persona, city, new Date().toISOString()]
    );

    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to record insight." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();

    const [totalsRes, personasRes, worksRes, eventsRes, recentRes] =
      await Promise.all([
        db.query<{ total: string; sessions: string }>(
          `SELECT COUNT(*)::text AS total, COUNT(DISTINCT session_hash)::text AS sessions
           FROM visitor_events`
        ),
        db.query<{ persona: string; cnt: string }>(
          `SELECT persona, COUNT(*)::text AS cnt
           FROM visitor_events
           GROUP BY persona
           ORDER BY COUNT(*) DESC
           LIMIT 5`
        ),
        db.query<{ label: string; cnt: string }>(
          `SELECT label, COUNT(*)::text AS cnt
           FROM visitor_events
           WHERE event_type = 'work_open' AND label <> ''
           GROUP BY label
           ORDER BY COUNT(*) DESC
           LIMIT 6`
        ),
        db.query<{ event_type: string; cnt: string }>(
          `SELECT event_type, COUNT(*)::text AS cnt
           FROM visitor_events
           GROUP BY event_type
           ORDER BY COUNT(*) DESC`
        ),
        db.query<{
          id: number;
          event_type: string;
          label: string;
          persona: string;
          city: string;
          created_at: string;
        }>(
          `SELECT id, event_type, label, persona, city, created_at
           FROM visitor_events
           ORDER BY id DESC
           LIMIT 15`
        ),
      ]);

    const summary: VisitorInsightSummary = {
      totalEvents: Number(totalsRes.rows[0]?.total ?? 0),
      uniqueSessions: Number(totalsRes.rows[0]?.sessions ?? 0),
      topPersonas: personasRes.rows.map((r) => ({
        label: r.persona,
        count: Number(r.cnt),
      })),
      topWorks: worksRes.rows.map((r) => ({
        label: r.label,
        count: Number(r.cnt),
      })),
      topEvents: eventsRes.rows.map((r) => ({
        eventType: r.event_type,
        count: Number(r.cnt),
      })),
      recentEvents: recentRes.rows.map((r) => ({
        id: r.id,
        eventType: r.event_type,
        label: r.label,
        persona: r.persona,
        city: r.city,
        createdAt: r.created_at,
      })),
    };

    return NextResponse.json(summary, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load visitor insights." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
