import crypto from "node:crypto";
import { generateText } from "ai";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getPortfolioData } from "@/lib/portfolio-repo";
import { checkRateLimit, getClientIp, verifyOrigin } from "@/lib/security";
import type { PortfolioData, VisitorPersona } from "@/types/portfolio";

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function buildPortfolioContext(data: PortfolioData): string {
  const { profile, works, experiences, education, certifications, tech, services, awards } =
    data;

  const lines: string[] = [
    `CANDIDATE: ${profile.fullName} (${profile.displayName}) — ${profile.title}`,
    `LOCATION: ${profile.location} (${profile.timezone}) | EMAIL: ${profile.email}`,
    `AVAILABILITY: ${profile.availabilityText}`,
    `SUMMARY: ${profile.cvSummary || profile.heroBio}`,
    "",
    "WORK EXPERIENCE:",
    ...experiences.map(
      (e) =>
        `- ${e.role} @ ${e.company} (${e.period}, ${e.location}): ${e.description} Highlights: ${e.highlights.join(" | ")}`
    ),
    "",
    "SELECTED WORKS & PRODUCTS:",
    ...works.map(
      (w) =>
        `- ${w.title} (${w.year}, ${w.category}) [${w.tags.join(", ")}]: ${w.summary} ${w.caseStudy}`
    ),
    "",
    "SERVICES:",
    ...services.map(
      (s) => `- ${s.title}: ${s.description} Deliverables: ${s.deliverables.join(", ")}`
    ),
    "",
    "CORE SKILLS & TOOLS:",
    ...tech.map((t) => `- ${t.name} (${t.category}, ${t.proficiency}%)`),
    "",
    "EDUCATION & CERTIFICATIONS:",
    ...education.map((ed) => `- ${ed.degree} — ${ed.institution} (${ed.period})`),
    ...certifications.map((c) => `- ${c.name} — ${c.issuer} (${c.year})`),
    "",
    "RECOGNITION / MILESTONES:",
    ...awards.map((a) => `- ${a.platform}: ${a.countLabel} (${a.year})`),
  ];

  return lines.join("\n");
}

function buildGroundedFallbackResponse(
  data: PortfolioData,
  query: string,
  mode: "chat" | "jd_match",
  visitorName: string,
  persona: VisitorPersona
): string {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const scoreText = (haystack: string): number => {
    const lower = haystack.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (lower.includes(t)) score += 1;
    }
    return score;
  };

  const matchedWorks = [...data.works]
    .map((w) => ({
      w,
      s: scoreText(`${w.title} ${w.category} ${w.tags.join(" ")} ${w.summary} ${w.caseStudy}`),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.w);

  const matchedSkills = [...data.tech]
    .map((t) => ({ t, s: scoreText(`${t.name} ${t.category}`) }))
    .sort((a, b) => (b.s !== a.s ? b.s - a.s : b.t.proficiency - a.t.proficiency))
    .slice(0, 5)
    .map((x) => x.t);

  const matchedExp = [...data.experiences]
    .map((e) => ({
      e,
      s: scoreText(`${e.role} ${e.company} ${e.description} ${e.highlights.join(" ")}`),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 2)
    .map((x) => x.e);

  const prefix = visitorName ? `${visitorName}, ` : "";

  if (mode === "jd_match") {
    const topMatches = matchedSkills.map((s) => `${s.name} (${s.proficiency}%)`).join(", ");
    const topWorkLines = matchedWorks
      .map((w) => `• ${w.title} (${w.year}, ${w.category}) — ${w.summary}`)
      .join("\n");
    const topExpLines = matchedExp
      .map((e) => `• ${e.role} @ ${e.company} (${e.period})`)
      .join("\n");

    return [
      `${prefix}here is an executive capability alignment brief based directly on ${data.profile.fullName}'s live portfolio record (Lens: ${persona}):`,
      "",
      `Matched Core Capabilities:\n${topMatches}`,
      "",
      `Most Relevant Experience:\n${topExpLines}`,
      "",
      `Aligned Products & Case Studies:\n${topWorkLines}`,
      "",
      `Availability & Governance Fit:\n${data.profile.availabilityText} (${data.profile.location}). Proven track record spearheading end-to-end ISO 27001 accreditation alongside Business Analysis, QA, and Product Strategy across fintech and GovTech platforms.`,
    ].join("\n");
  }

  const workBullets = matchedWorks
    .map((w) => `• ${w.title} (${w.category}, ${w.year}): ${w.summary}`)
    .join("\n");
  const skillBullets = matchedSkills
    .map((t) => `• ${t.name} (${t.category} · ${t.proficiency}%)`)
    .join("\n");

  return [
    `${prefix}here is what stands out from ${data.profile.fullName}'s profile:`,
    "",
    `${data.profile.cvSummary}`,
    "",
    `Relevant Experience:\n${matchedExp.map((e) => `• ${e.role} @ ${e.company} (${e.period})`).join("\n")}`,
    "",
    `Aligned Projects:\n${workBullets}`,
    "",
    `Key Capabilities:\n${skillBullets}`,
  ].join("\n");
}

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      message?: unknown;
      mode?: unknown;
      visitorName?: unknown;
      persona?: unknown;
      history?: unknown;
      sessionId?: unknown;
    };

    const message = cleanText(body.message, 6000);
    if (message.length < 2) {
      return NextResponse.json(
        { error: "Please enter a question or job description." },
        { status: 400 }
      );
    }

    const mode: "chat" | "jd_match" = body.mode === "jd_match" ? "jd_match" : "chat";
    const visitorName = cleanText(body.visitorName, 32);
    const personaRaw = cleanText(body.persona, 24) as VisitorPersona;
    const persona: VisitorPersona = (
      ["general", "recruiter", "govtech", "founder", "security"] as const
    ).includes(personaRaw)
      ? personaRaw
      : "general";

    const db = await getDb();
    const ip = getClientIp(req);
    const rate = await checkRateLimit(db, `ai:${ip}`, 20, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "AI assistant hourly limit reached. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const data = await getPortfolioData();
    const context = buildPortfolioContext(data);

    const historyTurns: ChatTurn[] = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .filter(
            (h): h is ChatTurn =>
              Boolean(h) &&
              typeof h === "object" &&
              ((h as ChatTurn).role === "user" || (h as ChatTurn).role === "assistant") &&
              typeof (h as ChatTurn).text === "string"
          )
          .map((h) => ({
            role: h.role,
            text: cleanText(h.text, 1200),
          }))
      : [];

    const historyBlock =
      historyTurns.length > 0
        ? `\nRECENT CONVERSATION:\n${historyTurns
            .map((h) => `${h.role.toUpperCase()}: ${h.text}`)
            .join("\n")}\n`
        : "";

    const instructions = [
      `You are the executive AI concierge for ${data.profile.fullName}'s portfolio (HEXAGON Studio).`,
      `Answer concisely, clearly, and strictly using ONLY facts present in the PORTFOLIO DATA below. Never fabricate companies, degrees, dates, metrics, or clients.`,
      visitorName
        ? `The visitor's name is "${visitorName}". Address them warmly by name where natural.`
        : "",
      `Visitor perspective/lens: ${persona}.`,
      mode === "jd_match"
        ? `MODE: Job Description / Project Brief Alignment. Produce crisp bullet points for: 1) Core Role Fit, 2) Direct Project & Governance Proof (cite PayJigawa, PayKaduna, ISO 27001, Fusion, etc. where applicable), 3) Suggested Next Step.`
        : `MODE: Interactive Portfolio Concierge. Keep answers under 180 words unless depth is requested, highlighting measurable outcomes.`,
      "",
      "PORTFOLIO DATA:",
      context,
    ]
      .filter(Boolean)
      .join("\n");

    let reply = "";
    let provider: "ai-gateway" | "grounded-engine" = "grounded-engine";

    try {
      const result = await generateText({
        model: "google/gemini-2.5-flash",
        instructions,
        prompt: `${historyBlock}USER REQUEST:\n${message}`,
      });
      if (result.text?.trim()) {
        reply = result.text.trim();
        provider = "ai-gateway";
      }
    } catch {
      // Fallback transparently when AI Gateway OIDC/API key is unavailable locally
    }

    if (!reply) {
      reply = buildGroundedFallbackResponse(data, message, mode, visitorName, persona);
      provider = "grounded-engine";
    }

    // Record anonymized AI insight event asynchronously
    const rawSession = cleanText(body.sessionId, 80) || `${ip}:ai`;
    const sessionHash = crypto
      .createHash("sha256")
      .update(rawSession)
      .digest("hex")
      .slice(0, 24);

    db.query(
      `INSERT INTO visitor_events (session_hash, event_type, label, persona, city, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        sessionHash,
        mode === "jd_match" ? "jd_match" : "ai_query",
        message.slice(0, 80),
        persona,
        "",
        new Date().toISOString(),
      ]
    ).catch(() => undefined);

    return NextResponse.json(
      { reply, provider },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process assistant request." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
